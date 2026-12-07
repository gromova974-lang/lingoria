// Разбор письменного текста без сервера: то, что можно найти правилами, плюс самопроверка
// по четырём критериям письменной части PKPJ и сравнение с образцом по шагам структуры.
(function(){
  const CONN=['bo','ponieważ','dlatego','więc','ale','jednak','natomiast','chociaż','choć','mimo że','żeby','aby','jeśli','jeżeli','gdyby','kiedy','gdy','zanim','potem','następnie','najpierw','na początku','na koniec','oprócz tego','poza tym','przede wszystkim','z jednej strony','z drugiej strony','moim zdaniem','uważam, że','wydaje mi się','na przykład','podsumowując','w końcu','który','która','które','którzy'];
  const STOP=new Set('jest są był była było byli były będzie mam masz ma mamy macie mają się nie tak też już jeszcze bardzo który która które którzy oraz albo czy jak jaki jaka jakie żeby tego temu tym tej ten tamten moje mój moja twój twoja twoje jego jej ich nas was nam wam mnie ciebie sobie było będę może można tylko także więc dlatego ponieważ ale jednak kiedy gdzie potem bardzo wszystko wszyscy tutaj teraz dziś dzisiaj pozdrawiam'.split(' '));
  // типичные кальки и ошибки русскоговорящих
  const TRAPS=[
    [/(?<!\p{L})w Białorusi(?!\p{L})/iu,'<s>w Białorusi</s> → <b>na Białorusi</b>'],
    [/(?<!\p{L})na Polsce(?!\p{L})/iu,'<s>na Polsce</s> → <b>w Polsce</b>'],
    [/(?<!\p{L})mi jest \d+ lat/iu,'«мне … лет» по-польски: <b>mam … lat</b>'],
    [/(?<!\p{L})po telefonie(?!\p{L})/iu,'«по телефону»: <b>przez telefon</b>'],
    [/(?<!\p{L})jestem (z tobą |z panem |z panią )?zgod/iu,'«я согласна / согласен»: <b>zgadzam się</b>'],
    [/(?<!\p{L})czekam (cię|ciebie|go|ją|was|pana|panią)(?!\p{L})/iu,'czekać <b>na</b> kogoś: <b>czekam na ciebie</b>'],
    [/(?<!\p{L})dziękuję (tobie|tebie)(?!\p{L})/iu,'<s>dziękuję tobie</s> → <b>dziękuję ci</b>'],
    [/(?<!\p{L})(słucham|słuchać) (muzykę|radio|piosenki)(?!\p{L})/iu,'słuchać + родительный: <b>słucham muzyki / radia</b>'],
    [/(?<!\p{L})pomagać (mnie|go|ją|ich)(?!\p{L})/iu,'pomagać + дательный: <b>pomagam mu / jej</b>'],
    [/(?<!\p{L})(ja|ty) (idę|jadę|mam|jestem|chcę|myślę)(?!\p{L})/iu,'«ja» и «ty» перед глаголом обычно не пишут: окончание уже показывает лицо'],
    [/(?<!\p{L})w (tym|ten) roku(?!\p{L})/iu,null],
    [/(?<!\p{L})(w|na) przyszłym tygodniu(?!\p{L})/iu,null],
    [/(?<!\p{L})na tym tygodniu(?!\p{L})/iu,'«на этой неделе»: <b>w tym tygodniu</b>'],
    [/(?<!\p{L})w końcu (tygodnia|miesiąca|roku)/iu,'«в конце недели»: <b>pod koniec / na koniec tygodnia</b>'],
    [/(?<!\p{L})(dużo|wiele) (czas|pieniądze|ludzie|pracę)(?!\p{L})/iu,'после dużo / wiele — родительный: <b>dużo czasu, pieniędzy, ludzi, pracy</b>'],
  ];
  const SUB=/(\p{L}+)\s+(że|który|która|które|którzy|którego|której|którym|bo|ponieważ|żeby|aby|gdy|jeśli|jeżeli|chociaż|gdyby)(?!\p{L})/giu,
    NOCOMMA=new Set('mimo chyba tak dlatego zwłaszcza podczas zanim niż i a oraz lub albo czy tylko właśnie albowiem'.split(' '));

  function analyze(t){const out=[],low=t.toLowerCase(),W=(low.match(/\p{L}+/gu)||[]);
    // связки
    const used=CONN.filter(c=>new RegExp('(?<!\\p{L})'+c+'(?!\\p{L})','iu').test(t));
    out.push(used.length>=4?['ok','Связки: '+used.slice(0,8).map(x=>'<b>'+x+'</b>').join(', ')+'. Текст читается связно.']
      :['mid','Мало связок (найдено '+used.length+'). Добавьте: <b>bo, dlatego, jednak, poza tym, moim zdaniem, który</b>.']);
    // повторы
    const f={};W.filter(w=>w.length>3&&!STOP.has(w)).forEach(w=>{const k=w.slice(0,Math.max(4,w.length-2));f[k]=(f[k]||[]).concat(w)});
    const rep=Object.values(f).filter(a=>a.length>=3).map(a=>a[0]);
    out.push(rep.length?['mid','Повторяются слова: '+rep.slice(0,4).map(x=>'<b>'+x+'</b>').join(', ')+'. Замените часть синонимами или местоимениями.']:['ok','Слова не повторяются слишком часто.']);
    // длинные предложения / разнообразие
    const uniq=new Set(W).size/Math.max(1,W.length);
    if(W.length>40&&uniq<.5)out.push(['mid','Словарь однообразный: разных слов только '+Math.round(uniq*100)+'%. Попробуйте прилагательные и точные глаголы.']);
    // польские буквы
    if(W.length>20&&!/[ąćęłńóśźż]/i.test(t))out.push(['no','Нет ни одной польской буквы (ą, ę, ł, ś…). На экзамене это ошибки орфографии.']);
    // заглавная после точки
    const cap=(t.match(/[.!?]\s+[a-ząćęłńóśźż]/g)||[]).length;if(cap)out.push(['no','После точки — с заглавной буквы (найдено мест: '+cap+').']);
    // запятые
    const sub=[...t.matchAll(SUB)].filter(m=>!NOCOMMA.has(m[1].toLowerCase())).map(m=>m[2].toLowerCase());if(sub.length)out.push(['mid','Проверьте запятые: перед <b>'+[...new Set(sub)].slice(0,4).join(', ')+'</b> в польском обычно ставится запятая.']);
    // кальки
    TRAPS.forEach(([re,msg])=>{if(msg&&re.test(t))out.push(['no',msg])});
    return out}

  const CRIT=[['Выполнение задания','Все пункты задания раскрыты, есть обращение, вступление и концовка по жанру'],
    ['Связность','Мысли идут по порядку, абзацы, между предложениями есть связки'],
    ['Правильность','Перечитала окончания: род в прошедшем времени, падежи после предлогов, запятые перед że, który, bo'],
    ['Словарь','Разные слова и конструкции, есть сложные предложения (który, jeśli, gdyby)']];
  // шаги структуры жанра ↔ абзацы образца и ваши абзацы
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function steps(parts,sample,mine){const P=s=>s.split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean);const a=P(sample),b=P(mine),n=parts.length;
    const fit=(arr)=>{const r=[];for(let i=0;i<n;i++)r.push(i<n-1?(arr[i]||''):arr.slice(n-1).join(' '));return r};
    const A=fit(a),B=fit(b);
    return parts.map((p,i)=>`<div class="stp"><div class="sn">Шаг ${i+1}. ${p}</div><div class="cmp2"><div><small>Образец</small>${esc(A[i])||'—'}</div><div class="${B[i]?'':'none'}"><small>У вас</small>${esc(B[i])||'нет такого абзаца'}</div></div></div>`).join('')}
  window.Pisz={analyze,CRIT,steps};
})();
