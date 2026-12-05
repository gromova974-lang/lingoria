// Тренировка слов: состояние каждого слова и интервальное повторение.
// Слово проходит ступени: 0 — узнать (pl → выбрать перевод), 1 — вспомнить (ru → выбрать pl),
// 2 — написать (ru → напечатать pl), 3+ — на слух (послушать → напечатать). Ступень памяти b задаёт,
// через сколько дней слово вернётся: 0, 1, 3, 7, 14, 30, 60, 120. «Уже знаю» — слово сразу на ступень 14 дней
// и дальше появляется только в письменных заданиях. Ошибка возвращает слово назад.
(function(){
  const DAY=864e5,IV=[0,1,3,7,14,30,60,120],LV=['A1','A2','B1','B2'],NEW_PER_DAY=8;
  const all=()=>Store.setting('vocab')||{};
  const put=o=>Store.setting('vocab',o);
  const clean=s=>String(s).replace(/\s*\([^)]*\)/g,'').trim();

  // слова, из которых берутся новые: «Мои слова», направление, общие темы до уровня ученика +1
  function pool(D){const P=Store.profile()||{},tr=P.track&&P.track!=='none'?P.track:null,lv=P.level==='A0'?'A1':(P.level||'A2'),
      max=Math.min(3,LV.indexOf(lv)+1),share=tr?({A2:.2,B1:.35,B2:.5}[lv]||0):0;
    const mine=Store.words().map(w=>({pl:w.pl,ru:w.ru,lv:'',top:'Мои слова'}));const gen=[],pro=[];
    D.topics.forEach(t=>{if(t.track&&t.track!==tr)return;t.words.forEach(([pl,ru,l])=>{if(LV.indexOf(l)>max)return;(t.track?pro:gen).push({pl,ru,lv:l,top:t.name,tid:t.id})})});
    return{mine,gen,pro,share}}
  function index(D){const P=pool(D),m={};[...P.mine,...P.pro,...P.gen].forEach(w=>{if(!m[w.pl])m[w.pl]=w});
    D.topics.forEach(t=>t.words.forEach(([pl,ru,l])=>{if(!m[pl])m[pl]={pl,ru,lv:l,top:t.name,tid:t.id}}));return m}

  const newToday=()=>{const v=Store.setting('vocabNew')||{};return v.k===Store.dayKey()?v.n:0};
  const addNew=n=>Store.setting('vocabNew',{k:Store.dayKey(),n:newToday()+n});

  // сессия: сначала слова, которые пора повторить, потом новые (не больше 8 в день; extra — сверх нормы)
  function session(D,N,extra){N=N||12;const S=all(),now=Date.now(),idx=index(D),P=pool(D);
    const rev=Object.keys(S).filter(pl=>S[pl].d<=now&&idx[pl]).sort((a,b)=>S[a].d-S[b].d).slice(0,N).map(pl=>idx[pl]);
    let room=Math.min(N-rev.length,extra?N:Math.max(0,NEW_PER_DAY-newToday()));const fresh=[];
    const take=(L,n)=>{for(const w of L){if(fresh.length>=n)break;if(!S[w.pl]&&!fresh.includes(w)&&!rev.includes(w))fresh.push(w)}};
    // порядок уровней: свой, на ступень ниже, на ступень выше, остальные
    const me=LV.indexOf((Store.profile()||{}).level==='A0'?'A1':((Store.profile()||{}).level||'A2')),rk=l=>{const d=LV.indexOf(l)-me;return d===0?0:d===-1?1:d===1?2:3+Math.abs(d)};
    const byLv=L=>UI.shuffle(L.slice()).sort((a,b)=>rk(a.lv)-rk(b.lv));
    take(P.mine,room);take(byLv(P.pro),fresh.length+Math.round((room-fresh.length)*P.share));take(byLv(P.gen),room);take(byLv(P.pro),room);
    return{rev,fresh}}

  function type(pl){const s=all()[pl];if(!s)return'rec';const lis=UI.hasPolishVoice();
    if(s.k||s.s>=3)return lis&&Math.random()<.4?'listen':'write';return['rec','recall','write'][s.s]}

  // оценка ответа; intro — первое знакомство в сессии (ступень растёт, срок не меняется)
  function grade(pl,ok,intro){const S=all(),s=S[pl]||{s:0,b:0,d:0,n:0,ok:0};s.n++;
    if(intro&&!S[pl])addNew(1);
    if(ok){s.ok++;if(intro){s.s=Math.max(s.s,1)}else{if(!s.k)s.s=Math.min(4,s.s+1);s.b=Math.min(IV.length-1,s.b+1)}}
    else{if(s.k){s.k=0;s.s=2}else s.s=Math.max(0,s.s-1);s.b=Math.max(0,s.b-2)}
    s.d=Date.now()+IV[s.b]*DAY;S[pl]=s;put(S);return s}
  function know(pl){const S=all();if(!S[pl])addNew(1);S[pl]={s:4,b:4,d:Date.now()+IV[4]*DAY,k:1,n:0,ok:0};put(S)}

  function stats(D){const S=all(),now=Date.now(),idx=D?index(D):null;let learned=0,known=0,learning=0,due=0;
    for(const pl in S){const s=S[pl];if(s.k)known++;else if(s.s>=3&&s.b>=3)learned++;else learning++;if(s.d<=now&&(!idx||idx[pl]))due++}
    return{learned,known,learning,due,total:learned+known,newLeft:Math.max(0,NEW_PER_DAY-newToday())}}

  // пара «русское → польское» для письма: «dąb / dębowy — дуб / дубовый» → одна из частей
  function pair(w){const p=w.pl.split(' / '),r=w.ru.split(' / ');
    if(p.length>1&&p.length===r.length){const i=Math.floor(Math.random()*p.length);return{ru:r[i],pl:clean(p[i])}}
    return{ru:w.ru,pl:clean(w.pl)}}

  window.Vocab={session,type,grade,know,stats,pair,clean,state:pl=>all()[pl],IV};
})();
