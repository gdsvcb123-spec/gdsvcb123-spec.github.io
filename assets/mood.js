/* Genre mood: falling effect + generated music (Web Audio). No files, no autoplay. */
(function(){
var m=document.body.getAttribute('data-mood');if(!m)return;
var de=document.documentElement,xmas=de.classList.contains('xmas'),ar=de.lang==='ar';
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var sd=navigator.connection&&navigator.connection.saveData;
var dark=de.getAttribute('data-theme')==='dark';
/* ---------- music definitions ---------- */
var MU={
romance:{bpm:62,chords:[[57,60,64],[53,57,60],[52,55,60],[50,55,59]],bass:[45,41,36,43],sub:2,pat:[0,1,2,3,2,1,2,1],up:12,arp:'triangle',pad:'sine',padG:.5,arpG:.42,lp:2600,dly:.46,fb:.38,wet:.35},
sweet:{bpm:84,chords:[[60,64,67],[59,62,67],[57,60,64],[57,60,65]],bass:[48,43,45,41],sub:1,pat:[0,1,2,1],up:12,arp:'box',pad:'sine',padG:.3,arpG:.5,lp:4000,dly:.36,fb:.3,wet:.3},
mystery:{bpm:52,chords:[[50,53,57],[46,50,53],[43,46,50],[45,49,52]],bass:[38,34,31,33],thump:true,sub:0,pad:'triangle',padG:.45,mel:[[[1,74,2.5]],[],[[2,72,2]],[[0,73,1.5],[2,69,2]]],melW:'sine',melG:.5,lp:1600,dly:.62,fb:.5,wet:.45},
horror:{bpm:36,chords:[[38,44,50],[38,45,51],[37,44,49],[38,45,50]],sub:0,pad:'sawtooth',padG:.3,attack:3,mel:[[[2,86,3]],[],[[1,87,3]],[]],melW:'sine',melG:.12,noise:true,lp:420,dly:.8,fb:.5,wet:.4},
fantasy:{bpm:70,chords:[[50,57,61,64],[47,54,59,62],[43,50,54,59],[45,52,57,61]],bass:[38,35,31,33],sub:2,pat:[0,2,3,1,4,2,3,5],up:12,arp:'sine',pad:'sine',padG:.4,arpG:.4,lp:3600,dly:.5,fb:.45,wet:.5},
scifi:{bpm:96,chords:[[48,51,55],[44,48,51],[46,50,53],[43,47,50]],bass:[36,32,34,31],sub:4,pat:[0,2,1,2,0,2,1,3],up:12,arp:'sawtooth',pad:'triangle',padG:.35,arpG:.22,lp:1300,dly:.31,fb:.4,wet:.35,bassW:'square',bassG:.28},
royal:{bpm:66,chords:[[52,55,59],[48,52,55],[50,54,57],[47,51,54]],bass:[40,36,38,35],sub:2,pat:[0,1,2,1,2,1,0,1],up:12,arp:'triangle',pad:'sawtooth',padG:.18,attack:1.2,arpG:.4,lp:2200,dly:.4,fb:.3,wet:.3},
adventure:{bpm:100,chords:[[55,59,62],[48,55,60],[50,54,57],[55,59,62]],bass:[43,36,38,43],drum:true,sub:2,pat:[0,2,1,2,0,2,1,2],up:12,arp:'triangle',pad:'sine',padG:.25,arpG:.42,lp:3200,dly:.3,fb:.25,wet:.2}
};
function hz(n){return 440*Math.pow(2,(n-69)/12)}
function build(ctx,name,out){
var d=MU[name]||MU.sweet,beat=60/d.bpm,bar=beat*4;
var bus=ctx.createGain(),lp=ctx.createBiquadFilter(),comp=ctx.createDynamicsCompressor(),dl=ctx.createDelay(2),fb=ctx.createGain(),wet=ctx.createGain();
lp.type='lowpass';lp.frequency.value=d.lp;comp.threshold.value=-16;comp.knee.value=14;comp.ratio.value=5;
dl.delayTime.value=d.dly;fb.gain.value=d.fb;wet.gain.value=d.wet;
bus.connect(lp);lp.connect(comp);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(comp);comp.connect(out);
function tone(t,n,dur,type,peak,att,rel){
if(type==='box'){tone(t,n,dur,'sine',peak,.005,rel);tone(t,n+12,dur,'triangle',peak*.3,.005,rel);return}
var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(n);
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.setValueAtTime(peak,t+Math.max(att,dur-rel));g.gain.linearRampToValueAtTime(0.0001,t+dur);
o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.05)}
function pluck(t,n,dur,type,peak){
if(type==='box'){pluck(t,n,dur,'sine',peak);pluck(t,n+12,dur*.7,'triangle',peak*.3);return}
var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(n);
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.05)}
function thump(t,f0,f1,peak){var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+.14);g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(0.0001,t+.3);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.35)}
var nb=null;
function noise(t,dur,peak){if(!nb){nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);var a=nb.getChannelData(0);for(var i=0;i<a.length;i++)a[i]=Math.random()*2-1}
var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.frequency.value=380;f.Q.value=2;
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+dur*.5);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(f);f.connect(g);g.connect(bus);s.start(t);s.stop(t+dur+.1)}
function scheduleBar(i,t){
var k=i%d.chords.length,ch=d.chords[k];
ch.forEach(function(n){tone(t,n,bar+(d.attack||.6)*.5,d.pad,d.padG*.3,d.attack||.6,.8)});
if(d.bass){var r=d.bass[k];if(d.thump){thump(t,hz(r)*1.6,hz(r),.5);thump(t+beat*1.5,hz(r)*1.6,hz(r),.25)}else{tone(t,r,beat*2.8,d.bassW||'sine',d.bassG||.34,.04,.6);if(d.drum){tone(t+beat*2,r,beat*1.8,'sine',.26,.04,.4)}}}
if(d.drum){thump(t,120,48,.45);thump(t+beat*2,120,48,.35)}
if(d.sub){var steps=4*d.sub,sp=beat/d.sub;for(var s=0;s<steps;s++){var ix=d.pat[s%d.pat.length],note=ch[ix%ch.length]+Math.floor(ix/ch.length)*12+d.up;pluck(t+s*sp,note,Math.max(sp*3,.9),d.arp,d.arpG*.3)}}
if(d.mel){(d.mel[k]||[]).forEach(function(x){pluck(t+x[0]*beat,x[1],x[2]*beat+1.6,d.melW,d.melG*.4)})}
if(d.noise&&k%2===0)noise(t,bar*1.6,.05)}
return {bar:bar,scheduleBar:scheduleBar,bus:bus}}
if(window.__MOOD_TEST){window.__MOOD_TEST={MU:MU,build:build};return}
/* ---------- falling effect ---------- */
var FX={
romance:{n:20,col:['#b3203a','#d13a56','#9c1830'],sh:'petal',s:[6,11],v:[.5,1.1],sw:.7,sp:.03,a:.85},
sweet:{n:20,col:['#f2a6bd','#f7c2d2','#e88aa6'],sh:'petal',s:[5,9],v:[.4,.9],sw:.6,sp:.03,a:.85},
mystery:{n:12,col:dark?['#9a92a6','#b8b0c4']:['#1c1620','#2b2230'],sh:'feather',s:[10,16],v:[.35,.8],sw:1,sp:.02,a:.8},
horror:{n:14,col:dark?['#b9a7c4']:['#3a2230','#2b1a28'],sh:'drop',s:[3,5],v:[.8,1.5],sw:0,sp:0,a:.55},
fantasy:{n:22,col:['#d9a441','#f2d27a'],sh:'spark',s:[3,6],v:[-.35,-.1],sw:.5,sp:0,a:.9},
scifi:{n:20,col:['#3d8fb5','#6cc3e0'],sh:'dot',s:[1.5,3],v:[-.5,-.2],sw:.2,sp:0,a:.7},
royal:{n:16,col:['#d9a441','#c28d2a','#e8c36a'],sh:'petal',s:[3,6],v:[.4,.9],sw:.8,sp:.05,a:.85},
adventure:{n:16,col:['#c2571a','#a5461a','#8a5a2b','#d98a2b'],sh:'petal',s:[6,10],v:[.5,1.1],sw:.9,sp:.035,a:.85}
};
var cfg=FX[m]||FX.sweet;
if(!rm&&!sd&&!xmas){
var c=document.createElement('canvas');c.className='mfx';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
var x=c.getContext('2d'),W=0,H=0,ps=[],raf=0,last=0,N=window.innerWidth<700?Math.round(cfg.n*.6):cfg.n;
function size(){W=c.width=window.innerWidth;H=c.height=window.innerHeight}
size();window.addEventListener('resize',size,{passive:true});
function R(a,b){return a+Math.random()*(b-a)}
for(var i=0;i<N;i++)ps.push({x:R(0,W),y:R(0,H),s:R(cfg.s[0],cfg.s[1]),v:R(cfg.v[0],cfg.v[1]),ph:R(0,6.28),r:R(0,6.28),col:cfg.col[i%cfg.col.length],t:R(0,6.28)});
function shape(p){var s=p.s;x.beginPath();
if(cfg.sh==='petal'){x.moveTo(0,-s);x.quadraticCurveTo(s*.9,-s*.2,0,s);x.quadraticCurveTo(-s*.9,-s*.2,0,-s);x.fill()}
else if(cfg.sh==='feather'){x.moveTo(0,-s);x.quadraticCurveTo(s*.45,-s*.1,0,s);x.quadraticCurveTo(-s*.45,-s*.1,0,-s);x.fill();x.strokeStyle=p.col;x.lineWidth=.8;x.beginPath();x.moveTo(0,-s*1.1);x.lineTo(0,s*1.25);x.stroke()}
else if(cfg.sh==='drop'){x.moveTo(0,-s*2);x.quadraticCurveTo(s*1.2,s*.2,0,s);x.quadraticCurveTo(-s*1.2,s*.2,0,-s*2);x.fill()}
else if(cfg.sh==='spark'){x.moveTo(0,-s);x.lineTo(s*.25,-s*.25);x.lineTo(s,0);x.lineTo(s*.25,s*.25);x.lineTo(0,s);x.lineTo(-s*.25,s*.25);x.lineTo(-s,0);x.lineTo(-s*.25,-s*.25);x.closePath();x.fill()}
else{x.arc(0,0,s,0,6.283);x.fill()}}
function tick(now){var f=Math.min(3,(now-last)/16.7||1);last=now;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
for(var i=0;i<ps.length;i++){var p=ps[i];p.y+=p.v*f;p.ph+=.015*f;p.x+=Math.sin(p.ph)*cfg.sw*f;p.r+=cfg.sp*f;p.t+=.03*f;
if(p.v>0&&p.y>H+20){p.y=-20;p.x=R(0,W)}else if(p.v<0&&p.y<-20){p.y=H+20;p.x=R(0,W)}
x.globalAlpha=cfg.a*((cfg.sh==='spark'||cfg.sh==='dot')?(.45+.55*Math.sin(p.t)*Math.sin(p.t)):1);x.fillStyle=p.col;
var co=Math.cos(p.r),si=Math.sin(p.r);x.setTransform(co,si,-si,co,p.x,p.y);shape(p)}
raf=requestAnimationFrame(tick)}
function go(){if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick)}}
function halt(){cancelAnimationFrame(raf);raf=0}
document.addEventListener('visibilitychange',function(){document.hidden?halt():go()});
go()}
/* ---------- music control ---------- */
var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
var ctx=null,master=null,eng=null,timer=0,playing=false,nextT=0,bi=0;
var L=ar?{play:'شغل موسيقى',mute:'إيقاف الموسيقى',unmute:'تشغيل الموسيقى'}:{play:'Play music',mute:'Mute music',unmute:'Play music'};
var b=document.createElement('button');b.type='button';b.className='xm-btn xm-mini mm-btn lbl';b.setAttribute('aria-pressed','false');
b.innerHTML='<svg class="x-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg><svg class="x-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg><span class="mm-l"></span>';
var lbl=b.querySelector('.mm-l');lbl.textContent=L.play;b.setAttribute('aria-label',L.play);document.body.appendChild(b);
function save(v){try{localStorage.setItem('nn-mmusic',v)}catch(e){}}
function pump(){while(nextT<ctx.currentTime+1.5){eng.scheduleBar(bi,nextT);nextT+=eng.bar;bi++}}
function on(){if(playing)return;ctx=new AC();var cp=ctx.createGain();cp.gain.value=.55;cp.connect(ctx.destination);master=cp;eng=build(ctx,m,master);if(ctx.resume)ctx.resume();
playing=true;bi=0;nextT=ctx.currentTime+.15;pump();timer=setInterval(pump,250);b.classList.add('on');b.classList.remove('lbl');lbl.textContent='';b.setAttribute('aria-pressed','true');b.setAttribute('aria-label',L.mute);b.title=L.mute}
function off(){if(!playing)return;playing=false;clearInterval(timer);var c=ctx,g=master;ctx=null;master=null;try{g.gain.cancelScheduledValues(c.currentTime);g.gain.setTargetAtTime(0,c.currentTime,.05)}catch(e){}setTimeout(function(){try{c.close()}catch(e){}},400);b.classList.remove('on');b.classList.remove('lbl');lbl.textContent='';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',L.unmute);b.title=L.unmute}
b.addEventListener('click',function(){if(playing){off();save('off')}else{on();save('on')}});
document.addEventListener('visibilitychange',function(){if(!ctx)return;if(document.hidden&&playing)ctx.suspend();else if(playing)ctx.resume()});
var saved='';try{saved=localStorage.getItem('nn-mmusic')||''}catch(e){}
if(saved){b.classList.remove('lbl');lbl.textContent='';b.setAttribute('aria-label',saved==='on'?L.mute:L.unmute)}
if(saved==='on'){var re=function(e){if(b.contains(e.target))return;['pointerdown','keydown','touchend'].forEach(function(n){document.removeEventListener(n,re,true)});on()};['pointerdown','keydown','touchend'].forEach(function(n){document.addEventListener(n,re,true)})}
})();
