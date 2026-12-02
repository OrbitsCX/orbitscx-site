(function(){
 var line=document.getElementById('line');if(!line)return;
 var old=line.querySelectorAll(':scope>.ime-v331-doodads,:scope>.ime-engineering-doodads,:scope>.lr-layer,:scope>.lr-scope-art');
 for(var i=0;i<old.length;i++)old[i].parentNode.removeChild(old[i]);
 /* also clear any previous elevation injected into .scope-flow */
 var flow0=line.querySelector('.scope-flow');
 if(flow0){var prev=flow0.querySelectorAll(':scope>.lr-scope-art');for(var j=0;j<prev.length;j++)prev[j].parentNode.removeChild(prev[j])}
 var BG='#0e1419';
 function link(x1,y1,x2,y2,w){return '<line class="lr-s" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke-width="'+(w+2.4)+'"/><line class="lr-bg" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke-width="'+w+'"/>';}
 function joint(x,y,r){return '<circle class="lr-s" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+BG+'"/>';}
 function bar(x1,y1,x2,y2,w){var dx=x2-x1,dy=y2-y1,l=Math.sqrt(dx*dx+dy*dy),h=w/2,nx=-dy/l*h,ny=dx/l*h,f=function(v){return Math.round(v*100)/100};return '<path class="lr-s" style="fill:#0e1419" d="M'+f(x1+nx)+' '+f(y1+ny)+'L'+f(x2+nx)+' '+f(y2+ny)+'A'+h+' '+h+' 0 0 0 '+f(x2-nx)+' '+f(y2-ny)+'L'+f(x1-nx)+' '+f(y1-ny)+'A'+h+' '+h+' 0 0 0 '+f(x1+nx)+' '+f(y1+ny)+'Z"/>';}
 function jt(x,y,r){return '<circle class="lr-s" style="fill:#0e1419" cx="'+x+'" cy="'+y+'" r="'+r+'"/><circle class="lr-kf" cx="'+x+'" cy="'+y+'" r="'+(r>6?2:1.5)+'"/>';}
 function box(x,y,w,h){return '<rect class="lr-s" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';}

 /* ---------- side elevation ---------- */
 var g='<g class="lr-art-g">';
 /* belt, rollers, legs */
 g+='<path class="lr-s" d="M0 190H1040M0 206H1040"/>';
 var r='';for(var x=14;x<1040;x+=28)r+='<circle class="lr-f" cx="'+x+'" cy="198" r="3.2"/>';
 g+=r;
 for(var x=70;x<1040;x+=140)g+='<path class="lr-f" d="M'+x+' 206v26m-9 0h18"/>';
 g+='<path class="lr-f" d="M1040 206H1380" stroke-dasharray="2 8"/>';
 /* stage zone ticks under belt */
 var zones=[100,300,500,700,950,1150,1320],zl=['MOVE','PROCESS','INSPECT','PACK','PALLET','WRAP','AMR'];
 for(var zi=0;zi<7;zi++){
   g+='<path class="lr-f" d="M'+zones[zi]+' 214v8" opacity=".8"/>';
   g+='<text class="lr-t" x="'+zones[zi]+'" y="236" opacity=".75">'+zl[zi]+'</text>';
 }
 /* 1 MOVE: vibratory feeder drops parts onto the accumulation conveyor; a photo-eye counts them */
 g+='<g class="st-hop"><path class="lr-s" d="M34 96h58l-14 40H48zM41 136v8h44v-8"/></g><path class="lr-f" d="M63 144v14" stroke-dasharray="2 4"/>';
 g+='<g class="st-queue"><g class="st-new">'+box(46,166,30,24)+'</g>'+box(90,166,30,24)+'<g class="st-out">'+box(134,166,30,24)+'</g></g>';
 g+='<path class="lr-s" d="M176 190v-46M171 144h10v9h-10z"/><path class="lr-f st-eye" d="M158 150a22 22 0 0 1 0 26M150 146a34 34 0 0 1 0 34"/>';
 /* 2 PROCESS: six-axis arm runs a weld pass, sparks follow the torch */
 g+='<path class="lr-s" d="M270 190h60v-8h-60z"/>'+bar(300,184,300,146,14)+jt(300,144,8);
 g+='<g class="st-up">'+bar(300,144,276,98,10)+jt(276,96,6)+'<g class="st-fore">'+bar(276,96,332,116,9)+jt(333,117,5.5)+'<g class="st-tool">'+bar(333,117,347,160,6);
 g+='<path class="lr-s" style="fill:#0e1419" d="M342 160h10l-3 9h-4z"/><g class="st-sparkwin"><g class="lr-spark"><path class="lr-k" d="M347 170l-8 -7M347 170l0 -10M347 170l9 -6M347 170l-12 3M347 170l13 2"/></g></g></g></g></g>';
 g+=box(322,176,56,14)+'<path class="lr-f" d="M326 183h48"/><path class="lr-k st-bead" pathLength="100" d="M326 183h48" stroke-width="1.6"/>';
 /* 3 INSPECT: AI vision gantry */
 g+='<path class="lr-s" d="M440 190V90m10 100V90m100 100V90m10 100V90"/><path class="lr-s" d="M434 84h132v10H434z"/>';
 g+='<path class="lr-s" d="M486 94h28v22h-28z"/>'+joint(500,124,7)+'<circle class="lr-s st-lens" cx="500" cy="124" r="2.4"/>';
 g+='<path class="lr-s" d="M520 98h22v12h-22z"/><text class="lr-t" x="531" y="107.5" style="font-size:8px;letter-spacing:.06em;fill:#d4a890">AI</text>';
 g+='<path class="lr-f st-fov" d="M494 130L468 188M506 130L532 188" stroke-dasharray="3 4"/>';
 g+=box(478,166,44,24);
 g+='<path class="lr-f st-brk" d="M470 160v-6h6M530 160v-6h-6M470 192v6h6M530 192v6h-6"/>';
 g+='<path class="lr-k st-ok" d="M538 150l5 5 10-11" stroke-width="1.8"/>';
 g+='<path class="lr-f" d="M572 190l30 30" stroke-dasharray="3 4"/><path class="lr-s" d="M566 160l-8 30"/>';
 /* 4 PACK & LABEL: pick-and-place drops a unit into the case, the label head presses a label */
 g+='<path class="lr-s" d="M640 66h120v10H640z"/><path class="lr-s" d="M690 76h20v12h-20z"/>';
 g+='<g class="st-pp">'+link(700,88,700,126,5)+'<path class="lr-s" d="M688 126h24M690 126v12M710 126v12"/><g class="st-pick">'+box(694,140,12,12)+'</g></g>';
 g+=box(664,160,72,30)+'<path class="lr-s" d="M664 160l-12-18M736 160l12-18"/>';
 g+=box(674,168,14,22)+box(692,168,14,22)+box(710,168,14,22);
 /* label applicator mounted over the same case path */
 g+='<path class="lr-s" d="M748 72h40v28h-40z"/>'+joint(768,86,9)+'<circle class="lr-s" cx="768" cy="86" r="3"/>';
 g+='<g class="st-lab"><path class="lr-s" d="M768 95v28"/><path class="lr-s" d="M756 123h24v5h-24z"/><rect class="lr-k st-sheet" x="758" y="130" width="20" height="7"/></g>';
 var bc='';[678,681,684,687,690,693,696,699].forEach(function(x){bc+='M'+x+' 176v8';});
 g+='<path class="lr-f st-bc" d="'+bc+'"/>';
 /* 5 PALLETIZE: ceiling-mounted robot picks single cartons off the conveyor and builds the pallet */
 g+='<path class="lr-s" d="M1012 206V34h12v172z"/><path class="lr-s" d="M872 34h152v10H872z"/>';
 for(var pn=0;pn<2;pn++){
  g+='<g class="lr-pal '+(pn?'pb':'pa')+'">';
  g+='<path class="lr-s" style="fill:#0e1419" d="M880 198h104v-8h-104zM884 198v6h14v-6M925 198v6h14v-6M966 198v6h14v-6"/>';
 g+='<rect class="lr-s lr-bx b0" style="fill:#0e1419" x="882" y="170" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b1" style="fill:#0e1419" x="915" y="170" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b2" style="fill:#0e1419" x="948" y="170" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b3" style="fill:#0e1419" x="882" y="150" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b4" style="fill:#0e1419" x="915" y="150" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b5" style="fill:#0e1419" x="948" y="150" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b6" style="fill:#0e1419" x="882" y="130" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b7" style="fill:#0e1419" x="915" y="130" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b8" style="fill:#0e1419" x="948" y="130" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b9" style="fill:#0e1419" x="882" y="110" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b10" style="fill:#0e1419" x="915" y="110" width="33" height="20"/>';
 g+='<rect class="lr-s lr-bx b11" style="fill:#0e1419" x="948" y="110" width="33" height="20"/>';
  g+='<path class="lr-k lr-film" pathLength="100" d="M878 190L986 176L878 162L986 148L878 134L986 120L878 108" stroke-width="1"/>';
  g+='</g>';
 }
 g+='<rect class="lr-s lr-feed" style="fill:#0e1419" x="836" y="170" width="33" height="20"/>';
 g+='<path class="lr-s" style="fill:#0e1419" d="M920 44h24v14h-24z"/>';
 g+='<g class="rb-a1"><path class="lr-s" style="fill:#0e1419" d="M0 -6H72a6 6 0 0 1 0 12H0a6 6 0 0 1 0 -12z"/><circle class="lr-s" style="fill:#0e1419" cx="0" cy="0" r="6.5"/><circle class="lr-kf" cx="0" cy="0" r="1.8"/>';
 g+='<g class="rb-a2"><path class="lr-s" style="fill:#0e1419" d="M0 -5H72a5 5 0 0 1 0 10H0a5 5 0 0 1 0 -10z"/><circle class="lr-s" style="fill:#0e1419" cx="0" cy="0" r="5.5"/><circle class="lr-kf" cx="0" cy="0" r="1.6"/>';
 g+='<g class="rb-a3"><path class="lr-s" d="M0 0V10"/><path class="lr-s" style="fill:#0e1419" d="M-7 10h14v4h-14z"/><rect class="lr-s lr-carry" style="fill:#0e1419" x="-16.5" y="14" width="33" height="20"/><circle class="lr-s" style="fill:#0e1419" cx="0" cy="0" r="3.4"/></g></g></g>';
 /* 6 WRAP: raised turntable + film dispenser; the pallet is wrapped here and collected by the AMR */
 g+='<path class="lr-s" d="M1068 180v26M1172 180v26M1058 206h20M1162 206h20"/><ellipse class="lr-s" cx="1120" cy="178" rx="58" ry="4"/>';
 g+='<ellipse class="lr-k lr-turn" cx="1120" cy="178" rx="58" ry="4" stroke-dasharray="5 7" stroke-width="1.2"/>';
 g+='<path class="lr-s" d="M1180 206V56h12v150z"/><path class="lr-s" d="M1170 100h28v32h-28z"/>'+joint(1184,116,8);
 g+='<path class="lr-k lr-filmlink" d="M1172 116H1166" stroke-dasharray="2 3"/>';
 /* 7 AMR: drives under the wrapped pallet at the wrap station, lifts it and leaves */
 g+='<g class="lr-amr">';
 g+='<path class="lr-s" style="fill:#0e1419" d="M1268 186h80v18h-80z"/>';
 g+='<g class="lr-lift"><path class="lr-s" style="fill:#0e1419" d="M1274 182h68v4h-68z"/></g>';
 g+='<circle class="lr-s lr-wheel" style="fill:#0e1419" cx="1284" cy="208" r="8"/><circle class="lr-s" cx="1284" cy="208" r="2.6"/>';
 g+='<circle class="lr-s lr-wheel" style="fill:#0e1419" cx="1332" cy="208" r="8"/><circle class="lr-s" cx="1332" cy="208" r="2.6"/>';
 g+='<circle class="lr-kf lr-lidar" cx="1352" cy="195" r="3.2"/>';
 g+='<path class="lr-f lr-lidar" d="M1358 178a26 26 0 0 1 0 34" stroke-dasharray="3 4"/>';
 g+='</g>';
 g+='<path class="lr-k" d="M1384 196H1412" stroke-width="1.3" stroke-dasharray="5 6"/><path class="lr-k" d="M1404 190l10 6-10 6" stroke-width="1.5"/>';
 g+='</g>';

 /* accents + product stream */
 var a='<g class="lr-art-a">';
 a+='<path class="lr-k lr-dash" d="M0 198H1040"/>';
 
 a+='<g class="lr-scan"><path class="lr-k" d="M474 166H526"/></g>';
 a+='<path class="lr-k" d="M903 176H937" stroke-dasharray="2 3"/>';
 /* controls bus */
 var cx=[100,300,500,700,950,1150,1320],ye=[94,82,84,62,40,50,120],tag=['CV-01','R-01','VS-01','PK-01','PL-01','SW-01','AMR-01'];
 a+='<path class="lr-k" d="M40 26H1370" stroke-width="1.1" opacity=".9"/><path class="lr-k" d="M40 21v10M1370 21v10"/>';
 for(var n=0;n<7;n++){
   a+='<path class="lr-k" d="M'+cx[n]+' 26V'+ye[n]+'" stroke-dasharray="2 4" stroke-width="1"/>';
   a+='<circle class="lr-kf lr-node n'+(n+1)+'" cx="'+cx[n]+'" cy="'+ye[n]+'" r="3.6"/>';
   a+='<circle class="lr-kf" cx="'+cx[n]+'" cy="26" r="2.2"/>';
 }
 a+='</g>';
 var tags='<g class="lr-art-g" style="opacity:.75">';
 for(var n=0;n<7;n++)tags+='<text class="lr-t" x="'+cx[n]+'" y="14">'+tag[n]+'</text>';
 tags+='</g>';

 /* product units — each carries 5 schematic forms that cross-fade along the belt */
 function product(cls){
   var s='<g class="lr-prod '+cls+'">';
   /* ph1 raw / small block (move) */
   s+='<g class="ph ph1"><rect class="lr-k" x="0" y="178" width="16" height="12" rx="1"/><path class="lr-f" d="M3 182h10"/></g>';
   /* ph2 processed part (taller) */
   s+='<g class="ph ph2"><rect class="lr-k" x="0" y="170" width="18" height="20" rx="1.5"/><path class="lr-f" d="M4 176h10M4 182h10"/><circle class="lr-kf" cx="9" cy="174" r="1.6"/></g>';
   /* ph3 inspected + carton forming */
   s+='<g class="ph ph3"><rect class="lr-k" x="-2" y="166" width="24" height="24" rx="1.5"/><path class="lr-f" d="M2 172h16M2 178h16M2 184h16"/><path class="lr-k" d="M22 170l6-6M22 186l6 6" opacity=".7"/></g>';
   /* ph4 packed case with label marks */
   s+='<g class="ph ph4"><rect class="lr-k" x="-4" y="162" width="30" height="28" rx="2"/><path class="lr-f" d="M0 168h22M0 174h22"/><path class="lr-k" d="M2 180v6M5 180v6M8 180v6M11 180v6M14 180v6" stroke-width="1.1"/></g>';
   /* ph5 labeled unit heading to pallet */
   s+='<g class="ph ph5"><rect class="lr-k" x="-4" y="160" width="30" height="30" rx="2"/><rect class="lr-f" x="2" y="166" width="14" height="10"/><path class="lr-k" d="M4 169v4M7 169v4M10 169v4M13 169v4" stroke-width="1"/><path class="lr-f" d="M20 168h4M20 172h4M20 176h4"/></g>';
   s+='</g>';
   return s;
 }
 var stream='<g clip-path="url(#lrClip)">';
 stream+=product('')+product('p2')+product('p3')+product('p4')+product('p5')+product('p6')+product('p7');
 stream+='</g>';

 var elev='<svg class="lr-scope-art" viewBox="0 0 1400 248" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
   '<defs><clipPath id="lrClip"><rect x="0" y="150" width="1200" height="60"/></clipPath></defs>'+
   g+a+tags+stream+'</svg>';

 /* plan view behind headline */
 var p='<svg class="lr-plan" viewBox="0 0 600 300" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">';
 var path='M24 50H300A50 50 0 0 1 300 150H130A50 50 0 0 0 130 250H560';
 p+='<path d="'+path+'" fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round" opacity=".55"/>';
 p+='<path d="'+path+'" fill="none" stroke="'+BG+'" stroke-width="11.5" stroke-linecap="round"/>';
 p+='<path class="lr-k lr-dash" d="'+path+'" stroke-width="1.4"/>';
 p+='<g class="lr-s">';
 p+='<circle cx="96" cy="50" r="46" stroke-dasharray="2 6" opacity=".7"/><rect x="82" y="36" width="28" height="28" fill="'+BG+'"/><circle cx="96" cy="50" r="7"/><path d="M96 50l28-20"/>';
 p+='<rect x="200" y="30" width="40" height="40" fill="'+BG+'"/><path d="M200 50l20-12 20 12-20 12z"/><circle cx="220" cy="50" r="3"/>';
 p+='<rect x="250" y="130" width="46" height="40" fill="'+BG+'"/><path d="M250 142h46M258 130v12M288 130v12"/>';
 p+='<rect x="172" y="132" width="30" height="36" fill="'+BG+'"/><path d="M178 142v16M182 142v16M185 142v16M190 142v16M193 142v16M197 142v16"/>';
 p+='<rect x="220" y="226" width="48" height="48" fill="'+BG+'"/><path d="M220 250h48M244 226v48"/><rect x="226" y="232" width="12" height="12"/><rect x="250" y="256" width="12" height="12"/>';
 p+='<circle cx="400" cy="250" r="30" fill="'+BG+'"/><circle cx="400" cy="250" r="18"/><circle cx="400" cy="250" r="7"/><path d="M400 232a18 18 0 0 1 18 18"/>';
 p+='<path d="M560 232l18 18-18 18M520 250h58" stroke-width="1.3"/>';
 p+='</g>';
 p+='<g class="lr-kf"><circle class="lr-node n1" cx="96" cy="50" r="3"/><circle class="lr-node n3" cx="220" cy="50" r="3"/><circle class="lr-node n5" cx="273" cy="150" r="3"/><circle class="lr-node n2" cx="244" cy="250" r="3"/></g>';
 p+='</svg>';

 var layer=document.createElement('div');layer.className='lr-layer';layer.setAttribute('aria-hidden','true');layer.innerHTML=p;
 line.insertBefore(layer,line.firstChild);

 var flow=line.querySelector('.scope-flow'),stages=line.querySelector('.scope-stages');
 if(flow&&stages){
   flow.insertAdjacentHTML('afterbegin',elev);
   var art=flow.querySelector('.lr-scope-art');
   function place(){
     var on=getComputedStyle(art).display!=='none';
     if(!on){stages.style.marginBottom='';return;}
     var w=flow.clientWidth,h=w*248/1400;
     art.style.top=(stages.offsetTop+stages.offsetHeight+6)+'px';
     stages.style.marginBottom=(h+4)+'px';
   }
   place();
   window.addEventListener('resize',place);
   if(window.ResizeObserver)new ResizeObserver(place).observe(stages);
   window.addEventListener('load',place);
 }
})();
