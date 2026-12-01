const fs=require('fs');
let s=fs.readFileSync('index-new.html','utf8');
let reveal=fs.readFileSync('work/first-open.js','utf8');
reveal=reveal.replace("'xmas-cal-2026-photo-preview-v1'", "'xmas-cal-2026-opened'");
reveal=reveal.replace("return new Set(Array.isArray(data) ? data.filter(d => Number.isInteger(d) && d >= 1 && d <= 25) : []);",`const prior = new URLSearchParams(location.search).has('qa') ? [] : JSON.parse(localStorage.getItem('xmas-cal-2026-photo-preview-v1') || '[]');
    return new Set([...(Array.isArray(data)?data:[]),...(Array.isArray(prior)?prior:[])].filter(d=>Number.isInteger(d)&&d>=1&&d<=25));`);
reveal=reveal.replace("hold ? '關閉 · 返回日曆' : '返回卡列'", "currentView === 'board' ? '關閉 · 返回月曆' : '關閉 · 返回卡列'");
reveal=reveal.replace("card.tabIndex = -1;\n    card.focus({preventScroll:true});",`syncOpenedUI(day.d,true);
    const target=currentView==='board'?doorGrid.querySelector('[data-day="'+day.d+'"]'):card;
    target.tabIndex=0;target.focus({preventScroll:true});`);
reveal=reveal.replace('  dialog.showModal();','  dialog.showModal();\n  if(hasPhotoCard(day.d))setupPhotoViewer(dialog,day);');
const photoDays=fs.readdirSync('assets/cards/2026').filter(name=>/^(0[1-9]|1[0-9]|2[0-5])\.png$/.test(name)).map(name=>Number(name.slice(0,2))).sort((a,b)=>a-b);
const photoVersions=Object.fromEntries(photoDays.map(day=>[day,require('crypto').createHash('sha256').update(fs.readFileSync('assets/cards/2026/'+String(day).padStart(2,'0')+'.png')).digest('hex').slice(0,12)]));
const photoViewer=fs.readFileSync('work/photo-viewer.js','utf8').replace('const PHOTO_CARD_DAYS = [];',`const PHOTO_CARD_DAYS = ${JSON.stringify(photoDays)};`);
s=s.replace('const DAYS = [',photoViewer+'\n'+reveal+'\nconst DAYS = [');
s=s.replace('let opened = new Set(JSON.parse(localStorage.getItem("xmas-cal-2026-opened") || "[]"));','let opened = loadPreviewOpened();');
s=s.replace('localStorage.setItem("xmas-cal-2026-opened",','localStorage.setItem(PREVIEW_KEY,');
s=s.replace(/function onDoorClick\(dayNum\) \{[\s\S]*?\n\}/,`function onDoorClick(dayNum) {
 if(revealActive || !isDayUnlocked(dayNum))return;
 const index=DAYS.findIndex(d=>d.d===dayNum);if(index<0)return;
 syncOpenedUI(dayNum,true);
 revealFirstOpen(index,{replay:true,hold:true});
}`);
s=s.replace(/function toggleFlip\(index\) \{[\s\S]*?\n\}/,`function toggleFlip(index) { revealFirstOpen(index,{replay:true,hold:true}); }`);
s=s.replace('  else opened.delete(dayNum);','  else return;');
s=s.replace('slot.querySelector(".door").addEventListener("keydown", (e) => {','slot.tabIndex=0; slot.setAttribute("role","button"); slot.setAttribute("aria-label", `12月${day.d}日 ${day.title}`);\n    slot.addEventListener("keydown", (e) => {');
s=s.replace('e.preventDefault(); onDoorClick(day.d);','e.preventDefault(); e.stopPropagation(); onDoorClick(day.d);');
s=s.replace('class="door" role="button" tabindex="0" aria-label="第${day.d}日 ${day.title}"','class="door" aria-hidden="true"');
s=s.replace('window.addEventListener("keydown", (e) => {','window.addEventListener("keydown", (e) => {\n  if(revealActive)return;');
s=s.replace('title: "聖誕日",   rarity:', 'title: "霓虹下的小冒險", rarity:');
s=s.replaceAll('${ARTS[day.motif]()}','${day.d === 25 ? \'<img src="outputs/christmas-photo.png" alt="聖誕限定相片" draggable="false">\' : ARTS[day.motif]()}');
s=s.replace('<div class="card-face card-front">','<div class="card-face card-front ${day.d===25?"photo-front":""}">');
s=s.replace('  previewMode = true;','  previewMode = params.has("qa");');
s=s.replace('  document.documentElement.classList.add("no-anim");','');
const css=fs.readFileSync('work/first-open.css','utf8')+fs.readFileSync('work/photo-card.css','utf8')+`
.door-slot{overflow:hidden;border-radius:5px}.door-slot.open .door{opacity:0;pointer-events:none}.door{transition:transform .8s ease,opacity .65s ease}.door-slot.open{z-index:1}.door-slot:focus-visible{outline:2px solid #ffe9a0;outline-offset:3px}.door-art img,.art img{display:block;width:100%;height:100%;object-fit:contain}.art{min-height:0}.art img{position:absolute;inset:0}.controls,.hint-bar{display:none}.house{flex-shrink:0}#board{justify-content:safe center}
@media(prefers-reduced-motion:reduce){.door{transition:none}}
`;
s=s.replaceAll('outputs/christmas-photo.png','assets/cards/2026/25.png');
// Connect the available numbered photographs in every calendar/card surface.
s=s.replaceAll("day.d === 25 ? '<img src=\"assets/cards/2026/25.png\"", "hasPhotoCard(day.d) ? '<img src=\"assets/cards/2026/'+String(day.d).padStart(2,'0')+'.png\"");
s=s.replaceAll('day.d===25?"photo-front":""','hasPhotoCard(day.d)?"photo-front":""');
s=s.replaceAll("String(day.d).padStart(2,'0')+'.png\"", "String(day.d).padStart(2,'0')+'.png?v='+PHOTO_CARD_VERSIONS[day.d]+'\"");
s=s.replace('const PHOTO_CARD_DAYS =',`const PHOTO_CARD_VERSIONS = ${JSON.stringify(photoVersions)};\nconst PHOTO_CARD_DAYS =`);

