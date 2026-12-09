/* Общие помощники: всплывашка, загрузка данных, звук. */
(function(){
  const TOPICS={g01:'Именительный падеж',g02:'Родительный падеж',g03:'Дательный падеж',g04:'Винительный падеж',g05:'Творительный падеж',g06:'Предложный падеж',g07:'Звательный падеж',
    g08:'Прошедшее время',g09:'Настоящее время',g10:'Будущее время',g11:'Вид глагола',g12:'Повелительное наклонение',g13:'Условное наклонение',
    g14:'Предлоги',g15:'Управление глаголов',g16:'Союзы',g17:'Степени сравнения',g18:'Вопросительные слова',dykt:'Диктант',g21:'Числительные',g22:'Местоимения',g23:'Глаголы движения',g24:'Порядок слов',g25:'Косвенная речь',g19:'Страдательный залог',g20:'Причастия и деепричастия',wf:'Словообразование',or:'Орфография'};
  const PARTS={sluchanie:'Аудирование',czytanie:'Чтение',gramatyka:'Грамматика',pisanie:'Письмо',mowienie:'Говорение'};
  const cache={};
  function toast(txt,ms){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';(document.querySelector('.phone')||document.body).appendChild(t)}
    t.innerHTML=txt;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),ms||2200)}
  async function data(name){if(!cache[name])cache[name]=fetch('data/'+name+'.json').then(r=>r.json());return cache[name]}
  function plural(n,a,b,c){const m=n%10,h=n%100;return (m===1&&h!==11)?a:(m>=2&&m<=4&&(h<12||h>14))?b:c}
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!?]$/,'');
  // экранирование текста для вставки в HTML: всё, что ввёл ученик или пришло из файла прогресса, — только через esc
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

  /* Звук: сначала ваш mp3 (audio/<file>.mp3 или по репликам <file>-1.mp3, -2…),
     если файла нет — голос устройства. lines: [['K','текст'],['M','текст']] */
  /* Остановка: у каждого запуска свой номер (tok). stop() меняет номер, и старый запуск
     сразу завершается с 'stopped' — кнопки на страницах возвращаются в исходное состояние. */
  let current=null,tok=0,curKey=null,cut=null;
  function tryAudio(src,rate){return new Promise((ok,no)=>{const a=new Audio(src);a.playbackRate=rate||1;current=a;
    cut=()=>ok(false);a.onended=()=>ok(true);a.onerror=()=>no();a.play().catch(no)})}
  function voices(){try{return speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith('pl'))}catch(e){return[]}}
  function speak(text,who,rate){return new Promise(ok=>{
    try{const u=new SpeechSynthesisUtterance(text);u.lang='pl-PL';u.rate=(rate||1)*.95;const vs=voices();
      if(vs.length){u.voice=vs[who==='M'&&vs.length>1?1:0]}u.pitch=who==='M'&&vs.length<2?.75:1;
      cut=()=>ok();u.onend=()=>ok();u.onerror=()=>ok();speechSynthesis.speak(u);
      setTimeout(ok,Math.max(3000,text.length*110/(rate||1)))}catch(e){setTimeout(ok,2000)}})}
  const keyOf=(file,lines)=>file+'|'+lines.map(l=>l[1]).join(' ');
  // список готовых mp3 (audio/index.json, его пишет tools/audio_index.py). Если записи нет — голос телефона
  // включается сразу, ещё внутри нажатия: iPhone блокирует звук, запущенный позже, после неудачной загрузки.
  // Пока список не загрузился (или не загрузился вовсе) — считаем, что записи нет, и сразу включаем голос телефона:
  // так первое нажатие всегда звучит. Список лежит в офлайн-кэше, обычно он готов раньше, чем экран.
  let HAVE=null;const loadIdx=n=>{try{fetch('audio/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(a=>{if(Array.isArray(a))HAVE=new Set(a);else if(n)setTimeout(()=>loadIdx(n-1),3000)}).catch(()=>{if(n)setTimeout(()=>loadIdx(n-1),3000)})}catch(e){}};loadIdx(2);
  const hasMp3=f=>!!HAVE&&HAVE.has(f);
  // запись есть в списке, но не загрузилась (нет сети, файл пропал): голос телефона после неудачи iPhone может не пустить,
  // поэтому даём кнопку — она запускает голос уже новым нажатием
  function ttsOffer(lines,rate){document.querySelectorAll('.ttsoffer').forEach(x=>x.remove());const b=document.createElement('button');b.className='ttsoffer';
    b.textContent='Запись не загрузилась. Прочитать голосом телефона';b.onclick=()=>{b.remove();stop();const my=tok;curKey='tts';
      (async()=>{try{speechSynthesis.cancel()}catch(e){}for(const [who,text] of lines){await speak(text,who,rate);if(my!==tok)return}if(my===tok)curKey=null})()};
    (document.querySelector('.phone')||document.body).appendChild(b);setTimeout(()=>b.remove(),8000)}
  async function play(file,lines,rate){
    stop();const my=tok,gone=()=>my!==tok;curKey=keyOf(file,lines);
    const end=m=>{if(!gone())curKey=null;return gone()?'stopped':m};
    let failed=false;
    if(hasMp3(file)){try{await tryAudio('audio/'+file+'.mp3',rate);return end('mp3')}catch(e){if(gone())return'stopped';failed=true}}
    if(lines.length>1&&hasMp3(file+'-1')){try{for(let i=1;i<=lines.length;i++){await tryAudio('audio/'+file+'-'+i+'.mp3',rate);if(gone())return'stopped'}return end('mp3')}catch(e){if(gone())return'stopped';failed=true}}
    if(failed)ttsOffer(lines,rate);
    try{speechSynthesis.cancel()}catch(e){}
    for(const [who,text] of lines){await speak(text,who,rate);if(gone())return'stopped';await new Promise(r=>setTimeout(r,250));if(gone())return'stopped'}
    return end(voices().length?'tts':'none')}
  // кнопка «слушать»: повторное нажатие на ту же запись останавливает её
  function toggle(file,lines,rate){if(curKey&&curKey===keyOf(file,lines)){stop();return Promise.resolve('stopped')}return play(file,lines,rate)}
  const playing=()=>!!curKey;
  function stop(){tok++;curKey=null;try{current&&current.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}const c=cut;cut=null;if(c)c()}
  const hasPolishVoice=()=>voices().length>0;
  try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}

  // сообщение про амулет (получен / спас серию) — один раз, на первом открытом экране
  addEventListener('load',()=>{try{const m=Store.setting('amNote');if(m){Store.setting('amNote',null);setTimeout(()=>toast(m,4500),600)}}catch(e){}});
  // Прогресс не записался — говорим прямо и даём сохранить копию (Store.problem: quota / stale / broken)
  const SB={quota:['Прогресс сейчас не сохраняется: память браузера переполнена или недоступна. Скачайте копию, чтобы ничего не потерять.','Скачать копию',()=>download('lingoria-progress-'+Store.dayKey()+'.json',Store.exportJSON())],
    stale:['Lingoria открыта ещё в одной вкладке, и последнее действие здесь не сохранилось. Закройте лишнюю вкладку и обновите эту страницу.','Обновить',()=>location.reload()],
    broken:['Сохранённый прогресс оказался повреждён, поэтому открыт чистый профиль. Старые данные не стёрты: скачайте их и восстановите в «Настройках».','Скачать старые данные',()=>download('lingoria-povrezhdennyj.json',Store.brokenRaw()||'')]};
  function banner(p){const m=SB[p];if(!m||document.querySelector('.sbanner'))return;const el=document.createElement('div');el.className='sbanner';el.setAttribute('role','alert');
    el.style.cssText='position:fixed;z-index:1000;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 8px);max-width:420px;margin:0 auto;padding:12px 16px;border-radius:16px;background:#2a1020f2;border:1.5px solid #e07a5f;color:#FFF3D6;font:500 16px/1.4 Lora,serif;box-shadow:0 8px 24px #000a';
    el.innerHTML='<div></div><div style="display:flex;gap:8px;margin-top:8px"><button type="button" style="flex:1.6;min-height:48px;border:0;border-radius:12px;background:linear-gradient(#ffe7a3,#e5b04f);color:#3b2414;font:700 16px Lora,serif"></button><button type="button" style="flex:1;min-height:48px;border:1px solid #c9973f88;border-radius:12px;background:none;color:#efe6ff;font:600 16px Lora,serif">Закрыть</button></div>';
    const [t,[b1,b2]]=[el.firstChild,el.querySelectorAll('button')];t.textContent=m[0];b1.textContent=m[1];b1.onclick=m[2];b2.onclick=()=>el.remove();
    (document.body).appendChild(el)}
  addEventListener('storeproblem',e=>banner(e.detail));
  const sbInit=()=>{try{banner(Store.problem())}catch(e){}};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',sbInit):sbInit();
  // длинные варианты ответа: шрифт меньше (не ниже 15 px), пока плашка не станет в две строки; иначе — простая рамка .tall
  function fitOpts(){document.querySelectorAll('.opt').forEach(b=>{if(!b.offsetParent)return;// ключ — текст и ширина списка (своя ширина кнопки меняется от .tall и зациклила бы пересчёт)
    const key=b.textContent+'|'+(b.parentElement?b.parentElement.clientWidth:0);if(b._fit===key)return;
    if(b.classList.contains('tall'))b.classList.remove('tall');b.style.removeProperty('font-size');let f=16;while(b.offsetHeight>58&&f>15){f--;b.style.setProperty('font-size',f+'px','important')}
    if(b.offsetHeight>58)b.classList.add('tall');b._fit=key});
    // в одном списке все плашки одного вида: если хоть одна стала рамкой — рамками все
    // класс меняем только там, где его ещё нет: иначе наблюдатель видит «изменение» и снова зовёт fitOpts — бесконечно
    document.querySelectorAll('.opts,.choices').forEach(g=>{const o=[...g.querySelectorAll('.opt')];if(o.some(x=>x.classList.contains('tall')))o.forEach(x=>{if(!x.classList.contains('tall'))x.classList.add('tall')})})}
  let fq=0;const fitLater=()=>{if(!fq)fq=requestAnimationFrame(()=>{fq=0;fitOpts()})};
  const foInit=()=>{new MutationObserver(fitLater).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});addEventListener('resize',fitLater);fitLater()};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',foInit):foInit();
  // клавиатура: Enter/пробел нажимают элементы-кнопки (role="button"), как настоящие кнопки
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role="button"]:not(button)')){e.preventDefault();e.target.click()}});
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

  // Свой ползунок прокрутки (картинка-рейка с золотым бегунком) для полей текста и длинных блоков.
  function scroller(el){if(el._sc)return;el._sc=1;const host=el.parentNode;if(getComputedStyle(host).position==='static')host.style.position='relative';
    el.classList.add('sc-hide');const bar=document.createElement('div');bar.className='sbar';bar.hidden=true;bar.innerHTML='<i class="up" aria-label="Вверх"></i><b></b><i class="dn" aria-label="Вниз"></i>';host.appendChild(bar);
    const th=bar.querySelector('b'),pad0=parseFloat(getComputedStyle(el).paddingRight)||0;let W=20,T0=19,T1=19;
    function upd(){const sh=el.scrollHeight,ch=el.clientHeight,show=sh>ch+2;bar.hidden=!show;
      // длинная полоса (от 150 px) — резной ползунок с камнями, короткая — простой
      const h=Math.max(70,ch-8),long=h>=150;bar.classList.toggle('long',long);W=long?36:20;T0=long?32:19;T1=long?32:19;
      el.style.paddingRight=show?Math.max(pad0,W+10)+'px':'';if(!show)return;
      bar.style.cssText=`top:${el.offsetTop+4}px;left:${el.offsetLeft+el.offsetWidth-W-6}px;height:${h}px`;
      const tr=h-T0-T1,t=Math.max(30,tr*ch/sh);th.style.height=t+'px';th.style.top=(T0+(tr-t)*el.scrollTop/Math.max(1,sh-ch))+'px'}
    el.addEventListener('scroll',upd);el.addEventListener('input',upd);new ResizeObserver(upd).observe(el);
    bar.querySelector('.up').onclick=()=>el.scrollBy({top:-48,behavior:'smooth'});bar.querySelector('.dn').onclick=()=>el.scrollBy({top:48,behavior:'smooth'});
    th.onpointerdown=e=>{e.preventDefault();th.setPointerCapture(e.pointerId);const y0=e.clientY,s0=el.scrollTop,tr=bar.clientHeight-T0-T1-th.offsetHeight,k=(el.scrollHeight-el.clientHeight)/Math.max(1,tr);
      th.onpointermove=m=>{el.scrollTop=s0+(m.clientY-y0)*k};th.onpointerup=()=>{th.onpointermove=th.onpointerup=null}};upd()}
  const scInit=()=>document.querySelectorAll('textarea,[data-scroll]').forEach(scroller);document.readyState==='loading'?document.addEventListener('DOMContentLoaded',scInit):scInit();
  // Ряды чипов листаются вбок: пальцем, мышью (перетаскиванием) и колёсиком; у края — затухание, если там есть ещё
  function hscroll(el){if(el._hs)return;el._hs=1;
    const upd=()=>{const m=el.scrollWidth-el.clientWidth;el.classList.toggle('more-r',el.scrollLeft<m-2);el.classList.toggle('more-l',el.scrollLeft>2)};
    el.addEventListener('scroll',upd,{passive:true});new ResizeObserver(upd).observe(el);new MutationObserver(ms=>{if(ms.every(m=>m.target===el))return;upd();const on=el.querySelector('.on');on&&on.scrollIntoView({inline:'nearest',block:'nearest'})}).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    el.addEventListener('wheel',e=>{if(el.scrollWidth<=el.clientWidth||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();el.scrollLeft+=e.deltaY},{passive:false});
    let x0=null,s0=0,moved=false;
    el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;x0=e.clientX;s0=el.scrollLeft;moved=false});
    addEventListener('pointermove',e=>{if(x0==null)return;const d=e.clientX-x0;if(Math.abs(d)>4)moved=true;el.scrollLeft=s0-d});
    addEventListener('pointerup',()=>{x0=null});
    el.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);upd()}
  const hsInit=()=>document.querySelectorAll('.chips2').forEach(hscroll);document.readyState==='loading'?document.addEventListener('DOMContentLoaded',hsInit):hsInit();
  window.UI={TOPICS,PARTS,esc,download,toast,data,plural,shuffle,norm,play,toggle,playing,stop,hasPolishVoice,datePick,scroller,hscroll};
})();
// итог проверенного ответа для звука: страница сообщает его явно, а не через цвета кнопок
/* Модальная панель: фокус переходит внутрь, Tab не уходит за её пределы, Escape закрывает,
   после закрытия фокус возвращается туда, откуда панель открыли. Фон на время панели недоступен (inert). */
