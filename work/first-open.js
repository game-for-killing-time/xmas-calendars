const PREVIEW_KEY = 'xmas-cal-2026-photo-preview-v1' + (new URLSearchParams(location.search).has('qa') ? '-qa' : '');
function loadPreviewOpened() {
  try {
    const data = JSON.parse(localStorage.getItem(PREVIEW_KEY) || '[]');
    return new Set(Array.isArray(data) ? data.filter(d => Number.isInteger(d) && d >= 1 && d <= 25) : []);
  } catch { return new Set(); }
}
let revealActive = false;
function saveCardToLibrary(day) {
  const key='xmas-cal-2026-library'+(new URLSearchParams(location.search).has('qa')?'-qa':'');
  try {
    const saved=JSON.parse(localStorage.getItem(key)||'[]');
    const cards=new Set(Array.isArray(saved)?saved.filter(d=>Number.isInteger(d)&&d>=1&&d<=25):[]);
    cards.add(day);
    localStorage.setItem(key,JSON.stringify([...cards].sort((a,b)=>a-b)));
    return true;
  } catch { return false; }
}
function revealFirstOpen(index, { replay = false, hold = false, fromLibrary = false } = {}) {
  const card = document.querySelectorAll('.card')[index];
  const day = DAYS[index];
  if (day && typeof isDayUnlocked === 'function' && !isDayUnlocked(day.d)) return;
  if (!card || !day || revealActive || (opened.has(day.d) && !replay)) return;
  const alreadyOpened = opened.has(day.d);
  const librarySaved = saveCardToLibrary(day.d);
  document.dispatchEvent(new CustomEvent('card-collected',{detail:day.d}));
  if (!alreadyOpened) {
    opened.add(day.d);
    try { localStorage.setItem(PREVIEW_KEY, JSON.stringify([...opened])); }
    catch { document.querySelector('.hint-bar').textContent = '此瀏覽器未能保存紀錄；關閉頁面後可能再次播放。'; }
  }
  revealActive = true;
  const dialog = document.createElement('dialog');
  dialog.className = 'reveal-dialog';
  if (hold) dialog.classList.add('reveal-inspect');
  if (hasPhotoCard(day.d)) dialog.classList.add('photo-reveal');
  dialog.setAttribute('aria-label', `荷荷珍藏卡：12月${day.d}日`);
  dialog.innerHTML = '<div class="reveal-scene"><div class="reveal-rays"></div><div class="reveal-halo"></div><div class="reveal-ring"></div><div class="reveal-flare"></div><div class="reveal-card"></div><div class="reveal-particles"></div><div class="reveal-copy"><p>✦ 特別收藏 ✦</p><h2></h2><time></time></div></div><button class="reveal-skip" type="button">返回卡列</button>';
  dialog.querySelector('.reveal-copy p').textContent = '✦ 荷荷珍藏卡 ✦';
  dialog.querySelector('h2').textContent = `12月${day.d}日`;
  dialog.querySelector('button').textContent = hold ? '關閉 · 返回日曆' : '返回卡列';
  dialog.querySelector('time').textContent = day.d === 25 ? '今天就是聖誕' : `還有${25-day.d}天就到聖誕`;
  dialog.querySelector('.reveal-card').append(card.querySelector('.card-inner').cloneNode(true));
  const orbits=document.createElement('div');orbits.className='gold-orbits';orbits.setAttribute('aria-hidden','true');
  orbits.innerHTML='<svg viewBox="0 0 600 650" preserveAspectRatio="none"><defs><linearGradient id="orbitGold"><stop stop-color="#ffc45a" stop-opacity=".15"/><stop offset=".5" stop-color="#fff7d6"/><stop offset="1" stop-color="#ffc45a" stop-opacity=".3"/></linearGradient></defs><path class="orbit-trail" d="M90 220 C-100 300 170 370 450 240 S580 90 430 130 M70 390 C-70 480 180 510 470 370 S560 300 515 305 M130 555 C260 580 535 500 470 455"/><path class="orbit-dust" d="M90 228 C-100 308 170 378 450 248 S580 98 430 138 M70 398 C-70 488 180 518 470 378 S560 308 515 313 M130 563 C260 588 535 508 470 463"/></svg>';
  [[19,25],[78,16],[85,62],[23,65],[72,76],[12,45]].forEach(([x,y],i)=>{const star=document.createElement('i');star.className='gold-glint';star.style.cssText=`left:${x}%;top:${y}%;--twinkle-delay:${1.6+i*.18}s`;orbits.append(star)});
  dialog.querySelector('.reveal-scene').append(orbits);
  const particles = dialog.querySelector('.reveal-particles');
  for (let i = 0; i < 72; i++) {
    const star = document.createElement('i');
    const angle = i * 2.39996;
    const distance = 190 + (i % 11) * 32;
    star.style.cssText = `--x:${Math.cos(angle)*distance}px;--y:${Math.sin(angle)*distance}px;--size:${4+i%7}px;--delay:${1.65+(i%6)*.07}s`;
    particles.append(star);
  }
  document.body.append(dialog);
  let timer;
  function finish() {
    clearTimeout(timer);
    card.classList.add('flipped');
    document.querySelectorAll('.rail button')[index].classList.add('opened');
    dialog.close();
    dialog.remove();
    revealActive = false;
    card.tabIndex = -1;
    card.focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('calendar-opened',{detail:day.d}));
  }
  dialog.querySelector('button').onclick = finish;
  const collect=document.createElement('div');collect.className='reveal-collect';collect.inert=true;
  const collectButton=document.createElement('button');collectButton.type='button';collectButton.textContent=librarySaved?'已加入卡庫 · 繼續看卡':'重試儲存到卡庫';
  const collectStatus=document.createElement('small');collectStatus.setAttribute('role','status');
  collectStatus.textContent=librarySaved?'':'未能儲存收藏，請按按鈕重試';
  collectButton.onclick=()=>{const saved=saveCardToLibrary(day.d);if(saved){finish();return;}collectStatus.textContent='儲存失敗，請允許瀏覽器儲存資料後重試';};
  collect.append(collectButton,collectStatus);dialog.append(collect);
  dialog.addEventListener('cancel', e => { e.preventDefault(); finish(); });
  dialog.showModal();
  const heading=dialog.querySelector('.reveal-copy p');heading.classList.add('reveal-heading');
  dialog.querySelector('.reveal-scene').append(heading);
  const displayCard=dialog.querySelector('.reveal-card');
  const placeHeading=()=>{
    heading.style.top=Math.max(20,displayCard.offsetTop-24-displayCard.offsetHeight*.03-44)+'px';
    const copy=dialog.querySelector('.reveal-copy');
    copy.style.top=(displayCard.offsetTop-24+displayCard.offsetHeight*1.03+14)+'px';
    copy.style.bottom='auto';
  };
  const headingObserver=new ResizeObserver(placeHeading);headingObserver.observe(displayCard);placeHeading();
  dialog.addEventListener('close',()=>headingObserver.disconnect(),{once:true});
  if(!hasPhotoCard(day.d)) setupIllustrationTilt(dialog);
  gateRevealInteraction(dialog);
  if (!hold) timer = setTimeout(finish, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1400 : 6400);
}

