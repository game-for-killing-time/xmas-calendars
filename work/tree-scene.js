import * as THREE from '../assets/vendor/three/three.module.js';
import {OrbitControls} from '../assets/vendor/three/OrbitControls.js';

const board=document.querySelector('#board');
const mount=document.createElement('div');mount.className='tree-stage';
const tools=document.createElement('div');tools.className='tree-tools';
tools.innerHTML='<button type="button" data-tree="view">全景</button><button type="button" data-tree="in" aria-label="放大">＋</button><button type="button" data-tree="out" aria-label="縮小">−</button><label>日子 <select aria-label="選擇卡口"></select></label><button type="button" data-tree="open">開啟卡片</button>';
const hint=document.createElement('p');hint.className='tree-hint';hint.textContent='左右拖曳旋轉 · 上下拖曳平移 · 雙指縮放';
const select=tools.querySelector('select');for(let d=1;d<=25;d++){const o=document.createElement('option');o.value=d;o.textContent=d;select.append(o)} select.value=25;
let renderer;
try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(error){console.warn('3D calendar unavailable; keeping accessible calendar.',error);}
if(renderer){
board.append(mount,hint);mount.append(renderer.domElement);board.classList.add('has-tree');
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.domElement.setAttribute('aria-label','立體聖誕樹，左右拖曳旋轉，上下拖曳平移，雙指縮放。點擊卡片即可開啟。');
const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(40,1,.1,100);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.12;controls.minDistance=2.5;controls.maxDistance=38;controls.minPolarAngle=.35;controls.maxPolarAngle=Math.PI*.64;controls.minAzimuthAngle=-Infinity;controls.maxAzimuthAngle=Infinity;controls.screenSpacePanning=true;controls.mouseButtons.LEFT=-1;controls.touches.ONE=-1;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
scene.add(new THREE.HemisphereLight(0xd4e7ff,0x17241b,2.2));
const key=new THREE.DirectionalLight(0xffe8b7,3.2);key.position.set(-6,13,12);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:13,bottom:-4,near:1,far:40});key.shadow.bias=-.0004;key.shadow.normalBias=.025;scene.add(key);
const rim=new THREE.DirectionalLight(0x91bfff,3);rim.position.set(8,8,-3);scene.add(rim);
const fill=new THREE.DirectionalLight(0xffe4bd,1.2);fill.position.set(4,3,10);scene.add(fill);
const backFill=new THREE.DirectionalLight(0xffe2b3,2.5);backFill.position.set(-4,8,-12);scene.add(backFill);
const tree=new THREE.Group();scene.add(tree);
const mat=(color,metalness=0,roughness=.7)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const needles=document.createElement('canvas');needles.width=512;needles.height=512;const nc=needles.getContext('2d');nc.fillStyle='#718674';nc.fillRect(0,0,512,512);let seed=31;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};for(let k=0;k<7000;k++){let x=random()*512,y=random()*512;nc.strokeStyle=k%2?'#a5b4a1':'#415847';nc.lineWidth=.7;nc.beginPath();nc.moveTo(x,y);nc.lineTo(x+(random()-.5)*12,y+5+random()*12);nc.stroke()}const bump=new THREE.CanvasTexture(needles);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(4,2);
const green=mat('#183e2d'),gold=mat('#c69a50',.68,.3),darkGold=mat('#705025',.5,.42),snow=mat('#e7edf0',0,.9),wood=mat('#422719');
function mesh(geo,material,parent=tree){const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const trunk=mesh(new THREE.CylinderGeometry(.42,.6,1.5,20),wood);trunk.position.y=.65;
const base=mesh(new THREE.CylinderGeometry(5.5,5.8,.22,96),snow);base.position.y=.12;
const tiers=Array.from({length:9},(_,i)=>({y:.55+i*1.02,r:5.15-i*.43,h:i===8?2.9:2.65}));
// Sculpted bough edges, with radial ridges and a hanging, scalloped hem.
for(let t=0;t<tiers.length;t++){
 const {y,r,h}=tiers[t],geo=new THREE.ConeGeometry(r,h,96,12);const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),localY=p.getY(i),level=(h/2-localY)/h;const ridges=1+.035*Math.sin(a*24)+.012*Math.sin(a*47);p.setXYZ(i,x*ridges,localY-.12*Math.pow(level,7)*(1+Math.sin(a*24)),z*ridges)}
 geo.computeVertexNormals();const b=mesh(geo,mat(['#173c2c','#1b4531','#205038','#25553b','#2a5c40'][t%5]));b.position.y=y+h/2;b.material.bumpMap=bump;b.material.bumpScale=.055;
 // Needle clusters around the lower hem give the tree a textured silhouette.
 const needleGeo=new THREE.ConeGeometry(.07,.24,7);for(let n=0;n<72;n++){const a=n/72*Math.PI*2,tip=mesh(needleGeo,green);tip.position.set(Math.sin(a)*(r-.13),y+.16+Math.sin(n*2)*.05,Math.cos(a)*(r-.13));tip.rotation.z=Math.sin(a)*.45;tip.rotation.x=Math.cos(a)*.45;}
}
function surfaceRadius(y){return Math.max(...tiers.map(t=>y>=t.y&&y<=t.y+t.h?t.r*(1-(y-t.y)/t.h):0));}
const sprayCount=tiers.length*360;
const sprays=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.43,5),green,sprayCount);
const flakes=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),snow,tiers.length*45);
const dummy=new THREE.Object3D();let si=0,fi=0;
for(const t of tiers){for(let n=0;n<360;n++){const a=n/360*Math.PI*2,r=t.r*(.93+random()*.08),yy=t.y+.05+random()*.25;dummy.position.set(Math.sin(a)*r,yy,Math.cos(a)*r);dummy.rotation.set(Math.cos(a)*1.2,0,-Math.sin(a)*1.2);dummy.scale.set(1,1+random()*.6,1);dummy.updateMatrix();sprays.setMatrixAt(si++,dummy.matrix);
 if(n%8===0){dummy.position.y+=.17;dummy.rotation.set(0,a,0);dummy.scale.set(.20,.035,.09);dummy.updateMatrix();flakes.setMatrixAt(fi++,dummy.matrix);}}
}
sprays.castShadow=true;sprays.receiveShadow=true;flakes.receiveShadow=true;tree.add(sprays,flakes);
// Warm festoon lights follow the boughs; emitted color is restrained, not a bloom veil.
const bulbGeo=new THREE.SphereGeometry(.045,8,6),bulbMat=new THREE.MeshStandardMaterial({color:0xffd589,emissive:0xffa72c,emissiveIntensity:3});
for(const t of tiers){const pts=[];for(let n=0;n<=120;n++){const a=n/120*Math.PI*2,y=t.y+.43+.10*Math.cos(a*5),r=surfaceRadius(y)+.07;pts.push(new THREE.Vector3(Math.sin(a)*r,y,Math.cos(a)*r));if(n%4===0){const bulb=mesh(bulbGeo,bulbMat);bulb.position.copy(pts.at(-1));}}const wire=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.015,4,false),darkGold);wire.castShadow=false;}
const starShape=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.24:.58;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?starShape.lineTo(x,y):starShape.moveTo(x,y)}starShape.closePath();const star=mesh(new THREE.ExtrudeGeometry(starShape,{depth:.16,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.06,bevelThickness:.05}),gold);star.position.set(0,11.75,0);
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),targets=[],doors=new Map();
function arch(w,h){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h*.76);s.bezierCurveTo(w*.46,h*.9,w*.22,h,0,h);s.bezierCurveTo(-w*.22,h,-w*.46,h*.9,-w/2,h*.76);s.closePath();return s}
function solid(w,h,depth,material,parent){return mesh(new THREE.ExtrudeGeometry(arch(w,h),{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.025,curveSegments:20}),material,parent)}
function ring(w,h,margin,depth,material,parent){const s=arch(w,h),inner=arch(w-margin*2,h-margin*2);const points=inner.getPoints(48).map(p=>new THREE.Vector2(p.x,p.y+margin));s.holes.push(new THREE.Path(points));return mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:3,bevelSize:.025,bevelThickness:.025,curveSegments:20}),material,parent)}
function faceTexture(day,color){const c=document.createElement('canvas');c.width=384;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,320,512);g.addColorStop(0,color);g.addColorStop(.42,'#123b2b');g.addColorStop(1,'#061c15');x.fillStyle=g;x.fillRect(0,0,384,512);const light=x.createRadialGradient(80,60,0,100,100,380);light.addColorStop(0,'#ffffff25');light.addColorStop(1,'#00000000');x.fillStyle=light;x.fillRect(0,0,384,512);x.fillStyle='#f4d99b';x.shadowColor='#020b07';x.shadowBlur=6;x.shadowOffsetY=3;x.font='bold 136px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText(day,192,275);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex}
let day=1;
const rows=[
 {y:.4,n:1,w:.79,gap:1.25,h:.9},
 {y:1.4,n:3,w:.8,gap:2.1,h:.9},
 {y:2.4,n:3,w:.8,gap:2.3,h:.9},
 {y:3.4,n:4,w:.8,gap:1.65,h:.9},
 {y:4.4,n:4,w:.78,gap:1.42,h:.9},
 {y:5.4,n:3,w:.8,gap:1.65,h:.9},
 {y:6.4,n:3,w:.8,gap:1.3,h:.9},
 {y:7.4,n:3,w:.8,gap:1.05,h:.9},
 {y:8.6,n:1,w:1.85,gap:1,h:2.15}];
