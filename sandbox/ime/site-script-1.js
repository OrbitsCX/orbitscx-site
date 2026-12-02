(function(){const $=i=>document.getElementById(i),D=Math.PI/180,NS='http://www.w3.org/2000/svg',BLUE='#476a96';
/* Mobile-safe: clone footer logo SVG into the YouTube tile (use href is unreliable on iOS/Android). */
(function(){
  var src=$('lga-svg'), dest=$('ytLogoSvg');
  if(src&&dest&&!dest.childElementCount){
    for(var c=src.firstChild;c;c=c.nextSibling){ dest.appendChild(c.cloneNode(true)); }
  }
})();
let logoRoots=[document.getElementById('lga-svg'),document.getElementById('ytLogoSvg')].filter(Boolean);
function eachLogo(id,fn){
  for(var r=0;r<logoRoots.length;r++){
    var el=logoRoots[r].querySelector('#'+id);
    if(el) try{fn(el)}catch(e){}
  }
}
function setLogo(id,attr,val){ eachLogo(id,function(el){el.setAttribute(attr,val)}) }

// ---- robot geometry (logo coordinates) ----
const P1=[1229,524],P2=[1327,349],P3=[1227,223],P4=[1104,272];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const L1=dist(P1,P2),L2=dist(P2,P3),L3=dist(P3,P4),b1=ang(P1,P2),b2=ang(P2,P3),psi0=ang(P3,P4)/D;
const BR0=[1036.59,285.31];            // bar end that sits in the gripper
const PHI=-85.16;                      // tool rotation that makes the bar hang vertically
const BAR_X=1488,BAR_Y=430;            // where the standing bar waits on the right
// gripper pivot for a given bar-end position and tool rotation
const toolPos=(bx,by,phi)=>{const a=phi*D,vx=BR0[0]-P4[0],vy=BR0[1]-P4[1];return[bx-(vx*Math.cos(a)-vy*Math.sin(a)),by-(vx*Math.sin(a)+vy*Math.cos(a))]};
const PICK=toolPos(BAR_X,BAR_Y,PHI),APP=[PICK[0],PICK[1]-62];
// inverse kinematics: wrist pivot (x,y), forearm direction psi, tool rotation TD -> joint angles (deg, relative)
function ik(x,y,psi,TD){const p=psi*D,wx=x-L3*Math.cos(p),wy=y-L3*Math.sin(p),dx=wx-P1[0],dy=wy-P1[1],d=Math.min(Math.hypot(dx,dy),L1+L2-1),ux=dx/d,uy=dy/d;
 const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a)),ex=P1[0]+ux*a-uy*h,ey=P1[1]+uy*a+ux*h;
 const A1=(Math.atan2(ey-P1[1],ex-P1[0])-b1)/D,T2=(Math.atan2(wy-ey,wx-ex)-b2)/D,T3=psi-psi0;
 return[A1,T2-A1,T3-T2,TD-T3]}
// ---- keyframes: t, x, y, forearm angle, tool rotation, jaw(0 closed..1 open), stop ----
const H=[P4[0],P4[1],psi0,0];
const w3=(x,y,psi,TD)=>[x+L3*Math.cos(psi*D),y+L3*Math.sin(psi*D),psi,TD]; // pose given elbow-2 (J3) position
const KF=[
 [0.0,...H,0,1],[1.2,...H,0,1],
 [2.1,...w3(1255,300,230,-25),0,0],
 [2.9,...w3(1330,285,300,-60),0,0],
 [3.8,APP[0],APP[1],400,PHI,1,0],
 [4.5,PICK[0],PICK[1],400,PHI,1,1],[5.4,PICK[0],PICK[1],400,PHI,0,1],
 [6.2,APP[0],APP[1]-10,400,PHI,0,0],
 [7.0,...w3(1330,285,300,-60),0,0],
 [7.8,...w3(1255,300,230,-25),0,0],
 [8.5,1128,262,psi0+4,-4,0,0],
 [9.1,...H,0,1],[11.0,...H,0,1]];