function gateRevealInteraction(dialog) {
  const card=dialog.querySelector('.reveal-card');
  const buttons=[...dialog.querySelectorAll('.card-viewer-tools button')];
  buttons.forEach(button=>button.disabled=true);
  function ready(){
    if(!dialog.open)return;
    dialog.classList.add('reveal-interaction-ready');
    const collect=dialog.querySelector('.reveal-collect');if(collect)collect.inert=false;
    buttons.forEach(button=>button.disabled=false);
    dialog.dispatchEvent(new Event('reveal-interaction-ready'));
  }
  function block(e){if(!dialog.classList.contains('reveal-interaction-ready')){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();}}
  ['pointerdown','pointermove','keydown'].forEach(name=>card.addEventListener(name,block,true));
  card.addEventListener('animationend',e=>{if(e.target===card && e.animationName==='goldArrival')ready();});
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)ready();
}

function setupIllustrationTilt(dialog) {
  const card=dialog.querySelector('.reveal-card'),front=card.querySelector('.card-front');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for(const name of ['reveal-foil','reveal-glare']){const layer=document.createElement('div');layer.className=name;front.append(layer);}
  card.tabIndex=0;
  card.setAttribute('aria-label','珍藏閃卡，移動滑鼠或拖動可傾斜，也可使用方向鍵');
  let frame=0,last=0,active=null;
  const pose={x:50,y:50},target={x:50,y:50};
  function paint(now){
    if(!dialog.open)return;
    const ease=1-Math.exp(-Math.min(40,now-(last||now-16))/65);last=now;
    pose.x+=(target.x-pose.x)*ease;pose.y+=(target.y-pose.y)*ease;
    card.style.setProperty('--rx',reduced.matches?'0deg':((50-pose.y)*.3)+'deg');
    card.style.setProperty('--ry',reduced.matches?'0deg':((pose.x-50)*.36)+'deg');
    card.style.setProperty('--shine-x',pose.x+'%');card.style.setProperty('--shine-y',pose.y+'%');
    frame=Math.abs(target.x-pose.x)+Math.abs(target.y-pose.y)>.03?requestAnimationFrame(paint):0;
    if(!frame)last=0;
  }
  function aim(x,y){target.x=x;target.y=y;if(!frame)frame=requestAnimationFrame(paint);}
  function engage(){dialog.classList.add('interactive-reveal');}
  function point(e){
    engage();const parent=card.offsetParent.getBoundingClientRect();
    const cx=parent.left+card.offsetLeft+card.offsetWidth/2,cy=parent.top+card.offsetTop+card.offsetHeight/2-24;
    aim(Math.max(0,Math.min(100,50+(e.clientX-cx)/card.offsetWidth*100)),Math.max(0,Math.min(100,50+(e.clientY-cy)/card.offsetHeight*100)));
  }
  card.addEventListener('pointerdown',e=>{if(active!==null)return;active=e.pointerId;card.setPointerCapture(e.pointerId);point(e);});
  card.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.pointerId===active)point(e);});
  function release(){active=null;aim(50,50);}
  card.addEventListener('pointerup',release);card.addEventListener('pointercancel',release);
  card.addEventListener('lostpointercapture',release);
  card.addEventListener('pointerleave',()=>{if(active===null)aim(50,50);});
  card.addEventListener('blur',release);
  card.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();engage();aim(e.key==='ArrowLeft'?15:e.key==='ArrowRight'?85:50,e.key==='ArrowUp'?15:e.key==='ArrowDown'?85:50);});
  dialog.addEventListener('close',()=>{cancelAnimationFrame(frame);},{once:true});
}
