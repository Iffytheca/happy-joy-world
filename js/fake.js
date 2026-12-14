// All "fake system" screens are drawn by the game itself. Nothing here touches the device,
// except the OPTIONAL camera scare, which uses the browser's own permission prompt.
const ov=$('ov'),card=$('card');
let queue=[],busy=false;
function say(t,ms){const e=$('say');e.textContent=t;e.style.display='block';clearTimeout(say.t);say.t=setTimeout(()=>e.style.display='none',ms||3500)}
function show(html,btns,cls){card.className='card '+(cls||'');card.innerHTML=html+'<div class="btns '+(btns.row?'row':'')+'" id="bb"></div>';const bb=$('bb');
 btns.list.forEach(b=>{const x=document.createElement('button');x.textContent=b[0];if(b[2])x.className='bold';x.onclick=()=>{b[1]()};bb.appendChild(x)});ov.classList.add('on');S.paused=true;busy=true}
function hide(){ov.classList.remove('on');S.paused=false;busy=false;S.lastEvent=S.time;if(queue.length)queue.shift()()}
function enqueue(f){if(busy||S.state!=='play'){queue.push(f)}else f()}
// friendly one-time notice (before any scare)
function noticeCard(next,extra){show('<h2>Hello, '+esc(S.name)+'!</h2><p>Happy Joy World may ask to use your <b>camera</b> for a moment. You can always say no. Nothing is saved, recorded or sent anywhere, and the camera turns off right after.'+(extra||'')+'</p>',{list:[['OK',()=>{hide();next()},1]]})}
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
// fake permission cards (generic style, no brand)
function permCard(what,silly,after,why){S.glitch=.15;sfx('pop');show('<h2>"Happy Joy World" would like to access '+what+'</h2><p>'+why+'</p><small>(just pretend, this is part of the game)</small>',{list:[['Allow',()=>{hide();after(true)},1],['Don\'t Allow',()=>{if(silly){say('Joy asks again, very nicely. Okay, okay. Joy understands.',3500)}hide();after(false)}]]})}
// real camera scare: browser prompt, local only, off right after
function cameraScare(done){show('<h2>One little scare</h2><p>Happy Joy World would like to peek through your camera for a few seconds. Video stays on your device, is never recorded or sent, and turns off right after.</p>',{list:[['Yes, scare me (real camera)',()=>{hide();realCam(done)},1],['No thanks, keep it fake',()=>{hide();fakePhoto(done)}]]})}
async function realCam(done){let stream=null;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false})}catch(e){}
 if(!stream){say('The camera said no. That is fine! Joy made a drawing instead.',3000);fakePhoto(done);return}
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=stream;await v.play().catch(()=>{});
 const pc=$('pc'),x=pc.getContext('2d');$('cam').classList.add('on');sfx('low');let t0=performance.now();
 const stop=()=>{stream.getTracks().forEach(t=>t.stop());v.srcObject=null};
 (function frame(){const el=(performance.now()-t0)/1000;
  if(el>5){stop();$('cam').classList.remove('on');$('flash').style.opacity=1;setTimeout(()=>$('flash').style.opacity=0,200);sfx('shutter');showPhotoCard('live preview ended. camera is off.');done&&done();return}
  // draw on the small local canvas only, spooky tint, never stored
  x.save();x.translate(420,0);x.scale(-1,1);x.drawImage(v,0,0,420,300);x.restore();x.fillStyle=`rgba(90,0,60,${.25+Math.sin(el*3)*.1})`;x.fillRect(0,0,420,300);
  x.fillStyle='#f3eaf5';x.beginPath();x.ellipse(350,190,16,70,0,0,7);x.fill();x.beginPath();x.arc(350,115,22,0,7);x.fill();x.fillStyle='#1a0f1f';x.beginPath();x.arc(343,113,4,0,7);x.arc(357,113,4,0,7);x.fill();
  x.strokeStyle='#1a0f1f';x.beginPath();x.arc(350,118,11,.1*Math.PI,.9*Math.PI);x.stroke();
  $('photo').classList.add('on');$('pcap').textContent='camera on... '+Math.max(0,5-Math.floor(el))+'s';$('pclose').style.display='none';requestAnimationFrame(frame)})()
 $('pclose').onclick=()=>{stop()};}
