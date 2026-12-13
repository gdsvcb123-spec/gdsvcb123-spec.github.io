(function () {
  var r = document.getElementById('reader'), a = document.getElementById('art');
  var size = parseInt(localStorage.getItem('nn-size') || '19', 10), dark = localStorage.getItem('nn-dark') === '1';
  function apply() { a.style.fontSize = size + 'px'; r.classList.toggle('is-dark', dark || document.documentElement.getAttribute('data-theme')==='dark'); document.getElementById('dk').textContent = dark ? 'Light' : 'Dark'; }
  document.getElementById('sm').onclick = function () { size = Math.max(15, size - 2); localStorage.setItem('nn-size', size); apply(); };
  document.getElementById('lg').onclick = function () { size = Math.min(27, size + 2); localStorage.setItem('nn-size', size); apply(); };
  document.getElementById('dk').onclick = function () { dark = !dark; localStorage.setItem('nn-dark', dark ? '1' : '0'); apply(); };
  apply();
})();

/* --- growth: remember the reader's place, carry campaigns, offer the next story at the end --- */
(function(){
  var m=location.pathname.match(/^\/(ar\/)?read\/([^\/]+)\/(\d+)\/?$/);
  if(!m)return;
  var ar=!!m[1], slug=m[2], ch=+m[3];
  try{localStorage.setItem('nn-pos',JSON.stringify({slug:slug,ch:ch,ar:ar,ts:Date.now()}))}catch(e){}
  try{
    var ref=sessionStorage.getItem('nn-ref'), camp=sessionStorage.getItem('nn-camp');
    if(ref||camp){
      var suf='?ref='+encodeURIComponent(ref||'')+'&campaign='+encodeURIComponent(camp||'');
      var pl=document.querySelectorAll('.pager a, .tools a');
      for(var i=0;i<pl.length;i++){var h=pl[i].getAttribute('href');if(h&&h.indexOf('?')<0)pl[i].setAttribute('href',h+suf);}
    }
  }catch(e){}
  fetch('/assets/catalog-'+(ar?'ar':'en')+'.json').then(function(r){return r.json()}).then(function(cat){
    var me=null;
    for(var i=0;i<cat.length;i++){if(cat[i].i===slug){me=cat[i];break;}}
    if(!me||!(me.n>0)||ch<me.n)return;
    var same=cat.filter(function(b){return b.i!==slug&&b.g===me.g;});
    var rest=cat.filter(function(b){return b.i!==slug&&b.g!==me.g;});
    if(!same.length&&!rest.length)return;
    var off=0;for(var k=0;k<slug.length;k++)off+=slug.charCodeAt(k);
    var picks=[],seen={};
    [same,rest].forEach(function(pool){
      for(var j=0;j<12&&picks.length<3&&pool.length;j++){
        var b=pool[(off+j*5)%pool.length];
        if(b&&!seen[b.i]){seen[b.i]=1;picks.push(b);}
      }
    });
    var wrap=document.createElement('div');
    var hh=document.createElement('h2');
    hh.textContent=ar?'اقرأ كمان':'Read next';
    hh.style.cssText='margin:26px 0 12px;font-size:19px';
    var strip=document.createElement('div');strip.className='strip';
    picks.forEach(function(b){
      var a=document.createElement('a');a.className='card';a.href='/'+(ar?'ar/':'')+'book/'+b.i+'/';
      var cov=document.createElement('div');cov.className='cover';
      var img=document.createElement('img');img.src=b.th;img.alt='';img.loading='lazy';img.width=400;img.height=600;
      cov.appendChild(img);
      var t=document.createElement('div');t.className='card-t';t.textContent=b.t;
      var mm=document.createElement('div');mm.className='card-m';mm.textContent=b.g+' · '+b.n+(ar?' فصول':' chapters');
      a.appendChild(cov);a.appendChild(t);a.appendChild(mm);
      strip.appendChild(a);
    });
    wrap.appendChild(hh);wrap.appendChild(strip);
    var host=document.getElementById('reader')||document.querySelector('main');
    if(host)host.appendChild(wrap);
  }).catch(function(){});
})();
