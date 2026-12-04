(function(){var ar=document.documentElement.lang==='ar',rows=[],view=[],shown=0,B=24;
var B0=0;var list=document.getElementById('bk-l'),more=document.getElementById('bk-more'),q=document.getElementById('bk-q'),g=document.getElementById('bk-g'),s=document.getElementById('bk-s'),st=document.getElementById('bk-st'),cnt=document.getElementById('bk-c');
function mk(r){var base=r.h.replace('/book/','/read/');var c=document.createElement('article');c.className='bl-card';
function E(t,cl,tx){var e=document.createElement(t);if(cl)e.className=cl;if(tx!=null)e.textContent=tx;return e}
var cv=E('a','bl-cov');cv.href=r.h;cv.tabIndex=-1;cv.setAttribute('aria-hidden','true');var i=E('img','bl-th');i.src=r.th;i.width=240;i.height=360;i.alt='';i.loading='lazy';i.decoding='async';cv.appendChild(i);cv.appendChild(E('span','bl-bg',r.g));
var b=E('div','bl-b'),h=E('h2','bl-t'),ta=E('a','bl-ta',r.t);ta.href=r.h;h.appendChild(ta);b.appendChild(h);
var bd=E('div','bl-bd');bd.appendChild(E('span','bl-st '+r.k,r.s));bd.appendChild(E('span','bl-m',r.n+' '+(ar?'فصول':'chapters')));b.appendChild(bd);
b.appendChild(E('div','bl-au',ar?'بقلم إدوارد':'by Edward'));b.appendChild(E('p','bl-d',r.b));
var ul=E('ul','bl-ch');(r.c||[]).forEach(function(x){var li=E('li'),a=E('a');a.href=base+x[0]+'/';a.appendChild(E('span','bl-cn',(ar?'فصل ':'Ch. ')+x[0]));a.appendChild(E('span','bl-ct',x[1]));li.appendChild(a);ul.appendChild(li)});b.appendChild(ul);
c.appendChild(cv);c.appendChild(b);return c}
function more1(){var end=Math.min(shown+B,view.length),fr=document.createDocumentFragment();for(;shown<end;shown++)fr.appendChild(mk(view[shown]));list.appendChild(fr);more.hidden=shown>=view.length}
function apply(){var t=q.value.trim().toLowerCase(),gg=g.value;view=rows.filter(function(r){return(!gg||r.g===gg)&&(!st.value||r.k===st.value)&&(!t||(r.t+' '+r.b+' '+r.g).toLowerCase().indexOf(t)>-1)});if(s.value==='pop')view=view.slice().sort(function(a,b){return b.v-a.v});else if(s.value==='az')view=view.slice().sort(function(a,b){return a.t.localeCompare(b.t,ar?'ar':'en')});list.innerHTML='';shown=0;more1();cnt.textContent=view.length+(ar?' رواية':' novels');if(!view.length){more.hidden=false;more.textContent=ar?'لا توجد نتائج.':'No matches.'}else more.textContent=ar?'جارٍ التحميل...':'Loading...'}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(e){if(e[0].isIntersecting&&shown<view.length)more1()},{rootMargin:'900px'}):null;
fetch('/assets/catalog-'+(ar?'ar':'en')+'.json?v=4').then(function(r){return r.json()}).then(function(j){rows=j;apply();if(io)io.observe(more);else{while(shown<view.length)more1()}
var t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(apply,150)});g.addEventListener('change',apply);st.addEventListener('change',apply);s.addEventListener('change',apply)}).catch(function(){more.textContent=ar?'تعذر التحميل.':'Could not load the list.'});
})();