const JW=[[2.0,3.5,0,1],[4.6,5.3,1,0],[9.25,9.8,0,.9],[9.9,10.4,.9,0]]; // jaw open/close segments
const T=11.0;
// unwrap joint angles so interpolation never takes the long way round
const Q=[];KF.forEach((k,i)=>{let q=ik(k[1],k[2],k[3],k[4]);if(i)q=q.map((v,j)=>{if(j>1)return v;const p=Q[i-1][j];while(v-p>180)v-=360;while(v-p<-180)v+=360;return v});Q.push(q)});
// ---- smooth curves: quintic Hermite segments, velocity continuous through waypoints, zero at "stop" knots ----
function tangents(ts,vs,stop){const n=ts.length,m=new Array(n).fill(0);
 for(let i=1;i<n-1;i++){if(stop[i])continue;const s0=(vs[i]-vs[i-1])/(ts[i]-ts[i-1]),s1=(vs[i+1]-vs[i])/(ts[i+1]-ts[i]);
  m[i]=s0*s1<=0?0:2*s0*s1/(s0+s1)} // harmonic mean: no overshoot
 return m}
function curve(ts,vs,stop){const m=tangents(ts,vs,stop),n=ts.length,ac=new Array(n).fill(0);
 for(let i=1;i<n-1;i++)if(!stop[i])ac[i]=(m[i+1]-m[i-1])/(ts[i+1]-ts[i-1]);
 return t=>{let i=0;while(i<n-2&&t>=ts[i+1])i++;const h=ts[i+1]-ts[i];if(h<=0)return vs[i+1];const s=Math.min(1,Math.max(0,(t-ts[i])/h)),s2=s*s,s3=s2*s,s4=s3*s,s5=s4*s;
  return(1-10*s3+15*s4-6*s5)*vs[i]+(10*s3-15*s4+6*s5)*vs[i+1]+(s-6*s3+8*s4-3*s5)*h*m[i]+(-4*s3+7*s4-3*s5)*h*m[i+1]
   +(.5*s2-1.5*s3+1.5*s4-.5*s5)*h*h*ac[i]+(.5*s3-s4+.5*s5)*h*h*ac[i+1]}}
