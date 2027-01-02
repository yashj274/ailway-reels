import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const W=1080,H=1920,$=s=>document.querySelector(s);
const mgr=new THREE.LoadingManager();const B64='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
mgr.setURLModifier(u=>/\.(tga|psd|bmp)$/i.test(u)?B64:u);
const L=new FBXLoader(mgr),T=new THREE.TextureLoader();
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
ren.setSize(W,H);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;
const sc=new THREE.Scene();sc.environment=new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(28,W/H,5,3000);
const bg=new THREE.Group(),fg=new THREE.Group();sc.add(bg,fg);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const ramp=(t,a,b)=>sm((t-a)/(b-a));
async function tex(f,srgb){const t=await T.loadAsync(f);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;return t}
async function person(file,id,body,tint='#ffffff'){
  const m=await L.loadAsync(`m/${file}_facial.fbx`);let sk;m.traverse(n=>{if(n.isSkinnedMesh)sk=n});
  const mk=async p=>new THREE.MeshPhysicalMaterial({map:await tex(p==='body'&&body||`m/${id}_${p}_color.jpg`,1),normalMap:await tex(`m/${id}_${p}_normal.jpg`),roughness:p==='head'?.56:.8,specularIntensity:p==='head'?.45:.25,envMapIntensity:.42});
  const op=new THREE.MeshStandardMaterial({map:await tex(`m/${id}_opacity_color.png`,1),alphaTest:.35,transparent:true,side:2,roughness:.65,envMapIntensity:.35});
  const src=[].concat(sk.material);const h=await mk('head');h.color.set(tint);op.color.set(tint);const b=await mk('body');
  sk.material=src.map(x=>/head/.test(x.name)?h:/body/.test(x.name)?b:op);
  sk.castShadow=sk.receiveShadow=true;sk.frustumCulled=false;
  const d=sk.morphTargetDictionary,key={};for(const k in d)key[k.replace(/^.*?\.(AK_\d+_|AA_)?/,'')]=d[k];
  const P={root:new THREE.Group(),m,sk,key,mix:new THREE.AnimationMixer(m),acts:{},bone:n=>m.getObjectByName('Bip01_'+n)};
  P.root.add(m);fg.add(P.root);
  P.face=o=>{sk.morphTargetInfluences.fill(0);for(const k in o)if(key[k]!=null)sk.morphTargetInfluences[key[k]]=o[k]};
  P.play=(n,t)=>{for(const k in P.acts)P.acts[k].weight=k===n?1:0;P.acts[n].time=t%P.acts[n].getClip().duration;P.mix.update(0);m.updateMatrixWorld(true)};
  return P}
