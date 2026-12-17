
let currentScene='',sceneURL='',sceneRequest=0;
function setBackdrop(id,force=false){
 if(!force&&currentScene===id)return;
 currentScene=id;
 const token=++sceneRequest,layer=$('#backdrop');
 layer.querySelector('video')?.pause();layer.replaceChildren();
 if(sceneURL)URL.revokeObjectURL(sceneURL);
 sceneURL='';
 $('#motion').hidden=true;
 if(!id)return;
 const published=window.outcastContent?.backgrounds?.[id];
 (window.draftBackground?window.draftBackground(id):Promise.resolve(published)).then(file=>{
  if(token!==sceneRequest)return;
  const movie=!file||(typeof file==='string'?file.startsWith('data:video/'):file.type.startsWith('video/'));
  const media=document.createElement(movie?'video':'img');
  media.alt='';media.src=typeof file==='string'?file:file?(sceneURL=URL.createObjectURL(file)):'train.webm';
  layer.append(media);
  if(movie){
   media.muted=true;media.loop=true;media.playsInline=true;
   const control=$('#motion');control.hidden=false;
   const refresh=()=>control.textContent=media.paused?'Play background':'Pause background';
   media.onplay=media.onpause=refresh;refresh();
   control.onclick=()=>media.paused?media.play():media.pause();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)media.play().catch(refresh)
  }
 }).catch(()=>{if(token===sceneRequest)console.warn('Background unavailable')})
}
function dressProfile(i,r){
 const side=$('.profile aside'),info=$('.profile section'),bar=page.firstElementChild;
 const nav=document.createElement('nav');nav.className='rail';nav.setAttribute('aria-label','Outcasts');
 nav.innerHTML=characters.map((c,j)=>{
  const name=esc(edits['c'+j]?.name||c.name);
  return `<a href="#c${j}" aria-label="${name}" title="${name}" ${i===j?'aria-current="true"':''}><img src="c${j}-0.webp" alt=""></a>`
 }).join('');
 $('.profile').prepend(nav);
 const active=nav.children[i];
 requestAnimationFrame(()=>{
  nav.scrollTop=active.offsetTop-(nav.clientHeight-active.offsetHeight)/2;
  nav.scrollLeft=active.offsetLeft-(nav.clientWidth-active.offsetWidth)/2
 });
 const looks=document.createElement('div');looks.className='looks';
 looks.append(side.querySelector('.line'),side.querySelector('.skins'),$('#skinPromo'));
 info.append(looks);
 bar.classList.add('profileBar');
 bar.querySelector('a').remove();
 addProgression(bar,i,r.name);

 const identity=document.createElement('div');identity.className='identity';
 identity.append(info.querySelector('small'),info.querySelector('h1'),info.querySelector('p'));
 nav.after(identity);
 labelSkills()
}
function labelSkills(){
 document.querySelectorAll('.profile .tabs button').forEach(b=>{
  if(b.querySelector('i')){
   b.title=b.textContent;b.setAttribute('aria-label',b.title);
   b.lastChild.remove()
  }
 });
}

// Keep the collection visible while moving between avatar links.
function avatarCollection(selected){
 const previous=page.querySelector('.avatarList');
 const rank=previous?Number(previous.dataset.rank):0;
 const query=previous?previous.querySelector('input').value:'';
 const scroll=previous?.querySelector('.avatarGrid').scrollTop||0;
 page.innerHTML=`<div class="avatarActions line"></div>
 <div class="avatarList">
  <div class="collectionTitle"><h1>Avatars</h1><span lang="zh">身外身</span><output></output></div>
  <div class="avatarFilters">
   <div role="group" aria-label="Filter by marker count">${[0,3,2,1].map(n=>`<button data-rank="${n}" aria-label="${n?n+' marker'+(n>1?'s':''):'All avatars'}">${n?markers(n):'All'}</button>`).join('')}</div>
   <input type="search" placeholder="Search avatars" aria-label="Search English or Chinese avatar names">
  </div>
  <nav class="avatarGrid" aria-label="Avatars"></nav>
 </div><div class="profile avatarDetail"></div>`;
 const list=$('.avatarList'),grid=$('.avatarGrid'),input=list.querySelector('input');
 const detail=$('.avatarDetail'),actions=$('.avatarActions');
 input.value=query;
 function markers(n){
  return '<span class="marks" aria-hidden="true">'+'<i></i>'.repeat(n)+'</span>';
 }
 let displayed=null;
 function display(i){
  if(displayed===i)return;
  displayed=i;
  actions.replaceChildren();
  if(i===undefined){detail.replaceChildren();return}
  const r=record(true,i),move=r.skills[0];
  const preview=move.video?'<video controls playsinline preload="metadata"></video>':
   i===0?'<img class="clip" src="fire.webp" alt="Earthbound Qilin skill preview">':
   `<div class="avatarStill"><img src="a${i}.webp" alt=""><span>No video assigned</span></div>`;
  detail.innerHTML=`<div class="avatarPreview">${preview}</div>
   <article><div class="avatarName">
    <div><img src="a${i}.webp" alt="">${markers(r.rank)}</div>
    <div><h2>${esc(r.name)}</h2><span lang="zh">${esc(r.cn)}</span></div>
   </div><div class="line"><small>${esc(move.label)}</small><span>${esc(move.stats)}</span></div>
   <p>${esc(move.description)}</p>${r.bio?'<p>'+esc(r.bio)+'</p>':''}</article>`;
  if(move.video)detail.querySelector('video').src=move.video;
  window.profileControls?.(true,i,0,false);
 }
 function filter(n){
  list.dataset.rank=n;
  list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rank===n));
  const term=input.value.trim().toLowerCase();
  const matches=assists.map((_,i)=>record(true,i)).filter(r=>(!n||r.rank===n)&&(r.name+' '+r.cn).toLowerCase().includes(term));
  list.querySelector('output').textContent=matches.length+' / '+assists.length;
  const next=matches.find(r=>r.id===selected)?.id??matches[0]?.id;
  grid.innerHTML=matches.map(r=>`<a href="#a${r.id}" ${r.id===next?'aria-current="true"':''} title="${esc(r.cn)}" aria-label="${esc(r.name)}, ${r.rank} markers">
   <img src="a${r.id}.webp" alt="">${markers(r.rank)}<span>${esc(r.name)}</span></a>`).join('')||'<p>No matching avatars</p>';
  if(next!==selected&&next!==undefined){
   selected=next;
   history.replaceState(null,'','#a'+next);
  }
  grid.scrollTop=0;
  display(next);
 }
 list.querySelectorAll('button').forEach(b=>b.onclick=()=>filter(+b.dataset.rank));
 input.oninput=()=>filter(+list.dataset.rank);
 const chosen=record(true,selected);
 const keep=(!rank||chosen.rank===rank)&&(chosen.name+' '+chosen.cn).toLowerCase().includes(query.trim().toLowerCase());
 if(!keep)input.value='';
 filter(keep?rank:0);
 grid.scrollTop=scroll;
 const active=grid.querySelector('[aria-current]');
 if(active&&(active.offsetTop<scroll||active.offsetTop+active.offsetHeight>scroll+grid.clientHeight))
  grid.scrollTop=active.offsetTop-(grid.clientHeight-active.offsetHeight)/2;
}
