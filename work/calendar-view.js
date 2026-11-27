const panel=document.createElement('section');
panel.className='calendar-panel';panel.hidden=true;panel.setAttribute('aria-label','傳統聖誕日曆');
panel.innerHTML='<p class="calendar-intro">點亮十二月的每一天 · 點擊開卡，收藏驚喜</p><div class="calendar-board"></div>';
document.body.append(panel);
const switcher=document.createElement('div');switcher.className='view-switch';switcher.setAttribute('aria-label','顯示方式');
switcher.innerHTML='<button type="button" data-view="carousel" aria-pressed="true">橫向卡列</button><button type="button" data-view="calendar" aria-pressed="false">傳統日曆</button>';
document.querySelector('.preview-tools').prepend(switcher);
function renderCalendar(){
 const board=panel.querySelector('.calendar-board');board.replaceChildren();
 DAYS.forEach((day,index)=>{
  const b=document.createElement('button');b.type='button';b.className='calendar-door '+day.rarity;b.style.gridArea='d'+day.d;b.dataset.day=day.d;
  const isOpen=opened.has(day.d);b.classList.toggle('collected',isOpen);b.setAttribute('aria-label',`12月${day.d}日，${isOpen?'已開啟：'+day.title:'未開啟'}`);
  if(isOpen){const art=document.createElement('span');art.className='door-art';const source=document.querySelectorAll('.card')[index].querySelector('.art');art.append(source.querySelector('img,svg').cloneNode(true));b.append(art);const cap=document.createElement('span');cap.className='door-caption';cap.innerHTML=`<b>${day.d}</b><span>${day.title}</span>`;b.append(cap);}
  else b.innerHTML='<span class="door-back">'+crestSVG()+'<span class="door-number">'+pad(day.d)+'</span><span class="door-month">DECEMBER</span></span>';
  b.onclick=()=>{goTo(index,false);revealFirstOpen(index,{replay:true,hold:true})};board.append(b);
 });
}
function setCalendarView(view){
 const grid=view==='calendar';document.body.classList.toggle('grid-mode',grid);panel.hidden=!grid;
 intro.classList.add('gone','instant');gallery.classList.add('show','instant');document.body.classList.add('opened');
 switcher.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 if(grid)renderCalendar();else {setRadius();applyRot(-current*THETA,false);updateMeta()}
 const url=new URL(location.href);url.searchParams.set('view',view);url.searchParams.set('gallery','');history.replaceState(null,'',url);
}
switcher.querySelectorAll('button').forEach(b=>b.onclick=()=>setCalendarView(b.dataset.view));
document.addEventListener('calendar-opened',e=>{renderCalendar();if(!panel.hidden)panel.querySelector(`[data-day="${e.detail}"]`).focus({preventScroll:true})});
if(new URLSearchParams(location.search).get('view')==='calendar')setCalendarView('calendar');
