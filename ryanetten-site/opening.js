// The opening: the printed name, then a tree grows over it and a chisel carves "ettch" on top of "etten".
// Works without WebGL (flat black) and stands still under reduced motion.
{
const el=document.getElementById('wood');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,D=window.CARVED;
for(const s of [...D.ett,...D.ch]){s.p=new Path2D(s.d);s.l=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);s.r=Math.atan2(s.b[1]-s.a[1],s.b[0]-s.a[0])}
const mk=()=>document.createElement('canvas'),view=el.appendChild(mk()),top=el.appendChild(mk()),t=top.getContext('2d');
const cut=mk(),g=cut.getContext('2d'),soft=mk(),q=soft.getContext('2d');
view.setAttribute('aria-hidden','true');top.setAttribute('aria-hidden','true');
let W,H,d,k,ox,oy,time=0,prev=0,running=false,visible=true,dirty=true,chips=[],tool=null,idle=0;
const light={x:.5,y:.45,z:.5,tx:.5,ty:.4};

const bark=makeBark(view,cut,soft);

// --- the story, in seconds ---
// The printed name holds, the tree grows over it, then "ettch" is carved over "etten".
const MOVE=1.1,GROW=1.6,INKED='#fff3df';
const plan=(list,t0,dur)=>{const L=list.reduce((s,x)=>s+x.l+26,0);let at=t0;return list.map(s=>{const w=(s.l+26)/L*dur,o={s,t0:at,t1:at+w*s.l/(s.l+26)};at+=w;return o})};
const A=plan(D.ett,2.75,1.8),B=plan(D.ch,4.75,1.35),ALL=[...A,...B],SWAP=B[0].t0,END=6.5;
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const X=v=>ox+v*k,Y=v=>oy+v*k;
const SPOT=[49,158,262,374,490],FADE=SPOT.map((_,n)=>{const l=ALL.filter(o=>o.s.n===n);return[l[0].t0,l[l.length-1].t1]});
let print=null; // sizes for the printed name
function fit(){
 const f=n=>`700 ${n}px "Schibsted Grotesk",system-ui,sans-serif`;t.setTransform(1,0,0,1,0,0);t.font=f(100);
 const fs=11400/t.measureText('x').actualBoundingBoxAscent,q=fs/100,wid=x=>t.measureText(x).width*q,rw=wid('ryan'),nw=wid('etten'),wide=W>760,h=wide?230:420,total=wide?rw+62+nw:Math.max(rw,nw);
 const nat=[...'etten'].map((c,i)=>wid('etten'.slice(0,i+1))-wid(c)/2);
 const free=H-el.nextElementSibling.offsetHeight-24,k0=Math.min(k,W*.86/total,free*.9/h);
 print={font:f(fs),nat,k0,x0:(W-total*k0)/2+(wide?(rw+62)*k0:0),y0:24+(free-h*k0)/2+(wide?0:196*k0),rx:wide?-(rw+62):0,ry:wide?196:2}}
function drawName(){
 if(time>=END||!print)return;const e=ease((time-MOVE)/1.25),s=print.k0+(k-print.k0)*e;
 t.save();t.translate(print.x0+(ox-print.x0)*e,print.y0+(oy-print.y0)*e);t.scale(s,s);t.font=print.font;t.fillStyle='#fff';
 const ra=1-ease((time-MOVE)/.8);if(ra>0){t.globalAlpha=ra;t.textAlign='left';t.fillText('ryan',print.rx,print.ry)}
 t.textAlign='center';const base=1-.62*ease((time-MOVE-.4)/1.1);
 [...'etten'].forEach((c,n)=>{const a=base*(1-ease((time-FADE[n][0])/(FADE[n][1]-FADE[n][0])*1.25));if(a>.004){t.globalAlpha=a;t.fillText(c,print.nat[n]+(SPOT[n]-print.nat[n])*e,196)}});
 t.restore()}
