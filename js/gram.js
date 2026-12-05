// Данные котла (грамматика). Проценты пока примерные, по диагностике.
// тема: [картинка, название, польский термин, вопрос/подпись, %, что хромает]
const GRAM=[
 {id:'padezhi',name:'Падежи',ico:'img/g01.webp',items:[
  ['img/g01.webp','Именительный','Mianownik','кто? что?',90,'Почти собран. Повторяйте раз в неделю.'],
  ['img/g02.webp','Родительный','Dopełniacz','кого? чего?',60,'Хромает «nie ma + кого/чего».'],
  ['img/g03.webp','Дательный','Celownik','кому? чему?',50,'Путаница «кому?» и «что?» в вопросах.'],
  ['img/g04.webp','Винительный','Biernik','кого? что?',70,'Хорошо. Ошибки после «poznać».'],
  ['img/g05.webp','Творительный','Narzędnik','кем? чем?',45,'«Tęsknić za + кем/чем», «z + кем».'],
  ['img/g06.webp','Предложный','Miejscownik','о ком? где?',55,'«Po + предложный»: po słońcu.'],
  ['img/g07.webp','Звательный','Wołacz','обращение',30,'Обращения: Pani Anno, Panie Tomku.'],
  ['img/g04.webp','Числительные','Liczebniki','dwóch, pięciu, dwoje',0,'pięciu studentów, z dwoma, dwie / dwa / dwoje.'],
  ['img/g03.webp','Местоимения','Zaimki osobowe','go, jemu, niego',0,'go / jego / niego, mu / jemu / niemu.']]},
 {id:'vremya',name:'Время',ico:'img/g09.webp',items:[
  ['img/g08.webp','Прошедшее время','Czas przeszły','было',40,'Окончания: widziałam (я, ж.), zorganizowałyśmy (мы, ж.).'],
  ['img/g09.webp','Настоящее время','Czas teraźniejszy','есть',75,'Орфография: musimy, sądzą, znajdujemy.'],
  ['img/g10.webp','Будущее время','Czas przyszły','будет',55,'Будущее от совершенного вида: zrobię, kupię.']]},
 {id:'glagol',name:'Глагол',ico:'img/g11.webp',items:[
  ['img/g11.webp','Вид глагола','Aspekt','процесс или результат',20,'Главная слабость: oblicza / obliczy, zamawiać / zamówić.'],
  ['img/g12.webp','Повелительное','Tryb rozkazujący','приказ, просьба',30,'Zamówmy, zajmijcie: от совершенного вида.'],
  ['img/g13.webp','Условное','Tryb przypuszczający','«бы»',35,'wolałabym, wzięłyby: лицо и род.'],
  ['img/g12.webp','Глаголы движения','Czasowniki ruchu','iść / chodzić, przyjść',0,'iść или chodzić, jechać или jeździć, приставки.']]},
 {id:'svyazki',name:'Связки',ico:'img/g18.webp',items:[
  ['img/g14.webp','Предлоги','Przyimki','od, ze, po, za…',60,'od sąsiada, ze sklepu: «ze» перед группой согласных.'],
  ['img/g15.webp','Управление глаголов','Rząd czasownika','какой падеж после глагола',25,'tęsknić za + творительный, bać się + родительный.'],
  ['img/g16.webp','Союзы','Spójniki','и, но, чтобы…',80,'Хорошо. Добавьте żeby, chociaż.'],
  ['img/g17.webp','Степени сравнения','Stopniowanie','лучше, самый',70,'lepszy, najlepszy, bardziej.'],
  ['img/g18.webp','Вопросительные слова','Zaimki pytające','кому? с кем?',45,'Komu, po kogo, z kim: падеж в вопросе.'],
  ['img/g16.webp','Порядок слов','Szyk wyrazów','się, mi, go, by',0,'Куда ставить się, mi, go: не в конец и не в начало.'],
  ['img/g14.webp','Косвенная речь','Mowa zależna','powiedział, że…',0,'że, czy, żeby: время не сдвигается.']]},
];
// B2: страдательный залог и причастия появляются в группе «Глагол», когда цель — B2
{const PR=window.Store&&Store.profile()||{};if(PR.goal==='B2'){GRAM[2].items.push(['img/g13.webp','Страдательный залог · B2','Strona bierna','został zbudowany',0,'Zostać / być + причастие, безличное «mówi się».'],['img/g11.webp','Причастия · B2','Imiesłowy','wracając, napisawszy',0,'-ąc, -wszy, -ący, -any: книжный стиль B2.'])}}
{const IDS=[['g01','g02','g03','g04','g05','g06','g07','g21','g22'],['g08','g09','g10'],['g11','g12','g13','g23','g19','g20'],['g14','g15','g16','g17','g18','g24','g25']];
 GRAM.forEach((g,gi)=>g.items.forEach((it,ii)=>{it.id=IDS[gi][ii];if(window.Store)it[4]=Store.topicPct(it.id)||0}))}
const avg=g=>Math.round(g.items.reduce((s,i)=>s+i[4],0)/g.items.length);
const ringSVG=p=>{const C=2*Math.PI*46;return `<svg viewBox="0 0 100 100"><circle class="tr" cx="50" cy="50" r="46"/><circle class="pr" cx="50" cy="50" r="46" stroke-dasharray="${C*p/100} ${C}"/></svg>`};