async function clip(P,n,f){const a=await L.loadAsync(`a/${f}.max.fbx`);const c=a.animations[0];c.tracks=c.tracks.filter(t=>!/scale$|Footsteps|MotionEx/.test(t.name)&&!/(Eye|Lip|Mouth|Jaw|Tongue|Cheek|Masseter|Caninus|Nose|eyebrow)/i.test(t.name));const k=P.mix.clipAction(c);k.play();P.acts[n]=k}
// ---- set pieces
const mat=(c,r=.7,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.5,...o});
const box=(g,w,h,d,x,y,z,m,r=1.2)=>{const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const wood=(a,b)=>cv(1024,256,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.globalAlpha=.16;c.strokeStyle=b;for(let i=0;i<150;i++){c.lineWidth=.5+R()*2.2;c.beginPath();let y=R()*h;c.moveTo(0,y);for(let x=0;x<=w;x+=64)c.lineTo(x,y+=(R()-.5)*5);c.stroke()}});
function shop(){
  box(shopB,700,420,4,0,200,-150,mat('#1d5a70',.9),.1);            // wall
  const wt=new THREE.MeshStandardMaterial({map:wood('#9a6238','#4a2912'),roughness:.6,envMapIntensity:.5});
  const cols=['#e8a33d','#d9573b','#f3ead7','#2f7be0','#4f9d69','#c93f4f','#7db8f2','#efc75e'];
  for(let s=0;s<5;s++){const y=42+s*48;box(shopB,420,4,34,0,y,-128,wt,.6);
    let x=-200;while(x<190){const k=R(),w=12+R()*16,h=18+R()*19,c=cols[R()*8|0];
      if(k<.28){const r=w*.42,o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h*.82,28),mat(c,.32));o.position.set(x+w/2,y+2+h*.41,-124);o.castShadow=true;shopB.add(o);const l=new THREE.Mesh(new THREE.CylinderGeometry(r*1.04,r*1.04,h*.16,28),mat('#f6efe2',.4));l.position.set(x+w/2,y+2+h*.88,-124);shopB.add(l)}
      else{box(shopB,w,h,16,x+w/2,y+2+h/2,-124,mat(c,.62));box(shopB,w*.7,h*.34,.6,x+w/2,y+2+h*.56,-115.8,mat('#f7f1e6',.7),.2)}
      x+=w+1.5+(R()<.16?10:0)}}
  for(const x of[-212,212])box(shopB,6,300,36,x,150,-128,wt,.8);
  // string bulbs
  for(let i=0;i<15;i++){const x=-210+i*30,y=262-Math.sin((i%5)/5*Math.PI)*13;const b=new THREE.Mesh(new THREE.SphereGeometry(2.7,16,12),new THREE.MeshBasicMaterial({color:'#ffe2a6'}));b.position.set(x,y,-104);shopB.add(b)}
  // counter
  const top=box(shopF,330,6,64,0,101,54,wt,1.6),fr=box(shopF,320,98,54,0,49,54,mat('#14406b',.75),1);
  for(let i=-5;i<=5;i++)box(shopF,2,90,1,i*29,49,81.6,mat('#0e3157',.8),.2);
  bg.add(shopB,home);fg.add(shopF)}
const home=new THREE.Group(),shopB=new THREE.Group(),shopF=new THREE.Group();
function room(){const g=home;box(g,760,460,4,0,200,-150,mat('#c8694f',.95),.1);box(g,760,60,7,0,20,-146,mat('#8f4433',.9),.5);
  box(g,128,176,5,120,188,-146,mat('#f4e6d2',.6),1);const sky=new THREE.Mesh(new THREE.PlaneGeometry(112,160),new THREE.MeshBasicMaterial({map:cv(64,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#2c4a86');q.addColorStop(.6,'#d98a6b');q.addColorStop(1,'#ffc98a');c.fillStyle=q;c.fillRect(0,0,w,h)})}));sky.position.set(120,188,-143);g.add(sky);box(g,4,160,4,120,188,-141,mat('#f4e6d2',.6),.5);box(g,112,4,4,120,188,-141,mat('#f4e6d2',.6),.5);
  for(const[x,y,c,d]of[[-120,214,'#f3e3c3','#2f7be0'],[-58,196,'#f6efe0','#e8a33d']]){box(g,50,64,4,x,y,-146,mat('#5b3320',.6),.6);box(g,42,56,1,x,y,-143.4,mat(c,.9),.1);const o=new THREE.Mesh(new THREE.CircleGeometry(12,40),mat(d,.8));o.position.set(x,y+6,-142.6);g.add(o);const k=new THREE.Mesh(new THREE.CircleGeometry(15,40,Math.PI,Math.PI),mat('#1d5a70',.8));k.position.set(x,y-4,-142.5);g.add(k)}
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(15,11,28,28),mat('#f0e2cc',.6));pot.position.set(-128,92,-112);g.add(pot);box(g,90,78,34,-128,39,-112,mat('#7a4527',.6),1);
  for(let i=0;i<13;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),mat(i%2?'#3f8f5b':'#2f7448',.6));l.scale.set(5,24+R()*9,1.4);const a=(i/13-.5)*2.3;l.position.set(-128+Math.sin(a)*22,128+Math.cos(a)*16,-112+(R()-.5)*16);l.rotation.z=-a;g.add(l)}}
function phoneObj(){const g=new THREE.Group();const c=document.createElement('canvas');c.width=540;c.height=1120;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const b=new THREE.Mesh(new RoundedBoxGeometry(7.6,15.8,.85,5,.42),mat('#10141f',.3,{metalness:.5}));const s=new THREE.Mesh(new THREE.PlaneGeometry(7,15.2),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));s.position.z=.45;b.castShadow=true;g.add(b,s);g.c=c;g.t=t;return g}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
function chat(g,msgs,on){const c=g.c.getContext('2d');c.fillStyle='#eaf2fb';c.fillRect(0,0,540,1120);c.fillStyle='#001854';c.fillRect(0,0,540,150);c.fillStyle='#fff';c.font='800 34px Mont';c.fillText('Meri Dukaan',110,88);c.font='600 22px Mont';c.fillStyle='#9fe0b5';c.fillText(on?'AI reply ON':'23 naye message',110,122);c.fillStyle='#2f7be0';c.beginPath();c.arc(60,92,32,0,7);c.fill();
  for(const m of msgs){const k=cl(m.k);if(k<=0)continue;c.save();c.globalAlpha=k;c.font='700 29px Mont';const w=c.measureText(m.x).width+46;const x=m.me?540-24-w:24;c.translate(x+(m.me?w:0),m.y+40);c.scale(.7+.3*k,.7+.3*k);c.translate(-(x+(m.me?w:0)),-(m.y+40));c.fillStyle=m.me?'#2f7be0':'#fff';rr(c,x,m.y,w,76,24);c.fillStyle=m.me?'#fff':'#0b1f45';c.fillText(m.x,x+23,m.y+48);c.restore()}
  g.t.needsUpdate=true}