UI.modal=(el,close)=>{const from=document.activeElement,bg=[...document.querySelectorAll('.screen')].filter(x=>!x.contains(el));
  bg.forEach(x=>x.inert=true);if(!el.hasAttribute('tabindex'))el.tabIndex=-1;
  const F='button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
  const key=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){const f=[...el.querySelectorAll(F)].filter(x=>x.offsetParent);if(!f.length){e.preventDefault();return}
    const a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===el)){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};
  document.addEventListener('keydown',key,true);requestAnimationFrame(()=>{const f=el.querySelector(F);(f||el).focus({preventScroll:true})});
  return()=>{document.removeEventListener('keydown',key,true);bg.forEach(x=>x.inert=false);try{from&&from.focus&&from.focus({preventScroll:true})}catch(e){}}};
// Совет один раз: пузырь над элементом, исчезает от касания или через 7 с
UI.tip=(el,key,text)=>{try{if(!el||!el.offsetParent||Store.setting('tip_'+key))return;Store.setting('tip_'+key,1);
 if(getComputedStyle(el).position==='static')el.style.position='relative';
 const b=document.createElement('div');b.className='cotip';b.setAttribute('role','status');b.textContent=text;el.appendChild(b);
 const off=()=>{b.classList.add('out');setTimeout(()=>b.remove(),300);removeEventListener('pointerdown',off,true)};
 setTimeout(()=>addEventListener('pointerdown',off,true),400);setTimeout(off,7000)}catch(e){}};
