const ascensionEffects = {
'Feng Baobao':[
'Gain 10% Metal penetration. Start with 60 Feel and gain 10 whenever Sharpened ends.',
'While Sharpened, basic attacks deal 55% more damage.',
'Gain 15% Metal damage. Hitting an enemy with your ultimate restores 30 Feel.',
'Gain 45% critical damage. After three powerful Chi Blades in one Sharpened period, use Cut the Knot once more. Triggers once per period.'],
'Zhang Chulan':[
'Golden Light from the assist skill deals 100% more damage to enemies in the Broken state.',
'Hits reduce the enemy’s Metal resistance by 7% for 10s.',
'The team deals 8% more damage. Winged Tiger lasts 2s longer and can trigger bonus basic attack damage up to 25 times.',
'While the assist skill’s Golden Light buff is active, every instance of damage Zhang Chulan deals triggers another hit for the same amount.'],
'Ru Hua · Twin Serpent':[
'Each stack of Coiling Serpent increases the health damage Phoenix Among Flowers deals to that enemy.',
'Phoenix Among Flowers gains a spinning slash.',
'Coiling Serpent applied by Phoenix Among Flowers lasts 3s longer.',
'Phoenix Among Flowers gains another spinning slash.'],
'Zhang Chulan · Thunder':[
'Start with 80 Yang Thunder and gain 10% Wood damage.',
'Yang Thunder now caps at 120. Lightning arcs deal 10% more damage.',
'In Flash Thunder, a basic attack after dodging deals Wood damage equal to 280% of ATK and grants 6 Yang Thunder on hit. Up to four triggers per activation.',
'Using the active assist grants 40 Yang Thunder immediately. Gain 11% defense penetration rate.'],
'Xia He':[
'As a support, grant the lead fighter 8% more damage.',
'At battle start, the lead fighter gains 0.1% Wood damage per point of Xia He’s Break Power, up to 12%.',
'Prowl triggers after 6 dodges instead of 10. It lasts 12s and reduces enemy defense by 1.5% per stack.',
'Downfall increases vulnerability to Break to 100%.'],
'Zhang Lingyu':[
'Dark Thunder Pool slows movement for 2s longer.',
'Bone-Soaking Thunder lasts 8s longer. While active, every 10 ATK grants the lead fighter 0.1% critical damage, up to 20%.',
'Bone-Soaking Thunder now reduces Wood resistance by 0.14% per 10 ATK, up to 28%.',
'As a support, grant the lead fighter 15% more damage.'],
'Ling Jiu':[
'Venomous Shadow deals 20% more damage.',
'Scale Venom lasts 5s longer.',
'Venomous Shadow inflicts 50% more Water Discord buildup on hit.',
'The lead fighter deals 5% more Water damage to enemies affected by Scale Venom.'],
'Zhuge Sheng':[
'Ninefold Earth deals 20% more damage.',
'Ninefold Earth’s Discord Mastery buff for the lead fighter lasts 5s longer.',
'Ninefold Earth deals 40% more damage to enemies affected by Earth Discord.',
'Using Ninefold Earth grants the team 5% Earth damage for 18s.'],
'Silly Billy':[
'Let’s Play! deals 20% more damage.',
'Precision Shot lasts 3s longer.',
'Let’s Play! deals an additional 20% damage.',
'Precision Shot also grants the team 5% Water damage.'],
'Baron':[
'Fighting Spirit deals 100% more damage.',
'Fighting Spirit grants the lead fighter one extra stack of Battle Will.',
'Fighting Spirit triggers one more explosion.',
'Fighting Spirit’s cooldown decreases by 5s.'],
'Ru Hua · Firearms':[
'The assist skill’s Ghost Flame now stacks up to eight times.',
'Active and passive assists apply one extra Ghost Flame stack. Fireworks grants a Fire lead fighter 25% Discord damage for 30s.',
'Fireworks’ final damage increases to 300%.',
'Using Fireworks grants the team 40 Discord Mastery for 30s.'],
'Xue Fan':[
'Soul Guide deals 20% more damage.',
'Enemies hit by Soul Guide take additional damage equal to 5% of Xue Fan’s ATK every 2s for 15s.',
'Soul Guide’s lead fighter ATK buff and extra damage both last 20s.',
'As a support, grant the lead fighter an additional 5% Wood damage.'],
'Zhuge Qing':[
'Gain super armor when casting spells. Using the ultimate lights three seals automatically.',
'Each spell grants 10% Fire damage for 8s. Stacks up to three times.',
'Gain 90 Discord Mastery. During Three Mysteries, the formation adds 20 Fire Discord buildup to nearby enemies, deals 20% ATK as Fire damage and restores 10 Chi each second. Using the ultimate restores 15% health.',
'During Three Mysteries, the formation lasts 8s longer and grants 30% Fire damage.'],
'Rong Shan':[
'Star Shift deals 20% more damage.',
'Star Shift’s ATK buff lasts 5s longer.',
'Star Shift gains range and deals 20% more damage.',
'Using Star Shift grants the team 5% Metal damage for 18s.'],
'Yuan Tao':[
'Pulao’s Resonance deals 20% more damage.',
'The ATK buff from Pulao’s Resonance lasts 5s longer.',
'Pulao’s Resonance pulls nearby enemies together.',
'Using Pulao’s Resonance grants the team an additional 5% Earth damage for 18s.'],
'Zhuge Guan':[
'Descending Qilin’s damage multiplier increases by 20%.',
'Each meteor hit from Descending Qilin restores 2% Chi to the lead fighter.',
'Descending Qilin can summon seven meteors.',
'After Descending Qilin, a Fire lead fighter gains 5% Fire damage.'],
'Liu Yanyan':[
'Detonating Gu Poison deals 25% more stance damage and ignores stance armor. The remaining poison duration determines the enemy’s vulnerability to Break.',
'The team gains 10% Metal damage. Gu Poison stacks faster and lasts 3s longer.',
'The lead fighter gains 20% critical rate. Detonating Gu Poison cuts Butterfly Descent’s cooldown by 3s.',
'Gu Poison deals 11.5% ATK per second. Detonating the poison no longer removes this damage over time.'],
'Yun':[
'Celestial Judgment deals 20% more damage.',
'Celestial Judgment’s ATK buff lasts 10s longer.',
'After Celestial Judgment, all Fire characters gain 30 Break Power for 25s.',
'After Celestial Judgment, the team gains 5% Fire damage for 25s.'],
'Xi':[
'Clouds and Waves deals 20% more damage.',
'Clouds and Waves upgrades Phantom Blade to Shadowless Blade, increasing damage.',
'Using Clouds and Waves grants the team 8% regular skill damage for 20s.',
'Clouds and Waves reduces enemy Metal resistance by 10% for 20s on hit.']
};
function addProgression(bar,i,name){
 const effects=ascensionEffects[characters[i].name];
 const levels='Increase both the current level and level cap of lead and assist skills by 2.';
 const ranks=[effects[0],effects[1],levels,effects[2],levels,effects[3]];
 const dialog=document.createElement('dialog');
 dialog.className='progressGuide';
 dialog.setAttribute('aria-labelledby','progressTitle');
 page.append(dialog);
 for(const label of ['Ascend','Jade']){
  const trigger=document.createElement('button');
  trigger.textContent=label;
  trigger.onclick=()=>{
   const ascend=label==='Ascend';
   dialog.innerHTML=`<div class="line"><small>${ascend?esc(name):'Equipment'}</small><button aria-label="Close guide">Close ×</button></div>
    <h2 id="progressTitle">${ascend?'Ascend · 登阶':'Jade · 佩玉'}</h2>`+
   (ascend?`<p>Use character-specific materials to unlock stars in order. Each rank adds the effect below.</p>
    <ol>${ranks.map((text,j)=>`<li><strong>${j+1} ★</strong><span>${esc(text)}</span></li>`).join('')}</ol>`:
    `<p>Equip up to six Jade pieces. Level them to improve their stats. Matching pieces unlock bonuses at two and four pieces, so you can combine a four-piece set with a second two-piece bonus.</p>
    <p>Recycle spare pieces for materials to exchange in the Jade Shop.</p>
    ${typeof jadeSets==='undefined'?'':'<small>Set descriptions from the game files · Availability unconfirmed</small>'}
    ${(typeof jadeSets==='undefined'?[]:jadeSets).map(([title,two,four])=>`<details><summary>${title}</summary><p><strong>2 pieces</strong> ${two}</p><p><strong>4 pieces</strong> ${four}</p></details>`).join('')}`);
   dialog.querySelector('button').onclick=()=>dialog.close();
   dialog.showModal();
   dialog.scrollTop=0;
  };
  bar.append(trigger);
 }
}
