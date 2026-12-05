/* Общие помощники: всплывашка, загрузка данных, звук. */
(function(){
  const TOPICS={g01:'Именительный падеж',g02:'Родительный падеж',g03:'Дательный падеж',g04:'Винительный падеж',g05:'Творительный падеж',g06:'Предложный падеж',g07:'Звательный падеж',
    g08:'Прошедшее время',g09:'Настоящее время',g10:'Будущее время',g11:'Вид глагола',g12:'Повелительное наклонение',g13:'Условное наклонение',
    g14:'Предлоги',g15:'Управление глаголов',g16:'Союзы',g17:'Степени сравнения',g18:'Вопросительные слова',dykt:'Диктант'};
  const PARTS={sluchanie:'Аудирование',czytanie:'Чтение',gramatyka:'Грамматика',pisanie:'Письмо',mowienie:'Говорение'};
  const cache={};
  function toast(txt,ms){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';(document.querySelector('.phone')||document.body).appendChild(t)}
    t.innerHTML=txt;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),ms||2200)}
  async function data(name){if(!cache[name])cache[name]=fetch('data/'+name+'.json').then(r=>r.json());return cache[name]}
  function plural(n,a,b,c){const m=n%10,h=n%100;return (m===1&&h!==11)?a:(m>=2&&m<=4&&(h<12||h>14))?b:c}
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!?]$/,'');

  /* Звук: сначала ваш mp3 (audio/<file>.mp3 или по репликам <file>-1.mp3, -2…),
     если файла нет — голос устройства. lines: [['K','текст'],['M','текст']] */
  let current=null;
  function tryAudio(src,rate){return new Promise((ok,no)=>{const a=new Audio(src);a.playbackRate=rate||1;current=a;
    a.onended=()=>ok(true);a.onerror=()=>no();a.play().catch(no)})}
  function voices(){try{return speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith('pl'))}catch(e){return[]}}
  function speak(text,who,rate){return new Promise(ok=>{
    try{const u=new SpeechSynthesisUtterance(text);u.lang='pl-PL';u.rate=(rate||1)*.95;const vs=voices();
      if(vs.length){u.voice=vs[who==='M'&&vs.length>1?1:0]}u.pitch=who==='M'&&vs.length<2?.75:1;
      u.onend=()=>ok();u.onerror=()=>ok();speechSynthesis.speak(u);
      setTimeout(ok,Math.max(3000,text.length*110/(rate||1)))}catch(e){setTimeout(ok,2000)}})}
  async function play(file,lines,rate){
    stop();
    try{await tryAudio('audio/'+file+'.mp3',rate);return'mp3'}catch(e){}
    if(lines.length>1){try{for(let i=1;i<=lines.length;i++)await tryAudio('audio/'+file+'-'+i+'.mp3',rate);return'mp3'}catch(e){}}
    try{speechSynthesis.cancel()}catch(e){}
    for(const [who,text] of lines){await speak(text,who,rate);await new Promise(r=>setTimeout(r,250))}
    return voices().length?'tts':'none'}
  function stop(){try{current&&current.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
  const hasPolishVoice=()=>voices().length>0;
  try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}

  // ссылки «в работе»
  document.addEventListener('click',e=>{const a=e.target.closest('a[href="#"],[data-soon]');if(a){e.preventDefault();toast('Этот экран ещё в работе')}});

  // Дата экзамена: три выпадающих списка (число необязательно). Значение: YYYY-MM или YYYY-MM-DD.
  const MON=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
  function datePick(el,val,on){const now=new Date(),Y=now.getFullYear();
    const [vy,vm,vd]=(val||'').split('-');
    const opt=(v,t,cur)=>`<option value="${v}"${String(cur)===String(v)?' selected':''}>${t}</option>`;
    el.innerHTML=`<div class="dpick"><label><span>Число</span><select class="dsel" data-k="d">${opt('','—',vd?+vd:'')}${Array.from({length:31},(_,i)=>opt(i+1,i+1,vd?+vd:'')).join('')}</select></label>`+
      `<label class="m"><span>Месяц</span><select class="dsel" data-k="m">${MON.map((t,i)=>opt(i+1,t,vm?+vm:now.getMonth()+1)).join('')}</select></label>`+
      `<label><span>Год</span><select class="dsel" data-k="y">${[Y,Y+1,Y+2,Y+3].map(y=>opt(y,y,vy||Y+1)).join('')}</select></label></div>`;
    const get=()=>{const q=k=>el.querySelector(`[data-k=${k}]`).value,d=q('d');return q('y')+'-'+String(q('m')).padStart(2,'0')+(d?'-'+String(d).padStart(2,'0'):'')};
    el.querySelectorAll('select').forEach(x=>x.onchange=()=>on&&on(get()));return get}

  // Экран открыт из галереи отдельно (адрес …/app/имя.html, не в рамке) — кнопка назад к витрине.
  if(window.top===window&&/\/app\/[^/]*$/.test(location.pathname)){const go=()=>{const a=document.createElement('a');a.href='../index.html';a.textContent='← Все экраны';
    a.style.cssText='position:fixed;z-index:999;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 104px);padding:10px 16px;border-radius:24px;background:#1a1226ee;border:1px solid #c9973f;color:#FFF3D6;font:600 15px Lora,serif;text-decoration:none;box-shadow:0 4px 14px #0009';
    document.body.appendChild(a)};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()}
  window.UI={TOPICS,PARTS,toast,data,plural,shuffle,norm,play,stop,hasPolishVoice,datePick};
})();
if('serviceWorker' in navigator&&location.protocol!=='file:'){addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}))}
/* Плашки без швов: вместо нарезки border-image рисуем края в натуральных пропорциях
   (с плавным переходом), орнамент по центру и растянутую середину под ними. */
