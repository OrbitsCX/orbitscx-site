(function(){
'use strict';
var conversation=document.getElementById('conversation'),form=document.getElementById('composer'),input=document.getElementById('reply'),count=document.getElementById('charCount'),toast=document.getElementById('toast');
var overlay=document.getElementById('sessionOverlay'),sessionList=document.getElementById('sessionList'),sessionCount=document.getElementById('sessionCount'),saveState=document.getElementById('saveState');
var STORAGE_KEY='ime-adaptive-alpha-conversations-v1',project=null,busy=false,modelConnected=false;
var OPENING_MESSAGE='Let’s start by understanding the operation as it runs today. What do you make, and how does the work get done?';
function ensureOpeningTurn(p){if(!p.conversation.turns.length||p.conversation.turns[0].role!=='agent'){p.conversation.turns.unshift({turnId:'opening_'+p.projectId,role:'agent',text:OPENING_MESSAGE,at:p.createdAt||new Date().toISOString()});p.updatedAt=new Date().toISOString()}}
var endpoint=(document.querySelector('meta[name="ime-agent-api"]')||{}).content||'';
endpoint=endpoint.trim();
function showToast(message){toast.textContent=message;toast.classList.add('show');window.setTimeout(function(){toast.classList.remove('show')},3600)}
function readSessions(){try{var value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(value)?value:[]}catch(e){return[]}}
function writeSessions(items){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(items));saveState.textContent='Saved on this device.';return true}catch(e){saveState.textContent='Unable to save in this browser.';return false}}
function titleFor(p){var first=p.conversation.turns.find(function(t){return t.role==='customer'});return first?(first.text.length>62?first.text.slice(0,59)+'…':first.text):'New conversation'}
function saveProject(){if(!project)return;var items=readSessions(),entry={project:window.IMEProjectModel.snapshot(project),title:titleFor(project),updatedAt:project.updatedAt};var index=items.findIndex(function(x){return x.project&&x.project.projectId===project.projectId});if(index>=0)items[index]=entry;else items.push(entry);items.sort(function(a,b){return new Date(b.updatedAt)-new Date(a.updatedAt)});var ok=writeSessions(items);updateSessionCount(items.length);return ok}
function updateSessionCount(n){sessionCount.textContent=String(n);sessionCount.setAttribute('aria-label',n+' saved conversations')}
function addMessage(text,kind){var wrap=document.createElement('div');wrap.className='message '+(kind==='customer'?'customer-message':'agent-message');var avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=kind==='customer'?'YOU':'IME';var body=document.createElement('div');body.className='message-body';var speaker=document.createElement('span');speaker.className='speaker';speaker.textContent=kind==='customer'?'YOUR RESPONSE':(modelConnected?'IME ADVISOR · ADAPTIVE MODEL':'IME ADVISOR · MODEL NOT CONNECTED');var p=document.createElement('p');p.textContent=text;body.appendChild(speaker);body.appendChild(p);wrap.appendChild(avatar);wrap.appendChild(body);conversation.appendChild(wrap)}
function renderConversation(){ensureOpeningTurn(project);conversation.replaceChildren();project.conversation.turns.forEach(function(turn){if(turn.role==='customer'||turn.role==='agent')addMessage(turn.text,turn.role)});if(!project.conversation.turns.some(function(t){return t.role==='customer'})){var support=document.createElement('p');support.className='message-support';support.textContent='We’ll build the picture from what you tell me, one part at a time.';var first=conversation.querySelector('.message-body');if(first)first.appendChild(support)}conversation.scrollTop=conversation.scrollHeight}
function renderAnalysis(){
 var model=project.adaptiveContext&&project.adaptiveContext.modelUnderstanding;
 var known=document.getElementById('known'),areas=document.getElementById('areas');known.replaceChildren();
 var details=model&&Array.isArray(model.establishedDetails)?model.establishedDetails:[];
 if(!details.length){var empty=document.createElement('p');empty.className='empty-copy';empty.textContent='The model has not established operational details yet.';known.appendChild(empty)}
 details.forEach(function(item){var row=document.createElement('div');row.className='context-item';var label=document.createElement('span');label.className='context-label';label.textContent=(item.category||'Established').replace(/_/g,' ');var value=document.createElement('span');value.className='context-value';value.textContent=item.detail;row.appendChild(label);row.appendChild(value);known.appendChild(row)});
 areas.replaceChildren();var gaps=model&&Array.isArray(model.remainingUnknowns)?model.remainingUnknowns:['How the work is carried out','Process sequence and material flow','Equipment and workstations','People and production organization','Operating conditions and objectives'];gaps.slice(0,7).forEach(function(item){var li=document.createElement('li');li.textContent=item;areas.appendChild(li)});
 var turns=project.conversation.turns.filter(function(t){return t.role==='customer'}).length;
 document.getElementById('heard').textContent=turns?(model&&model.situationSummary?model.situationSummary:turns+' customer contributions saved; model understanding is pending.'):'Your description will establish the current situation.';
 document.getElementById('opportunity').textContent=model&&model.offerAnalysis?'The current baseline may support a preliminary Automation Analysis. The customer should decide whether to explore it.':'Opportunity assessment is deferred until the current operating situation is sufficiently understood.';
 document.getElementById('analysisStatus').textContent=modelConnected?(turns?'Model understanding updated · '+turns+' customer contribution'+(turns===1?'':'s'):'Model connected · Ready for discovery'):(endpoint?'Checking model service…':'Model service not connected · No scripted fallback');
 document.querySelector('.status-dot').style.background=modelConnected?'#718b78':'#b8aa9d';
 document.querySelector('.evidence-note').textContent=modelConnected?'Details are extracted from the conversation and linked to source turns. Customer-stated does not mean independently verified.':'This preview will not generate scripted questions. Connect the server-side model service to begin adaptive discovery.';
 document.querySelector('.draft-tag').textContent=model?(model.baselineProgress||'IN PROGRESS').replace(/_/g,' ').toUpperCase():'MODEL REQUIRED';
 document.getElementById('nextFocus').textContent=model&&model.currentInquiry?model.currentInquiry.replace(/_/g,' '):'Awaiting model connection and the first contribution';
 var env=document.querySelector('.environment');if(env)env.textContent=modelConnected?'ALPHA · MODEL CONNECTED':(endpoint?'ALPHA · CHECKING MODEL':'ALPHA · MODEL NOT CONNECTED');
 var foot=form.querySelector('.composer-foot span');if(foot)foot.textContent=modelConnected?'Your response is considered in the context of the full conversation.':(endpoint?'Checking the secure model service…':'The adaptive model service must be connected before discovery can run.');
}
async function checkModelConnection(){modelConnected=false;input.disabled=true;form.querySelector('.send').disabled=true;if(!endpoint){renderAnalysis();document.getElementById('analysisStatus').textContent='Model service not connected · Discovery is unavailable';return}try{var healthUrl=endpoint.replace(/\/chat\/?$/,'/health');var response=await fetch(healthUrl,{method:'GET',cache:'no-store'});if(!response.ok)throw Error('health check failed');var status=await response.json();modelConnected=!!status.ok&&!!status.modelConfigured&&!!status.apiKeyConfigured}catch(e){modelConnected=false}input.disabled=!modelConnected;form.querySelector('.send').disabled=!modelConnected;renderAnalysis();document.querySelectorAll('.agent-message .speaker').forEach(function(el){el.textContent=modelConnected?'IME ADVISOR · ADAPTIVE MODEL':'IME ADVISOR · MODEL NOT CONNECTED'});if(!modelConnected)showToast('The adaptive model service is not ready. Discovery is paused until the service is connected.')}
function resize(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,130)+'px'}
function applyModelResult(target,result){
 var M=window.IMEProjectModel;
 var customerTurn=target.conversation.turns[target.conversation.turns.length-1];
 (result.established_details||[]).forEach(function(item){
  if(!item.detail)return;
  var duplicate=target.facts.some(function(f){return f.current!==false&&f.statement===item.detail});
  if(duplicate)return;
  var sourceIds=(item.source_turn_ids||[]).filter(function(id){return target.conversation.turns.some(function(t){return t.turnId===id&&t.role==='customer'})});
  var status=['confirmed','estimated','hypothesis','unknown'].indexOf(item.evidence_status)>=0?item.evidence_status:'unknown';
  var fact=M.addFact(target,{category:item.category||'situational_baseline',statement:item.detail,status:status,source:'model_extraction',sourceTurnId:sourceIds[0]||customerTurn.turnId,limitations:['Model-extracted from customer conversation; not independently verified.']});
  fact.sourceTurnIds=sourceIds;
 });
 target.adaptiveContext=target.adaptiveContext||{};
 target.adaptiveContext.modelUnderstanding={
  establishedDetails:result.established_details||[],
  remainingUnknowns:result.remaining_unknowns||[],
  unverifiedHypotheses:result.unverified_hypotheses||[],
  situationSummary:result.situation_summary||'',
  currentInquiry:result.current_inquiry||'',
  decisionSummary:result.decision_summary||'',
  baselineProgress:result.baseline_progress||'beginning',
  offerAnalysis:!!result.offer_analysis,
  updatedAt:new Date().toISOString()
 };
 M.recordDecision(target,{focus:result.current_inquiry||'situational_discovery',journeyState:'exploration',action:result.next_action||'ask_contextual_follow_up',question:result.assistant_message,reason:result.decision_summary||'Model-selected next contribution.'});
 M.addTurn(target,'agent',result.assistant_message);
}
async function submit(text){
 text=(text||'').trim();if(!text||busy)return;
 if(!endpoint||!modelConnected){showToast('The adaptive model service is not connected. Your response has not been submitted.');renderAnalysis();return}
 busy=true;input.disabled=true;form.querySelector('.send').disabled=true;
 document.getElementById('analysisStatus').textContent='Considering the complete conversation…';
 var candidate=window.IMEProjectModel.snapshot(project);
 window.IMEProjectModel.addTurn(candidate,'customer',text);
 try{
  var response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({project:candidate})});
  var data=await response.json();
  if(!response.ok)throw new Error(data&&data.error?data.error:'The model service could not complete the request.');
  if(!data||typeof data.assistant_message!=='string'||!data.assistant_message.trim())throw new Error('The model returned an incomplete response. Please try again.'); var normalizedReply=data.assistant_message.trim().replace(/\s+/g,' ').toLowerCase();var normalizedCustomer=text.replace(/\s+/g,' ').trim().toLowerCase();var previousAgent=candidate.conversation.turns.slice(0,-1).reverse().find(function(t){return t.role==='agent'});var normalizedPrevious=previousAgent?previousAgent.text.trim().replace(/\s+/g,' ').toLowerCase():'';if(normalizedReply===normalizedCustomer||normalizedReply===normalizedPrevious)throw new Error('The model did not advance the conversation. Your response has not been saved; please try again.');
  applyModelResult(candidate,data);project=candidate;
  input.value='';resize();count.textContent='0 / 1600';
  addMessage(text,'customer');addMessage(data.assistant_message,'agent');
  renderAnalysis();saveProject();conversation.scrollTop=conversation.scrollHeight;
 }catch(error){
  document.getElementById('analysisStatus').textContent='Model request unsuccessful · Your response was not saved';
  showToast(error.message||'Unable to reach the model service. Your response remains in the text box.');
  renderAnalysis();
 }finally{
  busy=false;input.disabled=false;form.querySelector('.send').disabled=false;input.focus();
 }
}
function startProject(){project=window.IMEProjectModel.createProject({mode:'customer'});ensureOpeningTurn(project);saveProject();renderConversation();renderAnalysis();closeSessions();input.value='';resize();showToast('New conversation started. Your previous conversations are saved.')}
function openSessions(){renderSessionList();overlay.hidden=false;document.body.classList.add('dialog-open');document.getElementById('sessionsClose').focus()}
function closeSessions(){overlay.hidden=true;document.body.classList.remove('dialog-open')}
function renderSessionList(){var items=readSessions();updateSessionCount(items.length);sessionList.replaceChildren();if(!items.length){var empty=document.createElement('p');empty.className='sessions-empty';empty.textContent='No saved conversations yet. Your work will appear here as you continue.';sessionList.appendChild(empty);return}items.forEach(function(item){var row=document.createElement('div');row.className='session-row'+(project&&item.project.projectId===project.projectId?' active':'');var detail=document.createElement('div');detail.className='session-detail';var title=document.createElement('strong');title.textContent=item.title||'Untitled conversation';var meta=document.createElement('span');var turns=item.project.conversation.turns.filter(function(t){return t.role==='customer'}).length;meta.textContent=turns+' customer entr'+(turns===1?'y':'ies')+' · Updated '+new Date(item.updatedAt).toLocaleString();detail.appendChild(title);detail.appendChild(meta);var actions=document.createElement('div');actions.className='session-row-actions';var resume=document.createElement('button');resume.type='button';resume.className='resume-session';resume.textContent=project&&item.project.projectId===project.projectId?'Current':'Resume';resume.disabled=!!(project&&item.project.projectId===project.projectId);resume.addEventListener('click',function(){resumeProject(item.project.projectId)});actions.appendChild(resume);row.appendChild(detail);row.appendChild(actions);sessionList.appendChild(row)})}
function resumeProject(id){var item=readSessions().find(function(x){return x.project&&x.project.projectId===id});if(!item)return showToast('That saved conversation could not be found in this browser.');project=item.project;ensureOpeningTurn(project);closeSessions();renderConversation();renderAnalysis();saveProject();input.value='';resize();showToast('Conversation resumed. Your previous context is restored.')}
form.addEventListener('submit',function(e){e.preventDefault();submit(input.value)});input.addEventListener('input',function(){resize();count.textContent=input.value.length+' / 1600'});input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>620){e.preventDefault();form.requestSubmit()}});
document.getElementById('sessionsTrigger').addEventListener('click',openSessions);document.getElementById('sessionsClose').addEventListener('click',closeSessions);document.getElementById('newSession').addEventListener('click',startProject);overlay.addEventListener('click',function(e){if(e.target===overlay)closeSessions()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!overlay.hidden)closeSessions()});document.querySelector('.brand').addEventListener('click',function(e){e.preventDefault();showToast('You are viewing the isolated IME Alpha experience.')});
var saved=readSessions().sort(function(a,b){return new Date(b.updatedAt)-new Date(a.updatedAt)});if(saved.length){project=saved[0].project;ensureOpeningTurn(project);renderConversation();renderAnalysis();updateSessionCount(saved.length);saveProject();saveState.textContent='Saved on this device.'}else{project=window.IMEProjectModel.createProject({mode:'customer'});ensureOpeningTurn(project);saveProject();renderConversation();renderAnalysis()}
window.IMEAlphaDemo={getProject:function(){return window.IMEProjectModel.snapshot(project)},inspect:function(){return{projectId:project.projectId,turnCount:project.conversation.turns.length,facts:project.facts.length,modelUnderstanding:project.adaptiveContext&&project.adaptiveContext.modelUnderstanding||null}},context:function(){return project.adaptiveContext&&project.adaptiveContext.modelUnderstanding||null},reset:function(){localStorage.removeItem(STORAGE_KEY);window.location.reload()},save:saveProject,openConversations:openSessions,modelEndpointConfigured:!!endpoint,modelConnected:function(){return modelConnected}};
checkModelConnection();
})();