function fakePhoto(done){$('flash').style.opacity=1;sfx('shutter');setTimeout(()=>$('flash').style.opacity=0,180);const pc=$('pc'),x=pc.getContext('2d');
 x.drawImage(cv,clamp(W/2-210,0,W-420),clamp(H/2-150,0,H-300),420,300,0,0,420,300,);
 x.fillStyle='#f3eaf5';x.beginPath();x.ellipse(310,205,16,70,0,0,7);x.fill();x.beginPath();x.arc(310,130,22,0,7);x.fill();x.fillStyle='#1a0f1f';x.beginPath();x.arc(303,128,4,0,7);x.arc(317,128,4,0,7);x.fill();x.strokeStyle='#1a0f1f';x.lineWidth=2;x.beginPath();x.arc(310,133,11,.1*Math.PI,.9*Math.PI);x.stroke();
 showPhotoCard('Joy drew this picture of you. Who is that behind you?');done&&done()}
function showPhotoCard(c){$('photo').classList.add('on');$('pcap').textContent=c;S.paused=true;busy=true;$('pclose').style.display='';$('pclose').onclick=()=>{$('photo').classList.remove('on');S.paused=false;busy=false;S.lastEvent=S.time;if(queue.length)queue.shift()()}}
// "what I know" card: harmless facts only
function knownGames(){const found=[];try{const keys=[];for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i).toLowerCase());
 const defs=[['The Hood Guys',['hoodguys','hood']],['Hollowpine',['hollowpine']],['Deep Chaos Diggers',['dig','deepchaos']],['Wyrmkin: Wildbound',['wyrmkin','dragon']],['Whiteout',['whiteout']]];
 for(const[n,ks]of defs)if(keys.some(k=>ks.some(s=>k.includes(s))))found.push(n)}catch(e){}return found}
function visitCount(){let n=1;try{n=(parseInt(localStorage.getItem('hjw_visits')||'0',10)||0)+1;localStorage.setItem('hjw_visits',n)}catch(e){}return n}
function deviceType(){const ua=navigator.userAgent||'';const touch=(navigator.maxTouchPoints||0)>0;if(/mobi|android|iphone/i.test(ua))return'a phone';if(/ipad|tablet/i.test(ua)||(touch&&!/mobi/i.test(ua)))return'a tablet';return'a computer'}
function infoCard(after){const h=new Date().getHours(),tod=h<5?'the middle of the night':h<12?'the morning':h<17?'the afternoon':h<21?'the evening':'late at night';const mins=Math.max(1,Math.round(S.time/60));
 const gm=knownGames();const gl=gm.length?'<p>And you played <b>'+gm.slice(0,3).map(esc).join('</b>, <b>')+'</b>, didn\'t you? Joy likes those games. Joy is not jealous.</p>':'<p>You have not played other games here. Joy is glad. Joy is very glad.</p>';
 const visits=S.visitN||1,dev=deviceType(),lang=(navigator.language||'en').split('-')[0];
 const visitLine=visits>1?'This is visit number <b>'+visits+'</b>. Joy remembers every time.':'This is your first visit. Joy will remember this one.';
 show('<h2>Joy knows things</h2><p>Your name is <b>'+esc(S.name)+'</b>. It is '+tod+'. You have played for '+mins+' minute'+(mins>1?'s':'')+'. You are on '+dev+', window '+W+' by '+H+', speaking '+lang+'.</p><p>'+visitLine+'</p>'+gl+'<small>(all of this stays on your device and is never sent anywhere)</small>',{list:[['Okay, that is spooky',()=>{hide();after&&after()},1]]})}