const kt=KF.map(k=>k[0]),ks=KF.map(k=>k[6]);
const jc=[0,1,2,3].map(j=>curve(kt,Q.map(q=>q[j]),ks));
const jawc=t=>{let v=0;for(const[t0,t1,v0,v1] of JW){if(t>=t1)v=v1;else if(t>=t0){const s=(t-t0)/(t1-t0);v=v0+(v1-v0)*s*s*s*(10-15*s+6*s*s)}}return v};
const ez=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,eo=u=>1-Math.pow(1-u,3),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
// ---- 2x3 matrices ----
const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
const rotM=(deg,c)=>{const a=deg*D,co=Math.cos(a),si=Math.sin(a);return[co,si,-si,co,c[0]-co*c[0]+si*c[1],c[1]-si*c[0]-co*c[1]]};
const trM=(x,y)=>[1,0,0,1,x,y];
const R=(a,c)=>`rotate(${a} ${c[0]} ${c[1]})`,mat=m=>`matrix(${m.map(v=>v.toFixed(4)).join(' ')})`;
function clearFx(){logoRoots.forEach(function(r){var f=r.querySelector('#lga-fx');if(f)f.innerHTML=''})}
function mkAll(n,at){logoRoots.forEach(function(r){var f=r.querySelector('#lga-fx');if(!f)return;var e=document.createElementNS(NS,n);for(const k in at)e.setAttribute(k,at[k]);f.appendChild(e)})}
// bar timeline
const BIN=[0.3,2.0],GRAB=5.4,PLACE=9.1;
const SET=[.7,-.55,.5,-.4],settle=(t,t0)=>t<t0?0:Math.exp(-(t-t0)*5.5)*Math.sin((t-t0)*17);
function render(t,cyc){if(cyc===undefined)cyc=1;
 logoRoots.forEach(function(root){var _bp=root.querySelector('#lga-belt'),_bd=root.querySelector('#lga-belt-dots');if(_bp&&_bd){var _len=_bp.getTotalLength?_bp.getTotalLength():0;if(_len){var _dots=_bd.querySelectorAll('circle'),_n=_dots.length,_spd=95;for(var _i=0;_i<_n;_i++){var _u=((_spd*t)+(_i*_len/_n))%_len;var _pt=_bp.getPointAtLength(_u);_dots[_i].setAttribute('cx',_pt.x.toFixed(2));_dots[_i].setAttribute('cy',_pt.y.toFixed(2));}}}});
 const ra=(360*3/T)*t;setLogo('lga-rl','transform',`rotate(${ra} 142.5 642.5)`);setLogo('lga-rr','transform',`rotate(${ra} 1072 642.5)`);
 const a=jc.map((f,j)=>f(t)+SET[j]*(settle(t,4.5)+1.2*settle(t,9.1))),jw=cl(jawc(t),0,1);
 setLogo('lga-a1','transform',R(a[0],P1));setLogo('lga-a2','transform',R(a[1],P2));setLogo('lga-a3','transform',R(a[2],P3));setLogo('lga-a4','transform',R(a[3],P4));
 const op=14;setLogo('lga-jt','transform',R(op*jw,[1046,240]));setLogo('lga-jb','transform',R(-op*jw,[1056,330]));
 // bar world matrix
 let M,vis=1;
 const chain=mul(mul(mul(rotM(a[0],P1),rotM(a[1],P2)),rotM(a[2],P3)),rotM(a[3],P4));
 const free=mul(mul(trM(BAR_X,BAR_Y),rotM(PHI,[0,0])),trM(-BR0[0],-BR0[1]));
 if(t<BIN[0])vis=0;
 if(t<GRAB){const u=eo(cl((t-BIN[0])/(BIN[1]-BIN[0]),0,1));const tau=Math.max(0,t-BIN[1]);M=mul(trM((1-u)*300-8*Math.exp(-tau*7)*Math.sin(tau*13),0),free)}
 else if(t<PLACE)M=chain;else M=[1,0,0,1,0,0];
 const k=ez(cl((t-5.0)/1.0,0,1)),LT=[219,228,238],BC=[71,106,150];
 setLogo('lga-bar','fill',BLUE);
 setLogo('lga-old','fill',`rgb(${BC.map((c,i)=>Math.round(c+(LT[i]-c)*k)).join()})`);
 setLogo('lga-old','opacity',cyc>0&&t<PLACE?1:0);
 setLogo('lga-barm','transform',mat(M));setLogo('lga-barg','opacity',vis);
 // effects
 clearFx();
 if(t>=PLACE&&t<PLACE+1.0){const e=t-PLACE;for(let k=0;k<2;k++){const q=cl(e*1.5-k*.25,0,1),g=q*40;
  mkAll('polygon',{points:`${785.4-g},${275.2-g} ${1034+g},${254.2-g} ${1039.2+g},${316.4+g} ${790.6-g},${337.5+g}`,fill:'none',stroke:BLUE,'stroke-width':4*(1-q),opacity:(1-q)*.8,'stroke-linejoin':'round'})}}
 if(t>=GRAB-.5&&t<GRAB+.1){const q=(t-(GRAB-.5))/.6;mkAll('circle',{cx:BAR_X,cy:BAR_Y+8,r:14+q*40,fill:'none',stroke:BLUE,'stroke-width':3*(1-q),opacity:1-q})}
}
var host=document.getElementById('lga-host');
render(0,1);
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;

/* v602: floating-toolbar logo = the animated footer logo, an easter egg. First move after TB_INITIAL_DELAY, then a random wait
   between TB_REPEAT_MIN and TB_REPEAT_MAX, for TB_MAX_PLAYS plays per visit. Reduced-motion visitors (and any failure) keep the static toolbar image. */
