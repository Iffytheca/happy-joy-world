const R=seeded(77);
const P={x:300,y:1200,vx:0,vy:0,face:1,bob:0};
const trees=[],flowers=[],stars=[],clouds=[];
for(let i=0;i<16;i++)trees.push({x:150+R()*(WW-300),y:250+R()*(WH-350),s:.8+R()*.6});
const BIGTREE={x:1650,y:300,s:1.6,big:1};trees.push(BIGTREE);
const secretStar={x:BIGTREE.x+6,y:BIGTREE.y+18,got:false,secret:true};
for(let i=0;i<70;i++)flowers.push({x:60+R()*(WW-120),y:150+R()*(WH-200),c:['#ff8fc0','#ffd36e','#b3a0ff','#8fe3ff'][i%4],s:.7+R()*.6,ph:R()*6});
for(let i=0;i<9;i++)clouds.push({x:R()*WW,y:30+R()*180,s:.8+R()*.8,sp:6+R()*10});
const STARPOS=[[520,1050],[900,1250],[1300,1150],[1750,1250],[2000,900],[1500,800],[1000,820],[500,650],[800,420],[1250,500],[1850,550],[1700,360]];
const SECRET_STAR=1700,GATE={x:1100,y:140};
STARPOS.forEach((p,i)=>stars.push({x:p[0],y:p[1],got:false,i}));
const BUN={x:430,y:1130};
// real sprite assets for the two characters (separate image files, not canvas shapes); fall back to the old vector draw until loaded
const PLAYER_IMG=new Image();PLAYER_IMG.src='assets/player.png';
const BUN_IMG=new Image();BUN_IMG.src='assets/bun.png';
const JOY={x:1000,y:700,vis:0};
// bonus stars: unlocked only after the player escapes through the gate once and chooses to keep exploring
const BONUSPOS=[[2080,760],[260,330],[1900,1180]];
const bonusStars=BONUSPOS.map((p,i)=>({x:p[0],y:p[1],got:false,i}));
const BONUSLINES=["Past the gate, the colours are different. Realer, somehow.","Joy's voice is further away out here. That is new.","The last golden star. The meadow holds its breath."];
// hand-sketched ink look for Joy: jittered, unstable outlines + grain, instead of clean geometric shapes
function jseed(i){const t=Math.floor(S.time*7);const x=Math.sin((i+1)*12.9898+t*78.233)*43758.5453;return x-Math.floor(x)}
function jx(i,amt){return(jseed(i*2)-.5)*2*amt}
function jy(i,amt){return(jseed(i*2+1)-.5)*2*amt}
function roughLine(pts,jitter){ // pts: [[x,y],...] draws a wobbly inked line through subdivided points
 g.beginPath();let k=0;
 for(let i=0;i<pts.length-1;i++){const[x0,y0]=pts[i],[x1,y1]=pts[i+1],segs=3;
  for(let s=0;s<=segs;s++){const t=s/segs,x=x0+(x1-x0)*t+jx(k,jitter),y=y0+(y1-y0)*t+jy(k,jitter);k++;if(i===0&&s===0)g.moveTo(x,y);else g.lineTo(x,y)}}}
let grainPattern=null;
function getGrain(){if(grainPattern)return grainPattern;const nc=document.createElement('canvas');nc.width=48;nc.height=48;const nx=nc.getContext('2d');
 for(let i=0;i<500;i++){nx.fillStyle=`rgba(0,0,0,${Math.random()*.18})`;nx.fillRect(Math.random()*48,Math.random()*48,1,1)}
 grainPattern=g.createPattern(nc,'repeat');return grainPattern}
const BUNLINES=[["Hi! Welcome to Happy Joy World! Collect the sun stars!"],["Isn't everything wonderful? Everything is wonderful."],["Did the flowers always look at you like that? No. Of course they did."],["Please keep smiling. It helps."],["You can leave any time. ...Why would you?"]];
let bunSaid=-1,pauseMsg=null,bunClicks=0;
function chapter(){return Math.min(4,Math.floor(S.stars/3))}
const WHISPERS=["(the flowers whisper: stay... stay...)","(something hums the happy song, off key)","(you feel like you have done this before)","(Joy is always watching. Joy is always smiling.)","(the path behind you is gone now)","(don't turn around. Joy is closer than before.)","(the air feels thinner here)","(you counted the stars wrong. there were always thirteen.)"];
let whisperI=0;
// if the game state gets poked (console, cheats) in a way normal play never does, Joy gets permanently worse about it
let _prevStars=0,_prevCreep=0,_tamper=0;
function joyRevenge(tag){if(S.fate)return;S.fate=1;S.creep=Math.max(S.creep,.55);S.glitch=1;sfx('glitch');buzz([50,30,50,30,150]);
 const lines={cheat:"Something changed that Joy didn't allow. Fate is less kind now.",deleteJoy:"You tried to delete Joy. Joy does not forget that."};
 say(lines[tag]||lines.cheat,4500)}