// ---- lights
const amb=new THREE.HemisphereLight('#a9c8ff','#3a2418',.5);
const keyL=new THREE.SpotLight('#ffc48a',1,900,.62,.7,0);keyL.position.set(-120,300,190);keyL.target.position.set(0,135,0);keyL.castShadow=true;keyL.shadow.mapSize.set(2048,2048);keyL.shadow.bias=-.0005;keyL.shadow.normalBias=.6;keyL.shadow.radius=7;keyL.shadow.camera.near=80;keyL.shadow.camera.far=700;
const rim=new THREE.DirectionalLight('#7fb6ff',1.7);rim.position.set(160,230,-110);const rim2=new THREE.DirectionalLight('#ffb070',.6);rim2.position.set(-170,210,-80);
const glow=new THREE.PointLight('#8fc0ff',1,130,0);const shelf=new THREE.PointLight('#ffb860',1.1,420,0);shelf.position.set(0,265,-40);
sc.add(amb,keyL,keyL.target,rim,rim2,glow,shelf);rim.target.position.set(0,130,0);sc.add(rim.target);
// ---- film, driven by the plan
let man,wom,big,ph,logo,PLAN,LIP=[];
const blink=t=>{const k=Math.floor(t/2.7),b=k*2.7+1.1+(k*.618%1)*1.1;return sm(cl(1-Math.abs(t-b)/.1))};
const expr={worry:{BrowInnerUp:1.5,BrowDownLeft:.35,BrowDownRight:.35,MouthFrownLeft:1.3,MouthFrownRight:1.3,EyeSquintLeft:.3,EyeSquintRight:.3,MouthShrugLower:.4},
 tired:{BrowInnerUp:1.3,MouthFrownLeft:1.4,MouthFrownRight:1.4,EyeBlinkLeft:.3,EyeBlinkRight:.3},
 ask:{BrowInnerUp:.5,BrowOuterUpLeft:.9,BrowOuterUpRight:.9,EyeWideLeft:.25,EyeWideRight:.25},
 calm:{MouthSmileLeft:.5,MouthSmileRight:.5,BrowInnerUp:.3},
 smile:{MouthSmileLeft:1.9,MouthSmileRight:1.9,MouthDimpleLeft:.8,MouthDimpleRight:.8,CheekSquintLeft:1,CheekSquintRight:1,EyeSquintLeft:.45,EyeSquintRight:.45,BrowInnerUp:.3}};
