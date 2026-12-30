'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const desktop=$('.desktop'), explorer=$('#explorer'), menu=$('#menu'), start=$('#start');
const dialog=$('#player'), grid=$('#grid'), view=$('#view');
const pad=n=>String(n).padStart(2,'0');
const windows=$$('.window'), mobile=matchMedia('(max-width:1000px)');
const chapters={works:'Работы',services:'Услуги',about:'О студии',contact:'Контакты'};
const detail=$('.panel[data-service]');
if(detail)chapters[detail.id]=detail.dataset.service;
const pagePoster=$('meta[property="og:image"]').content;
const categories={horizontal:'Съёмка',reels:'Reels',editing:'Монтаж'};
const byId=new Map(films.map(f=>[f[0],f]));
const pages=JSON.parse($('#pages').textContent);
const base='https://xpproduction.github.io/XpProd/';
function pathFor(key){
 return key==='home'?'':key+'.html';
}
function routeURL(route){
 if(location.protocol==='file:')return '#'+route;
 const key=route.split('-')[0];
 return (pathFor(key)||'./')+(key===route?'':'#'+route);
}
function setPage(key){
 const [title,description]=pages[key];
 const heading=$(key==='home'?'.paper :is(h1,h2)':'#'+key+' :is(h1,h2)');
 if(heading && heading.tagName!=='H1'){
  for(const [old,tag] of [[$('h1'),'h2'],[heading,'h1']]){
   const next=document.createElement(tag);
   next.append(...old.childNodes);
   old.replaceWith(next);
  }
 }
 document.title=title;
 $('meta[name="description"]').content=description;
 $('meta[property="og:title"]').content=title;
 $('meta[property="og:description"]').content=description;
 $('meta[property="og:image"]').content=key===detail?.id?pagePoster:base+'og-cover.png';
 $('link[rel="canonical"]').href=$('meta[property="og:url"]').content=base+pathFor(key);
}
function changeAddress(route,replace=false){
 const url=new URL(routeURL(route),location.href);
 if(url.href!==location.href)history[replace?'replaceState':'pushState'](null,'',url.href);
}
let level=8, active, picked='all', selection=films, focusButton, currentFilm, queue=films, noticeTimer, ownsFilm=false;
const task=win=>$('[data-task="'+win.id+'"]');

