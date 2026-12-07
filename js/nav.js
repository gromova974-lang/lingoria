// Свечение под активной вкладкой: переезжает с прошлой вкладки на текущую. Подключён на всех экранах с меню.
(function(){
  const nav=document.querySelector('.nav');if(!nav)return;
  const tabs=[...nav.querySelectorAll('a')];const cur=tabs.findIndex(a=>a.classList.contains('on'));
  const g=document.createElement('i');g.className='navglow';nav.prepend(g);
  const place=(i,anim)=>{const a=tabs[i];if(!a)return;g.style.transition=anim?'':'none';g.style.left=(a.offsetLeft+a.offsetWidth/2)+'px';g.offsetWidth};
  let prev=-1;try{prev=+sessionStorage.getItem('navTab')}catch(e){}
  place(prev>=0&&prev<tabs.length?prev:cur,false);
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(still)place(cur,false);else requestAnimationFrame(()=>requestAnimationFrame(()=>place(cur,true)));
  try{sessionStorage.setItem('navTab',cur)}catch(e){}
  // переход сразу, без задержки: обычная ссылка, поэтому при быстрых нажатиях срабатывает последняя.
  // Свечение «переезжает» уже на новом экране (выше: ставится на прошлую вкладку и плывёт к текущей).
  tabs.forEach((a,i)=>a.addEventListener('click',()=>{try{sessionStorage.setItem('navTab',cur)}catch(e){}}));
})();