const blend=(a,b,k)=>{const o={};for(const x in a)o[x]=a[x]*Math.max(0,1-k);for(const x in b)o[x]=(o[x]||0)+b[x]*k;return o};
const look=(x,y,z,a,b,c,f)=>{cam.fov=f;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(a,b,c)};
function gaze(P,k){const H=P.bone('Head'),a=new THREE.Vector3(),b=new THREE.Vector3(),h=new THREE.Vector3();P.bone('LEye').getWorldPosition(a);P.bone('REye').getWorldPosition(b);H.getWorldPosition(h);const r=a.sub(b).normalize();const f=new THREE.Vector3().crossVectors(r,new THREE.Vector3(0,1,0)).normalize();const d=cam.position.clone().sub(h);const g=Math.atan2(f.x,f.z)-Math.atan2(d.x,d.z);const A=Math.atan2(Math.sin(g),Math.cos(g));const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-A*k),w=new THREE.Quaternion(),pq=new THREE.Quaternion();H.getWorldQuaternion(w);H.parent.getWorldQuaternion(pq);H.quaternion.copy(pq.invert().multiply(q.multiply(w)));P.m.updateMatrixWorld(true)}
// mouth shapes from the time of every spoken letter
const SHAPE={a:['VI_10_aa',1.25],e:['VI_11_E',1.1],i:['VI_12_I',1.1],o:['VI_13_O',1.2],u:['VI_14_U',1.2],p:['VI_01_PP',1.1],f:['VI_02_FF',1.1],d:['VI_04_DD',1],k:['VI_05_KK',1],s:['VI_07_SS',1],n:['VI_08_nn',1],r:['VI_09_RR',1]};
function lips(t,f){for(const[a,b,s]of LIP){if(b<t-.12||a>t+.12)continue;const m=(a+b)/2,h=Math.max(.05,(b-a)/2)+.055,k=sm(cl(1-Math.abs(t-m)/h));const[v,g]=SHAPE[s];f[v]=Math.max(f[v]||0,k*g)}return f}
const ease=f=>1-Math.pow(1-cl(f),3);
function screen(g,s,u){const c=g.c.getContext('2d'),F=(w,z)=>c.font=`${w} ${z}px Mont`;c.fillStyle='#eef4fb';c.fillRect(0,0,540,1120);c.fillStyle='#001854';c.fillRect(0,0,540,150);c.fillStyle='#fff';
  const title={away:'Away message',quick:'Quick replies',chat:'Meri Dukaan'}[s.ui];
  if(s.ui==='chat'){F(800,34);c.fillText(title,110,88);F(600,22);c.fillStyle='#9fe0b5';c.fillText('AI reply ON',110,122);c.fillStyle='#2f7be0';c.beginPath();c.arc(60,92,32,0,7);c.fill();
    (s.items||[]).slice(0,6).forEach((x,i)=>{const k=ease((u-.06-i*.13)/.07),me=i%2;if(k<=0)return;F(700,29);const w=Math.min(492,c.measureText(x).width+46),X=me?516-w:24,y=200+i*104;c.save();c.globalAlpha=k;c.translate(me?X+w:X,y+40);c.scale(.7+.3*k,.7+.3*k);c.translate(-(me?X+w:X),-(y+40));c.fillStyle=me?'#2f7be0':'#fff';rr(c,X,y,w,80,24);c.fillStyle=me?'#fff':'#0b1f45';c.fillText(x,X+23,y+50);c.restore()})}
  else{F(800,40);c.fillText(title,40,100);
   if(s.ui==='away'){const on=ease((u-.52)/.07);c.fillStyle='#fff';rr(c,28,190,484,130,26);c.fillStyle='#0b1f45';F(800,30);c.fillText('Send away message',56,266);c.fillStyle=on>.5?'#20b26b':'#b9c6d8';rr(c,404,228,88,52,26);c.fillStyle='#fff';c.beginPath();c.arc(430+on*36,254,21,0,7);c.fill();
     const k=ease((u-.66)/.1);c.globalAlpha=.25+.75*k;c.fillStyle='#fff';rr(c,28,350,484,270,26);c.fillStyle='#5b6b86';F(700,24);c.fillText('Message',56,400);c.fillStyle='#0b1f45';F(700,30);['Dukaan abhi band hai.','Subah 10 baje','reply karenge.'].forEach((l,i)=>c.fillText(l,56,452+i*46));
     c.fillStyle='#fff';rr(c,28,650,484,120,26);c.fillStyle='#5b6b86';F(700,24);c.fillText('Schedule',56,696);c.fillStyle='#0b1f45';F(700,28);c.fillText('Outside business hours',56,740);c.globalAlpha=1;
     const p=cl((u-.34)/.2),q=cl((u-.56)/.12);if(u>.3&&q<1){c.globalAlpha=(1-q)*cl((u-.3)/.06);c.fillStyle='rgba(47,123,224,.45)';c.beginPath();c.arc(448,mix(420,256,sm(p)),34+(u>.52?30*q:0),0,7);c.fill();c.globalAlpha=1}}
   else (s.items||[]).slice(0,4).forEach((x,i)=>{const k=ease((u-.12-i*.17)/.1);if(k<=0)return;const[a,b]=String(x).split('|');c.save();c.globalAlpha=k;c.translate((1-k)*60,0);const y=190+i*176;c.fillStyle='#fff';rr(c,28,y,484,152,26);c.fillStyle='#2f7be0';F(800,34);c.fillText(a,56,y+60);c.fillStyle='#0b1f45';F(700,27);c.fillText(b||'',56,y+112);c.restore()})}
  g.t.needsUpdate=true}
