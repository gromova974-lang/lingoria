/* Польский интерфейс. Включается в Настройках («Язык приложения»).
   Работает как словарь: русские фразы на экране заменяются польскими, в том числе
   те, что появляются на ходу (всплывашки, результаты, пояснения в заданиях). */
(function(){
  if(!window.Store||Store.setting('lang')!=='pl')return;
  document.documentElement.lang='pl';
  const D={

  'Короткие объявления':'Krótkie komunikaty','Диалоги':'Dialogi','Интервью':'Wywiad','Правда или неправда':'Prawda czy fałsz','Кто что сказал':'Kto co powiedział',
  'Один голос.':'Jeden głos.','Два голоса: женский и мужской.':'Dwa głosy: kobiecy i męski.','Два голоса: журналистка (женский) и гость (мужской).':'Dwa głosy: dziennikarka i gość.','Один женский голос.':'Jeden kobiecy głos.','Четыре коротких мнения о работе из дома.':'Cztery krótkie opinie o pracy z domu.',
  'Письмо подруге: проверка окончаний и пунктов задания':'List do koleżanki: sprawdzenie końcówek i punktów zadania',
  'Больше всего внимания нужно части':'Najwięcej uwagi potrzebuje część','вы её ещё не начинали.':'jeszcze jej nie zaczęto.',
  // новые экраны: чтение, аудирование, говорение, письмо, словарь, календарь, итог дня
  'Чтение':'Czytanie','Аудирование':'Słuchanie','Говорение':'Mówienie','Письмо':'Pisanie','Словарь':'Słownik','Календарь':'Kalendarz','Итог дня':'Podsumowanie dnia',
  'Тексты и вопросы в формате экзамена: выбор ответа и «prawda / fałsz»':'Teksty i pytania w formacie egzaminu: wybór odpowiedzi i „prawda / fałsz”',
  'Пять частей, как на экзамене. В тренировке запись можно слушать сколько угодно и медленнее':'Pięć części jak na egzaminie. Na treningu nagrania można słuchać bez limitu i wolniej',
  'Задания устной части экзамена: описание иллюстрации, монолог, ситуация и мнение (B2)':'Zadania z części ustnej egzaminu: opis ilustracji, monolog, sytuacja i opinia (B2)',
  'Жанры из письменной части экзамена: структура, готовые фразы, образец и проверка':'Formy z części pisemnej egzaminu: struktura, gotowe zwroty, wzór i sprawdzenie',
  'Все':'Wszystkie','Проверить':'Sprawdź','Дальше':'Dalej','Завершить':'Zakończ','Верно!':'Dobrze!','Неверно.':'Źle.','Правильно:':'Poprawnie:',
  'Текст прочитан':'Tekst przeczytany','Добавьте новые слова в свой словарь:':'Dodaj nowe słowa do swojego słownika:','Следующий текст':'Następny tekst','К списку':'Do listy',
  'прочитан':'przeczytany','Часть пройдена':'Część ukończona','Следующая часть':'Następna część','Текст записи':'Transkrypcja',
  'Опишите иллюстрацию':'Opisz ilustrację','Монолог на тему':'Monolog na temat','Ситуация: разговор':'Sytuacja: rozmowa','Мнение с аргументами':'Opinia z argumentami',
  'Полезные фразы':'Przydatne zwroty','Сохранить':'Zapisz','Телефон услышал:':'Telefon usłyszał:',
  'Минута на подготовку — потом нажмите микрофон и говорите 1–2 минуты':'Minuta na przygotowanie — potem naciśnij mikrofon i mów 1–2 minuty',
  'Идёт запись. Нажмите ещё раз, когда закончите':'Trwa nagrywanie. Naciśnij jeszcze raz, gdy skończysz',
  'Послушайте себя и честно отметьте, что получилось':'Posłuchaj siebie i uczciwie zaznacz, co się udało',
  'Ответила на все пункты плана':'Odpowiedziałam na wszystkie punkty planu','Говорила связно, с союзами (bo, więc, ale, dlatego)':'Mówiłam spójnie, ze spójnikami (bo, więc, ale, dlatego)',
  'Использовала разные слова, не повторялась':'Używałam różnych słów, nie powtarzałam się','Говорила без долгих пауз 1–2 минуты':'Mówiłam bez długich przerw 1–2 minuty',
  'Структура':'Struktura','Фразы':'Zwroty','— нажмите, чтобы вставить':'— naciśnij, aby wstawić','Образец текста':'Wzór tekstu','Ваш текст':'Twój tekst',
  'Задание с разбором':'Zadanie z omówieniem','Личное письмо':'List prywatny','Приглашение':'Zaproszenie','Объявление':'Ogłoszenie','Поздравление':'Gratulacje','Официальное письмо':'List formalny','Жалоба, рекламация':'Reklamacja','Эссе-рассуждение':'Rozprawka',
  'Все элементы жанра на месте.':'Wszystkie elementy formy są na miejscu.','Не хватает элементов жанра.':'Brakuje elementów formy.','черновик':'szkic',
  'Мои слова':'Moje słowa','Учить карточками':'Ucz się z fiszkami','Показать перевод':'Pokaż tłumaczenie','Ещё раз':'Jeszcze raz','Знаю':'Znam','Ничего не нашлось':'Nic nie znaleziono',
  'Найти слово по-польски или по-русски':'Szukaj słowa po polsku lub po rosyjsku',
  'Дом и жильё':'Dom i mieszkanie','Работа':'Praca','Здоровье':'Zdrowie','Покупки и услуги':'Zakupy i usługi','Путешествия и транспорт':'Podróże i transport','Учреждения и документы':'Urzędy i dokumenty','Свободное время':'Czas wolny','Погода и природа':'Pogoda i przyroda','Человек и чувства':'Człowiek i uczucia','Мнение и аргументы (B2)':'Opinia i argumenty (B2)',
  'дней подряд':'dni z rzędu','в этом месяце':'w tym miesiącu','до экзамена':'do egzaminu','занятие':'nauka','сегодня':'dziś','экзамен':'egzamin',
  'В этот день занятий не было.':'Tego dnia nie było nauki.','Этот день ещё впереди.':'Ten dzień jest jeszcze przed tobą.','Собрано':'Zebrano',
  'заданий':'zadań','верных ответов':'poprawnych odpowiedzi','Что сделано':'Co zrobiono','На главную':'Na start','Завтра.':'Jutro.','Пока пусто':'Na razie pusto',
  'Страдательный залог':'Strona bierna','Причастия и деепричастия':'Imiesłowy',
  // меню и общие
  'Главная':'Start','Прогресс':'Postępy','Сегодня':'Dziś','Тренировки':'Trening','Экзамен':'Egzamin','Награды':'Nagrody','Настройки':'Ustawienia','Назад':'Wstecz','Закрыть':'Zamknij',
  'Мастерская':'Pracownia','Эликсир':'Eliksir','Эликсир B2':'Eliksir B2','Рецепт дня':'Przepis dnia','Начать':'Zacznij','Продолжить':'Kontynuuj','Готово!':'Gotowe!','Готово':'Gotowe',
  'Мой прогресс →':'Moje postępy →','Начните серию':'Zacznij serię','мин':'min','Сегодня вы уже варили эликсир':'Dziś eliksir już warzony','Без занятий эликсир выдыхается':'Bez nauki eliksir wietrzeje',
  'Рецепт на сегодня сварен! ✦':'Dzisiejszy przepis gotowy! ✦','Диктант по аудио':'Dyktando ze słuchu','Повторение ошибок':'Powtórka błędów','Короткий текст':'Krótki tekst','Грамматика':'Gramatyka',
  'день':'dzień','дня':'dni','дней':'dni','подряд':'z rzędu','Этот экран ещё в работе':'Ten ekran jest jeszcze w przygotowaniu','Сохранено':'Zapisano',
  'Дальше':'Dalej','Проверить':'Sprawdź','Подсказка':'Podpowiedź','Пример':'Przykład','Верно!':'Dobrze!','Почти получилось':'Prawie się udało','ловушка':'pułapka','ваш ответ':'twoja odpowiedź','верно':'poprawnie',
  'Задание вернётся в «Повторение ошибок»':'Zadanie wróci do „Powtórki błędów”','Зелье сварено!':'Eliksir uwarzony!','На главную':'Na start','Вы получили':'Zdobywasz','Ошибки попали в «Повторение ошибок».':'Błędy trafiły do „Powtórki błędów”.','Без единой ошибки!':'Bez ani jednego błędu!',
  'Польских букв нет на клавиатуре телефона — они здесь':'Polskich liter nie ma na klawiaturze telefonu — są tutaj','Подсказка — это правило, а не ответ. С ней верный ответ даёт 5 ✦ вместо 10':'Podpowiedź to reguła, nie odpowiedź. Z nią poprawna odpowiedź daje 5 ✦ zamiast 10',
  'Выберите вариант':'Wybierz odpowiedź','Впишите ответ':'Wpisz odpowiedź','из':'z','Задание':'Zadanie',
  // части
  'Чтение':'Czytanie','Аудирование':'Słuchanie','Письмо':'Pisanie','Говорение':'Mówienie','слушание':'słuchanie','чтение':'czytanie','грамматика':'gramatyka','письмо':'pisanie','речь':'mówienie',
  'Слабое звено':'Najsłabsze ogniwo','Заняться':'Do dzieła','не начато':'nie zaczęto','задания скоро появятся':'zadania pojawią się wkrótce',
  // котёл и темы
  'Падежи':'Przypadki','Время':'Czasy','Глагол':'Czasownik','Связки':'Łączniki','освоено':'opanowano',
  'Именительный падеж':'Mianownik','Родительный падеж':'Dopełniacz','Дательный падеж':'Celownik','Винительный падеж':'Biernik','Творительный падеж':'Narzędnik','Предложный падеж':'Miejscownik','Звательный падеж':'Wołacz',
  'Прошедшее время':'Czas przeszły','Настоящее время':'Czas teraźniejszy','Будущее время':'Czas przyszły','Вид глагола':'Aspekt','Повелительное наклонение':'Tryb rozkazujący','Условное наклонение':'Tryb przypuszczający',
  'Предлоги':'Przyimki','Управление глаголов':'Rekcja czasowników','Союзы':'Spójniki','Степени сравнения':'Stopniowanie','Вопросительные слова':'Zaimki pytające','Диктант':'Dyktando',
  'именительный падеж':'mianownik','родительный падеж':'dopełniacz','дательный падеж':'celownik','винительный падеж':'biernik','творительный падеж':'narzędnik','предложный падеж':'miejscownik','звательный падеж':'wołacz',
  'прошедшее время':'czas przeszły','настоящее время':'czas teraźniejszy','будущее время':'czas przyszły','вид глагола':'aspekt','повелительное наклонение':'tryb rozkazujący','условное наклонение':'tryb przypuszczający',
  'предлоги':'przyimki','управление глаголов':'rekcja czasowników','союзы':'spójniki','степени сравнения':'stopniowanie','вопросительные слова':'zaimki pytające',
  'Именительный':'Mianownik','Родительный':'Dopełniacz','Дательный':'Celownik','Винительный':'Biernik','Творительный':'Narzędnik','Предложный':'Miejscownik','Звательный':'Wołacz',
  'Повелительное':'Tryb rozkazujący','Условное':'Tryb przypuszczający',
  'кто? что?':'kto? co?','кого? чего?':'kogo? czego?','кому? чему?':'komu? czemu?','кого? что?':'kogo? co?','кем? чем?':'kim? czym?','о ком? где?':'o kim? gdzie?','обращение':'zwracanie się',
  'было':'było','есть':'jest','будет':'będzie','процесс или результат':'proces czy rezultat','приказ, просьба':'polecenie, prośba','«бы»':'„by”','od, ze, po, za…':'od, ze, po, za…','какой падеж после глагола':'jaki przypadek po czasowniku','и, но, чтобы…':'i, ale, żeby…','лучше, самый':'lepszy, najlepszy','кому? с кем?':'komu? z kim?',
  // повторение
  'Повторение':'Powtórka','сегодня':'dziś','завтра':'jutro','через 3 дня':'za 3 dni','ошибка от':'błąd z','Тогда вы написали':'Wtedy napisano','Не помню':'Nie pamiętam','Как далось?':'Jak poszło?',
  'Забыла':'Zapomniałam','Трудно':'Trudno','Легко':'Łatwo','через 10 мин':'za 10 min','через 4 дня':'za 4 dni','Свайпните карту в сторону, чтобы отложить её':'Przesuń kartę w bok, żeby ją odłożyć','Карта отложена в конец колоды':'Karta odłożona na koniec talii',
  'Повторение готово':'Powtórka gotowa','Карточек «легко»':'Kart „łatwo”','Ещё раз сегодня':'Jeszcze raz dziś','Сегодня всё повторено.':'Dziś wszystko powtórzone.','Остальные вернутся по расписанию.':'Reszta wróci według planu.',
  'Сегодня повторять нечего ✦':'Dziś nie ma nic do powtórki ✦','Новые ошибки из заданий и диктанта появятся здесь.':'Nowe błędy z zadań i dyktanda pojawią się tutaj.','Верно: ':'Dobrze: ','Ошибка':'Błąd','орфография':'ortografia',
  // диктант
  'Аудиодиктант':'Dyktando','Диктант · слушайте и печатайте':'Dyktando · słuchaj i pisz','ещё раз':'jeszcze raz','Ваш текст':'Twój tekst','фраза':'zdanie','Следующая фраза':'Następne zdanie','Завершить':'Zakończ','диктант готов':'dyktando gotowe',
  'Ошибок':'Błędów','Носовое':'Nosowe','звучит как «он/ом», но пишется одной буквой: sądzą, mamą, zimą.':'brzmi jak „on/om”, ale piszemy je jedną literą: sądzą, mamą, zimą.',
  'на конце часто почти не слышно: idę, chcę, się.':'na końcu często prawie go nie słychać: idę, chcę, się.','Между гласными слышится лёгкое':'Między samogłoskami słychać lekkie',
  'звучит как английское «w»: zgubiłam, słońcem.':'brzmi jak angielskie „w”: zgubiłam, słońcem.','звучит как «u», но пишется ó: mówić, który.':'brzmi jak „u”, ale piszemy ó: mówić, który.',
  'Мягкие звуки пишутся с чёрточкой':'Miękkie głoski piszemy z kreską','а «ж» —':'a „ż” —','или rz.':'albo rz.','Сравните написание по буквам и послушайте фразу ещё раз.':'Porównaj zapis litera po literze i posłuchaj zdania jeszcze raz.',
  'Без единой ошибки.':'Bez ani jednego błędu.','фраз без ошибок.':'zdań bez błędów.','Слова с ошибками попадут в «Повторение ошибок».':'Słowa z błędami trafią do „Powtórki błędów”.',
  'На этом устройстве нет польского голоса. Включите его в настройках речи или добавьте mp3.':'Na tym urządzeniu nie ma polskiego głosu. Włącz go w ustawieniach mowy albo dodaj mp3.',
  // письмо
  'Проверить текст':'Sprawdź tekst','Пригодится':'Przyda się','поблагодарить за подарок':'podziękować za prezent','описать день рождения':'opisać urodziny','пригласить на выходные':'zaprosić na weekend',
  'в норме':'w normie','ещё':'jeszcze','лишних':'za dużo','Разбор текста':'Analiza tekstu','Исправить':'Popraw','Текст сохранён в прогрессе ✦':'Tekst zapisany w postępach ✦',
  'Окончания прошедшего времени — без ошибок.':'Końcówki czasu przeszłego — bez błędów.','Не хватает пункта':'Brakuje punktu','За каждый пункт — баллы.':'Za każdy punkt są punkty.','Все 3 пункта задания есть.':'Wszystkie 3 punkty zadania są.',
  'Слов':'Słów','Допишите ещё':'Dopisz jeszcze','уберите':'usuń','Нет прощания в конце':'Brak pożegnania na końcu','Род: вы с':'Rodzaj: ty i','только женщины.':'tylko kobiety.',
  'сестрой':'siostra','мамой':'mama','подругой':'koleżanka','дочерью':'córka','слов':'słów',
  // экзамен
  'до экзамена':'do egzaminu','потом B2':'potem B2','ноябрь':'listopad','Готовность':'Gotowość','нужно ≥ 50% в каждой':'potrzeba ≥ 50% w każdej','нет данных':'brak danych',
  'как настоящий: 5 частей · 2 ч 45 мин':'jak prawdziwy: 5 części · 2 h 45 min','Пробный экзамен':'Egzamin próbny','Тренировать одну часть':'Trenuj jedną część','тест на уровень':'test poziomujący','пробный экзамен ›':'egzamin próbny ›','Ориентир':'Cel',
  'осталось':'zostało','Аудирование · задание':'Słuchanie · zadanie','запись':'nagranie','Короткие объявления':'Krótkie ogłoszenia','Диалоги':'Dialogi','Интервью':'Wywiad',
  'прослушивание':'odsłuchanie','прослушивания закончились':'odsłuchania się skończyły','Ответ можно поменять до конца части':'Odpowiedź można zmienić do końca części','Завершить часть':'Zakończ część',
  'Аудирование готово':'Słuchanie gotowe','Отвечено':'Udzielono odpowiedzi:','Ответы сохранены.':'Odpowiedzi zapisane.','Как на настоящем экзамене, баллы — в самом конце.':'Jak na prawdziwym egzaminie — punkty na samym końcu.',
  'Итог':'Wynik','К чтению':'Do czytania','Выйти из экзамена?':'Wyjść z egzaminu?','Эта попытка не сохранится. Время экзамена тоже начнётся заново.':'Ta próba się nie zapisze. Czas egzaminu też zacznie się od nowa.','Остаться':'Zostań','Выйти':'Wyjdź',
  'Чтение в пробном экзамене появится в следующей версии':'Czytanie w egzaminie próbnym pojawi się w następnej wersji',
  'Пройдена часть экзамена':'Zdana część egzaminu','Почти сдали':'Prawie zdane','Сдали!':'Zdane!','не проходили':'nie robiono','ниже порога':'poniżej progu','остальные части появятся в следующих версиях':'pozostałe części pojawią się w kolejnych wersjach','все части выше 50%':'wszystkie części powyżej 50%',
  'Что дальше':'Co dalej','Разобрать ошибки':'Przejrzyj błędy','порог':'próg','не хватило':'zabrakło','балла':'punktów','баллов':'punktów','Эта часть будет чаще появляться в рецепте дня.':'Ta część będzie częściej w przepisie dnia.',
  'Держите темп: повторяйте ошибки и занимайтесь каждый день, чтобы эликсир не выдыхался.':'Trzymaj tempo: powtarzaj błędy i ucz się codziennie, żeby eliksir nie wietrzał.',
  'Пробный экзамен ·':'Egzamin próbny ·','не хватило одной части: письмо ниже 50%':'zabrakło jednej części: pisanie poniżej 50%','Письму не хватило':'Pisaniu zabrakło',
  '. На 2 недели в рецепт дня добавлено':'. Na 2 tygodnie do przepisu dnia dodano','20 минут письма':'20 minut pisania',', грамматика — 20 минут вместо 30.':', gramatyka — 20 minut zamiast 30.',
  'С запасом.':'Z zapasem.','Ваша сильная часть.':'Twoja mocna część.','Запас 4 балла — держим.':'Zapas 4 punktów — trzymamy.','Не хватило 4 баллов.':'Zabrakło 4 punktów.','ниже порога:':'poniżej progu:',
  'рецепт дня':'przepis dnia','рецепте дня':'przepisie dnia','4 баллов':'4 punktów','Не хватило':'Zabrakło','не хватило':'zabrakło',
  // награды
  'Прилежный ученик':'Pilny uczeń','5 дней подряд':'5 dni z rzędu','Укротитель окончаний':'Pogromca końcówek','50 верных окончаний':'50 poprawnych końcówek','Первая варка':'Pierwsze warzenie','1-й рецепт дня':'1. przepis dnia',
  'Тайный свиток':'Tajny zwój','случайный бонус':'losowy bonus','Философский камень':'Kamień filozoficzny','сдать B1':'zdać B1','Вечный огонь':'Wieczny ogień','30 дней подряд':'30 dni z rzędu',
  'Защитный амулет · 1':'Amulet ochronny · 1','спасает 1 пропуск':'ratuje 1 opuszczony dzień','Штрафы':'Kary','Пропуск дня':'Opuszczony dzień','эликсир теряет силу, серия сгорает.':'eliksir traci moc, seria przepada.',
  'дня без занятий':'dni bez nauki','Искра грустит, награды за серию сбрасываются.':'Iskra się smuci, nagrody za serię przepadają.',
  'Занимайтесь 30 дней подряд. Сейчас:':'Ucz się 30 dni z rzędu. Teraz:','Занимайтесь 5 дней подряд. Сейчас:':'Ucz się 5 dni z rzędu. Teraz:','Нужно 50 верных окончаний. Сейчас:':'Potrzeba 50 poprawnych końcówek. Teraz:',
  'Прилежный ученик: занимались 5 дней подряд.':'Pilny uczeń: nauka 5 dni z rzędu.','Укротитель окончаний: 50 верных окончаний.':'Pogromca końcówek: 50 poprawnych końcówek.','Первая варка: прошли первый рецепт дня.':'Pierwsze warzenie: pierwszy przepis dnia ukończony.',
  'Появляется неожиданно. Что внутри — сюрприз.':'Pojawia się niespodziewanie. Co w środku — niespodzianka.','Главная награда: сдайте экзамен B1.':'Główna nagroda: zdaj egzamin B1.',
  // настройки
  'Профиль':'Profil','Имя':'Imię','Как о вас говорить':'Jak się do ciebie zwracać','Женщина':'Kobieta','Мужчина':'Mężczyzna','Цель':'Cel','Цель: экзамен или без него':'Cel: egzamin albo bez','Экзамен B1':'Egzamin B1','Экзамен B2':'Egzamin B2','Без экзамена':'Bez egzaminu',
  'Месяц экзамена':'Miesiąc egzaminu','Дата экзамена':'Data egzaminu','Число':'Dzień','Месяц':'Miesiąc','Год':'Rok','Выберите месяц и год, число — если уже знаете. Дату можно будет поменять в настройках.':'Wybierz miesiąc i rok, dzień — jeśli już wiesz. Datę można zmienić w ustawieniach.','Пока не знаю — поставить через полгода':'Jeszcze nie wiem — ustaw za pół roku','Пока не знаю':'Jeszcze nie wiem','Время в день':'Czas dziennie','Язык приложения':'Język aplikacji','Меняет язык меню, кнопок и пояснений. Задания всегда на польском.':'Zmienia język menu, przycisków i wyjaśnień. Zadania są zawsze po polsku.',
  'Напоминание':'Przypomnienie','Напоминать':'Przypominaj','Во сколько':'O której','Напоминать в 19:00':'Przypominaj o 19:00','если сегодня ещё не занимались':'jeśli dziś jeszcze nie było nauki','Напомню в 19:00':'Przypomnę o 19:00','Напоминание выключено':'Przypomnienie wyłączone',
  'Сохранить копию прогресса':'Zapisz kopię postępów','Загрузить копию':'Wczytaj kopię','Пройти тест на уровень заново':'Zrób test poziomujący od nowa','Прогресс хранится только на этом телефоне. Копия поможет перенести его на новый.':'Postępy są zapisane tylko na tym telefonie. Kopia pomoże przenieść je na nowy.',
  'Копия сохранена в загрузки':'Kopia zapisana w pobranych','Прогресс загружен':'Postępy wczytane','Пройти тест заново?':'Zrobić test od nowa?','Отмена':'Anuluj','Начать заново':'Zacznij od nowa',
  'Прогресс, серия и ошибки начнутся с нуля. Если хотите их сохранить, сначала нажмите «Сохранить копию прогресса».':'Postępy, seria i błędy zaczną się od zera. Jeśli chcesz je zachować, najpierw naciśnij „Zapisz kopię postępów”.',
  // знакомство и тест
  'Польский до экзамена B1 и B2.':'Polski do egzaminu B1 i B2.','Сначала познакомимся и узнаем ваш уровень — это займёт около 10 минут.':'Najpierw się poznamy i sprawdzimy twój poziom — zajmie to około 10 minut.',
  'Как вас зовут?':'Jak masz na imię?','Чтобы приложение обращалось к вам по имени. Можно пропустить.':'Żeby aplikacja zwracała się do ciebie po imieniu. Można pominąć.',
  'Как о вас говорить?':'Jak się do ciebie zwracać?','В польском прошедшее время зависит от рода: «zrobiłam» — так говорит женщина, «zrobiłem» — мужчина. Задания будут под вас.':'W polskim czas przeszły zależy od rodzaju: „zrobiłam” mówi kobieta, „zrobiłem” — mężczyzna. Zadania będą dopasowane do ciebie.',
  'Я — женщина':'Jestem kobietą','Я — мужчина':'Jestem mężczyzną','Ваша цель':'Twój cel','От неё зависит, к какому эликсиру мы идём.':'Od niego zależy, do jakiego eliksiru zmierzamy.',
  'Сдать экзамен B1':'Zdać egzamin B1','Сдать экзамен B2':'Zdać egzamin B2','Просто подтянуть польский':'Po prostu podciągnąć polski','гражданство, ПМЖ, работа':'obywatelstwo, pobyt stały, praca','учёба, работа с более высокими требованиями':'studia, praca z wyższymi wymaganiami','без экзамена':'bez egzaminu',
  'Когда экзамен?':'Kiedy egzamin?','Примерно. Дату можно будет поменять.':'Mniej więcej. Datę można będzie zmienić.','поставим ориентир: через полгода':'ustawimy cel: za pół roku',
  'Сколько времени в день?':'Ile czasu dziennie?','Рецепт дня будет рассчитан на это время.':'Przepis dnia będzie dopasowany do tego czasu.','15 минут':'15 minut','30 минут':'30 minut','60 минут':'60 minut','лёгкий темп':'spokojne tempo','хороший темп':'dobre tempo','интенсив, быстрее всего':'intensywnie, najszybciej',
  'Тест на уровень':'Test poziomujący','Грамматика, чтение и аудирование — около 25 вопросов от простых к сложным.':'Gramatyka, czytanie i słuchanie — około 25 pytań od łatwych do trudnych.',
  'Если не знаете ответ, нажмите «Не знаю»: так результат будет честнее, чем при угадывании.':'Jeśli nie znasz odpowiedzi, naciśnij „Nie wiem”: wynik będzie uczciwszy niż przy zgadywaniu.',
  'Начать тест':'Zacznij test','Не знаю':'Nie wiem','Нажмите и послушайте':'Naciśnij i posłuchaj','К занятиям':'Do nauki','ваш уровень сейчас':'twój poziom teraz','Ваш уровень сейчас':'Twój poziom teraz',
  'Начнём с основ: простые фразы и формы.':'Zaczniemy od podstaw: proste zwroty i formy.','Знаете основы. Дальше — прошедшее время и падежи.':'Znasz podstawy. Dalej — czas przeszły i przypadki.',
  'Уверенная база. Главная задача — формы глаголов и падежи на уровне B1.':'Solidna baza. Główne zadanie — formy czasowników i przypadki na poziomie B1.','Уровень экзамена B1 близко. Шлифуем слабые темы и тренируем формат.':'Poziom egzaminu B1 jest blisko. Szlifujemy słabe tematy i ćwiczymy format.',
  'Сильный уровень. Готовимся к B2: сложные конструкции и письмо.':'Mocny poziom. Przygotowujemy się do B2: trudne konstrukcje i pisanie.','Начнём с тем':'Zaczniemy od tematów','Ошибки из теста уже в «Повторении».':'Błędy z testu są już w „Powtórce”.',
  // месяцы
  'январь':'styczeń','февраль':'luty','март':'marzec','апрель':'kwiecień','май':'maj','июнь':'czerwiec','июль':'lipiec','август':'sierpień','сентябрь':'wrzesień','октябрь':'październik','декабрь':'grudzień',
  'января':'stycznia','февраля':'lutego','марта':'marca','апреля':'kwietnia','мая':'maja','июня':'czerwca','июля':'lipca','августа':'sierpnia','сентября':'września','октября':'października','ноября':'listopada','декабря':'grudnia',
  // пояснения в заданиях
  'Говорите вы (женщина)':'Mówi kobieta','Говорите вы (мужчина)':'Mówi mężczyzna','Обращение к девушке':'Zwracamy się do dziewczyny','Обращение к мужчине':'Zwracamy się do mężczyzny','Вы и сестра — только женщины':'Ty i siostra — same kobiety','Только женщины':'Same kobiety','В группе есть мужчина':'W grupie jest mężczyzna','Две женщины':'Dwie kobiety','Говорит мужчина':'Mówi mężczyzna','Вежливо к мужчине':'Grzecznie do mężczyzny','Только девушки':'Same dziewczyny',
  'Я + женщина: окончание -łam.':'Ja + kobieta: końcówka -łam.','Я + мужчина: окончание -łem.':'Ja + mężczyzna: końcówka -łem.','Ты + женщина: -łaś.':'Ty + kobieta: -łaś.','Он: просто -ł.':'On: samo -ł.','Мы без мужчин: -łyśmy.':'My bez mężczyzn: -łyśmy.','Они (не мужчины): -ły.':'One (nie mężczyźni): -ły.','Они с мужчинами: -li.':'Oni z mężczyznami: -li.',
  'Я + женщина: -łam.':'Ja + kobieta: -łam.','Вы (только женщины): -łyście.':'Wy (same kobiety): -łyście.','Она: -ła.':'Ona: -ła.','Мы с мужчиной: -liśmy.':'My z mężczyzną: -liśmy.','Dzieci — не мужско-личная форма.':'Dzieci — forma niemęskoosobowa.','Вы с мужчиной: -liście. Основа меняется: jadł → jedli.':'Wy z mężczyzną: -liście. Temat się zmienia: jadł → jedli.',
  'Я + мужчина: -łem.':'Ja + mężczyzna: -łem.','Животные — не мужско-личная форма.':'Zwierzęta — forma niemęskoosobowa.','Женщина + «бы»: -łabym.':'Kobieta + „by”: -łabym.','Мужчина + «бы»: -łbym.':'Mężczyzna + „by”: -łbym.','-łabym для женщины.':'-łabym dla kobiety.','-łbym для мужчины.':'-łbym dla mężczyzny.',
  'Они (женщины) + бы: -łyby. wziąć → wzięł-.':'One + „by”: -łyby. wziąć → wzięł-.','Мы с мужчиной + бы: -libyśmy.':'My z mężczyzną + „by”: -libyśmy.','pan → форма 3-го лица: -łby.':'pan → forma 3. osoby: -łby.','Ты + женщина + бы: -łabyś.':'Ty + kobieta + „by”: -łabyś.','Он + бы: -łby.':'On + „by”: -łby.','Вы (женщины) + бы: -łybyście.':'Wy (kobiety) + „by”: -łybyście.',
  '«Давайте» = 1-е лицо мн. числа: -my.':'„Zróbmy” = 1. osoba l. mnogiej: -my.','zamówić, давайте (my)':'zamówić, zachęta (my)','Запрет — несовершенный вид.':'Zakaz — aspekt niedokonany.','-aj для глаголов на -ać.':'-aj dla czasowników na -ać.','Запрет: nie + несовершенный вид.':'Zakaz: nie + aspekt niedokonany.',
  'У кого купить → od + родительный.':'Od kogo kupić → od + dopełniacz.','предлог':'przyimek','«z» перед сочетанием согласных → ze.':'„z” przed zbitką spółgłosek → ze.','tęsknić за + творительный.':'tęsknić za + narzędnik.','Говорить о чём → o + предложный.':'Mówić o czymś → o + miejscownik.','Время по часам → o.':'Godzina → o.','В стране → w + предложный.':'W kraju → w + miejscownik.','Откуда → z + родительный.':'Skąd → z + dopełniacz.','с мной → ze mną.':'ze mną.','Куда (в здание, к делу) → do.':'Dokąd (do budynku, do sprawy) → do.',
  'Они → -ą на конце.':'Oni → -ą na końcu.','Носовое ą внутри и на конце.':'Nosowe ą w środku i na końcu.','-ować → -uję, -ujemy.':'-ować → -uję, -ujemy.','Я → -ę.':'Ja → -ę.','Они → -ą.':'Oni → -ą.','-eć → -em.':'-eć → -em.',
  '«Jutro» — будущее. Можно настоящей формой.':'„Jutro” — przyszłość. Można formą teraźniejszą.','Несовершенный вид в будущем: będę + …':'Aspekt niedokonany w przyszłości: będę + …','zdawać, ja (женщина)':'zdawać, ja (kobieta)','zdawać, ja (мужчина)':'zdawać, ja (mężczyzna)','Совершенный вид: просто личная форма.':'Aspekt dokonany: zwykła forma osobowa.','Совершенный вид → будущее.':'Aspekt dokonany → przyszłość.','wakacje — мн. число.':'wakacje — liczba mnoga.',
  'Неправильная форма.':'Forma nieregularna.','naj- + сравнительная.':'naj- + stopień wyższy.','dobry, самый':'dobry, najwyższy stopień','-sza для женского рода.':'-sza dla rodzaju żeńskiego.','Наречие: -iej.':'Przysłówek: -iej.','Правильный ответ':'Poprawna odpowiedź',
  // слова для составных пояснений
  'женщина':'kobieta','мужчина':'mężczyzna','Мужчина':'Mężczyzna','Женщина':'Kobieta','не мужско-личная форма':'forma niemęskoosobowa','мужско-личная форма':'forma męskoosobowa','без окончания':'bez końcówki','окончание':'końcówka','Окончание':'Końcówka',
  'совершенный вид':'aspekt dokonany','несовершенный вид':'aspekt niedokonany','совершенный':'dokonany','несовершенный':'niedokonany','Совершенный вид':'Aspekt dokonany','Несовершенный вид':'Aspekt niedokonany','вид':'aspekt',
  'родительный':'dopełniacz','дательный':'celownik','винительный':'biernik','творительный':'narzędnik','предложный':'miejscownik','звательный':'wołacz','именительный':'mianownik',
  'регулярно':'regularnie','привычка':'nawyk','процесс':'proces','результат':'rezultat','Результат, один раз':'Rezultat, jeden raz','повторяется':'powtarza się','разовое действие':'jednorazowa czynność','разовая просьба':'jednorazowa prośba',
  'Мужчина сказал бы':'Mężczyzna powiedziałby','Женщина сказала бы':'Kobieta powiedziałaby','Парню сказали бы':'Do chłopaka powiedzielibyśmy','Женщине':'Do kobiety','Без -m получается «она бы».':'Bez -m wychodzi „ona by”.',
  'только если в группе есть хотя бы один мужчина':'tylko gdy w grupie jest choć jeden mężczyzna','мужчин нет, значит':'nie ma mężczyzn, więc','Вы с сестрой':'Ty i siostra','Вы с подругой':'Ty i koleżanka','есть мужчина':'jest mężczyzna','меняется на':'zmienia się na',
  'С мужчиной было бы':'Z mężczyzną byłoby','Женщины':'Kobiety','девушка':'dziewczyna','как «one»':'jak „one”','поэтому':'dlatego','Просьба одному человеку':'Prośba do jednej osoby','После «nie» почти всегда':'Po „nie” prawie zawsze','Одна конкретная просьба':'Jedna konkretna prośba',
  'Разовое действие в будущем с результатом':'Jednorazowa czynność w przyszłości z rezultatem','Сначала закончу, потом отправлю':'Najpierw skończę, potem wyślę','и без результата':'i bez rezultatu','Цель — успешно сдать (результат)':'Cel — zdać z sukcesem (rezultat)','просто «сдавать», без гарантии':'po prostu „zdawać”, bez gwarancji',
  'значит «в гостях у соседа»':'znaczy „w odwiedzinach u sąsiada”','перед группой согласных «z» превращается в «ze»':'przed zbitką spółgłosek „z” zmienia się w „ze”','Не «po»!':'Nie „po”!','но':'ale','исключения':'wyjątki','Мероприятия и занятия':'Wydarzenia i zajęcia','устойчивое сочетание':'stałe połączenie',
  'После «nie ma / nie mam»':'Po „nie ma / nie mam”','Отрицание':'Przeczenie','Кому?':'Komu?','Кого? Мужчина в винительном = как родительный':'Kogo? Mężczyzna w bierniku = jak w dopełniaczu','Что?':'Co?','Чем? (транспорт)':'Czym? (transport)','Где?':'Gdzie?','Обращение':'Zwracanie się',
  'Ответ':'Odpowiedź','вопрос':'pytanie','за кем-то':'po kogoś','а не «-om»':'a nie „-om”','оба «он» пишутся как ą':'oba „on” piszemy jako ą','суффикс -ować меняется на -uj-':'przyrostek -ować zmienia się na -uj-','на конце носовое ę':'na końcu nosowe ę',
  'О ближайшем будущем часто говорят настоящим':'O najbliższej przyszłości często mówimy czasem teraźniejszym','или':'albo','Не прошедшее!':'Nie przeszły!','в настоящей форме = будущее':'w formie teraźniejszej = przyszłość','позвонишь':'zadzwonisz','множественное число':'liczba mnoga',
  'Цель («чтобы»)':'Cel („żeby”)','Причина':'Przyczyna','«Хотя»':'„Chociaż”','Следствие («поэтому»)':'Skutek („więc”)','женский род':'rodzaj żeński','на конце пишется носовое':'na końcu piszemy nosowe',
  'Давайте закажем':'Zamówmy','Kasia — девушка':'Kasia — dziewczyna','«Ja» и говорит женщина':'„Ja” i mówi kobieta','«Ja» и говорит мужчина':'„Ja” i mówi mężczyzna','Ola — женщина':'Ola — kobieta','Tomek — мужчина':'Tomek — mężczyzna','Oni — есть мужчина':'Oni — jest mężczyzna','One —':'One —',
  'глагол в 3-м лице':'czasownik w 3. osobie','С «pan»':'Z „pan”','Мужчина:':'Mężczyzna:','ja (женщина)':'ja (kobieta)','ja (мужчина)':'ja (mężczyzna)','Я — женщина':'Jestem kobietą','вы с сестрой':'ty i siostra','я, женщина':'ja, kobieta','давайте, мы':'zachęta, my','мы':'my','они':'oni','выберите вариант':'wybierz odpowiedź','не знаю':'nie wiem'
  };
  const MONTH_RE=/(\d{1,2}) (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)/g;
  const RULES=[
    [/^(\d+) (день|дня|дней) подряд$/,(m,n)=>n+' '+(n==1?'dzień':'dni')+' z rzędu'],
    [/^Задание (\d+) · запись (\d+) из (\d+)$/,'Zadanie $1 · nagranie $2 z $3'],[/^фраза (\d+) из (\d+)$/,'zdanie $1 z $2'],[/^(\d+) из (\d+)$/,'$1 z $2'],
    [/^сегодня (\d+)$/,'dziś $1'],[/^завтра (\d+)$/,'jutro $1'],[/^через 3 дня (\d+)$/,'za 3 dni $1'],
    [/^прослушивание (\d+) из (\d+)$/,'odsłuchanie $1 z $2'],[/^≈ (\d+) (день|дня|дней)$/,'≈ $1 dni'],[/^(\d+) мин$/,'$1 min'],[/^⏱ (\d+) мин$/,'⏱ $1 min'],
    [/^ещё (\d+)$/,'jeszcze $1'],[/^лишних (\d+)$/,'za dużo $1'],[/^Эликсир · (\d+)%$/,'Eliksir · $1%'],[/^Напомню в (\d+:\d+)$/,'Przypomnę o $1']
  ];
  const KEYS=Object.keys(D).sort((a,b)=>b.length-a.length);
  const CY=/[А-Яа-яЁё]/;
  function tr(t){
    const s=t.trim();if(!s||!CY.test(s))return null;
    if(D[s])return t.replace(s,D[s]);
    for(const [re,rep] of RULES){if(re.test(s))return t.replace(s,s.replace(re,rep))}
    let out=s.replace(MONTH_RE,(m,d,mo)=>d+' '+D[mo]);
    for(const k of KEYS){if(out.includes(k)){const esc=k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');out=out.replace(new RegExp('(^|[^А-Яа-яЁё])'+esc+'(?![А-Яа-яЁё])','g'),(m,p)=>p+D[k])}if(!CY.test(out))break}
    return out===s?null:t.replace(s,out)}
  const done=new WeakSet();
  function walk(root){
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)?2:1});
    const list=[];let n;while(n=w.nextNode())list.push(n);
    list.forEach(n=>{const r=tr(n.nodeValue);if(r!=null)n.nodeValue=r});
    (root.querySelectorAll?root.querySelectorAll('[placeholder],[aria-label],[title]'):[]).forEach(el=>{['placeholder','aria-label','title'].forEach(a=>{const v=el.getAttribute(a);if(v){const r=tr(v);if(r!=null)el.setAttribute(a,r)}})});
  }
  function start(){walk(document.body);document.title=tr(document.title)||document.title;
    new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData'){const r=tr(m.target.nodeValue);if(r!=null&&r!==m.target.nodeValue)m.target.nodeValue=r}else m.addedNodes.forEach(x=>{if(x.nodeType===3){const r=tr(x.nodeValue);if(r!=null)x.nodeValue=r}else if(x.nodeType===1)walk(x)})})).observe(document.body,{childList:true,subtree:true,characterData:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.I18N={tr};
})();
