// Рецепт дня: состав на сегодня и подсказка «что дальше» после каждого занятия.
// Состав: 1) грамматика, 2) самая слабая часть экзамена, 3) повторение или слова, 4) короткий навык по кругу.
// Он фиксируется на весь день, чтобы отметки «сделано» не съезжали.
(function(){
const ICO={gram:'book',mix:'book',tekst:'book',czytanie:'book',sluchanie:'audio',diktant:'audio',wymowa:'audio',mowienie:'audio',povt:'repeat',slowa:'repeat',pisanie:'text',orto:'text'};
// Правила и источники — review/RECIPE-RULES.md. Коротко:
// 1) грамматика каждый день, темы вперемешку; 2) понимание каждый день — аудирование или чтение по очереди,
// более слабое чаще (на экзамене каждая часть сдаётся отдельно); 3) повторение ошибок или слов;
// 4) говорение или письмо по очереди, трудность — по освоению грамматики; раз в неделю вместо них — произношение или орфография.
// Задания для пункта 4 подбираются при составлении рецепта и хранятся до конца дня (Store.recipeSet), чтобы ссылка не менялась.
const W_BANDS={lo:['pytania','wiadomosc','sms'],mid:['kartka','email_a2','ogloszenie','zaproszenie'],hi:['prywatny','zaproszenie','ogloszenie'],b2:['gratulacje','formalny','reklamacja','rozprawka','artykul']};
const W_RU={pytania:'ответы о себе',wiadomosc:'записка',sms:'сообщение другу',kartka:'открытка',email_a2:'короткое письмо',ogloszenie:'объявление',zaproszenie:'приглашение',prywatny:'личное письмо',gratulacje:'поздравление',formalny:'официальное письмо',reklamacja:'жалоба',rozprawka:'эссе',artykul:'статья'};
function gramAvg(){const TS=Object.keys(UI.TOPICS).filter(k=>+k.slice(1)<=18);return TS.reduce((a,k)=>a+(Store.topicPct(k)||0),0)/TS.length}
function band(){const g=gramAvg(),goal=(Store.profile()||{}).goal;return g<40?'lo':g<60?'mid':goal==='B2'&&g>=75?'b2':'hi'}
function kinds(){
 const wt=Store.recipeTopic(),due=Store.due().length,DAY=Math.floor(Date.now()/864e5);
 // начинающим (A0–A1) грамматика дня — следующий урок «Пути», а не самая слабая тема
 const LV=(Store.profile()||{}).level,BEG=LV==='A0'||LV==='A1';
 const KIND={gram:BEG?['Грамматика: Путь, следующий урок','put.html']:['Грамматика: '+UI.TOPICS[wt].toLowerCase(),'zadanie.html?t='+wt],mix:['Грамматика: всё вперемешку','zadanie.html?t=mix'],tekst:['Грамматика в тексте','tekst.html'],
  sluchanie:['Аудирование: диалоги','sluchanie.html'],diktant:['Диктант по аудио','diktant.html'],czytanie:['Чтение: текст с вопросами','czytanie.html'],
  pisanie:['Письмо','gatunki.html'],mowienie:['Говорение','mowienie.html'],
  povt:['Повторение ошибок'+(due?' · '+due:''),'povtorenie.html'],slowa:['Слова: карточки','slowa.html'],orto:['Орфография: ó/u, rz/ż','ortografia.html'],wymowa:['Произношение','wymowa.html']};
 let K=Store.recipeKinds(),X=Store.setting('rx')||{};const today=String(DAY);
 // рецепт, составленный по старым правилам, пересобираем, если сегодня ещё ничего не сделано
 if(K&&X.day!==today&&!Store.recipeToday().length)K=null;
 if(!K||K.some(k=>!KIND[k])){
  const g=DAY%3===2?(DAY%2?'tekst':'mix'):'gram';
  // понимание: слабая часть 4 дня из 7; если она ниже порога экзамена, а другая выше — 5 из 7. Не проверенная считается слабой.
  const pp=Store.parts(),thr=Store.passMark(),L=pp.sluchanie,R=pp.czytanie;
  const weakL=L==null||(R!=null&&L<=R),weak=weakL?'sluchanie':'czytanie',strong=weakL?'czytanie':'sluchanie',wv=weakL?L:R,sv=weakL?R:L;
  const five=wv!=null&&sv!=null&&wv<thr&&sv>=thr,d7=DAY%7,useWeak=five?(d7!==1&&d7!==4):d7%2===0;
  let sk=useWeak?weak:strong;if(sk==='sluchanie'&&DAY%3===1)sk='diktant';
  const third=due?'povt':'slowa';
  // пункт 4: раз в неделю — разминка (произношение / орфография по очереди недель), иначе говорение и письмо через день
  const fourth=d7===3?(Math.floor(DAY/7)%2?'orto':'wymowa'):(DAY%2?'pisanie':'mowienie');
  K=[g,sk,third,fourth];X={day:today,band:band()};Store.setting('rx',X);Store.recipeSet(K)}
 if(X.day!==today){X={day:today,band:band()};Store.setting('rx',X)}
 // конкретное задание для пункта 4 (по уровню грамматики), выбирается по дню — одно и то же весь день
 const pick=(arr,salt)=>arr[(DAY+salt)%arr.length];
 if(K[3]==='pisanie'){const id=pick(W_BANDS[X.band]||W_BANDS.hi,0);KIND.pisanie=['Письмо: '+W_RU[id],'gatunki.html?g='+id]}
 if(K[3]==='mowienie')KIND.mowienie=['Говорение: '+({lo:'коротко, уровень A2',mid:'ситуация или картинка',hi:'задание B1',b2:'задание B2'}[X.band]),'mowienie.html?lvl='+X.band]
 const done=Store.recipeToday();
 return K.map((k,i)=>({k,label:KIND[k][0],href:KIND[k][1],ico:'img/ico-'+ICO[k]+'.webp',done:done.includes(i)}));
}

// «Что дальше»: после занятия сверху выезжает карточка со следующим пунктом рецепта
const CSS=`.rnext{position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:40;padding:12px 16px 16px;border-radius:18px;
 background:linear-gradient(#241a3cf2,#160f28f2);box-shadow:inset 0 0 0 1.5px #c9973f99,0 12px 30px #000c;color:#fff3d6;font:500 16px/1.4 Lora,serif;
 transform:translateY(-130%);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.rnext.on{transform:none}
.rnext .t{display:flex;justify-content:space-between;align-items:center;gap:8px;font:600 15px Lora,serif;color:#cdbff0}
.rnext .t b{color:#F3D28B;font-weight:600}
.rnext .x{width:32px;height:32px;margin:-6px -8px -6px 0;border:0;background:none;color:#cdbff0;font:400 24px/1 system-ui;cursor:pointer}
.rnext .h{font:700 19px/1.3 Lora,serif;color:#F3D28B;margin-top:4px}
.rnext .bs{display:flex;gap:8px;margin-top:12px}
.rnext a{flex:1;min-height:48px;display:flex;align-items:center;justify-content:center;text-align:center;padding:4px 12px;border-radius:14px;text-decoration:none;font:700 17px/1.2 Lora,serif}
.rnext .b1{flex:1.6;background:linear-gradient(#ffe7a3,#e5b04f);color:#3b2414;box-shadow:0 0 0 1px #8a5a1f,0 3px 8px #0008}
.rnext .b2{color:#efe6ff;box-shadow:inset 0 0 0 1px #c9973f88}`;
function after(kind){
 if(document.querySelector('.rnext'))return;
 const L=kinds(),n=L.filter(x=>x.done).length,next=L.find(x=>!x.done);
 if(!document.getElementById('rnext-css')){const s=document.createElement('style');s.id='rnext-css';s.textContent=CSS;document.head.appendChild(s)}
 const el=document.createElement('div');el.className='rnext';el.setAttribute('role','status');
 el.innerHTML=next
  ?`<div class="t"><span>Рецепт дня · <b>${n} из ${L.length} ✓</b></span><button class="x" aria-label="Закрыть">×</button></div><div class="h">Дальше: ${next.label}</div>
    <div class="bs"><a class="b1" href="${next.href}">Перейти</a><a class="b2" href="index.html">Сегодня</a></div>`
  :`<div class="t"><span>Рецепт дня · <b>${L.length} из ${L.length} ✓</b></span><button class="x" aria-label="Закрыть">×</button></div><div class="h">Эликсир на сегодня сварен ✦</div>
    <div class="bs"><a class="b1" href="itog.html">Итог дня</a><a class="b2" href="masterskaya.html">Тренировки</a></div>`;
 (document.querySelector('.phone')||document.body).appendChild(el);
 el.querySelector('.x').onclick=()=>{el.classList.remove('on');setTimeout(()=>el.remove(),400)};
 requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
}
// разделы сообщают о конце занятия через Store.recipeHit → событие lessondone
window.addEventListener('lessondone',e=>setTimeout(()=>after(e.detail),700));
window.Recipe={kinds,after};
})();