const light=n=>{keyL.intensity=n?1.35:2.3;shelf.intensity=n?.75:1.1;amb.intensity=n?.3:.5;rim.intensity=n?2.1:1.5;sc.environmentIntensity=n?.55:1};
const both=(f,b)=>{f.EyeBlinkLeft=Math.max(f.EyeBlinkLeft||0,b);f.EyeBlinkRight=Math.max(f.EyeBlinkRight||0,b);return f};
function hold(P){const a=new THREE.Vector3(),b=new THREE.Vector3(),h=new THREE.Vector3();P.bone('R_Finger2').getWorldPosition(a);P.bone('R_Finger0').getWorldPosition(b);P.bone('Head').getWorldPosition(h);ph.visible=true;ph.position.copy(a).lerp(b,.5);ph.lookAt(h);ph.rotateX(-.15);ph.translateY(3.2);ph.translateZ(1.4);glow.position.copy(ph.position).lerp(h,.3);screen(ph,{ui:'chat',items:['Price kya hai?']},1);return h}
function stage(s,t){const d=s.end-s.start,v=t-s.start,u=cl(v/d),k=sm(u);let blur=7;
  man.root.visible=wom.root.visible=ph.visible=big.visible=false;man.root.position.set(0,0,0);glow.intensity=0;
  const atHome=s.shot==='customer';shopB.visible=!atHome;home.visible=atHome;shopF.visible=!atHome;light(s.night);rim.color.set('#7fb6ff');
  if(s.shot==='hook'){man.root.visible=true;man.play('neutral',1.2+v);man.face(lips(t,both(blend(expr.ask,expr.worry,.35*ramp(u,.5,.9)),blink(t))));look(mix(-20,-12,k),158,mix(240,214,k),0,155,0,28);gaze(man,.85)}
  if(s.shot==='text'){man.root.visible=true;man.play('text',2+v);man.face(both({...expr.worry,EyeLookDownLeft:.35,EyeLookDownRight:.35},blink(t)));hold(man);glow.intensity=1.25;look(mix(-34,-24,k),158,mix(330,296,k),0,139,0,27)}
  if(s.shot==='close'){man.root.visible=true;man.play('text',5+v);man.face(both({...expr.tired,EyeLookDownLeft:.35,EyeLookDownRight:.35},blink(t)));const h=hold(man);glow.intensity=1.5;blur=11;look(mix(h.x-46,h.x-38,k),h.y-21,h.z+mix(112,98,k),h.x,h.y+1,h.z+4,24)}
  if(s.shot==='customer'){wom.root.visible=true;wom.play('text',3+v);const sad=ramp(u,.3,.55);wom.face(both({...blend(expr.calm,expr.worry,sad),EyeLookDownLeft:.3,EyeLookDownRight:.3},blink(t)));hold(wom);glow.intensity=.5;rim.color.set('#ffb98a');look(mix(-62,-46,k),153,mix(286,258,k),4,139,0,27)}
  if(s.shot==='phone'){big.visible=true;shopF.visible=false;blur=14;const e=ease(v/.55);big.scale.setScalar(5.4);big.position.set(0,mix(40,123,e),90);big.rotation.set(-.05,mix(.5,-.2,e)+.34*k,mix(.1,.015,e));screen(big,s,u);look(0,140,mix(326,308,k),0,136,0,27);keyL.intensity=1.5}
  if(s.shot==='relief'){man.root.visible=big.visible=true;man.root.position.x=17;man.play('relax',1+v);man.face(both(blend(expr.calm,expr.smile,ramp(u,.25,.5)),blink(t)));big.scale.setScalar(2.6);big.position.set(-25,125,86);big.rotation.set(-.06,.3,.03);glow.position.set(-20,135,95);glow.intensity=.5;screen(big,s,u);look(mix(-14,-8,k),146,mix(322,300,k),-6,136,0,27);gaze(man,.75)}
  if(s.shot==='talk'){man.root.visible=true;man.play('neutral',9+v);man.face(lips(t,both(blend(expr.calm,expr.smile,s.type==='logo'?ramp(t,s.end-2.5,s.end-2):0),blink(t))));look(mix(16,10,k),155,mix(268,244,k),0,150,0,28);gaze(man,.85)}
  return blur}
