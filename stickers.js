const battleStickers=[["8070000", "Innocent", "无辜", "Default"], ["8070001", "Startled", "惊吓", "Default"], ["8070002", "Smug", "得意", "Default"], ["8070003", "Nice!", "奈斯！", "Default"], ["8070004", "Whew", "擦汗", "Default"], ["8070005", "Snickering", "偷笑", "Default"], ["8070006", "Happy", "开心", "Default"], ["8070007", "Laughing Tears", "笑哭", "Default"], ["8070101", "Hello", "你好", "Default"], ["8070102", "Bored", "无聊", "Default"], ["8070103", "Confused", "困惑", "Season shop"], ["8070104", "Thumbs Up", "点赞", "Season shop"], ["8070105", "Wronged", "委屈", "Season shop"], ["8070106", "Respect", "作揖", "Season shop"], ["8070107", "Staring", "凝视", "Season shop"], ["8070204", "Say Cheese", "茄子", "Events & pass"], ["8070205", "Gulp Gulp", "吨吨吨", "Events & pass"], ["8070208", "Cat Tongue", "猫舌", "Events & pass"], ["8070209", "Playing a Six", "单走一个6", "Events & pass"], ["8070213", "Ru Hua Drifts By", "一般飘过如花", "Events & pass"], ["8070214", "Surprise!", "突然出现", "Events & pass"], ["8070219", "My Shovel Broke", "姐的铲子断了", "Mastery"], ["8070220", "Well Played", "干得漂亮", "Mastery"], ["8070222", "All Charm", "百媚生", "Mastery"], ["8070223", "Let’s Cause Trouble", "来搞事吧", "Mastery"], ["8070225", "You Were Too Kind", "承让承让", "Mastery"], ["8070226", "Sneaking Around", "鬼鬼祟祟", "Mastery"], ["8070227", "Smug Smile", "我得意的笑", "Mastery"], ["8070228", "That’s a Wrap", "打完收工", "Mastery"], ["8070229", "Finger of Death", "死亡一指", "Mastery"], ["8070230", "Yeah!", "耶", "Mastery"], ["8070231", "What Are You Looking At?", "你瞅啥", "Mastery"], ["8070232", "Good Grief", "俺嘞亲娘", "Mastery"], ["8070233", "Stay Classy", "要优雅", "Mastery"], ["8070234", "Want a Skewer?", "要串子不啦", "Mastery"], ["8070235", "On Fire", "烧起来了", "Mastery"], ["8070236", "Mind the Hair", "发型不能乱", "Mastery"], ["8070237", "Back to Back", "好朋友背靠背", "Mastery"], ["8070238", "Smooth as Silk", "就是如此丝滑", "Mastery"], ["8070239", "Let’s Spar", "过两招", "Mastery"], ["8070289", "Why Didn’t You Dodge?", "为何不闪？", "Events & pass"], ["8070290", "Never Give Up!", "从不认输！", "Events & pass"], ["8070291", "Equal to Heaven", "新·与天齐", "Events & pass"]];
function stickerCollection(){
 page.innerHTML=`<section class="stickerAlbum">
  <div class="stickerHead"><small lang="zh">战斗表情</small><h1>Battle stickers</h1>
   <div class="stickerFilters" aria-label="Sticker collections"></div></div>
  <div class="stickerShelf" aria-label="Battle stickers"></div>
  <section class="stickerFocus"><div class="stickerStage"><img alt=""></div>
   <div aria-live="polite"><small></small><h2></h2><span lang="zh"></span></div>
   <div class="stickerActions"><button aria-label="Previous sticker">←</button><button></button><button aria-label="Next sticker">→</button></div>
  </section></section>`;
 const filters=$('.stickerFilters'),shelf=$('.stickerShelf'),focus=$('.stickerFocus');
 const [prev,toggle,next]=focus.querySelectorAll('button');
 let list,index,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function show(){
  const [id,title,cn,group]=list[index];
  const img=focus.querySelector('img');
  img.alt=title;
  img.src='stickers/'+id+(playing?'':'-still')+'.webp';
  focus.querySelector('small').textContent=group+'  ·  '+(index+1)+' / '+list.length;
  focus.querySelector('h2').textContent=title;
  focus.querySelector('span').textContent=cn;
  toggle.textContent=playing?'Show still':'Play animation';
  [...shelf.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 }
 function select(i){
  index=(i+list.length)%list.length;
  show();
  const b=shelf.children[index];
  if(shelf.scrollHeight>shelf.clientHeight){
   const y=b.getBoundingClientRect().top-shelf.getBoundingClientRect().top;
   if(y<0||y+b.offsetHeight>shelf.clientHeight)shelf.scrollTop+=y-8;
  }
 }
 prev.onclick=()=>select(index-1);
 next.onclick=()=>select(index+1);
 toggle.onclick=()=>{playing=!playing;show()};
 for(const group of ['All',...new Set(battleStickers.map(s=>s[3]))]){
  const tab=document.createElement('button');
  tab.textContent=group;
  tab.onclick=()=>{
   [...filters.children].forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
   list=battleStickers.filter(s=>group==='All'||group===s[3]);
   shelf.innerHTML=list.map(([id,title])=>`<button title="${esc(title)}" aria-label="${esc(title)}"><img loading="lazy" src="stickers/${id}-still.webp" alt=""></button>`).join('');
   [...shelf.children].forEach((b,i)=>b.onclick=()=>select(i));
   shelf.scrollTop=0;select(0);
  };
  filters.append(tab);
 }
 filters.firstElementChild.click();
}