s=s.replace('</style>',css+fs.readFileSync('work/photo-viewer.css','utf8')+'\n.photo-front .card-caption .name{font-size:14px}.photo-front .card-caption:after{display:none}\n</style>');
s=require('./sequential-chalet.cjs')(s);
s=s.replace('</style>',fs.readFileSync('work/photo-cosmos.css','utf8')+'\n'+fs.readFileSync('work/photo-classic.css','utf8')+'</style>');
s=s.replace('build();\nconst params', `build();
 document.querySelectorAll('.photo-front').forEach(front=>{
 decorateClassicPhoto(front);
 const heading=document.createElement('header');heading.className='photo-card-heading';heading.innerHTML='<strong>25</strong><span aria-hidden="true">─ ✧ ─</span>';front.append(heading);
 const credit=document.createElement('div');credit.className='photo-credit';credit.textContent='攝影師的名字';
 try{const meta=JSON.parse(localStorage.getItem('christmas-photo-card-25-meta'));if(meta&&meta.photographer&&meta.photographer!=='攝影師姓名')credit.textContent=meta.photographer;}catch{}
 front.querySelector('.card-caption').append(credit);
 for(const name of ['card__shine','card__glare']){const layer=document.createElement('div');layer.className=name;front.append(layer);}
 });
const params`);
s=s.replace('</style>',fs.readFileSync('work/tree-scene.css','utf8')+'</style>');
s=s.replace('</style>',fs.readFileSync('work/card-back.css','utf8')+'</style>');
s=s.replace('</style>',fs.readFileSync('work/grand-reveal.css','utf8')+fs.readFileSync('work/classic-design.css','utf8')+'</style>');
s=s.replace('build();', "build();\ndocument.querySelectorAll('.photo-front').forEach(decorateClassicPhoto);");
s=s.replace('</body>','<script type="module" src="work/tree-scene.js?v=dev-unlock-v9"></script></body>');
s=s.replace('makeSnow();',"window.addEventListener('tree-open-day',e=>{if(Number.isInteger(e.detail)&&e.detail>=1&&e.detail<=25)onDoorClick(e.detail);});\nmakeSnow();");
s=s.replace('</style>',fs.readFileSync('work/card-library.css','utf8')+'</style>');
s=s.replace('</body>','<script>'+fs.readFileSync('work/card-library.js','utf8')+'</script></body>');
new Function(s.match(/<script>([\s\S]*?)<\/script>/)[1]);
if(!fs.existsSync('work/index-before-house.html'))fs.copyFileSync('index.html','work/index-before-house.html');
fs.writeFileSync('index.html',s);
fs.writeFileSync('outputs/card-effect-preview.html',s.replaceAll('assets/cards/2026/', '../assets/cards/2026/').replaceAll('url("assets/vendor/','url("../assets/vendor/').replaceAll('src="work/tree-scene.js?v=dev-unlock-v9"','src="../work/tree-scene.js?v=dev-unlock-v9"'));
console.log('Integrated house into index.html and existing preview; original backed up. Syntax OK.');



