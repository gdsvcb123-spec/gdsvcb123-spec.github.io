(function(){
var de=document.documentElement;
if(!de.classList.contains('xmas'))return;
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var sd=navigator.connection&&navigator.connection.saveData;
var p=location.pathname,reader=/\/read\//.test(p);
var home=!!document.querySelector('.rd');
/* Snow: one light canvas, no files. Off for reduced motion, data saver and chapter pages. */
if(!rm&&!sd&&!reader){
var c=document.createElement('canvas');c.className='xsnow';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
var x=c.getContext('2d'),W=0,H=0,fl=[],raf=0,N=window.innerWidth<700?26:46;
function size(){W=c.width=window.innerWidth;H=c.height=window.innerHeight}
size();window.addEventListener('resize',size,{passive:true});
for(var i=0;i<N;i++)fl.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.2,v:.35+Math.random()*.7,s:Math.random()*6.28,a:.35+Math.random()*.45});
function tick(){x.clearRect(0,0,W,H);x.fillStyle='#fff';x.strokeStyle='rgba(110,130,165,.55)';x.lineWidth=.8;for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=f.v;f.s+=.012;f.x+=Math.sin(f.s)*.4;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}x.globalAlpha=f.a;x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.fill();x.stroke()}raf=requestAnimationFrame(tick)}
function go(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function halt(){cancelAnimationFrame(raf);raf=0}
document.addEventListener('visibilitychange',function(){document.hidden?halt():go()});
go();
}
/* Music: public-domain carols (Jingle Bells 1857, Deck the Halls, We Wish You a Merry Christmas) played live with Web Audio. No audio file, so no download. Starts only after a tap. */
if(!home)return;
var ar=!!document.querySelector('.rd[data-ar]');
var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
var T=[
[[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],[72,4]],
[[67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,1],[64,.5],[65,.5],[62,1],[64,1.5],[62,.5],[60,1],[59,1],[60,3]],
[[62,1],[67,1],[67,.5],[69,.5],[67,.5],[66,.5],[64,1],[64,1],[64,1],[69,1],[69,.5],[71,.5],[69,.5],[67,.5],[66,1],[62,1],[62,1],[71,1],[71,.5],[72,.5],[71,.5],[69,.5],[67,1],[64,1],[62,.5],[62,.5],[64,1],[69,1],[66,1],[67,3]]
];
var ctx=null,master=null,timer=0,ti=0,playing=false,B=.4;
function note(m,t,d){var f=440*Math.pow(2,(m-69)/12),g=ctx.createGain(),o=ctx.createOscillator(),o2=ctx.createOscillator(),g2=ctx.createGain();
o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2;g2.gain.value=.25;
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+Math.max(d,.6)+.7);
o.connect(g);o2.connect(g2);g2.connect(g);g.connect(master);o.start(t);o2.start(t);o.stop(t+d+1.4);o2.stop(t+d+1.4)}
function play(){if(!playing)return;var s=T[ti%T.length],t=ctx.currentTime+.1,e=0;ti++;
for(var i=0;i<s.length;i++){note(s[i][0],t+e*B,s[i][1]*B);e+=s[i][1]}
timer=setTimeout(play,(e*B+1.6)*1000)}
function on(){if(playing)return;if(!ctx){ctx=new AC();var cp=ctx.createDynamicsCompressor();cp.threshold.value=-14;cp.knee.value=12;cp.ratio.value=6;cp.attack.value=.003;cp.release.value=.25;master=ctx.createGain();master.gain.value=.6;master.connect(cp);cp.connect(ctx.destination)}
if(ctx.resume)ctx.resume();playing=true;b.classList.add('on');b.setAttribute('aria-pressed','true');play()}
function off(){if(!playing)return;playing=false;clearTimeout(timer);var c=ctx,m=master;ctx=null;master=null;if(c){try{m.gain.cancelScheduledValues(c.currentTime);m.gain.setTargetAtTime(0,c.currentTime,.05)}catch(e){}setTimeout(function(){try{c.close()}catch(e){}},400)}b.classList.remove('on');b.setAttribute('aria-pressed','false')}
var L=ar?{play:'شغل موسيقى',mute:'إيقاف الموسيقى',unmute:'تشغيل الموسيقى',close:'إغلاق'}:{play:'Play music',mute:'Mute music',unmute:'Play music',close:'Close'};
var b=document.createElement('button');b.type='button';b.className='xm-btn xm-mini';b.hidden=true;b.setAttribute('aria-pressed','false');
b.innerHTML='<svg class="x-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg><svg class="x-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';
b.setAttribute('aria-label',L.unmute);b.title=L.unmute;
document.body.appendChild(b);
function save(v){try{localStorage.setItem('nn-xmusic',v)}catch(e){}}
function lab(){var t=playing?L.mute:L.unmute;b.setAttribute('aria-label',t);b.title=t}
var ov=document.createElement('div');ov.className='xm-ov';ov.hidden=true;
ov.innerHTML='<div class="xm-card"><button type="button" class="xm-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg><span></span></button><button type="button" class="xm-x"></button></div>';
ov.querySelector('.xm-go span').textContent=L.play;var xb=ov.querySelector('.xm-x');xb.textContent='\u00d7';xb.setAttribute('aria-label',L.close);
document.body.appendChild(ov);
function hideOv(){ov.classList.add('out');setTimeout(function(){ov.hidden=true},400);b.hidden=false}
ov.querySelector('.xm-go').addEventListener('click',function(){on();lab();save('on');hideOv()});
xb.addEventListener('click',function(){save('off');hideOv()});
b.addEventListener('click',function(){if(playing){off();save('off')}else{on();save('on')}lab()});
document.addEventListener('visibilitychange',function(){if(!ctx)return;if(document.hidden&&playing){ctx.suspend()}else if(playing){ctx.resume()}});
var saved='';try{saved=localStorage.getItem('nn-xmusic')||''}catch(e){}
if(!saved){ov.hidden=false}else{b.hidden=false;if(saved==='on'){var re=function(e){if(b.contains(e.target))return;['pointerdown','keydown','touchend'].forEach(function(n){document.removeEventListener(n,re,true)});on();lab()};['pointerdown','keydown','touchend'].forEach(function(n){document.addEventListener(n,re,true)})}}
})();
