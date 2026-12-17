(function(root){
'use strict';
var M=root.IMEProjectModel;
var PROFILES={
 capacity:{focus:'production constraint',areas:['Where work waits or accumulates','Machine and operator availability','Material movement and production sequence'],questions:[
  'Where do you notice the slowdown most clearly—in front of a particular machine, between operations, or somewhere else?',
  'What tends to happen at that point? For example, is equipment waiting, are parts waiting for the next operation, or is an operator being pulled in several directions?',
  'How often does that condition occur, and what does it affect downstream?'
 ],opportunity:'A capacity or material-flow improvement may be worth exploring. The source of the constraint is not established yet.',hypothesis:'The constraint may relate to machine utilization, operator availability, material flow or an upstream/downstream process.'},
 workforce:{focus:'staffing and task demands',areas:['Tasks performed during the shift','Effect when the position is unfilled','Work that could be reassigned or supported'],questions:[
  'What does the person in that position spend most of the shift doing?',
  'When the position is unfilled, what work slows down or gets redistributed to other people?',
  'Is the difficulty mainly finding qualified people, retaining them, or the nature of the work itself?'
 ],opportunity:'Automation may support repeatable or physically demanding tasks and free experienced employees for other work. The task and its wider impact need to be understood first.',hypothesis:'Repeatable, physically demanding or difficult-to-staff tasks may be candidates for process improvement or automation.'},
 safety:{focus:'task exposure and safeguards',areas:['Specific task and potential exposure','Frequency and people involved','Existing safeguards and work practices'],questions:[
  'What is happening during the work that concerns you—reaching near moving equipment, lifting, repetitive motion, or something different?',
  'When does that exposure occur, and who typically performs the task?',
  'What safeguards or process changes are already in place?'
 ],opportunity:'A process change or automation application may reduce exposure. Any safety benefit requires an appropriate risk assessment.',hypothesis:'A process change or automation application may reduce exposure, subject to an appropriate risk assessment.'},
 automation:{focus:'candidate automation process',areas:['Product, part and process','Current work sequence','Volume, variation and changeovers'],questions:[
  'What product or part is involved, and what operation are you considering automating?',
  'Walk me through how that part moves through the operation today.',
  'What makes this process a candidate for automation now?'
 ],opportunity:'A potential automation application is emerging. Feasibility will depend on the process, volume, variation and surrounding equipment.',hypothesis:'The application may be suitable for further automation discovery, subject to process and engineering requirements.'},
 quality:{focus:'quality and rework',areas:['Defect or variation type','Where defects enter the process','Inspection, rework and scrap impact'],questions:[
  'What kind of quality issue are you seeing, and where in the process is it usually detected?',
  'Do you have a sense of where the variation is introduced, or is that part of what needs to be understood?',
  'How is it affecting the operation—scrap, rework time, delivery, or something else?'
 ],opportunity:'Process improvement, handling changes or automated inspection may be worth exploring after the source of variation is understood.',hypothesis:'Process consistency, handling or inspection may be contributing factors; the cause is not yet established.'},
 general:{focus:'operational discovery',areas:['How production is organized','Where work flows smoothly or becomes difficult','What the customer considers important'],questions:[
  'How is production going at the moment? Are there parts of the operation that are becoming harder to manage as the business changes?',
  'Which part of the operation takes the most attention to keep running smoothly?',
  'What would you most like to make easier or more dependable?'
 ],opportunity:'No specific automation opportunity has been established. Understanding the operation and its priorities comes first.',hypothesis:'There may be opportunities to improve the operation, but the relevant process and desired outcome have not yet been identified.'}
};
function hasProblemSignal(t){return /\b(can't|cannot|struggl|difficult|hard to|problem|issue|concern|risk|unsafe|behind|bottleneck|slow|shortage|not enough|too much|scrap|rework|variation|quality|hire|staff|labor|labour|injur|hazard|awkward|repetitive|ergonomic|automate|automation|robot|looking at|considering)\b/i.test(t)}
function classify(s){
 var t=s.toLowerCase();
 if(/safety|hazard|injur|awkward|repetitive|lift|ergonomic|unsafe/.test(t))return'safety';
 if(/staff|labor|labour|hire|employee|operator|workforce|position|people|retention/.test(t))return'workforce';
 if(/production|throughput|capacity|bottleneck|keep up|behind|output|demand|cycle time|slowdown/.test(t))return'capacity';
 if(/quality|scrap|reject|rework|inspection|variation/.test(t))return'quality';
 if(/automate|automation|robot|machine tending|load and unload|loading and unloading/.test(t))return'automation';
 return'general';
}
function next(p,text){
 var customerTurns=p.conversation.turns.filter(function(t){return t.role==='customer'}).length;
 var topic;
 if(customerTurns===0) topic=hasProblemSignal(text)?classify(text):'general';
 else topic=p.conversation.currentFocus||'general';
 var play=PROFILES[topic]||PROFILES.general;
 var turn=M.addTurn(p,'customer',text);
 var fact=M.addFact(p,{category:'customer_statement',statement:text,status:'confirmed',source:'customer_statement',sourceTurnId:turn.turnId,limitations:['Records what the customer stated; it is not independent operational verification.']});
 var opp=p.opportunities.find(function(o){return o.title===play.focus});
 if(!opp)opp=M.addOpportunity(p,{title:play.focus,description:play.opportunity,status:topic==='general'?'discovery':'emerging',evidenceFactIds:[fact.factId],hypotheses:[{statement:play.hypothesis,confidence:'low',status:'unvalidated'}],unknowns:play.areas,validationNeeds:topic==='safety'?['Appropriate safety risk assessment']:['Further operational discovery']});
 else{opp.evidenceFactIds.push(fact.factId);opp.updatedAt=new Date().toISOString()}
 var qIndex=customerTurns===0?0:Math.min(customerTurns,play.questions.length-1);
 var q=play.questions[qIndex];
 var d={focus:topic,journeyState:topic==='general'?'warm_up':customerTurns<2?'exploration':'investigation',action:'ask_follow_up',question:q,reason:'Assess the customer’s actual contribution and select a relevant next question without assuming the cause or desired solution.',evidenceFactId:fact.factId,opportunityId:opp.opportunityId};
 M.recordDecision(p,d);
 return{decision:d,project:p,opportunity:opp,latestFact:fact,topic:topic,areas:play.areas,provisionalOpportunity:play.opportunity};
}
function inspect(p){return{projectId:p.projectId,turnCount:p.conversation.turns.length,customerTurnCount:p.conversation.turns.filter(function(t){return t.role==='customer'}).length,factCount:p.facts.length,opportunityCount:p.opportunities.length,currentFocus:p.conversation.currentFocus,journeyState:p.conversation.journeyState}}
root.IMEIntelligence={version:'0.2.0-conversation-demo',next:next,inspect:inspect,classify:classify};
})(typeof window!=='undefined'?window:globalThis);
