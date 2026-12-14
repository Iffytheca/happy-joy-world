const cv=document.getElementById('c'),g=cv.getContext('2d');
let W=0,H=0;function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}addEventListener('resize',rs);rs();
const WW=2200,WH=1500;
const $=id=>document.getElementById(id);
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key==='Escape')togglePause();secretKeys(e.key)});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
const ptr={on:false,x:0,y:0};
cv.addEventListener('pointerdown',e=>{ptr.on=true;ptr.x=e.clientX;ptr.y=e.clientY;ptr.tap=true;sunClick(e.clientX,e.clientY)});
cv.addEventListener('pointermove',e=>{ptr.mx=e.clientX;ptr.my=e.clientY;if(ptr.on){ptr.x=e.clientX;ptr.y=e.clientY}});
addEventListener('pointerup',()=>ptr.on=false);
function rnd(a,b){return a+Math.random()*(b-a)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function seeded(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const S={name:'Friend',stars:0,creep:0,time:0,paused:false,state:'title',done:{},lastEvent:-99,muted:false,reveal:0};
// real, standard, reversible browser hooks: no files, nothing saved beyond the game's own local save
addEventListener('beforeunload',e=>{if(S.state==='play'&&S.creep>.4){e.preventDefault();e.returnValue=''}});
let awayAt=0;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){awayAt=performance.now()}
 else if(awayAt&&S.state==='play'){const secs=(performance.now()-awayAt)/1000;awayAt=0;
  if(secs>2&&typeof say==='function'){const t=secs>20?"You were gone a long time. Joy counted every second.":"You came back. Good.";say(t,3500)}}});
let favCanvas=null;
function setFavicon(creep){if(!favCanvas){favCanvas=document.createElement('canvas');favCanvas.width=32;favCanvas.height=32}
 const x=favCanvas.getContext('2d');x.clearRect(0,0,32,32);const c=Math.min(1,creep);
 x.fillStyle=`rgb(${255-c*120},${222-c*150},${110+c*40})`;x.beginPath();x.arc(16,16,15,0,7);x.fill();
 x.fillStyle=c>.7?'#1a0f1f':'#4a2a4a';x.beginPath();x.arc(11,13,2.3,0,7);x.arc(21,13,2.3,0,7);x.fill();
 x.strokeStyle=c>.7?'#1a0f1f':'#4a2a4a';x.lineWidth=2;x.beginPath();
 if(c>.7)x.moveTo(9,21),x.lineTo(13,19),x.lineTo(16,22),x.lineTo(19,19),x.lineTo(23,21);
 else x.arc(16,18,6,.15*Math.PI,.85*Math.PI);
 x.stroke();
 let link=document.querySelector("link[rel~='icon']");if(!link){link=document.createElement('link');link.rel='icon';document.head.appendChild(link)}
 link.href=favCanvas.toDataURL('image/png')}
let favLast=-9;setInterval(()=>{if(S.state!=='play')return;if(Math.abs(S.creep-favLast)>.1){favLast=S.creep;setFavicon(S.creep)}},1000);
