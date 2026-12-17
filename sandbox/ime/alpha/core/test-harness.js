(function(root){
'use strict';
function assert(v,m){if(!v)throw Error('FAIL: '+m)}
function run(){
 var M=root.IMEProjectModel,E=root.IMEIntelligence;
 assert(!!M&&!!E,'modules loaded');
 var p=M.createProject({mode:'customer'});
 assert(p.schemaVersion==='1.0.0','schema version');
 var r=E.next(p,"We're a metal fabrication company. We do quite a bit of welding and machining.");
 assert(r.decision.focus==='situational_baseline','baseline is the first focus');
 assert(r.decision.action==='ask_baseline_question','baseline action selected');
 assert(r.decision.question.indexOf('How does work move')===0,'open process-flow question selected');
 assert(p.facts.length===1&&p.facts[0].status==='confirmed','customer statement evidence');
 assert(p.facts[0].source==='customer_statement','fact provenance');
 assert(p.opportunities.length===0,'no premature opportunity record');
 assert(!/equipment|staffing|material handling/.test(r.decision.question),'question does not plant alternative causes');
 var turn=M.addTurn(p,'customer',r.decision.question);
 var r2=E.next(p,'The flow moves through cutting, welding and then machining.');
 assert(r2.decision.question.indexOf('What equipment is used')===0,'next question probes a missing baseline dimension without a cause menu');
 var old=p.facts[0];
 var revised=M.correctFact(p,old.factId,{category:old.category,statement:'Correction: we only weld on the day shift.',status:'confirmed'});
 assert(revised.supersedesFactId===old.factId,'correction links prior fact');
 assert(old.current===false,'prior fact superseded');
 var snap=M.snapshot(p);snap.facts.length=0;
 assert(p.facts.length===3,'snapshot isolated');
 var q=M.createProject();var sr=E.next(q,'We cannot keep up with production.');
 assert(sr.decision.focus==='situational_baseline','problem statement does not skip baseline');
 assert(q.opportunities.length===0,'suspected causes do not become opportunity conclusions');
 return{passed:15,failed:0,message:'Baseline-first discovery contract checks passed.'};
}
root.IMEAlphaTests={run:run};
if(typeof module!=='undefined'&&module.exports)module.exports={run:run};
})(typeof window!=='undefined'?window:globalThis);
