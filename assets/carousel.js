(function(){var c=document.getElementById('car');if(!c)return;var s=[].slice.call(c.querySelectorAll('.slide')),d=[].slice.call(c.querySelectorAll('.dot')),i=0,t;
function go(n){s[i].classList.remove('on');d[i].classList.remove('on');i=(n+s.length)%s.length;s[i].classList.add('on');d[i].classList.add('on');}
function auto(){clearInterval(t);t=setInterval(function(){go(i+1)},5500);}
c.querySelector('.prev').addEventListener('click',function(){go(i-1);auto()});
c.querySelector('.next').addEventListener('click',function(){go(i+1);auto()});
d.forEach(function(x,n){x.addEventListener('click',function(){go(n);auto()})});
c.addEventListener('mouseenter',function(){clearInterval(t)});c.addEventListener('mouseleave',auto);auto();})();