// Клавиатура телефона: пока открыта — нижнее меню прячем, а польские буквы держим прямо над ней
(function(){const H=document.documentElement,vv=window.visualViewport;if(!vv||!matchMedia('(pointer:coarse)').matches)return;
 const txt=e=>e&&(e.tagName==='TEXTAREA'||e.isContentEditable||(e.tagName==='INPUT'&&!/^(button|checkbox|radio|range|submit|reset|file|color|image)$/i.test(e.type)));
 let full=vv.height,bar=null,sp=null;
 const unfloat=()=>{if(bar){bar.classList.remove('kbfloat');bar.style.top='';bar=null}if(sp){sp.remove();sp=null}};
 function upd(){if(!H.classList.contains('kb'))full=Math.max(full,vv.height);
  const open=txt(document.activeElement)&&vv.height<full*.8;H.classList.toggle('kb',open);
  if(!open){unfloat();return}
  const bottom=vv.offsetTop+vv.height;
  if(!bar){const k=[...document.querySelectorAll('.keys')].find(x=>x.offsetParent);if(!k)return;const b=k.closest('.kbd')||k,r=b.getBoundingClientRect();
   if(r.bottom<=bottom-4&&r.top>=vv.offsetTop)return;
   sp=document.createElement('div');sp.style.height=r.height+'px';b.before(sp);bar=b;b.classList.add('kbfloat')}
  bar.style.top=Math.round(bottom-bar.offsetHeight-6)+'px'}
 const later=()=>setTimeout(upd,60);
 vv.addEventListener('resize',upd);vv.addEventListener('scroll',upd);document.addEventListener('focusin',later);document.addEventListener('focusout',later)})();
