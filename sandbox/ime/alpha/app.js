(function(){
'use strict';
var conversation=document.getElementById('conversation'),form=document.getElementById('composer'),input=document.getElementById('reply'),count=document.getElementById('charCount'),toast=document.getElementById('toast');
var overlay=document.getElementById('sessionOverlay'),sessionList=document.getElementById('sessionList'),sessionCount=document.getElementById('sessionCount'),saveState=document.getElementById('saveState');
var STORAGE_KEY='ime-adaptive-alpha-conversations-v1',project=null,busy=false,storageAvailable=true;
function showToast(message){toast.textContent=message;toast.classList.add('show');window.setTimeout(function(){toast.classList.remove('show')},2600)}
function readSessions(){
 try{var value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(value)?value:[]}
 catch(e){storageAvailable=false;return[]}
}
function writeSessions(items){
 try{localStorage.setItem(STORAGE_KEY,JSON.stringify(items));storageAvailable=true;saveState.textContent='Saved on this device.';return true}
 catch(e){storageAvailable=false;saveState.textContent='Unable to save in this browser.';return false}
}
function titleFor(p){
 var first=p.conversation.turns.find(function(t){return t.role==='customer'});
 return first?(first.text.length>62?first.text.slice(0,59)+'…':first.text):'New conversation';
}
function saveProject(){
 if(!project)return;
 var items=readSessions(),entry={project:window.IMEProjectModel.snapshot(project),title:titleFor(project),updatedAt:project.updatedAt};
 var index=items.findIndex(function(x){return x.project&&x.project.projectId===project.projectId});
 if(index>=0)items[index]=entry;else items.push(entry);
 items.sort(function(a,b){return new Date(b.updatedAt)-new Date(a.updatedAt)});
 var ok=writeSessions(items);updateSessionCount(items.length);
 return ok;
}
function updateSessionCount(n){sessionCount.textContent=String(n);sessionCount.setAttribute('aria-label',n+' saved conversations')}
function addMessage(text,kind){
 var wrap=document.createElement('div');wrap.className='message '+(kind==='customer'?'customer-message':'agent-message');
 var avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=kind==='customer'?'YOU':'IME';
 var body=document.createElement('div');body.className='message-body';
 var speaker=document.createElement('span');speaker.className='speaker';speaker.textContent=kind==='customer'?'YOUR RESPONSE':'IME ADVISOR · DECISION DEMO';
 var p=document.createElement('p');p.textContent=text;
 body.appendChild(speaker);body.appendChild(p);wrap.appendChild(avatar);wrap.appendChild(body);conversation.appendChild(wrap);
}
function renderConversation(){
 conversation.replaceChildren();
 addMessage("Let's start by understanding the operation as it runs today. What do you make, and how does the work get done?",'agent');
 if(project.conversation.turns.length===0){
  var support=document.createElement('p');support.className='message-support';support.textContent='We’ll build the picture from what you tell me, one part at a time.';
  conversation.querySelector('.message-body').appendChild(support);
 }
 project.conversation.turns.forEach(function(turn){if(turn.role==='customer'||turn.role==='agent')addMessage(turn.text,turn.role)});
 conversation.scrollTop=conversation.scrollHeight;
}
function renderAnalysis(){
 var facts=project.facts.filter(function(f){return f.current!==false&&f.category==='situational_baseline'});
 var text=facts.map(function(f){return f.statement}).join(' ').toLowerCase();
 var d=window.IMEIntelligence.dimensions(text),areas=[];
 if(!d.operation)areas.push('Products and manufacturing activities');
 if(!d.flow)areas.push('How work moves through the operation');
 if(!d.equipment)areas.push('Equipment and production systems');
 if(!d.people)areas.push('How people carry out the work');
 if(!d.production)areas.push('Production organization and operating conditions');
 if(!d.conditions)areas.push('Current operating challenges and priorities');
 if(!areas.length)areas.push('Clarify important details and verify emerging observations');
 document.getElementById('heard').textContent=facts.length?facts.slice(0,3).map(function(f){return f.statement}).join(' · '):'Your description will establish the current situation.';
 var list=document.getElementById('areas');list.replaceChildren();
 areas.forEach(function(item){var li=document.createElement('li');li.textContent=item;list.appendChild(li)});
 document.getElementById('opportunity').textContent='Opportunity assessment is deferred until the current operating situation is sufficiently understood.';
 document.getElementById('analysisStatus').textContent=facts.length?'Situational baseline in progress · '+facts.length+' customer contribution'+(facts.length===1?'':'s'):'Waiting for your description';
 document.querySelector('.status-dot').style.background=facts.length?'#718b78':'#b8aa9d';
 document.querySelector('.evidence-note').textContent='Customer statements are recorded as stated, not independently verified. Interpretations and possible causes must be checked with the customer before they enter the analysis.';
 document.querySelector('.draft-tag').textContent=facts.length?'BASELINE':'IN PROGRESS';
}
function resize(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,130)+'px'}
function submit(text){
 text=(text||'').trim();if(!text||busy)return;
 busy=true;input.disabled=true;form.querySelector('.send').disabled=true;
 var result=window.IMEIntelligence.next(project,text);
 saveProject();
 input.value='';resize();count.textContent='0 / 1600';
 document.getElementById('analysisStatus').textContent='Considering the operating context…';
 window.setTimeout(function(){
  window.IMEProjectModel.addTurn(project,'agent',result.decision.question);
  addMessage(text,'customer');addMessage(result.decision.question,'agent');
  renderAnalysis();saveProject();
  busy=false;input.disabled=false;form.querySelector('.send').disabled=false;input.focus();
  conversation.scrollTop=conversation.scrollHeight;
 },480);
}
function startProject(){
 project=window.IMEProjectModel.createProject({mode:'customer'});
 saveProject();renderConversation();renderAnalysis();closeSessions();
 input.value='';resize();showToast('New conversation started. Your previous conversations are saved.');
}
function openSessions(){
 renderSessionList();overlay.hidden=false;document.body.classList.add('dialog-open');
 document.getElementById('sessionsClose').focus();
}
function closeSessions(){overlay.hidden=true;document.body.classList.remove('dialog-open')}
function renderSessionList(){
 var items=readSessions();updateSessionCount(items.length);sessionList.replaceChildren();
 if(!items.length){var empty=document.createElement('p');empty.className='sessions-empty';empty.textContent='No saved conversations yet. Your work will appear here as you continue.';sessionList.appendChild(empty);return}
 items.forEach(function(item){
  var row=document.createElement('div');row.className='session-row'+(project&&item.project.projectId===project.projectId?' active':'');
  var detail=document.createElement('div');detail.className='session-detail';
  var title=document.createElement('strong');title.textContent=item.title||'Untitled conversation';
  var meta=document.createElement('span');var turns=item.project.conversation.turns.filter(function(t){return t.role==='customer'}).length;
  meta.textContent=turns+' customer entr'+(turns===1?'y':'ies')+' · Updated '+new Date(item.updatedAt).toLocaleString();
  detail.appendChild(title);detail.appendChild(meta);
  var actions=document.createElement('div');actions.className='session-row-actions';
  var resume=document.createElement('button');resume.type='button';resume.className='resume-session';resume.textContent=project&&item.project.projectId===project.projectId?'Current':'Resume';resume.disabled=!!(project&&item.project.projectId===project.projectId);
  resume.addEventListener('click',function(){resumeProject(item.project.projectId)});
  actions.appendChild(resume);row.appendChild(detail);row.appendChild(actions);sessionList.appendChild(row);
 });
}
function resumeProject(id){
 var item=readSessions().find(function(x){return x.project&&x.project.projectId===id});
 if(!item)return showToast('That saved conversation could not be found in this browser.');
 project=item.project;closeSessions();renderConversation();renderAnalysis();
 input.value='';resize();showToast('Conversation resumed. Your previous context is restored.');
}
form.addEventListener('submit',function(e){e.preventDefault();submit(input.value)});
input.addEventListener('input',function(){resize();count.textContent=input.value.length+' / 1600'});
input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>620){e.preventDefault();form.requestSubmit()}});
document.getElementById('sessionsTrigger').addEventListener('click',openSessions);
document.getElementById('sessionsClose').addEventListener('click',closeSessions);
document.getElementById('newSession').addEventListener('click',startProject);
overlay.addEventListener('click',function(e){if(e.target===overlay)closeSessions()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!overlay.hidden)closeSessions()});
document.querySelector('.brand').addEventListener('click',function(e){e.preventDefault();showToast('You are viewing the isolated IME Alpha experience.')});
var saved=readSessions().sort(function(a,b){return new Date(b.updatedAt)-new Date(a.updatedAt)});
if(saved.length){project=saved[0].project;renderConversation();renderAnalysis();updateSessionCount(saved.length);saveState.textContent='Saved on this device.'}
else{project=window.IMEProjectModel.createProject({mode:'customer'});saveProject();renderConversation();renderAnalysis()}
window.IMEAlphaDemo={getProject:function(){return window.IMEProjectModel.snapshot(project)},inspect:function(){return window.IMEIntelligence.inspect(project)},reset:function(){localStorage.removeItem(STORAGE_KEY);window.location.reload()},save:saveProject,openConversations:openSessions};
})();
