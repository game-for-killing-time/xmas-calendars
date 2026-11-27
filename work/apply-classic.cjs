const fs=require('fs');
let j=fs.readFileSync('work/photo-viewer.js','utf8');
j=j.replace("photographer:'攝影師姓名'","photographer:'攝影師的名字'");
j=j.replace("heading.innerHTML='<strong></strong>';", "heading.innerHTML='<strong>25</strong><span aria-hidden=\"true\">─ ✧ ─</span>';");
j=j.replace("glare.className='photo-glare'", "glare.className='card__glare'").replace("sheen.className='collector-sheen'","sheen.className='card__shine'");
j=j.replace("const front=inner.querySelector('.photo-front');", "const front=inner.querySelector('.photo-front');\n front.querySelectorAll('.photo-card-heading,.photo-credit,.card__shine,.card__glare').forEach(el=>el.remove());");
j=j.replace("heading.querySelector('strong').textContent=meta.title;credit.textContent='攝影：'+meta.photographer;", "credit.textContent=meta.photographer==='攝影師姓名'?'攝影師的名字':meta.photographer;");
j=j.replace("stage.style.setProperty('--light',pose.light);", "stage.style.setProperty('--pointer-x',pose.x+'%');stage.style.setProperty('--pointer-y',pose.y+'%');stage.style.setProperty('--pointer-from-left',pose.x/100);stage.style.setProperty('--pointer-from-top',pose.y/100);stage.style.setProperty('--pointer-from-center',Math.min(1,Math.hypot(pose.x-50,pose.y-50)/70));\n  stage.style.setProperty('--light',pose.light);");
fs.writeFileSync('work/photo-viewer.js',j);
let c=fs.readFileSync('assets/vendor/pokemon-cards-css/cosmos-holo.css','utf8');
c=c.replaceAll('.card[data-rarity="rare holo cosmos"]','.photo-front').replaceAll('url("./','url("assets/vendor/pokemon-cards-css/');
fs.writeFileSync('work/photo-cosmos.css','/* Adapted from Simon Goellner Cosmos, GPL-3.0; see assets/vendor/pokemon-cards-css/SOURCE.md and LICENSE. */\n'+c);
let b=fs.readFileSync('work/integrate-house.cjs','utf8');
b=b.replace("s=require('./sequential-chalet.cjs')(s);",`s=require('./sequential-chalet.cjs')(s);
s=s.replace('</style>',fs.readFileSync('work/photo-cosmos.css','utf8')+'\\n'+fs.readFileSync('work/photo-classic.css','utf8')+'</style>');
s=s.replace('build();\\nconst params', \`build();
 document.querySelectorAll('.photo-front').forEach(front=>{
 const heading=document.createElement('header');heading.className='photo-card-heading';heading.innerHTML='<strong>25</strong><span aria-hidden="true">─ ✧ ─</span>';front.append(heading);
 const credit=document.createElement('div');credit.className='photo-credit';credit.textContent='攝影師的名字';
 try{const meta=JSON.parse(localStorage.getItem('christmas-photo-card-25-meta'));if(meta&&meta.photographer&&meta.photographer!=='攝影師姓名')credit.textContent=meta.photographer;}catch{}
 front.querySelector('.card-caption').append(credit);
 for(const name of ['card__shine','card__glare']){const layer=document.createElement('div');layer.className=name;front.append(layer);}
 });
const params\`);`);
b=b.replace("s.replaceAll('src=\"assets/cards/2026/25.png\"','src=\"../assets/cards/2026/25.png\"')", "s.replaceAll('src=\"assets/cards/2026/25.png\"','src=\"../assets/cards/2026/25.png\"').replaceAll('url(\"assets/vendor/','url(\"../assets/vendor/')");
fs.writeFileSync('work/integrate-house.cjs',b);
if(!fs.existsSync('assets/cards/2026/25.png'))fs.copyFileSync('outputs/christmas-photo.png','assets/cards/2026/25.png');
