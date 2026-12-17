'use strict';
const $=s=>document.querySelector(s),page=$('#page');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let edits=window.outcastContent?.edits||{},skin=0;
// Roster order: original, Xiao Yu Cang Feng, Lan Se, Qi Pan Ge.
const modelURL=i=>i===12?'guide/index.html?model='+[0,3,1,2][skin]:'guide/look.html?look='+i+'-'+skin;
// Cinematics are tied to the listed outfit, never to a combat slot.
const promoSkin={9008:1,9100:1,9010:1,9012:2,9005:1,9003:2};
const key=(a,i)=>(a?'a':'c')+i;
function record(a,i){
 const base=(a?assists:characters)[i],patch=edits[key(a,i)]||{};
 return {...base,name:patch.name||base.name,bio:patch.bio||'',skills:[...base.skills,...(patch.added||[])].map((s,k)=>({...s,...patch.moves?.[k]}))};
}
function grid(a){
 const list=a?assists:characters;
 page.innerHTML='<small>Field guide &nbsp; / &nbsp; '+list.length+' entries</small><div class="line"><h1>'+(a?'Avatars':'Characters')+'</h1><input type="search" placeholder="Search English or Chinese" aria-label="Search"></div><p>'+(a?'Extra skills you can equip. Choose an avatar to see its effect and marker count.':'Choose a fighter to compare outfits, read skills and watch available footage.')+'</p><div class="grid"></div>';
 const search=$('input[type=search]');
 function filter(){
 $('.grid').innerHTML=list.map((_,i)=>{
 const r=record(a,i);
 if(!(r.name+' '+r.cn).toLowerCase().includes(search.value.trim().toLowerCase()))return '';
 return '<a class="card '+(a?'avatar':'')+'" href="#'+key(a,i)+'"><img loading="lazy" alt="" src="'+(a?'a'+i:'c'+i+'-0')+'.webp"><strong>'+esc(r.name)+'</strong><span>'+esc(r.cn)+' · '+(a?'●'.repeat(r.rank):r.skins.length+' looks')+'</span></a>'
 }).join('')||'No matches.';
 }
 search.oninput=filter;filter()
}
function profile(a,i,k,onlySkill=false){
 const r=record(a,i),id=key(a,i);
 if(!r.skills[k])k=0;
 const move=r.skills[k];
 const reference=a&&i===0?'fire':!a&&i===0&&k===3?'blade':'';
 const target=onlySkill?document.createElement('div'):page;
 target.innerHTML=`<div class="line"><a class="back" href="#${a?'avatars':'characters'}">← All ${a?'avatars':'characters'}</a></div>
 <div class="profile"><aside>${a?`<div class="face"><img src="a${i}.webp" alt=""><p>${'●'.repeat(r.rank)}</p>Avatar skill</div>`:`
 <div id="modelSlot"></div>
 <img class="portrait" src="c${i}-${skin}.webp" alt="${esc(r.name)}">
 <div class="skins">${r.skins.map((s,j)=>`<button data-skin="${j}" class="${skin===j?'on':''}" title="${esc(s)}"><img alt="${esc(s)}" src="c${i}-${j}.webp"></button>`).join('')}</div>
 <div class="line"><small>Appearance</small>${esc(r.skins[skin])}</div>
 <div id="skinPromo"></div>
 `}</aside>
 <section><small>${a?'Avatar':'Character'} &nbsp; / &nbsp; ${esc(r.cn)}</small><h1>${esc(r.name)}</h1>
 <p>${esc(r.bio)}</p>
 ${!a?`<div class="tabs">${r.skills.map((s,j)=>`<button data-k="${j}" class="${k===j?'on':''}">${j<4?`<i style="background-image:url(s${i}.webp);background-position:${j%4*100/3}% center"></i>`:j<8?`<i class="basic" style="background-image:url(basic${j}.png)"></i>`:''}${esc(s.label)}</button>`).join('')}</div>`:''}
 <article><div class="line"><small>${esc(move.label)}</small></div>
 ${!a?`<h2>${esc(move.title)}</h2>`:''}<div class="stats">${esc(move.stats)}</div><p>${esc(move.description)}</p>
 ${move.video?'<video id="skillVideo" controls playsinline></video>':reference?`<img class="clip" src="${reference}.webp" alt="In-game skill preview"><span class="muted">In-game preview still · No video assigned</span>`:'<span class="muted">No video assigned</span>'}</article>
 </section></div>`;
 if(onlySkill){
  $('.profile .tabs').replaceWith(target.querySelector('.tabs'));
  $('.profile article').replaceWith(target.querySelector('article'));
  labelSkills()
 }
 if(move.versions){
  const panel=$('.profile article');
  const heading=panel.querySelector('h2'),stats=panel.querySelector('.stats');
  const description=panel.querySelector('p');
  const original=document.createElement('div');
  original.lang='zh';original.className='skillOriginal';
  heading.after(original);
  const controls=document.createElement('div');
  controls.className='skillForms';
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','Skill versions');
  original.after(controls);
  const versions=move.versions.map((v,n)=>n===0?move:
   v.skillId===move.skillId?{...v,video:move.video}:v);
  const preview=document.createElement('div');
  preview.className='skillMedia';
  while(description.nextSibling)preview.append(description.nextSibling);
  panel.append(preview);
  const fallback=move.video?null:preview.cloneNode(true);
  let current=null;
  function showVersion(v){
   heading.textContent=v.title;
   original.textContent=v.cn;
   stats.textContent=v.stats;
   description.textContent=v.description;
   buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(versions[n]===v)));
   const url=v.video||'';
   if(url===current)return;
   current=url;
   if(!url){
    if(fallback && v.skillId===move.skillId)preview.replaceChildren(...fallback.cloneNode(true).childNodes);
    else preview.innerHTML='<span class="muted">No video assigned</span>';
    return;
   }
   const player=document.createElement('video');
   player.id='skillVideo';player.controls=true;player.playsInline=true;
   player.src=url;
   preview.replaceChildren(player);
  }
  const buttons=versions.map(v=>{
   const button=document.createElement('button');
   button.type='button';
   button.textContent=v.action?v.action+' · '+v.title:v.title;
   button.onclick=()=>showVersion(v);
   if(versions.length>1)controls.append(button);
   return button;
  });
  showVersion(move);
 }else if(move.video)$('#skillVideo').src=move.video;
 document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>location.hash=id+'/'+b.dataset.k);
 if(onlySkill)window.profileControls?.(a,i,k,true);
 if(onlySkill)return;
 function syncModel(){
  $('.portrait').hidden=true;
  $('#modelSlot').innerHTML='<iframe title="Selected skin in 3D" src="'+modelURL(i)+'&inline=1"></iframe>';
 }
 function syncPromo(){
  const slot=$('#skinPromo');
  slot.replaceChildren();
  if(!r.video||skin!==promoSkin[r.video])return;
  slot.innerHTML=`<h3>Skin promo · ${esc(r.skins[skin])}</h3><video controls playsinline preload="none" poster="${r.video}.jpg" src="${r.video}.webm"></video>`;
 }
 if(!a){
  if(r.video){
   const thumb=$('[data-skin="'+promoSkin[r.video]+'"]');
   thumb.classList.add('hasPromo');thumb.title+=' · Skin promo';
   thumb.setAttribute('aria-label',thumb.title);
  }
  syncModel();syncPromo();
 }
 document.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{
 skin=+b.dataset.skin;$('.portrait').src='c'+i+'-'+skin+'.webp';
 $('.skins .on').classList.remove('on');b.classList.add('on');
 $('.looks .line').lastChild.textContent=r.skins[skin];syncModel();syncPromo()
 });
 if(!a)dressProfile(i,r);
 window.profileControls?.(a,i,k,false);
}
function route(fromHash=false){
 const h=location.hash.slice(1)||'c0',m=/^([ac])(\d+)(?:\/(\d+))?$/.exec(h);
 const avatar=h==='avatars'||(m&&m[1]==='a'&&assists[+m[2]]);
 document.body.classList.toggle('avatarView',!!avatar);
 const artifact=/^artifacts(?:\/(\d+))?$/.exec(h);
 document.body.classList.toggle('artifactView',!!artifact);
 const stickers=h==='stickers';
 document.body.classList.toggle('stickerView',stickers);
 if(stickers){
  document.body.classList.add('showcase');
  setBackdrop('');
  stickerCollection();
  return;
 }
 if(artifact){
  document.body.classList.add('showcase');
  setBackdrop('');
  artifactCollection(Number(artifact[1])||440000);
  return;
 }
 if(avatar){
  document.body.classList.add('showcase');
  setBackdrop('');
  avatarCollection(m?+m[2]:0);
  return;
 }
 const character=m&&m[1]==='c'&&characters[+m[2]];
 const onlySkill=!!(fromHash&&character&&currentScene==='c'+Number(m[2])&&$('.profile .rail'));
 document.body.classList.toggle('showcase',!!character);
 setBackdrop(character?'c'+Number(m[2]):'');
 if(m&&(m[1]==='a'?assists:characters)[+m[2]])profile(m[1]==='a',+m[2],+(m[3]||0),onlySkill);
 else grid(h==='avatars')
}
window.onhashchange=e=>{if(e.oldURL.split('#')[1]?.split('/')[0]!==location.hash.slice(1).split('/')[0]){skin=0;window.scrollTo(0,0)}route(true)};
window.addEventListener('DOMContentLoaded',()=>route());
