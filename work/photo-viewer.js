function syncPhotoOrientation(front) {
 const img=front.querySelector('img');if(!img)return;
 const update=()=>{
  if(!img.naturalWidth || !img.naturalHeight)return;
  const landscape=img.naturalWidth>img.naturalHeight;
  front.classList.toggle('landscape-photo',landscape);
  front.closest('.card')?.classList.toggle('landscape-card',landscape);
  front.closest('.reveal-dialog')?.classList.toggle('landscape-photo',landscape);
 };
 if(img.complete)update();
 img.addEventListener('load',update);
}
function decorateClassicPhoto(front) {
 syncPhotoOrientation(front);
 // Every photo uses the approved lettering; orientation selects its layout in CSS.
 if(!front.querySelector('img') || front.querySelector('.classic-design'))return;
 front.classList.add('classic-photo');
 const design=document.createElement('div');design.className='classic-design';
 design.innerHTML='<span class="classic-star" aria-hidden="true">✧</span><div class="classic-greeting"><span>Merry</span> <span>Christmas</span></div><div class="classic-subtitle">A little Christmas magic</div><svg class="classic-sprig" viewBox="0 0 100 55" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".8"><path d="M4 49Q55 48 91 8M49 39L48 17M55 34L61 9M62 29L76 7M67 25L91 19M57 33L84 31M46 40L74 42M35 44L33 29"/></g><g fill="#aa6967"><circle cx="36" cy="38" r="2.5"/><circle cx="43" cy="32" r="2"/><circle cx="43" cy="42" r="2"/></g></svg>';
 front.append(design);
}
const PHOTO_CARD_DAYS = []; // Populated from numbered image files by integrate-house.cjs.
function hasPhotoCard(day) { return PHOTO_CARD_DAYS.includes(day); }
function setupPhotoViewer(dialog, day) {
 const stage=dialog.querySelector('.reveal-card'),inner=stage.querySelector('.card-inner');
 syncPhotoOrientation(inner.querySelector('.photo-front'));
 const metaKey='christmas-photo-card-'+day.d+'-meta';
 let meta={title:day.d===25?'霓虹下的小冒險':`12月${day.d}日相片`,photographer:'攝影師的名字'};
 try{const saved=JSON.parse(localStorage.getItem(metaKey)||'null');if(saved){for(const k of ['title','photographer'])if(typeof saved[k]==='string'&&saved[k].trim())meta[k]=saved[k].slice(0,k==='title'?24:40)}}catch{}
 const front=inner.querySelector('.photo-front');
 front.querySelectorAll('.photo-card-heading,.photo-credit,.card__shine,.card__glare').forEach(el=>el.remove());
 const heading=document.createElement('header');heading.className='photo-card-heading';
 heading.innerHTML='<strong>25</strong><span aria-hidden="true">─ ✧ ─</span>';front.prepend(heading);
 const credit=document.createElement('div');credit.className='photo-credit';front.querySelector('.card-caption').append(credit);
 const glare=document.createElement('div');glare.className='card__glare';front.append(glare);
 const sheen=document.createElement('div');sheen.className='card__shine';front.append(sheen);
 const story=document.createElement('article');story.className='story-face';story.hidden=true;
 story.innerHTML='<small>聖誕收藏 · 025 / 025</small><h3>霓虹下的小冒險</h3><div class="story-rule"></div><p>霓虹把夜色染成粉紅，亮黃色的身影停在階梯上。一個手勢、一點俏皮，讓平凡的街角也有了冒險的模樣。</p><p>把這一刻收進卡片，留給冬日裡想找回笑意的自己。</p><footer>示範故事 · 待填入你的真實回憶<br>2026 聖誕限定</footer>';
 if(day.d!==25){story.querySelector('small').textContent='聖誕收藏 · '+String(day.d).padStart(3,'0')+' / 025';story.querySelectorAll('p').forEach(p=>p.remove());const p=document.createElement('p');p.textContent='待填入你的真實回憶。';story.querySelector('footer').before(p);}
 stage.append(story);
 const controls=document.createElement('div');controls.className='card-viewer-tools';
 controls.innerHTML='<button type="button" class="turn-story" aria-pressed="false">翻面看故事</button><button type="button" class="zoom-photo">放大原圖</button><button type="button" class="foil-switch" aria-pressed="true">閃膜：開</button><button type="button" class="edit-card">編輯文字</button>';
 // Keep legacy viewer actions detached from the public card interface.
 const flip=controls.querySelector('.turn-story'),zoom=controls.querySelector('.zoom-photo'),foil=controls.querySelector('.foil-switch');
 function settle(){dialog.classList.add('viewer-ready')}
 flip.onclick=()=>{settle();const back=story.hidden;story.hidden=!back;inner.style.visibility=back?'hidden':'';flip.textContent=back?'返回正面':'翻面看故事';flip.setAttribute('aria-pressed',String(back))};
 foil.onclick=()=>{const enabled=foil.getAttribute('aria-pressed')!=='true';foil.setAttribute('aria-pressed',String(enabled));foil.textContent=enabled?'閃膜：開':'閃膜：關';dialog.classList.toggle('foil-off',!enabled)};
 function applyMeta(){credit.textContent=meta.photographer==='攝影師姓名'?'攝影師的名字':meta.photographer;story.querySelector('h3').textContent=meta.title;front.querySelector('.name').textContent=meta.title;}
 applyMeta();
 controls.querySelector('.edit-card').onclick=()=>{
  settle();const editor=document.createElement('dialog');editor.className='card-editor';
  editor.innerHTML='<form><h2>編輯收藏卡</h2><label>卡名<input name="title" maxlength="24" required></label><label>攝影師名稱<input name="photographer" maxlength="40" required></label><p>儲存在此瀏覽器，下次開啟仍會保留。</p><p class="edit-status" role="status"></p><div><button type="button">取消</button><button type="submit">儲存</button></div></form>';
  const form=editor.querySelector('form');form.elements.title.value=meta.title;form.elements.photographer.value=meta.photographer;
  document.body.append(editor);editor.showModal();
  const close=()=>{editor.close();editor.remove();controls.querySelector('.edit-card').focus()};
  editor.querySelector('button').onclick=close;editor.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();close()});
  form.onsubmit=e=>{e.preventDefault();const next={title:form.elements.title.value.trim(),photographer:form.elements.photographer.value.trim()};if(!next.title||!next.photographer){editor.querySelector('.edit-status').textContent='請填寫卡名及攝影師名稱。';return}meta=next;applyMeta();try{localStorage.setItem(metaKey,JSON.stringify(meta));close()}catch{editor.querySelector('.edit-status').textContent='文字已更新，但瀏覽器無法保存；關閉後可能失去變更。'}};
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 dialog.addEventListener('reveal-interaction-ready',settle,{once:true});
 let frame=0, demo=0, last=0;
 const pose={x:50,y:50,light:0},target={...pose};
 function paint(t){
  const dt=Math.min(32,t-(last||t-16));last=t;const ease=1-Math.exp(-dt/95);
  let moving=false;for(const k of ['x','y','light']){pose[k]+=(target[k]-pose[k])*ease;if(Math.abs(target[k]-pose[k])>.015)moving=true;}
  stage.style.setProperty('--tilt-x',((50-pose.y)/3.5)+'deg');stage.style.setProperty('--tilt-y',((pose.x-50)/3.5)+'deg');
  stage.style.setProperty('--foil-x',pose.x+'%');stage.style.setProperty('--foil-y',pose.y+'%');
  stage.style.setProperty('--foil-back-x',(100-pose.x)+'%');stage.style.setProperty('--foil-back-y',(100-pose.y)+'%');
  front.style.setProperty('--pointer-x',pose.x+'%');front.style.setProperty('--pointer-y',pose.y+'%');front.style.setProperty('--pointer-from-left',pose.x/100);front.style.setProperty('--pointer-from-top',pose.y/100);front.style.setProperty('--pointer-from-center',Math.min(1,Math.hypot(pose.x-50,pose.y-50)/70));
  front.style.setProperty('--card-opacity',.48+pose.light*.28);stage.style.setProperty('--light',pose.light);stage.style.setProperty('--foil-strength',.18+pose.light*.65);
  frame=moving?requestAnimationFrame(paint):0;if(!moving)last=0;
 }
 function aim(x,y,light){target.x=x;target.y=y;target.light=light;if(!frame)frame=requestAnimationFrame(paint)}
 function stopDemo(){cancelAnimationFrame(demo);demo=0}
 function resetTilt(){stopDemo();aim(50,50,0)}
 stage.tabIndex=0;stage.setAttribute('aria-label','相片閃卡，移動游標或拖動可傾斜，亦可使用方向鍵');
 // Measure the unrotated layout, avoiding pointer feedback from a tilted bounding box.
 stage.addEventListener('pointermove',e=>{
  if(reduced.matches||!story.hidden)return;
  stopDemo();settle();const parent=stage.offsetParent.getBoundingClientRect();
  const cx=parent.left+stage.offsetLeft+stage.offsetWidth/2,cy=parent.top+stage.offsetTop+stage.offsetHeight/2-24;
  aim(Math.max(0,Math.min(100,50+(e.clientX-cx)/stage.offsetWidth*100)),Math.max(0,Math.min(100,50+(e.clientY-cy)/stage.offsetHeight*100)),1);
 });
 stage.addEventListener('pointerleave',resetTilt);stage.addEventListener('pointerup',e=>{if(e.pointerType==='touch')resetTilt()});stage.addEventListener('pointercancel',resetTilt);stage.addEventListener('blur',resetTilt);
 stage.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||reduced.matches)return;e.preventDefault();stopDemo();settle();aim(e.key==='ArrowLeft'?15:e.key==='ArrowRight'?85:50,e.key==='ArrowUp'?15:e.key==='ArrowDown'?85:50,1)});
 flip.addEventListener('click',resetTilt);
 const show=document.createElement('button');show.type='button';show.textContent='轉動賞卡';controls.append(show);
 show.onclick=()=>{if(reduced.matches)return;settle();stopDemo();if(!story.hidden)flip.click();const start=performance.now();function orbit(t){const q=(t-start)/3200;if(q>=1){resetTilt();return}aim(50+38*Math.sin(q*Math.PI*2),50-35*Math.cos(q*Math.PI*2),1);demo=requestAnimationFrame(orbit)}demo=requestAnimationFrame(orbit)};
 dialog.addEventListener('close',()=>{stopDemo();cancelAnimationFrame(frame)},{once:true});

 zoom.onclick=()=>{
  settle();const full=document.createElement('dialog');full.className='photo-zoom';full.setAttribute('aria-label',meta.title+'：原圖觀賞');
  full.innerHTML='<div class="zoom-toolbar"><button type="button" data-action="minus" aria-label="縮小">−</button><output>100%</output><button type="button" data-action="plus" aria-label="放大">＋</button><button type="button" data-action="fit">適合畫面</button><button type="button" data-action="close">返回卡片</button></div><div class="zoom-scroll"><img alt="霓虹下的小冒險，完整原圖"></div>';
  const img=full.querySelector('img');img.alt=meta.title+'，完整原圖';img.src=inner.querySelector('img').src;document.body.append(full);full.showModal();let scale=1;
  function update(){const area=full.querySelector('.zoom-scroll');const base=Math.min(area.clientWidth-24,(area.clientHeight-24)*img.naturalWidth/img.naturalHeight);if(base>0)img.style.width=base*scale+'px';full.querySelector('output').textContent=Math.round(scale*100)+'%';full.querySelector('[data-action="minus"]').disabled=scale<=1;full.querySelector('[data-action="plus"]').disabled=scale>=3;}
  const resize=()=>update();window.addEventListener('resize',resize);img.onload=update;if(img.complete)update();
  function close(){window.removeEventListener('resize',resize);full.close();full.remove();zoom.focus()}
  full.querySelector('.zoom-toolbar').onclick=e=>{const action=e.target.dataset.action;if(action==='close'){close();return}if(action==='plus')scale=Math.min(3,scale+.5);if(action==='minus')scale=Math.max(1,scale-.5);if(action==='fit')scale=1;update()};
  full.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();close()});
 };
}

