// Рецепт дня: состав на сегодня и подсказка «что дальше» после каждого занятия.
// Состав: 1) грамматика, 2) самая слабая часть экзамена, 3) повторение или слова, 4) короткий навык по кругу.
// Он фиксируется на весь день, чтобы отметки «сделано» не съезжали.
(function(){
const ICO={gram:'book',mix:'book',tekst:'book',czytanie:'book',sluchanie:'audio',diktant:'audio',wymowa:'audio',mowienie:'audio',povt:'repeat',slowa:'repeat',pisanie:'text',orto:'text'};
function kinds(){
 const wt=Store.recipeTopic(),due=Store.due().length,DAY=Math.floor(Date.now()/864e5);
 const KIND={gram:['Грамматика: '+UI.TOPICS[wt].toLowerCase(),'zadanie.html?t='+wt],mix:['Грамматика: всё вперемешку','zadanie.html?t=mix'],tekst:['Грамматика в тексте','tekst.html'],
  sluchanie:['Аудирование: диалоги','sluchanie.html'],diktant:['Диктант по аудио','diktant.html'],czytanie:['Чтение: текст с вопросами','czytanie.html'],
  pisanie:['Письмо: короткий текст','gatunki.html'],mowienie:['Говорение: монолог','mowienie.html'],
  povt:['Повторение ошибок'+(due?' · '+due:''),'povtorenie.html'],slowa:['Слова: карточки','slowa.html'],orto:['Орфография: ó/u, rz/ż','ortografia.html'],wymowa:['Произношение','wymowa.html']};
 let K=Store.recipeKinds();
 // Письмо — самое трудное. В рецепт оно попадает, когда грамматика в среднем освоена хотя бы на 60%:
 // раньше писать целый текст бесполезно. В «Тренировках» письмо доступно всегда.
 const TS=Object.keys(UI.TOPICS).filter(k=>+k.slice(1)<=18),gAvg=TS.reduce((a,k)=>a+(Store.topicPct(k)||0),0)/TS.length,canWrite=gAvg>=60;
 if(K&&!canWrite&&K.includes('pisanie')){const i=K.indexOf('pisanie');if(Store.recipeToday().includes(i))Store.recipeUnset(i);K=null}
 if(!K||K.some(k=>!KIND[k])){
  const g=DAY%3===2?(DAY%2?'tekst':'mix'):'gram';
  // части экзамена от слабой к сильной, непройденные — первыми. Через день — вторая по слабости, чтобы не застревать на одной
  const pp=Store.parts(),SK=['sluchanie','czytanie','pisanie','mowienie'].filter(k=>k!=='pisanie'||canWrite).map(k=>[k,pp[k]==null?-1:pp[k]]).sort((a,b)=>a[1]-b[1]);
  let sk=SK[DAY%2&&SK[1][1]-SK[0][1]<25?1:0][0];if(sk==='sluchanie'&&DAY%3===1)sk='diktant';
  const third=due?'povt':'slowa',SMALL=['orto','wymowa','slowa'].filter(k=>k!==third);
  K=[g,sk,third,SMALL[DAY%SMALL.length]];Store.recipeSet(K)}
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