for(const row of rows)for(let i=0;i<row.n;i++,day++){
 const level=rows.indexOf(row),offset=row.n>1?(i%2?-.10:.10):0,y=row.y+offset;
 const angle=day===25||day===1?0:(i/row.n*Math.PI*2+level*.72);
 const r=Math.max(...Array.from({length:25},(_,k)=>surfaceRadius(y-.05+k*(row.h+.1)/24)))*1.10;
 const group=new THREE.Group();group.position.set(Math.sin(angle)*(r+.05),y,Math.cos(angle)*(r+.05));group.rotation.y=angle;group.userData.day=day;tree.add(group);
 const w=row.w,h=row.h;
 solid(w+.16,h+.12,.10,green,group).position.set(0,-.06,-.06);
 solid(w,h,.09,mat('#020e09'),group);
 ring(w,h,.08,.23,darkGold,group).position.z=.02;
 ring(w+.015,h+.015,.045,.045,gold,group).position.z=.25;
 const faceGeo=new THREE.ShapeGeometry(arch(w-.17,h-.16),32);const p=faceGeo.attributes.position,uv=faceGeo.attributes.uv;for(let k=0;k<p.count;k++)uv.setXY(k,(p.getX(k)+(w-.17)/2)/(w-.17),p.getY(k)/(h-.16));
 const face=mesh(faceGeo,new THREE.MeshStandardMaterial({map:faceTexture(day,day===25?'#47694b':'#36624b'),roughness:.46,metalness:.12}),group);face.receiveShadow=false;face.position.set(0,.08,.16);face.userData.day=day;targets.push(face);
 ring(w-.14,h-.13,.014,.018,gold,group).position.set(0,.065,.19);
 if(day===25){
 const knob=mesh(new THREE.SphereGeometry(.07,16,12),gold,group);knob.position.set(w*.36,h*.43,.24);
 for(const sign of [-1,1]){const column=mesh(new THREE.CylinderGeometry(.055,.075,h*.68,12),gold,group);column.position.set(sign*(w*.5+.035),h*.34,.29);}
 const crest=mesh(new THREE.SphereGeometry(.12,16,12),gold,group);crest.scale.set(.6,1.5,.5);crest.position.set(0,h+.05,.29);
}
doors.set(day,{group,face,height:h,angle,radius:r+.05});
}
// Small red baubles between boughs; keep all numbered entrances unobstructed.
for(let i=0;i<24;i++){const y=1.6+(i%5)*1.55,a=(i*2.39996),r=surfaceRadius(y)+.05;const b=mesh(new THREE.SphereGeometry(.11,14,10),mat(i%3?'#9d2736':'#d1a34c',.55,.24));b.position.set(Math.sin(a)*r,y,Math.cos(a)*r)}
let full=false,tween=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pendingRotation=0,pendingPan=0,lastFrame=0,coastRotation=0,coastPan=0;
const dragOffset=new THREE.Vector3(),dragAxis=new THREE.Vector3(0,1,0);
const coastDecayMs=420;
let zoomTarget=null,zoomVelocity=0;
const zoomOffset=new THREE.Vector3();
function requestZoom(factor){
 zoomVelocity=0;
 stopDragMotion();tween=null;
 zoomTarget=THREE.MathUtils.clamp((zoomTarget??camera.position.distanceTo(controls.target))*factor,controls.minDistance,controls.maxDistance);
 if(reduced.matches)smoothZoom(0);
}
function smoothZoom(dt){
 if(reduced.matches)zoomVelocity=0;
 if(zoomVelocity){
  const decay=Math.exp(-dt/300);
  const target=(zoomTarget??camera.position.distanceTo(controls.target))*Math.exp(zoomVelocity*300*(1-decay));
  zoomTarget=THREE.MathUtils.clamp(target,controls.minDistance,controls.maxDistance);
  zoomVelocity*=decay;
  if(Math.abs(zoomVelocity)<.000005||target!==zoomTarget)zoomVelocity=0;
 }
 if(zoomTarget===null)return;
 const distance=camera.position.distanceTo(controls.target);
 const next=reduced.matches?zoomTarget:THREE.MathUtils.lerp(distance,zoomTarget,1-Math.exp(-dt/130));
 const settled=Math.abs(next-zoomTarget)<.001;
 zoomOffset.copy(camera.position).sub(controls.target).setLength(settled?zoomTarget:next);
 camera.position.copy(controls.target).add(zoomOffset);
 if(settled&&!zoomVelocity)zoomTarget=null;
}
function stopDragMotion(){pendingRotation=0;pendingPan=0;coastRotation=0;coastPan=0;}
function smoothDrag(dt){
 // Integrate exponential friction in elapsed time, independent of refresh rate.
 if(reduced.matches){coastRotation=0;coastPan=0;}
 const friction=Math.exp(-dt/coastDecayMs);
 pendingRotation+=coastRotation*coastDecayMs*(1-friction);
 pendingPan+=coastPan*coastDecayMs*(1-friction);
 coastRotation*=friction;coastPan*=friction;
 if(Math.abs(coastRotation)<.00001)coastRotation=0;
 if(Math.abs(coastPan)<.00003)coastPan=0;
 const blend=reduced.matches?1:1-Math.exp(-dt/65);
 const angle=pendingRotation*blend,pan=pendingPan*blend;
 pendingRotation-=angle;pendingPan-=pan;
 if(Math.abs(pendingRotation)<.00001)pendingRotation=0;
 if(Math.abs(pendingPan)<.00001)pendingPan=0;
 if(angle){dragOffset.copy(camera.position).sub(controls.target).applyAxisAngle(dragAxis,angle);camera.position.copy(controls.target).add(dragOffset);}
 if(pan){const nextY=THREE.MathUtils.clamp(controls.target.y+pan,.5,11.5);camera.position.y+=nextY-controls.target.y;controls.target.y=nextY;if(nextY===.5||nextY===11.5){pendingPan=0;coastPan=0;}}
}
function moveTo(pos,target){zoomVelocity=0;zoomTarget=null;stopDragMotion();if(reduced.matches){camera.position.copy(pos);controls.target.copy(target);controls.update();}else tween={at:performance.now(),from:camera.position.clone(),to:pos,old:controls.target.clone(),target};}
function near(d=Number(select.value)){const entry=doors.get(d);if(!entry)return;const y=entry.group.position.y+entry.height*.52;const distance=entry.radius+(d===25?7:4.5);const target=new THREE.Vector3(0,y,0);moveTo(new THREE.Vector3(Math.sin(entry.angle)*distance,y+.15,Math.cos(entry.angle)*distance),target);full=false;tools.querySelector('[data-tree="view"]').textContent='全景';}
function overview(){const aspect=mount.clientWidth/mount.clientHeight;const distance=Math.max(22,4+6.2/(Math.tan(THREE.MathUtils.degToRad(20))*aspect));moveTo(new THREE.Vector3(.6,6,distance),new THREE.Vector3(0,5.8,0));full=true;tools.querySelector('[data-tree="view"]').textContent='返回近景';}
select.onchange=()=>near();
function open(d){zoomVelocity=0;zoomTarget=null;stopDragMotion();select.value=d;window.dispatchEvent(new CustomEvent('tree-open-day',{detail:d}));}
tools.onclick=e=>{const a=e.target.dataset.tree;if(a==='view')full?near():overview();if(a==='in'||a==='out')requestZoom(a==='in'?.8:1.25);if(a==='open')open(Number(select.value));};
function hit(e){const b=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,camera);const first=ray.intersectObjects(tree.children,true)[0]?.object;if(!first)return;let item=first;while(item&&item!==tree){if(item.userData.day)return item;item=item.parent;}}
// Track touch separation; OrbitControls continues two-finger pan only during a pinch.
const pinchTouches=new Map();let pinchDistance=null,pinchZoomEnabled=null,pinchVelocity=0,pinchTime=0;
function touchDistance(){
 if(pinchTouches.size!==2)return null;
 const [a,b]=pinchTouches.values();return Math.hypot(a.x-b.x,a.y-b.y);
}
renderer.domElement.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 pinchVelocity=0;pinchTime=e.timeStamp;
 pinchTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinchTouches.size>=2){
  if(pinchZoomEnabled===null)pinchZoomEnabled=controls.enableZoom;
  controls.enableZoom=false;
 }
 pinchDistance=touchDistance();
},{capture:true});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!pinchTouches.has(e.pointerId))return;
 pinchTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const distance=touchDistance();
 if(distance>2&&pinchDistance>2){
  const factor=pinchDistance/distance,elapsed=Math.max(8,e.timeStamp-pinchTime);
  const sample=THREE.MathUtils.clamp(Math.log(factor)/elapsed,-.002,.002);
  pinchVelocity+=(sample-pinchVelocity)*(1-Math.exp(-elapsed/45));
  requestZoom(factor);
 }else pinchVelocity=0;
 pinchTime=e.timeStamp;
 pinchDistance=distance;
},{capture:true});
function endPinch(e){
 const wasPinching=pinchTouches.size===2;
 if(!pinchTouches.delete(e.pointerId))return;
 if(wasPinching&&e.type==='pointerup'&&!reduced.matches){
  const age=Math.max(0,e.timeStamp-pinchTime);
  zoomVelocity=age<100?THREE.MathUtils.clamp(pinchVelocity*Math.exp(-age/70),-.0008,.0008):0;
 }
 pinchVelocity=0;
 pinchDistance=touchDistance();
 if(pinchTouches.size<2&&pinchZoomEnabled!==null){controls.enableZoom=pinchZoomEnabled;pinchZoomEnabled=null;}
 if(e.type==='pointercancel'){zoomVelocity=0;zoomTarget=null;}
}
renderer.domElement.addEventListener('pointerup',endPinch,{capture:true});
renderer.domElement.addEventListener('pointercancel',endPinch,{capture:true});
let down=null;const pointers=new Set();let multiTouch=false;
renderer.domElement.addEventListener('pointerdown',e=>{zoomVelocity=0;zoomTarget=null;stopDragMotion();tween=null;pointers.add(e.pointerId);if(pointers.size>1)multiTouch=true;down={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,axis:null,primary:e.button===0,lastTime:e.timeStamp,velocity:0};});
renderer.domElement.addEventListener('pointerup',e=>{if(!multiTouch&&down&&down.primary&&down.axis&&e.pointerId===down.id&&!reduced.matches){
 const age=Math.max(0,e.timeStamp-down.lastTime),v=age<100?down.velocity*Math.exp(-age/70):0;
 if(down.axis==='rotate')coastRotation=THREE.MathUtils.clamp(v,-.0025,.0025);
 else coastPan=THREE.MathUtils.clamp(v,-.007,.007);
 }if(!multiTouch&&down&&e.pointerId===down.id&&!down.axis&&down.primary&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6){const target=hit(e);if(target)open(target.userData.day)}pointers.delete(e.pointerId);if(!pointers.size)multiTouch=false;down=null;});
