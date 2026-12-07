/* Звуки интерфейса и тихая фоновая музыка — всё синтезируется (Web Audio), без файлов.
   Звуки по умолчанию включены, музыка — выключена (Настройки → Звук). На iPhone в беззвучном режиме молчит.
   Музыка не играет там, где нужно слушать или говорить (аудирование, диктант, экзамен, говорение, произношение),
   и затихает, пока звучит запись задания. */
(function(){
  const S=k=>{try{return Store.setting(k)}catch(e){return undefined}};
  const sfxOn=()=>S('sfx')!==false, musicOn=()=>S('music')===true;
  const QUIET=/(sluchanie|diktant|probnyj|mowienie|wymowa)\.html/.test(location.pathname);
  let ctx=null,master=null,lastGesture=0;
  function ac(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=1;master.connect(ctx.destination)}
    if(ctx.state==='suspended')ctx.resume();return ctx}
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
  addEventListener('pointerdown',e=>{lastGesture=Date.now();if(e.target.closest('button,a,[role="button"],.opt,.li,summary'))sfx('tap');startMusic()},{capture:true,passive:true});
  addEventListener('keydown',()=>{lastGesture=Date.now()},{capture:true});
  // верно / неверно: по появлению «Верно!»/«Неверно» или классам ok/no сразу после нажатия (до 1,5 с)
  let lastFb=0;
  function fb(kind){const t=Date.now();if(t-lastGesture>1500||t-lastFb<350)return;lastFb=t;sfx(kind)}
  const isOk=el=>el.matches&&el.matches('.good,.opt.ok,.ch .ok,.tf .ok,input.ok,.sheet.good'),
        isNo=el=>el.matches&&el.matches('.bad,.opt.no,.ch .no,.tf .no,input.bad,input.no,.sheet.bad');
  function scan(n){if(n.nodeType!==1)return null;if(isOk(n))return'ok';if(isNo(n))return'no';
    if(n.querySelector('.good'))return'ok';if(n.querySelector('.bad'))return'no';return null}
  // ✦ подпрыгивают, когда меняется счёт
  const bump=el=>{try{el.animate([{scale:1},{scale:1.3},{scale:1}],{duration:320,easing:'ease-out'})}catch(e){}};
  // в одной пачке изменений может быть и «верный вариант подсвечен», и «ваш ответ неверен» — тогда звучит «неверно»
  function watch(){new MutationObserver(ms=>{let k=null;for(const m of ms){
      if(m.type==='attributes'){const x=isNo(m.target)?'no':isOk(m.target)?'ok':null;if(x&&k!=='no')k=x}
      else if(m.type==='childList'){const p=m.target.closest&&m.target.closest('.pts');if(p){bump(p);continue}
        for(const n of m.addedNodes){const x=scan(n);if(x&&k!=='no')k=x}}
      else if(m.type==='characterData'){const p=m.target.parentElement&&m.target.parentElement.closest('.pts');if(p)bump(p)}}
    if(k)fb(k)})
    .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']})}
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
    const bell=()=>{if(!mus)return;const t=c.currentTime,f=PENT[Math.floor(Math.random()*PENT.length)];
      [1,2.76].forEach((m,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(i?.006:.022,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+(i?1.2:3.5));o.connect(g);g.connect(out);g.connect(echo);o.start(t);o.stop(t+3.6)});
      timer=setTimeout(bell,2200+Math.random()*3800)};
    timer=setTimeout(bell,1200);
    mus={out,stop(){clearTimeout(timer);const t=c.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+.8);
      setTimeout(()=>{pad.forEach(([o,l])=>{try{o.stop();l.stop()}catch(e){}});out.disconnect()},900);mus=null}}}
  function stopMusic(){if(mus)mus.stop()}
  // пока звучит запись задания — музыка затихает
  setInterval(()=>{if(!mus||!ctx)return;const busy=window.UI&&UI.playing&&UI.playing(),t=ctx.currentTime;
    mus.out.gain.setTargetAtTime(busy?0:.5,t,.4)},500);
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});
  window.Zvuk={sfx,startMusic,stopMusic,setMusic(on){Store.setting('music',!!on);on?startMusic():stopMusic()},setSfx(on){Store.setting('sfx',!!on);if(on)sfx('ok')}};
})();
