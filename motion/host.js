// A small stage for the film: shows one scene at a time and gives the drawing helpers it uses.
const SW=1080,SH=1920,stage=document.getElementById('stage');window.W={};
const c01=x=>Math.min(1,Math.max(0,x));
const par=h=>{h=h.trim();if(h[0]!=='#'){const m=h.match(/[\d.]+/g).map(Number);return m.slice(0,3)}return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))},hx=a=>'#'+a.map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,'0')).join('');
const stops=(g,s)=>{s.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(s.length>1?i/(s.length-1):0,v));return g};
window.FX={TAU:Math.PI*2,hex:v=>{const m=v.match(/--[\w-]+/);return m?getComputedStyle(stage).getPropertyValue(m[0]).trim():v},
 rgba:(h,a)=>`rgba(${par(h).join(',')},${a})`,shade:(h,k)=>hx(par(h).map(v=>k<0?v*(1+k):v+(255-v)*k)),mixHex:(a,b,k)=>{const p=par(a),q=par(b);return hx(p.map((v,i)=>v+(q[i]-v)*k))},
 lin:(c,a,b,d,e,...s)=>stops(c.createLinearGradient(a,b,d,e),s),
 glow(c,x,y,r,col,a=1){const g=c.createRadialGradient(x,y,0,x,y,r);for(const[p,k]of[[0,1],[.25,.62],[.5,.27],[.75,.07],[1,0]])g.addColorStop(p,FX.rgba(col,a*k));c.save();c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()},
 rng(s){let a=(s*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
 hash:n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)},
 mk:(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q.getContext('2d')},
 bloom(c,f,a){const q=FX.b||=FX.mk(135,240);q.globalCompositeOperation='copy';q.filter='brightness(.8) contrast(1.35) blur(4px)';q.drawImage(c.canvas,0,0,135,240);q.filter='none';c.save();c.globalCompositeOperation='screen';c.globalAlpha=a;c.drawImage(q.canvas,0,0,SW,SH);c.restore()},
 vignette(c,f,a,h='#000000'){const g=c.createRadialGradient(SW/2,SH/2,SH*.3,SW/2,SH/2,SH*.64);g.addColorStop(0,FX.rgba(h,0));g.addColorStop(1,FX.rgba(h,Math.max(0,a)));c.fillStyle=g;c.fillRect(0,0,SW,SH)},
 grain(){},
 lens(n,f,w,h,b,draw){const L=FX.l||=new Map();if(!L.has(n)){const a=FX.mk(w,h);draw(a);const q=FX.mk(w,h);q.filter=`blur(${b*.55}px)`;q.drawImage(a.canvas,0,0);L.set(n,q.canvas)}return L.get(n)},
 nature:()=>({sway:(x,y,t,{hz=1,n=0}={})=>.35*Math.sin(t*hz*2+n*1.7+x*.01)+.25*Math.sin(t*.9+x*.004)}),
 backdrop(kit,{into}){const q=document.createElement('canvas');q.width=SW;q.height=SH;into.prepend(q);const c=q.getContext('2d');return{paint:fn=>d=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.save();fn(c,d,{W:SW,H:SH,pw:SW,ph:SH,px:1,T:window.NOW});c.restore()}}}};
W.col=v=>v[0]==='#'?v:FX.hex('var(--'+v+')');const P=new Map();W.layer=(n,f,w,h,d)=>{if(!P.has(n)){const g=FX.mk(w,h);d(g);P.set(n,g.canvas)}return P.get(n)};
const SC={};
const base={W:SW,H:SH,clamp01:c01,seg:(t,a,b)=>c01((t-a)/(b-a)),lerp:(a,b,k)=>a+(b-a)*k,eo:x=>1-(1-x)**3,ei:x=>x**3,eio:x=>x<.5?4*x**3:1-(2-2*x)**3/2,eob:(x,o=1.4)=>1+(o+1)*(x-1)**3+o*(x-1)**2,
 el(t,{class:k,style,text,attrs={}}={},ch=[]){const e=document.createElement(t);if(k)e.className=k;if(style)e.style.cssText=style;if(text!=null)e.textContent=text;for(const a in attrs)e.setAttribute(a,attrs[a]);e.append(...ch);return e},
 h(s){const d=document.createElement('div');d.innerHTML=s;return d.firstElementChild},css(s){const e=document.createElement('style');e.textContent=s;document.head.append(e)},assets:{url:n=>n}};
window.kit={...base,scene:(id,o)=>SC[id]=o};
window.boot=async()=>{try{await Promise.all([600,700,800].map(w=>document.fonts.load(w+' 40px Mont','Aa₹')));const L=await(await fetch(FILM+'.json')).json();window.LIST=L;
 for(const s of L){const d=document.createElement('div');d.className='sc';stage.append(d);s.el=d;await SC[s.id].init({...base,stage:d})}
 await Promise.all([...document.images].map(i=>i.decode()));window.READY=true}catch(e){window.FAILED=String(e.stack||e)}};
window.load=p=>{let a=0;LIST.forEach((s,i)=>{s.start=p.scenes[i].start;s.end=p.scenes[i].end});return 1};
window.frame=f=>{const t=f/30;window.NOW=t;let i=LIST.findIndex(s=>t<s.end);if(i<0)i=LIST.length-1;const s=LIST[i],v=t-s.start,e=s.enter&&i&&v<s.enter.dur?s.enter.dur:0;
 LIST.forEach((q,j)=>{const on=j===i||(e&&j===i-1);q.el.style.display=on?'block':'none';q.el.style.zIndex=j});
 if(e){const q=LIST[i-1];SC[q.id].render(q.end-q.start-.001);q.el.style.opacity=1;q.el.style.clipPath='none'}
 SC[s.id].render(v);const ky=e&&s.enter.kind==='key';s.el.style.opacity=e&&!ky?base.eio(c01(v/e)):1;s.el.style.clipPath=ky?`circle(${30+1750*base.eio(c01(v/e))}px at ${s.enter.x}px ${s.enter.y}px)`:'none';return 1};
