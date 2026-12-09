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
  const now=()=>Date.now(),REV_MAX=10;
  const hardFirst=(a,b)=>(b.fails||1)-(a.fails||1)||a.due-b.due;
  // какие ошибки уже разбирали сегодня
  const revSeen=()=>{const r=S.settings.rev;return r&&r.d===dayKey()&&Array.isArray(r.ids)?r.ids:[]};
  const dayKey=t=>{const d=new Date(t||now());return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

  function fresh(){
    const t=now(), s={v:1,created:t,days:{},xp:0,topics:{},parts:{},errors:[],recipe:{},stats:{endingsOk:0,recipesDone:0},settings:{remind:true},exams:[]};
    // до теста на уровень — нейтральные значения; тест их перезапишет
    for(const k in SEED_TOPICS) s.topics[k]={p:.3,last:t,half:3,n:0};
    for(const k in SEED_PARTS) s.parts[k]=null;
    s.profile=null;
    return s;
  }
  /* Проверка и починка состояния (своё сохранение при запуске и файл при импорте).
     Контейнеры неверного типа → файл отклоняется; отдельные битые записи отбрасываются;
     недостающие поля дополняются (миграция старых копий). Строки не экранируются здесь —
     экранирование при выводе (Esc в ui.js). */
  const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const num=(x,d,lo,hi)=>{x=typeof x==='number'?x:typeof x==='string'&&x.trim()?+x:NaN;if(!isFinite(x))return d;if(lo!=null&&x<lo)x=lo;if(hi!=null&&x>hi)x=hi;return x};
  const str=(x,max)=>(typeof x==='string'?x:x==null?'':String(x)).slice(0,max||200);
  const DK=/^\d{4}-\d{2}-\d{2}$/;
  // тексты ошибок показываются как HTML (в них учебные <b>/<i>); всё остальное с «<» обезвреживаем. Повторный проход ничего не меняет.
  const safeH=x=>x.replace(/<(?!(\/?(b|i|u|small)|br\s*\/?)>)/gi,'&lt;');
  function clean(x,dep){ // JSON-значение без мусора: конечные числа, строки до 50 000 знаков, глубина до 8
    if(x==null||typeof x==='boolean')return x;if(typeof x==='number')return isFinite(x)?x:undefined;if(typeof x==='string')return x.slice(0,50000);
    if(dep>8)return undefined;
    if(Array.isArray(x))return x.map(v=>clean(v,dep+1)).filter(v=>v!==undefined);
    if(typeof x==='object'){const o={};for(const k of Object.keys(x)){if(k==='__proto__'||k==='constructor'||k==='prototype')continue;const v=clean(x[k],dep+1);if(v!==undefined)o[k]=v}return o}}
  // запись ошибки в том виде, в каком её читает повторение: s с пропуском ___, a — непустая строка или массив строк.
  // Текстовые поля (a, hint, wrote, t) выводятся экранированными; s и why — HTML только с <b>/<i>/<u>/<small>/<br>.
  function errRec(e){if(!isO(e)||typeof e.s!=='string'||!e.s.includes('___'))return null;
    const a=Array.isArray(e.a)?e.a.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.slice(0,200)):typeof e.a==='string'&&e.a.trim()?e.a.slice(0,200):null;
    if(!a||Array.isArray(a)&&!a.length)return null;
    const t=str(e.t,20),sv=safeH(str(e.s,2000));
    return{id:str(e.id||(t+'|'+e.s),2000),t,s:sv,hint:str(e.hint,300),a,wrote:str(e.wrote,300),why:safeH(str(e.why,3000)),
      from:num(e.from,now()),due:num(e.due,now()),step:Math.max(0,Math.round(num(e.step,0,0,50))),fails:Math.max(1,Math.round(num(e.fails,1,1,999)))}}
  let dropped=0; // сколько битых записей отброшено при последней проверке — для сообщения при импорте
  /* strict — файл из импорта: должен быть похож на настоящую копию (профиль, темы, части, дни, настройки,
     ошибки, экзамены), иначе файл вроде {"v":1} молча обнулил бы прогресс. */
  function normalize(o,strict){
    if(!isO(o)||o.v!==1)throw new Error('Это не файл прогресса Lingoria');
    if(strict&&!(typeof o.created==='number'&&isO(o.profile)&&isO(o.topics)&&Object.keys(o.topics).length&&isO(o.parts)&&isO(o.days)&&isO(o.settings)&&Array.isArray(o.errors)&&Array.isArray(o.exams)))
      throw new Error('Файл неполный: в нём нет профиля или истории занятий. Загрузка отменена, текущий прогресс не изменён.');
    dropped=0;
    const bad=w=>{throw new Error('Файл прогресса повреждён ('+w+'), загрузка отменена')};
    const obj=(x,w)=>x==null?{}:isO(x)?x:bad(w), arr=(x,w)=>x==null?[]:Array.isArray(x)?x:bad(w);
    const ms=(x,half,w)=>x==null?null:isO(x)?{p:num(x.p,.3,0,1),last:num(x.last,now()),half:num(x.half,half,1,365),n:Math.max(0,Math.round(num(x.n,0)))}:bad(w);
    const f=fresh(),s={v:1,created:num(o.created,now())};
    s.days={};for(const[k,v]of Object.entries(obj(o.days,'days')))if(DK.test(k))s.days[k]=Math.max(1,Math.round(num(v,1)));
    s.saved={};for(const k of Object.keys(obj(o.saved,'saved')))if(DK.test(k))s.saved[k]=1;
    s.xp=Math.max(0,Math.round(num(o.xp,0)));s.amulets=Math.round(num(o.amulets,0,0,2));
    if(typeof o.amAward==='string'&&DK.test(o.amAward))s.amAward=o.amAward;
    s.topics=Object.assign({},f.topics);for(const[k,v]of Object.entries(obj(o.topics,'topics')))if(/^[a-z0-9]{1,8}$/.test(k))s.topics[k]=ms(v,3,'topics')||{p:.3,last:now(),half:3,n:0};
    const P=obj(o.parts,'parts');s.parts={};for(const k of PARTS)if(k!=='gramatyka')s.parts[k]=ms(P[k],5,'parts');
    s.errors=[];for(const e of arr(o.errors,'errors')){const r=errRec(e);if(r)s.errors.push(r);else dropped++}
    s.recipe={};for(const[k,v]of Object.entries(obj(o.recipe,'recipe')))if(DK.test(k)&&Array.isArray(v))s.recipe[k]=[...new Set(v.map(Math.round).filter(i=>i>=0&&i<4))];
    const st=clean(obj(o.stats,'stats'),1);s.stats=Object.assign(st,{endingsOk:Math.max(0,num(st.endingsOk,0)),recipesDone:Math.max(0,num(st.recipesDone,0))});
    s.settings=Object.assign({remind:true},clean(obj(o.settings,'settings'),1));
    // служебная заметка об амулете — только своя, из файла не переносится; в любом случае без разметки
    if(strict||typeof s.settings.amNote!=='string')delete s.settings.amNote;else s.settings.amNote=s.settings.amNote.replace(/</g,'‹').slice(0,300);
    s.exams=arr(o.exams,'exams').filter(isO).map(e=>{const c=Object.assign(clean(e,1),{date:num(e.date,now())}),P={};
      if(isO(e.parts))for(const k of PARTS){const r=e.parts[k];if(Array.isArray(r)&&r.length>=2){const a=num(r[0],NaN),b=num(r[1],NaN);if(isFinite(a)&&b>0)P[k]=[Math.max(0,Math.min(a,b)),b]}}
      c.parts=P;if(c.lvl!=null&&!/^(A1|A2|B1|B2)$/.test(c.lvl))delete c.lvl;return c});
    if(o.profile==null)s.profile=null;else if(!isO(o.profile))bad('profile');else{const p=clean(o.profile,1);
      if(p.name!=null)p.name=str(p.name,40);
      // значения из списков выбора: всё прочее отбрасываем (некоторые выводятся в разметку)
      const pick=(k,ok)=>{if(p[k]!=null&&!ok.includes(p[k]))delete p[k]};
      pick('level',['A0','A1','A2','B1','B2']);pick('gender',['f','m']);pick('goal',['B1','B2','free']);pick('track',['none','media','bud']);
      if(p.tested!=null){p.tested=num(p.tested,NaN);if(!isFinite(p.tested))delete p.tested}
      const wd=Array.isArray(p.wd)?[...new Set(p.wd.map(Math.round).filter(i=>i>=0&&i<7))].sort():[];if(wd.length)p.wd=wd;else delete p.wd;
      if(p.minutes!=null)p.minutes=[15,30,60].includes(+p.minutes)?+p.minutes:60;
      if(p.date!=null&&!(typeof p.date==='string'&&/^\d{4}-\d{2}(-\d{2})?$/.test(p.date)))delete p.date;
      s.profile=p}
    s.words=arr(o.words,'words').filter(w=>isO(w)&&typeof w.pl==='string'&&w.pl.trim()).map(w=>({pl:str(w.pl,120),ru:str(w.ru,200),from:str(w.from,200),added:num(w.added,now())}));
    s.log={};for(const[k,d]of Object.entries(obj(o.log,'log')))if(DK.test(k)&&isO(d))
      s.log[k]={xp:Math.max(0,num(d.xp,0)),min:Math.max(0,num(d.min,0)),acts:(Array.isArray(d.acts)?d.acts:[]).filter(Array.isArray).map(a=>[str(a[0],40),num(a[1],0),num(a[2],0),num(a[3],0)])};
    for(const key of ['rkinds','rpend']){s[key]={};for(const[k,v]of Object.entries(obj(o[key],key)))if(DK.test(k)&&Array.isArray(v))s[key][k]=v.filter(x=>typeof x==='string').map(x=>x.slice(0,20)).slice(0,8)}
    // результаты письменных попыток за сегодня (id попытки → её ✦, доля верных, метка записи в журнале)
    s.atts={};const td=dayKey();for(const[k,a]of Object.entries(isO(o.atts)?o.atts:{}))if(isO(a)&&a.day===td&&PARTS.includes(a.part))
      s.atts[str(k,300)]={part:a.part,day:td,xp:Math.max(0,num(a.xp,0)),r:num(a.r,0,0,1),t:num(a.t,0)};
    s.rtopic={};for(const[k,v]of Object.entries(obj(o.rtopic,'rtopic')))if(DK.test(k)&&typeof v==='string')s.rtopic[k]=v.slice(0,8);
    // новые темы (числительные, местоимения, глаголы движения, порядок слов, косвенная речь) — стартуют с уровня ученика
    for(const k of ['g21','g22','g23','g24','g25'])if(!o.topics||!isO(o.topics[k])){const b={A0:.08,A1:.15,A2:.3,B1:.5,B2:.7}[s.profile&&s.profile.level]||.3;s.topics[k]={p:b*.8,last:now(),half:3,n:0}}
    // прочие поля (на будущее) — сохраняем, только очищенные
    for(const k of Object.keys(o))if(!(k in s)&&k!=='__proto__'&&k!=='att')s[k]=clean(o[k],1);
    return s}

  /* Запись. save() возвращает true/false и никогда не молчит об отказе:
     'quota' — хранилище переполнено/недоступно, 'stale' — данные изменила другая вкладка,
     'broken' — своё сохранение было повреждено (исходник лежит в eliksir.v1.broken).
     Счётчик версий eliksir.v1.rev: вкладка пишет, только если с её чтения никто не писал.
     Проверка счётчика и запись идут одной транзакцией под общей блокировкой вкладок (Web Locks),
     поэтому две вкладки не могут обе пройти проверку и затереть друг друга. Где Web Locks нет
     (Safari < 15.4), запись синхронная, как раньше. Перед уходом со страницы незаписанное пишется сразу. */
  const RK=KEY+'.rev',BK=KEY+'.broken';
  const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  let S,rev=+lsGet(RK)||0,problem=null,ro=false;
  function flag(p){if(problem===p)return;problem=p;try{dispatchEvent(new CustomEvent('storeproblem',{detail:p}))}catch(e){}}
  {const raw=lsGet(KEY);
    if(raw){try{S=normalize(JSON.parse(raw))}catch(e){
      // не затираем повреждённое сохранение: откладываем его копию, иначе работаем без записи
      try{if(lsGet(BK)!==raw)localStorage.setItem(BK,raw)}catch(e2){ro=true}
      S=null;problem='broken'}}
    if(!S)S=fresh()}
  // чистый профиль: те же новые темы
  for(const k of ['g21','g22','g23','g24','g25'])if(!S.topics[k])S.topics[k]={p:.24,last:Date.now(),half:3,n:0};

  // сама запись: проверить счётчик → поднять счётчик → записать данные. Если счётчик записать не удалось, данные не пишем.
  function writeNow(){
    dirty=false;if(ro)return false;
    let cur;try{cur=+localStorage.getItem(RK)||0}catch(e){flag('quota');return false}
    if(cur!==rev){flag('stale');return false}
    try{localStorage.setItem(RK,String(rev+1));rev++}catch(e){flag('quota');return false}
    try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){flag('quota');return false}
    if(problem==='quota')problem=null;return true}
  const LOCKS=typeof navigator!=='undefined'&&navigator.locks&&navigator.locks.request?navigator.locks:null;
  let dirty=false,pending=null;
  function save(){
    if(ro)return false;dirty=true;
    if(!LOCKS)return writeNow();
    if(!pending)pending=LOCKS.request(KEY,()=>{pending=null;return dirty?writeNow():problem!=='quota'&&problem!=='stale'}).catch(()=>writeNow());
    return problem!=='quota'&&problem!=='stale'}
  // дождаться записи: true — данные на диске, false — отказ (плашка уже показана)
  const flush=()=>pending?pending.then(r=>r!==false):Promise.resolve(!dirty&&problem!=='quota'&&problem!=='stale');
  addEventListener('pagehide',()=>{if(dirty)writeNow()});
  try{document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)writeNow()})}catch(e){}
  // другая вкладка записала прогресс: берём её версию (наши записанные данные в ней уже есть).
  // Если у нас есть незаписанное — не подменяем: наша запись получит 'stale' и покажет плашку, а не исчезнет молча.
  function adopt(){if(dirty)return;try{const raw=localStorage.getItem(KEY);if(!raw)return;S=normalize(JSON.parse(raw));rev=+localStorage.getItem(RK)||0;if(problem==='stale')problem=null}catch(e){}}
  addEventListener('storage',e=>{if(e.key===RK&&!ro)adopt()});
  // страница вернулась из кэша «назад/вперёд» со старыми данными — перечитываем её целиком
  addEventListener('pageshow',e=>{if(e.persisted&&(+lsGet(RK)||0)!==rev)location.reload()});
  // календарные дни: шаг через setDate, в полдень — без сбоев на переводе часов
  const cal=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)};
  const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
  // Защитный амулет: +1 за каждые 7 дней подряд (хранится не больше 2).
  // Пропущенный день амулет закрывает сам — день попадает в S.saved, серия не сгорает.
  S.saved=S.saved||{};S.amulets=S.amulets||0;
  const has=k=>!!(S.days[k]||S.saved[k]);
  // Учебные дни недели (0 — пн … 6 — вс) выбирает сам ученик. День отдыха серию не ломает и в неё не засчитывается.
  const WD=()=>{const w=(S.profile||{}).wd;return w&&w.length?w:[0,1,2,3,4,5,6]};
  const off=t=>!WD().includes((new Date(t).getDay()+6)%7);
  (function amuletCheck(){const today=cal(now());if(has(dayKey(today)))return;let d=addD(today,-1),miss=[];
    for(let i=0;i<60&&!has(dayKey(d));i++){if(!off(d))miss.push(dayKey(d));d=addD(d,-1)}
    if(!has(dayKey(d))||!miss.length)return;          // не было занятий раньше или пропусков нет
    if(S.amulets>=miss.length){S.amulets-=miss.length;miss.forEach(k=>S.saved[k]=1);
      S.settings.amNote=miss.length===1?'🛡 Амулет спас вашу серию: пропуск учебного дня не считается.':'🛡 Амулеты спасли серию: '+miss.length+' пропущенных учебных дня не считаются.'}})();
  if(!problem)save();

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
    // порог сдачи каждой части: B1 — 50%, B2 — 60% (Dz.U. 2016 poz. 405, §23)
    passMark:()=>((S.profile||{}).goal==='B2'?60:50),
    elixirInfo(){const m=Store.passMark(),v=PARTS.map(p=>[p,Store.partPct(p)]);return{mark:m,untested:v.filter(x=>x[1]==null).map(x=>x[0]),below:v.filter(x=>x[1]!=null&&x[1]<m).map(x=>x[0])}},
    weakest(){const pp=Store.parts();let best=null;for(const k of PARTS){const v=pp[k];const score=v==null?-1:v;if(best==null||score<best[1])best=[k,score]}return{part:best[0],pct:pp[best[0]]}},
    weakestTopic(){let b=null;for(const k of B1_TOPICS){const v=eff(S.topics[k]);if(b==null||v<b[1])b=[k,v]}return b[0]},
    // результат занятия по теме грамматики
    recordTopic(id,ok,total,xp){if(!total)return;Store.log('g:'+id,ok,total,xp);const o=S.topics[id]||(S.topics[id]={p:.3,last:now(),half:3,n:0});learn(o,ok/total);if(id==='g08'||id==='g13')S.stats.endingsOk+=ok;save()},
    // att — id попытки. Каждая попытка дня хранится отдельно (S.atts). Повторная запись той же попытки (вторая проверка,
    // самооценка) заменяет её строку в журнале и ✦, а освоение поправляет на разницу результатов — не откатывая
    // снимок, так что занятия между ними не стираются. Это не новая тренировка: счётчик n и серия не меняются.
    recordPart(part,ok,total,att){if(!total)return;const day=dayKey(),r=ok/total;S.atts=S.atts||{};
      const A=att!=null?S.atts[String(att)]:null,d=(S.log||{})[day];
      if(A&&A.part===part&&A.day===day&&d){const i=d.acts.findIndex(x=>x[3]===A.t&&x[0]===part);
        if(i>=0){const x=ok*10;d.acts[i]=[part,ok,total,A.t];d.xp=Math.max(0,d.xp-A.xp+x);S.xp=Math.max(0,S.xp-A.xp+x);
          const o=S.parts[part];if(o){o.p=Math.max(0,Math.min(1,o.p+0.35*(r-A.r)));o.last=now()}
          A.xp=x;A.r=r;save();return}}
      const x0=S.xp;Store.log(part,ok,total);
      const o=S.parts[part]||(S.parts[part]={p:.3,last:now(),half:5,n:0});learn(o,r);
      if(att!=null){for(const k in S.atts)if(S.atts[k].day!==day)delete S.atts[k];
        const L=S.log[day];S.atts[String(att)]={part,day,xp:S.xp-x0,r,t:L.acts[L.acts.length-1][3]}}save()},
    touch(){const k=dayKey();S.days[k]=(S.days[k]||0)+1;const st=Store.streak();
      if(st>0&&st%7===0&&S.amAward!==k){S.amAward=k;if(S.amulets<2){S.amulets++;S.settings.amNote='🛡 Новый защитный амулет за '+st+' дней подряд! Он спасёт один пропуск.'}}save()},
    // серия = учебные дни подряд; дни отдыха пропускаются
    // занятие в день отдыха тоже засчитывается (бонус), а пропуск дня отдыха серию не рвёт
    streak(){let n=0,d=cal(now());if(!has(dayKey(d)))d=addD(d,-1);const stop=dayKey(S.created||0);
      for(let i=0;i<4000&&dayKey(d)>=stop;i++){if(has(dayKey(d)))n++;else if(!off(d))break;d=addD(d,-1)}return n},
    studyDays:WD,isOff:t=>off(t==null?now():t),
    // план до экзамена: сколько занятий осталось и хватает ли часов.
    // Ориентир CEFR: один уровень (A2→B1, B1→B2) — около 200 часов занятий.
    plan(){const P=S.profile||{},wd=WD(),min=P.minutes||60,o={wd,min,perWeek:wd.length,weekMin:wd.length*min};
      if(!P.date||P.goal==='free')return o;
      const ed=new Date(+P.date.slice(0,4),+P.date.slice(5,7)-1,+P.date.slice(8,10)||20).getTime();
      const ek=dayKey(ed);let n=0;for(let d=addD(cal(now()),S.days[dayKey()]?1:0),i=0;dayKey(d)<ek&&i<5000;d=addD(d,1),i++)if(!off(d))n++;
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
    addError(e){const r=errRec(Object.assign({},e,{id:null,from:null,due:null,step:0}));if(!r)return;const old=S.errors.find(x=>x.id===r.id);
      if(old){old.wrote=r.wrote;old.due=now();old.step=0;old.fails=(old.fails||1)+1;if(r.why)old.why=r.why}else{r.fails=1;S.errors.push(r)}save()},
    // повторение — не больше 10 разных карточек в день; остальные ждут следующих дней
    due(){const all=S.errors.filter(e=>e.due<=now()).sort(hardFirst),seen=revSeen();
      return all.filter(e=>!seen.includes(e.id)).slice(0,Math.max(0,REV_MAX-seen.length)).concat(all.filter(e=>seen.includes(e.id)))},
    waiting(){return S.errors.filter(e=>e.due<=now()).length-Store.due().length},
    dueCounts(){const t=now();let one=0,three=0;S.errors.forEach(e=>{if(e.due>t){if(e.due<=t+DAY*1.5)one++;else if(e.due<=t+DAY*3.5)three++}});
      const q=Store.waiting()+one;return[Store.due().length,Math.min(REV_MAX,q),Math.min(REV_MAX,Math.max(0,q-REV_MAX)+three)]},
    /* ответ на карточку ошибки: оценку ставит приложение. Верно — через 3 дня, потом через 7, на третий раз подряд
       карточка выучена и убирается. Неверно — завтра. lesson — карточка встретилась внутри урока грамматики:
       дневной лимит повторения не тратит, а «рано» верный ответ ничего не сдвигает. */
    review(id,ok,lesson){const i=S.errors.findIndex(x=>x.id===id);if(i<0)return null;const e=S.errors[i];
      if(lesson&&ok&&e.due>now())return null;
      if(!lesson){const seen=revSeen();if(!seen.includes(id))S.settings.rev={d:dayKey(),ids:seen.concat(id)}}
      let days=1,learned=false;
      if(ok){e.step=(e.step||0)+1;if(e.step>=3){S.errors.splice(i,1);learned=true}else{days=e.step===1?3:7;e.due=now()+days*DAY}}
      else{e.step=0;e.fails=(e.fails||1)+1;e.due=now()+DAY}
      if(lesson)save();else Store.log('rev',ok?1:0,1);return{learned,days}},
    // карточки, не получившиеся хотя бы дважды: их подмешивают в урок той же темы (topic пуст — любая грамматика)
    hard:(topic,n)=>S.errors.filter(e=>(e.fails||1)>=2&&(topic?e.t===topic:/^g\d/.test(e.t))).sort(hardFirst).slice(0,n),
    // журнал дня: что делали, сколько верно, сколько ✦ — для итога дня и календаря
    // Любое законченное занятие проходит через log: пишет журнал дня, начисляет ✦ и отмечает день как учебный.
    // ✦: 10 за верный ответ, 5 за повторение ошибки; мини-игры — без ✦. xp — если страница посчитала сама (ответ с подсказкой = 5).
    log(kind,ok,total,xp){const k=dayKey(),L=S.log||(S.log={}),d=L[k]||(L[k]={xp:0,acts:[],min:0});d.acts.push([kind,ok,total,now()]);
      const x=kind==='gry'?0:xp!=null&&isFinite(xp)?Math.max(0,Math.round(xp)):kind==='rev'?(ok?5:0):ok*10;d.xp+=x;S.xp+=x;Store.touch()},
    dayLog:k=>(S.log||{})[k||dayKey()]||null,
    days:()=>S.days,
    // мой словарь
    words:()=>S.words||[],
    hasWord:pl=>(S.words||[]).some(w=>w.pl===pl),
    addWord(pl,ru,from){S.words=S.words||[];if(S.words.some(w=>w.pl===pl))return false;S.words.unshift({pl,ru,from:from||'',added:now()});save();return true},
    removeWord(pl){S.words=(S.words||[]).filter(w=>w.pl!==pl);save()},
    // рецепт дня
    // счётчик сваренных рецептов растёт один раз — когда отмечен последний из четырёх пунктов
    recipeDone(i){const k=dayKey();const r=S.recipe[k]||(S.recipe[k]=[]);if(r.includes(i))return;r.push(i);if(r.length===(((S.rkinds||{})[k]||[]).length||4))S.stats.recipesDone++;save()},
    // рецепт меняется по дням: какие разделы сегодня в рецепте; раздел, завершив занятие, отмечает свой пункт.
    // Если состава на сегодня ещё нет (открыли занятие по ссылке, перешли через полночь) — отметка ждёт в rpend
    // и применяется, когда рецепт составится.
    recipeSet(kinds){const k=dayKey();S.rkinds=S.rkinds||{};S.rkinds[k]=kinds;const p=(S.rpend||{})[k];
      if(p){delete S.rpend[k];p.forEach(x=>{const i=kinds.indexOf(x);if(i>=0)Store.recipeDone(i)})}save()},
    recipeKinds:()=>(S.rkinds||{})[dayKey()],
    recipeHit(kind){const day=dayKey(),k=(S.rkinds||{})[day];
      if(!k){S.rpend=S.rpend||{};const p=S.rpend[day]||(S.rpend[day]=[]);if(!p.includes(kind))p.push(kind);save()}
      else{const i=k.indexOf(kind);if(i>=0)Store.recipeDone(i)}
      try{window.dispatchEvent(new CustomEvent('lessondone',{detail:kind}))}catch(e){}},
    recipeToday:()=>S.recipe[dayKey()]||[],
    recipeUnset(i){const r=S.recipe[dayKey()];if(r&&r.includes(i)){S.recipe[dayKey()]=r.filter(x=>x!==i);save()}},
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
    setting(k,v){if(v===undefined)return S.settings[k];S.settings[k]=v;return save()},
    // копия прогресса
    exportJSON:()=>JSON.stringify(S),
    // импорт: сначала разбор и проверка, потом запись; рабочие данные меняются только после удачной записи
    importJSON(txt){let o;try{o=JSON.parse(txt)}catch(e){throw new Error('Это не файл прогресса Lingoria')}
      const c=normalize(o,true),js=JSON.stringify(c),skip=dropped;
      try{localStorage.setItem(KEY,js)}catch(e){throw new Error('Не удалось записать: память браузера переполнена или недоступна. Текущий прогресс не изменён.')}
      try{rev=(+localStorage.getItem(RK)||0)+1;localStorage.setItem(RK,String(rev))}catch(e){}
      S=c;ro=false;dirty=false;problem=null;try{localStorage.removeItem(BK)}catch(e){}
      return{dropped:skip}},
    reset(){S=fresh();ro=false;return save()},
    // состояние записи: null | 'quota' | 'stale' | 'broken'
    problem:()=>problem,
    flush,
    brokenRaw:()=>lsGet(BK),
    forgetBroken(){try{localStorage.removeItem(BK)}catch(e){}ro=false;if(problem==='broken')problem=null},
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