function tick(){
 const n=new Date();
 $('time').textContent=pad(n.getHours())+':'+pad(n.getMinutes());
 $('time').title=n.toLocaleDateString('ru-RU',{dateStyle:'long'});
}
tick();setInterval(tick,10000);
function showMenu(open){
 menu.hidden=!open;
 start.setAttribute('aria-expanded',String(open));
}
start.onclick=()=>showMenu(menu.hidden);
$('#menu .secret').addEventListener('click',()=>showMenu(false));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#start,#menu'))showMenu(false)});
function front(win){
 if(win){
  if(!win.hidden&&win===active)return;
  win.hidden=false;
  task(win).hidden=false;
  win.style.zIndex=String(++level);
 }
 active=win;
 for(const other of windows)task(other).classList.toggle('active',other===win);
}
function hideWindow(win,close=false){
 win.hidden=true;
 if(close){
  task(win).hidden=true;
  size(win,false);
  place(win,0,0);
 }
 if(win===explorer){
  changeAddress('home',true);
  setPage('home');
 }
 if(active===win)front(windows.filter(w=>!w.hidden).sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex))[0]);
}
function restore(win){
 if(win===explorer){
  const route=win.dataset.route?.slice(1)||'works';
  changeAddress(route,true);
  setPage(route.split('-')[0]);
 }else if(!explorer.hidden)hideWindow(explorer);
 front(win);
 if(mobile.matches&&win!==explorer)win.scrollIntoView({block:'start'});
}
function size(win,large){
 win.classList.toggle('max',large);
 const label=large?'Восстановить размер':'Развернуть';
 if(win.id==='preview'){
  $('#expand').title=label;
  $('#expand').setAttribute('aria-label',label);
 }
 const button=win.querySelector('.maximize');
 button.title=label;button.setAttribute('aria-label',label);
}
function place(win,x,y){
 win.style.setProperty('--x',x+'px');
 win.style.setProperty('--y',y+'px');
}
function resetDesktop(){
 for(const w of windows){
  place(w,0,0);
  size(w,false);
  if(w!==explorer){w.hidden=false;task(w).hidden=false}
 }
 hideWindow(explorer,true);
 front($('#brief'));
 showMenu(false);
 desktop.scrollTop=0;
}
$('#reset').onclick=resetDesktop;
windows.forEach(win=>{
 const title=win.querySelector('.titlebar');
 const actions=[
  ['minimize','Свернуть',()=>hideWindow(win)],
  ['maximize','Развернуть',()=>size(win,!win.classList.contains('max'))],
  ['close','Закрыть',()=>hideWindow(win,true)]
 ];
 for(const [cls,label,run] of actions){
  const button=document.createElement('button');
  button.className=cls;button.title=label;button.setAttribute('aria-label',label);
  button.onclick=run;
  title.querySelector('.tools').append(button);
 }
 win.addEventListener('pointerdown',()=>front(win));
 task(win).onclick=()=>active===win&&!win.hidden?hideWindow(win):restore(win);
 title.ondblclick=e=>{if(!e.target.closest('button'))size(win,!win.classList.contains('max'))};
 let drag;
 title.onpointerdown=e=>{
  if(mobile.matches||e.button!==0||win.classList.contains('max')||e.target.closest('button'))return;
  title.setPointerCapture(e.pointerId);
  const rect=win.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,rect,dx:parseFloat(win.style.getPropertyValue('--x'))||0,dy:parseFloat(win.style.getPropertyValue('--y'))||0};
  document.body.classList.add('dragging');
 };
 title.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const {rect,dx,dy,x,y}=drag;
  const posX=Math.max(-rect.left,Math.min(innerWidth-rect.right,e.clientX-x));
  const posY=Math.max(-rect.top,Math.min(desktop.clientHeight-rect.bottom,e.clientY-y));
  place(win,dx+posX,dy+posY);
 };
 title.onlostpointercapture=()=>{drag=null;document.body.classList.remove('dragging')};
});
let oldWidth=innerWidth;
addEventListener('resize',()=>{
 if(innerWidth!==oldWidth||!mobile.matches)windows.forEach(w=>place(w,0,0));
 oldWidth=innerWidth;
});
$('#expand').onclick=()=>size($('#preview'),!$('#preview').classList.contains('max'));
const featured=films.slice(0,7);
let index=0;
function preview(delta){
 index=(index+delta+featured.length)%featured.length;
 const [id,title]=featured[index];
 $('#still img').src='assets/thumbs/vimeo-'+id+'.webp';
 $('#current').textContent=title;
 $('#count').textContent=pad(index+1)+' / '+pad(featured.length);
 $('#watch').dataset.video=$('#still').dataset.video=id;
 $('#still').setAttribute('aria-label','Воспроизвести «'+title+'»');
}
preview(0);
$('#previous').onclick=()=>preview(-1);
$('#next-film').onclick=()=>preview(1);

