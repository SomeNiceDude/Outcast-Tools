'use strict';
(()=>{
 // Wwise lobby states in playlist order: HYBD, QJJ, LOGO, FRG.
 const tracks=[
  ['835223327','Login / Lobby · HYBD'],
  ['621830239','Lobby · QJJ'],
  ['131432793','Lobby · LOGO'],
  ['622073790','Login / Lobby · FRG']
 ];
 const audio=new Audio();
 audio.preload='none';
 const toggle=document.querySelector('#musicToggle'),next=document.querySelector('#musicNext');
 let index=0,enabled=false,attempt=0,failed=0;
 function render(){
  const title=tracks[index][1];
  toggle.textContent=enabled?'Mute music':'Play music';
  toggle.title=toggle.textContent+' — '+title;
  toggle.setAttribute('aria-label',toggle.title);
  next.title='Next track — '+tracks[(index+1)%tracks.length][1];
  next.setAttribute('aria-label',next.title);
 }
 function volume(){
  const playing=[...document.querySelectorAll('#page video, #panel video')].some(v=>!v.paused&&!v.muted&&v.volume>0);
  audio.volume=playing ? 0.045 : 0.24;
 }
 for(const event of ['play','pause','ended','volumechange']) document.addEventListener(event,e=>{
  if(e.target instanceof HTMLVideoElement)volume();
 },true);
 // Navigation can remove a playing preview before a pause event reaches the document.
 const observer=new MutationObserver(volume);
 for(const target of document.querySelectorAll('#page,#panel'))observer.observe(target,{childList:true,subtree:true});
 async function play(){
  const token=++attempt;
  enabled=true;
  const src='music/'+tracks[index][0]+'.mp3';
  if(audio.getAttribute('src')!==src||audio.error)audio.src=src;
  render();volume();
  try{await audio.play();failed=0}
  catch(err){
   if(token!==attempt)return;
   if(err.name!=='NotAllowedError'&&++failed<tracks.length){advance();return}
   enabled=false;render();
   toggle.title=err.name==='NotAllowedError'?'Click to play music':'Music unavailable. Click to retry.';
  }
 }
 function advance(){
  index=(index+1)%tracks.length;
  play();
 }
 audio.onended=()=>{if(enabled)advance()};
 toggle.onclick=()=>{
  failed=0;
  if(!enabled){play();return}
  enabled=false;attempt++;audio.pause();render();
 };
 next.onclick=()=>{failed=0;advance()};
 render();
})();

