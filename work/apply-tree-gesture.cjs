const fs=require('fs');let s=fs.readFileSync('work/tree-scene.js','utf8');
s=s.replace('<button type="button" data-tree="mode" aria-pressed="true">平移</button>','');
s=s.replace('拖曳 360° 環繞 · 雙指縮放 · 選日子直達','左右拖曳旋轉 · 上下拖曳平移 · 雙指縮放');
s=s.replace('controls.mouseButtons.LEFT=THREE.MOUSE.ROTATE;controls.touches.ONE=THREE.TOUCH.ROTATE;','controls.mouseButtons.LEFT=-1;controls.touches.ONE=-1;');
s=s.replace('let full=false,tween=null,rotating=true;', 'let full=false,tween=null;');
const start=s.indexOf("if(a==='mode')"),end=s.indexOf("if(a==='in'",start);s=s.slice(0,start)+s.slice(end);
s=s.replace("down={x:e.clientX,y:e.clientY,id:e.pointerId};", "down={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,axis:null,primary:e.button===0};");
s=s.replace("Math.hypot(e.clientX-down.x,e.clientY-down.y)<6", "!down.axis&&down.primary&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6");
s=s.replace("renderer.domElement.addEventListener('pointermove',e=>{renderer.domElement.style.cursor=hit(e)?'pointer':down?'grabbing':'grab'});",`// Lock a one-pointer gesture to its initial dominant direction. OrbitControls retains wheel/two-finger zoom.
renderer.domElement.addEventListener('pointermove',e=>{
 if(down&&down.primary&&e.pointerId===down.id&&!multiTouch&&pointers.size===1){
  const totalX=e.clientX-down.x,totalY=e.clientY-down.y;
  if(!down.axis&&Math.hypot(totalX,totalY)>=6)down.axis=Math.abs(totalX)>=Math.abs(totalY)?'rotate':'pan';
  if(down.axis){
   const dx=e.clientX-down.lastX,dy=e.clientY-down.lastY,height=Math.max(1,renderer.domElement.clientHeight);
   if(down.axis==='rotate'){
    const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),-dx*2*Math.PI/height);camera.position.copy(controls.target).add(offset);
   }else{
    const units=2*camera.position.distanceTo(controls.target)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/height;
    const nextY=THREE.MathUtils.clamp(controls.target.y+dy*units,.5,11.5),delta=nextY-controls.target.y;
    controls.target.y=nextY;camera.position.y+=delta;
   }
   controls.update();
  }
  down.lastX=e.clientX;down.lastY=e.clientY;
 }
 renderer.domElement.style.cursor=down?.axis?'grabbing':hit(e)?'pointer':'grab';
});`);
fs.writeFileSync('work/tree-scene.js',s);
let b=fs.readFileSync('work/integrate-house.cjs','utf8').replaceAll('crown-360-v2','crown-gesture-v1');fs.writeFileSync('work/integrate-house.cjs',b);
