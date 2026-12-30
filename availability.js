'use strict';
// Network first. No cached portfolio, response data or third-party resources.
// Only serve a fixed contact card on a failed visit to a known studio page.
const routes=new Set(['','index','works','services','contact','about','reklama','production',
 'reels','corporate','interview','realty','montazh','motion','ai'].map(name=>
 new URL(name?name+'.html':'',self.registration.scope).href));

function contactCard(){
 return new Response(`<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>XP Prod — контакты студии</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:linear-gradient(#1170e7,#b1d6fe);font:17px/1.5 system-ui;color:#112955}
main{max-width:26em;margin:16px;background:#f4f8ff;border:3px solid #0952cb;border-radius:14px;overflow:hidden;box-shadow:0 12px 40px #11396c40}
h1{font-size:18px;margin:0;padding:8px 16px;color:white;background:linear-gradient(#529eff,#075de8,#0952cb)}
p{margin:20px}a{display:block;color:#094db9;font-weight:600;padding:10px 0}
</style></head>
<body><main><h1>XP Prod · Екатеринбург</h1>
<p>Сайт временно недоступен. Проверьте подключение или попробуйте открыть страницу позже.</p>
<p>Обсудить съёмку можно по телефону или в Telegram.
<a href="tel:+79827281134">+7 982 728-11-34</a>
<a href="https://t.me/Zuan54" rel="noreferrer">Telegram · @Zuan54</a>
<a href="./">Открыть сайт ещё раз</a></p></main></body></html>`,{
  status:503,
  headers:{
   'Content-Type':'text/html; charset=utf-8',
   'Cache-Control':'no-store',
   'X-Robots-Tag':'noindex',
   'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
  }
 });
}

async function loadPage(request){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(request,{signal:controller.signal});
  return response.status===429||response.status>=500?contactCard():response;
 }catch{
  return contactCard();
 }finally{
  clearTimeout(timeout);
 }
}
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.mode!=='navigate'||request.method!=='GET')return;
 const url=new URL(request.url);
 if(routes.has(url.origin+url.pathname))event.respondWith(loadPage(request));
});