UI.answer=ok=>{try{dispatchEvent(new CustomEvent('answer',{detail:{ok:!!ok}}))}catch(e){}};
// звуки и музыка — отдельный файл, подключается на всех экранах
{const z=document.createElement('script');z.src='js/zvuk.js';z.defer=true;document.head.appendChild(z)}
if('serviceWorker' in navigator&&location.protocol!=='file:'){addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}))}
/* Плашки без швов: вместо нарезки border-image рисуем края в натуральных пропорциях
   (с плавным переходом), орнамент по центру и растянутую середину под ними. */
(function(){
  const DIM={'t-btn-gold':[139,70],'t-plate2':[139,70],'t-plate':[120,95],'t-pill':[122,95],'pill-red':[85,110],'pill-green':[123,110],'plate-title':[120,95],'n-btn':[195,130],'btn-gold':[195,130]};
  const P=Object.keys(DIM);
  const ro=new ResizeObserver(es=>es.forEach(e=>size(e.target)));
  // середина начинается там, где закругление края уже кончилось (s), иначе её золотой кант торчит над и под скруглением
  function size(el){const n=el.dataset.plate;if(!DIM[n])return;const h=el.offsetHeight;if(!h)return;const [H,s]=DIM[n],ins=h*s/H-.5;
    el.style.backgroundSize=`auto 100%,auto 100%,auto 100%,calc(100% - ${2*ins}px) 100%`;
    const k=parseFloat(getComputedStyle(el).getPropertyValue('--safe'))||SAFE[n]||.6;const pad=Math.max(+el.dataset.pad||0,h*k);el.style.paddingLeft=el.style.paddingRight=pad+'px'}
  const SAFE={'t-pill':.95,'t-plate':.62,'t-plate2':.5,'t-btn-gold':.5,'pill-red':1.0,'pill-green':.85,'plate-title':.75,'n-btn':.8,'btn-gold':.7};
  const FRAMES=['t-panel'],ORN=['t-plate','t-pill','plate-title'];
  function fix(el){if(el.dataset.plate||el.dataset.frame)return;const cs=getComputedStyle(el),src=cs.borderImageSource;if(!src||src==='none')return;
    const m=src.match(/img\/([a-z0-9-]+)\.webp/);if(!m)return;const n=m[1];
    const isP=P.includes(n)&&parseFloat(cs.borderTopWidth)===0,isF=FRAMES.includes(n);if(!isP&&!isF)return;
    if(isF)el.dataset.frame=n;else el.dataset.plate=n;const bl=parseFloat(cs.borderLeftWidth)||0,br=parseFloat(cs.borderRightWidth)||0,bt=parseFloat(cs.borderTopWidth)||0,bb=parseFloat(cs.borderBottomWidth)||0;
    const st=el.style;st.borderImage='none';st.borderWidth='0';
    el.dataset.pad=parseFloat(cs.paddingLeft)+bl*.5;st.paddingLeft=(parseFloat(cs.paddingLeft)+bl)+'px';st.paddingRight=(parseFloat(cs.paddingRight)+br)+'px';
    st.paddingTop=(parseFloat(cs.paddingTop)+bt)+'px';st.paddingBottom=(parseFloat(cs.paddingBottom)+bb)+'px';
    // центральный кусок нужен только там, где в нём ромбы; на гладких плашках это яркое пятно поверх канта
    const mid=ORN.includes(n)?`url(img/p/${n}-c.webp)`:'none';
    st.backgroundImage=isF?`url(img/${n}.webp)`:`url(img/p/${n}-l.webp),url(img/p/${n}-r.webp),${mid},url(img/p/${n}-m.webp)`;
    st.backgroundSize=isF?'100% 100%':'auto 100%,auto 100%,auto 100%,100% 100%';
    st.backgroundPosition=isF?'center':'left center,right center,center,center';
    st.backgroundRepeat='no-repeat';st.backgroundColor='transparent';if(isP){size(el);ro.observe(el)}}
  function scan(root){(root.querySelectorAll?root.querySelectorAll('*'):[]).forEach(fix);if(root.nodeType===1)fix(root)}
  function start(){scan(document.body);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n)}))).observe(document.body,{childList:true,subtree:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

// Разбор ответа — окном по центру экрана, одинаково во всех разделах.
// parts — блоки страницы: объяснения и кнопки. На время окна они переезжают в него и потом возвращаются на место,
// поэтому кнопки «Дальше», «Сохранить» и т. п. работают как обычно. Крестик — закрыть и посмотреть на задание.
(()=>{let cur=null;
  function close(){if(!cur)return;const c=cur;cur=null;removeEventListener('keydown',c.key,true);c.wrap.removeEventListener('click',c.click,true);
    c.moved.forEach(([el,mark])=>{if(mark.parentNode)mark.replaceWith(el)});c.wrap.remove()}
  UI.verdict=(parts,opt)=>{close();parts=parts.filter(el=>el&&!el.hidden);if(!parts.length)return;
    const wrap=document.createElement('div');wrap.className='vwrap';
    wrap.innerHTML='<div class="vbox" role="dialog" aria-modal="true" aria-label="Разбор ответа"><button class="vx" aria-label="Закрыть">✕</button><div class="vbody"></div><div class="vfoot"></div></div>';
    const body=wrap.querySelector('.vbody'),foot=wrap.querySelector('.vfoot');
    const moved=parts.map(el=>{const mark=document.createComment('v');if(el.parentNode)el.before(mark);(el.tagName==='BUTTON'||el.classList.contains('grade')?foot:body).appendChild(el);return[el,mark]});
    if(!foot.children.length)foot.innerHTML='<button class="vok">Понятно</button>';
    const shut=(opt&&opt.close)||null;
    // сначала возвращаем блоки на место, потом срабатывает обычное действие кнопки
    const click=e=>{const b=e.target.closest('button');if(b&&(b.classList.contains('vx')||foot.contains(b)||(shut&&b.matches(shut))))close()};
    const key=e=>{if(e.key==='Enter'||e.key==='Escape')close()};
    wrap.addEventListener('click',click,true);addEventListener('keydown',key,true);
    cur={wrap,moved,click,key};if(document.activeElement)document.activeElement.blur();
    (document.querySelector('.phone')||document.body).appendChild(wrap)};
  UI.verdictClose=close;
})();

// «Почему так» для карточки ошибки: объяснение из задания, а если его нет — по буквам или правило темы
(()=>{const R={
 g01:'Именительный (kto? co?) — подлежащее и после «to jest». Прилагательное согласуется в роде: dobry dom, dobra kawa, dobre wino.',
 g02:'Родительный — после отрицания (nie mam czasu), после do, od, bez, dla, u, а также после dużo, mało и чисел от 5.',
 g03:'Дательный (komu? czemu?) — после dać, pomagać, dziękować, podobać się. Мужской род часто -owi, мн. ч. -om.',
 g04:'Винительный — после mam, lubię, widzę, kupuję. Женский род: -a → -ę (kawę). Живое мужского рода: -a (psa), неживое не меняется (dom).',
 g05:'Творительный — после z (вместе с), jestem + кто, interesować się. Мужской и средний род -em, женский -ą, мн. ч. -ami.',
 g06:'Предложный — после w, na, o, po, przy, когда речь о месте или теме: w domu, w pracy, o kocie.',
 g07:'Звательный — обращение: Aniu! Marku! Mamo! Panie profesorze!',
 g08:'Прошедшее время зависит от рода: on był, ona była, ono było; oni byli (есть мужчины), one były.',
 g09:'Настоящее время идёт по типам: -m, -sz (mam, masz); -ę, -isz (mówię, mówisz); -ę, -esz (piszę, piszesz).',
 g10:'Будущее: несовершенный вид — będę + инфинитив или форма на -ł; совершенный — одна форма (przeczytam).',
 g11:'Несовершенный вид — процесс и повторение (czytałam codziennie). Совершенный — законченный результат (przeczytałam).',
 g12:'Повелительное: czytaj, czytajmy, czytajcie. Вежливо — niech pan przeczyta. После nie обычно несовершенный вид: nie rób.',
 g13:'Условное: форма на -ł + by + окончание: chciałbym, chciałabym, poszlibyśmy.',
 g14:'У каждого предлога свой падеж: do + родительный, z кем + творительный, w где — предложный, w куда — винительный.',
 g15:'Падеж задаёт глагол: słuchać + родительный, pomagać + дательный, czekać na + винительный, interesować się + творительный.',
 g16:'bo — потому что, więc — поэтому, ale — но, żeby — чтобы, chociaż — хотя.',
 g17:'Сравнение: -szy / -ejszy (starszy, ładniejszy), превосходная степень — naj- (najstarszy). «Чем» — niż или od.',
 g18:'kto — кто, co — что, gdzie — где, dokąd — куда, skąd — откуда, kiedy — когда, ile — сколько, jaki — какой.',
 g19:'Страдательный залог: być или zostać + причастие в нужном роде: dom został zbudowany.',
 g20:'-ący — кто сам действует (czytający), -ny / -ty — над кем действуют (napisany), -ąc — одновременно (czytając).',
 g21:'2, 3, 4 + именительный мн. ч. (dwa domy, trzy kobiety); от 5 — родительный мн. ч. (pięć domów).',
 g22:'Форма местоимения зависит от падежа: mnie, mi, mną; ciebie, tobie, ci. Краткие mi, ci, go не ставят в начало фразы.',
 g23:'iść, jechać — сейчас и в одну сторону; chodzić, jeździć — регулярно или туда и обратно.',
 g24:'Się и краткие местоимения не стоят в начале предложения: обычно после первого слова или рядом с глаголом.',
 g25:'Косвенная речь: powiedział, że…; вопрос — zapytała, czy…; просьба — prosił, żeby + форма на -ł.',
 wf:'Новое слово образуют суффиксом: -ość (radość), -anie, -enie (czytanie), -ski, -cki (polski).'};
  const plain=s=>s.replace(/[ąćęłńóśźż]/g,c=>'acelnoszz'['ąćęłńóśźż'.indexOf(c)]);
  function spell(w,a){w=String(w||'').toLowerCase().trim();a=String(a||'').toLowerCase().trim();if(!w||w===a)return'';
    if(w.replace(/u/g,'ó')===a.replace(/u/g,'ó'))return'<b>ó</b> и <b>u</b> звучат одинаково. Часто ó чередуется с o: wóz — wozy, stół — stoły.';
    if(w.replace(/ż/g,'rz')===a.replace(/ż/g,'rz'))return'<b>rz</b> и <b>ż</b> звучат одинаково. Часто rz чередуется с r (morze — morski), а ż с g или z (każę — kazać).';
    if(w.replace(/ch/g,'h')===a.replace(/ch/g,'h'))return'<b>ch</b> и <b>h</b> звучат одинаково: слово надо запомнить на вид.';
    if(a.includes('ą')&&plain(w)!==plain(a)&&/o[mn]/.test(w))return'Носовое <b>ą</b> звучит как «он / ом», но пишется одной буквой.';
    if(a.includes('ę')&&/e[mn]/.test(w))return'Носовое <b>ę</b> звучит как «эн / эм», но пишется одной буквой.';
    if(plain(w)===plain(a))return'Все буквы верные, кроме польских: проверьте ą, ć, ę, ł, ń, ó, ś, ź, ż.';
    return''}
  UI.explain=e=>{const a=[].concat(e.a)[0];let why=String(e.why||'').replace(/^Правильно:\s*<b>[^<]*<\/b>\.?\s*/,'').trim();
    if(/^(Сравните написание по буквам|Форма слова «)/.test(why))why='';
    return why||spell(e.wrote,a)||R[e.t]||'Прочитайте предложение вслух целиком: так форма запоминается вместе с соседними словами.'};
  // если ошибка была в задании с выбором — снова даём два варианта: верный и тот, что выбрали
  UI.variants=e=>{const a=[].concat(e.a)[0],w=String(e.wrote||'');return e.hint==='выберите вариант'&&w&&w!=='—'&&w!=='не знаю'&&UI.norm(w)!==UI.norm(a)?UI.shuffle([a,w]):null};
  UI.cleanS=(s,inf)=>inf?String(s).replace(new RegExp('\\s*\\('+String(inf).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\)'),''):s;
  UI.errTask=e=>{const v=UI.variants(e);return{t:e.t,s:e.s,a:[].concat(e.a),type:v?'choice':'input',opts:v||undefined,inf:e.hint==='выберите вариант'?'':e.hint,
    why:UI.explain(e),who:'Из ваших ошибок · '+(UI.TOPICS[e.t]||''),err:e.id,_sup:R[e.t]?'rule':'',hint:R[e.t]||''}};
})();