function carve(){
 for(const o of ALL){const f=clamp((time-o.t0)/(o.t1-o.t0));if(f<=0)continue;
  g.save();g.setTransform(d*k,0,0,d*k,d*ox,d*oy);
  if(f<1){g.translate(...o.s.a);g.rotate(o.s.r);g.beginPath();g.rect(-34,-50,34+f*(o.s.l+6),100);g.clip();g.rotate(-o.s.r);g.translate(-o.s.a[0],-o.s.a[1])}
  g.fillStyle=INKED;g.fill(o.s.p);g.restore()}}
function tip(){
 if(time<ALL[0].t0-.45)return null;
 for(let i=0;i<ALL.length;i++){const o=ALL[i];if(time>o.t1)continue;
  if(time>=o.t0){const f=(time-o.t0)/(o.t1-o.t0);return{x:X(o.s.a[0]+(o.s.b[0]-o.s.a[0])*f),y:Y(o.s.a[1]+(o.s.b[1]-o.s.a[1])*f),down:1,c:INKED,r:o.s.r}}
  const p=i?ALL[i-1].s.b:[o.s.a[0]+90,o.s.a[1]-130],s=i?ALL[i-1].t1:o.t0-.45,f=ease((time-s)/(o.t0-s));return{x:X(p[0]+(o.s.a[0]-p[0])*f),y:Y(p[1]+(o.s.a[1]-p[1])*f),down:0}}
 return null}
function chip(x,y,c,n,r=0){for(let i=0;i<n&&chips.length<150;i++){const a=r+Math.PI+(Math.random()-.5)*2.2,v=60+Math.random()*230;chips.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-110,a:Math.random()*6,s:(Math.random()-.5)*16,z:(3+Math.random()*8)*Math.max(.7,Math.min(1.2,W/1000)),c:Math.random()<.45?'#e3b77e':c,t:0})}}
function drawTool(p){ // a carving chisel: steel blade, brass collar, wood handle dipped in orange
 const s=Math.max(.6,Math.min(1.15,W/1080)),shade=(h,c)=>{const l=t.createLinearGradient(0,-h,0,h);c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));return l};
 const blade=()=>{t.moveTo(-6,15);t.lineTo(8,-19);t.lineTo(84,-15);t.quadraticCurveTo(104,-13,112,-5);t.lineTo(136,-5);t.lineTo(136,5);t.lineTo(112,5);t.quadraticCurveTo(104,13,84,15);t.closePath()};
 const grip=()=>{t.moveTo(150,-12);t.bezierCurveTo(172,-14,184,-22,214,-21);t.bezierCurveTo(238,-20,262,-19,270,-14);t.quadraticCurveTo(278,0,270,14);t.bezierCurveTo(262,19,238,20,214,21);t.bezierCurveTo(184,22,172,14,150,12);t.closePath()};
 t.save();t.translate(p.x,p.y-(p.down?0:10));t.scale(s,s);t.rotate(-.68+Math.sin(time*30)*(p.down?.025:0));t.translate(p.down?Math.sin(time*46)*1.6:0,0);
 t.save();t.translate(-8,30);t.globalAlpha=.42;t.fillStyle='#000';t.beginPath();blade();t.rect(134,-12,18,24);grip();t.fill();t.restore();
 t.fillStyle=shade(18,['#ffffff','#cfd6dd','#8b949e','#4c545e']);t.beginPath();blade();t.fill();
 t.fillStyle='#f7fbff';t.beginPath();t.moveTo(-6,15);t.lineTo(8,-19);t.lineTo(24,-18);t.lineTo(12,15);t.closePath();t.fill();
 t.fillStyle=shade(12,['#fff0c0','#e2ad45','#7a4d12']);t.fillRect(134,-12,18,24);
 t.fillStyle=shade(22,['#ffdca6','#d9954c','#a5602a','#5e3213']);t.beginPath();grip();t.fill();
 t.save();t.beginPath();grip();t.clip();t.fillStyle=shade(22,['#ffc08a','#ff7a1c','#d65a05','#8a3500']);t.fillRect(226,-30,60,60);
 t.strokeStyle='#7a451c66';t.lineWidth=1.4;for(const y of [-8,0,7]){t.beginPath();t.moveTo(154,y*.6);t.quadraticCurveTo(190,y*1.5,226,y);t.stroke()}t.restore();
 t.restore()}

