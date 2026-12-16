(function(){
var $=function(i){return document.getElementById(i)};
var ids=["capex","setup","training","disruption","supp","maintenance","software","consumables","ops","realize","shifts","hps","days","rate","esc","uptime","ramp","quality","overtime","throughput","avoided","other","safetyClaims","safetyLostTime","safetyAdmin","safetyReduction","safetyMethod","safetyFrequency","safetyIncidentCost","safetyRiskReduction","disc","yrs","lag","residual","tax","taxrate","dep","stSafety","stQuality","stStaffing","stCapacity","stShift","stScale"];
function num(i){
  var el=$(i); if(!el) return 0;
  var v=parseFloat(String(el.value).replace(/,/g,""));
  return isFinite(v)?v:0;
}
function clamp(v,lo,hi){return Math.min(hi,Math.max(lo,v))}
function money(v,full){
  if(!isFinite(v)) return "–";
  var a=Math.abs(v),s=v<0?"-":"";
  if(full||a<1000) return s+"$"+Math.round(a).toLocaleString("en-US");
  if(a>=1e9) return s+"$"+(a/1e9*(1+1e-12)).toFixed(a>=1e10?1:2)+"B";
  if(a>=1e6) return s+"$"+(a/1e6*(1+1e-12)).toFixed(a>=1e7?1:2)+"M";
  return s+"$"+Math.round(a/1e3)+"K";
}
function npv(cf,r){
  var t=0;
  for(var i=0;i<cf.length;i++) t+=cf[i]/Math.pow(1+r,i);
  return t;
}
function irr(cf){
  // Need a sign change for a real root
  var hasPos=false,hasNeg=false,lastSign=0,signChanges=0;
  for(var i=0;i<cf.length;i++){
    if(cf[i]>0){hasPos=true;if(lastSign<0)signChanges++;lastSign=1;}
    else if(cf[i]<0){hasNeg=true;if(lastSign>0)signChanges++;lastSign=-1;}
  }
  if(!hasPos||!hasNeg||signChanges!==1) return null;
  var lo=-0.99,hi=10,flo=npv(cf,lo),fhi=npv(cf,hi);
  // Expand upper bound if needed
  var guard=0;
  while(flo*fhi>0&&hi<100&&guard++<20){hi*=1.5;fhi=npv(cf,hi)}
  if(flo*fhi>0) return null;
  for(var k=0;k<100;k++){
    var m=(lo+hi)/2,fm=npv(cf,m);
    if(Math.abs(fm)<1e-7) return m;
    if(fm*flo>0){lo=m;flo=fm}else{hi=m;fhi=fm}
  }
  return (lo+hi)/2;
}
function calc(){
  var capex=Math.max(0,num("capex"));
  var setup=Math.max(0,num("setup")), training=Math.max(0,num("training")), disruption=Math.max(0,num("disruption"));
  var initial=capex+setup+training+disruption;
  var maintenance=Math.max(0,num("maintenance")), software=Math.max(0,num("software")), consumables=Math.max(0,num("consumables"));
  var realize=clamp(num("realize"),0,100)/100;
  var quality=Math.max(0,num("quality")), overtime=Math.max(0,num("overtime")), throughput=Math.max(0,num("throughput")), avoided=Math.max(0,num("avoided"));
  var scenario=(arguments.length&&isFinite(arguments[0]))?arguments[0]:1;
  var N=Math.max(1,Math.round(num("yrs")));
  var ops=Math.max(0,num("ops"));
  var sh=Math.max(0,num("shifts"));
  var hps=clamp(num("hps"),1,12); if(sh>0) hps=Math.min(hps,24/sh);
  var days=clamp(num("days"),1,365);
  var rate=Math.max(0,num("rate"));
  var esc=clamp(num("esc"),0,15)/100;
  var up=clamp(num("uptime"),0,100)/100;
  var ramp=clamp(num("ramp"),0,100)/100;
  var other=Math.max(0,num("other"));
  var safetyMethod=$("safetyMethod")?$("safetyMethod").value:"history";
  var safetyClaims=safetyMethod==="history"?Math.max(0,num("safetyClaims")):0;
  var safetyLostTime=safetyMethod==="history"?Math.max(0,num("safetyLostTime")):0;
  var safetyAdmin=safetyMethod==="history"?Math.max(0,num("safetyAdmin")):0;
  var safetyFrequency=safetyMethod==="expected"?Math.max(0,num("safetyFrequency")):0;
  var safetyIncidentCost=safetyMethod==="expected"?Math.max(0,num("safetyIncidentCost")):0;
  var safetyBase=safetyMethod==="history"?safetyClaims+safetyLostTime+safetyAdmin:safetyFrequency*safetyIncidentCost;
  var safetyReduction=clamp(num(safetyMethod==="history"?"safetyReduction":"safetyRiskReduction"),0,100)/100;
  var safetyBenefit=safetyBase*safetyReduction;
  var supp=clamp(num("supp"),0,30)/100;
  var disc=clamp(num("disc"),0,40)/100;
  var lagM=clamp(num("lag"),0,24);
  var lagY=lagM/12;
  var residual=Math.max(0,num("residual"));
  var useTax=$("tax")&&$("tax").checked;
  var tr=clamp(num("taxrate"),0,50)/100;
  var depYrs=clamp(Math.round(num("dep")||7),1,20);

  // Annual labor at today's rates, full attendance, before uptime/ramp
  var laborBase=ops*sh*hps*days*rate;
  // Full-run annual savings (year-0 dollars): labor adjusted for uptime + other
  var fullLabor=laborBase*up*realize;
  var fullBenefits=(fullLabor+quality+overtime+throughput+avoided+other+safetyBenefit)*scenario;
  var fullRun=fullBenefits;

  // Work in months so commissioning, first-year ramp-up, operating costs and support
  // are all prorated from the point the system begins producing benefits.
  function overlapMonths(a,b,start,end){return Math.max(0,Math.min(b,end)-Math.max(a,start));}
  var cf=[-initial],rows=[];
  for(var t=1;t<=N;t++){
    var yearStart=(t-1)*12,yearEnd=t*12;
    var liveMonths=overlapMonths(yearStart,yearEnd,lagM,yearEnd);
    var rampMonths=overlapMonths(yearStart,yearEnd,lagM,lagM+12);
    var fullMonths=Math.max(0,liveMonths-rampMonths);
    var live=liveMonths/12;
    // Ramp is the average benefit level during the first 12 months after production begins.
    var benefitFactor=(rampMonths*ramp+fullMonths)/12;
    var labor=laborBase*Math.pow(1+esc,t-1)*up*realize*scenario;
    var nonLabor=(quality+overtime+throughput+avoided+other+safetyBenefit)*scenario;
    var sav=(labor+nonLabor)*benefitFactor;
    // Operating costs begin when the system enters production; support begins after its first 12 live months.
    var supportMonths=overlapMonths(yearStart,yearEnd,lagM+12,yearEnd);
    var sup=capex*supp*(supportMonths/12);
    var otherCosts=(maintenance+software+consumables)*live;
    var pre=sav-sup-otherCosts;
    // Simplified straight-line depreciation starts when the asset is placed in service.
    var depMonths=overlapMonths(yearStart,yearEnd,lagM,lagM+depYrs*12);
    var dep=useTax?capex*depMonths/(depYrs*12):0;
    // No immediate tax benefit is assumed for operating losses or unused depreciation.
    var taxOps=useTax?-Math.max(0,pre)*tr:0;
    var shield=useTax?Math.min(Math.max(0,pre),dep)*tr:0;
    var net=useTax?pre+taxOps+shield:pre;
    var resAdd=0;
    if(t===N&&residual>0){
      var elapsedDepMonths=Math.min(depYrs*12,Math.max(0,yearEnd-lagM));
      var remainingBasis=capex*(1-elapsedDepMonths/(depYrs*12));
      var taxableGain=Math.max(0,residual-remainingBasis);
      resAdd=useTax?residual-taxableGain*tr:residual;
      net+=resAdd;
    }
    cf.push(net);
    rows.push({t:t,sav:sav,sup:sup,otherCosts:otherCosts,dep:dep,taxOps:taxOps,shield:shield,net:net,labor:labor,nonLabor:nonLabor,live:live,residual:resAdd});
  }

  var cum=[cf[0]];
  for(var i=1;i<cf.length;i++) cum.push(cum[i-1]+cf[i]);

  // Simple (undiscounted) payback from operating cash flow; residual value is excluded
  var cumP=[cf[0]];
  for(var i2=1;i2<cf.length;i2++) cumP.push(cumP[i2-1]+cf[i2]-rows[i2-1].residual);
  var pay=null;
  if(initial<=0){
    pay=0;
  }else{
    for(var j=1;j<cumP.length;j++){
      if(cumP[j]>=0){
        var prev=cumP[j-1];
        var flow=cf[j]-rows[j-1].residual;
        if(prev>=0){pay=(j===1?0:j-1);break}
        if(flow>0){pay=(j-1)+(-prev)/flow;break}
        pay=j;break;
      }
    }
  }

  var rr=irr(cf);
  var hoursYr=ops*sh*hps*days;
  var fte=ops*sh;
  return{
    cf:cf,cum:cum,rows:rows,pay:pay,
    npv:npv(cf,disc),irr:rr,
    run:fullRun,net:cum[cum.length-1],N:N,capex:capex,initial:initial,setup:setup,training:training,disruption:disruption,
    maintenance:maintenance,software:software,consumables:consumables,realize:realize,quality:quality,overtime:overtime,throughput:throughput,avoided:avoided,other:other,
    safetyMethod:safetyMethod,safetyClaims:safetyClaims,safetyLostTime:safetyLostTime,safetyAdmin:safetyAdmin,safetyFrequency:safetyFrequency,safetyIncidentCost:safetyIncidentCost,safetyBase:safetyBase,safetyReduction:safetyReduction,safetyBenefit:safetyBenefit,
    laborBase:laborBase,hoursYr:hoursYr,fte:fte,useTax:useTax,discount:disc,
    lagM:lagM,residual:residual,depYrs:depYrs,
    laborRun:fullLabor*scenario,
    otherRun:(quality+overtime+throughput+avoided+other)*scenario,
    safetyRun:safetyBenefit*scenario,
    annualOpEx:maintenance+software+consumables,annualSupport:capex*supp,taxRate:tr
  };
}
function chart(r){
  var W=620,H=298,L=58,R=12,T=14,B=48,n=r.cum.length;
  var mx=Math.max.apply(null,r.cum.concat([0]));
  var mn=Math.min.apply(null,r.cum.concat([0]));
  if(mx===mn){mx=mn+1}
  var pad=(mx-mn)*0.08||1; mx+=pad; if(mn<0) mn-=pad;
  /* round axis to clean steps (1, 2, 5 x 10^n) so zero always sits on a gridline */
  var raw=(mx-mn)/4,mag=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),f=raw/mag;
  var step=(f<=1?1:f<=2?2:f<=5?5:10)*mag;
  mn=Math.floor(mn/step+1e-9)*step; mx=Math.ceil(mx/step-1e-9)*step;
  if(mx===mn) mx=mn+step;
  var y=function(v){return T+(mx-v)/(mx-mn)*(H-T-B)};
  var bw=(W-L-R)/n,s="";
  var ticks=Math.round((mx-mn)/step);
  var tf=function(v){
    var a=Math.abs(v),sg=v<0?"-":"",t=function(x){return String(parseFloat(x.toFixed(2)))};
    if(a<1e-9) return "$0";
    if(a>=1e9) return sg+"$"+t(a/1e9)+"B";
    if(a>=1e6) return sg+"$"+t(a/1e6)+"M";
    if(a>=1e3) return sg+"$"+t(a/1e3)+"K";
    return sg+"$"+Math.round(a);
  };
  for(var k=0;k<=ticks;k++){
    var v=Math.round((mn+step*k)/step*1e6)/1e6*step,yy=y(v);
    s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="#e7e3de"/>';
    s+='<text x="'+(L-8)+'" y="'+(yy+4)+'" text-anchor="end">'+tf(v)+'</text>';
  }
  for(var i=0;i<n;i++){
    var v2=r.cum[i],x=L+i*bw+bw*0.18,w=bw*0.64,y0=y(0),y1=y(v2);
    s+='<rect x="'+x+'" y="'+Math.min(y0,y1)+'" width="'+w+'" height="'+Math.max(1,Math.abs(y1-y0))+'" fill="'+(v2<0?'#8a5440':'#476a95')+'"><title>Year '+i+': '+money(v2,true)+'</title></rect>';
    s+='<text x="'+(x+w/2)+'" y="'+(H-30)+'" text-anchor="middle">'+i+'</text>';
  }
  s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="#231f20" stroke-width="2"/>';
  s+='<text x="'+((L+W-R)/2)+'" y="'+(H-8)+'" text-anchor="middle">Year</text>';
  if(r.pay!==null&&r.pay>0){
    var bx=L+(r.pay+0.5)*bw;
    bx=Math.min(W-R,Math.max(L,bx));
    s+='<line x1="'+bx+'" x2="'+bx+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#231f20" stroke-dasharray="4 4"/>';
    var anchor=bx>W-150?'end':'start',tx=anchor==='end'?bx-6:bx+6;
    s+='<text x="'+tx+'" y="'+(T+12)+'" text-anchor="'+anchor+'" style="fill:#231f20;font-weight:700">Break-even: '+payLabel(r.pay,r.N)+'</text>';
  }
  $("chart").innerHTML=s;
}
function table(r){
  var tax=r.useTax, res=r.residual>0;
  var h='<tr><th>Year</th><th>'+(tax?'Benefits (pre-tax)':'Benefits')+'</th><th>Support</th><th>Other operating costs</th>';
  if(tax) h+='<th>Income tax on operations</th><th>Depreciation tax shield</th>';
  if(res) h+='<th>Residual value'+(tax?' (after tax)':'')+'</th>';
  h+='<th>'+(tax?'Net cash flow (after tax)':'Net cash flow')+'</th><th>Cumulative</th></tr>';
  var blanks=3+(tax?2:0)+(res?1:0);
  h+='<tr><td>0</td>';
  for(var b=0;b<blanks;b++) h+='<td></td>';
  h+='<td class="neg">'+money(r.cf[0],true)+'</td><td class="neg">'+money(r.cum[0],true)+'</td></tr>';
  var T={sav:0,sup:0,oc:0,tx:0,sh:0,rs:0,net:r.cf[0]};
  r.rows.forEach(function(x){
    var cum=r.cum[x.t];
    T.sav+=x.sav;T.sup+=x.sup;T.oc+=x.otherCosts;T.tx+=x.taxOps;T.sh+=x.shield;T.rs+=x.residual;T.net+=x.net;
    h+='<tr><td>'+x.t+'</td><td>'+money(x.sav,true)+'</td><td>'+(x.sup?money(-x.sup,true):'–')+'</td><td>'+(x.otherCosts?money(-x.otherCosts,true):'–')+'</td>';
    if(tax) h+='<td>'+(x.taxOps?money(x.taxOps,true):'–')+'</td><td>'+(x.shield?money(x.shield,true):'–')+'</td>';
    if(res) h+='<td>'+(x.residual?money(x.residual,true):'–')+'</td>';
    h+='<td class="'+(x.net<0?'neg':'')+'">'+money(x.net,true)+'</td>';
    h+='<td class="'+(cum<0?'neg':'')+'">'+money(cum,true)+'</td></tr>';
  });
  h+='<tr class="tot"><td>Total</td><td>'+money(T.sav,true)+'</td><td>'+money(-T.sup,true)+'</td><td>'+money(-T.oc,true)+'</td>';
  if(tax) h+='<td>'+money(T.tx,true)+'</td><td>'+money(T.sh,true)+'</td>';
  if(res) h+='<td>'+money(T.rs,true)+'</td>';
  h+='<td class="'+(T.net<0?'neg':'')+'">'+money(T.net,true)+'</td><td></td></tr>';
  $("tbl").innerHTML=h;
}
function payLabel(pay,N){
  if(pay===null) return "Over "+N+" yrs";
  if(pay<=0) return "Awaiting inputs";
  if(pay<1){var mo=Math.max(1,Math.round(pay*12));return mo+(mo===1?" month":" months")}
  // Months up to 3 years so scenario comparisons share a unit
  if(pay<3){var mo2=Math.round(pay*12);return mo2+(mo2===1?" month":" months")}
  return pay.toFixed(1)+" years";
}
function lastResult(){return window.__roiLast||null}
function breakEven(r){
  var low=0,high=5;
  for(var i=0;i<40;i++){var mid=(low+high)/2;if(calc(mid).npv>=0)high=mid;else low=mid;}
  var factor=high,txt;
  if(r.npv>=0){txt='At the current assumptions, NPV is positive. Annual benefits could fall to about '+Math.round(factor*100)+'% of the entered estimate before NPV reaches zero.';}
  else if(factor>=4.99){txt='NPV remains negative even when annual benefits are multiplied by five. Review project cost, operating costs, and the benefit assumptions.';}
  else{txt='To reach approximately zero NPV at the selected discount rate, annual benefits would need to be about '+Math.round(factor*100)+'% of the entered estimate.';}
  return{factor:factor,txt:txt};
}
function scenarioList(r){
  return [{label:"Conservative",factor:.75,desc:"Labor + other annual benefits 25% lower"},{label:"Expected",factor:1,desc:"Current benefit and cost assumptions"},{label:"Upside",factor:1.15,desc:"Labor + other annual benefits 15% higher"}].map(function(sc){
    return{label:sc.label,desc:sc.desc,q:(sc.factor===1?r:calc(sc.factor))};
  });
}
function delayInfo(r){
  var preNet=r.run-r.annualOpEx-r.annualSupport;
  var depreciation=r.capex/r.depYrs;
  var netYr=r.useTax?preNet-Math.max(0,preNet)*r.taxRate+Math.min(Math.max(0,preNet),depreciation)*r.taxRate:preNet;
  var pvLoss=(r.npv>0)?r.npv*r.discount/(1+r.discount):null;
  return{netYr:netYr,netMo:netYr/12,pvLoss:pvLoss,preNet:preNet,run:r.run,annualOpEx:r.annualOpEx,annualSupport:r.annualSupport};
}
function renderScenarios(r){
  var grid=$("scenarioGrid"),be=$("roiBreakEven"); if(!grid||!be)return;
  grid.innerHTML=scenarioList(r).map(function(s){var q=s.q;var irrTxt=q.irr===null?"n/a":(q.irr*100).toFixed(1)+"%";return '<div class="scenario-card"><small>'+s.label+'</small><strong>'+money(q.npv,true)+'</strong><small>'+(r.useTax?"NPV after tax":"NPV")+'</small><p>Payback: '+payLabel(q.pay,q.N)+' · IRR: '+irrTxt+'</p><p>'+s.desc+'</p></div>';}).join("");
  be.innerHTML='<h3>Break-even sensitivity</h3><p class="fine">'+breakEven(r).txt+' This is a mathematical sensitivity, not a forecast; validate the benefit assumptions with operations and finance.</p>';
}
function update(){
  var safetyMethodEl=$("safetyMethod");
  if(safetyMethodEl){var hist=$("safetyHistoryFields"),expected=$("safetyExpectedFields");if(hist)hist.hidden=safetyMethodEl.value!=="history";if(expected)expected.hidden=safetyMethodEl.value!=="expected";}
  var taxrow=$("taxrow");
  if(taxrow) taxrow.hidden=!($("tax")&&$("tax").checked);
  // Do not show a calculated payback until all four core questions are answered.
  var coreIds=["capex"];
  var missingCore=coreIds.some(function(id){
    var el=$(id);
    return !el || String(el.value).trim()==="";
  });
  var badge=$("o-badge"), sum=$("o-summary");
  if(missingCore){
    window.__roiLast=null;
    $("o-pay").textContent="Your estimate will appear here";
    if(badge){badge.className="roi-badge";badge.textContent="Ready when you are";}
    if(sum) sum.textContent="Enter the IME project cost above to see estimated payback and ROI. Labor assumptions are optional, so you can build a case without an existing staffing baseline.";
    ["o-npv","o-irr","o-run","o-net","o-fte","o-hrs","o-lab"].forEach(function(id){var el=$(id);if(el)el.textContent="—";});
    ["o-drv-labor","o-drv-safety","o-drv-other","o-drv-cost"].forEach(function(id){var el=$(id);if(el)el.textContent="—";});
    var basis=$("o-basis");if(basis)basis.textContent="Enter the IME project cost to calculate your estimate. Labor assumptions are optional when there is no current staffing baseline.";
    var wait=$("o-wait");if(wait)wait.textContent="Your cost-of-delay estimate will appear once the IME project cost is entered.";
    var nl=$("o-nl");if(nl)nl.textContent="Net gain over period";
    var chartEl=$("chart"),tblEl=$("tbl"),grid=$("scenarioGrid"),be=$("roiBreakEven");
    if(chartEl)chartEl.innerHTML="";
    if(tblEl)tblEl.innerHTML="";
    if(grid)grid.innerHTML="";
    if(be)be.innerHTML="";
    var echo=$("laborEcho");if(echo){echo.hidden=true;echo.innerHTML="";echo.dataset.state="idle";}
    window.__roiLead={ready:false,pay:"—",net:0,tax:false};
    if(window.roiLeadUpdate)window.roiLeadUpdate();
    return;
  }
  var r=calc();
  window.__roiLast=r;
  $("o-pay").textContent=payLabel(r.pay,r.N);
  if(window.roiMarkExample) window.roiMarkExample();
  $("o-npv").textContent=money(r.npv);
  $("o-irr").textContent=r.irr===null?"n/a":(r.irr*100).toFixed(1)+"%";
  $("o-run").textContent=money(r.run);
  $("o-nl").textContent=(r.useTax?"Cumulative net cash flow (after tax) over ":"Cumulative net cash flow over ")+r.N+" years";
  $("o-net").textContent=money(r.net);
  var basis=$("o-basis");
  if(basis){
    var taxNote=r.useTax?" NPV, IRR and net cash flows are after tax; annual benefits are shown pre-tax.":" ";
    basis.textContent=(r.hoursYr>0?"Based on "+r.hoursYr.toLocaleString("en-US",{maximumFractionDigits:0})+" labor-hours a year at full staffing ("+money(r.laborBase,true)+" before uptime).":"No current labor baseline entered; labor savings are zero and the model uses the other quantified benefits.")+taxNote;
  }
  // Clarify KPI row labels for tax mode
  var npvDt=document.querySelector('#roi .kpi dt');
  var dts=document.querySelectorAll('#roi .kpi dt');
  if(dts&&dts.length>=4){
    dts[0].textContent=r.useTax?"Net present value (after tax)":"Net present value";
    dts[1].textContent=r.useTax?"Internal rate of return (after tax)":"Internal rate of return";
    dts[2].textContent=r.useTax?"Annual benefits at full run rate (pre-tax, today’s $)":"Annual benefits at full run rate (today’s $)";
  }
  // Badge + plain-language summary
  var badge=$("o-badge"), sum=$("o-summary");
  if(badge){
    badge.className="roi-badge";
    if(r.initial<=0){badge.textContent="Ready when you are"}
    else if(r.pay!==null&&r.pay<=1.75){badge.textContent="Fast capital recovery";badge.classList.add("fast")}
    else if(r.pay!==null&&r.pay<=3){badge.textContent="Steady capital recovery";badge.classList.add("mid")}
    else if(r.pay!==null){badge.textContent="Longer-horizon recovery";badge.classList.add("long")}
    else{badge.textContent="Outside this analysis window";badge.classList.add("slow")}
  }
  if(sum){
    var taxPhrase=r.useTax?" after tax":"";
    var lagNote=r.lagM>0?" Benefits are modeled to begin after a "+r.lagM+"-month install/start-up lag.":"";
    if(r.initial<=0){
      sum.textContent="Enter a project cost to see how long the investment takes to pay back.";
    }else if(r.pay===null){
      sum.textContent="With these assumptions the project doesn’t pay back from operating cash flow within "+r.N+" years"+taxPhrase+"."+(r.residual>0&&r.npv>=0?" Residual value at the end of the period brings the overall result positive.":"")+" That doesn’t mean automation is wrong — the scope, volume, or timing may not be right yet. We’re happy to look at it with you."+lagNote;
    }else{
      var pl=payLabel(r.pay,r.N);
      sum.textContent="The project pays for itself in "+pl+(r.npv>=0?" and is NPV-positive over "+r.N+" years"+taxPhrase+".":", but NPV is negative over "+r.N+" years at your discount rate"+taxPhrase+".")+lagNote;
    }
  }
  // Labor echo beside inputs — only after the user has touched labor-related cores
  var echo=$("laborEcho");
  if(echo){
    var laborTouched = (window.roiCoreTouched && (window.roiCoreTouched("ops") || window.roiCoreTouched("shifts") || window.roiCoreTouched("rate")));
    if(laborTouched && r.hoursYr > 0){
      echo.hidden = false;
      echo.dataset.state = "live";
      echo.innerHTML = "That’s about <strong>"+r.hoursYr.toLocaleString("en-US",{maximumFractionDigits:0})+"</strong> labor-hours a year, roughly <strong>"+money(r.laborBase)+"</strong> in annual labor cost at these inputs.";
    } else {
      echo.hidden = true;
      echo.dataset.state = "idle";
      echo.innerHTML = "";
    }
  }
  // Value drivers
  var dl=$("o-drv-labor"), dor=$("o-drv-other"), dc=$("o-drv-cost");
  if(dl) dl.innerHTML=money(r.laborRun)+"<small>after uptime &amp; capture %</small>";
  var ds=$("o-drv-safety"); if(ds) ds.innerHTML=money(r.safetyRun)+"<small>attributable costs × reduction %</small>";
  if(dor) dor.innerHTML=money(r.otherRun)+"<small>quality, OT, capacity, other</small>";
  if(dc) dc.innerHTML=money(r.annualOpEx+r.annualSupport)+"<small>maintenance, software, consumables, support after first 12 production months</small>";
  // Displacement snapshot
  var fteEl=$("o-fte"), hrsEl=$("o-hrs"), labEl=$("o-lab");
  if(fteEl) fteEl.textContent=(Math.round(r.fte*10)/10).toLocaleString("en-US");
  if(hrsEl) hrsEl.textContent=r.hoursYr.toLocaleString("en-US",{maximumFractionDigits:0});
  if(labEl) labEl.textContent=money(r.laborBase);
  // Cost of waiting
  var safetyHistory=$("safetyHistoryFields"),safetyExpected=$("safetyExpectedFields");
  if(safetyHistory)safetyHistory.hidden=r.safetyMethod!=="history";
  if(safetyExpected)safetyExpected.hidden=r.safetyMethod!=="expected";
  var safetyPreview=$("safetyBenefitPreview");
  if(safetyPreview)safetyPreview.textContent=r.safetyMethod==="history"
    ?"Estimated annual safety-related savings: "+money(r.safetyBenefit,true)+" ("+money(r.safetyBase,true)+" documented annual costs × "+Math.round(r.safetyReduction*100)+"% expected reduction)."
    :"Estimated annual safety-related savings: "+money(r.safetyBenefit,true)+" ("+r.safetyFrequency.toFixed(2)+" incidents/year × "+money(r.safetyIncidentCost,true)+" per incident × "+Math.round(r.safetyReduction*100)+"% expected reduction).";
  var waitEl=$("o-wait");
  if(waitEl){
    var dly=delayInfo(r);
    if(dly.netYr<=0){
      waitEl.innerHTML="<strong>Cost of delay:</strong> At these inputs the project has no net benefit at run rate, so delaying it does not forgo value.";
    }else{
      waitEl.innerHTML="<strong>Cost of delay:</strong> At full run rate the project is worth about <strong>"+money(dly.netMo,true)+"</strong> a month ("+money(dly.netYr,true)+" a year) in net benefit"+(r.useTax?" after tax":"")+", so each month of delay forgoes roughly that amount."+(dly.pvLoss!==null?" Pushing the whole project back 12 months would lower its NPV by about <strong>"+money(dly.pvLoss,true)+"</strong>.":"")+" Context for timing only; it is not part of NPV or payback.";
    }
  }
  var cta=$("o-cta"); if(cta) cta.innerHTML="";
  window.__roiLead={ready:true,pay:payLabel(r.pay,r.N),net:delayInfo(r).netYr,tax:!!r.useTax};if(window.roiLeadUpdate)window.roiLeadUpdate();
  chart(r); table(r); renderScenarios(r);
}
ids.forEach(function(i){
  var el=$(i); if(!el) return;
  el.addEventListener("input",update);
  el.addEventListener("change",update);
});
function restoreRoiDefaults(){
  var fields=document.querySelectorAll("#roi .roi-in input:not([type=button]):not([type=submit]):not([type=reset]), #roi .roi-in select, #roi .roi-in textarea");
  fields.forEach(function(el){
    if(el.type==="checkbox"||el.type==="radio") el.checked=el.defaultChecked;
    else if(el.tagName==="SELECT"){
      Array.prototype.forEach.call(el.options,function(opt){opt.selected=opt.defaultSelected;});
    }else el.value=el.defaultValue;
  });
}
var restoreBtn=$("roiRestore");
if(restoreBtn){
  restoreBtn.addEventListener("click",function(){
    if(window.roiIsEdited&&window.roiIsEdited()&&!window.confirm("Start over with the example numbers? Your changes will be cleared."))return;
    restoreRoiDefaults();
    update();
    if(window.roiReset)window.roiReset();
    restoreBtn.focus();
  });
}
var resetBtn=$("roiReset");
if(resetBtn){
  resetBtn.setAttribute("aria-label","Clear all ROI calculator variables and notes");
  resetBtn.addEventListener("click",function(){
    if(!window.confirm("Clear all calculator variables, selections, and project notes? This cannot be undone.")) return;
    var fields=document.querySelectorAll("#roi .roi-in input:not([type=button]):not([type=submit]):not([type=reset]), #roi .roi-in select, #roi .roi-in textarea");
    // Planning assumptions go back to their defaults; a blank would read as zero (1 hour, 1 day) and understate savings.
    var keepDefault=["hps","days","realize","uptime","ramp","esc","supp","disc","yrs","lag","taxrate","dep"];
    fields.forEach(function(el){
      if(keepDefault.indexOf(el.id)>-1){
        if(el.tagName==="SELECT") Array.prototype.forEach.call(el.options,function(o){o.selected=o.defaultSelected;});
        else el.value=el.defaultValue;
      }
      else if(el.type==="checkbox"||el.type==="radio") el.checked=false;
      else if(el.tagName==="SELECT") el.selectedIndex=0;
      else el.value="";
    });
    update();
    if(window.roiReset){
      window.roiReset();
      var banner=document.getElementById("roiBanner"),bannerText=document.getElementById("roiBannerText"),tag=document.getElementById("roiTag");
      if(banner)banner.dataset.state="blank";
      if(bannerText)bannerText.innerHTML="<strong>Calculator cleared.</strong> Enter your project assumptions to begin a new estimate.";
      if(tag)tag.textContent="Blank estimate";
    }
    resetBtn.focus();
  });
}
/* Reapply the authored example defaults on every fresh page load, then
   run the calculator once so the sample outputs are populated immediately.
   Input/change handlers keep every output synchronized after visitor edits. */
restoreRoiDefaults();
update();
var printBtn=$("roiPrint");
function escHTML(v){
  return String(v==null?"":v).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function rSafetyMethodInactive(id){
  var method=$("safetyMethod")?$("safetyMethod").value:"history";
  if(method==="history") return ["safetyFrequency","safetyIncidentCost","safetyRiskReduction"].indexOf(id)>-1;
  return ["safetyClaims","safetyLostTime","safetyAdmin","safetyReduction"].indexOf(id)>-1;
}
function reportAssumptions(taxOn){
  var MONEY={capex:1,setup:1,training:1,disruption:1,maintenance:1,software:1,consumables:1,quality:1,overtime:1,throughput:1,avoided:1,other:1,residual:1,safetyClaims:1,safetyLostTime:1,safetyAdmin:1,safetyIncidentCost:1};
  var PCT={realize:1,esc:1,uptime:1,ramp:1,disc:1,taxrate:1,safetyReduction:1,safetyRiskReduction:1};
  var groups=[
    {title:"Investment and ownership costs",rows:[["capex","Cell and installation cost"],["setup","Customer-side costs outside the IME quote (one-time)"],["training","Training and changeover (one-time)"],["disruption","Production loss during install"],["maintenance","Annual maintenance and repairs"],["software","Annual software and licenses"],["consumables","Annual tooling, consumables and other operating costs"],["supp","Annual support after first 12 production months"]]},
    {title:"Labor and staffing",rows:[["ops","Operator assignments per shift"],["shifts","Shifts per day"],["hps","Hours per shift"],["days","Operating days per year"],["rate","Burdened labor rate"],["esc","Yearly wage growth"],["realize","Share of labor value captured"]]},
    {title:"Performance and annual benefits",rows:[["uptime","System availability"],["ramp","Ramp during first 12 months of production"],["quality","Scrap and rework reduction"],["overtime","Overtime and temporary labor reduction"],["throughput","Value of added capacity or speed"],["avoided","Avoided future hires or vacancies"],["other","Other annual benefits"],["safetyMethod","Safety valuation method"],["safetyClaims","Medical and workers’ compensation costs attributable to this process"],["safetyLostTime","Lost-time, replacement labor and disruption costs"],["safetyAdmin","Incident administration and other documented costs"],["safetyReduction","Expected reduction in attributable safety costs"],["safetyFrequency","Estimated incidents per year"],["safetyIncidentCost","Estimated total cost per incident"],["safetyRiskReduction","Expected reduction in exposure"]]},
    {title:"Financial settings",rows:[["disc","Discount rate"],["yrs","Analysis period"],["lag","Months until benefits start"],["residual","Residual value at end of period"],["tax","Income tax effects"],["taxrate","Tax rate"],["dep","Depreciation period (straight-line, cell cost only)"]]}
  ];
  var html="";
  groups.forEach(function(g){
    var rows="";
    g.rows.forEach(function(p){
      var id=p[0],el=$(id); if(!el) return;
      if((id==="taxrate"||id==="dep")&&!taxOn) return;
      if(rSafetyMethodInactive(id)) return;
      var v;
      if(id==="tax") v=taxOn?"Included (after-tax results)":"Not included (pre-tax results)";
      else if(el.tagName==="SELECT") v=el.options[el.selectedIndex].text;
      else if(MONEY[id]) v="$"+num(id).toLocaleString("en-US");
      else if(id==="supp") v=num(id)+"% of cell cost";
      else if(PCT[id]) v=num(id)+"%";
      else if(id==="rate") v="$"+num(id).toLocaleString("en-US")+"/hour";
      else if(id==="dep") v=num(id)+" years";
      else if(id==="lag") v=num(id)+" months";
      else v=num(id).toLocaleString("en-US");
      rows+='<tr><th>'+escHTML(p[1])+'</th><td>'+escHTML(v)+'</td></tr>';
    });
    html+='<div class="agroup"><h3>'+escHTML(g.title)+'</h3><table class="kv">'+rows+'</table></div>';
  });
  return html;
}
function reportContext(){
  var out="";
  [["Business problem or current constraint","bcProblem"],["Risks, dependencies and decision notes","bcNotes"]].forEach(function(pair){
    var el=$(pair[1]),v=el?String(el.value||"").trim():"";
    if(v) out+='<div class="note"><h3>'+escHTML(pair[0])+'</h3><p>'+escHTML(v).replace(/\n/g,"<br>")+'</p></div>';
  });
  var strat=[["stSafety","Safety or ergonomics exposure"],["stQuality","Quality consistency, scrap or traceability"],["stStaffing","Recruiting, retention or attendance difficulty"],["stCapacity","Known demand beyond current capacity"],["stShift","Path to additional shifts or lights-out"],["stScale","First cell in a multi-cell or multi-site roadmap"]];
  var chips="";
  strat.forEach(function(s){var el=$(s[0]); if(el&&el.checked) chips+='<li>'+escHTML(s[1])+'</li>';});
  if(chips) out+='<div class="note"><h3>Strategic factors flagged</h3><ul class="chips">'+chips+'</ul><p class="muted">These flags provide decision context. Only separately quantified dollar benefits are included in NPV, IRR and payback.</p></div>';
  return out;
}
function payBand(pay,N){
  if(pay===null) return {key:"slow",label:"Outside this analysis window",hint:"Payback is beyond the years modeled — refine scope, horizon, or assumptions"};
  if(pay<=1.75) return {key:"fast",label:"Fast capital recovery",hint:"Cash returns quickly under these assumptions"};
  if(pay<=3) return {key:"mid",label:"Steady capital recovery",hint:"A common range for many automation projects"};
  return {key:"long",label:"Longer-horizon recovery",hint:"Still recovers inside the analysis window; often fits capacity, quality, or multi-shift strategy"};
}
function reportSummary(r,cons){
  var band=payBand(r.pay,r.N);
  var disc=((r.discount||0)*100).toFixed(1).replace(/\.0$/,"");
  var proj=($("bcProject")&&$("bcProject").value.trim())||"This project";
  var t=proj+" requires "+money(r.initial,true)+". ";
  if(r.pay===null) t+="Payback is outside the "+r.N+"-year window. ";
  else t+="Payback "+payLabel(r.pay,r.N)+" ("+band.label+"). ";
  t+="NPV "+money(r.npv,true)+" at "+disc+"%.";
  return t;
}
function execSummaryHtml(r,cons,band,taxOn){
  var disc=((r.discount||0)*100).toFixed(1).replace(/\.0$/,"");
  var proj=($("bcProject")&&$("bcProject").value.trim())||"This project";
  var rows=[];
  function row(label,value){rows.push('<div class="exec-row"><span>'+escHTML(label)+'</span><strong>'+value+'</strong></div>');}
  row("Project",escHTML(proj));
  row("Total investment",escHTML(money(r.initial,true)));
  if(r.pay===null) row("Simple payback",escHTML("Outside "+r.N+"-year window"));
  else row("Simple payback",escHTML(payLabel(r.pay,r.N)));
  row("Recovery band",escHTML(band.label));
  row(taxOn?"NPV (after tax)":"Net present value",escHTML(money(r.npv,true))+' <em>at '+escHTML(disc)+'%</em>');
  if(r.irr!==null) row(taxOn?"IRR (after tax)":"Internal rate of return",escHTML((r.irr*100).toFixed(1)+"%"));
  row(taxOn?"Cumulative net cash flow (after tax)":"Cumulative net cash flow",escHTML(money(r.net,true))+' <em>over '+r.N+' years</em>');
  if(cons){
    var cPay=cons.pay===null?"outside period":payLabel(cons.pay,cons.N);
    row("If benefits are 25% lower","NPV "+escHTML(money(cons.npv,true))+" · payback "+escHTML(cPay));
  }
  if(r.lagM>0) row("Benefit start","After "+escHTML(String(r.lagM))+"-month install / start-up lag");

  /* Qualitative decision context — only when the planner provided it */
  var qual=[];
  var problemEl=$("bcProblem");
  var problemTxt=problemEl?String(problemEl.value||"").trim():"";
  if(problemTxt){
    var short=problemTxt.length>240?problemTxt.slice(0,237)+"…":problemTxt;
    qual.push('<p class="exec-why"><strong>Why this project.</strong> '+escHTML(short)+'</p>');
  }
  var strat=[["stSafety","Safety / ergonomics"],["stQuality","Quality / scrap / traceability"],["stStaffing","Staffing / retention"],["stCapacity","Capacity vs demand"],["stShift","Added shifts / lights-out"],["stScale","Multi-cell / multi-site roadmap"]];
  var chips=[];
  strat.forEach(function(s){var el=$(s[0]); if(el&&el.checked) chips.push(s[1]);});
  if(chips.length){
    qual.push('<p class="exec-strat"><strong>Strategic factors.</strong> '+escHTML(chips.join(" · "))+'</p>');
  }
  var notesEl=$("bcNotes");
  var notesTxt=notesEl?String(notesEl.value||"").trim():"";
  if(notesTxt){
    var ask=notesTxt;
    var m=notesTxt.match(/(?:decision requested|request(?:ed)? decision|seeking approval(?: for)?|approve|authorization to)\s*[:\-]?\s*([^\n.]+)/i);
    if(m&&m[1]) ask=m[1].trim();
    else {
      var first=notesTxt.split(/\n/)[0].trim();
      if(/^(approve|decision|request|seek|authorize)/i.test(first)) ask=first;
      else ask="";
    }
    if(ask){
      if(ask.length>160) ask=ask.slice(0,157)+"…";
      qual.push('<p class="exec-ask"><strong>Decision requested.</strong> '+escHTML(ask)+'</p>');
    }
  }
  var qualHtml=qual.length?'<div class="exec-qual">'+qual.join("")+'</div>':'';

  return '<div class="exec-grid">'+rows.join("")+'</div>'+qualHtml+
    '<p class="band-note"><strong>'+escHTML(band.label)+'.</strong> '+escHTML(band.hint)+' Every company’s hurdle is different — match this label to your capital policy.</p>';
}
function printReport(){
  var r=lastResult(); if(!r) return;
  var w=window.open("","_blank");
  if(!w){alert("Your browser blocked the report. Allow pop-ups for this page, then try again.");return;}
  var taxOn=!!r.useTax, tag=taxOn?"After-tax view":"Pre-tax view";
  var isExample=!!(window.roiIsEdited&&!window.roiIsEdited()&&r.initial>0);
  var logoEl=document.querySelector('header img[alt="IME Automation"]');
  var logo=logoEl?logoEl.src:"";
  var chartSvg=$("chart")?$("chart").outerHTML:"";
  var tblHtml=$("tbl")?$("tbl").outerHTML:"";
  function val(id){var el=$(id);return el?String(el.value||"").trim():"";}
  var company=val("bcCompany"), project=val("bcProject"), prepared=val("bcPrepared");
  var title=project||"Automation business case";
  var dateTxt=new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
  var scen=scenarioList(r), cons=scen[0].q, be=breakEven(r), dl=delayInfo(r);
  var disc=((r.discount||0)*100).toFixed(1).replace(/\.0$/,"");
  // Present financial outputs neutrally; investment criteria belong to the reviewing company.
  function kpi(label,value,note,cls){return '<div class="kpi '+(cls||'')+'"><span>'+escHTML(label)+'</span><strong>'+escHTML(value)+'</strong><em>'+escHTML(note)+'</em></div>';}
  var irrTxt=r.irr===null?"n/a":(r.irr*100).toFixed(1)+"%";
  var primary=
    kpi("Total investment",money(r.initial,true),"Cell, customer-side costs, training and install disruption")+
    kpi("Simple payback",payLabel(r.pay,r.N),"Time to recover the investment from net cash flow")+
    kpi(taxOn?"NPV (after tax)":"Net present value",money(r.npv,true),"Present value of modeled cash flows at a "+disc+"% discount rate")+
    kpi(taxOn?"IRR (after tax)":"Internal rate of return",irrTxt,"Modeled annualized return over the analysis period; shown only when the cash-flow pattern supports a single conventional IRR.");
  var secondary=
    kpi((taxOn?"Cumulative net cash flow (after tax), ":"Cumulative net cash flow, ")+r.N+" years",money(r.net,true),"Total modeled inflows less the initial investment and modeled costs","sm")+
    kpi("Annual benefits at full run rate",money(r.run,true),"Today’s dollars, before costs"+(taxOn?" and tax":""),"sm")+
    kpi("Net annual benefit at run rate",money(dl.preNet,true),"Benefits less operating costs and support"+(taxOn?" (pre-tax)":""),"sm");
  // investment composition
  var comp=[["Cell and installation",r.capex,"#0e1419"],["Customer-side costs",r.setup,"#476a95"],["Training and changeover",r.training,"#d8a991"],["Install disruption",r.disruption,"#8a5440"]];
  var compBar="",compLeg="";
  comp.forEach(function(c){
    if(c[1]<=0||r.initial<=0) return;
    var pct=(c[1]/r.initial*100);
    compBar+='<i style="width:'+pct.toFixed(2)+'%;background:'+c[2]+'"></i>';
    compLeg+='<li><b style="background:'+c[2]+'"></b>'+escHTML(c[0])+' <strong>'+escHTML(money(c[1],true))+'</strong> <span class="pct">'+pct.toFixed(0)+'%</span></li>';
  });
  // sensitivity
  var scenHtml=scen.map(function(s){
    var q=s.q;
    return '<div class="scen'+(s.label==="Expected"?' base':'')+'"><h3>'+s.label+'</h3><strong>'+escHTML(money(q.npv,true))+'</strong><span>'+(taxOn?"NPV after tax":"NPV")+'</span><p>Payback: '+escHTML(payLabel(q.pay,q.N))+'<br>IRR: '+(q.irr===null?"n/a":(q.irr*100).toFixed(1)+"%")+'</p><em>'+s.desc+'</em></div>';
  }).join("");
  // value streams
  var streams=[["Labor savings (after uptime and capture %)",r.laborRun],["Safety and injury cost reduction",r.safetyRun],["Scrap and rework reduction",r.quality],["Overtime and temporary labor reduction",r.overtime],["Value of added capacity or speed",r.throughput],["Avoided hires or vacancies",r.avoided],["Other annual benefits",r.other]];
  var sRows="";
  streams.forEach(function(s){if(s[1]>0) sRows+='<tr><td>'+escHTML(s[0])+'</td><td>'+escHTML(money(s[1],true))+'</td></tr>';});
  sRows+='<tr class="sub"><td>Annual benefits at full run rate</td><td>'+escHTML(money(r.run,true))+'</td></tr>';
  [["Maintenance and repairs",r.maintenance],["Software and licenses",r.software],["Tooling, consumables and other operating",r.consumables],["Support (after first 12 production months)",r.annualSupport]].forEach(function(c){
    if(c[1]>0) sRows+='<tr><td>'+escHTML(c[0])+'</td><td>'+escHTML(money(-c[1],true))+'</td></tr>';
  });
  sRows+='<tr class="tot"><td>Net annual benefit at run rate'+(taxOn?" (pre-tax)":"")+'</td><td>'+escHTML(money(dl.preNet,true))+'</td></tr>';
  // delay — monthly / yearly net + how full run-rate benefit is built
  var delayHtml;
  if(dl.netYr<=0){
    delayHtml='<p>At these inputs there is no positive net benefit at full run rate, so deferring the project does not forgo modeled operating value.</p>';
  }else{
    var taxTag=taxOn?" after tax":"";
    var benefitParts=[
      ["Labor savings (after uptime and capture %)",r.laborRun],
      ["Safety and injury cost reduction",r.safetyRun],
      ["Scrap and rework reduction",r.quality],
      ["Overtime and temporary labor reduction",r.overtime],
      ["Value of added capacity or speed",r.throughput],
      ["Avoided hires or vacancies",r.avoided],
      ["Other annual benefits",r.other]
    ];
    var benefitRows="";
    benefitParts.forEach(function(p){
      if(p[1]>0) benefitRows+='<tr><td>'+escHTML(p[0])+'</td><td>'+escHTML(money(p[1],true))+'</td></tr>';
    });
    benefitRows+='<tr class="sub"><td>Annual benefits at full run rate</td><td>'+escHTML(money(r.run,true))+'</td></tr>';
    benefitRows+='<tr><td>Minus ongoing operating costs</td><td>'+escHTML(money(-dl.annualOpEx,true))+'</td></tr>';
    benefitRows+='<tr><td>Minus support after first 12 production months</td><td>'+escHTML(money(-dl.annualSupport,true))+'</td></tr>';
    benefitRows+='<tr class="sub"><td>Net run-rate benefit (pre-tax)</td><td>'+escHTML(money(dl.preNet,true))+'</td></tr>';
    if(taxOn){
      var taxAdj=dl.netYr-dl.preNet;
      benefitRows+='<tr><td>Simplified tax effect on run-rate net</td><td>'+escHTML(money(taxAdj,true))+'</td></tr>';
      benefitRows+='<tr class="tot"><td>Net run-rate benefit after tax</td><td>'+escHTML(money(dl.netYr,true))+'</td></tr>';
    }else{
      benefitRows+='<tr class="tot"><td>Net run-rate benefit</td><td>'+escHTML(money(dl.netYr,true))+'</td></tr>';
    }
    delayHtml='<p class="delay-lead"><strong>What does Cost of Delay mean?</strong> It is the net operating benefit this cell would generate each year once it is fully running. If the project is delayed, that is the operating value your business does not capture during the wait. This uses the same assumptions as the rest of the report; it is a timing measure, not an additional return added into NPV, IRR, payback, or the cash-flow table.</p>'+
      '<div class="metrics3">'+
      kpi("Per month of delay",money(dl.netMo,true),"Net run-rate benefit ÷ 12","sm")+
      kpi("Per year of delay",money(dl.netYr,true),"Full-year net at run rate"+taxTag,"sm")+
      kpi("Approx. NPV impact of a 1-year slip",dl.pvLoss===null?"n/a":money(dl.pvLoss,true),dl.pvLoss===null?"NPV is not positive under these inputs":"If the project starts one year later","sm")+
      '</div>'+
      '<div class="delay-how">'+
      '<h3>How we get the annual figure</h3>'+
      '<table class="vs delay-build"><tbody>'+benefitRows+'</tbody></table>'+
      '<p class="muted" style="margin:10px 0 0">Monthly cost of delay is the annual net ÷ 12. Benefit lines match <strong>Where the annual value comes from</strong> above.</p>'+
      '</div>';
  }
  var ctx=reportContext();
  var contextSec=ctx
    ?'<section class="sec"><h2>Project context</h2><div class="notes">'+ctx+'</div></section>'
    :'<section class="sec"><h2>Project context</h2><div class="notes"><div class="note"><h3>Not provided in this run</h3><p>Add a business problem, decision notes, or strategic factors under <strong>Personalize your report</strong> on the planner to strengthen this packet for review.</p></div></div></section>';
  var taxNote=(taxOn
    ?'<p><strong>Tax basis.</strong> NPV, IRR, net cash flow and payback use a simplified after-tax estimate. The model applies tax only to positive operating cash flow and limits the modeled depreciation benefit to available positive operating cash flow. Straight-line depreciation is applied to cell cost only, beginning when modeled production starts. At the end of the analysis period, tax is applied to residual proceeds above the remaining modeled tax basis; no tax benefit is assumed for a disposal loss or unused tax deductions. Actual tax treatment, depreciation methods, asset classifications and loss utilization can differ. Confirm with your finance team or tax adviser.</p>'
    :'<p><strong>Tax basis.</strong> This analysis presents results on a pre-tax basis; income tax impacts are not included.</p>')+
    '<p><strong>Timing.</strong> Benefits begin after a '+escHTML(String(r.lagM))+'-month lag. The ramp assumption applies during the first 12 months after production begins, then modeled benefits reach full run rate. Maintenance, software, consumables and other operating costs are prorated from production start; annual support begins after the first 12 months of production. Cash flows are presented by calendar year, with annual flows discounted at year-end. Payback excludes residual value.</p>';
  var css='@import url("https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100,800;112,700&family=Source+Sans+3:wght@400;600&display=swap");'+
  ':root{--ink:#0e1419;--blue:#476a95;--blued:#304d68;--cu:#8a5440;--sand:#d8a991;--warm:#f5f2ed;--soft:#faf8f5;--line:#ece7e1;--mut:#655f5a}'+
  '*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
  'body{margin:0;background:#ebe8e3;color:var(--ink);font:400 14px/1.55 "Source Sans 3",Arial,sans-serif}'+
  'h1,h2,h3,.kpi strong,.scen strong,.verdict strong,th{font-family:Archivo,"Arial Narrow",Arial,sans-serif}'+
  '.bar{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 24px;background:var(--ink);color:#fff;font-size:13px}'+
  '.bar button{font:700 14px Archivo,Arial,sans-serif;color:#fff;background:linear-gradient(180deg,#a2674f,#8a5440);border:1px solid #6e3f2e;padding:9px 18px;cursor:pointer}.bar-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bar button.ghost{background:#fff;color:var(--ink);border:1px solid #9a948f;box-shadow:none}.bar button.ghost:hover{background:#f3f1ee;border-color:#6e3f2e}'+
  '.sheet{max-width:900px;margin:24px auto;background:#fff;box-shadow:0 12px 40px rgba(14,20,25,.15);padding:40px 48px 0}'+
  '.cover-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:34px}.cover-top img{height:50px;width:auto;display:block}'+
  '.cover-top span{font:700 12.5px Archivo,Arial,sans-serif;letter-spacing:.12em;color:var(--mut);text-transform:uppercase}'+
  '.rule{width:56px;height:4px;background:var(--cu);margin:0 0 14px}'+
  'h1{margin:0;font-weight:800;font-size:36px;line-height:1.08;letter-spacing:-.01em;max-width:20ch}.co{margin:8px 0 0;font-size:18px;color:var(--mut)}'+
  '.meta{display:flex;flex-wrap:wrap;gap:8px 40px;margin-top:20px;font-size:12px;color:var(--mut)}.meta b{display:block;margin-top:1px;color:var(--ink);font-weight:600;font-size:14px}'+
  '.sec{margin:34px 0 0}'+
  'h2{margin:0 0 14px;font-weight:800;font-size:18px;break-after:avoid}'+
  'h3{margin:0 0 6px;font-size:13px;font-weight:700}'+
  '.exec{break-inside:avoid;padding:18px 20px;border-left:3px solid var(--blue);background:var(--soft)}'+
  '.exec p{margin:0;font-size:15px;line-height:1.65;max-width:78ch}'+
  '.metrics{display:grid;grid-template-columns:repeat(4,1fr);background:var(--warm)}.metrics.two{grid-template-columns:repeat(3,1fr);background:none;margin-top:6px}.metrics3{display:grid;grid-template-columns:repeat(3,1fr);margin:0 0 12px;background:var(--warm)}'+
  '.kpi{padding:14px 16px;break-inside:avoid}.metrics.two .kpi{padding:12px 16px}'+
  '.kpi span{display:block;font-size:11.5px;color:var(--mut);line-height:1.25;min-height:29px}.kpi strong{display:block;margin:4px 0;font-size:26px;font-weight:800;line-height:1.1;letter-spacing:-.01em}.kpi.sm strong{font-size:21px}.kpi em{display:block;font-style:normal;font-size:11.5px;color:var(--mut);line-height:1.3}'+
  '.comp{margin-top:16px;break-inside:avoid}.comp .bar2{display:flex;height:10px;background:var(--line)}.comp .bar2 i{display:block;height:100%}'+
  '.comp ul{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px}.comp li b{display:inline-block;width:9px;height:9px;margin-right:6px}'+
  '.frame{margin-bottom:12px;break-inside:avoid}'+
  '#chart{display:block;width:100%;height:auto}#chart text{font:600 11.5px "Source Sans 3",Arial,sans-serif;fill:var(--mut)}#chart line[stroke="#e7e3de"]{stroke:#f1ede8}'+
  'table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:right}th:first-child,td:first-child{text-align:left;padding-left:0}th:last-child,td:last-child{padding-right:0}'+
  '#tbl th{background:none;color:var(--mut);font-size:11px;font-weight:600;line-height:1.2;vertical-align:bottom;border-bottom:1px solid var(--ink)}#tbl tr{break-inside:avoid}.neg{color:var(--cu)}tr.tot td{font-weight:700;border-top:1px solid var(--ink);border-bottom:0}'+
  'table.vs td{text-align:left}table.vs td:last-child{text-align:right}table.vs tr.sub td{font-weight:700}'+
  '.scens{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.scen{padding:14px 16px;background:var(--soft);break-inside:avoid}.scen.base{background:#efe9e1}'+
  '.scen h3{color:var(--blued)}.scen strong{display:block;font-size:24px;font-weight:800}.scen span{font-size:11.5px;color:var(--mut)}.scen p{margin:8px 0 4px;font-size:13px}.scen em{font-style:normal;font-size:11.5px;color:var(--mut)}'+
  '.muted{color:var(--mut);font-size:12.5px}.callout{margin:12px 0 0;font-size:13.5px;color:var(--mut);break-inside:avoid}'+
  '.notes{display:grid;grid-template-columns:1fr 1fr;gap:12px}.note{padding:12px 16px;background:var(--soft);break-inside:avoid}.note p{margin:0;font-size:13.5px}.note p.muted{margin-top:8px}'+
  '.chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.chips li{background:#fff;color:var(--blued);padding:3px 10px;font-size:12.5px}'+
  '.agrid{display:grid;grid-template-columns:1fr 1fr;gap:18px 40px}.agroup{break-inside:avoid}.agroup h3{margin-bottom:4px;color:var(--blued)}table.kv th{font:400 12.5px "Source Sans 3",Arial,sans-serif;text-align:left;color:var(--mut);width:58%}table.kv td{font-weight:600}table.kv th,table.kv td{padding:5px 0}'+
  '.basis p{margin:0 0 8px;font-size:12.5px;color:var(--mut)}.basis strong{color:var(--ink)}'+
  '.foot{margin-top:38px;padding:16px 0 26px;display:flex;justify-content:space-between;gap:24px;align-items:flex-start;font-size:12px;color:var(--mut);border-top:1px solid var(--line)}.foot strong{display:block;color:var(--ink);font:800 13px Archivo,Arial,sans-serif;margin-bottom:3px}.foot p{margin:0;max-width:44ch}'+
  '@page{size:Letter;margin:11mm 10mm 14mm;@bottom-center{content:"IME Automation  ·  ROI Planning Report  ·  Page " counter(page) " of " counter(pages);font:9pt "Source Sans 3",Arial,sans-serif;color:#655f5a}}'+
  '@media print{body{background:#fff}.bar{display:none}.sheet{margin:0;max-width:none;box-shadow:none;padding:2mm 4mm 0}}'+
  '@media(max-width:700px){.scens,.notes,.agrid,.metrics3{grid-template-columns:1fr}.metrics,.metrics.two{grid-template-columns:1fr 1fr}.sheet{padding:20px 18px 0}h1{font-size:28px}.foot{flex-direction:column}}'+
  /* v503 report decision-packet */
  '.cover-strip{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;margin:18px 0 14px;border:1px solid var(--line);background:var(--soft)}'+
  '.cover-strip div{padding:12px 14px;border-right:1px solid var(--line)}'+
  '.cover-strip div:last-child{border-right:0}'+
  '.cover-strip span{display:block;font:700 10px/1.2 Archivo,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--cu);margin-bottom:6px}'+
  '.cover-strip strong{display:block;font:800 20px/1.15 Archivo,Arial,sans-serif;color:var(--ink);letter-spacing:-.02em}'+
  '.cover-strip em{display:block;margin-top:4px;font:600 11px/1.3 "Source Sans 3",Arial,sans-serif;font-style:normal;color:var(--mut)}'+
  '.delay-teaser{margin:0 0 8px;padding:12px 14px;border-left:4px solid var(--cu);background:linear-gradient(100deg,#faf7f3,#fff);font-size:13.5px;color:var(--ink)}'+
  '.delay-teaser span{color:var(--mut)}'+
  '.why{margin:10px 0 8px;font-size:14px;line-height:1.45;color:var(--ink)}'+
  '.band-note{margin:10px 0 0;font-size:13px;color:var(--mut)}'+
  '.exec-grid{display:grid;gap:0;border:1px solid var(--line);background:#fff;margin:0 0 12px}'+
  '.exec-row{display:grid;grid-template-columns:minmax(140px,0.9fr) minmax(0,1.4fr);gap:12px;padding:10px 14px;border-bottom:1px solid var(--line);align-items:baseline}'+
  '.exec-row:last-child{border-bottom:0}'+
  '.exec-row span{font:700 11px/1.3 Archivo,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}'+
  '.exec-row strong{font:700 15px/1.35 "Source Sans 3",Arial,sans-serif;color:var(--ink)}'+
  '.exec-row strong em{font:600 12px/1.3 "Source Sans 3",Arial,sans-serif;font-style:normal;color:var(--mut);margin-left:6px}'+
  '.exec-qual{margin:12px 0 0;padding:12px 14px;background:var(--soft);border-left:4px solid var(--cu)}'+
  '.exec-qual p{margin:0 0 8px;font-size:13.5px;line-height:1.45;color:var(--ink)}'+
  '.exec-qual p:last-child{margin-bottom:0}'+
  '.exec-qual strong{color:var(--ink)}'+
  '.cash-cap{margin:0 0 12px;font-size:13px;color:var(--mut);line-height:1.45}'+
  '.delay-lead{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:var(--ink)}'+
  '.delay-table{margin:14px 0 12px;max-width:420px}'+
  '.delay-how{margin-top:12px;padding:12px 14px;background:var(--soft);border:1px solid var(--line)}'+
  '.delay-how h3{margin:0 0 8px;font-size:14px;color:var(--blued)}'+
  '.delay-steps{margin:0;padding-left:1.2em;font-size:13px;line-height:1.55;color:var(--ink)}'+
  '.delay-steps li{margin:0 0 5px}'+
  '.delay-build{margin-top:8px}'+
  '.comp .pct{color:var(--mut);font-weight:600;margin-left:4px}'+
  '.foot .stamp{display:block;margin-top:6px;font-size:11px;color:var(--mut)}'+
  '@media(max-width:800px){.cover-strip{grid-template-columns:1fr 1fr}}'+
  '@media print{.cover-strip{break-inside:avoid}.delay-teaser{break-inside:avoid}}'+
  /* v488: premium IME-branded report styling; preserve title lines where space allows. */
  '.sheet{position:relative;overflow:hidden;border-top:5px solid var(--cu);box-shadow:0 22px 65px rgba(14,20,25,.17)}'+
  '.cover-top{padding:0 0 20px;margin-bottom:28px;border-bottom:1px solid var(--line)}'+
  '.cover-top span{display:inline-flex;align-items:center;gap:10px;padding:8px 12px;border:1px solid #e3d7ce;background:linear-gradient(135deg,#faf7f3,#f1e9e2);color:var(--cu);font-size:10.5px;letter-spacing:.16em;white-space:nowrap}'+
  '.cover-top span:before{content:;display:block;width:19px;height:2px;background:var(--cu)}'+
  '.rule{width:42px;height:3px;margin-bottom:12px;background:linear-gradient(90deg,var(--cu),#c6a28e)}'+
  'h1{font-size:clamp(25px,3.5vw,35px);line-height:1.04;letter-spacing:-.035em;white-space:nowrap;max-width:none;color:var(--ink)}'+
  '.co{font-size:17px;color:var(--blued);font-weight:600}'+
  '.meta{gap:10px 34px;margin-top:18px}.meta>div{min-width:105px;padding-left:12px;border-left:2px solid #d9c5b8}.meta b{font-size:13.5px}'+
  '.sec{margin-top:31px}h2{display:flex;align-items:center;gap:11px;margin-bottom:13px;padding-bottom:9px;border-bottom:1px solid var(--line);font-size:17px;letter-spacing:-.015em;white-space:nowrap}h2:before{content:;display:block;flex:0 0 4px;height:17px;background:var(--cu)}'+
  '.exec{border-left:3px solid var(--cu);background:linear-gradient(105deg,#f5f2ed 0%,#fbfaf8 100%);padding:19px 22px}.exec p{font-size:14.5px}'+
  '.metrics{gap:1px;background:#ded6ce;padding:1px}.metrics.two{background:transparent;padding:0;gap:6px}.metrics3{gap:1px;padding:1px;background:#ded6ce}'+
  '.kpi{background:#f7f5f2;padding:15px 16px}.metrics.two .kpi{border:1px solid var(--line);background:#fff}.metrics3 .kpi{background:#f7f5f2}'+
  '.kpi span{font-size:10.5px;letter-spacing:.035em;text-transform:uppercase;font-weight:600;color:#716a64;min-height:26px}.kpi strong{font-size:25px;color:var(--blued);letter-spacing:-.035em}.kpi em{font-size:10.8px}'+
  '.comp{padding-top:2px}.comp h3{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}.comp .bar2{height:12px;border-radius:2px;overflow:hidden}.comp ul{gap:7px 16px;font-size:11.5px}.comp li strong{color:var(--ink)}'+
  '.scens{gap:8px}.scen{border:1px solid var(--line);border-top:3px solid #b9aca1;background:#faf9f7;padding:15px}.scen.base{border-top-color:var(--cu);background:#f4eee8}.scen h3{font-size:11px;letter-spacing:.1em;text-transform:uppercase}.scen strong{font-size:23px;color:var(--blued)}'+
  '.callout{padding:11px 14px;background:#f5f2ed;border-left:2px solid var(--blue);font-size:12.5px}'+
  '.notes .note{border:1px solid var(--line);background:#faf9f7}.agrid{gap:20px 34px}.agroup h3{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--cu)}'+
  '.foot{border-top:2px solid var(--ink);padding-top:17px}.foot strong{color:var(--cu);letter-spacing:.04em}.foot p{font-size:11px;line-height:1.5}'+
  '@media(max-width:700px){h1{white-space:normal;overflow-wrap:anywhere;font-size:27px}h2{white-space:normal;font-size:16px}.cover-top{gap:12px}.cover-top img{height:40px}.cover-top span{font-size:9px;letter-spacing:.1em;padding:7px 8px}.meta{gap:10px 16px}.kpi{padding:12px}.kpi strong{font-size:21px}}'+
  '@media print{.sheet{border-top-width:4px;box-shadow:none}.cover-top{margin-bottom:22px}.sec{break-inside:auto}h1{white-space:nowrap;font-size:30px}h2{white-space:nowrap}}';
  var band=payBand(r.pay,r.N);
  var irrDisp=r.irr===null?"n/a":(r.irr*100).toFixed(1)+"%";
  var coverStrip='<div class="cover-strip" aria-label="Key results">'+
    '<div><span>Investment</span><strong>'+escHTML(money(r.initial,true))+'</strong></div>'+
    '<div><span>Simple payback</span><strong>'+escHTML(payLabel(r.pay,r.N))+'</strong><em>'+escHTML(band.label)+'</em></div>'+
    '<div><span>'+(taxOn?"NPV after tax":"NPV")+'</span><strong>'+escHTML(money(r.npv,true))+'</strong></div>'+
    '<div><span>'+(taxOn?"IRR after tax":"IRR")+'</span><strong>'+escHTML(irrDisp)+'</strong></div>'+
    '<div><span>Net annual benefit</span><strong>'+escHTML(money(dl.preNet,true))+'</strong><em>At full run rate'+(taxOn?" (pre-tax)":"")+'</em></div>'+
    '</div>';
  var delayTeaser='';
  if(dl.netYr>0){
    delayTeaser='<div class="delay-teaser"><strong>Cost of delay:</strong> About <b>'+escHTML(money(dl.netYr,true))+'</b> net benefit per year of deferral (same assumptions as this report). <span>See Cost of delay for the calculation.</span></div>';
  }
  var whyLine='';
  var problemEl=$("bcProblem"); var problemTxt=problemEl?String(problemEl.value||"").trim():"";
  if(problemTxt){
    whyLine='<p class="why"><strong>Why this project:</strong> '+escHTML(problemTxt.length>220?problemTxt.slice(0,217)+"…":problemTxt)+'</p>';
  }
  var cashCaption='<p class="cash-cap"><strong>Timing.</strong> Benefits begin after a '+escHTML(String(r.lagM))+'-month install/start-up lag. Ramp applies to the first 12 operating months, then full run rate. Simple payback excludes residual value. Annual flows are shown by calendar year.</p>';
  var stamp='Generated from the IME ROI planner · '+escHTML(dateTxt)+' · '+escHTML(tag)+' · '+r.N+'-year horizon'+(isExample?' · Example numbers':'');
  var doc='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escHTML(title)+' — ROI Planning Report | IME Automation</title><style>'+css+'</style></head><body>'+
  '<div class="bar"><span>Report preview · '+escHTML(stamp)+'</span><div class="bar-actions"><button type="button" class="ghost" onclick="try{window.close()}catch(e){};setTimeout(function(){try{if(!window.closed){if(window.history.length>1)history.back();else if(window.opener)window.opener.focus()}}catch(e){}},120)">Close</button><button type="button" onclick="window.print()">Print or save as PDF</button></div></div>'+
  '<div class="sheet">'+
  '<header><div class="cover-top">'+(logo?'<img alt="IME Automation" src="'+logo+'">':'<b>IME Automation</b>')+'<span>ROI Planning Report</span></div>'+
  '<div class="rule"></div><h1>'+escHTML(title)+'</h1>'+(company?'<p class="co">'+escHTML(company)+'</p>':'')+
  '<div class="meta">'+(prepared?'<div>Prepared by<b>'+escHTML(prepared)+'</b></div>':'')+'<div>Date<b>'+escHTML(dateTxt)+'</b></div><div>Basis<b>'+tag+' · '+r.N+' years</b></div>'+(isExample?'<div>Inputs<b>Example numbers, not yet customized</b></div>':'')+'</div>'+
  coverStrip+whyLine+delayTeaser+'</header>'+
  '<section class="sec"><h2>Executive summary</h2><div class="exec">'+execSummaryHtml(r,cons,band,taxOn)+'</div></section>'+
  '<section class="sec"><h2>Financial overview</h2><div class="metrics">'+primary+'</div><div class="metrics two">'+secondary+'</div>'+
  '<div class="comp"><h3>Where the investment goes</h3><p class="muted" style="margin:0 0 8px">Total '+escHTML(money(r.initial,true))+'. Support after the first 12 production months is modeled as an operating cost, not part of this initial stack.</p><div class="bar2">'+compBar+'</div><ul>'+compLeg+'</ul></div></section>'+
  '<section class="sec"><h2>Cash flow</h2>'+cashCaption+'<div class="frame">'+chartSvg+'</div>'+tblHtml+'</section>'+
  '<section class="sec"><h2>Scenario analysis</h2><p class="muted" style="margin:0 0 10px">Scenarios scale <strong>annual benefits</strong> (labor savings plus other benefits you enabled). Costs and investment stay at the expected case unless you change them in the planner.</p><div class="scens">'+scenHtml+'</div><p class="callout">'+escHTML(be.txt)+' This is a mathematical sensitivity analysis, not a forecast. Actual results depend on operating conditions and the assumptions used.</p></section>'+
  '<section class="sec"><h2>Where the annual value comes from</h2><table class="vs"><tbody>'+sRows+'</tbody></table><p class="muted" style="margin-top:8px">Full run rate, in today’s dollars, before wage growth and ramp-up. Wage growth raises labor savings in later years; see the cash-flow table.</p></section>'+
  contextSec+
  '<section class="sec"><h2>Cost of delay</h2>'+delayHtml+'</section>'+
  '<section class="sec"><h2>Assumptions used</h2><div class="agrid">'+reportAssumptions(taxOn)+'</div><div class="basis" style="margin-top:14px">'+taxNote+'</div></section>'+
  '<footer class="foot"><div><strong>IME Automation</strong>1801 Anderson Junction Rd., Toquerville, Utah 84774<br>(435) 414-1194 · info@imeautomation.com · imeautomation.com<br><span class="stamp">'+escHTML(stamp)+'</span></div><p><strong>Planning model, not a quotation or guarantee.</strong> Figures use the operating and financial assumptions shown and should be validated by operations, finance, and tax stakeholders. Final costs and performance depend on project scope and operating conditions.</p></footer>'+
  '</div></body></html>';
  w.document.open();w.document.write(doc);w.document.close();
}
if(printBtn) printBtn.addEventListener("click",printReport);
// Expose the calculator refresh so project restore can always repaint every output.
window.roiRecalculate=update;
update();
})();
