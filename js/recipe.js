// Рецепт дня: состав на сегодня и автоматический переход от шага к шагу.
// Порядок всегда один: правило → слова → понимание (читаем, слушаем) → говорим или пишем → повторяем ошибки.
// Все шаги берутся одного уровня (по освоению грамматики). Состав фиксируется на весь день.
(function(){
const VER=2;
const ICO={gram:'book',mix:'book',tekst:'book',czytanie:'book',sluchanie:'audio',diktant:'audio',wymowa:'audio',mowienie:'audio',obraz:'text',povt:'repeat',slowa:'repeat',pisanie:'text',orto:'text'};
const W_BANDS={lo:['pytania','wiadomosc','sms'],mid:['kartka','email_a2','ogloszenie','zaproszenie'],hi:['prywatny','zaproszenie','ogloszenie'],b2:['gratulacje','formalny','reklamacja','rozprawka','artykul']};
const W_RU={pytania:'ответы о себе',wiadomosc:'записка',sms:'сообщение другу',kartka:'открытка',email_a2:'короткое письмо',ogloszenie:'объявление',zaproszenie:'приглашение',prywatny:'личное письмо',gratulacje:'поздравление',formalny:'официальное письмо',reklamacja:'жалоба',rozprawka:'эссе',artykul:'статья'};
const LVL={lo:'A2',mid:'A2',hi:'B1',b2:'B2'};
function gramAvg(){const TS=Object.keys(UI.TOPICS).filter(k=>+k.slice(1)<=18);return TS.reduce((a,k)=>a+(Store.topicPct(k)||0),0)/TS.length}
function band(){const g=gramAvg(),goal=(Store.profile()||{}).goal;return g<40?'lo':g<60?'mid':goal==='B2'&&g>=75?'b2':'hi'}
const minutes=()=>(Store.profile()&&Store.profile().minutes)||60;
function compose(DAY){
 const g=DAY%3===2?(DAY%2?'tekst':'mix'):'gram';
 const listen=DAY%3===1?'diktant':'sluchanie';
 const out=['obraz','mowienie','obraz','pisanie'][DAY%4];
 const m=minutes();
 if(m<=15)return[g,'slowa',DAY%2?'czytanie':listen,'povt'];
 if(m<=30)return[g,'slowa','czytanie',listen,out,'povt'];
 return[g,'slowa','czytanie',listen,'obraz',DAY%2?'pisanie':'mowienie','povt'];
}
function kinds(){
 const wt=Store.recipeTopic(),due=Store.due().length,DAY=Math.floor(Date.now()/864e5),today=String(DAY);
 // начинающим (A0–A1) грамматика дня — следующий урок «Пути», а не самая слабая тема
 const LV=(Store.profile()||{}).level,BEG=LV==='A0'||LV==='A1';
 let K=Store.recipeKinds(),X=Store.setting('rx')||{};
 // рецепт, составленный по старым правилам или под другое время в день, пересобираем, пока сегодня ничего не сделано
 if(K&&(X.day!==today||X.v!==VER||X.min!==minutes())&&!Store.recipeToday().length)K=null;
 if(!K){X={day:today,band:band(),v:VER,min:minutes()};Store.setting('rx',X);K=compose(DAY);Store.recipeSet(K)}
 if(X.day!==today){X={day:today,band:band(),v:X.v,min:X.min};Store.setting('rx',X)}
 const b=X.band||'hi',L=LVL[b];
 const KIND={gram:BEG?['Грамматика: Путь, следующий урок','put.html']:['Грамматика: '+UI.TOPICS[wt].toLowerCase(),'zadanie.html?t='+wt],mix:['Грамматика: всё вперемешку','zadanie.html?t=mix'],tekst:['Грамматика в тексте','tekst.html'],
  slowa:['Слова: карточки','slowa.html'],czytanie:['Чтение: текст '+L,'czytanie.html?lvl='+L],
  sluchanie:['Аудирование '+L,'sluchanie.html?lvl='+L],diktant:['Диктант по аудио','diktant.html'],
  obraz:['Картинка: опишите вслух','mowienie.html?kind=opis&lvl='+b],mowienie:['Говорение: ситуация '+L,'mowienie.html?lvl='+b],
  pisanie:['Письмо','gatunki.html'],povt:['Повторение ошибок'+(due?' · '+due:''),'povtorenie.html'],
  orto:['Орфография: ó/u, rz/ż','ortografia.html'],wymowa:['Произношение','wymowa.html']};
 const w=W_BANDS[b]||W_BANDS.hi,id=w[DAY%w.length];KIND.pisanie=['Письмо: '+W_RU[id],'gatunki.html?g='+id];
 const done=Store.recipeToday();
 return K.filter(k=>KIND[k]).map((k,i)=>({k,label:KIND[k][0],href:KIND[k][1],ico:'img/ico-'+ICO[k]+'.webp',done:done.includes(i)}));
}

// «Занятие идёт»: включается нажатием на пункт рецепта, выключается переходом в меню
const run={on:()=>{try{return sessionStorage.getItem('rrun')===String(Math.floor(Date.now()/864e5))}catch(e){return false}},
 start(){try{sessionStorage.setItem('rrun',String(Math.floor(Date.now()/864e5)))}catch(e){}},
 stop(){try{sessionStorage.removeItem('rrun')}catch(e){}document.documentElement.classList.remove('rrun')}};

const CSS=`.rnext{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:60;padding:12px 16px 16px;border-radius:18px;
 background:linear-gradient(#241a3cfa,#160f28fa);box-shadow:inset 0 0 0 1.5px #c9973f99,0 -8px 30px #000c;color:#fff3d6;font:500 16px/1.4 Lora,serif;
 transform:translateY(130%);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.rnext.on{transform:none}
.rnext .t{display:flex;justify-content:space-between;align-items:center;gap:8px;font:600 15px Lora,serif;color:#cdbff0}
.rnext .t b{color:#F3D28B;font-weight:600}
.rnext .x{min-height:32px;border:0;background:none;color:#cdbff0;font:600 15px Lora,serif;text-decoration:underline;cursor:pointer}
.rnext .h{font:700 19px/1.3 Lora,serif;color:#F3D28B;margin-top:4px}
.rnext .b1{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;min-height:52px;margin-top:12px;border-radius:14px;text-decoration:none;
 font:700 19px/1.2 Lora,serif;background:linear-gradient(#ffe7a3,#e5b04f);color:#3b2414;box-shadow:0 0 0 1px #8a5a1f,0 3px 8px #0008}
/* пока идёт занятие, кнопки разделов «к списку» не нужны: дальше ведёт рецепт */
html.rrun .pop #tolist,html.rrun .pop #more,html.rrun .pop #tl,html.rrun .pop #back,html.rrun .pop .train{display:none!important}
html.rrun .pop{margin-top:-60px}
html.rrun .sheet.final.topic .train,html.rrun .sheet.final.topic .alt{display:none!important}
html.rrun .sheet.final.topic{top:calc(50% - 90px)!important}`;
function style(){if(document.getElementById('rnext-css'))return;const s=document.createElement('style');s.id='rnext-css';s.textContent=CSS;document.head.appendChild(s)}

function after(){
 if(document.querySelector('.rnext'))return;
 const L=kinds(),n=L.filter(x=>x.done).length,next=L.find(x=>!x.done),going=run.on();
 style();
 const href=next?next.href:'itog.html';
 const el=document.createElement('div');el.className='rnext';el.setAttribute('role','status');
 el.innerHTML=`<div class="t"><span>Рецепт дня · <b>${n} из ${L.length} ✓</b></span><button class="x">${going?'Остановиться':'Скрыть'}</button></div>
  <div class="h">${next?'Дальше: '+next.label:'Эликсир на сегодня сварен ✦'}</div><a class="b1" href="${href}">${next?'Дальше':'Итог дня'}</a>`;
 (document.querySelector('.phone')||document.body).appendChild(el);
 const a=el.querySelector('.b1');let timer=null,left=10;
 const label=next?'Дальше':'Итог дня';
 const halt=()=>{clearInterval(timer);timer=null;a.textContent=label};
 el.querySelector('.x').onclick=()=>{halt();run.stop();el.classList.remove('on');setTimeout(()=>el.remove(),400)};
 a.onclick=()=>{clearInterval(timer);run.start()};
 // сам переход — через 10 секунд; если человек читает разбор (коснулся экрана или листает), ждём его нажатия
 if(going){a.textContent=label+' · '+left;
  timer=setInterval(()=>{if(--left<=0){clearInterval(timer);location.href=href;return}a.textContent=label+' · '+left},1000);
  const touch=e=>{if(!el.contains(e.target))halt()};
  ['pointerdown','wheel','touchmove','keydown'].forEach(t=>document.addEventListener(t,touch,{passive:true,capture:true}))}
 requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
}
// разделы сообщают о конце занятия через Store.recipeHit → событие lessondone
window.addEventListener('lessondone',()=>{if(run.on()){style();document.documentElement.classList.add('rrun')}else if(window.ownNext)return;setTimeout(after,700)});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.nav a'))run.stop()},true);
// что предложить, когда раздел открыт из меню: тот же уровень, что и в рецепте
const curBand=()=>(Store.setting('rx')||{}).band||band(),level=()=>LVL[curBand()]||'A2';
function writing(){const w=W_BANDS[curBand()]||W_BANDS.hi,dn=Store.setting('writeDone')||[];return w.find(id=>!dn.includes(id))||w[Math.floor(Date.now()/864e5)%w.length]}
const picked=()=>setTimeout(()=>UI.toast('Подобрано для вас. Крестик или стрелка — выбрать другое',3000),400);
window.Recipe={kinds,after,run,band:curBand,level,writing,picked};
})();
