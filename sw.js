// Novel Nest offline support. Version bump = new cache.
var V='nn-shell-v2',SHELL=['/app/','/assets/catalog-ar.json','/assets/catalog-en.json'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!=V&&k.indexOf('nn-shell-')==0}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function netFirst(req,key){return fetch(req).then(function(r){if(r&&r.ok){var c=r.clone();caches.open(V).then(function(ch){ch.put(key||req,c)})}return r}).catch(function(){return caches.match(key||req).then(function(m){return m||Response.error()})})}
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!='GET')return;var u=new URL(r.url);if(u.origin!=location.origin)return;
if(r.mode=='navigate'){if(u.pathname=='/app/'||u.pathname=='/app/index.html'){e.respondWith(fetch(new Request(r.url,{cache:'reload'})).then(function(x){if(x&&x.ok){var c=x.clone();caches.open(V).then(function(ch){ch.put('/app/',c)})}return x}).catch(function(){return caches.match('/app/')}))}return}
if(/^\/assets\/catalog-(ar|en)\.json$/.test(u.pathname)){e.respondWith(netFirst(r,u.pathname));return}
if(/^\/assets\/.+\.(webp|jpg|jpeg|png|svg)$/.test(u.pathname)){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(x){if(x&&x.ok){var c=x.clone();caches.open(V).then(function(ch){ch.put(r,c)})}return x})}));return}
if(/^\/assets\/vendor\//.test(u.pathname)){e.respondWith(netFirst(r));return}});
