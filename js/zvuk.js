/* Звуки интерфейса и тихая фоновая музыка — всё синтезируется (Web Audio), без файлов.
   Звуки по умолчанию включены, музыка — выключена (Настройки → Звук). На iPhone в беззвучном режиме молчит.
   Музыка не играет там, где нужно слушать или говорить (аудирование, диктант, экзамен, говорение, произношение),
   и затихает, пока звучит запись задания. */
(function(){
  const S=k=>{try{return Store.setting(k)}catch(e){return undefined}};
  const sfxOn=()=>S('sfx')!==false, musicOn=()=>S('music')===true;
  const QUIET=/(sluchanie|diktant|probnyj|mowienie|wymowa)\.html/.test(location.pathname);
  let ctx=null,master=null,lastGesture=0,lastTap=null;
  // скрытую страницу не будим: ни звуки, ни музыка не создают источников, пока экран не виден
  let held=false;
  function ac(){if(document.hidden||held)return null;if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=1;master.connect(ctx.destination)}
    if(ctx.state==='suspended')ctx.resume();return ctx}
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  // одна нота: тон, длительность, громкость, тип волны, сдвиг по времени
  function tone(f,dur,vol,type,at,to){const c=ac();if(!c)return;const t=c.currentTime+(at||0),o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
  const FX={
    tap:()=>tone(1320,.06,.035,'triangle'),
    ok:()=>{tone(1318.5,.35,.07);tone(1975.5,.5,.05,'sine',.08)},                 // E6 → B6
    no:()=>{tone(220,.22,.07,'sine',0,150);tone(330,.18,.025,'triangle',0,220)},
    done:()=>[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,.7,.055,'sine',i*.09))   // C-E-G-C
  };
  function sfx(n){if(!sfxOn()||!FX[n])return;try{FX[n]()}catch(e){}}
  // нажатия: щелчок
  addEventListener('pointerdown',e=>{lastGesture=Date.now();lastTap=e.target.closest('button,a,[role="button"],.opt,.li,summary');if(lastTap)sfx('tap');startMusic()},{capture:true,passive:true});
  addEventListener('keydown',()=>{lastGesture=Date.now()},{capture:true});
  /* Верно / неверно. Главный источник — явное событие страницы: UI.answer(true|false) → событие «answer».
     Запасной путь (страницы без явного события), только в течение 1,5 с после нажатия:
     1) появилась надпись-вердикт .good/.bad («Верно!», «Неверно») — по ней;
     2) иначе поле ввода получило ok/bad;
     3) иначе класс ok/no у той самой кнопки, которую нажали.
     Подсветка других вариантов (верный подсвечен, остальные погашены) на звук не влияет. */
  let lastFb=0,explicit=0;
  function fb(kind){const t=Date.now();if(t-lastFb<350)return;lastFb=t;sfx(kind)}
  addEventListener('answer',e=>{explicit=Date.now();fb(e.detail&&e.detail.ok?'ok':'no')});
  const VERD='.good,.bad',isIn=el=>el.matches('input,textarea,.inp');
  const bump=el=>{if(still())return;try{el.animate([{scale:1},{scale:1.3},{scale:1}],{duration:320,easing:'ease-out'})}catch(e){}};
  function watch(){new MutationObserver(ms=>{let v=null,inp=null,tap=null;
    for(const m of ms){const el=m.target;
      if(m.type==='characterData'){const p=el.parentElement&&el.parentElement.closest('.pts');if(p)bump(p);continue}
      if(m.type==='childList'){const p=el.closest&&el.closest('.pts');if(p){bump(p);continue}
        for(const n of m.addedNodes){if(n.nodeType!==1)continue;const g=n.matches(VERD)?n:n.querySelector(VERD);if(g)v=v==='no'?'no':g.matches('.bad')?'no':'ok'}continue}
      if(m.type==='attributes'&&el.nodeType===1){const c=el.classList;
        if(el.matches(VERD)&&!(m.oldValue||'').match(/(good|bad)/))v=v==='no'?'no':c.contains('bad')?'no':'ok';
        else if(isIn(el)&&(c.contains('ok')||c.contains('bad')||c.contains('no')))inp=inp==='no'?'no':c.contains('ok')?'ok':'no';
        else if(lastTap&&el===lastTap&&(c.contains('ok')||c.contains('no'))&&!(m.oldValue||'').match(/(ok|no)/))tap=c.contains('ok')?'ok':'no'}}
    const k=v||inp||tap;if(!k)return;const t=Date.now();
    if(t-lastGesture>1500||t-explicit<1500)return;fb(k)})
    .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class'],attributeOldValue:true})}
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',watch):watch();
  addEventListener('lessondone',()=>setTimeout(()=>sfx('done'),250));

  /* Фоновая музыка: мягкий гул (две тихие ноты с медленным «дыханием») + редкие колокольчики
     пентатоники с эхом. Стартует с первого касания на экране (браузер не даёт звучать раньше), плавно. */
  let mus=null;
  function startMusic(){if(mus||!musicOn()||QUIET)return;const c=ac();if(!c)return;
    const out=c.createGain();out.gain.value=0;out.connect(master);out.gain.linearRampToValueAtTime(.5,c.currentTime+3);
    const echo=c.createDelay(1.5),fbk=c.createGain(),wet=c.createGain();echo.delayTime.value=.55;fbk.gain.value=.38;wet.gain.value=.5;
    echo.connect(fbk);fbk.connect(echo);echo.connect(wet);wet.connect(out);
    const pad=[130.81,196,261.63].map((f,i)=>{const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();
      o.type='sine';o.frequency.value=f;o.detune.value=(i-1)*4;g.gain.value=.018;
      l.frequency.value=.05+i*.03;lg.gain.value=.01;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(out);o.start();l.start();return[o,l]});
    const PENT=[523.25,587.33,659.25,783.99,880,1046.5,1174.66];let timer=null;
    const bell=()=>{timer=null;if(!mus||document.hidden||c.state!=='running'){return}const t=c.currentTime,f=PENT[Math.floor(Math.random()*PENT.length)];
      [1,2.76].forEach((m,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(i?.006:.022,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+(i?1.2:3.5));o.connect(g);g.connect(out);g.connect(echo);o.start(t);o.stop(t+3.6)});
      timer=setTimeout(bell,2200+Math.random()*3800)};
    timer=setTimeout(bell,1200);
    mus={out,pause(){clearTimeout(timer);timer=null},resume(){if(!timer)timer=setTimeout(bell,1500)},stop(){clearTimeout(timer);const t=c.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+.8);
      setTimeout(()=>{pad.forEach(([o,l])=>{try{o.stop();l.stop()}catch(e){}});out.disconnect()},900);mus=null}}}
  function stopMusic(){if(mus)mus.stop()}
  // пока звучит запись задания — музыка затихает
  setInterval(()=>{if(!mus||!ctx)return;const busy=window.UI&&UI.playing&&UI.playing(),t=ctx.currentTime;
    mus.out.gain.setTargetAtTime(busy?0:.5,t,.4)},500);
  // страница скрыта: останавливаем планировщик колокольчиков и аудиочасы; вернулась — продолжаем с чистой очереди
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){if(mus)mus.pause();ctx.suspend()}else{ctx.resume().then(()=>{if(mus)mus.resume()},()=>{})}});
  // на время распознавания речи музыка и звуки молчат: на iPhone общий аудиоканал мешает микрофону
  function hold(on){held=!!on;if(!ctx)return;if(on){if(mus)mus.pause();ctx.suspend()}else if(!document.hidden){ctx.resume().then(()=>{if(mus&&!held)mus.resume()},()=>{})}}
  window.Zvuk={sfx,hold,startMusic,stopMusic,setMusic(on){Store.setting('music',!!on);on?startMusic():stopMusic()},setSfx(on){Store.setting('sfx',!!on);if(on)sfx('ok')}};
})();
