const fs=require('fs');const p='work/tree-scene.js';let s=fs.readFileSync(p,'utf8');
s=s.replace('select.value=24','select.value=25');
s=s.replace("const tiers=[{y:1.05,r:5,h:3.2},{y:2.65,r:4.25,h:3},{y:4.25,r:3.4,h:2.8},{y:5.85,r:2.5,h:2.6},{y:7.45,r:1.55,h:2.5}];", "const tiers=Array.from({length:9},(_,i)=>({y:.55+i*1.02,r:5.15-i*.43,h:i===8?2.9:2.65}));");
s=s.replace("['#173c2c','#1b4531','#205038','#25553b','#2a5c40'][t]", "['#173c2c','#1b4531','#205038','#25553b','#2a5c40'][t%5]");
s=s.replace("star.position.set(0,10.05,0)","star.position.set(0,11.75,0)");
const start=s.indexOf('const rows=['),end=s.indexOf('for(const row of rows)',start);
s=s.slice(0,start)+`const rows=[
 {y:.4,n:1,w:.79,gap:1.25,h:.9},
 {y:1.4,n:3,w:.8,gap:2.1,h:.9},
 {y:2.4,n:3,w:.8,gap:2.3,h:.9},
 {y:3.4,n:4,w:.8,gap:1.65,h:.9},
 {y:4.4,n:4,w:.78,gap:1.42,h:.9},
 {y:5.4,n:3,w:.8,gap:1.65,h:.9},
 {y:6.4,n:3,w:.8,gap:1.3,h:.9},
 {y:7.4,n:3,w:.8,gap:1.05,h:.9},
 {y:8.6,n:1,w:1.85,gap:1,h:2.15}];
`+s.slice(end);
s=s.replace("const x=(i-(row.n-1)/2)*row.gap,r=surfaceRadius(row.y-.04)*1.055", "const offset=row.n>1?(i%2?-.07:.07):0,y=row.y+offset;const x=(i-(row.n-1)/2)*row.gap,r=Math.max(surfaceRadius(y-.04),surfaceRadius(y+.2))*1.06");
s=s.replace('group.position.set(x,row.y,z-.05)','group.position.set(x,y,z+.04)');
s=s.replace('const w=row.w,h=1.18','const w=row.w,h=row.h');
s=s.replace("day===25?'#81452c':'#36624b'", "day===25?'#47694b':'#36624b'");
s=s.replace('doors.set(day,{group,face});',`if(day===25){
 const knob=mesh(new THREE.SphereGeometry(.07,16,12),gold,group);knob.position.set(w*.36,h*.43,.24);
 for(const sign of [-1,1]){const column=mesh(new THREE.CylinderGeometry(.055,.075,h*.68,12),gold,group);column.position.set(sign*(w*.5+.035),h*.34,.29);}
 const crest=mesh(new THREE.SphereGeometry(.12,16,12),gold,group);crest.scale.set(.6,1.5,.5);crest.position.set(0,h+.05,.29);
}
doors.set(day,{group,face,height:h});`);
s=s.replace('new THREE.Vector3(0,.6,.15)', 'new THREE.Vector3(0,entry.height*.52,.15)');
s=s.replace('new THREE.Vector3(.25,.25,5.3)', 'new THREE.Vector3(.15,.15,d===25?7:4.5)');
s=s.replace('Math.max(19,4+5.8/', 'Math.max(22,4+6.2/');
s=s.replace('new THREE.Vector3(1,5.5,distance),new THREE.Vector3(0,5,0)', 'new THREE.Vector3(.6,6,distance),new THREE.Vector3(0,5.8,0)');
s=s.replace('near(24)', 'near(25)');s=s.replace('controls.target.y,.5,10','controls.target.y,.5,11.5');
// Dense instanced evergreen tips and small snow deposits soften the geometric boughs.
const at=s.indexOf('// Warm festoon lights');
s=s.slice(0,at)+`const sprayCount=tiers.length*360;
const sprays=new THREE.InstancedMesh(new THREE.ConeGeometry(.055,.43,5),green,sprayCount);
const flakes=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),snow,tiers.length*45);
const dummy=new THREE.Object3D();let si=0,fi=0;
for(const t of tiers){for(let n=0;n<360;n++){const a=n/360*Math.PI*2,r=t.r*(.93+random()*.08),yy=t.y+.05+random()*.25;dummy.position.set(Math.sin(a)*r,yy,Math.cos(a)*r);dummy.rotation.set(Math.cos(a)*1.2,0,-Math.sin(a)*1.2);dummy.scale.set(1,1+random()*.6,1);dummy.updateMatrix();sprays.setMatrixAt(si++,dummy.matrix);
 if(n%8===0){dummy.position.y+=.17;dummy.rotation.set(0,a,0);dummy.scale.set(.20,.035,.09);dummy.updateMatrix();flakes.setMatrixAt(fi++,dummy.matrix);}}
}
sprays.castShadow=true;sprays.receiveShadow=true;flakes.receiveShadow=true;tree.add(sprays,flakes);
`+s.slice(at);
fs.writeFileSync(p,s);
