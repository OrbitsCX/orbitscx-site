(function(){
'use strict';
var conversation=document.getElementById('conversation'),form=document.getElementById('composer'),input=document.getElementById('reply'),count=document.getElementById('charCount'),starter=document.getElementById('starterBlock'),toast=document.getElementById('toast');
var project=window.IMEProjectModel.createProject({mode:'customer'});
var busy=false;
function showToast(message){toast.textContent=message;toast.classList.add('show');window.setTimeout(function(){toast.classList.remove('show')},2600)}
function addMessage(text,kind){
 var wrap=document.createElement('div');wrap.className='message '+(kind==='customer'?'customer-message':'agent-message');
 var avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=kind==='customer'?'YOU':'IME';
 var body=document.createElement('div');body.className='message-body';
 var speaker=document.createElement('span');speaker.className='speaker';speaker.textContent=kind==='customer'?'YOUR RESPONSE':'IME ADVISOR · DECISION DEMO';
 var p=document.createElement('p');p.textContent=text;
 body.appendChild(speaker);body.appendChild(p);wrap.appendChild(avatar);wrap.appendChild(body);conversation.appendChild(wrap);
}
function renderAnalysis(result){
 var first=project.facts.find(function(f){return f.current!==false&&f.status==='confirmed'});
 document.getElementById('heard').textContent=first?first.statement:'Your description will help establish the current situation.';
 var list=document.getElementById('areas');list.replaceChildren();
 result.areas.forEach(function(item){var li=document.createElement('li');li.textContent=item;list.appendChild(li)});
 document.getElementById('opportunity').textContent=result.opportunity.description;
 document.getElementById('analysisStatus').textContent=project.facts.length+' customer statement'+(project.facts.length===1?'':'s')+' captured · '+project.opportunities.length+' emerging opportunity';
 document.querySelector('.status-dot').style.background='#718b78';
 var evidence=document.querySelector('.evidence-note');
 evidence.textContent='Customer statements are recorded as stated, not independently verified. Opportunity interpretations remain hypotheses until investigated.';
 var tag=document.querySelector('.draft-tag');tag.textContent='PRELIMINARY';
}
function resize(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,130)+'px'}
function submit(text){
 text=(text||'').trim();if(!text||busy)return;
 if(starter&&starter.parentNode)starter.remove();
 busy=true;input.disabled=true;form.querySelector('.send').disabled=true;
 addMessage(text,'customer');
 var result=window.IMEIntelligence.next(project,text);
 window.IMEProjectModel.addTurn(project,'agent',result.decision.question);
 input.value='';resize();count.textContent='0 / 1600';
 var live=document.getElementById('analysisStatus');live.textContent='Considering the operating context…';
 window.setTimeout(function(){
  addMessage(result.decision.question,'agent');
  renderAnalysis(result);
  busy=false;input.disabled=false;form.querySelector('.send').disabled=false;input.focus();
  conversation.scrollTop=conversation.scrollHeight;
 },480);
}
document.querySelectorAll('.starter').forEach(function(button){button.addEventListener('click',function(){submit(button.getAttribute('data-message'))})});
form.addEventListener('submit',function(e){e.preventDefault();submit(input.value)});
input.addEventListener('input',function(){resize();count.textContent=input.value.length+' / 1600'});
input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>620){e.preventDefault();form.requestSubmit()}});
document.querySelector('.brand').addEventListener('click',function(e){e.preventDefault();showToast('You are viewing the isolated IME Alpha experience.')});
window.IMEAlphaDemo={getProject:function(){return window.IMEProjectModel.snapshot(project)},inspect:function(){return window.IMEIntelligence.inspect(project)},reset:function(){window.location.reload()}};
})();