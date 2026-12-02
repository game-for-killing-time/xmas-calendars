(() => {
 const key='xmas-cal-2026-library'+(new URLSearchParams(location.search).has('qa')?'-qa':'');
 const memory=new Set();
 function read(){try{const data=JSON.parse(localStorage.getItem(key)||'[]');return new Set([...(Array.isArray(data)?data:[]),...memory].filter(d=>Number.isInteger(d)&&d>=1&&d<=25));}catch{return new Set(memory)}}
 // Carry forward genuine opened-card records from this browser.
 for(const day of opened){memory.add(day);saveCardToLibrary(day)}
 const entry=document.createElement('button');entry.className='library-entry';entry.type='button';entry.textContent='我的卡庫';document.body.append(entry);
 const panel=document.createElement('dialog');panel.className='library-panel';panel.setAttribute('aria-label','我的卡庫');
 panel.innerHTML='<header><div class="library-heading"><h2>我的卡庫</h2><span class="library-count"></span></div><button type="button" class="library-close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-7 7 7 7M3 12h18"/></svg><span>返回日曆</span></button></header><div class="library-grid"></div><p class="library-empty">還未有收藏。打開今天的卡，便會自動加入這裡。</p>';
 document.body.append(panel);
 function render(){const days=[...read()].sort((a,b)=>a-b);entry.textContent='我的卡庫';panel.querySelector('.library-count').textContent=days.length+' 張';panel.querySelector('.library-empty').hidden=days.length>0;const grid=panel.querySelector('.library-grid');grid.replaceChildren();
 for(const day of days){const index=DAYS.findIndex(d=>d.d===day);if(index<0)continue;const source=document.querySelectorAll('#carousel .card')[index] || document.querySelectorAll('.card')[index];if(!source)continue;
 const item=document.createElement('button');item.type='button';item.className='library-item';item.setAttribute('aria-label',`查看12月${day}日收藏卡`);
 const thumb=document.createElement('span');thumb.className='library-thumb';const art=source.querySelector('.art img,.art svg');if(art){const copy=art.cloneNode(true);thumb.append(copy);if(copy.tagName==='IMG'){const size=()=>{if(!copy.naturalWidth||!copy.naturalHeight)return;item.classList.toggle('library-landscape',copy.naturalWidth>copy.naturalHeight);thumb.style.aspectRatio=copy.naturalWidth+'/'+copy.naturalHeight;};copy.addEventListener('load',size);if(copy.complete)size();}}
 item.append(thumb);
 item.onclick=()=>{if(revealActive)return;panel.close();revealFirstOpen(index,{replay:true,hold:true,fromLibrary:true});const viewer=document.querySelector('.reveal-dialog');if(viewer){viewer.querySelector('.reveal-skip').textContent='關閉 · 返回卡庫';viewer.addEventListener('close',()=>{queueMicrotask(()=>{render();panel.showModal();panel.querySelector(`[aria-label="查看12月${day}日收藏卡"]`)?.focus()})},{once:true})}else panel.showModal()};grid.append(item);
 }}
 entry.onclick=()=>{render();panel.showModal()};panel.querySelector('.library-close').onclick=()=>panel.close();panel.addEventListener('close',()=>entry.focus());
 document.addEventListener('card-collected',e=>{memory.add(e.detail);render()});window.addEventListener('storage',e=>{if(e.key===key)render()});render();
})();