renderer.domElement.addEventListener('pointercancel',e=>{stopDragMotion();pointers.delete(e.pointerId);if(!pointers.size)multiTouch=false;down=null;});
// Lock a one-pointer gesture to its initial dominant direction.
renderer.domElement.addEventListener('pointermove',e=>{
 if(down&&down.primary&&e.pointerId===down.id&&!multiTouch&&pointers.size===1){
  const totalX=e.clientX-down.x,totalY=e.clientY-down.y;
  if(!down.axis&&Math.hypot(totalX,totalY)>=6)down.axis=Math.abs(totalX)>=Math.abs(totalY)?'rotate':'pan';
  if(down.axis){
   const dx=e.clientX-down.lastX,dy=e.clientY-down.lastY,height=Math.max(1,renderer.domElement.clientHeight);
   const elapsed=Math.max(8,e.timeStamp-down.lastTime);let movement=0;
   if(down.axis==='rotate'){
    movement=-dx*2*Math.PI/height*.8;pendingRotation+=movement;
   }else{
    const units=2*camera.position.distanceTo(controls.target)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/height;
    movement=dy*units;
    pendingPan=THREE.MathUtils.clamp(controls.target.y+pendingPan+dy*units,.5,11.5)-controls.target.y;
   }
   const weight=1-Math.exp(-elapsed/40);down.velocity+=(movement/elapsed-down.velocity)*weight;down.lastTime=e.timeStamp;
   down.lastX=e.clientX;down.lastY=e.clientY;
  }
 }
 renderer.domElement.style.cursor=down?'grabbing':hit(e)?'pointer':'grab';
});
// Capture wheel zoom before OrbitControls applies its immediate distance change.
renderer.domElement.addEventListener('wheel',e=>{
 e.preventDefault();e.stopImmediatePropagation();
 const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?renderer.domElement.clientHeight:1);
 requestZoom(Math.exp(THREE.MathUtils.clamp(pixels*(e.ctrlKey?.004:.0015),-.45,.45)));
},{passive:false,capture:true});
// Render only while visible. Keep a frame behind the translucent card dialog.
const observer=new ResizeObserver(()=>{const w=mount.clientWidth,h=mount.clientHeight;if(w&&h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();if(full)overview();}});observer.observe(mount);
camera.position.set(0,3,10);near(25);
function frame(now){requestAnimationFrame(frame);const dt=lastFrame?Math.min(now-lastFrame,50):16.67;lastFrame=now;if(document.hidden||!document.body.classList.contains('view-board')){zoomVelocity=0;zoomTarget=null;stopDragMotion();return;}if(!tween){smoothDrag(dt);smoothZoom(dt);}if(tween){const f=Math.min(1,(now-tween.at)/650),s=f*f*(3-2*f);const a=new THREE.Spherical().setFromVector3(tween.from.clone().sub(tween.old)),b=new THREE.Spherical().setFromVector3(tween.to.clone().sub(tween.target));let delta=b.theta-a.theta;delta=Math.atan2(Math.sin(delta),Math.cos(delta));controls.target.lerpVectors(tween.old,tween.target,s);camera.position.setFromSpherical(new THREE.Spherical(THREE.MathUtils.lerp(a.radius,b.radius,s),THREE.MathUtils.lerp(a.phi,b.phi,s),a.theta+delta*s)).add(controls.target);if(f===1)tween=null;}controls.target.x=THREE.MathUtils.clamp(controls.target.x,-5.5,5.5);controls.target.y=THREE.MathUtils.clamp(controls.target.y,.5,11.5);controls.target.z=THREE.MathUtils.clamp(controls.target.z,-5.5,5.5);controls.update();renderer.render(scene,camera);}requestAnimationFrame(frame);
function markOpened(d){const entry=doors.get(d);if(entry)entry.face.material.emissive.setHex(0x102515);const option=select.querySelector('option[value="'+d+'"]');if(option)option.textContent=d+' ✓';}
window.addEventListener('calendar-reset',()=>{for(const [d,entry] of doors){entry.face.material.emissive.setHex(0x000000);const option=select.querySelector('option[value="'+d+'"]');if(option)option.textContent=String(d);}});
document.querySelectorAll('.door-slot.open').forEach(slot=>markOpened(Number(slot.dataset.day)));
window.addEventListener('calendar-opened',e=>{markOpened(e.detail);if(document.body.classList.contains('view-board'))tools.querySelector('[data-tree="open"]').focus({preventScroll:true});});
}




