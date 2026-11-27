const fs=require('fs');let s=fs.readFileSync('work/integrate-house.cjs','utf8');s=s.replace("new Function(s.match",`s=s.replace('</style>',fs.readFileSync('work/tree-scene.css','utf8')+'</style>');
s=s.replace('</body>','<script type="module" src="work/tree-scene.js"></script></body>');
s=s.replace('makeSnow();',"window.addEventListener('tree-open-day',e=>{if(Number.isInteger(e.detail)&&e.detail>=1&&e.detail<=25)onDoorClick(e.detail);});\\nmakeSnow();");
new Function(s.match`);s=s.replace(".replaceAll('url(\"assets/vendor/','url(\"../assets/vendor/')", ".replaceAll('url(\"assets/vendor/','url(\"../assets/vendor/').replaceAll('src=\"work/tree-scene.js\"','src=\"../work/tree-scene.js\"')");fs.writeFileSync('work/integrate-house.cjs',s);