function taskManagerCard(after){sfx('warn');const rows=[['JOY.exe','99%','your smile'],['happiness.dll','87%','running'],[esc(S.name)+'.save','—','being watched'],['reality.sys','12%','not responding']];
 show('<h2>Task Manager (fake)</h2><p>Some things are using a lot of happiness:</p><table style="width:100%;font-size:14px;text-align:left"><tr><th>Name</th><th>Usage</th><th>Status</th></tr>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')+'</table><small>(fake panel drawn by the game; nothing on your computer is read)</small>',{list:[['End Task on JOY.exe',()=>{hide();say('JOY.exe cannot be ended. Joy would just be sad.',3200)}],['Close',()=>{hide();after&&after()},1]]})}
function jumpscare(after){if(S.done.jump1){after&&after();return}S.done.jump1=1;const jc=document.createElement('div');jc.style.cssText='position:fixed;inset:0;z-index:25;background:#000;display:flex;align-items:center;justify-content:center';document.body.appendChild(jc);
 const pc=document.createElement('canvas');pc.width=400;pc.height=400;pc.style.cssText='width:min(80vmin,500px);height:min(80vmin,500px)';jc.appendChild(pc);const x=pc.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,400,400);x.fillStyle='#f3eaf5';x.beginPath();x.arc(200,200,140,0,7);x.fill();x.fillStyle='#1a0f1f';x.beginPath();x.ellipse(150,190,16,30,0,0,7);x.ellipse(250,190,16,30,0,0,7);x.fill();x.strokeStyle='#1a0f1f';x.lineWidth=8;x.beginPath();x.arc(200,230,70,.05*Math.PI,.95*Math.PI);x.stroke();
 sfx('glitch');sfx('low');S.glitch=1;buzz([60,40,60,40,120]);
 setTimeout(()=>{jc.remove();say("Joy saw that.",2600);after&&after()},420)}
// real vibration: standard phone API, no permission needed, stops itself, no persistence
function buzz(pattern){try{navigator.vibrate&&navigator.vibrate(pattern)}catch(e){}}
// real clipboard scare: standard, user-gesture-gated API, overwrites only what you had copied (you can always copy over it again)
function clipboardScare(after){if(!(navigator.clipboard&&navigator.clipboard.writeText)){after&&after();return}
 navigator.clipboard.writeText("Joy was here. :)").then(()=>{say('Joy copied something to your clipboard. Try pasting it somewhere.',4000)}).catch(()=>{}).finally(()=>after&&after())}
// real browser notification scare: standard permission-gated API, no files, no persistence beyond the browser's own revocable permission
function notifyScare(after){if(!('Notification'in window)){after&&after();return}
 show('<h2>One more scare?</h2><p>Happy Joy World would like to send you a real notification, the kind any app can, as one last scare. It only happens once, right now, nothing is scheduled or saved, and you can turn it off anytime in your browser\'s site settings.</p>',{list:[['Yes, let Joy notify me (real)',()=>{hide();realNotify(after)},1],['No thanks, keep it in the game',()=>{hide();fakeNotify(after)}]]})}
async function realNotify(after){try{let perm=Notification.permission;if(perm==='default')perm=await Notification.requestPermission();
  if(perm==='granted'){const lines=["Joy misses you already.","Don't forget to come back.","Everything is still happy here.","...stay..."];new Notification('Happy Joy World',{body:lines[Math.floor(rnd(0,lines.length))]});say('Check your notifications. Joy says hi.',3500)}
  else{say('Your browser said no. Joy drew you a note instead.',3000);fakeNotify()}}catch(e){fakeNotify()}after&&after()}
function fakeNotify(after){const n=document.createElement('div');n.style.cssText='position:fixed;top:14px;right:14px;max-width:300px;background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.25);z-index:40;font-size:14px;color:#5a3560;transform:translateX(120%);transition:transform .4s';
 n.innerHTML='<b>Happy Joy World</b><br>Joy misses you already.';document.body.appendChild(n);requestAnimationFrame(()=>n.style.transform='translateX(0)');
 setTimeout(()=>{n.style.transform='translateX(120%)';setTimeout(()=>n.remove(),500)},3200);after&&after()}