function gallery(key){
 $$('#work-options [data-group]').forEach(a=>a.hidden=key!=='all' && a.dataset.group!==key);
 if(picked===key && grid.children.length)return;
 picked=key;
 selection=key==='all'?films:films.filter(f=>f[2]===key);
 $$('.filters button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===key)));
 grid.replaceChildren();
 for(const [id,title,group] of selection){
  const button=$('#film-template').content.firstElementChild.cloneNode(true);
  button.className='film'+(group==='reels'?' vertical':'');
  button.dataset.video=id;
  button.setAttribute('aria-label','Смотреть «'+title+'»');
  button.querySelector('img').src='assets/thumbs/vimeo-'+id+'.webp';
  button.querySelector('.film-name').textContent=title;
  button.querySelector('.film-sub').textContent=categories[group]+' · '+(group==='reels'?'9:16':'16:9');
  grid.append(button);
 }
 $('#works sup').textContent=selection.length;
}
function folder(route){
 const key=route.split('-')[0];
 const label=chapters[key];
 if(!Object.hasOwn(chapters,key))return;
 if(key==='works')gallery(Object.hasOwn(categories,route.slice(6))?route.slice(6):'all');
 $$('.panel').forEach(p=>p.hidden=p.id!==key);
 const parent=key===detail?.id?'services':key;
 $$('.toolbar nav a').forEach(a=>a.classList.toggle('current',a.dataset.route===parent));
 if(explorer.dataset.route!==('#'+route))place(explorer,0,0);
 explorer.classList.toggle('compact',key==='about'||key==='contact');
 $('#caption').textContent=label+' — XPprod';
 setPage(key);
 $('#folder-status').textContent=key==='works'?selection.length+' видео':'XPprod · Екатеринбург';
 task(explorer).querySelector('span').textContent=label;
 explorer.dataset.route='#'+route;
 front(explorer);
 view.scrollTop=0;
 desktop.scrollTop=0;

}
function navigate(route){
 changeAddress(route);
 if(route==='home')resetDesktop();
 else folder(route);
 showMenu(false);
}
$$('.filters button').forEach(btn=>btn.onclick=()=>navigate(btn.dataset.filter==='all'?'works':'works-'+btn.dataset.filter));
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a[data-route]');
 if(!anchor||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 navigate(anchor.dataset.route);
});
let pendingPlayer;
function handleVimeo(event){
 const frame=$('.screen iframe');
 if(!frame||event.origin!=='https://player.vimeo.com'||event.source!==frame.contentWindow)return;
 let msg=event.data;
 if(typeof msg==='string'){
  if(msg.length>16384)return;
  try{msg=JSON.parse(msg)}catch{return}
 }
 if(msg && (msg.event==='ready'||msg.method==='ping'||msg.event==='play')){
  clearTimeout(pendingPlayer);
  $('.player-help')?.remove();
 }
}
window.addEventListener('message',handleVimeo);
function showFilm(id) {
 if(!byId.has(id))return;
 const [,title,group,secret]=byId.get(id);
 currentFilm=id;
 $('#film-title').textContent=title+' — XP Media Player';
 $('.cinema').classList.toggle('vertical',group==='reels');
 $('.external').href='https://vimeo.com/'+id+(secret?'/'+secret:'');
 const order=new URL('https://t.me/Zuan54');
 order.searchParams.set('text','Здравствуйте, XP Prod! Мне понравилась работа «'+title+'». Сколько будет стоить похожий ролик?\n'+base+'works.html#video-'+id);
 $('.film-order').href=order.href;
 $('.notice').textContent='';
 const player=new URL('https://player.vimeo.com/video/'+id);
 if(secret)player.searchParams.set('h',secret);
 for(const [key,val] of Object.entries({playsinline:1,autoplay:1,controls:1,dnt:1,title:0,byline:0,portrait:0})){
  player.searchParams.set(key,val);
 }
 const iframe=document.createElement('iframe');
 iframe.title=title+' — Vimeo';
 iframe.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');
 iframe.allow="autoplay; fullscreen; picture-in-picture; encrypted-media; camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'";
 iframe.allowFullscreen=true;
 iframe.referrerPolicy='strict-origin-when-cross-origin';
 iframe.src=player.href;
 clearTimeout(pendingPlayer);
 iframe.onload=()=>iframe.contentWindow?.postMessage({method:'ping'},'https://player.vimeo.com');
 $('.screen').replaceChildren(iframe);
 pendingPlayer=setTimeout(()=>{
  if(!iframe.isConnected)return;
  const helper=$('#fallback-template').content.firstElementChild.cloneNode(true);
  helper.style.setProperty('--poster','url(assets/thumbs/vimeo-'+id+'.webp)');
  helper.querySelector('.btn').onclick=()=>showFilm(id);
  helper.querySelector('.continue').onclick=()=>helper.remove();
  $('.screen').append(helper);
 },10000);
 if(!dialog.open)dialog.showModal();
 document.title=title+' — XPprod';
}
function moveFilm(step){
 if(!dialog.open||!queue.length)return;
 const index=queue.findIndex(f=>f[0]===currentFilm);
 const next=queue[(index+step+queue.length)%queue.length][0];
 history.replaceState(history.state,'','#video-'+next);
 showFilm(next);
}
function stopFilm(){
 clearTimeout(pendingPlayer);
 $('.screen').replaceChildren();
 setPage(explorer.hidden?'home':explorer.dataset.route?.slice(1).split('-')[0]||'works');
 if(dialog.open)dialog.close();
 if(focusButton?.isConnected)focusButton.focus({preventScroll:true});
 focusButton=null;
}
function closeFilm(){
 stopFilm();
 if(ownsFilm)history.back();
 else {changeAddress('works',true);folder('works')}
 ownsFilm=false;
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-video]');
 if(!btn || (btn.tagName==='A' && (e.ctrlKey||e.metaKey||e.shiftKey)))return;
 e.preventDefault();
 focusButton=btn;
 const id=btn.dataset.video;
 queue=btn.closest('#preview')?featured:btn.closest('#grid')?selection:films;
 if(btn.closest('.samples') && $$('.samples [data-video]').length>1)
  queue=$$('.samples [data-video]').map(a=>byId.get(a.dataset.video));
 ownsFilm=true;
 history.pushState({film:id},'','#video-'+id);
 showFilm(id);
});
$('#prev').onclick=()=>moveFilm(-1);
$('#forward').onclick=()=>moveFilm(1);
$('.exit').onclick=closeFilm;
dialog.addEventListener('cancel',e=>{e.preventDefault();closeFilm()});
dialog.onclick=e=>{if(e.target===dialog)closeFilm()};
document.addEventListener('keydown',e=>{
 if(dialog.open){
  if(e.key==='ArrowRight')moveFilm(1);
  if(e.key==='ArrowLeft')moveFilm(-1);
 }else if(e.key==='Escape'){
  if(!menu.hidden){showMenu(false);start.focus()}
  else if(active?.classList.contains('max'))size(active,false);
  else if(!explorer.hidden)hideWindow(explorer,true);
 }
});
$('#share').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(location.href);
  $('.notice').textContent='Ссылка скопирована';
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('.notice').textContent='',1900);
 }catch{window.prompt('Скопируйте ссылку',location.href)}
};
function onRoute(){
 const page=Object.keys(chapters).find(key=>location.pathname.endsWith('/'+pathFor(key)))||'home';
 const raw=location.hash.slice(1,65);
 const hash=location.hash.length<=65 && (raw==='home'||Object.hasOwn(chapters,raw)||
  /^works-(horizontal|reels|editing)$/.test(raw)||(/^video-\d+$/.test(raw)&&byId.has(raw.slice(6))))?raw:page;
 const video=hash.match(/^video-(\d+)$/)?.[1];
 showMenu(false);
 if(video && byId.has(video)){
  if(dialog.open && currentFilm===video)return;
  if(!explorer.hidden && !explorer.dataset.route)folder(page);
  ownsFilm=!!history.state?.film;
  if(!queue.some(f=>f[0]===video))queue=films;
  showFilm(video);return;
 }
 if(dialog.open)stopFilm();
 if(!hash||hash==='home'){
  resetDesktop();
 }else if(explorer.hidden||explorer.dataset.route!=='#'+hash)folder(hash);
}
front($('#brief'));
window.addEventListener('popstate',onRoute);
window.addEventListener('hashchange',onRoute);
onRoute();

// Keep the emergency page limited to the studio, even on a shared Pages host.
if('serviceWorker' in navigator && location.pathname.startsWith('/XpProd/') &&
   (location.origin==='https://xpproduction.github.io'||['localhost','127.0.0.1'].includes(location.hostname))){
 const worker='/XpProd/availability.js';
 const url=window.trustedTypes
  ? trustedTypes.createPolicy('xp-worker',{createScriptURL:()=>worker}).createScriptURL(worker)
  : worker;
 navigator.serviceWorker.register(url,{scope:'/XpProd/'}).catch(()=>{});
}
