const fs=require('fs');
module.exports=function(s){
 s=s.replace(/const BOARD_LAYOUT = \[[\s\S]*?\];/,`const BOARD_LAYOUT = Array.from({length:25},(_,i)=>({d:i+1,c:'auto',r:'auto'}));`);
 s=s.replace('  doorGrid.innerHTML = "";',`  doorGrid.innerHTML = '';
 const floors=[];
 for(let f=0;f<4;f++){const floor=document.createElement('div');floor.className='chalet-floor floor-'+f;doorGrid.appendChild(floor);floors.push(floor);}`);
 s=s.replace('    doorGrid.appendChild(slot);',`    floors[day.d<=10?0:day.d<=20?1:day.d<=23?2:3].appendChild(slot);`);
 const roof=`<div class="roof" aria-hidden="true"><svg viewBox="0 0 600 205" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="gableWood" x2="0" y2="1"><stop stop-color="#8e3537"/><stop offset="1" stop-color="#41121c"/></linearGradient><linearGradient id="snowLight" x2="0" y2="1"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#cbd7e0"/></linearGradient></defs>
 <path d="M445 24h42v111h-42z" fill="#822732" stroke="#c4934c" stroke-width="3"/><path d="M441 24q-6-17 10-15q8-8 18-1q25-7 24 16z" fill="url(#snowLight)"/>
 <path d="M30 192L300 28L570 192z" fill="url(#gableWood)" stroke="#b78645" stroke-width="5"/>
 <path d="M160 187v-58m45 58V103m45 84V77m50 110V42m50 145V77m45 110v-84m45 84v-58" stroke="#c57953" opacity=".24" stroke-width="3"/>
 <path d="M18 192Q155 120 300 20Q445 120 582 192" fill="none" stroke="#a86e3d" stroke-width="24" stroke-linejoin="round"/>
 <path d="M18 181Q155 110 300 14Q445 110 582 181" fill="none" stroke="url(#snowLight)" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M275 168v-29a25 25 0 0 1 50 0v29z" fill="#ffe4a5" stroke="#d49a50" stroke-width="7"/><path d="M300 114v54m-25-25h50" stroke="#9c5b32" stroke-width="4"/><circle cx="300" cy="12" r="7" fill="#f6d483"/>
 </svg></div>`;
 s=s.replace(/<div class="roof" aria-hidden="true">[\s\S]*?<\/div>\s*<div class="facade">/,roof+'<div class="facade">');
 s=s.replace('</style>',fs.readFileSync('work/sequential-chalet.css','utf8')+'\n</style>');
 return s;
};