function checkIntegrity(){
 if(S.state!=='play'){_prevStars=S.stars;_prevCreep=S.creep;return}
 if(S.stars<_prevStars)_tamper+=3;else if(S.stars>_prevStars+1)_tamper+=2;
 if(S.creep<_prevCreep-.05)_tamper+=2;
 _prevStars=S.stars;_prevCreep=S.creep;
 if(_tamper>=2&&!S.fate)joyRevenge('cheat')}
function updateWorld(dt){
 checkIntegrity();
 let dx=0,dy=0;if(keys['arrowleft']||keys['a'])dx--;if(keys['arrowright']||keys['d'])dx++;if(keys['arrowup']||keys['w'])dy--;if(keys['arrowdown']||keys['s'])dy++;
 if(ptr.on){const sx=W/2+(P.x-cam.x)-W/2,tx=ptr.x-(W/2),ty=ptr.y-(H/2);const d=Math.hypot(tx,ty);if(d>14){dx=tx/d;dy=ty/d}}
 const l=Math.hypot(dx,dy);if(l>0){dx/=l;dy/=l;P.bob+=dt*12;if(dx)P.face=dx>0?1:-1}
 const sp=190*(1-S.creep*.12);P.x=clamp(P.x+dx*sp*dt,40,WW-40);P.y=clamp(P.y+dy*sp*dt,90,WH-40);P.moving=l>0;
 S.idle=l>0?0:(S.idle||0)+dt;
 for(const s of stars)if(!s.got&&Math.hypot(P.x-s.x,P.y-s.y)<34){s.got=true;S.stars++;sfx('star');S.creep=Math.max(S.creep,S.stars/12*.95);onStar()}
 if(!secretStar.got&&Math.hypot(P.x-secretStar.x,P.y-secretStar.y)<60&&(keys['e']||ptr.tap)){secretStar.got=true;S.done.secretStar=1;sfx('star');say("A hidden star behind the big tree! Joy didn't know you'd find that one.",4500)}
 if(Math.hypot(P.x-BUN.x,P.y-BUN.y)<110&&bunSaid!==chapter()){bunSaid=chapter();say(BUNLINES[chapter()][0],4500)}
 if(Math.hypot(P.x-BUN.x,P.y-BUN.y)<60&&(keys['e']||ptr.tap)&&!S._bunCd){S._bunCd=1;bunClicks++;setTimeout(()=>S._bunCd=0,500);
  if(bunClicks===8&&!S.done.bun8){S.done.bun8=1;say("Mr Bun: 'I used to be a person, you know. Just kidding! Ha ha ha. Ha.'",4500);S.glitch=.3}}
 if(S.stars>=12&&!S.done.escaped&&Math.hypot(P.x-GATE.x,P.y-GATE.y-40)<70&&S.state==='play'){S.done.escaped=1;startReveal()}
 if(S.bonusActive)for(const bs of bonusStars)if(!bs.got&&Math.hypot(P.x-bs.x,P.y-bs.y)<34){bs.got=true;S.bonusFound=(S.bonusFound||0)+1;sfx('star');say(BONUSLINES[bs.i],4200);if(S.bonusFound>=3)enqueue(()=>trueEnding())}
 // Joy creeps in only when you stand still or later chapters; at high creep Joy actively stalks the player
 JOY.vis+=((S.creep>.45?(S.idle>3?1:.35):0)-JOY.vis)*dt*.8;
 const ch=chapter();const chase=S.creep>(.65-(S.visitBonus||0)-(S.fate?.15:0));
 if(chase){const dxj=P.x-JOY.x,dyj=P.y-JOY.y,dj=Math.hypot(dxj,dyj)||1;const sp2=(38+S.creep*34)*(S.fate?1.2:1);JOY.x+=dxj/dj*sp2*dt;JOY.y+=dyj/dj*sp2*dt;
  const near=Math.hypot(P.x-JOY.x,P.y-JOY.y);if(near<260&&!S._hb){S._hb=1;sfx('heartbeat');buzz(40)}if(near>=260)S._hb=0;
  if(near<70&&!S.done.jump2&&S.stars>=Math.max(3,8-Math.round((S.visitBonus||0)*20)-(S.fate?3:0))){enqueue(()=>jumpscare2())}}
 else{const tx=[1000,1000,900,700,560][ch],ty=[700,700,800,900,950][ch];JOY.x+=(tx-JOY.x)*dt*.2;JOY.y+=(ty-JOY.y)*dt*.2}
 if(S.idle>18&&S.idle%7<dt+.02){say(WHISPERS[whisperI++%WHISPERS.length],3800)}
 if(S.creep>.5&&Math.random()<dt*.02)flickerTitle();
 updateBalloons(dt);ptr.tap=false;
}
const origTitle=document.title;
function flickerTitle(){const bad=['h a p p y','j o y . e x e','IT SEES YOU','happy joy w0rld','...stay...'];document.title=bad[Math.floor(rnd(0,bad.length))];setTimeout(()=>document.title=origTitle,900)}
const cam={x:P.x,y:P.y};
function drawFace(x,y,r,look,wide){ // happy face, eyes look at look
 g.fillStyle='#4a2a4a';
 const lx=look?clamp(look.x/30,-1,1):0,ly=look?clamp(look.y/30,-1,1):-.2;
 for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.arc(x+s*r*.38,y-r*.1,r*.2,0,7);g.fill();g.fillStyle='#3a1f3a';g.beginPath();g.arc(x+s*r*.38+lx*r*.08,y-r*.1+ly*r*.08,r*.1,0,7);g.fill()}
 g.strokeStyle='#3a1f3a';g.lineWidth=Math.max(1.5,r*.07);g.lineCap='round';g.beginPath();g.arc(x,y+r*.12,r*(.35+wide*.25),.15*Math.PI,.85*Math.PI);g.stroke();
 if(wide>.6){g.fillStyle='#fff';g.beginPath();g.arc(x,y+r*.12,r*(.35+wide*.25),.15*Math.PI,.85*Math.PI);g.fill()}
}
function drawWorld(){
 const c=S.creep,t=S.time;
 cam.x+=(P.x-cam.x)*.12;cam.y+=(P.y-cam.y)*.12;
 const ox=clamp(cam.x,W/2,WW-W/2),oy=clamp(cam.y,H/2,WH-H/2);
 // sky/ground
 const sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,mix([140,215,255],[110,90,140],c));sk.addColorStop(1,mix([255,225,240],[170,120,150],c));g.fillStyle=sk;g.fillRect(0,0,W,H);
 g.save();g.translate(W/2-ox,H/2-oy);
 // clouds
 for(const k of clouds){const x=((k.x+t*k.sp)%(WW+400))-200,y=k.y;g.fillStyle=`rgba(255,255,255,${.9-c*.3})`;for(let j=0;j<4;j++){g.beginPath();g.arc(x+j*34*k.s,y+(j%2)*8,34*k.s,0,7);g.fill()}
  if(c>.55){drawFace(x+50*k.s,y+6,24*k.s,{x:P.x-x,y:P.y-y},.9)}}
 // ground
 g.fillStyle=mix([150,230,150],[90,130,100],c);g.beginPath();g.rect(0,240,WW,WH);g.fill();
 for(let i=0;i<30;i++){g.fillStyle=mix([170,240,165],[105,145,115],c);g.beginPath();g.ellipse(100+R()*0+i*75,300+((i*137)%1100),60,22,0,0,7);g.fill()}
 // path to gate
 g.fillStyle=mix([255,235,190],[170,150,140],c);g.beginPath();g.moveTo(GATE.x-40,GATE.y+80);g.lineTo(GATE.x+40,GATE.y+80);g.lineTo(BUN.x+60,BUN.y+30);g.lineTo(BUN.x-60,BUN.y+30);g.fill();
 // gate
 drawGate();
 // flowers
 for(const f of flowers){const sw=Math.sin(t*2+f.ph)*3;g.strokeStyle='#58b86a';g.lineWidth=3;g.beginPath();g.moveTo(f.x,f.y+18*f.s);g.lineTo(f.x+sw,f.y);g.stroke();g.fillStyle=f.c;for(let j=0;j<6;j++){const a=j*1.047+t*.3;g.beginPath();g.arc(f.x+sw+Math.cos(a)*11*f.s,f.y+Math.sin(a)*11*f.s,8*f.s,0,7);g.fill()}
  g.fillStyle='#fff3b0';g.beginPath();g.arc(f.x+sw,f.y,10*f.s,0,7);g.fill();
  if(c>.12||true){const d=Math.hypot(P.x-f.x,P.y-f.y);drawFace(f.x+sw,f.y,10*f.s,c>.3?{x:P.x-f.x,y:P.y-f.y}:null,clamp((c-.25)*2.2,0,1))}}
 // bunny
 drawBun();
 // trees & player & stars sorted by y
 const items=[];trees.forEach(o=>items.push({y:o.y,f:()=>drawTree(o)}));
 items.push({y:P.y,f:drawPlayer});
 stars.forEach(s=>{if(!s.got)items.push({y:s.y,f:()=>drawStar(s)})});
 if(!secretStar.got)items.push({y:secretStar.y,f:()=>drawStar(secretStar)});
 if(S.bonusActive)for(const bs of bonusStars)if(!bs.got)items.push({y:bs.y,f:()=>drawBonusStar(bs)});
 if(JOY.vis>.05)items.push({y:JOY.y,f:drawJoy});
 items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
 drawBalloons();
 g.restore();
 // mood overlays
 if(c>0){const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*(.5-c*.3),W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,'rgba(30,5,40,0)');v.addColorStop(1,`rgba(30,5,40,${c*.7})`);g.fillStyle=v;g.fillRect(0,0,W,H)}
 if(c>.6){g.save();g.globalAlpha=(c-.6)*1.3;g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,W,H);g.restore()}
 if(c>.7&&S._hb){g.fillStyle=`rgba(140,10,30,${(Math.sin(t*5)*.5+.5)*(c-.7)*.5})`;g.fillRect(0,0,W,H)}
 if(c>.3){g.globalAlpha=Math.min(.12,(c-.3)*.25);for(let i=0;i<H;i+=3){g.fillStyle=i%6?'#000':'#fff';g.fillRect(0,i,W,1)}g.globalAlpha=1}
 if(S.glitch>0){S.glitch-=1/60;for(let i=0;i<6;i++){g.fillStyle=`rgba(${i%2?255:0},${i%3?80:255},255,.25)`;g.fillRect(0,rnd(0,H),W,rnd(2,18))}}
 drawSun();
}
function mix(a,b,t){return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`}
function drawTree(o){const s=o.s;g.fillStyle=mix([150,100,70],[80,60,60],S.creep);g.fillRect(o.x-9*s,o.y-30*s,18*s,50*s);
 g.fillStyle=mix([110,215,130],[70,110,90],S.creep);for(const[a,b,r]of[[0,-70,46],[-28,-45,36],[28,-45,36]]){g.beginPath();g.arc(o.x+a*s,o.y+b*s,r*s,0,7);g.fill()}
 if(S.creep>.4){g.fillStyle='#2a1a2a';for(const sd of[-1,1]){g.beginPath();g.ellipse(o.x+sd*14*s,o.y-72*s,6*s,9*s,0,0,7);g.fill()}}
 if(o.big&&!stars.secret){/* secret star is placed behind the big tree */}}
function drawStar(s){const y=s.y+Math.sin(S.time*3+s.i)*5;g.save();g.translate(s.x,y);g.rotate(Math.sin(S.time+s.i)*.2);g.fillStyle='rgba(255,240,150,.35)';g.beginPath();g.arc(0,0,30,0,7);g.fill();g.fillStyle='#ffd23f';g.beginPath();for(let i=0;i<10;i++){const r=i%2?9:20,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();drawFace(0,2,11,{x:P.x-s.x,y:P.y-s.y},0);g.restore()}
function drawBonusStar(s){const y=s.y+Math.sin(S.time*3+s.i)*5;g.save();g.translate(s.x,y);g.rotate(Math.sin(S.time+s.i)*.2);g.fillStyle='rgba(255,215,120,.45)';g.beginPath();g.arc(0,0,36,0,7);g.fill();g.fillStyle='#ffe9a8';g.beginPath();for(let i=0;i<10;i++){const r=i%2?11:24,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();drawFace(0,2,13,{x:P.x-s.x,y:P.y-s.y},0);g.restore()}
function drawPlayer(){const b=P.moving?Math.abs(Math.sin(P.bob))*8:Math.sin(S.time*3)*2;g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(P.x,P.y+22,22,8,0,0,7);g.fill();
 if(PLAYER_IMG.complete&&PLAYER_IMG.naturalWidth)g.drawImage(PLAYER_IMG,P.x-40,P.y-b-40,80,80);
 else{g.fillStyle='#ff9ec7';g.beginPath();g.ellipse(P.x,P.y-b,24,26,0,0,7);g.fill();g.fillStyle='#ffc1dc';g.beginPath();g.ellipse(P.x-8,P.y-b-10,8,6,0,0,7);g.fill()}
 g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.arc(P.x+s*9+P.face*2,P.y-b-4,6,0,7);g.fill()}g.fillStyle='#3a1f3a';for(const s of[-1,1]){g.beginPath();g.arc(P.x+s*9+P.face*4,P.y-b-4,3,0,7);g.fill()}
 g.strokeStyle='#3a1f3a';g.lineWidth=2.5;g.beginPath();g.arc(P.x+P.face*2,P.y-b+4,7,.1*Math.PI,.9*Math.PI);g.stroke()}
function drawBun(){const x=BUN.x,y=BUN.y;g.fillStyle='rgba(0,0,0,.15)';g.beginPath();g.ellipse(x,y+24,26,8,0,0,7);g.fill();
 if(BUN_IMG.complete&&BUN_IMG.naturalWidth)g.drawImage(BUN_IMG,x-55,y-85,110,160);
 else{g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*10,y-48,7,22,s*.12,0,7);g.fill()}g.beginPath();g.ellipse(x,y,28,26,0,0,7);g.fill()}
 drawFace(x,y-2,22,{x:P.x-x,y:P.y-y},clamp((S.creep-.3)*1.5,0,1));
 g.fillStyle='#ff8fc0';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('Mr Bun',x,y+44)}
function drawGate(){const x=GATE.x,y=GATE.y,open=S.stars>=12;const cols=['#ff6f91','#ffb86c','#ffe66d','#7ddc8a','#6ec6ff','#b69cff'];
 for(let i=0;i<6;i++){g.strokeStyle=cols[i];g.lineWidth=12;g.globalAlpha=open?1:.35;g.beginPath();g.arc(x,y+80,70-i*10,Math.PI,0);g.stroke()}g.globalAlpha=1;
 if(open){g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(x,y+70,22,40,0,0,7);g.fill()}
 g.fillStyle='#8a5a8a';g.font='bold 14px sans-serif';g.textAlign='center';g.fillText(open?'The Rainbow Gate is open!':'Rainbow Gate ('+S.stars+'/12 stars)',x,y+110)}
function drawJoy(){const a=JOY.vis*.9,c=S.creep;g.save();g.globalAlpha=a;
 const jit=c>.5?(Math.random()-.5)*c*6:0;g.translate(JOY.x+jit,JOY.y);
 const sway=Math.sin(S.time*1.1)*(2+c*3);
 // faint dark halo behind her at high creep, for depth instead of a flat silhouette
 if(c>.3){const halo=g.createRadialGradient(0,-80,10,0,-80,110);halo.addColorStop(0,`rgba(20,5,25,${(c-.3)*.35})`);halo.addColorStop(1,'rgba(20,5,25,0)');g.fillStyle=halo;g.beginPath();g.arc(0,-80,110,0,7);g.fill()}
 // ground shadow, soft-edged
 const shGrad=g.createRadialGradient(0,4,2,0,4,26);shGrad.addColorStop(0,`rgba(10,0,15,${.35+c*.2})`);shGrad.addColorStop(1,'rgba(10,0,15,0)');
 g.fillStyle=shGrad;g.beginPath();g.ellipse(0,4,26,9,0,0,7);g.fill();
 // thin arms hang at the sides, swaying, each a tapered double-curve (not a single stroke) with individual clawed fingers
 for(const s of[-1,1]){const shx=s*18,shy=-116,ex=s*(28+Math.sin(S.time*.8+s)*3+c*7),ey=-38+Math.cos(S.time*.8+s)*4-c*10;
  const mx=s*24+sway*.4,my=-80;
  g.fillStyle=mix([222,212,226],[55,46,64],Math.min(1,c*1.2));
  g.beginPath();g.moveTo(shx+sway*.3,shy);g.quadraticCurveTo(mx,my,ex+sway,ey);
  g.quadraticCurveTo(mx+s*2.5,my+2,shx+sway*.3+s*5,shy+2);g.closePath();g.fill();
  const fingers=c>.55?4:3,fcol=c>.55?'rgba(25,14,30,.9)':mix([222,212,226],[55,46,64],Math.min(1,c*1.2));
  g.strokeStyle=fcol;g.lineWidth=c>.55?2.4:3;g.lineCap='round';
  for(let f=0;f<fingers;f++){const spread=(f-(fingers-1)/2)*4.5;g.beginPath();g.moveTo(ex+sway,ey);g.quadraticCurveTo(ex+sway+spread*.6,ey+9,ex+sway+spread,ey+(c>.55?17:12));g.stroke()}}
 // body: a tall tapered robe with a tattered hem, shaded with a gradient instead of a flat fill
 const bgrad=g.createLinearGradient(-20,-118,20,0);
 const b1=mix([248,240,250],[150,140,160],Math.min(1,c*1.1)),b2=mix([215,204,222],[95,84,108],Math.min(1,c*1.2));
 bgrad.addColorStop(0,b1);bgrad.addColorStop(.55,b2);bgrad.addColorStop(1,mix([200,190,210],[60,50,70],Math.min(1,c*1.2)));
 g.fillStyle=bgrad;g.beginPath();g.moveTo(-15,-118);g.quadraticCurveTo(-23+sway*.2,-55,-16+sway*.3,-14);
 const teeth=7,hw=16+sway*.3;for(let i=0;i<=teeth;i++){const tx=-hw+(2*hw)*(i/teeth),ty=i%2?2:-6+Math.sin(S.time*2+i)*1.5;g.lineTo(tx,ty)}
 g.quadraticCurveTo(23+sway*.2,-55,15,-118);g.closePath();g.fill();
 // a subtle inner shadow down the center for form
 g.fillStyle='rgba(20,10,25,.12)';g.beginPath();g.ellipse(2,-55,5,55,0,0,7);g.fill();
 // head, slightly tilted, shaded
 g.save();g.translate(0+sway*.2,-140);g.rotate(sway*.01);
 const hgrad=g.createRadialGradient(-6,-8,2,0,0,24);
 hgrad.addColorStop(0,mix([250,244,252],[225,214,228],Math.min(1,c*1.1)));hgrad.addColorStop(1,mix([230,220,235],[160,150,168],Math.min(1,c*1.1)));
 g.fillStyle=hgrad;g.beginPath();g.ellipse(0,0,20,23,0,0,7);g.fill();
 // a few limp hair strands draped over the forehead, more as creep rises
 if(c>.15){g.strokeStyle=mix([210,198,216],[35,28,42],Math.min(1,c*1.1));g.lineWidth=1.6;
  for(const s2 of[-1.4,-.5,.5,1.4]){const hx=s2*8;g.beginPath();g.moveTo(hx,-20);g.quadraticCurveTo(hx+Math.sin(S.time+s2)*2,-10+c*4,hx*1.3,-2+c*10);g.stroke()}}
 if(c>.6){g.fillStyle=`rgba(85,65,95,${(c-.6)*.8})`;for(const s of[-1,1]){g.beginPath();g.ellipse(s*12,7,6,9,0,0,7);g.fill()}}
 // dark almond eyes, gradient depth, slightly asymmetric (one a little lower/wider) for an off quality
 for(const s of[-1,1]){const ey=-2+(s<0?1.5:0),ew=4.2+(s<0?.6:0);
  const eg=g.createRadialGradient(s*8,ey-2,.5,s*8,ey,ew+3);eg.addColorStop(0,'#2a1a30');eg.addColorStop(1,'#0a0510');
  g.fillStyle=eg;g.beginPath();g.ellipse(s*8,ey,ew,7,0,0,7);g.fill()}
 // one visible tear, always present once Joy appears
 g.fillStyle='rgba(140,170,205,.85)';g.beginPath();g.moveTo(8,5);g.quadraticCurveTo(12,13+Math.sin(S.time*1.3)*1.5,8,18+Math.sin(S.time*1.3)*1.5);g.quadraticCurveTo(4,13,8,5);g.fill();
 g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(7,10,1,2,0,0,7);g.fill();
 // mouth: neutral by default, downturned mid, jagged teeth only at the worst
 g.strokeStyle='#120a17';g.lineWidth=2.4;
 if(c>.8){g.beginPath();g.moveTo(-11,13);for(let i=0;i<=6;i++)g.lineTo(-11+i*3.7,13+(i%2?6:0));g.stroke();
  g.fillStyle='#120a17';for(let i=0;i<6;i++){g.beginPath();g.moveTo(-11+i*3.7,13+(i%2?6:0));g.lineTo(-11+i*3.7+1.8,15);g.lineTo(-11+(i+1)*3.7,13+((i+1)%2?6:0));g.closePath();g.fill()}}
 else if(c>.45){g.beginPath();g.moveTo(-9,13);g.quadraticCurveTo(0,10+Math.sin(S.time*1.5)*1,9,13);g.stroke()}
 else{g.beginPath();g.moveTo(-9,13);g.lineTo(9,13);g.stroke()}
 g.restore();
 g.restore()}
// sun in the corner (secret: click 5 times)
let sunClicks=0;const SUN={x:60,y:60,r:34};
function drawSun(){const c=S.creep,w=Math.sin(S.time*2)*3;g.fillStyle='#ffd23f';for(let i=0;i<12;i++){const a=i*Math.PI/6+S.time*.3;g.beginPath();g.arc(SUN.x+Math.cos(a)*(SUN.r+9),SUN.y+Math.sin(a)*(SUN.r+9),5,0,7);g.fill()}
 g.beginPath();g.arc(SUN.x,SUN.y,SUN.r,0,7);g.fill();drawFace(SUN.x,SUN.y,SUN.r,{x:(ptr.mx||W/2)-SUN.x,y:(ptr.my||H/2)-SUN.y},clamp(c*1.2,0,1))}
function sunClick(x,y){if(S.state!=='play')return;if(Math.hypot(x-SUN.x,y-SUN.y)<SUN.r+10){sunClicks++;if(sunClicks===5){S.done.sun=1;say("The sun winks at you. 'Don't tell Joy I said hi.'",4000)}}}
let typed='';
const KONAMI=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright'];let kIdx=0;
const balloons=[];
function secretKeys(k){if(S.state!=='play')return;const kl=k.toLowerCase();
 if(kl===KONAMI[kIdx])kIdx++;else kIdx=(kl===KONAMI[0])?1:0;
 if(kIdx===KONAMI.length){kIdx=0;if(!S.done.balloons){S.done.balloons=1;say('A balloon parade! Nothing scary here, promise.',3500);for(let i=0;i<14;i++)balloons.push({x:P.x+rnd(-200,200),y:P.y+200,vy:rnd(40,80),c:['#ff8fc0','#ffd36e','#8fe3ff','#b3a0ff'][i%4]})}}
 if(k.length!==1)return;typed=(typed+kl).slice(-8);
 if(typed.slice(-3)==='joy'){say('Joy heard that. Joy is happy. Joy is always happy.',3500);S.glitch=.4;sfx('glitch')}
 if(typed.slice(-6)==='reveal'&&!S.done.reveal2){S.done.reveal2=1;say('Made by Irfan & Claude, for Abdullah. Happy Joy World v1. Thanks for playing!',5000)}
 if(typed.slice(-6)==='delete'&&!S.done.deleteSecret){S.done.deleteSecret=1;joyRevenge('deleteJoy')}}
function updateBalloons(dt){for(const b of balloons){b.y-=b.vy*dt;b.x+=Math.sin(S.time*2+b.y*.01)*20*dt}
 for(let i=balloons.length-1;i>=0;i--)if(balloons[i].y<-WH*.3)balloons.splice(i,1)}
function drawBalloons(){for(const b of balloons){g.fillStyle=b.c;g.beginPath();g.ellipse(b.x,b.y,16,20,0,0,7);g.fill();g.strokeStyle='#999';g.lineWidth=1.5;g.beginPath();g.moveTo(b.x,b.y+20);g.lineTo(b.x,b.y+50);g.stroke()}}
