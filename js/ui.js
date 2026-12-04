/* Общие помощники: всплывашка, загрузка данных, звук. */
(function(){
  const TOPICS={g01:'Именительный падеж',g02:'Родительный падеж',g03:'Дательный падеж',g04:'Винительный падеж',g05:'Творительный падеж',g06:'Предложный падеж',g07:'Звательный падеж',
    g08:'Прошедшее время',g09:'Настоящее время',g10:'Будущее время',g11:'Вид глагола',g12:'Повелительное наклонение',g13:'Условное наклонение',
    g14:'Предлоги',g15:'Управление глаголов',g16:'Союзы',g17:'Степени сравнения',g18:'Вопросительные слова',dykt:'Диктант'};
  const PARTS={sluchanie:'Аудирование',czytanie:'Чтение',gramatyka:'Грамматика',pisanie:'Письмо',mowienie:'Говорение'};
  const cache={};
  function toast(txt,ms){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';(document.querySelector('.phone')||document.body).appendChild(t)}
    t.innerHTML=txt;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),ms||2200)}
  async function data(name){if(!cache[name])cache[name]=fetch('data/'+name+'.json').then(r=>r.json());return cache[name]}
  function plural(n,a,b,c){const m=n%10,h=n%100;return (m===1&&h!==11)?a:(m>=2&&m<=4&&(h<12||h>14))?b:c}
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!?]$/,'');

  /* Звук: сначала ваш mp3 (audio/<file>.mp3 или по репликам <file>-1.mp3, -2…),
     если файла нет — голос устройства. lines: [['K','текст'],['M','текст']] */
  let current=null;
  function tryAudio(src,rate){return new Promise((ok,no)=>{const a=new Audio(src);a.playbackRate=rate||1;current=a;
    a.onended=()=>ok(true);a.onerror=()=>no();a.play().catch(no)})}
  function voices(){try{return speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith('pl'))}catch(e){return[]}}
  function speak(text,who,rate){return new Promise(ok=>{
    try{const u=new SpeechSynthesisUtterance(text);u.lang='pl-PL';u.rate=(rate||1)*.95;const vs=voices();
      if(vs.length){u.voice=vs[who==='M'&&vs.length>1?1:0]}u.pitch=who==='M'&&vs.length<2?.75:1;
      u.onend=()=>ok();u.onerror=()=>ok();speechSynthesis.speak(u);
      setTimeout(ok,Math.max(3000,text.length*110/(rate||1)))}catch(e){setTimeout(ok,2000)}})}
  async function play(file,lines,rate){
    stop();
    try{await tryAudio('audio/'+file+'.mp3',rate);return'mp3'}catch(e){}
    if(lines.length>1){try{for(let i=1;i<=lines.length;i++)await tryAudio('audio/'+file+'-'+i+'.mp3',rate);return'mp3'}catch(e){}}
    try{speechSynthesis.cancel()}catch(e){}
    for(const [who,text] of lines){await speak(text,who,rate);await new Promise(r=>setTimeout(r,250))}
    return voices().length?'tts':'none'}
  function stop(){try{current&&current.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
  const hasPolishVoice=()=>voices().length>0;
  try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}

  // ссылки «в работе»
  document.addEventListener('click',e=>{const a=e.target.closest('a[href="#"],[data-soon]');if(a){e.preventDefault();toast('Этот экран ещё в работе')}});

  window.UI={TOPICS,PARTS,toast,data,plural,shuffle,norm,play,stop,hasPolishVoice};
})();
if('serviceWorker' in navigator&&location.protocol!=='file:'){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
