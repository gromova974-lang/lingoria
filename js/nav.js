// Свечение под активной вкладкой: переезжает с прошлой вкладки на текущую.
(function(){
  const nav=document.querySelector('.nav');if(!nav)return;
  const tabs=[...nav.querySelectorAll('a')];const cur=tabs.findIndex(a=>a.classList.contains('on'));
  const g=document.createElement('i');g.className='navglow';nav.prepend(g);
  const place=(i,anim)=>{const a=tabs[i];if(!a)return;g.style.transition=anim?'':'none';g.style.left=(a.offsetLeft+a.offsetWidth/2)+'px';g.offsetWidth};
  let prev=-1;try{prev=+sessionStorage.getItem('navTab')}catch(e){}
  place(prev>=0&&prev<tabs.length?prev:cur,false);
  requestAnimationFrame(()=>requestAnimationFrame(()=>place(cur,true)));
  try{sessionStorage.setItem('navTab',cur)}catch(e){}
  tabs.forEach((a,i)=>a.addEventListener('click',e=>{
    const href=a.getAttribute('href');if(!href||href=='#'||i==cur)return;
    e.preventDefault();tabs.forEach(t=>t.classList.remove('on'));a.classList.add('on');place(i,true);
    try{sessionStorage.setItem('navTab',i)}catch(e){}
    setTimeout(()=>location.href=href,320)}));
})();
