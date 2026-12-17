(function(root){
'use strict';
var M=root.IMEProjectModel;
function clean(s){return String(s||'').replace(/\s+/g,' ').trim()}
function customerTurns(p){return p.conversation.turns.filter(function(t){return t.role==='customer'})}
function firstMatch(text,patterns){for(var i=0;i<patterns.length;i++){var m=text.match(patterns[i]);if(m&&m[1])return clean(m[1].replace(/[.,;]+$/,''))}return null}
function derive(p){
 var turns=customerTurns(p),text=turns.map(function(t){return t.text}).join(' '),low=text.toLowerCase();
 var product=firstMatch(text,[/\b(?:we make|we manufacture|we produce|we build)\s+(.+?)(?:\s+for\s+|[.;]|$)/i,/\b(?:our product is|the product is)\s+(.+?)(?:[.;]|$)/i]);
 var customer=firstMatch(text,[/\bfor\s+(?:our\s+)?(retailers?|customers?|distributors?|dealers?|hospitals?|manufacturers?|consumers?|stores?)\b/i,/\bwe sell (?:them|it) to\s+(.+?)(?:[.;]|$)/i]);
 var manual=/\b(by hand|manually|manual assembly|hand[- ]assemble|people assemble|operators assemble)\b/i.test(text);
 var assembly=/\b(assembl\w*|put together|kit(?:ting)?|packag\w*)\b/i.test(text);
 var components=/\b(components?|parts|items|pieces|supplies|materials|kits?)\b/i.test(text);
 var steps=/\b(first|then|next|after that|finally|steps?|sequence|process starts|process begins)\b/i.test(text);
 var equipment=/\b(machine|equipment|conveyor|robot|press|cnc|fixture|tooling|workstation|sealer|labeler)\b/i.test(text);\n var workSurface=/\b(tables?|benches|workbenches)\b/i.test(text);
 var people=/\b(people|employees|operators|workers|staff|team|assembler|assemblers)\b/i.test(text);
 var production=/\b(per shift|per day|per week|volume|units|orders|demand|throughput|capacity|cycle time|takt|shifts?)\b/i.test(text);
 var conditions=/\b(difficult|problem|issue|concern|behind|delay|downtime|scrap|rework|quality|safety|risk|shortage|struggl|can't|cannot|constraint|bottleneck)\b/i.test(text);
 var known=[];
 if(product)known.push({label:'Product',value:product});
 if(customer)known.push({label:'Customers',value:customer});
 if(assembly)known.push({label:'Work performed',value:manual?'Assembly is performed manually':'Assembly or kit preparation is part of the work'});
 if(components)known.push({label:'Materials',value:'The operation works with components, parts or materials'});
 if(steps)known.push({label:'Process detail',value:'Some process sequence or steps have been described'});
 if(workSurface)known.push({label:'Work surface',value:'Tables or benches have been mentioned as work surfaces'});\n if(equipment)known.push({label:'Equipment',value:'Production equipment or tools have been mentioned'});
 if(people)known.push({label:'People',value:'People or operators have been mentioned'});
 if(production)known.push({label:'Production',value:'Production volume, demand or scheduling has been mentioned'});
 if(conditions)known.push({label:'Operating conditions',value:'A current operating condition or concern has been raised'});
 var gaps=[];
 if(!product)gaps.push('Products and work performed');
 if(!assembly&&!steps)gaps.push(product?'How a '+product.replace(/^a |^an /i,'')+' is made or assembled':'How the work is carried out');
 if(!equipment)gaps.push('Equipment and workstations');
 if(!people)gaps.push('How people are involved');
 if(!production)gaps.push('Production organization and volume');
 if(!conditions)gaps.push('Current operating conditions and priorities');
 return{turnCount:turns.length,product:product,customer:customer,manual:manual,assembly:assembly,components:components,steps:steps,equipment:equipment,workSurface:workSurface,people:people,production:production,conditions:conditions,known:known,gaps:gaps,rawText:text,lowerText:low};
}
function nextQuestion(p,c){
 var turns=customerTurns(p),last=turns.length?turns[turns.length-1].text:'';
 if(!turns.length)return{question:'What does your operation make, and who do you make it for?',focus:'operation_and_product',reason:'Establish the product and the market it serves.'};
 if(turns.length===1){
  if(c.product)return{question:'How does a typical '+c.product.replace(/^a |^an /i,'').replace(/s$/,'')+' come together today?',focus:'manufacturing_process',reason:'The customer identified the product and its customers; the manufacturing process is still unknown.'};
  return{question:'Could you walk me through how the work gets done, from the first step to the finished product?',focus:'manufacturing_process',reason:'The product or work has been introduced, so the next step is to understand how it is carried out.'};
 }
 if(!c.assembly&&!c.steps)return{question:'What are the main steps involved in making the product?',focus:'manufacturing_process',reason:'The process itself remains unclear; ask for the work sequence without suggesting causes.'};
 if(c.assembly&&!c.steps)return{question:'What happens during the assembly, from the first action through to a finished kit?',focus:'process_detail',reason:'Assembly has been identified, but the actual sequence is not yet established.'};
 if(c.steps&&!c.equipment)return{question:c.workSurface?'Besides the tables you mentioned, what tools or equipment are used during those steps?':'What equipment or workstations are used at the steps you just described?',focus:'equipment_and_workstations',reason:'The customer has begun describing the process; now establish the equipment involved without repeating details already provided.'};
 if(c.steps&&!c.people)return{question:'Who carries out those steps, and how is the work organized across the operation?',focus:'people_and_work_organization',reason:'The process sequence is emerging; understand how people are involved without assuming a staffing issue.'};
 if(c.steps&&!c.production)return{question:'How is that work scheduled and managed across a typical day or shift?',focus:'production_organization',reason:'The process is partly understood; establish how production is organized.'};
 if(!c.conditions)return{question:'What should I understand about the way this operation runs day to day?',focus:'operating_conditions',reason:'The operating baseline is developing; invite the customer to identify relevant conditions in their own terms.'};
 return{question:'What else about the current operation would be important for me to understand?',focus:'baseline_clarification',reason:'The main baseline dimensions have been introduced; clarify remaining context before analysis.'};
}
function next(p,text){
 var priorAgent=p.conversation.turns.filter(function(t){return t.role==='agent'}).slice(-1)[0]||null;
 var turn=M.addTurn(p,'customer',text);
 var fact=M.addFact(p,{category:'situational_baseline',statement:text,status:'confirmed',source:'customer_statement',sourceTurnId:turn.turnId,limitations:['Records what the customer stated; it is not independent operational verification.']});
 var c=derive(p),choice=nextQuestion(p,c);
 p.adaptiveContext=p.adaptiveContext||{};
 p.adaptiveContext={version:'1.0',known:c.known,openQuestions:c.gaps,currentInquiry:choice.focus,lastCustomerTurnId:turn.turnId,respondingToAgentTurnId:priorAgent?priorAgent.turnId:null,updatedAt:new Date().toISOString()};
 var decision={focus:choice.focus,journeyState:'exploration',action:'ask_contextual_follow_up',question:choice.question,reason:choice.reason,evidenceFactId:fact.factId,respondsToTurnId:priorAgent?priorAgent.turnId:null,opportunityId:null};
 M.recordDecision(p,decision);
 return{decision:decision,project:p,latestFact:fact,context:c,baseline:{status:'in_progress',customerStatementCount:c.turnCount},opportunity:{description:'Opportunity assessment is deferred until the current operating situation is sufficiently understood.'}};
}
function context(p){return derive(p)}
function inspect(p){return{projectId:p.projectId,turnCount:p.conversation.turns.length,customerTurnCount:customerTurns(p).length,factCount:p.facts.length,opportunityCount:p.opportunities.length,currentFocus:p.conversation.currentFocus,journeyState:p.conversation.journeyState,adaptiveContext:p.adaptiveContext||null}}
root.IMEIntelligence={version:'0.4.0-contextual-awareness-demo',next:next,inspect:inspect,context:context};
})(typeof window!=='undefined'?window:globalThis);