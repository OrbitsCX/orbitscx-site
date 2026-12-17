(function(root){
'use strict';
var M=root.IMEProjectModel;
function allCustomerText(p){return p.facts.filter(function(f){return f.current!==false&&f.source==='customer_statement'}).map(function(f){return f.statement}).join(' ').toLowerCase()}
function contains(t,re){return re.test(t)}
function dimensions(t){
 return {
  operation:contains(t, /\b(make|manufactur|produc|build|fabricat|assemble|machine|weld|process|product|part)\w*\b/),
  flow:contains(t, /\b(flow|sequence|move through|step|upstream|downstream|route)\b/),
  equipment:contains(t, /\b(machine|equipment|press|lathe|mill|cnc|robot|conveyor|furnace|welder|saw|line|cell)\w*\b/),
  people:contains(t, /\b(people|employee|operator|worker|staff|welder|machinist|technician|team|shift)\w*\b/),
  production:contains(t, /\b(shift|volume|output|demand|schedule|production rate|cycle time|throughput|orders|capacity|units)\b/),
  conditions:contains(t, /\b(difficult|hard|problem|issue|concern|behind|delay|downtime|scrap|rework|quality|safety|risk|shortage|struggl|can't|cannot|variation|constraint|bottleneck)\b/)
 };
}
function nextQuestion(p,text,turnCount){
 var t=allCustomerText(p),d=dimensions(t),latest=text.toLowerCase();
 if(turnCount===1&&contains(latest,/\b(automate|automation|robot|machine tending|load and unload)\b/))
  return 'Could you walk me through how that process is performed today, from start to finish?';
 if(turnCount===1&&d.conditions&&!d.operation)
  return 'Could you describe the operation and where this situation is occurring?';
 if(!d.operation)
  return 'What does the operation make, and what are the main activities involved in producing it?';
 if(!d.flow)
  return 'How does work move through the operation, from the first step to the finished product?';
 if(!d.equipment)
  return 'What equipment is used in the process you have described?';
 if(!d.people)
  return 'How are people involved in carrying out that work during a typical shift?';
 if(!d.production)
  return 'How is production organized over a typical shift or workday?';
 if(!d.conditions)
  return 'What parts of the current operation require the most attention to keep production running as it does today?';
 return 'What else about the current operation would be important to understand before assessing it?';
}
function next(p,text){
 var customerTurns=p.conversation.turns.filter(function(t){return t.role==='customer'}).length;
 var turn=M.addTurn(p,'customer',text);
 var fact=M.addFact(p,{category:'situational_baseline',statement:text,status:'confirmed',source:'customer_statement',sourceTurnId:turn.turnId,limitations:['Records what the customer stated; it is not independent operational verification.']});
 var q=nextQuestion(p,text,customerTurns+1);
 var t=allCustomerText(p),d=dimensions(t),areas=[];
 if(!d.operation)areas.push('Products and manufacturing activities');
 if(!d.flow)areas.push('How work moves through the operation');
 if(!d.equipment)areas.push('Equipment and production systems');
 if(!d.people)areas.push('How people carry out the work');
 if(!d.production)areas.push('Production organization and operating conditions');
 if(!d.conditions)areas.push('Current operating challenges and priorities');
 if(!areas.length)areas.push('Clarify important details and verify emerging observations');
 var decision={focus:'situational_baseline',journeyState:'exploration',action:'ask_baseline_question',question:q,reason:'Establish the current operating situation before interpreting it or assessing opportunities.',evidenceFactId:fact.factId,opportunityId:null};
 M.recordDecision(p,decision);
 return{decision:decision,project:p,latestFact:fact,areas:areas,baseline:{status:'in_progress',dimensions:d,customerStatementCount:customerTurns+1},opportunity:{description:'Opportunity assessment is intentionally deferred until the current operating situation is sufficiently understood.'}};
}
function inspect(p){return{projectId:p.projectId,turnCount:p.conversation.turns.length,customerTurnCount:p.conversation.turns.filter(function(t){return t.role==='customer'}).length,factCount:p.facts.length,opportunityCount:p.opportunities.length,currentFocus:p.conversation.currentFocus,journeyState:p.conversation.journeyState}}
root.IMEIntelligence={version:'0.3.0-situational-baseline-demo',next:next,inspect:inspect,dimensions:dimensions};
})(typeof window!=='undefined'?window:globalThis);