(function(){
  const DIM={'t-btn-gold':[244,140],'t-plate2':[216,120],'t-plate':[155,150],'t-pill':[118,100],'pill-red':[85,110],'pill-green':[123,110],'plate-title':[154,140],'n-btn':[150,180],'btn-gold':[195,160]};
  const P=Object.keys(DIM);
  const ro=new ResizeObserver(es=>es.forEach(e=>size(e.target)));
  function size(el){const n=el.dataset.plate;if(!DIM[n])return;const h=el.getBoundingClientRect().height;if(!h)return;const [H,s]=DIM[n],f=Math.floor(s*.45),cw=h*(s+f)/H,ins=cw*(s/(s+f))*.55;
    el.style.backgroundSize=`auto 100%,auto 100%,auto 100%,calc(100% - ${2*ins}px) 100%`;
    const k=parseFloat(getComputedStyle(el).getPropertyValue('--safe'))||SAFE[n]||.6;const pad=Math.max(+el.dataset.pad||0,h*k);el.style.paddingLeft=el.style.paddingRight=pad+'px'}
  const SAFE={'t-pill':.95,'t-plate':.62,'t-plate2':.5,'t-btn-gold':.5,'pill-red':1.0,'pill-green':.85,'plate-title':.75,'n-btn':.8,'btn-gold':.7};
  const FRAMES=['t-panel'];
  function fix(el){if(el.dataset.plate||el.dataset.frame)return;const cs=getComputedStyle(el),src=cs.borderImageSource;if(!src||src==='none')return;
    const m=src.match(/img\/([a-z0-9-]+)\.webp/);if(!m)return;const n=m[1];
    const isP=P.includes(n)&&parseFloat(cs.borderTopWidth)===0,isF=FRAMES.includes(n);if(!isP&&!isF)return;
    if(isF)el.dataset.frame=n;else el.dataset.plate=n;const bl=parseFloat(cs.borderLeftWidth)||0,br=parseFloat(cs.borderRightWidth)||0,bt=parseFloat(cs.borderTopWidth)||0,bb=parseFloat(cs.borderBottomWidth)||0;
    const st=el.style;st.borderImage='none';st.borderWidth='0';
    el.dataset.pad=parseFloat(cs.paddingLeft)+bl*.5;st.paddingLeft=(parseFloat(cs.paddingLeft)+bl)+'px';st.paddingRight=(parseFloat(cs.paddingRight)+br)+'px';
    st.paddingTop=(parseFloat(cs.paddingTop)+bt)+'px';st.paddingBottom=(parseFloat(cs.paddingBottom)+bb)+'px';
    st.backgroundImage=isF?`url(img/${n}.webp)`:`url(img/p/${n}-l.webp),url(img/p/${n}-r.webp),url(img/p/${n}-c.webp),url(img/p/${n}-m.webp)`;
    st.backgroundSize=isF?'100% 100%':'auto 100%,auto 100%,auto 100%,100% 100%';
    st.backgroundPosition=isF?'center':'left center,right center,center,center';
    st.backgroundRepeat='no-repeat';st.backgroundColor='transparent';if(isP){size(el);ro.observe(el)}}
  function scan(root){(root.querySelectorAll?root.querySelectorAll('*'):[]).forEach(fix);if(root.nodeType===1)fix(root)}
  function start(){scan(document.body);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n)}))).observe(document.body,{childList:true,subtree:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
