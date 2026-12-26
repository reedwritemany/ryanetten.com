// The trunk below the opening: carved names that are ordinary links.
// Pointing at one fills its cuts with the project's color; opening one leaves it filled.
{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,mk=()=>document.createElement('canvas');
const WOOD='#fff3df',COLOR={campfire:'#ff7a1c',curbctl:'#8d95ff',mosaic:'#4fd873',etbit:'#2fb8f2',studios:'#f0344e',ryet:'#b57bff',illi:'#f5d65b',sessions:'#dc9a63'};
// one lit surface that only redraws when something changes
function surface(el,paint,{round=0,offset=()=>0}={}){
 const view=el.appendChild(mk()),cut=mk(),soft=mk(),g=cut.getContext('2d'),q=soft.getContext('2d'),light={x:.5,y:.3,z:.42,tx:.5,ty:.3};
 view.setAttribute('aria-hidden','true');
 let bark,W=0,H=0,d=1,dirty=true,on=false,busy=false,prev=0;
 const size=()=>{if(!bark||(el.clientWidth===W&&el.clientHeight===H))return;W=el.clientWidth;H=el.clientHeight;d=Math.min(devicePixelRatio||1,W>900?1.5:2);
  for(const c of [view,cut]){c.width=Math.round(W*d);c.height=Math.round(H*d)}soft.width=Math.ceil(W/9);soft.height=Math.ceil(H/9);bark.resize(d,offset(H));dirty=true;S.resized&&S.resized();wake()};
 const frame=now=>{const dt=Math.min(.05,(now-prev)/1000||.016);prev=now;const more=S.step?S.step(dt):false;
  if(dirty||more){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cut.width,cut.height);g.setTransform(d,0,0,d,0,0);paint(g,W,H);q.clearRect(0,0,soft.width,soft.height);q.drawImage(cut,0,0,soft.width,soft.height)}
  const e=still?1:1-Math.exp(-dt*6);light.x+=(light.tx-light.x)*e;light.y+=(light.ty-light.y)*e;
  bark.draw(dirty||more,{light,W,H,d,round});dirty=false;
  if(on&&(more||Math.abs(light.tx-light.x)+Math.abs(light.ty-light.y)>.003))requestAnimationFrame(frame);else busy=false};
 const wake=()=>{if(bark&&on&&!busy){busy=true;prev=performance.now();requestAnimationFrame(frame)}};
 const S={light,wake,touch(){dirty=true;wake()},size:()=>[W,H]};
 const io=new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on&&!bark){bark=makeBark(view,cut,soft);size()}wake()},{rootMargin:'500px'});io.observe(el);
 const ro=new ResizeObserver(size);ro.observe(el);return S}

const trunk=document.getElementById('projects'),links=[...trunk.querySelectorAll('a')].map(a=>({a,id:a.hash.slice(1),hole:a.querySelector('i'),f:0,to:0,kept:false,turn:+a.dataset.turn*Math.PI/180}));
for(const l of links){l.g=window.CARVED.projects[l.id];l.p=new Path2D(l.g.d);l.hole.style.aspectRatio=l.g.w+'/'+l.g.h}
const T=surface(trunk.querySelector('.bark'),g=>{const o=trunk.getBoundingClientRect();
 for(const l of links){const b=l.hole.getBoundingClientRect(),k=b.width/l.g.w;g.save();g.translate(b.left-o.left+b.width/2,b.top-o.top+b.height/2);g.rotate(l.turn);g.scale(k,k);g.translate(-l.g.w/2,-l.g.h/2);
  g.fillStyle=WOOD;g.fill(l.p);if(l.f>0){g.beginPath();g.rect(-20,-20,(l.g.w+40)*l.f,l.g.h+40);g.clip();g.fillStyle=COLOR[l.id];g.fill(l.p)}g.restore()}},{round:.85,offset:h=>-h});
T.step=dt=>{let m=false;for(const l of links)if(l.f!==l.to){m=true;const v=dt*3.2;l.f=still?l.to:l.f<l.to?Math.min(l.to,l.f+v):Math.max(l.to,l.f-v)}return m};
const spot=l=>{const o=trunk.getBoundingClientRect(),b=l.a.getBoundingClientRect();T.light.tx=(b.left-o.left+b.width/2)/o.width;T.light.ty=(b.top-o.top+b.height*.3)/o.height};
for(const l of links){
 const fill=()=>{l.to=1;spot(l);T.wake()},empty=()=>{if(!l.kept){l.to=0;T.wake()}};
 l.a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')fill()});l.a.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')empty()});
 l.a.addEventListener('focus',fill);l.a.addEventListener('blur',empty);
 l.a.addEventListener('click',e=>{l.kept=true;fill();if(still||e.metaKey||e.ctrlKey||e.shiftKey||l.f>.95)return;e.preventDefault();setTimeout(()=>document.getElementById(l.id).scrollIntoView({behavior:'smooth'}),(1-l.f)*310+120)})}
trunk.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const o=trunk.getBoundingClientRect();T.light.tx=(e.clientX-o.left)/o.width;T.light.ty=(e.clientY-o.top)/o.height;T.wake()});
// without a mouse, the light follows the middle of the screen
if(!matchMedia('(hover:hover)').matches)addEventListener('scroll',()=>{const o=trunk.getBoundingClientRect(),y=(innerHeight*.45-o.top)/o.height;if(y>-.2&&y<1.2){T.light.ty=Math.max(.05,Math.min(.95,y));T.wake()}},{passive:true});

document.fonts.ready.then(()=>T.touch());
}
