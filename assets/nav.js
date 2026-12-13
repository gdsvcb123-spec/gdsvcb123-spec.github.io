(function(){var p=location.pathname.replace(/\/+$/,'');document.querySelectorAll('.head nav a:not(.lang)').forEach(function(a){var h=a.getAttribute('href').replace(/\/+$/,'');if(h&&(p===h||(p.indexOf(h+'/')===0&&h.indexOf('/genre/')>-1))){a.classList.add('active');a.setAttribute('aria-current','page');}});var act=document.querySelector('.head nav a.active');if(act&&act.scrollIntoView&&window.innerWidth<=640){var n=act.parentNode;n.scrollLeft=act.offsetLeft-20;}})();

(function(){var ar=document.documentElement.lang==='ar'||location.pathname.indexOf('/ar/')===0;var f=document.querySelector('.srch');if(!f)return;var inp=f.querySelector('input'),res=f.querySelector('.srch-res'),d=document.querySelector('.libm'),data=null,loading=false,q=[];
function norm(x){return (x||'').toLowerCase().replace(/[\u064b-\u065f]/g,'')}
function load(cb){if(data)return cb();q.push(cb);if(loading)return;loading=true;fetch('/assets/stories.json').then(function(r){return r.json()}).then(function(j){data=Object.keys(j).map(function(k){var o=j[k];o.id=k;return o});var c=q;q=[];c.forEach(function(f){f()})}).catch(function(){loading=false;q=[]})}
function show(){var q=norm(inp.value.trim());if(!q){res.hidden=true;return}load(function(){var out=data.filter(function(o){return norm(o.t).indexOf(q)>-1||norm(o.ta).indexOf(q)>-1}).slice(0,8);res.innerHTML='';if(!out.length){var e=document.createElement('div');e.className='srch-none';e.textContent=ar?'لا توجد نتائج':'No results';res.appendChild(e)}out.forEach(function(o){var useAr=ar&&o.ta;var a=document.createElement('a');a.href=(ar?'/ar':'')+'/book/'+o.id+'/';var t=document.createElement('span');t.textContent=useAr?o.ta:(o.t||o.ta);a.appendChild(t);res.appendChild(a)});res.hidden=false})}
inp.addEventListener('input',show);inp.addEventListener('focus',function(){if(inp.value)show();else load(function(){})});
document.addEventListener('click',function(e){if(!f.contains(e.target))res.hidden=true;if(d&&!d.contains(e.target))d.removeAttribute('open')});
if(d)d.addEventListener('toggle',function(){if(d.open)res.hidden=true});
f.addEventListener('submit',function(e){e.preventDefault();var a=res.querySelector('a');if(a)location.href=a.href});
})();
(function(){var b=document.querySelector('.srch-btn'),f=document.querySelector('.srch');if(!b||!f)return;b.addEventListener('click',function(e){e.stopPropagation();f.classList.toggle('open');if(f.classList.contains('open')){var i=f.querySelector('input');if(i)i.focus()}});})();

(function(){var b=document.querySelector('.theme-btn');if(!b)return;var d=document.documentElement;function sync(){b.setAttribute('aria-pressed',d.getAttribute('data-theme')==='dark'?'true':'false')}sync();b.addEventListener('click',function(){var on=d.getAttribute('data-theme')!=='dark';if(on)d.setAttribute('data-theme','dark');else d.removeAttribute('data-theme');try{localStorage.setItem('nn-theme',on?'dark':'light')}catch(e){}sync();window.dispatchEvent(new Event('nn-theme'))})})();

/* --- growth: campaign carry-over, real view counts, start/next events, continue reading --- */
(function(){
  var path=location.pathname.replace(/\/+$/,'')||'/';
  var ar=document.documentElement.lang==='ar'||location.pathname.indexOf('/ar/')===0;
  var gcs=document.querySelector('script[data-goatcounter]');
  var EP=gcs?gcs.getAttribute('data-goatcounter'):'https://novelnest-reads.goatcounter.com/count';
  function ev(p,t){
    /* send it ourselves with a beacon: count.js loads async and a fast click navigates before it runs */
    var url=EP+'?p='+encodeURIComponent(p)+'&t='+encodeURIComponent(t)+'&e=true&s='+((window.screen&&screen.width)||0)+'&b='+(navigator.webdriver?153:0)+'&q='+encodeURIComponent(location.search)+'&rnd='+Math.random().toString(36).slice(2,7);
    try{if(navigator.sendBeacon&&navigator.sendBeacon(url))return}catch(e){}
    try{if(window.goatcounter&&window.goatcounter.count){window.goatcounter.count({path:p,title:t,event:true});return}}catch(e){}
    try{var im=new Image();im.src=url}catch(e){}
  }

  /* 1. carry ref/campaign params through internal links */
  try{
    var sp=new URLSearchParams(location.search);
    var ref=sp.get('ref')||sp.get('utm_source'), camp=sp.get('campaign')||sp.get('utm_campaign');
    if(ref||camp){sessionStorage.setItem('nn-ref',ref||'');sessionStorage.setItem('nn-camp',camp||'');}
    else{ref=sessionStorage.getItem('nn-ref')||'';camp=sessionStorage.getItem('nn-camp')||'';}
    if(ref||camp){
      var suf='?ref='+encodeURIComponent(ref)+'&campaign='+encodeURIComponent(camp);
      var links=document.querySelectorAll('a[href^="/"]');
      for(var i=0;i<links.length;i++){
        var h=links[i].getAttribute('href');
        if(!h||h.indexOf('?')>-1||h.indexOf('#')>-1)continue;
        links[i].setAttribute('href',h+suf);
      }
    }
  }catch(e){}

  /* 3. chapter starts and next-chapter clicks as counter events */
  document.addEventListener('click',function(e){
    var a=(e.target&&e.target.closest)?e.target.closest('a[href*="/read/"]'):null;
    if(!a)return;
    var m=(a.getAttribute('href')||'').match(/\/read\/([^\/?#]+)\/(\d+)/);
    if(!m)return;
    var n=+m[2];
    if(n===1)ev('start:'+m[1],'start '+m[1]);
    else ev('next:'+m[1]+':'+n,'next '+m[1]+' ch'+n);
  },true);

  /* 4. continue where you left off, on the home page of the same language only */
  try{
    if(path==='/'||path==='/ar'){
      var pos=JSON.parse(localStorage.getItem('nn-pos')||'null');
      if(pos&&pos.slug&&pos.ch&&(!!pos.ar===ar)&&(Date.now()-pos.ts)<2592000000){
        fetch('/assets/stories.json').then(function(r){return r.json()}).then(function(j){
          var o=j[pos.slug];if(!o)return;
          var main=document.querySelector('main');if(!main)return;
          var title=(ar&&o.ta)?o.ta:o.t;
          var d=document.createElement('div');d.className='nncont';
          var a=document.createElement('a');a.className='nnc';
          a.href=(ar?'/ar':'')+'/read/'+pos.slug+'/'+pos.ch+'/';
          var e=document.createElement('span');e.className='nnc-e';
          e.textContent=(ar?'كمّل قراءة · الفصل ':'Continue reading · chapter ')+pos.ch;
          var n=document.createElement('span');n.className='nnc-n';n.textContent=title;
          var g=document.createElement('span');g.className='nnc-g';g.setAttribute('aria-hidden','true');
          g.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
          a.appendChild(e);a.appendChild(n);a.appendChild(g);
          d.appendChild(a);main.insertBefore(d,main.firstChild);
        }).catch(function(){});
      }
    }
  }catch(e){}
})();