function frame(now){
 const dt=Math.min(.05,(now-prev)/1000||0);prev=now;
 const playing=time<END;if(time>END-.5)el.parentElement.classList.remove('playing');if(playing&&ready){time=Math.min(END,time+dt);dirty=dirty||time<END}
 tool=tip();
 if(tool&&tool.down&&!still)chip(tool.x,tool.y,tool.c,Math.random()<.8?1:2,tool.r);
 if(playing&&time>SWAP&&time-dt<=SWAP)for(let i=0;i<26;i++)chip(X(330+Math.random()*200),Y(90+Math.random()*100),'#fff',1,Math.random()*6);
 if(playing||dirty){
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,cut.width,cut.height);
  carve();
  q.clearRect(0,0,soft.width,soft.height);q.drawImage(cut,0,0,soft.width,soft.height)}
 if(playing&&tool){light.tx=tool.x/W;light.ty=tool.y/H-.05}else if(idle===0){light.tx=.5;light.ty=.3}
 const far=playing?.3:.5,e=1-Math.exp(-dt*4.5);light.x+=(light.tx-light.x)*e;light.y+=(light.ty-light.y)*e;light.z+=((idle?.36:far)-light.z)*e;
 bark.draw(playing||dirty,{light,W,H,d,grow:ease((time-MOVE)/GROW)});dirty=false;
 t.setTransform(d,0,0,d,0,0);t.clearRect(0,0,W,H);
 drawName();
 chips=chips.filter(c=>c.t<1.5&&c.y<H+20);
 for(const c of chips){c.t+=dt;c.vy+=720*dt;c.vx*=.985;c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.s*dt;t.save();t.globalAlpha=Math.min(1,(1.5-c.t)*2.5);t.translate(c.x,c.y);t.rotate(c.a);t.strokeStyle=c.c;t.lineWidth=2.2;t.lineCap='round';t.beginPath();t.arc(0,0,c.z*.6,0,3.6);t.stroke();t.restore()}
 if(tool)drawTool(tool);
 const moving=Math.abs(light.tx-light.x)+Math.abs(light.ty-light.y)+Math.abs((idle?.36:.5)-light.z)>.004;
 if(visible&&(time<END||chips.length||moving))requestAnimationFrame(frame);else running=false}
const wake=()=>{if(!running&&visible){running=true;prev=performance.now();requestAnimationFrame(frame)}};

function size(){
 const w=el.clientWidth,h=el.clientHeight;if(w===W&&h===H)return;W=w;H=h;d=Math.min(devicePixelRatio||1,W>900?1.5:2);
 for(const c of [view,top,cut]){c.width=Math.round(W*d);c.height=Math.round(H*d)}soft.width=Math.ceil(W/9);soft.height=Math.ceil(H/9);
 const room=el.nextElementSibling.offsetHeight,head=24,free=H-room-head;
 k=Math.min(W*(W>760?.8:.9)/540,free*.86/205);ox=(W-528*k)/2;oy=head+(free-205*k)/2;
 fit();bark.resize(d);dirty=true;wake()}
let ready=still;const begin=()=>{if(!ready){ready=true;if(W)fit()}};
Promise.race([document.fonts.load('700 40px "Schibsted Grotesk"','ryan'),new Promise(r=>setTimeout(r,900))]).then(begin,begin);
if(still)time=END;else el.parentElement.classList.add('playing');
size();const ro=new ResizeObserver(size);ro.observe(el);
const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;wake()});io.observe(el);

// once the story is over, the light follows the mouse
top.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||time<END)return;const b=top.getBoundingClientRect();idle=1;light.tx=(e.clientX-b.left)/W;light.ty=(e.clientY-b.top)/H;wake()});
top.addEventListener('pointerleave',()=>{idle=0;wake()});
}
