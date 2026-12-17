'use strict';
function artifactCollection(id){
 const {items,levels,costs,factors}=artifactData;
 const tiers={2:'Rare · 奇品',3:'Epic · 珍品',4:'Legendary · 玄品'};
 const elements=['Metal','Wood','Water','Fire','Earth'];
 const stats={43:'Attack bonus',40:'HP bonus',13:'Crit rate',123:'Discord Mastery',194:'Guard break'};
 const prev=$('.relicShelf');
 const old=prev?{search:$('#findRelic').value,type:$('#element').value,tier:$('#tier').value,scroll:prev.scrollTop}:null;
 const level=Number($('#relicLevel')?.value)||1,rank=Number($('#refine')?.value)||1;
 let current=items.find(r=>r.id===id)||items[0];
 page.innerHTML=`<section class="relicBrowser">
  <div class="collectionTitle"><h1>Artifacts</h1><span lang="zh">法器</span><output></output></div>
  <input type="search" id="findRelic" placeholder="Search name or effect" aria-label="Search artifacts">
  <div class="relicFilters"><select id="element" aria-label="Element"><option value="">All elements</option>${elements.map(e=>`<option>${e}</option>`).join('')}</select>
  <select id="tier" aria-label="Rarity"><option value="">All rarities</option>${Object.entries(tiers).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></div>
  <nav class="relicShelf" aria-label="Artifacts"></nav></section>
  <div class="relicCenter"></div>
  <article class="relicInfo">
   <div class="line"><small>Attributes</small><span id="levelLabel"></span></div>
   <input type="range" min="1" max="60" id="relicLevel" aria-label="Artifact level" value="${level}">
   <div id="relicStats"></div>
   <div class="line"><small>Refinement</small><select id="refine" aria-label="Refinement rank">${[1,2,3,4,5].map(n=>`<option value="${n}">Rank ${n}</option>`).join('')}</select></div>
   <div id="relicEffect"></div>
   <details><summary>Breakthroughs</summary><div id="relicCosts"></div></details>
   <details><summary>Original Chinese</summary><div lang="zh" id="relicZh"></div></details>
  </article>`;
 const search=$('#findRelic'),element=$('#element'),tier=$('#tier'),shelf=$('.relicShelf'),slider=$('#relicLevel'),refine=$('#refine');
 refine.value=rank;
 function update(){
  const r=current,l=+slider.value,[attack,base,xp]=levels[r.tier][l-1];
  const value=base*factors[r.stat]/10000;
  const bonus=r.stat===123?String(value): (value/100).toFixed(1)+'%';
  $('#levelLabel').textContent='Lv. '+l+' / 60';
  $('#relicStats').innerHTML=`<div>Attack <b>${attack*factors[9]/10000}</b></div><div>${stats[r.stat]} <b>${bonus}</b></div><div>Total XP <b>${xp.toLocaleString('en-US')}</b></div><span>Calculated at level ${l}</span>`;
  const [en,zh]=r.effects[+refine.value-1];
  $('#relicEffect').innerHTML=`<p>${esc(en)}</p><span>Requires a ${r.element} character</span>`;
  $('#relicZh').innerHTML=`<p>${esc(r.zh)}</p><p>${esc(zh)}</p>`;
 }
 function show(r){
  current=r;
  const center=$('.relicCenter'),info=$('.relicInfo');
  center.hidden=info.hidden=!r;
  if(!r)return;
  center.innerHTML=`<small>${r.element} &nbsp; / &nbsp; ${tiers[r.tier]}</small><h2>${esc(r.name)}</h2><span lang="zh">${r.cn}</span>
   <div class="relicSeal"><img src="artifacts/${r.id}.png" alt="${esc(r.name)}"></div><p>${esc(r.lore)}</p>`;
  const key=r.tier+'-'+(elements.indexOf(r.element)+1);
  $('#relicCosts').innerHTML=costs[key].map(([cn,count,cost],i)=>`<div><b>Lv. ${(i+1)*10}</b><span title="${cn}">${r.element} ${['casting','mold','mold','soul','soul'][i]} × ${count}</span><span>${cost.toLocaleString('en-US')}</span></div>`).join('');
  update();
 }
 function matches(r){
  const term=search.value.trim().toLowerCase();
  return (!tier.value||+tier.value===r.tier)&&(!element.value||element.value===r.element)&&[r.name,r.cn,r.element,stats[r.stat],...r.effects[0]].join(' ').toLowerCase().includes(term);
 }
 function filter(){
  const results=items.filter(matches);
  const choice=results.includes(current)?current:results[0];
  $('.relicBrowser output').textContent=results.length+' / '+items.length;
  shelf.innerHTML=results.map(r=>`<a href="#artifacts/${r.id}" data-quality="${r.tier}" ${choice===r?'aria-current="true"':''} title="${r.element} · ${r.cn}"><img src="artifacts/${r.id}.png" alt=""><span>${esc(r.name)}</span></a>`).join('')||'<p>No matching artifacts</p>';
  if(choice&&choice!==current)history.replaceState(null,'','#artifacts/'+choice.id);
  show(choice);
 }
 if(old){
  search.value=old.search;element.value=old.type;tier.value=old.tier;
  if(!matches(current))search.value=element.value=tier.value='';
 }
 search.oninput=element.onchange=tier.onchange=filter;
 slider.oninput=refine.onchange=update;
 filter();
 shelf.scrollTop=old?.scroll||0;
 const active=shelf.querySelector('[aria-current]');
 if(active&&(active.offsetTop<shelf.scrollTop||active.offsetTop+active.offsetHeight>shelf.scrollTop+shelf.clientHeight))shelf.scrollTop=active.offsetTop;
}
