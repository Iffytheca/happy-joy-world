let last=performance.now();
function onStar(){const n=S.stars;
 if(n===1)say('Nice! Keep collecting sun stars.',2500);
 else if(n===2){S.glitch=.15;say('(Did you hear that? Probably nothing.)',3000)}
 else if(n===3)enqueue(()=>permCard('your camera','',()=>{},'It wants to say cheese. (Pretend! Nothing is really accessed.)'));
 else if(n===4)enqueue(()=>jumpscare());
 else if(n===5)enqueue(()=>permCard('your liver','1',()=>enqueue(()=>permCard('your pancreas','1',()=>{},'It is feeling curious about it.')),'Just to see how it is doing in there.'));
 else if(n===6)enqueue(()=>taskManagerCard());
 else if(n===7)enqueue(()=>virusCard());
 else if(n===8){S.glitch=.4;sfx('glitch');say('The sky flickered. Did you see that?',3200)}
 else if(n===9)enqueue(()=>fakeLag());
 else if(n===10)enqueue(()=>infoCard(()=>enqueue(()=>cameraScare())));
 else if(n===11){S.glitch=.5;sfx('low');say('Only one star left. Stay a little longer.',3500);enqueue(()=>notifyScare())}
 else if(n===12){enqueue(()=>clipboardScare())}}
function startReveal(){S.state='reveal';S.reveal=0;S.paused=true;sfx('low');
 show('<h2>Rainbow Gate</h2><p>"Thank you for staying, '+esc(S.name)+'. Nobody ever stays."</p>',{list:[['...',()=>{S.glitch=1.2;sfx('glitch');show('<h2>JUST KIDDING!</h2><p>It is just a game! Happy Joy World was made to be a little spooky and a lot of fun. Joy is a friendly drawing and nothing here was real. Great job, '+esc(S.name)+'!</p>',{list:[['Keep exploring (3 golden stars left)',()=>{hide();S.bonusActive=1;say('Something golden glimmers out past the gate...',4200)}],['Play again',()=>{location.reload()},1],['Stay in the calm meadow',()=>{calm();hide()}]]})},1]]});
 S.state='play'}
function trueEnding(){let wins=1;try{wins=(parseInt(localStorage.getItem('hjw_wins')||'0',10)||0)+1;localStorage.setItem('hjw_wins',wins)}catch(e){}
 S.glitch=1;sfx('glitch');show('<h2>The True Ending</h2><p>You found all three golden stars, '+esc(S.name)+'. Past the gate, past the game, Joy just waves. This was escape number <b>'+wins+'</b>.</p><p>Thank you for playing all the way through.</p>',{list:[['Play again',()=>{location.reload()},1],['Stay in the calm meadow',()=>{S.bonusActive=0;calm();hide()}]]})}
function calm(){S.creep=0;S.glitch=0;JOY.vis=0;sfx('happy');say('Everything is bright and happy again.',3000)}
function togglePause(){if(S.state!=='play'||busy)return;if(S.pm){hidePause();return}
 S.pm=1;S.paused=true;show('<h2>Paused</h2>',{list:[['Resume',()=>hidePause(),1],['Restart',()=>location.reload()],['Sound: '+(S.muted?'off':'on'),()=>{S.muted=!S.muted;S.pm=0;hide();togglePause()}]]})}
function hidePause(){S.pm=0;hide()}
$('pausebtn').onclick=togglePause;
// quietly remember the typed name locally (never read from the OS, never sent anywhere), so Joy can "already know" the player next time
(function(){try{const saved=localStorage.getItem('hjw_name');
 if(saved){$('nm').value=saved;$('titlesub').textContent="Joy remembers you, "+saved+".";$('titleask').textContent='Still '+saved+'? Or tell Joy a different name.';$('go').textContent='Play again, '+saved+'!';return}
 // desktop build only: window.desktopAPI exists there (exposed by preload.js), never in the browser version
 if(window.desktopAPI&&window.desktopAPI.isDesktop){const u=window.desktopAPI.getUsername();
  if(u){$('nm').value=u.slice(0,14);$('titlesub').textContent="Joy already knows you, "+u+". It's installed on your computer now.";$('titleask').textContent='Is that still your name?'}}
}catch(e){}})();
$('go').onclick=()=>{S.name=($('nm').value||'Friend').trim().slice(0,14)||'Friend';try{localStorage.setItem('hjw_name',S.name)}catch(e){}
 initAudio();$('title').style.display='none';S.state='play';S.paused=true;
 S.visitN=visitCount();S.visitBonus=clamp((S.visitN-1)*.07,0,.35);
 const extra=S.visitN>1?' Joy remembers you from last time. It starts a little closer today.':'';
 noticeCard(()=>{S.paused=false},extra)};
function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;
 if(S.state==='play'&&!S.paused){S.time+=dt;S.creep=Math.max(S.creep,S.visitBonus||0,Math.min(1,S.stars/12*.95)*1);updateWorld(dt)}
 drawWorld();$('hud').textContent=S.state==='play'?(S.bonusActive?'Golden stars: '+(S.bonusFound||0)+' / 3':'Stars: '+S.stars+' / 12'):'';requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.__hjw={S,onStar,startReveal,JOY,P};
