const target = new Date('2026-12-11T00:00:00+05:30').getTime();
function tick(){const d=target-Date.now();const vals=d>0?[Math.floor(d/86400000),Math.floor(d/3600000)%24,Math.floor(d/60000)%60,Math.floor(d/1000)%60]:[0,0,0,0];['days','hours','minutes','seconds'].forEach((id,i)=>{const el=document.getElementById(id);if(el)el.textContent=String(vals[i]).padStart(2,'0')})}
tick();setInterval(tick,1000);

const revealEls=document.querySelectorAll('.story-copy,.event-card,.day-event,.venue-card,.rsvp-heading,.rsvp-form,.closing-section h2');
revealEls.forEach(el=>el.classList.add('js-reveal'));
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});revealEls.forEach(el=>observer.observe(el))}else revealEls.forEach(el=>el.classList.add('visible'));

const menuToggle=document.getElementById('menuToggle'),mobileMenu=document.getElementById('mobileMenu');
menuToggle?.addEventListener('click',()=>{const open=mobileMenu.classList.toggle('open');menuToggle.textContent=open?'×':'☰';menuToggle.setAttribute('aria-expanded',String(open))});
mobileMenu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobileMenu.classList.remove('open');menuToggle.textContent='☰';menuToggle.setAttribute('aria-expanded','false')}));
document.getElementById('backToTop')?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

const shareButton=document.getElementById('shareButton');
shareButton?.addEventListener('click',async()=>{const shareData={title:'Ajay & Saroj — Wedding Celebration',text:'You are warmly invited to celebrate the wedding of Ajay & Saroj on 11 December 2026.',url:location.href};try{if(navigator.share){await navigator.share(shareData)}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(location.href);showMusicHint('Invitation link copied ✨')}else{showMusicHint('Use your browser menu to share this invitation')}}catch(e){if(e.name!=='AbortError')showMusicHint('Unable to share right now')}});

const toggle=document.getElementById('soundToggle'),label=document.getElementById('soundLabel'),hint=document.getElementById('musicHint');
let player=null,playing=false,fadeTimer=null;
function showMusicHint(message){hint.textContent=message;hint.classList.add('show');setTimeout(()=>hint.classList.remove('show'),5200)}
function setSound(on){playing=on;toggle.classList.toggle('playing',on);label.textContent=on?'MUSIC ON':'MUSIC OFF'}
function fadeVolume(){if(!player)return;let v=0;player.setVolume(0);clearInterval(fadeTimer);fadeTimer=setInterval(()=>{v=Math.min(100,v+7);try{player.setVolume(v)}catch(e){}if(v>=100)clearInterval(fadeTimer)},120)}
function onYouTubeReady(event){player=event.target;try{player.setVolume(0);player.playVideo();fadeVolume()}catch(e){setSound(false);showMusicHint('Tap anywhere or the music button to start the wedding song')}}
function onYouTubeState(event){if(event.data===1){setSound(true)}if(event.data===2||event.data===0){setSound(false)}}
function resumeMusicOnFirstGesture(event){if(event.target?.closest?.('#soundToggle'))return;if(!player||playing)return;try{player.playVideo();fadeVolume()}catch(e){}document.removeEventListener('pointerdown',resumeMusicOnFirstGesture,true);document.removeEventListener('touchstart',resumeMusicOnFirstGesture,true)}
document.addEventListener('pointerdown',resumeMusicOnFirstGesture,true);
document.addEventListener('touchstart',resumeMusicOnFirstGesture,true);
function loadMusic(){if(window.YT&&window.YT.Player){createPlayer();return}window.onYouTubeIframeAPIReady=createPlayer;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}
function createPlayer(){if(player)return;player=new YT.Player('youtubeAudio',{height:'1',width:'1',videoId:'GlWE87W9EWg',playerVars:{autoplay:1,start:160,playsinline:1,controls:0,rel:0,modestbranding:1,iv_load_policy:3},events:{onReady:onYouTubeReady,onStateChange:onYouTubeState,onError:()=>showMusicHint('Tap the music button to play the celebration song')}})}
toggle?.addEventListener('click',()=>{if(!player){loadMusic();showMusicHint('Starting the wedding music…');return}if(playing){player.pauseVideo();setSound(false)}else{player.playVideo();fadeVolume();showMusicHint('Let the celebrations begin ✨')}});
setTimeout(()=>{loadMusic();setTimeout(()=>{if(!playing)showMusicHint('If music did not start automatically, tap the music button')},2600)},350);

const petalField=document.createElement('div');petalField.className='petal-field';petalField.setAttribute('aria-hidden','true');
const hero=document.querySelector('.hero');if(hero){hero.appendChild(petalField);for(let i=0;i<24;i++){const p=document.createElement('span');p.className='drifting-petal';p.textContent=i%3===0?'✿':i%3===1?'✧':'✦';p.style.position='absolute';p.style.top='-8%';p.style.left=((i*37)%97)+'%';p.style.color=i%3===0?'#9c3e36':'#d9ad69';p.style.opacity='0';p.style.animation='petal-fall '+(10+(i%7)*1.6)+'s linear '+(-(i%13)*.85)+'s infinite';p.style.fontSize=(8+(i%5)*3)+'px';p.style.setProperty('--drift',((i%2?1:-1)*(18+(i%6)*7))+'px');petalField.appendChild(p)}}
const style=document.createElement('style');style.textContent='.petal-field{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2}.petal-field span{filter:drop-shadow(0 0 7px #d4ad6a55)}@keyframes petal-fall{0%{transform:translate3d(0,-5vh,0) rotate(0deg);opacity:0}12%{opacity:.65}78%{opacity:.4}100%{transform:translate3d(var(--drift),110vh,0) rotate(340deg);opacity:0}}';document.head.appendChild(style);

const rsvpForm=document.getElementById('rsvpForm'),rsvpStatus=document.getElementById('rsvpStatus'),visitCount=document.getElementById('visitCount');
function paintStats(stats){if(!stats)return;visitCount.textContent=Number(stats.visits||0).toLocaleString('en-IN')}
async function loadWeddingStats(){try{const counted=sessionStorage.getItem('ajaySarojVisitCounted');const response=await fetch('/api/rsvp?count='+(counted?'0':'1'));if(!response.ok)throw new Error('stats');paintStats(await response.json());if(!counted)sessionStorage.setItem('ajaySarojVisitCounted','1')}catch(e){visitCount.textContent='—'}}
loadWeddingStats();
rsvpForm?.addEventListener('submit',async e=>{e.preventDefault();const submit=rsvpForm.querySelector('.rsvp-submit');submit.disabled=true;rsvpStatus.textContent='Sending your response…';rsvpStatus.classList.remove('is-error','is-success');const data=new FormData(rsvpForm);const payload={name:data.get('name'),phone:data.get('phone'),attendance:data.get('attendance'),mood:data.get('mood'),wish:data.get('wish'),website:data.get('website')};try{const response=await fetch('/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Please try again in a moment.');rsvpStatus.textContent='Thank you! Your response has been received. We look forward to celebrating with you. ✨';rsvpStatus.classList.add('is-success');rsvpForm.reset();paintStats(result.stats)}catch(err){rsvpStatus.textContent=err.message||'Something went wrong. Please try again.';rsvpStatus.classList.add('is-error')}finally{submit.disabled=false}});