const TONE={yellow:'#ffd23e',red:'#ff6a4d',green:'#7df0a5',blue:'#8fc8ff',white:'#ffffff'};
const out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d');
const POS=[[60,830],[655,1010],[70,1330],[620,1210]];
const fit=(w,z,x,m)=>{o.font=`${w} ${z}px Mont`;while(o.measureText(x).width>m)o.font=`${w} ${--z}px Mont`};
window.draw=t=>{const S=PLAN.scenes,n=S.findIndex(s=>t<s.end),s=S[n<0?S.length-1:n];const blur=stage(s,t),v=t-s.start,d=s.end-s.start;
  o.globalAlpha=1;o.filter='none';o.shadowColor='transparent';o.fillStyle='#071226';o.fillRect(0,0,W,H);
  bg.visible=true;fg.visible=false;const m=blur*2;ren.render(sc,cam);o.filter=`blur(${blur}px)`;o.drawImage(ren.domElement,-m,-m,W+2*m,H+2*m);o.filter='none';
  fg.visible=true;bg.visible=false;ren.render(sc,cam);o.drawImage(ren.domElement,0,0);
  let g=o.createRadialGradient(W/2,H*.5,H*.25,W/2,H*.5,H*.68);g.addColorStop(0,'rgba(3,10,30,0)');g.addColorStop(1,'rgba(3,10,30,.62)');o.fillStyle=g;o.fillRect(0,0,W,H);
  g=o.createLinearGradient(0,0,0,640);g.addColorStop(0,'rgba(3,10,30,.78)');g.addColorStop(1,'rgba(3,10,30,0)');o.fillStyle=g;o.fillRect(0,0,W,640);
  (s.bubbles||[]).slice(0,4).forEach((x,j)=>{const cu=s.shot==='customer',a=cu?[.12,.5,9,9][j]*d:(.06+j*.2)*d,k=cl((v-a)/.28);if(k<=0)return;const z=k<1?1.12*Math.sin(k*Math.PI/2*1.1):1,[X,Y]=cu?[[70,1180],[560,1330]][j]:POS[j];o.save();o.globalAlpha=Math.min(1,k*2);fit(800,40,x,420);const w=o.measureText(x).width+64;o.translate(X+w/2,Y+45-8*Math.sin(t*1.6+X));o.scale(z,z);o.shadowColor='rgba(0,8,30,.5)';o.shadowBlur=26;o.shadowOffsetY=10;o.fillStyle='#fff';rr(o,-w/2,-45,w,90,32);o.shadowColor='transparent';o.fillStyle='#0b1f45';o.fillText(x,-w/2+32,14);o.restore()});
  {const first=s===S[0],k=first?1:sm((v-.04)/.16),k2=first?1:cl((v-.3)/.2);o.save();o.textBaseline='alphabetic';o.shadowColor='rgba(0,0,0,.65)';o.shadowBlur=22;o.shadowOffsetY=5;o.globalAlpha=k;o.fillStyle='#fff';fit(800,54,s.top||'',900);o.fillText(s.top||'',80,310);if(k2>0){o.globalAlpha=Math.min(1,k2*1.6);const z=first?1+.1*(1-sm(v/.35)):1+.16*(1-sm(k2));o.translate(80,410);o.scale(z,z);o.fillStyle=TONE[s.tone]||'#ffd23e';fit(900,104,s.big||'',900);o.fillText(s.big||'',0,0)}o.restore()}
  if(s.type==='logo'){const k=ease((v-(s.name||1))/.45);if(k>0){o.save();o.globalAlpha=k;o.translate(W/2,1395+(1-k)*80);o.shadowColor='rgba(0,8,30,.5)';o.shadowBlur=34;o.shadowOffsetY=12;o.fillStyle='#fff';rr(o,-400,-95,800,190,52);o.shadowColor='transparent';const lh=130;o.drawImage(logo,-372,-65,lh*logo.width/logo.height,lh);o.fillStyle='#001854';o.font='800 42px Mont';o.fillText('@ailwaysolutions',-215,-6);o.fillStyle='#2f7be0';o.font='700 31px Mont';o.fillText('Follow for one AI trick a day',-215,44);o.restore()}}
  return 1};