(function(){
  var TB_INITIAL_DELAY=10000; /* wait before the first toolbar animation, in ms */
  var TB_REPEAT_MIN=30000,TB_REPEAT_MAX=90000; /* random wait between later animations, in ms */
  var TB_MAX_PLAYS=4; /* plays per visit */
  try{
    var link=document.querySelector('header .bar a[href="#top"]')||document.querySelector('header .bar a'),
        img=link&&link.querySelector('img'),srcSvg=$('lga-svg');
    if(!link||!img||!srcSvg)return;
    var tb=srcSvg.cloneNode(true),defs=tb.querySelector('defs'),map={};
    /* give the clone's reusable defs their own ids so it never shares clip paths / symbols with the footer copy */
    if(defs)defs.querySelectorAll('[id]').forEach(function(e){map[e.id]='tb-'+e.id;e.id=map[e.id]});
    tb.querySelectorAll('*').forEach(function(e){
      ['clip-path','href','xlink:href','mask','fill','filter'].forEach(function(a){
        var v=e.getAttribute(a);if(!v)return;
        v=v.replace(/url\(#([^)]+)\)/g,function(m,i){return map[i]?'url(#'+map[i]+')':m});
        if(v.charAt(0)==='#'&&map[v.slice(1)])v='#'+map[v.slice(1)];
        e.setAttribute(a,v);
      });
    });
    tb.id='tbLogoSvg';tb.setAttribute('class','tb-logo');tb.setAttribute('aria-hidden','true');tb.setAttribute('focusable','false');
    tb.removeAttribute('aria-label');tb.removeAttribute('role');
    /* Hide the static logo synchronously, before the animated clone can be painted.
       Inline important styling works immediately and does not depend on the late toolbar stylesheet. */
    img.style.setProperty('display','none','important');
    img.classList.add('tb-static-hidden'); /* stays in the DOM: the ROI report still reads its src */
    link.insertBefore(tb,img);
    document.documentElement.classList.add('tb-logo-live');

    function tbRender(t){var s=logoRoots;logoRoots=[tb];try{render(t,1)}finally{logoRoots=s}}
    var tbT=0,tbLast=null,tbRun=false,tbTimer=0,tbPlays=0,tbHover=false;
    function tbWait(delay){clearTimeout(tbTimer);tbTimer=setTimeout(function(){if(tbRun){tbNext();return}tbHover=false;tbT=0;tbLast=null;tbRun=true;requestAnimationFrame(tbFrame)},delay)}
    /* hover (or tap) replays the move on demand; it does not use up the timed plays */
    function tbPlayNow(){if(tbRun)return;tbHover=true;tbT=0;tbLast=null;tbRun=true;requestAnimationFrame(tbFrame)}
    function tbNext(){if(tbPlays>=TB_MAX_PLAYS)return;tbWait(tbPlays?TB_REPEAT_MIN+Math.random()*(TB_REPEAT_MAX-TB_REPEAT_MIN):TB_INITIAL_DELAY)}
    function tbFrame(ms){
      if(!tbRun)return;
      if(tbLast!==null)tbT+=Math.min((ms-tbLast)/1000,.1);
      tbLast=ms;
      if(tbT>=T){tbRun=false;tbT=0;tbLast=null;tbRender(0);if(tbHover)tbHover=false;else{tbPlays++;tbNext()}return}
      tbRender(tbT);requestAnimationFrame(tbFrame);
    }
    function tbStop(){clearTimeout(tbTimer);tbRun=false;tbHover=false;tbT=0;tbLast=null;tbRender(0)}
    tbRender(0);tbNext();
    link.addEventListener('mouseenter',tbPlayNow);link.addEventListener('click',tbPlayNow);
    document.addEventListener('visibilitychange',function(){if(document.hidden)tbStop();else tbNext()});
  }catch(e){}
})();
var el=0,last=null,run=false,seen=false,timer=0;
function frame(ms){if(!run)return;if(last!==null)el+=Math.min((ms-last)/1000,.1);last=ms;render(el%T,1+Math.floor(el/T));requestAnimationFrame(frame)}
function stop(){clearTimeout(timer);run=false;el=0;last=null;render(0,1)}
function start(){stop();timer=setTimeout(function(){run=true;requestAnimationFrame(frame)},700)}
var vH=false,vT=false,io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===host)vH=e.isIntersecting;else vT=e.isIntersecting});var n=vH||vT;if(n&&!seen){seen=true;start()}else if(!n&&seen){seen=false;stop()}},{threshold:0.15,rootMargin:'40px 0px'});
if(host)io.observe(host);
var tl=document.getElementById('ytLogoSvg');if(tl)io.observe(tl);
var yt=document.getElementById('ytChannel');if(yt)io.observe(yt);
document.addEventListener('visibilitychange',function(){document.hidden?stop():seen&&start()});
})();
