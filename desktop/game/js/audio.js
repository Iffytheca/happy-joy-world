let AC=null,mg=null,nextN=0,step=0;
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();mg=AC.createGain();mg.gain.value=.5;mg.connect(AC.destination)}catch(e){}}
function tone(f,t,d,type,v){if(!AC||S.muted)return;const o=AC.createOscillator(),gn=AC.createGain();o.type=type||'sine';o.frequency.value=f;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v||.12,t+.01);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn);gn.connect(mg);o.start(t);o.stop(t+d+.05)}
const SCALE=[0,2,4,7,9,12,14,16];
const PAT=[0,2,4,2,5,4,2,1,0,2,4,7,5,4,2,0];
function musicTick(){if(!AC||S.paused||S.state!=='play'&&S.state!=='title')return;const t=AC.currentTime;
 while(nextN<t+.2){const c=S.creep;let semi=SCALE[PAT[step%16]%8];
  // as creep rises: pitch drifts flat, some notes wrong, tempo slows
  let f=262*Math.pow(2,semi/12);f*=1-c*.05;if(c>.5&&step%7===3)f*=Math.pow(2,-1/12);if(c>.75&&step%5===2)f*=Math.pow(2,-6/12);
  tone(f,nextN,.5,c>.6?'triangle':'sine',.1);if(step%4===0)tone(f/2,nextN,.9,'sine',.06*(1+c));
  nextN+=.26*(1+c*.6);step++}}
function sfx(k){if(!AC||S.muted)return;const t=AC.currentTime;
 if(k==='star'){[784,988,1318].forEach((f,i)=>tone(f,t+i*.07,.3,'sine',.14))}
 else if(k==='pop'){tone(520,t,.12,'sine',.12);tone(780,t+.08,.15,'sine',.1)}
 else if(k==='warn'){for(let i=0;i<4;i++)tone(i%2?440:330,t+i*.15,.14,'square',.06)}
 else if(k==='glitch'){for(let i=0;i<10;i++)tone(rnd(80,900),t+i*.03,.05,'sawtooth',.05)}
 else if(k==='shutter'){tone(1800,t,.04,'square',.08);tone(900,t+.05,.06,'square',.08)}
 else if(k==='low'){tone(55,t,2,'sine',.2);tone(58,t,2,'sine',.15)}
 else if(k==='heartbeat'){tone(70,t,.14,'sine',.22);tone(60,t+.18,.18,'sine',.26)}
 else if(k==='scream'){for(let i=0;i<14;i++)tone(rnd(300,1600),t+i*.025,.07,'sawtooth',.14);tone(90,t,.6,'square',.2)}
 else if(k==='happy'){[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.1,.4,'sine',.13))}}
setInterval(musicTick,60);
