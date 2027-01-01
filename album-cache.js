const root=new URL(self.registration.scope);
const home=new URL('./',root).href;
const bucket='album-start-v6';
async function update(mode='no-cache'){
 const resp=await fetch(home,{cache:mode,credentials:'omit',referrerPolicy:'no-referrer'});
 if(resp.ok&&resp.url===home&&resp.headers.get('content-type')?.includes('text/html')){
 const copy=await resp.clone().text();
 if(copy.includes('name="album-version"')&&copy.includes('crypto.subtle')&&copy.includes('</html>')){
 const c=await caches.open(bucket);await c.put(home,resp.clone())
 }
 }
 return resp
}
self.addEventListener('install',e=>{e.waitUntil(update('force-cache').then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.mode!=='navigate'||req.method!=='GET'||u.origin!==root.origin||u.search||![root.pathname,root.pathname+'index.html'].includes(u.pathname))return;
 const cached=caches.open(bucket).then(c=>c.match(home)).catch(()=>null);
 const refresh=update();e.waitUntil(refresh.then(()=>{},()=>{}));
 e.respondWith(cached.then(resp=>resp||refresh))
});

