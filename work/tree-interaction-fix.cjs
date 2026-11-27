const fs=require('fs');let s=fs.readFileSync('work/tree-scene.js','utf8');
s=s.replace('let down=null;', 'let down=null;const pointers=new Set();let multiTouch=false;');
s=s.replace("tween=null;down={x:e.clientX,y:e.clientY,id:e.pointerId};", "tween=null;pointers.add(e.pointerId);if(pointers.size>1)multiTouch=true;down={x:e.clientX,y:e.clientY,id:e.pointerId};");
s=s.replace("if(down&&e.pointerId===down.id", "if(!multiTouch&&down&&e.pointerId===down.id");
s=s.replace("open(target.userData.day)}down=null;", "open(target.userData.day)}pointers.delete(e.pointerId);if(!pointers.size)multiTouch=false;down=null;");
s=s.replace("addEventListener('pointercancel',()=>down=null)", "addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);if(!pointers.size)multiTouch=false;down=null;})");
s=s.replace("window.addEventListener('calendar-opened',e=>{const entry=doors.get(e.detail);if(entry)entry.face.material.emissive.setHex(0x102515)});",`function markOpened(d){const entry=doors.get(d);if(entry)entry.face.material.emissive.setHex(0x102515);const option=select.querySelector('option[value="'+d+'"]');if(option)option.textContent=d+' ✓';}
document.querySelectorAll('.door-slot.open').forEach(slot=>markOpened(Number(slot.dataset.day)));
window.addEventListener('calendar-opened',e=>{markOpened(e.detail);if(document.body.classList.contains('view-board'))tools.querySelector('[data-tree="open"]').focus({preventScroll:true});});`);
fs.writeFileSync('work/tree-scene.js',s);