window.frame=(f,q=.92)=>{window.draw(f/30);return out.toDataURL('image/jpeg',q)};
window.load=p=>{PLAN=p;const C={'ा':'a','आ':'a','अ':'a','ै':'e','े':'e','ए':'e','ऐ':'e','ि':'i','ी':'i','इ':'i','ई':'i','ो':'o','ौ':'o','ओ':'o','औ':'o','ु':'u','ू':'u','उ':'u','ऊ':'u','प':'p','ब':'p','म':'p','भ':'p','फ':'f','व':'f','त':'d','द':'d','ट':'d','ड':'d','थ':'d','ध':'d','क':'k','ग':'k','ख':'k','घ':'k','ह':'a','स':'s','श':'s','ज':'s','च':'s','न':'n','ल':'n','र':'r','a':'a','e':'e','i':'i','o':'o','u':'u','y':'i','p':'p','b':'p','m':'p','f':'f','v':'f','t':'d','d':'d','k':'k','g':'k','c':'k','s':'s','n':'n','l':'n','r':'r'};
  LIP=(p.lip||[]).map(([a,b,x])=>[a,b,C[String(x).toLowerCase()]]).filter(x=>x[2]);return 1};
(async()=>{await new FontFace('Mont','url(../montserrat.ttf)',{weight:'100 900'}).load().then(f=>document.fonts.add(f));
  logo=new Image();logo.src='logo.png';await logo.decode();shop();room();
  man=await person('Male_Adult_10','m024',0,'#e2bfa6');wom=await person('Female_Adult_05','f005',0,'#d9ad8f');
  await clip(man,'text','m_cell_phone_textmessage');await clip(man,'relax','m_gestic_talk_relaxed_01');await clip(man,'neutral','m_gestic_talk_neutral_02');await clip(wom,'text','f_cell_phone_textmessage');
  ph=phoneObj();big=phoneObj();fg.add(ph,big);window.READY=true})().catch(e=>{window.FAILED=String(e.stack||e);console.log('FAIL '+e.stack)});
