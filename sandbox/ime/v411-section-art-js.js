(function(){
 var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function $(s){return document.querySelector(s)}
 function all(s){return [].slice.call(document.querySelectorAll(s))}
 var R=function(n){return Math.round(n*10)/10};
function gear(cx,cy,r,n,th){var d='',a=2*Math.PI/n;for(var i=0;i<n;i++){var a0=i*a,p=[[r,a0],[r+th,a0+a*.14],[r+th,a0+a*.46],[r,a0+a*.6]];for(var j=0;j<4;j++){d+=(i==0&&j==0?'M':'L')+R(cx+p[j][0]*Math.cos(p[j][1]))+' '+R(cy+p[j][0]*Math.sin(p[j][1]))}}return d+'Z'}
function star(cx,cy,ro,ri,n){var d='';for(var i=0;i<n*2;i++){var r=i%2?ri:ro,a=-Math.PI/2+i*Math.PI/n;d+=(i?'L':'M')+R(cx+r*Math.cos(a))+' '+R(cy+r*Math.sin(a))}return d+'Z'}
function link(x1,y1,x2,y2,w){return '<line class="s" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke-width="'+(w+2.4)+'"/><line class="bgl" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke-width="'+w+'"/>'}
function jt(x,y,r,c){return '<circle class="'+(c||'h')+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'}
function sector(cx,cy,r,a0,a1){function p(a){return [R(cx+r*Math.cos(a*Math.PI/180)),R(cy+r*Math.sin(a*Math.PI/180))]}var A=p(a0),B=p(a1);return 'M'+cx+' '+cy+'L'+A[0]+' '+A[1]+'A'+r+' '+r+' 0 0 1 '+B[0]+' '+B[1]+'Z'}
function cloud(x,y,w,h,r){var d='M'+x+' '+y,nx=Math.max(2,Math.round(w/r)),ny=Math.max(2,Math.round(h/r)),sx=w/nx,sy=h/ny,i;for(i=0;i<nx;i++)d+='a'+R(sx/2)+' '+R(sx/2)+' 0 0 1 '+R(sx)+' 0';for(i=0;i<ny;i++)d+='a'+R(sy/2)+' '+R(sy/2)+' 0 0 1 0 '+R(sy);for(i=0;i<nx;i++)d+='a'+R(sx/2)+' '+R(sx/2)+' 0 0 1 '+R(-sx)+' 0';for(i=0;i<ny;i++)d+='a'+R(sy/2)+' '+R(sy/2)+' 0 0 1 0 '+R(-sy);return d+'Z'}
function SV(vb,inner,cls,style,extra){var p=vb.split(' ');return '<svg class="m '+(cls||'')+'" viewBox="'+vb+'" width="'+p[2]+'" height="'+p[3]+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" style="'+(style||'')+'"'+(extra||'')+'>'+inner+'</svg>'}

/* ===== SERVICES: robot kinematics drawing + one motif per service family ===== */
function armEnvelope(){
 /* v413: Bold 6-axis kinematic schematic — clear pedestal, labeled joints, dual envelopes, tool frame, dimensions */
 return ''+
  /* dual reach envelopes */
  '<path class="f" d="M150 240A220 220 0 0 1 370 30" stroke-dasharray="5 6"/>'+
  '<path class="f" d="M150 240A150 150 0 0 1 300 95" stroke-dasharray="3 5"/>'+
  /* axes */
  '<path class="f" d="M150 240H400M150 20V240" stroke-dasharray="10 4 2 4"/>'+
  /* heavy base */
  '<path class="s" d="M70 320h160v-16H70z"/><path class="s" d="M100 304v-36h100v36"/>'+
  '<path class="h" d="M112 268v-32l12-12h60l12 12v32z"/>'+
  /* J1 column */
  link(150,238,230,120,16)+jt(150,238,13)+jt(150,238,4,'s')+
  /* swinging upper arm group */
  '<g class="a-swing" style="transform-box:view-box;transform-origin:232px 116px">'+
   link(232,116,330,85,13)+jt(232,116,10)+
   link(330,85,385,145,9)+jt(330,85,8)+jt(385,145,6)+
   /* wrist + flange */
   '<path class="s" d="M385 152l-9 20M385 152l10 19"/>'+
   '<path class="k" d="M385 145v38" stroke-dasharray="2 3"/>'+
   '<path class="k" d="M385 145h42M427 145l-7-4m7 4l-7 4"/>'+
   /* end effector */
   '<path class="s" d="M427 138h22v16h-22z"/><path class="k" d="M449 146h16M457 138v16"/>'+
   '<path class="k" d="M457 146l10-6M457 146l10 6"/>'+
  '</g>'+
  jt(232,116,3,'s')+jt(330,85,3,'s')+
  /* J1 rotation arc */
  '<path class="k" d="M90 285a60 16 0 0 0 120 0" stroke-dasharray="3 3"/>'+
  '<path class="k" d="M200 272l7 10-12 1"/>'+
  /* dimension bar */
  '<path class="f" d="M150 340H385M150 332v16M385 332v16"/>'+
  '<path class="f" d="M158 336l-8 4 8 4M377 336l8 4-8 4"/>'+
  '<text class="t" x="268" y="356" text-anchor="middle">REACH ENVELOPE</text>'+
  /* joint callouts */
  '<text class="tk" x="162" y="275">J1</text>'+
  '<text class="tk" x="175" y="215">J2</text>'+
  '<text class="tk" x="245" y="105">J3</text>'+
  '<text class="tk" x="345" y="72">J4</text>'+
  '<text class="tk" x="360" y="160">J5</text>'+
  '<text class="tk" x="430" y="132">J6</text>'+
  /* origin */
  '<path class="k" d="M30 320H0M30 320l-7-4m7 4l-7 4"/>'+
  /* small note */
  '<text class="t" x="400" y="50">6-DOF</text>'}

var FAM={
 line:function(){
  /* continuous packaging line: belt + cases riding + end-of-line pallet */
  var r='',x;for(x=8;x<210;x+=16)r+='<circle class="f" cx="'+x+'" cy="38" r="2.4"/>';
  return '<rect class="bg" x="0" y="0" width="330" height="56"/>'+
   '<path class="s" d="M0 32H215M0 44H215"/>'+r+
   '<g class="a-ride" style="--d:70px;--t:5.5s"><rect class="k" x="10" y="18" width="18" height="14" rx="1"/><rect class="k" x="80" y="18" width="18" height="14" rx="1"/><rect class="k" x="150" y="18" width="18" height="14" rx="1"/></g>'+
   '<path class="k" d="M215 38h12m-4-3 4 3-4 3"/>'+
   '<path class="s" d="M235 48h88v-6H235z"/><path class="s" d="M242 42V28h20v14M266 42V28h20v14M290 42V28h24v14"/>'+
   '<path class="s" d="M248 28V16h28v12M276 28V16h28v12"/><path class="f" d="M252 22h20M280 22h20"/>';
 },
 vision:function(){
  /* vision gantry + scan sweep + pass/reject */
  return '<rect class="bg" x="0" y="0" width="330" height="56"/>'+
   '<path class="s" d="M0 48H330"/>'+
   '<path class="s" d="M118 4h40v8h-40z"/><path class="s" d="M128 12h20v8h-20z"/>'+
   '<circle class="h" cx="138" cy="28" r="7"/><circle class="kf a-pulse" cx="138" cy="28" r="2.5"/>'+
   '<path class="f" d="M138 35L112 48M138 35L164 48" stroke-dasharray="2 3"/>'+
   '<rect class="s" x="118" y="40" width="40" height="8" rx="1"/>'+
   '<g class="a-scan" style="--d:36px;--t:2.6s"><path class="k" d="M120 40V48" stroke-width="1.6"/></g>'+
   '<path class="k" d="M188 30l7 9 14-18" stroke-width="1.6"/>'+
   '<path class="f" d="M12 14h54M12 22h40M12 30h48"/><path class="f" d="M230 16h70M230 24h52M230 32h60M230 40h44"/>';
 },
 robotic:function(){
  /* six-axis cell + mobile base hint */
  return '<rect class="bg" x="0" y="0" width="330" height="56"/>'+
   '<path class="s" d="M0 50H330"/>'+
   '<path class="s" d="M20 50h48v-8H20z"/>'+link(44,42,44,24,8)+jt(44,22,5)+link(44,22,78,10,6)+jt(78,10,4)+link(78,10,96,28,5)+
   '<path class="k" d="M92 28h10M97 28v8"/>'+
   '<g class="a-shuttle" style="--d:52px;--t:6.5s">'+
    '<rect class="s" x="150" y="34" width="72" height="12" rx="3"/>'+
    '<circle class="s" cx="162" cy="50" r="5"/><circle class="s" cx="210" cy="50" r="5"/>'+
    '<rect class="k" x="164" y="20" width="44" height="14" rx="1"/>'+
    '<circle class="kf a-pulse" cx="186" cy="18" r="3"/>'+
   '</g>'+
   '<path class="k a-flow" d="M110 50H330"/>';
 },
 data:function(){
  /* PLC / MES / safety bus */
  return '<rect class="bg" x="0" y="0" width="330" height="56"/>'+
   '<rect class="h" x="6" y="8" width="34" height="40" rx="2"/><rect class="h" x="48" y="8" width="34" height="40" rx="2"/><rect class="h" x="90" y="8" width="34" height="40" rx="2"/>'+
   '<path class="f" d="M12 16h22M12 24h16M12 32h20M54 16h22M54 24h18M54 32h22M96 16h22M96 24h14M96 32h18"/>'+
   '<circle class="kf a-blink" cx="32" cy="40" r="2"/><circle class="kf a-pulse" cx="74" cy="40" r="2"/><circle class="kf a-blink" cx="116" cy="40" r="2" style="animation-delay:-.7s"/>'+
   '<path class="s a-flow" d="M124 28H168"/>'+
   '<rect class="h" x="168" y="12" width="70" height="32" rx="3"/><text class="t" x="203" y="32" text-anchor="middle" style="font-size:9px;opacity:.85">MES</text>'+
   '<path class="s a-flow slow" d="M238 28H275"/>'+
   '<rect class="s" x="275" y="14" width="48" height="28" rx="3"/><path class="k" d="M283 22h32M283 28h24M283 34h28"/>';
 },
 service:function(){
  /* upgrade / support: wrench + revision cloud + check */
  return '<rect class="bg" x="0" y="0" width="330" height="56"/>'+
   '<path class="s" d="M28 40c-10-10-10-24 2-32l6 6c-6 4-6 12 0 16z"/><path class="s" d="M36 14l8 8M44 22l18 18"/><path class="k" d="M58 36l8 8 4-4"/>'+
   '<path class="f a-flow" d="M90 28H150"/>'+
   '<path class="s" d="M168 12c8-8 24-8 32 0 4-6 16-6 22 0 8-4 20 0 22 10 6 2 10 10 6 18-2 8-10 12-18 12h-52c-10 0-16-8-14-16 0-8 6-12 12-14z"/>'+
   '<path class="f" d="M178 28h40M178 34h28"/>'+
   '<path class="k" d="M250 22l8 10 16-20" stroke-width="1.6"/>'+
   '<circle class="s a-pulse" cx="300" cy="28" r="12"/><path class="k" d="M294 28l4 4 8-10"/>';
 }
};
/* ===== WATCH: film strip, timeline ruler ===== */
function filmStrip(){return '<path class="f" d="M2 0V1000M62 0V1000"/><path class="s a-film" d="M10 0V1000" stroke-width="7" stroke-dasharray="7 9"/><path class="s a-film" d="M54 0V1000" stroke-width="7" stroke-dasharray="7 9"/><path class="s a-film" d="M32 0V1000" stroke-width="24" stroke-dasharray="40 8" stroke-linecap="butt" opacity=".4"/>'}
function ruler(){var t='',w='',i,x,h;for(i=0;i<=44;i++){x=i*10;t+='M'+x+' '+(i%5?42:35)+'V48'}
 for(i=0;i<60;i++){h=3+Math.abs(Math.sin(i*.7)*8+Math.sin(i*.23)*6);w+='M'+(i*7+2)+' '+R(24-h/2)+'v'+R(h)}
 return '<path class="f" d="M0 48H440"/><path class="s" d="'+t+'" stroke-width=".9"/><path class="f" d="'+w+'" stroke-width="2.2"/>'+
 '<g class="a-play"><path class="k" d="M0 14V56"/><path class="kf" d="M-5 8h10l-5 8z"/></g>'+
 '<text class="t" x="0" y="66">00:00:00</text><text class="t" x="196" y="66">00:00:12</text><text class="t" x="384" y="66">00:00:24</text>'+
 '<circle class="kf a-blink" cx="414" cy="6" r="3"/><text class="t" x="422" y="9">REC</text>'}

/* ===== WORK: one glyph per case study ===== */
var WORKG=[
 /* collectibles: fanned cards */
 function(){return '<g transform="rotate(-20 75 112)"><rect class="h" x="48" y="22" width="54" height="78" rx="5"/></g><g transform="rotate(20 75 112)"><rect class="h" x="48" y="22" width="54" height="78" rx="5"/></g><rect class="h" x="48" y="20" width="54" height="78" rx="5"/><rect class="f" x="54" y="26" width="42" height="66" rx="3"/><path class="k" d="'+star(75,56,15,6,5)+'"/><path class="f" d="M60 80h30M64 86h22"/><path class="k" d="M122 16v16M114 24h16"/><path class="k" d="M24 40v10M19 45h10" opacity=".7"/>'},
 /* medical kit tray */
 function(){return '<rect class="h" x="14" y="26" width="124" height="82" rx="6"/><path class="s" d="M54 26v-9h44v9"/><rect class="f" x="22" y="34" width="38" height="30" rx="2"/><rect class="f" x="66" y="34" width="30" height="30" rx="2"/><rect class="f" x="102" y="34" width="28" height="30" rx="2"/><rect class="f" x="22" y="70" width="52" height="30" rx="2"/><rect class="f" x="80" y="70" width="50" height="30" rx="2"/><path class="s" d="M30 49h22M52 49l-4-4m4 4l-4 4M30 43v12"/><rect class="s" x="73" y="40" width="16" height="20" rx="3"/><path class="s" d="M77 40v-4h8v4"/><circle class="s" cx="116" cy="49" r="8"/><circle class="s" cx="116" cy="49" r="3"/><path class="k" d="M48 78v14M41 85h14"/><path class="s" d="M88 80h34M88 86h34M88 92h34" opacity=".7"/>'},
 /* nutrition tub + scoop */
 function(){return '<rect class="h" x="32" y="34" width="76" height="72" rx="6"/><rect class="h" x="28" y="22" width="84" height="14" rx="4"/><path class="f" d="M32 44h76"/><rect class="f" x="42" y="52" width="56" height="38" rx="2"/><path class="k" d="M70 84c-10-6-14-16-10-24 8 2 14 10 10 24zM70 84c0-8 4-14 10-17"/><path class="f" d="M48 96h44"/><path class="s" d="M120 96a12 12 0 0 0 22 0z"/><path class="s" d="M131 96V46"/><path class="f" d="M118 100h26" opacity=".6"/><path class="k" d="M14 30l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" transform="translate(6,-2)"/>'},
 /* data center rack */
 function(){var r='',i;for(i=0;i<5;i++){var y=12+i*20;r+='<rect class="f" x="40" y="'+y+'" width="70" height="16" rx="1.5"/><path class="s" d="M46 '+(y+5)+'h26M46 '+(y+11)+'h26"/><circle class="'+(i==2?'kf a-blink':'s')+'" cx="100" cy="'+(y+8)+'" r="2.2"/>'}
  return '<rect class="h" x="32" y="6" width="86" height="106" rx="3"/>'+r+'<path class="s" d="M44 112v-4M106 112v-4"/><path class="k" d="M118 36h14q8 0 8 8v50q0 8 8 8h6"/><path class="f" d="M118 56h12q6 0 6 6v32q0 6 6 6h12" />'},
 /* 3PL: truck + arrow */
 function(){return '<path class="s" d="M4 96h142"/><rect class="h" x="6" y="30" width="86" height="56" rx="2"/><path class="s" d="M92 46h22l14 16v24H92z"/><path class="f" d="M100 52h12l8 10h-20z"/><circle class="h" cx="28" cy="90" r="9"/><circle class="h" cx="64" cy="90" r="9"/><circle class="h" cx="118" cy="90" r="9"/><path class="f" d="M16 40h66M16 50h66M16 60h66M16 70h40" /><path class="k" d="M22 17h54m-8-6l8 6-8 6"/><path class="k" d="M112 17h12" opacity=".6"/>'},
 /* print: book stack + registration mark */
 function(){return '<rect class="h" x="10" y="92" width="100" height="14" rx="1.5"/><rect class="h" x="18" y="78" width="88" height="14" rx="1.5"/><rect class="h" x="8" y="64" width="98" height="14" rx="1.5"/><path class="f" d="M16 99h80M24 85h70M14 71h84"/><path class="s" d="M12 64l-6 10" opacity="0"/><circle class="s" cx="118" cy="38" r="15"/><circle class="k" cx="118" cy="38" r="6"/><path class="s" d="M118 16v44M96 38h44"/><circle class="s" cx="46" cy="26" r="5"/><circle class="s" cx="62" cy="26" r="5" opacity=".7"/><circle class="s" cx="78" cy="26" r="5" opacity=".5"/><circle class="k" cx="94" cy="26" r="0"/>'}
];
/* ===== PROOF: customer network ===== */
function network(){var N=[[50,64],[126,26],[312,30],[384,84],[372,172],[262,208],[90,184]],s='',i,x,y;
 /* spoke links — dashed flow toward the hub */
 for(i=0;i<N.length;i++){
   s+='<path class="f a-flow" style="animation-duration:'+(7+i*0.7)+'s;animation-delay:-'+(i*0.9)+'s" d="M210 115L'+N[i][0]+' '+N[i][1]+'"/>';
 }
 /* outer peer links */
 s+='<path class="k a-flow slow" d="M126 26Q210 -6 312 30"/>';
 s+='<path class="f a-flow" style="animation-duration:13s" d="M384 84Q392 130 372 172"/>';
 s+='<path class="k a-flow slow" style="animation-duration:16s" d="M90 184Q170 232 262 208"/>';
 /* customer nodes */
 for(i=0;i<N.length;i++){
   x=N[i][0];y=N[i][1];
   s+='<g class="a-pulse d'+(i%4+1)+'" style="transform-box:fill-box"><circle class="h" cx="'+x+'" cy="'+y+'" r="12"/></g>';
   s+='<path class="s" d="M'+(x-5)+' '+(y+4)+'v-6l3.5 2.5v-2.5l3.5 2.5v-2.5l3.5 2.5v6z"/>';
 }
 /* hub — spinning ring + live core */
 s+='<circle class="s a-spin" style="--t:32s" cx="210" cy="115" r="36" stroke-dasharray="3 7"/>';
 s+='<circle class="s a-spin r" style="--t:48s" cx="210" cy="115" r="28" stroke-dasharray="2 8" opacity=".7"/>';
 s+='<circle class="h" cx="210" cy="115" r="20"/><circle class="kf a-pulse" cx="210" cy="115" r="7"/>';
 /* signal packets traveling hub ↔ nodes */
 for(i=0;i<N.length;i++){
   x=N[i][0];y=N[i][1];
   s+='<circle class="kf" r="3.2" opacity=".95"><animateMotion dur="'+(5.5+i*0.55)+'s" repeatCount="indefinite" path="M210,115 L'+x+','+y+' L210,115"/></circle>';
   s+='<circle class="k" r="2.2" fill="none"><animateMotion dur="'+(7+i*0.4)+'s" repeatCount="indefinite" begin="'+(i*0.6)+'s" path="M'+x+','+y+' L210,115 L'+x+','+y+'"/></circle>';
 }
 /* callout arc */
 s+='<path class="k" d="M326 38c26 -18 52 8 28 30"/><path class="k" d="M352 62l4 8-9 0"/>';
 s+='<path class="k a-flow" d="M222 110L304 40"/>';
 return s}
/* ===== PRODUCTS: AMR docking ===== */
function amrDock(reduce){
 /* v458: Skippy docking, as it really works. The operator rolls the cart up to the Zero-Point dock; its footplate slides into the
    hub slot, a tapered locking pin driven by the toggle clamp drops into the V-notch in the footplate, centers it and pulls it onto the
    hard stop (solid lock). Safety lights come on, the power/air lines extend and hold, then retract, the clamp releases and the cart rolls out. Loops. */
 var DUR='14s',X0=90,XP=340,XD=344,WR=9,FY=240;
 var KT='0;.34;.39;.43;.68;1', SP=['.3 0 .15 1','0 0 1 1','.4 0 .2 1','0 0 1 1','.55 0 .45 1'];
 function A(attr,vals,kt,type,sp){
  var n=kt.split(';').length-1,s=[],i;for(i=0;i<n;i++)s.push(sp?sp[i]:'.4 0 .2 1');
  return '<'+(type?'animateTransform type="'+type+'"':'animate')+' attributeName="'+attr+'" dur="'+DUR+'" repeatCount="indefinite" values="'+vals+'" keyTimes="'+kt+'" calcMode="spline" keySplines="'+s.join(';')+'"/>';
 }
 function ang(x){return Math.round((x-X0)/WR*180/Math.PI*10)/10}
 function wheel(cx){
  var spokes='<path class="f" d="M-9 0H9M0 -9V9"/><path class="k" d="M0 0L6 0" stroke-width="1.6"/>';
  var spin=reduce?'<g>'+spokes+'</g>':'<g>'+A('transform','0;'+ang(XP)+';'+ang(XP)+';'+ang(XD)+';'+ang(XD)+';0',KT,'rotate',SP)+spokes+'</g>';
  return '<circle class="h" cx="'+cx+'" cy="-9" r="9"/><g transform="translate('+cx+' -9)">'+spin+'</g><circle class="s" cx="'+cx+'" cy="-9" r="2.4"/>';
 }
 /* ---- the Skippy cart (local coords: x along travel, y up is negative, 0 = floor) ---- */
 var cart=
  /* retractable handle at the rear */
  '<path class="s" d="M-62 -98H-80V-62H-62"/><path class="f" d="M-80 -80H-70"/>'+
  /* caster stems + polyurethane wheels */
  '<path class="s" d="M-42 -18V-28M26 -18V-28"/>'+wheel(-42)+wheel(26)+
  /* steel chassis */
  '<rect class="h" x="-62" y="-112" width="104" height="84" rx="4"/>'+
  '<path class="f" d="M-52 -100h36M-52 -94h36M-52 -88h36M-52 -82h36"/>'+
  '<rect class="s" x="-8" y="-102" width="34" height="22" rx="2"/><path class="f" d="M-3 -94h24M-3 -88h14"/>'+
  /* dual-sided forklift slots */
  '<rect class="f" x="-54" y="-52" width="36" height="14" rx="1"/><rect class="f" x="-4" y="-52" width="36" height="14" rx="1"/>'+
  /* teach pendant cradle + utility ports on the front face */
  '<path class="s" d="M42 -104h7v24h-7"/><circle class="k" cx="40" cy="-74" r="2.6"/><circle class="k" cx="40" cy="-60" r="2.6"/>'+
  /* FANUC CRX on the cart */
  '<rect class="h" x="-34" y="-118" width="28" height="6" rx="1"/><circle class="h" cx="-20" cy="-130" r="9"/>'+
  '<rect class="h" x="-27" y="-176" width="14" height="46" rx="6"/><circle class="s" cx="-20" cy="-130" r="3"/>'+
  '<g transform="rotate(-24 -20 -176)"><rect class="h" x="-28" y="-183" width="62" height="14" rx="7"/></g>'+
  '<circle class="h" cx="-20" cy="-176" r="8"/><circle class="kf" cx="-20" cy="-176" r="2"/>'+
  '<circle class="h" cx="29" cy="-198" r="6"/><path class="s" d="M29 -192V-174M21 -174h16"/>'+
  /* footplate: bracket + plate with a V-notch for the locking pin and a chamfered lead-in tip */
  '<rect class="h" x="26" y="-28" width="12" height="4"/>'+
  '<path class="hk" d="M24 -24H74L78 -20H82L86 -24H96L100 -20L96 -16H24Z"/>';
 var mover=reduce
  ? '<g transform="translate('+XD+' '+FY+')">'+cart+'</g>'
  : '<g transform="translate('+X0+' '+FY+')">'+A('transform',X0+' '+FY+';'+XP+' '+FY+';'+XP+' '+FY+';'+XD+' '+FY+';'+XD+' '+FY+';'+X0+' '+FY,KT,'translate',SP)+cart+'</g>';
 /* ---- dock: Zero-Point hub, tapered locking pin + toggle clamp ---- */
 var LK='0;.34;.42;.62;.68;1', LKS=null;
 var pinOpen='0 -14',pinShut='0 0';
 var pin='<g transform="translate('+(reduce?pinShut:pinOpen)+')">'+
  (reduce?'':A('transform',pinOpen+';'+pinOpen+';'+pinShut+';'+pinShut+';'+pinOpen+';'+pinOpen,LK,'translate'))+
  '<rect class="hk" x="414" y="144" width="20" height="6" rx="1"/>'+
  '<path class="hk" d="M418.5 150V216L422.5 220H425.5L429.5 216V150Z"/></g>';
 var lever='<g transform="rotate('+(reduce?0:30)+' 450 138)">'+
  (reduce?'':A('transform','30 450 138;30 450 138;0 450 138;0 450 138;30 450 138;30 450 138',LK,'rotate'))+
  '<path class="s" d="M450 138H420" stroke-width="3.4"/><circle class="hk" cx="420" cy="138" r="3.2"/></g>';
 var linkAttrs=reduce?'':
  A('x1','439.6;439.6;438;438;439.6;439.6',LK)+A('y1','132;132;138;138;132;132',LK)+A('y2','133;133;147;147;133;133',LK);
 var link='<line class="k" x1="'+(reduce?438:439.6)+'" y1="'+(reduce?138:132)+'" x2="424" y2="'+(reduce?147:133)+'">'+linkAttrs+'</line>';
 function fade(inner,vals,kt,still){
  return reduce?'<g opacity="'+still+'">'+inner+'</g>':'<g opacity="'+vals.split(';')[0]+'">'+A('opacity',vals,kt)+inner+'</g>';
 }
 /* utility lines extend from the hub to the cart once locked, retract before release */
 var HK='0;.45;.51;.56;.62;1';
 function hose(y){
  var xs='408;408;388;388;408;408';
  return '<line class="k" x1="408" y1="'+y+'" x2="'+(reduce?388:408)+'" y2="'+y+'">'+(reduce?'':A('x2',xs,HK))+'</line>'+
   '<circle class="kf" cx="'+(reduce?388:408)+'" cy="'+y+'" r="2.4">'+(reduce?'':A('cx',xs,HK))+'</circle>';
 }
 return '<path class="f" d="M10 240H470"/>'+
  '<rect class="h" x="330" y="240" width="140" height="5"/><path class="f" d="M342 242.5h6M452 242.5h6"/>'+
  /* hub block, slot with lead-in, seat, pin bore and hose ports */
  '<rect class="h" x="408" y="150" width="54" height="90" rx="2"/>'+
  '<path class="s" d="M408 205L416 212H452V224H408"/><path class="k" d="M416 224H452"/>'+
  '<path class="f" d="M418 150V212M430 150V212"/>'+
  '<path class="s" d="M404 163h4v6h-4zM404 177h4v6h-4z"/>'+
  /* toggle clamp: clevis, lever, link, tapered locking pin */
  '<path class="s" d="M446 150V141H454V150"/>'+
  pin+link+lever+'<circle class="hk" cx="450" cy="138" r="3.4"/>'+
  /* precision callout */
  '<path class="k" d="M458 150L463 40"/><text class="tk" x="467" y="34">±0.035"</text>'+
  '<text class="t" x="330" y="262">DOCK STATION</text>'+
  /* interlock lights */
  fade('<circle class="kf" cx="444" cy="161" r="2.8"/><circle class="kf" cx="454" cy="161" r="2.8"/>','.12;.12;1;1;.12;.12','0;.41;.44;.62;.64;1','1')+
  mover+hose(166)+hose(180)+
  /* lock confirmation ring + label */
  (reduce?'':'<g opacity="0">'+A('opacity','0;0;.9;0;0','0;.41;.43;.52;1')+'<circle class="k" cx="424" cy="218" r="4">'+A('r','4;4;4;30;30','0;.41;.43;.52;1')+'</circle></g>')+
  fade('<text class="tk" x="412" y="262">LOCKED</text>','0;0;1;1;0;0','0;.42;.45;.62;.65;1','1')}

/* ===== WHY: six content-matched drawings ===== */
var WHY=[
 /* 1 one team, one shaft: three meshed gears */
 function(){return '<g class="a-spin" style="--t:46s"><path class="h" d="'+gear(78,112,34,14,7)+'"/><circle class="s" cx="78" cy="112" r="10"/><path class="f" d="M78 78v12M78 134v12M44 112h12M100 112h12"/></g>'+
  '<g class="a-spin r" style="--t:33s"><path class="h" d="'+gear(143,76,24,10,6)+'"/><circle class="k" cx="143" cy="76" r="8"/></g>'+
  '<g class="a-spin" style="--t:26s"><path class="h" d="'+gear(188,118,18,8,5)+'"/><circle class="s" cx="188" cy="118" r="6"/></g>'+
  '<text class="t" x="78" y="166" text-anchor="middle">DESIGN</text><text class="t" x="150" y="38" text-anchor="middle">BUILD</text><text class="t" x="200" y="156" text-anchor="middle">SERVICE</text><path class="f" d="M30 178h226" stroke-dasharray="2 5"/>'},
 /* 2 floor plan: cell fitted around the plant */
 function(){return '<path class="s" d="M10 10H290V190H10z"/><path class="f" d="M10 96H290M10 106H290" stroke-dasharray="6 5"/>'+
  [[56,48],[150,48],[244,48],[56,148],[150,148],[244,148]].map(function(p){return '<rect class="h" x="'+(p[0]-4)+'" y="'+(p[1]-4)+'" width="8" height="8"/>'}).join('')+
  '<path class="f" d="M24 150h56v28H24zM24 150l56 28M24 164l42 14M38 150l42 28M52 150l28 28" /><path class="f" d="M196 20h60v28h-60zM196 20l28 28M210 20l28 28M224 20l28 28"/>'+
  '<path class="k" d="M164 60h104v58H164z" stroke-dasharray="5 4"/><circle class="h" cx="208" cy="90" r="9"/><path class="k" d="M208 90L240 70" /><path class="f" d="M208 90m-30 0a30 30 0 0 1 60 0" stroke-dasharray="2 4"/>'+
  '<path class="s" d="M10 82H164"/><path class="k a-flow" d="M10 82H164"/><path class="f" d="M164 130H268M164 124v12M268 124v12M170 126l-6 4 6 4M262 126l6 4-6 4"/><path class="s" d="M290 150a30 30 0 0 0 -30 30"/><path class="f" d="M290 150V190"/>'},
 /* 3 right-sized: modules growing + slider */
 function(){var b='',x=[20,86,152,218],i;for(i=0;i<4;i++){b+='<rect class="'+(i<2?'h':'f')+'" x="'+x[i]+'" y="108" width="46" height="46" '+(i>1?'stroke-dasharray="4 4"':'')+'/>'}
  return b+'<circle class="s" cx="43" cy="131" r="12"/><path class="s" d="M43 131l9-8"/><path class="s" d="M98 124h22v14H98z"/><path class="f" d="M66 131h20M132 131h20M198 131h20" stroke-dasharray="3 3"/><path class="f" d="M175 124h20v14h-20zM241 124h20v14h-20z" stroke-dasharray="2 3"/>'+
  '<path class="f" d="M20 176H264M20 170v12M264 170v12"/><path class="f" d="M30 40H270M30 34v12M90 36v8M150 36v8M210 36v8M270 34v12"/><g class="a-shuttle" style="--d:60px;--t:6s"><circle class="hk" cx="90" cy="40" r="7"/><circle class="kf" cx="90" cy="40" r="2.4"/></g><text class="t" x="20" y="26">NOW</text><text class="t" x="270" y="26" text-anchor="end">LATER</text>'},
 /* 4 gantt: everything starts at day 0 */
 function(){var rows=[[30,60],[54,38],[78,206],[102,150],[126,132],[150,92]],s='',i;for(i=0;i<rows.length;i++){var y=rows[i][0],w=rows[i][1];s+='<rect class="h" x="38" y="'+y+'" width="'+w+'" height="12" rx="2"/><path class="k a-grow" style="animation-delay:-'+(i*.5)+'s" d="M40 '+(y+6)+'H'+(38+w-3)+'"/><path class="f" d="M4 '+(y+6)+'h26"/>'}
  var t='';for(i=0;i<=12;i++)t+='M'+(38+i*20)+' 176v'+(i%4?4:8);
  return s+'<path class="k" d="M34 10V176"/><path class="kf" d="M34 10h18l-5 6 5 6H34z"/><path class="f" d="M34 176H280"/><path class="s" d="'+t+'"/><path class="s" d="M244 82l6 6-6 6-6-6zM176 130l6 6-6 6-6-6z"/><text class="t" x="38" y="194">DAY 0</text>'},
 /* 5 transparent: cabinet with a visible window + callouts */
 function(){var r='',i;for(i=0;i<4;i++){var y=46+i*34;r+='<path class="f" d="M80 '+(y+14)+'H166"/><rect class="s" x="86" y="'+y+'" width="14" height="14"/><rect class="s" x="106" y="'+y+'" width="22" height="14"/><rect class="s" x="134" y="'+y+'" width="10" height="14"/><rect class="s" x="150" y="'+y+'" width="12" height="14"/>'}
  return '<rect class="h" x="60" y="10" width="124" height="180" rx="3"/><rect class="f" x="72" y="22" width="100" height="156"/>'+r+'<path class="s" d="M170 30v138" stroke-dasharray="2 3"/>'+
  '<path class="k" d="'+cloud(82,88,90,30,10)+'"/>'+
  '<path class="f" d="M172 58L226 40M172 106L226 106M172 150L226 168"/><circle class="hk" cx="236" cy="40" r="9"/><circle class="hk" cx="236" cy="106" r="9"/><circle class="hk" cx="236" cy="168" r="9"/><text class="tk" x="236" y="43" text-anchor="middle">1</text><text class="tk" x="236" y="109" text-anchor="middle">2</text><text class="tk" x="236" y="171" text-anchor="middle">3</text>'+
  '<rect class="s" x="196" y="182" width="64" height="14"/><text class="t" x="228" y="192" text-anchor="middle">REV C</text>'},
 /* 6 after install: your cell stays linked to the same IME team */
 function(){
  /* plant cell */
  var cell=''+
   '<path class="s" d="M18 40h110v120H18z"/>'+
   '<path class="f" d="M18 150H128"/>'+
   '<path class="s" d="M40 150h30v-8H40z"/>'+link(55,142,55,100,7)+jt(55,98,5)+link(55,98,88,72,5)+jt(88,72,4)+
   '<path class="k" d="M84 72h12"/>'+
   '<rect class="h" x="92" y="118" width="28" height="20" rx="2"/>'+
   '<path class="f" d="M34 58h20M34 66h14"/>'+
   '<text class="t" x="73" y="34" text-anchor="middle">YOUR CELL</text>';
  /* continuous support bus */
  var bus=''+
   '<path class="k a-flow" d="M128 100H178" stroke-width="1.5"/>'+
   '<path class="f a-flow slow" d="M128 108H178"/>'+
   '<circle class="kf a-pulse" cx="153" cy="100" r="3"/>'+
   '<circle class="kf a-pulse d2" cx="153" cy="108" r="2"/>';
  /* IME node — same engineering team */
  var ime=''+
   '<path class="s" d="M178 48h104v104H178z"/>'+
   '<path class="h" d="M190 64h80v72h-80z"/>'+
   '<path class="f" d="M198 78h64M198 90h48M198 102h56M198 114h40"/>'+
   '<circle class="kf a-pulse" cx="230" cy="130" r="4"/>'+
   '<text class="t" x="230" y="40" text-anchor="middle">IME TEAM</text>'+
   '<text class="tk" x="230" y="172" text-anchor="middle">SAME ENGINEERS</text>';
  /* loop: run → support → improve */
  var loop=''+
   '<path class="s a-flow" d="M73 168H230" stroke-dasharray="4 5"/>'+
   '<path class="k" d="M220 168l8-4 0 8z"/>'+
   '<path class="f" d="M230 160v-8"/>'+
   '<text class="t" x="150" y="186" text-anchor="middle">RUN  ·  SUPPORT  ·  IMPROVE</text>';
  return cell+bus+ime+loop;
 }
];

/* ===== FANUC: teach pendant + certification ladder ===== */
function pendant(){var k='',i,j;for(i=0;i<4;i++)for(j=0;j<3;j++)k+='<rect class="s" x="'+(94+j*30)+'" y="'+(132+i*18)+'" width="22" height="12" rx="2"/>';
 return '<path class="s" d="M150 218C150 250 96 238 70 262"/><rect class="h" x="10" y="258" width="64" height="34" rx="3"/><path class="f" d="M18 268h30M18 276h40M18 284h22"/>'+
 '<rect class="h" x="80" y="10" width="140" height="210" rx="18"/><rect class="s" x="92" y="26" width="116" height="76" rx="3"/>'+
 '<path class="f" d="M100 90h14l6-26 8 34 8-48 8 40 6-20h14l8-14 6 18h20" /><path class="k" d="M100 46h24M100 54h40"/>'+
 '<path class="s" d="M92 110h116"/>'+[0,1,2,3,4].map(function(n){return '<rect class="s" x="'+(92+n*24)+'" y="112" width="20" height="10" rx="2"/>'}).join('')+k+
 '<circle class="hk" cx="196" cy="20" r="9"/><circle class="kf" cx="196" cy="20" r="3.6"/><path class="s" d="M80 120q-8 30 0 60M220 120q8 30 0 60" stroke-dasharray="3 4"/>'+
 '<circle class="kf a-blink" cx="110" cy="206" r="2.4"/>'}
function certLadder(){var s='',i,x,y,h;for(i=0;i<4;i++){x=14+i*70;h=40+i*30;y=150-h+30;
  s+='<rect class="'+(i==3?'hk':'h')+'" x="'+x+'" y="'+y+'" width="62" height="'+h+'" '+(i==3?'stroke-width="1.8"':'')+'/><text class="'+(i==3?'tk':'t')+'" x="'+(x+31)+'" y="'+(y+16)+'" text-anchor="middle">LEVEL '+(i+1)+'</text>';
  s+='<path class="'+(i==3?'k':'f')+'" d="M'+(x+22)+' '+(y+30)+'l6 7 12-14"/>'}
 return s+'<path class="f" d="M0 180H300"/><path class="k" d="M44 100L114 70L184 40L244 12" stroke-dasharray="2 5"/><g class="a-pulse"><circle class="k" cx="245" cy="-8" r="12"/></g><path class="k" d="'+star(245,-8,6,2.6,5)+'"/>'}
/* ===== START: walking the plant floor ===== */
function siteWalk(){
 /* Low-risk start path: Site visit → POC → Master Plan → credit toward project */
 var s='';
 /* stage 1 — floor walk / site visit */
 s+='<path class="s" d="M16 48h120v150H16z"/>';
 s+='<path class="f" d="M16 120H136"/>'; /* aisle */
 s+='<rect class="h" x="28" y="64" width="36" height="28"/><rect class="h" x="84" y="64" width="36" height="28"/>';
 s+='<rect class="f" x="28" y="148" width="28" height="36"/><rect class="f" x="68" y="148" width="28" height="36"/><rect class="f" x="108" y="156" width="18" height="28"/>';
 /* walking path on the floor */
 s+='<path class="k a-flow" d="M36 136H110V100H50" stroke-dasharray="4 5"/>';
 s+='<circle class="kf a-pulse" cx="50" cy="100" r="4"/>';
 s+='<text class="t" x="76" y="36" text-anchor="middle">01  SITE VISIT</text>';
 /* arrow 1→2 */
 s+='<path class="k" d="M148 120H172"/><path class="k" d="M166 114l8 6-8 6"/>';
 /* stage 2 — proof of concept cell */
 s+='<path class="s" d="M180 56h130v134H180z"/>';
 s+='<path class="s" d="M198 170h40v-8h-40z"/>'; /* pedestal */
 s+='<path class="s" d="M218 162V118"/><circle class="s" cx="218" cy="112" r="6"/>';
 s+='<path class="s" d="M218 112H258"/><circle class="h" cx="264" cy="112" r="8"/>'; /* arm + tool */
 s+='<rect class="f" x="248" y="148" width="40" height="24" rx="2"/>'; /* test fixture */
 s+='<path class="k a-pulse" d="M250 96h36M268 88v16" stroke-dasharray="3 3"/>'; /* test activity */
 s+='<text class="t" x="245" y="44" text-anchor="middle">02  PROOF OF CONCEPT</text>';
 /* arrow 2→3 */
 s+='<path class="k" d="M322 120H346"/><path class="k" d="M340 114l8 6-8 6"/>';
 /* stage 3 — master plan document / roadmap */
 s+='<path class="s" d="M354 48h110v150H354z"/>';
 s+='<path class="h" d="M366 64h86v118H366z"/>';
 s+='<path class="f" d="M376 80h66M376 96h52M376 112h60M376 128h44"/>';
 /* prioritized bars */
 s+='<rect class="k" x="376" y="148" width="48" height="6" rx="1"/>';
 s+='<rect class="s" x="376" y="160" width="36" height="6" rx="1"/>';
 s+='<rect class="f" x="376" y="172" width="24" height="6" rx="1"/>';
 s+='<text class="t" x="409" y="36" text-anchor="middle">03  MASTER PLAN</text>';
 /* credit applied → project */
 s+='<path class="k a-flow" d="M409 210V236H240" stroke-dasharray="4 4"/>';
 s+='<path class="k" d="M248 230l-8 6 8 6"/>';
 s+='<text class="tk" x="320" y="252" text-anchor="middle">CREDIT APPLIED → PROJECT</text>';
 /* optional light frame */
 s+='<path class="f" d="M8 20H472M8 268H472" stroke-dasharray="2 8"/>';
 return s;
}
/* ===== JOURNEY: ramp-up curve ===== */
function rampCurve(){var g='',i;for(i=0;i<=5;i++)g+='M0 '+(30+i*40)+'H1328';var v='';for(i=0;i<=8;i++)v+='M'+(i*166)+' 20V240';
 return '<path class="f" d="'+g+'" stroke-dasharray="1 7"/><path class="f" d="'+v+'" stroke-dasharray="1 7" opacity=".6"/>'+
 '<path class="s" d="M0 236C260 236 360 230 520 190S780 64 940 44S1200 34 1328 34" opacity=".8"/><path class="k a-flow" d="M0 236C260 236 360 230 520 190S780 64 940 44S1200 34 1328 34" stroke-width="1.6"/>'+
 '<text class="t" x="420" y="214">RAMP-UP</text><text class="t" x="1090" y="22">STEADY-STATE PRODUCTION</text><path class="f" d="M28 20V240"/><circle class="kf a-pulse" cx="520" cy="190" r="3"/><circle class="kf a-pulse d3" cx="940" cy="44" r="3"/>'}
/* ===== SAFETY: scanner protective fields, light curtain ===== */
function scannerFan(){return '<path class="f" d="M0 214H430"/><path class="s" d="'+sector(30,206,250,-62,-6)+'" stroke-dasharray="2 5" opacity=".7"/><path class="k a-pulse" style="transform-box:view-box;transform-origin:30px 206px;fill:var(--acc);fill-opacity:.12" d="'+sector(30,206,130,-62,-6)+'"/>'+
 '<path class="s" d="'+sector(30,206,130,-62,-6)+'"/><path class="f" d="M30 206L280 90" stroke-dasharray="1 6"/><circle class="h" cx="30" cy="206" r="9"/><path class="k" d="M24 206a6 6 0 0 1 12 0"/>'+
 '<g class="a-shuttle" style="--d:-150px;--t:9s"><circle class="s" cx="330" cy="188" r="6"/><path class="s" d="M330 194v14M330 198l-9 8M330 198l9 8M330 208l-6 8M330 208l6 8"/></g>'+
 '<text class="t" x="196" y="236">WARNING FIELD</text><text class="tk" x="60" y="236">PROTECTIVE</text>'}
function lightCurtain(){var b='',i;for(i=0;i<9;i++){var y=12+i*9.5;b+='<line x1="2.4%" x2="97.6%" y1="'+y+'%" y2="'+y+'%" stroke="var(--ink)" stroke-width="1" stroke-dasharray="1 7" opacity="'+(i==5?0:.7)+'"/><circle cx="1.6%" cy="'+y+'%" r="2" fill="var(--acc)" opacity=".85"/><circle cx="98.4%" cy="'+y+'%" r="2" fill="var(--ink)" opacity=".8"/>'}
 return '<rect x="1.2%" y="6%" width="8" height="90%" rx="3" fill="none" stroke="var(--ink)"/><rect x="98.1%" y="6%" width="8" height="90%" rx="3" fill="none" stroke="var(--ink)"/>'+b}

/* ===== ROI: payback chart, coins, calculator, hourglass, depreciation steps ===== */
function paybackChart(){
 var sv='M40 218C120 214 190 190 250 130S370 40 440 24';
 return '<path class="s" d="M40 16V232H448M40 16l-4 8m4-8l4 8M448 232l-8-4m8 4l-8 4"/><path class="f" d="M40 60H440M40 110H440M40 160H440M120 232V16M200 232V16M280 232V16M360 232V16" stroke-dasharray="1 6"/>'+
 '<path class="k" d="M40 112H440" stroke-dasharray="6 5"/><text class="tk" x="444" y="108" text-anchor="end" dy="-4">INVESTMENT</text>'+
 '<path class="f" d="M40 226L440 170" stroke-dasharray="2 5"/><text class="t" x="444" y="186" text-anchor="end">COST OF WAITING</text>'+
 '<path class="s a-draw" style="--len:520" d="'+sv+'" stroke-width="2"/>'+
 '<path class="f" d="M268 112V232"/><circle class="k a-pulse" cx="268" cy="112" r="12"/><circle class="kf" cx="268" cy="112" r="3.4"/><text class="t" x="268" y="246" text-anchor="middle">PAYBACK</text>'+
 '<text class="t" x="40" y="10">$</text><text class="t" x="448" y="246" text-anchor="end">TIME</text>'}
function coins(){var s='',st=[[0,5],[48,3],[96,7]],i,j;st.forEach(function(p,k){for(j=0;j<p[1];j++){var y=120-j*13;s+='<path class="h" d="M'+(p[0]+4)+' '+y+'v-9a'+18+' 7 0 0 1 36 0v9a18 7 0 0 1 -36 0z"/><ellipse class="s" cx="'+(p[0]+22)+'" cy="'+(y-9)+'" rx="18" ry="7"/>'}});
 return s+'<text class="tk" x="22" y="'+(120-5*13-12)+'" text-anchor="middle">$</text>'}
function calc(){var k='',i,j;for(i=0;i<4;i++)for(j=0;j<4;j++)k+='<rect class="'+(i==3&&j==3?'hk':'s')+'" x="'+(14+j*22)+'" y="'+(52+i*20)+'" width="16" height="13" rx="2.5"/>';
 return '<rect class="h" x="4" y="4" width="100" height="142" rx="9"/><rect class="s" x="12" y="14" width="84" height="28" rx="3"/><path class="f" d="M22 34h30M62 34h14M82 34h6"/><text class="t2" x="90" y="30" text-anchor="end">42.7</text>'+k}
function hourglass(){return '<path class="s" d="M8 8h64M8 142h64"/><path class="h" d="M16 8h48c0 36-14 44-24 66 10 22 24 30 24 68H16c0-38 14-46 24-68C30 52 16 44 16 8z"/><path class="f" d="M24 20h32c-2 18-10 26-16 38-6-12-14-20-16-38z"/><path class="k a-sand" d="M40 72V122"/><path class="k" d="M26 136q14-12 28 0z" fill="none"/><path class="f" d="M12 8v134M68 8v134" stroke-dasharray="2 5"/>'}
function stepsDown(){var s='',i,h=[112,88,66,46,30,18];for(i=0;i<6;i++)s+='<rect class="'+(i==0?'hk':'h')+'" x="'+(6+i*20)+'" y="'+(130-h[i])+'" width="16" height="'+h[i]+'"/>';
 return s+'<path class="f" d="M0 130H130"/><path class="k" d="M10 14L120 52M112 44l9 8-12 2"/><text class="t" x="6" y="146">YR1</text><text class="t" x="106" y="146">YR6</text>'}
/* ===== INSIDE IME: the disciplines behind one system ===== */
function rolesHub(){
 var P=[[-90,'gear'],[-18,'elec'],[54,'plc'],[126,'code'],[198,'tool']],s='';
 /* Fixed reference rings frame the disciplines; animation is confined to the signal paths and node details. */
 s+='<circle class="f rh-orbit rh-orbit-a" cx="200" cy="95" r="88" stroke-dasharray="2 7"/>';
 s+='<circle class="k rh-orbit rh-orbit-b" cx="200" cy="95" r="72" stroke-dasharray="18 10 3 10"/>';
 s+='<circle class="f" cx="200" cy="95" r="58" stroke-dasharray="1 5" opacity=".7"/>';
 var glyph={
  gear:'<g class="rh-gear"><path class="s" d="'+gear(0,0,6,8,2.5)+'"/><circle class="f" r="2"/></g>',
  elec:'<path class="s rh-electric" d="M-9 0h4l2-5 4 10 2-5h6"/>',
  plc:'<rect class="s" x="-9" y="-7" width="18" height="14" rx="1.5"/><path class="f" d="M-5 -2h10M-5 2h5"/><circle class="kf rh-led" cx="5" cy="-3" r="1.5"/>',
  code:'<path class="s rh-code" d="M-3-5l-6 5 6 5M3-5l6 5-6 5"/>',
  tool:'<path class="s" d="M-9 -7h18v5H5v4h4v5H-9v-5h4v-4h-4z"/><path class="k" d="M-5 7v4m10-4v4"/>'
 };
 for(var i=0;i<P.length;i++){
  var a=P[i][0]*Math.PI/180,x=R(200+78*Math.cos(a)),y=R(95+78*Math.sin(a));
  s+='<path class="f rh-spoke" style="--delay:'+(-i*.42)+'s" d="M200 95L'+x+' '+y+'"/>';
  s+='<circle class="rh-packet" r="2.5" style="--delay:'+(-i*.8)+'s"><animateMotion dur="'+(3.8+i*.35)+'s" repeatCount="indefinite" path="M200 95L'+x+' '+y+'"/></circle>';
  s+='<g class="rh-node rh-node-'+i+'" transform="translate('+x+' '+y+')"><circle class="h" r="19"/><circle class="f rh-node-ring" r="14"/>'+glyph[P[i][1]]+'</g>';
 }
 s+='<circle class="h rh-hub-shell" cx="200" cy="95" r="23"/><circle class="k rh-core" cx="200" cy="95" r="10"/><circle class="kf rh-core-dot" cx="200" cy="95" r="3"/>';
 return s;
}
/* v447: replace generic patent silhouettes with detailed engineering-sheet artwork. */
function patentFig1(){
 var ticks='',i;for(i=0;i<18;i++){var x=28+i*14;ticks+='<path class="f" d="M'+x+' 266v'+(i%3===0?8:4)+'"/>'}
 return '<path class="f" d="M18 18H282V282H18Z M28 28H272V272H28Z" stroke-dasharray="2 5"/>'+
 '<path class="f" d="M150 38V258M42 160H260" stroke-dasharray="5 5"/>'+
 '<text class="t" x="28" y="20">CUSTOM EOAT / TOOLING ASSEMBLY</text><text class="tk" x="226" y="36">ASSY. 04</text>'+
 /* Mounting interface and actuator stack */
 '<path class="s" d="M92 54h116v14H92z M108 68v12h84V68 M119 80h62v16h-62z"/><path class="f" d="M101 61h10m78 0h10M114 74h10m52 0h10"/>'+
 '<rect class="h" x="126" y="96" width="48" height="58" rx="3"/><path class="s" d="M134 104h32v42h-32z"/><path class="s eoat-rod" d="M150 96V82M150 154v18"/><path class="f" d="M140 112h20m-20 8h20m-20 8h20m-20 8h20"/><text class="t" x="184" y="119">PNEUMATIC</text><text class="t" x="184" y="129">ACTUATOR</text>'+
 /* Tool plate and adjustable gripper fingers */
 '<path class="s" d="M76 172h148v12H76z M88 184v14h16v-14m88 0v14h16v-14"/><path class="h eoat-fingers" d="M96 198v24h-9v10h24v-10h-7v-24 M190 198v24h-7v10h24v-10h-9v-24"/>'+
 '<path class="k" d="M104 172v-18h-8v-8h18v8h-6v18 M196 172v-18h-8v-8h18v8h-6v18"/>'+
 /* Vacuum cups and workpiece */
 '<path class="f eoat-vacuum-flow" d="M118 184v24m32-24v24m32-24v24"/><path class="s eoat-vacuum-cup" d="M111 208h14l-2 8h-10z M143 208h14l-2 8h-10z M175 208h14l-2 8h-10z"/><path class="h" d="M82 238h136v12H82z"/><path class="f" d="M88 244h124"/><path class="eoat-scan" d="M82 244h136" stroke="#c77b58" fill="none"/>'+
 '<circle class="kf" cx="118" cy="212" r="2"/><circle class="kf" cx="150" cy="212" r="2"/><circle class="kf" cx="182" cy="212" r="2"/>'+
 /* Sensor, air and vacuum routing */
 '<path class="k eoat-air-flow" d="M174 108h34v-18h26v-20h-18 M174 138h44v20h22"/><path class="f" d="M234 66l6 4-6 4 M234 154l6 4-6 4"/><rect class="hk" x="222" y="146" width="18" height="16" rx="1"/><circle class="eoat-status-led" cx="235" cy="151" r="2"/><text class="t" x="244" y="155">S1</text>'+
 '<path class="f" d="M118 208V188H58V116H96V96 M150 208V194H52V126 M182 208V200H246V184" stroke-dasharray="3 3"/><text class="t" x="30" y="108">VACUUM</text><text class="t" x="30" y="118">MANIFOLD</text><text class="t" x="224" y="178">SENSOR</text><text class="t" x="224" y="188">BRACKET</text>'+
 /* Drawing callouts and dimensions */
 '<path class="f" d="M76 54L52 42H34M208 61l24-12h20M224 178l28 12h12M82 244H52v18"/><text class="t" x="30" y="38">ISO 9409</text><text class="t" x="230" y="43">MOUNT</text><text class="t" x="232" y="204">ADJUSTABLE</text><text class="t" x="232" y="214">FINGER</text><text class="tk" x="30" y="278">FIG. 01 / END-OF-ARM TOOLING</text>'+
 '<path class="k" d="M76 258H224M76 254v8M224 254v8"/><text class="t2" x="150" y="252" text-anchor="middle">TOOL PLATE WIDTH</text>'+ticks;
}
function patentFig2(){
 var wires='',i;for(i=0;i<10;i++){var y=42+i*15;wires+='<path class="f" d="M20 '+y+'H62m0-3v6m-4-3h8"/><text class="t" x="22" y="'+(y-3)+'">'+('0'+(i+1)).slice(-2)+'</text>'}
 return '<path class="f" d="M12 12H248V208H12Z M20 20H240V200H20Z" stroke-dasharray="2 4"/><text class="t" x="22" y="10">CONTROL ARCHITECTURE / SHEET 04</text>'+ 
 '<rect class="h" x="72" y="30" width="70" height="42" rx="2"/><text class="tk" x="107" y="45" text-anchor="middle">PLC CPU</text><path class="f" d="M82 52h50M82 58h28"/><circle class="kf" cx="132" cy="58" r="2"/>'+ 
 '<rect class="h" x="166" y="30" width="62" height="42" rx="2"/><text class="tk" x="197" y="45" text-anchor="middle">SAFETY</text><text class="t" x="197" y="57" text-anchor="middle">DUAL CH.</text>'+ 
 '<rect class="h" x="72" y="94" width="70" height="40" rx="2"/><text class="tk" x="107" y="109" text-anchor="middle">SERVO</text><text class="t" x="107" y="122" text-anchor="middle">DRIVE A1</text>'+ 
 '<rect class="h" x="166" y="94" width="62" height="40" rx="2"/><text class="tk" x="197" y="109" text-anchor="middle">REMOTE I/O</text><text class="t" x="197" y="122" text-anchor="middle">16 DI / 16 DO</text>'+ 
 '<rect class="hk" x="72" y="156" width="70" height="30" rx="2"/><text class="tk" x="107" y="174" text-anchor="middle">MOTOR M1</text><rect class="h" x="166" y="156" width="62" height="30" rx="2"/><text class="tk" x="197" y="174" text-anchor="middle">E-STOP</text>'+ 
 '<path class="k" d="M142 51H166M107 72V94M197 72V94M142 114H166M107 134V156M197 134V156"/><path class="f" d="M142 62H154V82H197M154 82V94M142 174H154V190H197V186" stroke-dasharray="3 3"/>'+ 
 '<path class="s" d="M62 48H72M62 63H72M62 78H72M62 93H72M62 108H72M62 123H72M62 138H72M62 153H72M62 168H72M62 183H72"/>'+wires+ 
 '<path class="f" d="M22 194H238M22 190v8M238 190v8"/><text class="t" x="130" y="204" text-anchor="middle">24 VDC CONTROL BUS / SHIELDED I/O</text>'+ 
 '<path class="k" d="M30 216h28m-5-5 5 5-5 5M76 216h28m-5-5 5 5-5 5M122 216h28m-5-5 5 5-5 5"/><text class="tk" x="176" y="219">FIELD SIGNALS</text>'+ 
 '<text class="t" x="12" y="236">ELECTRICAL / SAFETY INTERLOCKS / NETWORK TOPOLOGY</text>';
}


/* v525: drawing helpers the section-art script calls but that were missing. Their absence threw "imeGear is not defined" and stopped the contact, holiday and footer artwork from being built. */
function imeGear(size,teeth){var c=size/2,r=size*.34,th=size*.07,sp='',i,a;for(i=0;i<6;i++){a=i*Math.PI/3;sp+='M'+R(c+Math.cos(a)*size*.13)+' '+R(c+Math.sin(a)*size*.13)+'L'+R(c+Math.cos(a)*r*.8)+' '+R(c+Math.sin(a)*r*.8)}
 return '<g class="a-spin" style="--t:'+(teeth*4)+'s"><path class="h" d="'+gear(c,c,r,teeth,th)+'"/><circle class="f" cx="'+c+'" cy="'+c+'" r="'+R(r*.78)+'"/><path class="f" d="'+sp+'"/><circle class="s" cx="'+c+'" cy="'+c+'" r="'+R(size*.12)+'"/><circle class="kf" cx="'+c+'" cy="'+c+'" r="'+R(size*.035)+'"/></g>'}
function bottleneck(){var s='',i;
 s+='<path class="s" d="M0 12H390C470 12 500 30 570 30H630C700 30 730 12 810 12H1200"/><path class="s" d="M0 68H390C470 68 500 50 570 50H630C700 50 730 68 810 68H1200"/><path class="f a-flow" d="M0 40H1200"/>';
 for(i=0;i<10;i++)s+='<rect class="f" x="'+(30+i*32)+'" y="31" width="22" height="18" rx="2"/>';
 for(i=0;i<6;i++)s+='<rect class="f" x="'+(850+i*60)+'" y="31" width="22" height="18" rx="2"/>';
 s+='<rect class="hk" x="578" y="35" width="44" height="10" rx="2"/><path class="k" d="M600 22V30M594 26l6 6 6-6"/><text class="tk" x="600" y="12" text-anchor="middle">CONSTRAINT</text>';
 return s}
function garland(){var s='',i,j,x0,x1,mx,t,px,py,n=8,w=1328/n;
 for(i=0;i<n;i++){x0=i*w;x1=x0+w;mx=x0+w/2;s+='<path class="s" d="M'+R(x0)+' 4Q'+R(mx)+' 46 '+R(x1)+' 4"/>';
  for(j=1;j<5;j++){t=j/5;px=(1-t)*(1-t)*x0+2*(1-t)*t*mx+t*t*x1;py=(1-t)*(1-t)*4+2*(1-t)*t*46+t*t*4;s+='<circle class="'+(j%2?'kf':'h')+(j==2?' a-twinkle':(j==4?' a-twinkle d2':''))+'" cx="'+R(px)+'" cy="'+R(py+4)+'" r="'+(j%2?3.2:3)+'"/>'}}
 return s}
function snowGear(){var s='',i,a,x,y;for(i=0;i<3;i++){a=i*Math.PI/3;x=Math.cos(a)*16;y=Math.sin(a)*16;s+='<path class="k" d="M'+R(40-x)+' '+R(40-y)+'L'+R(40+x)+' '+R(40+y)+'"/>'}
 return '<g class="a-spin" style="--t:60s"><path class="h" d="'+gear(40,40,27,12,5)+'"/><circle class="f" cx="40" cy="40" r="21"/>'+s+'<circle class="kf" cx="40" cy="40" r="2.4"/></g>'}
function ornament(){return '<path class="f" d="M40 0V14"/><rect class="hk" x="33" y="14" width="14" height="9" rx="1.5"/><circle class="h" cx="40" cy="56" r="29"/><path class="k" d="M13 48Q40 62 67 48M12 60Q40 76 68 60"/><path class="f" d="M24 38Q31 31 42 31"/>'}
function candyCane(){var P='M22 96V34A16 16 0 0 1 54 34V46',s='',y;for(y=88;y>38;y-=12)s+='M17 '+y+'l10 -7';
 return '<path class="s" d="'+P+'" stroke-width="11"/><path class="bgl" d="'+P+'" stroke-width="8.6"/><path class="k" d="'+s+'"/>'}
function starCross(){return '<path class="h" d="'+star(40,40,32,13,8)+'"/><path class="f" d="M40 2V78M2 40H78"/><circle class="k" cx="40" cy="40" r="6"/><circle class="kf a-twinkle" cx="40" cy="40" r="2"/>'}
function titleBlock(){return '<path class="f" d="M1 1H359V73H1Z"/><path class="f" d="M210 1V73M1 37H359M285 37V73"/><text class="t2" x="12" y="24">IME AUTOMATION</text><text class="t" x="12" y="56">SYSTEM LAYOUT / REV A</text><text class="tk" x="220" y="14">SHEET</text><text class="t" x="220" y="29">01 OF 01</text><text class="tk" x="220" y="50">SCALE</text><text class="t" x="220" y="65">1:1</text><text class="tk" x="295" y="50">APPR.</text><text class="t" x="295" y="65">IME-ENG</text>'}


 var OLD='.ime-v331-doodads,.ime-engineering-doodads,.ime-subtle-doodads,.ime-v336-story-blueprint';
 ['#services','#watch','#products','#why','#fanuc','#project-journey','#safety','#roi','#story'].forEach(function(s){var h=$(s);if(!h)return;[].slice.call(h.children).forEach(function(c){if(c.matches&&c.matches(OLD))c.parentNode.removeChild(c)})});
 function layer(sel,theme){var h=$(sel);if(!h)return null;h.classList.add('v411-host');var l=h.querySelector(':scope>.v411-layer');if(l)l.parentNode.removeChild(l);l=document.createElement('div');l.className='v411-layer '+theme;l.setAttribute('aria-hidden','true');h.insertBefore(l,h.firstChild);return l}
 function add(parent,html){if(!parent)return null;var t=document.createElement('div');t.innerHTML=html;var n=t.firstChild;parent.appendChild(n);return n}
 var D='vt-d',L='vt-l',W='vt-w';

 /* SERVICES: doodads removed in v439 so WHAT WE BUILD copy stays clear */
 /* WATCH */
 l=layer('#watch',D);
 add(l,SV('0 0 64 1000',filmStrip(),'v411-film nm','left:12px;top:90px;width:44px;height:calc(100% - 180px);--o:.34',' preserveAspectRatio="none"'));
 add(l,SV('0 0 64 1000',filmStrip(),'v411-film nm','right:12px;top:90px;width:44px;height:calc(100% - 180px);--o:.34',' preserveAspectRatio="none"'));
 add(l,SV('0 0 440 72',ruler(),'nm','right:102px;top:64px;width:400px;--o:.42'));
 /* WORK: doodads removed in v427 for copy legibility */
 /* PROOF */
 l=layer('#proof',L);
 add(l,SV('0 0 420 230',network(),'nm','right:70px;top:10px;width:380px;--o:.42'));
 /* PRODUCTS: background cart-docking illustration removed in v460; product cards and Skippy details remain. */
 /* WHY: doodads removed in v440 so The IME difference stays clear */
 /* FANUC: doodads removed in v446 so the card area stays clean */
 /* START: doodad removed in v444 */
 /* JOURNEY */
 l=layer('#project-journey',D);
 add(l,SV('0 0 1328 260',rampCurve(),'nm','left:0;bottom:0;width:100%;height:auto;--o:.34'));
 /* SAFETY: doodads removed in v445 so SAFETY BY DESIGN copy stays clear */
 /* ROI */
 l=layer('#roi > .wrap > .section-head-major',W);
 add(l,SV('0 0 470 260',paybackChart(),'nm','right:152px;top:270px;width:300px;--o:.42'));
 l=layer('#roi',W);
 add(l,SV('0 0 150 130',coins(),'v411-gut','left:12px;top:980px;width:84px;--o:.34'));
 add(l,SV('0 0 108 150',calc(),'v411-gut','left:16px;top:1540px;width:70px;--o:.34'));
 add(l,SV('0 0 80 150',hourglass(),'v411-gut','right:16px;top:830px;width:58px;--o:.34'));
 add(l,SV('0 0 130 150',stepsDown(),'v411-gut','right:12px;top:1680px;width:80px;--o:.34'));
 /* INSIDE IME heading */
 l=layer('.inside-ime-heading',L);
 add(l,SV('0 0 400 190',rolesHub(),'nm','right:40px;top:6px;width:360px;--o:.38'));
 /* STORY */
 l=layer('#story',D);
 add(l,SV('0 0 300 300',patentFig1(),'nm','right:300px;top:34px;width:360px;--o:.25'));
 add(l,SV('0 0 260 240',patentFig2(),'nm','right:24px;bottom:42px;width:310px;--o:.23'));
 add(l,SV('0 0 100 100',imeGear(100,12),'nm','right:646px;top:178px;width:78px;--o:.22'));
 add(l,SV('0 0 76 76','<g class="gear-counter">'+imeGear(76,10)+'</g>','nm','right:594px;top:226px;width:58px;--o:.19'));
 /* CONTACT */
 
 /* HOLIDAY */
 l=layer('#holiday-cards',L);
 add(l,SV('0 0 1328 60',garland(),'nm','left:0;top:0;width:100%;height:auto;--o:.42'));
 add(l,SV('0 0 80 80',snowGear(),'nm','left:55%;top:150px;width:68px;--o:.4'));
 add(l,SV('0 0 80 90',ornament(),'nm','left:66%;top:40px;width:54px;--o:.42'));
 add(l,SV('0 0 64 100',candyCane(),'nm','left:47%;bottom:18px;width:44px;--o:.42'));
 add(l,SV('0 0 80 80',starCross(),'nm','left:62%;bottom:20px;width:56px;--o:.42'));
 /* FOOTER */
 var ft=$('footer');
 if(ft){ft.classList.add('v411-host');l=layer('footer',D);add(l,SV('0 0 360 74',titleBlock(),'nm','right:max(40px,calc(50% - 620px));bottom:30px;width:300px;--o:.34'))}

 /* animate only what is on screen */
 var hosts=all('.v411-host');
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('v411-on',e.isIntersecting)})},{rootMargin:'160px'});hosts.forEach(function(h){io.observe(h)})}
 else hosts.forEach(function(h){h.classList.add('v411-on')});
})();
