(function(){
'use strict';
var conversation=document.getElementById('conversation');
var form=document.getElementById('composer');
var input=document.getElementById('reply');
var count=document.getElementById('charCount');
var starter=document.getElementById('starterBlock');
var toast=document.getElementById('toast');
var turns=0,topic='general',lastPrompt='';
function showToast(message){toast.textContent=message;toast.classList.add('show');window.setTimeout(function(){toast.classList.remove('show')},2600)}
function addMessage(text,kind){
 var wrap=document.createElement('div');wrap.className='message '+(kind==='customer'?'customer-message':'agent-message');
 var avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=kind==='customer'?'YOU':'IME';
 var body=document.createElement('div');body.className='message-body';
 var speaker=document.createElement('span');speaker.className='speaker';speaker.textContent=kind==='customer'?'YOUR RESPONSE':'IME ADVISOR · ALPHA PREVIEW';
 var p=document.createElement('p');p.textContent=text;
 body.appendChild(speaker);body.appendChild(p);wrap.appendChild(avatar);wrap.appendChild(body);conversation.appendChild(wrap);
}
function setAnalysis(heard,areas,opportunity,status){
 document.getElementById('heard').textContent=heard;
 var list=document.getElementById('areas');list.replaceChildren();
 areas.forEach(function(item){var li=document.createElement('li');li.textContent=item;list.appendChild(li)});
 document.getElementById('opportunity').textContent=opportunity;
 document.getElementById('analysisStatus').textContent=status;
 document.querySelector('.status-dot').style.background='#718b78';
}
function classify(text){
 var t=text.toLowerCase();
 if(/safety|hazard|lift|injur|awkward|repetitive|risk/.test(t))return 'safety';
 if(/staff|labor|labour|hire|employee|operator|workforce|position|people/.test(t))return 'workforce';
 if(/production|throughput|capacity|bottleneck|keep up|behind|output|demand/.test(t))return 'capacity';
 if(/weld|machine|robot|automation|project|part|cell/.test(t))return 'automation';
 return 'general';
}
function responseFor(text){
 var t=text.toLowerCase();
 if(turns===1){
  topic=classify(text);
  if(topic==='capacity')return {reply:'When production falls behind, the constraint can show up in several places. It might be a machine waiting, a person moving or tending parts, or work building up between operations. Where do you notice the slowdown most clearly?',heard:'Production is not consistently keeping pace with demand.',areas:['Where work waits or accumulates','Machine and operator availability','Material movement between operations'],opportunity:'A capacity or material-flow improvement may be worth exploring. The source of the constraint is not established yet.',status:'Initial production concern captured'};
  if(topic==='workforce')return {reply:'That can put real pressure on the rest of the operation. It would help to understand the work behind that position. What does the person spend most of the shift doing, and what becomes difficult when the position is unfilled?',heard:'A production role is becoming difficult to staff.',areas:['Tasks performed during the shift','Effect of an unfilled position','Work that could be reassigned or supported'],opportunity:'Automation may help with repeatable or physically demanding tasks, while allowing experienced employees to focus elsewhere. The work itself needs to be understood first.',status:'Workforce concern captured'};
  if(topic==='safety')return {reply:'It is worth understanding the task and the exposure before drawing conclusions. What is happening during the work that concerns you—reaching near moving equipment, lifting, repetitive motion, or something different?',heard:'A task or work area raises a safety concern.',areas:['Specific task and exposure','Frequency and people involved','Existing safeguards and work practices'],opportunity:'An application-specific automation or process change may reduce exposure. Any safety benefit would need an appropriate risk assessment.',status:'Safety concern captured'};
  if(topic==='automation')return {reply:'We can start with the process and work outward from there. What product or part is involved, and what operation are you considering automating?',heard:'The customer is exploring a possible automation application.',areas:['Product, part and process','Current work sequence','Reason for considering automation'],opportunity:'A potential automation application is emerging. Feasibility will depend on the process, volume, variation and surrounding equipment.',status:'Automation exploration started'};
  return {reply:'Let's make the situation a little more concrete. Where in the operation does this show up, and what does it affect—people, production flow, quality, delivery or something else?',heard:'An operational improvement area has been introduced.',areas:['Where the issue occurs','Who or what it affects','Operational consequence'],opportunity:'The opportunity is not defined yet. Understanding the process and its impact will help determine what is worth investigating.',status:'Initial context captured'};
 }
 if(turns===2){
  var detail=text.length>180?text.slice(0,177)+'…':text;
  return {reply:'That helps clarify the picture. I want to separate what we know from what we still need to understand. Is this something that happens throughout the shift, or does it occur under particular conditions—such as certain parts, orders, machines or staffing levels?',heard:document.getElementById('heard').textContent+' '+detail,areas:Array.from(document.querySelectorAll('#areas li')).map(function(x){return x.textContent}).concat(['When and how often the condition occurs']),opportunity:document.getElementById('opportunity').textContent,status:'Building the operating context'};
 }
 return {reply:'That adds an important piece of context. The next step is to understand the scale and the outcome that matters most. What would a meaningful improvement look like for your team—more dependable output, less physical exposure, easier staffing, better quality or something else?',heard:document.getElementById('heard').textContent+' Additional operating detail provided.',areas:Array.from(document.querySelectorAll('#areas li')).map(function(x){return x.textContent}).concat(['Desired outcome and customer priority']),opportunity:'The investigation is beginning to connect the operating condition with the improvement the customer values. No system or financial conclusion has been validated.',status:'Customer priorities being explored'};
}
function submit(text){
 text=(text||'').trim();if(!text)return;
 if(starter&&starter.parentNode)starter.remove();
 addMessage(text,'customer');input.value='';resize();count.textContent='0 / 1600';turns++;
 var result=responseFor(text);
 window.setTimeout(function(){
  addMessage(result.reply,'agent');
  setAnalysis(result.heard,result.areas,result.opportunity,result.status);
  conversation.scrollTop=conversation.scrollHeight;
 },520);
}
document.querySelectorAll('.starter').forEach(function(button){button.addEventListener('click',function(){submit(button.getAttribute('data-message'))})});
form.addEventListener('submit',function(e){e.preventDefault();submit(input.value)});
function resize(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,130)+'px'}
input.addEventListener('input',function(){resize();count.textContent=input.value.length+' / 1600'});
input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>620){e.preventDefault();form.requestSubmit()}});
document.querySelector('.brand').addEventListener('click',function(e){e.preventDefault();showToast('You are viewing the isolated IME Alpha experience.')});
})();