const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const slides=all('.slide'),dots=all('.dot'),cards=all('article'),filters=all('.filters button');
let page=0;
function show(n){
  page=(n+slides.length)%slides.length;
  slides.forEach((s,i)=>{s.hidden=i!==page;dots[i].setAttribute('aria-pressed',i===page)});
}
one('#prev').onclick=()=>show(page-1);
one('#next').onclick=()=>show(page+1);
dots.forEach((b,i)=>b.onclick=()=>show(i));
let start;
one('.hero').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
one('.hero').addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.7)show(page-Math.sign(dx));
  start=null;
},{passive:true});
let liked=new Set(),favorites=false,genre=0;
const key='xllok.arcade.favorites.v1';
try{liked=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function update(){
  let count=0;
  for(const card of cards){
    const saved=liked.has(card.dataset.id),btn=card.querySelector('.like');
    btn.setAttribute('aria-pressed',saved);
    btn.setAttribute('aria-label',card.querySelector('h3').textContent+(saved?'をお気に入りから削除':'をお気に入りに登録'));
    card.hidden=(favorites&&!saved)||(genre!==0&&!card.dataset.genres.split(' ').includes(filters[genre].textContent));
    if(!card.hidden)count++;
  }
  one('#saved').setAttribute('aria-pressed',favorites);
  one('#heading span').textContent=favorites?'お気に入り':'ゲーム一覧';
  one('#heading small').textContent=count;
  filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===genre));
  one('#empty').hidden=count>0;
  one('#empty p').textContent=genre?'このジャンルのお気に入りはありません。':'ゲームのハートを押すと、ここに保存できます。';
  one('.hero').hidden=favorites;
}
cards.forEach(card=>card.querySelector('.like').onclick=()=>{
  const id=card.dataset.id;
  if(liked.has(id))liked.delete(id);else liked.add(id);
  try{localStorage.setItem(key,JSON.stringify([...liked]))}catch{one('#status').textContent='このブラウザでは今回のみ保存されます。'}
  update();
});
one('#saved').onclick=()=>{favorites=!favorites;genre=0;update()};
one('#empty button').onclick=()=>{favorites=false;genre=0;update()};
filters.forEach((b,i)=>b.onclick=()=>{genre=i;update()});
one('#random').onclick=()=>{
  let pool=cards.filter(c=>!c.hidden);
  if(!pool.length)pool=cards;
  location.assign(pool[Math.floor(Math.random()*pool.length)].querySelector('a').href);
};
update();
