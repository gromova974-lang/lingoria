/* Lingoria: хранилище прогресса (только на этом устройстве, localStorage).
   Забывание: у каждой темы есть «период полураспада» (half, в днях). Пока вы не повторяете тему,
   её сила падает по формуле p × (0.4 + 0.6 × 2^(−дни/half)). Успешные занятия удлиняют half
   (знание держится дольше), провальные — укорачивают. Идея взята из моделей интервального
   повторения (кривая Эббингауза, half-life regression Duolingo, Settles & Meeder 2016). */
(function(){
  const KEY='eliksir.v1', DAY=864e5;
  const PARTS=['sluchanie','czytanie','gramatyka','pisanie','mowienie'];
  const B1_TOPICS=['g01','g02','g03','g04','g05','g06','g07','g08','g09','g10','g11','g12','g13','g14','g15','g16','g17','g18','g21','g22','g23','g24','g25'];
  // стартовые значения — по диагностике 30.11.2026
  const SEED_TOPICS={g01:.9,g02:.6,g03:.5,g04:.7,g05:.45,g06:.55,g07:.3,g08:.4,g09:.75,g10:.55,g11:.2,g12:.3,g13:.35,g14:.6,g15:.25,g16:.8,g17:.7,g18:.45};
  const SEED_PARTS={sluchanie:.73,czytanie:.87,pisanie:null,mowienie:null};
  const SEED_ERRORS=[
    ['g08','My (z siostrą) wczoraj ___ nowy aparat.','kupić · вы с сестрой','kupiłyśmy','kupiliśmy','Мужчин в группе нет → <b>-łyśmy</b>.'],
    ['g08','Wczoraj ___ ten film w kinie.','widzieć · я, женщина','widziałam','widziała','«Я» + женщина → <b>-łam</b>. Без -m получается «она».'],
    ['g15','Tęsknimy ___ słońcem zimą.','предлог','za','po','<b>tęsknić za</b> + творительный: za słońcem.'],
    ['g10','Jutro ___ do Krakowa.','jechać · мы','jedziemy','jechaliśmy','«Jutro» — это будущее: <b>jedziemy</b>, не прошедшее.'],
    ['g12','___ pizzę na kolację!','zamówić · давайте, мы','zamówmy','zamawiaj','«Давайте» → 1-е лицо мн. числа, совершенный вид: <b>zamówmy</b>.'],
    ['g09','Oni ___ zdać egzamin.','musieć · они','muszą','muszom','На конце пишется носовое <b>-ą</b>, а не «-om».'],
    ['g11','Kalkulator zawsze szybko ___ wynik.','obliczać / obliczyć','oblicza','obliczy','«Zawsze» — регулярно → <b>несовершенный</b> вид.'],
    ['g18','Po ___ przyjechałaś? — Po siostrę.','вопрос','kogo','kiedy','<b>po</b> + винительный: po kogo? — po siostrę.']
  ];
  const now=()=>Date.now();
  const dayKey=t=>{const d=new Date(t||now());return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

  function fresh(){
    const t=now(), s={v:1,created:t,days:{},xp:0,topics:{},parts:{},errors:[],recipe:{},stats:{endingsOk:0,recipesDone:0},settings:{remind:true},exams:[]};
    // до теста на уровень — нейтральные значения; тест их перезапишет
    for(const k in SEED_TOPICS) s.topics[k]={p:.3,last:t,half:3,n:0};
    for(const k in SEED_PARTS) s.parts[k]=null;
    s.profile=null;
    return s;
  }
  let S;
  try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!S||S.v!==1)S=fresh();
  // новые темы (числительные, местоимения, глаголы движения, порядок слов, косвенная речь) — стартуют с уровня ученика
  for(const k of ['g21','g22','g23','g24','g25'])if(!S.topics[k]){const L=S.profile&&S.profile.level,b={A0:.08,A1:.15,A2:.3,B1:.5,B2:.7}[L]||.3;S.topics[k]={p:b*.8,last:Date.now(),half:3,n:0}}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
  // Защитный амулет: +1 за каждые 7 дней подряд (хранится не больше 2).
  // Пропущенный день амулет закрывает сам — день попадает в S.saved, серия не сгорает.
  S.saved=S.saved||{};S.amulets=S.amulets||0;
  const has=k=>!!(S.days[k]||S.saved[k]);
  // Учебные дни недели (0 — пн … 6 — вс) выбирает сам ученик. День отдыха серию не ломает и в неё не засчитывается.
  const WD=()=>{const w=(S.profile||{}).wd;return w&&w.length?w:[0,1,2,3,4,5,6]};
  const off=t=>!WD().includes((new Date(t).getDay()+6)%7);
  (function amuletCheck(){const today=dayKey();if(has(today))return;let t=now()-DAY,miss=[];
    for(let i=0;i<60&&!has(dayKey(t));i++){if(!off(t))miss.push(dayKey(t));t-=DAY}
    if(!has(dayKey(t))||!miss.length)return;          // не было занятий раньше или пропусков нет
    if(S.amulets>=miss.length){S.amulets-=miss.length;miss.forEach(k=>S.saved[k]=1);
      S.settings.amNote=miss.length===1?'🛡 Амулет спас вашу серию: пропуск учебного дня не считается.':'🛡 Амулеты спасли серию: '+miss.length+' пропущенных учебных дня не считаются.'}})();
  save();

  // сила темы с учётом забывания
  function eff(o){if(!o)return null;const d=(now()-o.last)/DAY;return o.p*(0.4+0.6*Math.pow(2,-d/o.half))}
  function learn(o,ratio){ // ratio — доля верных ответов за занятие
    o.p=o.p+0.35*(ratio-o.p);o.p=Math.max(0,Math.min(1,o.p));
    o.half=ratio>=.7?Math.min(60,o.half*1.6):ratio<.5?Math.max(2,o.half*.7):o.half;
    o.last=now();o.n++;
  }
  const pct=x=>x==null?null:Math.round(x*100);

  const Store={
    dayKey,
    raw:()=>S,
    topicPct:id=>pct(eff(S.topics[id])),
    groupPct:ids=>{const v=ids.map(i=>eff(S.topics[i])).filter(x=>x!=null);return v.length?pct(v.reduce((a,b)=>a+b,0)/v.length):null},
    partPct(part){if(part==='gramatyka')return Store.groupPct(B1_TOPICS);return pct(eff(S.parts[part]))},
    parts(){const o={};PARTS.forEach(p=>o[p]=Store.partPct(p));return o},
    // Эликсир — путь к B2 по шкале экзамена. Отметка B1 (60) = каждая часть ≥ 50%, как порог на экзамене;
    // B2 (100) = каждая часть 100%. Часть до 50% даёт 0–60, выше 50% — 60–100. Пока хотя бы одна часть
    // ниже 50% или ещё не проверена, эликсир не переходит отметку B1 (не больше 59).
    elixir(){const v=PARTS.map(p=>Store.partPct(p)),k=v.filter(x=>x!=null);if(!k.length)return 0;
      const f=p=>p<=50?p/50*60:60+(p-50)/50*40,e=k.reduce((a,p)=>a+f(p),0)/PARTS.length;
      return Math.round(v.some(x=>x==null||x<50)?Math.min(59,e):e)},
    elixirInfo(){const v=PARTS.map(p=>[p,Store.partPct(p)]);return{untested:v.filter(x=>x[1]==null).map(x=>x[0]),below:v.filter(x=>x[1]!=null&&x[1]<50).map(x=>x[0])}},
    weakest(){const pp=Store.parts();let best=null;for(const k of PARTS){const v=pp[k];const score=v==null?-1:v;if(best==null||score<best[1])best=[k,score]}return{part:best[0],pct:pp[best[0]]}},
    weakestTopic(){let b=null;for(const k of B1_TOPICS){const v=eff(S.topics[k]);if(b==null||v<b[1])b=[k,v]}return b[0]},
    // результат занятия по теме грамматики
    recordTopic(id,ok,total){if(!total)return;Store.log('g:'+id,ok,total);const o=S.topics[id]||(S.topics[id]={p:.3,last:now(),half:3,n:0});learn(o,ok/total);if(id==='g08'||id==='g13')S.stats.endingsOk+=ok;save()},
    recordPart(part,ok,total){if(!total)return;Store.log(part,ok,total);const o=S.parts[part]||(S.parts[part]={p:.3,last:now(),half:5,n:0});learn(o,ok/total);save()},
    touch(){const k=dayKey();S.days[k]=(S.days[k]||0)+1;const st=Store.streak();
      if(st>0&&st%7===0&&S.amAward!==k){S.amAward=k;if(S.amulets<2){S.amulets++;S.settings.amNote='🛡 Новый защитный амулет за '+st+' дней подряд! Он спасёт один пропуск.'}}save()},
    // серия = учебные дни подряд; дни отдыха пропускаются
    streak(){let n=0,t=now();if(!has(dayKey(t)))t-=DAY;const stop=(S.created||0)-DAY;
      for(let i=0;i<4000&&t>stop;i++){if(has(dayKey(t)))n++;else if(!off(t))break;t-=DAY}return n},
    studyDays:WD,isOff:t=>off(t==null?now():t),
    // план до экзамена: сколько занятий осталось и хватает ли часов.
    // Ориентир CEFR: один уровень (A2→B1, B1→B2) — около 200 часов занятий.
    plan(){const P=S.profile||{},wd=WD(),min=P.minutes||60,o={wd,min,perWeek:wd.length,weekMin:wd.length*min};
      if(!P.date||P.goal==='free')return o;
      const ed=new Date(+P.date.slice(0,4),+P.date.slice(5,7)-1,+P.date.slice(8,10)||20).getTime();
      let n=0;for(let t=now()+(S.days[dayKey()]?DAY:0);dayKey(t)<dayKey(ed)&&n<5000;t+=DAY)if(!off(t))n++;
      const v=PARTS.map(p=>Store.partPct(p)).filter(x=>x!=null),avg=v.length?v.reduce((a,b)=>a+b,0)/v.length:30;
      const need=Math.round(Math.max(0,60-avg)/60*200+(P.goal==='B2'?200:0)),hours=Math.round(n*min/60);
      // совет — из того, что можно выставить: 15/30/60 минут и число дней
      let tip='';if(hours<need&&n){const m=[15,30,60].find(x=>n*x/60>=need);
        if(m)tip='поставьте '+m+' мин в день';else{const weeks=n/wd.length,d=Math.ceil(need/weeks);tip=d<=7?'60 мин и '+d+' '+(d<5?'дня':'дней')+' в неделю':'даже каждый день по 60 мин мало — занимайтесь сколько сможете, план это ориентир'}}
      return Object.assign(o,{sessions:n,hours,need,ok:hours>=need,tip})},
    amulets(){const st=Store.streak(),r=st%7,today=!!S.days[dayKey()];return{n:S.amulets,max:2,toNext:r===0&&today?7:7-r}},
    saved:()=>S.saved,
    studiedToday:()=>!!S.days[dayKey()],
    xp:()=>S.xp,
    // ошибки и интервальное повторение
    addError(e){const id=(e.t||'')+'|'+e.s;const old=S.errors.find(x=>x.id===id);if(old){old.wrote=e.wrote;old.due=now();old.step=0}else S.errors.push(Object.assign({id,from:now(),due:now(),step:0},e));save()},
    due:()=>S.errors.filter(e=>e.due<=now()).sort((a,b)=>a.due-b.due),
    dueCounts(){const t=now(),d=[0,0,0];S.errors.forEach(e=>{if(e.due<=t)d[0]++;else if(e.due<=t+DAY*1.5)d[1]++;else if(e.due<=t+DAY*3.5)d[2]++});return d},
    gradeError(id,g){const e=S.errors.find(x=>x.id===id);if(!e)return;const IV=[1,3,7,14,30,60];
      if(g===0){e.step=0;e.due=now()+10*60e3}else if(g===1){e.due=now()+DAY}else{e.due=now()+IV[Math.min(e.step,IV.length-1)]*DAY;e.step++}
      Store.log('rev',g>0?1:0,1)},
    // журнал дня: что делали, сколько верно, сколько ✦ — для итога дня и календаря
    // Любое законченное занятие проходит через log: пишет журнал дня, начисляет ✦ и отмечает день как учебный.
    // ✦: 10 за верный ответ, 5 за повторение ошибки; мини-игры — без ✦.
    log(kind,ok,total){const k=dayKey(),L=S.log||(S.log={}),d=L[k]||(L[k]={xp:0,acts:[],min:0});d.acts.push([kind,ok,total,now()]);
      const x=kind==='rev'?(ok?5:0):kind==='gry'?0:ok*10;d.xp+=x;S.xp+=x;Store.touch()},
    dayLog:k=>(S.log||{})[k||dayKey()]||null,
    days:()=>S.days,
    // мой словарь
    words:()=>S.words||[],
    hasWord:pl=>(S.words||[]).some(w=>w.pl===pl),
    addWord(pl,ru,from){S.words=S.words||[];if(S.words.some(w=>w.pl===pl))return false;S.words.unshift({pl,ru,from:from||'',added:now()});save();return true},
    removeWord(pl){S.words=(S.words||[]).filter(w=>w.pl!==pl);save()},
    // рецепт дня
    recipeDone(i){const k=dayKey();const r=S.recipe[k]||(S.recipe[k]=[]);if(!r.includes(i))r.push(i);if(r.length===4)S.stats.recipesDone++;Store.touch();save()},
    // рецепт меняется по дням: какие разделы сегодня в рецепте; раздел, завершив занятие, отмечает свой пункт
    recipeSet(kinds){S.rkinds=S.rkinds||{};S.rkinds[dayKey()]=kinds;save()},
    recipeKinds:()=>(S.rkinds||{})[dayKey()],
    recipeHit(kind){try{window.dispatchEvent(new CustomEvent('lessondone',{detail:kind}))}catch(e){}const k=(S.rkinds||{})[dayKey()];if(!k)return;const i=k.indexOf(kind);if(i>=0)Store.recipeDone(i)},
    recipeToday:()=>S.recipe[dayKey()]||[],
    recipeTopic(){S.rtopic=S.rtopic||{};const k=dayKey();if(!S.rtopic[k]){S.rtopic[k]=Store.weakestTopic();save()}return S.rtopic[k]},
    // экзамены
    addExam(r){S.exams.unshift(Object.assign({date:now()},r));save()},
    updExam(r){if(S.exams[0])Object.assign(S.exams[0],r);save()},
    exams:()=>S.exams,
    // награды
    badges(){const st=Store.streak();return{
      diligent:st>=5,endings:S.stats.endingsOk>=50,firstBrew:S.stats.recipesDone>=1,
      scroll:Object.keys(S.days).length>=3,stone:S.exams.some(e=>e.passed),fire:st>=30}},
    stats:()=>S.stats,
    setting(k,v){if(v===undefined)return S.settings[k];S.settings[k]=v;save()},
    // копия прогресса
    exportJSON:()=>JSON.stringify(S),
    importJSON(txt){const o=JSON.parse(txt);if(!o||o.v!==1)throw new Error('Это не файл прогресса Lingoria');S=o;save()},
    reset(){S=fresh();save()},
    // профиль ученика
    profile:()=>S.profile,
    setProfile(o){S.profile=Object.assign(S.profile||{},o);save()},
    gender:()=>(S.profile&&S.profile.gender)||'f',
    // результат теста на уровень: стартовые значения тем и частей, ошибки в повторение
    applyTest(r){const t=now(),BASE={A0:.08,A1:.15,A2:.3,B1:.5,B2:.7}[r.level]||.3;
      for(const k of B1_TOPICS){const got=r.topics[k];S.topics[k]={p:got==null?BASE:Math.max(.05,Math.min(.95,.55*BASE+.45*got)),last:t,half:3,n:0}}
      for(const k of ['sluchanie','czytanie'])S.parts[k]=r.parts[k]==null?null:{p:Math.max(.05,Math.min(.95,.5*BASE+.5*r.parts[k])),last:t,half:5,n:0};
      S.parts.pisanie=null;S.parts.mowienie=null;
      (r.errors||[]).forEach(e=>Store.addError(e));
      Store.setProfile({level:r.level,tested:t})}
  };
  window.Store=Store;
})();