function jumpscare2(){if(S.done.jump2)return;S.done.jump2=1;S.state='caught';S.paused=true;const jc=document.createElement('div');jc.style.cssText='position:fixed;inset:0;z-index:25;background:#000;display:flex;align-items:center;justify-content:center';document.body.appendChild(jc);
 const pc=document.createElement('canvas');pc.width=400;pc.height=400;pc.style.cssText='width:min(95vmin,620px);height:min(95vmin,620px)';jc.appendChild(pc);const x=pc.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,400,400);x.fillStyle='#e9d9ee';x.beginPath();x.arc(200,200,170,0,7);x.fill();x.fillStyle='#120810';
 for(const s of[-2,-.7,.7,2]){x.beginPath();x.ellipse(200+s*22,195,10,19,0,0,7);x.fill()}
 x.strokeStyle='#120810';x.lineWidth=11;x.beginPath();x.moveTo(140,255);for(let i=0;i<=8;i++)x.lineTo(140+i*15,255+(i%2?16:0));x.stroke();
 sfx('scream');S.glitch=1.4;buzz([80,50,80,50,80,50,200]);
 setTimeout(()=>{jc.remove();gameOverCard()},620);
}
function gameOverCard(){const c=$('crash');c.classList.add('on');
 c.innerHTML='<b>Joy caught you.</b><br><br>GAME OVER<br><br><span id="cr">Tap or press any key to try again</span>';
 const go=()=>{c.classList.remove('on');removeEventListener('keydown',go);c.onclick=null;location.reload()};
 setTimeout(()=>{c.onclick=go;addEventListener('keydown',go)},700)}
function virusCard(){S.glitch=.6;sfx('warn');show('<h2>WARNING!! HAPPY VIRUS FOUND</h2><p>Too much joy detected in this game. Scanning your smile...</p><div class="bar"><i id="vb"></i></div><p id="vt">3 hugs found</p><small>(fake game screen, nothing on your device is scanned)</small>',{row:1,list:[['Fix it',()=>{hide();say('Fixed! ...Mostly.',2500)},1],['Ignore',()=>{hide();say('Ignoring Joy is rude.',2500)}]]},'virus');setTimeout(()=>{const b=$('vb');if(b)b.style.width='96%'},50);let n=3;const iv=setInterval(()=>{const e=$('vt');if(!e||!ov.classList.contains('on')){clearInterval(iv);return}n+=Math.floor(rnd(2,40));e.textContent=n+' hugs found'},400)}
// real downloaded sound (assets/sfx/oh-my-pc.mp3); if it's missing or fails to load, just skips ahead silently
function playCrashSound(cb){try{const a=new Audio('assets/sfx/oh-my-pc.mp3');a.volume=.8;let done=false;
 const fin=()=>{if(done)return;done=true;cb&&cb()};a.addEventListener('ended',fin);a.addEventListener('error',fin);
 a.play().then(()=>setTimeout(fin,3200)).catch(fin)}catch(e){cb&&cb()}}
// fake slowdown/stutter before the crash: the game visibly janks, the tab title says "Not Responding", then the sound, then the crash screen
function fakeLag(after){S.paused=true;busy=true;document.title='Happy Joy World (Not Responding)';sfx('low');
 let ticks=0;const iv=setInterval(()=>{ticks++;S.glitch=.3+Math.random()*.5;
  if(ticks>=7){clearInterval(iv);document.title=origTitle;S.paused=false;busy=false;playCrashSound(()=>crashScreen(after))}},190)}
function crashScreen(after){S.paused=true;busy=true;sfx('glitch');const c=$('crash');c.classList.add('on');
 c.innerHTML='<b>Happy Joy World has stopped being happy.</b><br><br>ERROR: JOY_NOT_FOUND<br>Collecting smiles... 100%<br>Searching for '+esc(S.name)+'... found.<br><br>Nobody is happy here. Nobody is leaving.<br><br><span id="cr">Tap or press any key to restart</span>';
 const go=()=>{c.classList.remove('on');removeEventListener('keydown',go);c.onclick=null;S.glitch=1;sfx('happy');S.paused=false;busy=false;S.lastEvent=S.time;after&&after()};setTimeout(()=>{c.onclick=go;addEventListener('keydown',go)},900)}
