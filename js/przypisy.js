// Сноски: сокращения, имена и реалии в польских текстах подчёркиваются пунктиром,
// по нажатию всплывает объяснение. Тексты ищутся по селектору SEL, в том числе появившиеся позже.
(function(){
  const SEL='#tx,#shtx,.script,.smp,[data-fn]';
  let L=null,RE=null;
  const css=document.createElement('style');
  css.textContent=`.fn{cursor:pointer;text-decoration:underline dotted;text-decoration-thickness:1.5px;text-underline-offset:3px;text-decoration-color:#c9973f}
.fn:hover,.fn.on{background:#e0a44333;border-radius:3px}
.fnpop{position:fixed;z-index:60;max-width:320px;padding:12px 14px 12px;border-radius:14px;background:linear-gradient(180deg,#221a3a,#151027);box-shadow:0 0 0 1px #c9973f,0 10px 30px #000c;color:#eee6ff;font:500 14px/1.5 Lora,serif;opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s;pointer-events:none}
.fnpop.on{opacity:1;transform:none;pointer-events:auto}
.fnpop b{display:block;margin-bottom:4px;font:700 15px/1.3 Lora,serif;color:#FFE7A0}`;
  document.head.appendChild(css);
  const pop=document.createElement('div');pop.className='fnpop';pop.setAttribute('role','tooltip');
  let cur=null;
  function hide(){pop.classList.remove('on');if(cur)cur.classList.remove('on');cur=null}
  function show(el){const it=L[+el.dataset.fn];if(!it)return;if(cur===el){hide();return}hide();cur=el;el.classList.add('on');
    if(!pop.isConnected)document.body.appendChild(pop);
    pop.innerHTML=`<b>${it.t}</b>${it.d}`;
    const r=el.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,w=Math.min(320,vw-24);pop.style.width=w+'px';
    const h=pop.offsetHeight,left=Math.max(12,Math.min(vw-w-12,r.left+r.width/2-w/2));
    const top=r.bottom+8+h<vh-8?r.bottom+8:Math.max(8,r.top-8-h);
    pop.style.left=left+'px';pop.style.top=top+'px';requestAnimationFrame(()=>pop.classList.add('on'))}
  document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('.fn');if(f){e.preventDefault();e.stopPropagation();show(f);return}
    if(!pop.contains(e.target))hide()},true);
  addEventListener('scroll',hide,true);addEventListener('resize',hide);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});

  function mark(box){if(!RE)return;const used=new Set([...box.querySelectorAll('.fn')].map(x=>x.dataset.fn));
    const w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.fn,button,a,input,textarea,.gap,script,style')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
    for(const n of nodes){const s=n.nodeValue;RE.lastIndex=0;let m,last=0,frag=null;
      while((m=RE.exec(s))){const i=m.slice(1).findIndex(x=>x!==undefined);if(i<0||used.has(String(i)))continue;used.add(String(i));
        frag=frag||document.createDocumentFragment();frag.append(s.slice(last,m.index));
        const sp=document.createElement('span');sp.className='fn';sp.dataset.fn=i;sp.textContent=m[0];sp.setAttribute('role','button');sp.title=L[i].t;frag.append(sp);last=m.index+m[0].length}
      if(frag){frag.append(s.slice(last));n.replaceWith(frag)}}}
  let q=0;
  function run(){q=0;document.querySelectorAll(SEL).forEach(mark)}
  function soon(){if(!q)q=requestAnimationFrame(run)}
  fetch('data/przypisy.json').then(r=>r.json()).then(d=>{L=d.items;
    RE=new RegExp('(?<![\\p{L}\\d])(?:'+L.map(x=>'('+x.f.replace(/\((?!\?)/g,'(?:')+')').join('|')+')(?![\\p{L}\\d])','gu');
    run();new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,characterData:true})}).catch(()=>{});
  window.Przypisy={refresh:soon,hide};
})();
