# Arrakis Control Dashboard – informacje o wydaniach (polski)

<!-- Tłumaczenie docs/changelog/dashboard.md. Te same sekcje i tyle samo punktów co w oryginale, inaczej tłumaczenie nie jest używane. -->

## [3.0.6] - 2026-12-25

### Ulepszenia

- **Własne emoji w postach na Discordzie**: ogłoszenia wydarzeń, raporty i alerty z panelu używają pustynnych emoji bota.

## [3.0.5] - 2026-12-24

### Ulepszenia

- **Choinki**: narysowane od nowa jako gęstsze jodły stojące na śniegu.
- **Log bazy danych gry**: panel zapisuje teraz w logu, kiedy łączy się z bazą danych Dune.

### Poprawki

- **Położenie choinek**: choinki wróciły do prawego dolnego rogu.

## [3.0.4] - 2026-12-23

### Fixes

- **Niemieckie informacje o wydaniach**: notatki 3.0.3 są teraz po niemiecku. Wcześniej wyświetlał się tekst angielski.
- **Przegląd ekonomii**: dodano odstęp między liczbami a dwiema tabelami pod nimi.
- **Sanie Świętego Mikołaja**: narysowane na nowo z Mikołajem, workiem prezentów i trzema galopującymi reniferami.
- **Wykresy**: najedź kursorem, dotknij lub użyj strzałek, aby wybrać punkt i odczytać jego wartość.
- **Śnieg**: płatki wyglądają teraz jak prawdziwe sześcioramienne płatki śniegu.
- **Strony transmisji**: wszystkie transmisje Dune: Awakening można przeglądać po 12 na stronę.
- **Transmisje społeczności**: kanał z listy jest pokazywany tylko wtedy, gdy gra w Dune: Awakening.
- **Loga gildii**: gdy logo się nie wczyta, także w Safari pojawiają się teraz inicjały gildii.
- **Choinki**: stoją teraz w prawym górnym rogu, zamiast zasłaniać komunikaty na dole.
- **Wyskakujące powiadomienia**: nowe alerty ze skrzynki wsuwają się z boku, z odnośnikiem do skrzynki.
- **Ostrzeżenia o terytoriach gildii**: konsola podaje teraz, dlaczego terytoria nie są gotowe, najwyżej co dziesięć minut, i milczy, gdy pierwszy odczyt jeszcze powstaje.
- **Regulamin i polityka prywatności**: zaktualizowane o oceny odpowiedzi chatbota, pytania na czacie gry, transmisje Twitch, pliki ogłoszeń i wyskakujące powiadomienia.
- **Zaspy**: śnieg na dole wygląda teraz jak prawdziwe zaspy, z nierównymi grzbietami, cieniami i błyskami.

## [3.0.3] - 2026-12-23

### New Features

- **Nagrody na Discordzie**: bot może utrzymywać tablicę aktywnych nagród na żywo z celem, nagrodą i zleceniodawcą. Strona internetowa nadal pokazuje zleceniodawców tylko im samym i ekipie.

### Improvements

- **Cichsze logi**: udane wywołania od bota Discord i rutynowe liczniki wiadomości czatu nie są już wypisywane na domyślnym poziomie logów. Ostrzeżenia, błędy i awarie czatu nadal są.
- **Pasek boczny mapy na żywo**: można go teraz przewijać, więc przełączniki warstw pozostają dostępne.
- **Historia statusu**: codzienny restart serwera nie oznacza już dnia kolorem jako pogorszonego lub niedziałającego, także dla dni już zapisanych.
- **Wykresy**: panele ekipy i ostatnie 24 godziny bota używają tego samego płynnego wykresu co portal.
- **Kasyno**: stoły używają tych samych kart i zaokrąglonych rogów co reszta strony.
- **Odstępy i liczby**: prezentacja sezonu nie styka się już z kartami pod nią, a dostępność usług w panelu administratora pokazuje 100% zamiast 1.00%.

### Fixes

- **Strona statusu**: przerwy trwające pięć minut lub krócej nie są już liczone przeciw dostępności ani wymieniane, bo często to jedno wolne sprawdzenie. Dotyczy to też dni już zapisanych.
- **Układ**: odstęp między przyciskami Plan i Porównaj na rynku, stopka, która na komputerze nie przylega już do krawędzi, i dziennik audytu, który na telefonach nie przewija się w bok.
- **Egg Pterodactyl**: aktualizacje odświeżają teraz egg panelu, gdy jego opis nie ma numeru wydania lub ma starszy.
- **Teraz na żywo**: karty transmisji z obrazem podglądu, tytułem, opisem kanału, liczbą widzów i czasem trwania oraz inni streamerzy Dune: Awakening.
- **Odliczanie**: świąteczne odliczanie to teraz zegar z przekręcanymi klapkami.
- **Ogłoszenia**: załącz do 4 obrazów, GIF-ów lub filmów (po 50 MB), publikowanych razem z ogłoszeniem. Wymaga bota 3.0.3.
- **Formularz ogłoszeń**: pola Kanał i Ping roli już się nie nakładają.
- **Konwerter kopii bazy**: to, czego uczy się z Twoich baz, jest teraz zachowywane. Błędnie odczytywał zapisaną bibliotekę, więc pozostawał przy dostarczonych 61 obiektach do postawienia i 57 elementach budowlanych. Po aktualizacji uczy się od nowa z każdej bazy.
- Link z zaproszeniem na Discord zastąpiono aktualnym.
- Przetłumaczone informacje o wydaniach obejmują teraz bota 3.0.2.

## [3.0.2] - 2026-12-22

### New Features

- **Czytelniejszy plan rozwoju**: postęp według statusu na pierwszy rzut oka, grupowanie według kwartału, statusu lub aplikacji, prostsze filtry i panel szczegółów każdej pozycji z opisem i powiązanymi elementami.
- **Każda pozycja planu wyjaśniona**: wszystkie mają teraz opis i stały ośmioznakowy identyfikator. Głosy i obserwacje zostają zachowane, a praca wydana w 3.0.1 widnieje jako Wydana.
- **Świąteczne odliczanie**: od 1 grudnia baner odlicza do północy czasu wschodniego 25 grudnia. Można go zmniejszyć; prowadzi do kalendarza adwentowego.
- **Niespodzianka na Boże Narodzenie**: 25 grudnia baner oferuje prezent do rozpakowania z podziękowaniem i pamiątkową kartką. Nie daje nagrody w grze.
- **Mikołaj obiera nowe trasy**: sanie pojawiają się teraz także na telefonach, nadlatują z różnych miejsc różnymi drogami, lecą nad wszystkim bez blokowania kliknięć, a czasem wygląda z nich elf.
- **Światełka migające pojedynczo**: każde światełko na sosnach w rogach miga teraz osobno.
- **Listy zadań gildii**: lider gildii tworzy wspólne listy, a każdy członek może odhaczać pozycje.
- **Zgłoszenia w panelu**: ekipa czyta i odpowiada na zgłoszenia w Moderation → Tickets, przejmuje je, zwalnia, zamyka i otwiera ponownie oraz widzi nowe wiadomości bez odświeżania. Zamknięte transkrypcje wyglądają teraz jak rozmowa na Discordzie.
- **Alerty o nieudanych żądaniach**: właściciel dostaje wiadomość prywatną, a tablica statusu pokazuje ostrzeżenie, gdy rośnie udział nieudanych żądań.
- **Wstrzymanie rodzaju wiadomości**: wstrzymaj jeden rodzaj wiadomości od bota na tydzień przez `/notify`.
- **Grupowanie alertów**: skrzynka odbiorcza może grupować powiązane alerty według kategorii.
- **Eksport gildii**: pobierz listę członków i zapisy swojej gildii jako plik JSON ze strony Moja gildia.
- **Tablica zleceń**: publikuj kontrakty i zamówienia rzemieślnicze lub przyjmuj je na nowej stronie Zlecenia albo przez `/job` na Discordzie.
- **Tygodniowy raport dla właściciela**: właściciele dostają w poniedziałek wiadomość o kondycji panelu i zużyciu zasobów.
- **Rekordy i rocznice**: galeria sław pokazuje rekordy tygodnia, a każda rocznica jest odznaczana.
- **Ogłoszenia i nagrody społeczności**: tablica wiadomości i głosowanie członków na nagrody końca roku.
- **Wyróżnienia, rywalizacje i sprawy treningowe**: wyróżniaj członków, punktuj przyjazne rywalizacje i szkol nowych moderatorów na zmyślonych zgłoszeniach.
- **Dowody w sprawach**: moderatorzy mogą dodawać dowody do otwartej sprawy.
- **Składki i aktywność gildii**: zapisuj, kto zapłacił w tym miesiącu, i zobacz zapisy na operacje każdego członka.
- **Buildy, pożyczki, turnieje i klipy**: cztery nowe strony społeczności, wspólne z Discordem.
- **Osiągnięcia z gry**: bot może pokazać członkowi jego przejścia lochów i poziomy specjalizacji.
- **Twój tydzień**: jedna strona z tym, co udało Ci się ukończyć i co przed Tobą.
- **Listy członków gildii**: bot może utrzymywać listę członków każdej gildii na kanale Discorda.
- **Raport zasobów**: bot może zapisywać użycie pamięci, procesora i dysku do planowania hostingu.
- **Podsumowanie sezonu**: Twój poziom, punkty i nagrody po zakończeniu sezonu.
- **`/unwrapped`**: bot może pokazać członkowi jego własny rok.
- **Teraz na żywo**: zobacz, którzy członkowie społeczności nadają na Twitchu.
- **Oceny baz**: członkowie oceniają udostępnione bazy od jednej do pięciu gwiazdek.
- **Galeria wydarzeń**: zatwierdzone zdjęcia z wydarzeń w jednym miejscu.
- **Utrzymanie baz**: oficerowie gildii widzą, którym bazom członków kończy się prąd.
- **Przypomnienia o zadaniach**: włącz na stronie Zadania, aby dostawać zadania z terminem i postęp celów jako wiadomości na Discordzie.
- **Ranking sezonowy w wyścigach**: tygodniowe czołowe dziesiątki z każdego miesiąca sumują się w tabelę sezonu.
- **Twoje zapisy finansowe**: strona danych osobowych pozwala teraz pobrać zapisy z banku i kasyna.
- **Pokrycie tłumaczeń**: `npm run translations:coverage` wyświetla teksty stron, których żaden język nie może jeszcze przetłumaczyć.
- **Znacznik nieprzeczytanych**: ikona zainstalowanej aplikacji pokazuje, że masz nieprzeczytane powiadomienia.
- **Odliczanie do Nowego Roku**: od 26 grudnia pod górnym paskiem widnieje odliczanie do północy czasu nowojorskiego.
- **Cel oszczędnościowy**: ustaw własny cel w Solari na stronie banku i śledź postęp.
- **Co się zmieniło**: strona dziennika zmian wskazuje wydania, które pojawiły się od Twojej ostatniej wizyty.
- **Gracze w mieście**: strona statusu usługi pokazuje, ilu graczy jest w Arrakeen i Harko Village.
- **Postęp podróży**: karta podróży pokazuje, ile fabuły, kontraktów, kodeksu i samouczków masz za sobą.
- **Gorące miejsca PvP i odkrywcy**: zobacz, gdzie gracze walczą najczęściej i kto odkrył najwięcej, gdy ustawiono login do bazy gry tylko do odczytu.
- **Szacunek pojawiania się przyprawy**: panel przyprawy pokazuje, mniej więcej jak często pojawiały się nowe pola na Głębokiej Pustyni, oznaczone jako szacunek.
- **Tryb demo**: `npm run demo` otwiera panel z przykładowymi danymi, odcięty od wszystkich prawdziwych usług.
- **Sugerowane cele**: strona osiągnięć pokazuje kamienie milowe, którym jesteś najbliżej.
- **Twoje rekordy wyścigów**: strona osiągnięć pokazuje Twój najlepszy wynik, najlepsze miejsce i liczbę tygodni w rankingu.
- **Statystyki kasyna**: rundy, wygrane, postawione kwoty i największa wygrana dla każdej gry na stronie historii kasyna.
- **Indeks cen Solari**: strona rynku przedstawia na wykresie ogólny ruch cen.
- **Najbardziej poszukiwane przedmioty**: strona rynku pokazuje, które przedmioty obserwuje najwięcej członków.
- **Odznaki osiągnięć** można dodać do swojej karty gracza.
- **Tygodniowy raport wojen gildii** na Discordzie w poniedziałki. Wymaga bota 3.0.2.
- **Eksport i import ustawień bota** na stronie bota.
- **Szybciej na telefonach**: skróty do rynku i banku w zainstalowanej aplikacji oraz większe przyciski mapy na ekranach dotykowych.
- **Nowe poradniki**: zakładanie nowej społeczności, przewodnik właściciela i generowana lista tras API.

## [3.0.1] - 2026-12-21

### Nowe funkcje

- **Unwrapped jako film**: Twój rok odtwarza się jako film w Twojej przeglądarce, z czasem gry, pojazdami, miesiącami banku, rekordami i typem gracza.
- **Dźwięk i udostępnianie Unwrapped**: ścieżka dźwiękowa, którą można wyłączyć, i link do udostępniania, który można w każdej chwili wstrzymać.
- **Świąteczna sceneria**: oświetlone drzewka stoją przed stroną, śnieg przed nimi, a czapka Mikołaja siedzi na logo.
- Czytelniejsze karty: karty portalu i baz nie ucinają już tekstu, karta podróży pokazuje paski postępu, a prezentacja sezonu jest zwarta.
- Naprawiono nagrody sezonowe kończące się błędem „Discord adapter request failed”: odbiór wysyła teraz Twoje role Discorda na serwer gry.
- Unwrapped to teraz historia: rozpakuj zapieczętowaną kartę, a potem karty odtwarzają się same, z przyciskiem pauzy i dotknięciem do przejścia dalej, z nowymi kartami czasu gry, pozycji i podsumowania.
- Rankingi Processed Ice, budowniczych i czasu gry pokazują czołową dziesiątkę jako słupki, a strona banku przedstawia Solari przeniesione w ostatnich 14 dniach.
- Pływający przycisk Ko-fi zniknął (zastępuje go przycisk na górnym pasku), Plan i Porównaj nie są już ucinane na rynku w telefonie, a kalendarz działa w dniach nowojorskich.
- Plan rozwoju jest teraz przechowywany w pliku danych w panelu zamiast w zgłoszeniach GitHuba.
- Górny pasek na komputerze to teraz pełny pasek przez całą stronę, który zostaje u góry podczas przewijania.
- Święta: śnieg gromadzący się na dole ekranu leży teraz przed kartami.
- Wszystkie godziny na stronie są teraz w czasie nowojorskim (ET), w tym dzienne sumy ekonomii, cen i dostępności, filtry dat audytu i powtarzające się wydarzenia.
- **Historia banku na Discordzie**: `/bank history` pokazuje twoje wcześniejsze wpłaty i wypłaty, po dziesięć na stronę. Wymaga bota 3.0.1.
- **Twoje nagrody na Discordzie**: `/bounty mine` pokazuje wystawione przez ciebie nagrody i jak skończyła się każda z nich. Wymaga bota 3.0.1.
- **Pojedynki na Discordzie**: `/duel` rozstrzyga rzut monetą lub kośćmi między dwoma członkami o równe stawki z ich banków graczy, bez prowizji. Wymaga bota 3.0.1, banku i gry za Solari.
- **Dzienny raport z rynku**: bot może raz dziennie publikować największe wzrosty i spadki cen. Wymaga bota 3.0.1.
- **Więcej świąt na stronie**: rozświetlone choinki w rogu, od czasu do czasu sanie Świętego Mikołaja, czapka przy nazwie na pasku bocznym i odliczanie w Portalu.

### Poprawki

- **Aktualizacje egga Pterodactyl**: egg panelu aktualizuje się teraz do zainstalowanego wydania po automatycznej aktualizacji, tak jak egg bota. Po aktualizacji do 3.0.1 zrestartuj raz serwer.
- **Przetłumaczone informacje o 3.0.0 podają właściwą wersję bota**: wymagały wersji, która nigdy nie wyszła; teraz podają bota 3.0.0.
- **Odbieranie nagrody wyjaśnia brak odpowiedzi serwera gry**: zamiast „Internal server error” czeka dłużej i informuje, że nic nie wysłano.
- **Dokładniejsza strona sezonu**: licznik zgadza się z nagrodami do odebrania, tekst jest poprawny, daty są czytelne, a historia pomija nierozpoczęte sezony.
- **Resety według czasu nowojorskiego**: limity dzienne i tygodniowe, wyścigi, serie i terminy zmieniają się o północy w Nowym Jorku zamiast o 00:00 UTC.
- **Godziny w twojej strefie**: strony pokazujące UTC używają teraz czasu lokalnego albo nowojorskiego tam, gdzie zapisuje go serwer.
- **Przycisk „Wesprzyj projekt”**: fioletowy przycisk na górnym pasku otwiera stronę Ko-fi.

## [3.0.0] - 2026-12-21

### Nowe funkcje

- **Płatności z Discorda**: `/bank pay` wysyła Solaris z twojego banku do innego połączonego członka, z opcjonalną notatką; duże płatności wymagają potwierdzenia. Wymaga bota 3.0.0.
- **Burza Coriolisa na mapie**: gdy burza się tworzy lub osiąga szczyt, mapa na żywo Deep Desert pokazuje jej etap i odliczanie do wipe’u.
- **Bonusy XP i role za poziom**: administratorzy planują podwójne XP i wybierają role za poziomy na stronie bota Discord. Wymaga bota 3.0.0.

## [2.1.1] - 2026-12-16

### Nowe funkcje

- **Uprawnienia gildii i kontrola banku**: liderzy mogą delegować bank, projekty, rekrutację i wydarzenia Oficerom lub Członkom, ustalać dzienne limity wypłat z zatwierdzaniem wyjątków przez innego zarządcę oraz wyznaczać wspólny cel oszczędności Solaris.
- **Narzędzia mapy na żywo**: wyszukuj i śledź graczy online, opcjonalnie udostępniaj pozycję gildii, steruj mapą klawiaturą, mierz trasy i odległości oraz udostępniaj linki do tras.
- **Więcej warstw mapy**: administracja może dodawać nazwane miejsca; mapy cieplne pokazują lokalizacje zasobów, a **Spice by sector** wyświetla bieżący cykl wipe i osiem poprzednich.
- **Dostępność i nawigacja mobilna**: motyw wysokiego kontrastu, sortowanie rankingów odczytywane przez czytniki ekranu, pasek kart na telefonie i przetłumaczony 15-etapowy samouczek ułatwiają korzystanie z panelu.
- **Kontrola kasyna i jackpot społeczności**: dzienne limity zakładów, opóźnione zwiększenia limitu i przerwy pomagają kontrolować grę; opcjonalny cotygodniowy jackpot otrzymuje konfigurowalną część każdej rundy.
- **Rozbudowane wydarzenia społeczności**: operacje gildii mogą pojawić się w kalendarzu, a członkowie mogą meldować obecność przez Discorda. Dostępne są też ankiety, strony wyników, linki do kalendarza i wydarzenia powtarzane co tydzień lub miesiąc.
- **Historia banku, rynku i nagród**: eksportuj jako CSV aktywność banku osobistego i gildii, przeglądaj 30 dni cen i średnią z siedmiu dni, porównuj koszty wytwarzania oraz sprawdzaj zakończone nagrody i zwroty.
- **Lepsza ochrona konta**: logowanie z nowej przeglądarki tworzy alert w skrzynce. Personel może używać kluczy dostępu do dodatkowego potwierdzenia, jeśli włączono weryfikację dwuetapową.
- **Ustawienia powiadomień**: w godzinach ciszy niepilne powiadomienia urządzenia i opcjonalne DM-y Discorda są wstrzymywane do końca lokalnego przedziału. Instrukcje i ikony ułatwiają konfigurację powiadomień na iPhonie.
- **Większa widoczność moderacji**: historia członka pokazuje ostrzeżenia Discorda i ich cofnięcia; moderatorzy mogą analizować trendy zgłoszeń, a administratorzy przeglądać grupy raportów CSP w Health.
- **Więcej funkcji panelu na Discordzie**: polecenia bota korzystają z panelowych wymian, wypłat nagród, serii logowania, podsumowań gildii, obserwowanych ofert, własnej pozycji, języka konta i postępów sezonu. Zamknięte transkrypcje zgłoszeń można bezpiecznie odczytać w panelu.
- **Więcej języków i udział członków**: strony personelu używają wybranego języka, a członkowie mogą zgłaszać tłumaczenia do sprawdzenia przez administratorów.
- **Aukcje przedmiotów z banku**: wystaw przedmiot z banku na ograniczoną czasowo aukcję, licytuj z innymi członkami, a najwyższa oferta zostanie rozliczona automatycznie po zakończeniu.
- **Rankingi gildii**: gildie są teraz klasyfikowane według łącznych Solarów, czasu gry, zabójstw PvP i przejść lochów ich członków, z tabelami tygodniowymi i ogólnymi na nowej karcie rankingu gildii.
- **Osobisty kanał kalendarza**: zasubskrybuj prywatny link tylko do własnych dołączonych i oczekujących wydarzeń z dowolnej aplikacji kalendarza.
- **Incydenty statusu usługi**: personel może publikować i aktualizować aktywne incydenty usługi, pokazywane nad kartami statusu aż do rozwiązania.
- **Zapisane zestawy warstw mapy**: zapisz kombinację warstw mapy pod nazwą i przywróć ją jednym kliknięciem.
- **Filtry dziennika audytu i eksport CSV**: administratorzy mogą filtrować dziennik audytu według daty, wykonawcy i wyniku oraz pobierać przefiltrowane wyniki jako CSV.
- **Zaplanowane ogłoszenia na Discordzie**: personel może zaplanować automatyczną publikację ogłoszenia bota w przyszłym terminie zamiast wysyłać je od razu.
- **Przegląd gospodarki**: administratorzy mogą zobaczyć 30 dni dodanych, usuniętych i netto krążących Solarów, w podziale na źródła.
- **Historia ustawień bota z cofaniem**: zmiany wstrzymań modułów bota oraz ustawień kanału/roli są teraz zapisywane wraz z poprzednią wartością i można je cofnąć z karty Ustawienia.

### Ulepszenia

- **Szybsze pierwsze ładowanie**: Portal opóźnia kod, który nie jest od razu potrzebny, zmniejszając początkowy JavaScript o około 44%.
- **Lżejsze mapy i równomierne odczyty**: obsługiwane przeglądarki otrzymują mniejsze mapy AVIF/WebP, a pobieranie rankingów rozkłada żądania Console w czasie.
- **Statystyki bota Discord**: administratorzy widzą użycie poleceń z ostatnich 30 dni i czasy odpowiedzi z ostatniej godziny.
- **Więcej testowanych przeglądarek**: główna suite Playwright działa w Chromium, Firefox i WebKit; limit instalacji zapobiega zawieszaniu shardów CI.
- **Pewniejsze testy Console i API bota**: każda trasa Console ma przykładową odpowiedź i test pokrycia; testy kontraktu API bota sprawdzają powiązany pull request bez pobierania jego kodu.
- **Czat na żywo wyjaśnia, dlaczego brakuje wiadomości z Discorda**: gdy bot Discorda i panel używają tej samej osobowości czatu, a `CHAT_DISCORD_BOT_FUNCOM_ID` nie jest ustawione lub wskazuje inny ID, wiadomości z Discorda docierały do gry, ale nigdy nie pojawiały się na czacie na żywo. Chat Bridge liczył je jako „echa”, tak samo jak własne wiadomości panelu. Teraz są liczone jako **niezweryfikowane przekaźniki Discorda**, a Chat Bridge raz ostrzega z informacją o ustawieniu odpowiadającym za ich wyświetlanie. Tak jak wcześniej, widoczne są tylko przekaźniki skonfigurowanej tożsamości bota.
- **Rozwiązywanie problemów z czatem na żywo**: przewodnik czatu na żywo wyjaśnia teraz, że **Sent** oznacza, że RabbitMQ zaakceptował wiadomość, nawet jeśli żadnego gracza jej nie otrzymał, oraz wskazuje kroki z przewodnika bota przywracające osobowość czatu po wyczyszczeniu serwera gry.
- **Alerty pamięci Redis**: strona stanu usługi ostrzega teraz, gdy dowolny węzeł Redis przekroczy 80% limitu pamięci, a przeglądarka bazy danych pokazuje, które grupy kluczy rosną najszybciej.

### Poprawki

- **Przykłady danych magazynu Console**: zapisane odpowiedzi Console ujawniły i pomogły poprawić wskaźnik pojemności, który błędnie pokazywał 0 z 0.
- **Linki kalendarza Discord mieszczą się w limicie**: długie opisy wydarzeń nie powodują już przekroczenia limitu 512 znaków URL przycisku Discord i zablokowania publikacji.

### Uwagi dotyczące aktualizacji

- Panel deklaruje teraz w `package.json` Node.js 22 lub nowszy, zgodnie z egg Pterodactyl i CI. Automatyczny aktualizator nie instaluje wydania na starszym Node.js; standardowy obraz Node.js 22 egg nie jest objęty zmianą.
- Niektóre funkcje Discord wymagają Arrakis Control Bot 2.1.1 lub nowszego. Starsze boty nadal działają, ale nie udostępniają tych poleceń ani raportów.
- Cotygodniowy jackpot kasyna jest domyślnie wyłączony. Administratorzy sterują przełącznikami kasyna, banku, nagród i pokera; wyłączenie nie przerywa rozliczeń już rozpoczętych operacji.

## [2.1.0] - 2026-12-15

### Ulepszenia

- **Czat na żywo wyjaśnia, dlaczego brakuje wiadomości z Discorda**: gdy bot Discord i panel współdzielą jedną personę czatu, a `CHAT_DISCORD_BOT_FUNCOM_ID` nie jest ustawione (lub wskazuje inne ID), wiadomości z Discorda docierały do gry, ale nigdy nie pojawiały się na czacie na żywo, a dziennik Chat Bridge liczył je jako „echa”, tak samo jak własne wiadomości panelu. Teraz są liczone jako **unverified Discord relays**, a Chat Bridge raz ostrzega, podając ustawienie, które je pokazuje. Jak dotąd pokazywane są tylko przekazania od skonfigurowanej tożsamości bota.
- **Rozwiązywanie problemów z czatem na żywo**: przewodnik po czacie na żywo wyjaśnia teraz, że **Sent** oznacza, że RabbitMQ przyjął wiadomość, nawet jeśli żaden gracz jej nie otrzymał, i odsyła do kroków w przewodniku bota, które przywracają personę czatu po wyczyszczeniu serwera gry.

### Uwagi do aktualizacji

- Panel deklaruje teraz w `package.json` Node.js 22 lub nowszy, zgodnie z eggiem Pterodactyl i CI. Automatyczny aktualizator nie instaluje wydania na starszym Node.js; standardowy obraz Node.js 22 egga nie jest objęty zmianą.

## [2.0.46] - 2026-12-15

### Improvements

- **Przepustka sezonowa przeprojektowana na przepustkę bojową**: strona **Season pass** wygląda teraz jak prawdziwa ścieżka nagród. Obok banera sezonu są odznaka poziomu, grubszy pasek XP i podgląd następnej nagrody. Ścieżka nagród ma szynę postępu z numerowanym węzłem dla każdego poziomu, wypełnioną do Twojej pozycji, i otwiera się na pierwszej czekającej nagrodzie (lub Twoim poziomie), z przyciskiem **Przejdź do swojego poziomu**. Karty nagród są większe, z czytelnymi stanami odebrana (zielony ptaszek), gotowa do odbioru (złota poświata) i zablokowana (kłódka, wyblakła grafika), a co dziesiąty poziom to szersza karta **Nagroda kamienia milowego**. Rozdziały poziomów (Poziomy 1–10 itd.) pokazują, jak daleko w nich jesteś. **Odbierz wszystkie dostępne** znajduje się teraz na samej ścieżce zamiast paska na całą szerokość niżej, informacja o automatycznym postępie to wąski pasek, a sezon z jedną kategorią celów pokazuje ją jako jedną szeroką kartę zamiast samotnego kafelka w pustym rzędzie. Strony sezonu zachowują ciemny wygląd w każdym motywie.

### Fixes

- **Odbierz wszystkie nie twierdzi już ciągle, że nagrody czekają**: po dostarczeniu wszystkiego przez **Odbierz wszystkie dostępne** przepustka mogła nadal pokazywać „1 nagroda gotowa do odbioru”. Strona otwiera się na liście sezonów, która pomijała stan dostawy każdej nagrody, więc każda odblokowana nagroda z przedmiotami w grze liczyła się jako nieodebrana w nieskończoność. Lista go teraz zawiera, więc liczba spada po dostarczeniu nagród, a karta pokazuje **Odebrano** dopiero po potwierdzeniu dostawy w grze. Gdy odbieranie wszystkiego zatrzyma się wcześniej (na przykład bo nadal jesteś zalogowany w grze lub serwer nie odpowiedział), pokazuje teraz tę przyczynę zamiast „Claim All finished”.

## [2.0.45] - 2026-12-15

### Fixes

- **Synchronizacja postępu sezonu nie wstrzymuje się już na stronie proxy**: za Cloudflare lub Nginx automatyczna synchronizacja mogła zatrzymać się z komunikatem „The dashboard answered with a web page instead of season data (HTTP 502)”. Panel zamykał bezczynne połączenia po 5 sekundach, a Cloudflare używa ich ponownie nawet przez 15 minut, więc żądanie mogło trafić na właśnie zamykane połączenie, a Cloudflare nie ponawia takich żądań. Panel trzyma teraz bezczynne połączenia dłużej, niż używają ich Cloudflare i Nginx, a strona sezonu ponawia nieudaną synchronizację raz po 3 sekundach, zanim pokaże komunikat o wstrzymaniu.
- **Synchronizacja postępu sezonu działa dla weteranów**: zapisywała każdy węzeł podróży, jaki postać kiedykolwiek widziała, więc postać z tysiącami ukończonych wpisów kodeksu, kontraktów czy fabuły przekraczała limit rozmiaru rekordu śledzenia sezonu i każda synchronizacja zawodziła. Teraz zapisywane są tylko węzły, które jeszcze mogą się liczyć (nowo ukończone i nieukończone). Grupa podróży, której gra nie raportuje, lub węzeł, którego panel nie może odczytać, jest pomijany zamiast psuć całą synchronizację.
- **Błędy sezonu pokazują prawdziwą przyczynę**: problemy z danymi gry były odpowiadane HTTP 502, które Cloudflare zastępuje własną stroną błędu, więc strona sezonu mogła tylko powiedzieć, że dostała „a web page instead of season data”. Teraz używają statusów, które Cloudflare przepuszcza (422 i 424), więc widać faktyczny powód, a strona ponawia zgodnie z harmonogramem.
- **Jasny powód, gdy aktualizacja egga nie może zalogować się do Pterodactyl**: automatyczna aktualizacja egga przez obszar administracyjny panelu zapisywała „the panel refused the admin sign-in (500); check the admin user and password” bez względu na przyczynę. Błąd 500 to awaria panelu, a nie złe hasło: Pterodactyl 1.x odpowiada tak, gdy włączona jest reCAPTCHA, a domyślnie jest. Aktualizator czyta teraz stronę logowania i przy włączonej reCAPTCHA zatrzymuje się przed wysłaniem hasła, zalecając wyłączenie jej w **Admin → Settings → Advanced**. Inne błędy są nazywane po imieniu: zły użytkownik lub hasło, odrzucona sesja, limit zapytań albo błąd serwera panelu (z typem błędu panelu), co nie mówi nic o haśle.

## [2.0.44] - 2026-12-15

### Improvements

- **Zaokrąglone paski postępu**: każdy pasek postępu w panelu ma teraz w pełni zaokrąglone końce, zarówno pasek, jak i wypełnienie. Obejmuje to paski przetrwania na stronie postaci (Zdrowie, Nawodnienie, Uzależnienie od przyprawy, Przegrzanie i Wychłodzenie), postęp osiągnięć, etapy burzy Coriolisa, paski poziomu i celów sezonu, elementy budowlane na stronie bazy i pasek fabuły w Unwrapped. Pasek z odczytem powyżej maksimum, np. Zdrowie 260 / 205, nadal zatrzymuje się na pełnym, a liczby są pokazywane tak, jak zgłasza je gra.
- **Zaokrąglone elementy mapy na żywo**: przyciski, kontrolki przybliżania, panel boczny, legenda, pole wyszukiwania, szczegóły znaczników i nakładki mają teraz takie same miękkie rogi jak reszta panelu. Widok pełnoekranowy pozostaje od krawędzi do krawędzi.
- **Kształty zamiast tekstu ładowania**: karty gildii (tablica ogłoszeń, flota, projekty, ankiety, podania, dostępność, operacje, szablony, prośby o zasoby, wdrażanie, katalog baz i kampania Landsraad), bank gildii, ustawienia karty gracza oraz strony administratora i właściciela pokazują teraz podczas ładowania karty-zastępniki zamiast jednej linii „Loading…”, więc strona zachowuje kształt. Czytniki ekranu nadal słyszą ten sam komunikat. Ekrany ładowania czatu na żywo, baz i rynku używają tego samego migotania.
- **Bez pustej luki w siatkach statystyk**: gdy strona postaci lub bazy ma nieparzystą liczbę statystyk, ostatnia zajmuje teraz cały wiersz zamiast zostawiać pustą szarą komórkę.
- **Drobne poprawki rogów**: linia akcentu na kartach graczy mieści się teraz wewnątrz zaokrąglonych rogów karty, a komórki i legenda mapy aktywności mają łagodniejsze rogi.
- **Łagodniejsza głębia kart, przycisków i menu**: karty i panele mają warstwowy cień z delikatnie podświetloną górną krawędzią, przyciski i karty są lekko uniesione, menu i formularze wyskakujące unoszą się wyżej, a paski postępu i pola tekstowe wyglądają na delikatnie wciśnięte. Cienie biorą odcień z motywu, więc jasne motywy mają ciepłe, miękkie cienie zamiast szarych. Stopka strony także podąża za motywem, więc logo i linki są czytelne w jasnych motywach.
- **Aktualna dokumentacja**: wszystkie zrzuty w galerii dokumentacji i README wykonano na nowo z tego wydania, z nowymi obrazami stron banku i osiągnięć, a galeria sław, publiczne karty graczy i konfiguracja serwera mają teraz własne strony dokumentacji.
- **Ukończone pozycje planu widnieją jako wydane**: pozycja zamknięta jako ukończona na GitHubie zawsze pokazuje się na stronie planu jako **Wydane**, nawet jeśli została na niej stara etykieta **Zaplanowane** lub **Testowanie**.
- **Zapis uruchomienia banku gracza**: lista kontrolna uruchomienia banku zapisuje teraz, kiedy bank otwarto na serwerze produkcyjnym, i pozostaje listą dla każdego nowego serwera.

## [2.0.43] - 2026-12-14

### New Features

- **Edycja zasad społeczności w panelu**: administratorzy dostają nową stronę **Rule book** w sekcji Admin. Zawiera wstęp, wszystkie ponumerowane sekcje i zasady, kroki egzekwowania, przewinienia prowadzące od razu do stałego bana i słowa końcowe, a zaczyna od zasad publikowanych dziś przez bota Discord. Zapis pokazuje zmiany według numerów zasad (np. **Zmieniona zasada 3.2** lub **Dodana zasada 8.6**), prosi o potwierdzenie, zanim któraś zasada dostanie nowy numer, wymaga podniesienia uprawnień administratora i trafia do dziennika audytu. Bot Discord przebudowuje post z zasadami z każdej zapisanej wersji, zwykle w 15 sekund. Wymaga bota Discord 2.0.32.
- **Historia księgi zasad**: każdy zapis przechowuje wersję z informacją, kto ją zapisał, kiedy i które zasady zmienił. Na stronie widnieje 30 najnowszych i każdą można załadować z powrotem do edytora.
- **Informacje o zmianach zasad**: zaznacz **Opublikuj informację o zmianie na kanale zasad Discorda** i napisz, co członkowie powinni wiedzieć. Bot publikuje ją raz pod zasadami, z numerami zmienionych zasad, i usuwa poprzednią.
- **Przyciski z linkami w ogłoszeniach bota**: karta **Ogłoszenia** na stronie **Discord bot** ma nową sekcję **Przyciski z linkami**. Dodaj do pięciu przycisków, każdy z własnym tekstem i linkiem `https://`, a bot opublikuje je jako klikalne przyciski w jednym rzędzie pod ogłoszeniem, więc nie trzeba już wklejać surowego linku w tekst. Ogłoszenia bez przycisków wyglądają jak dotąd. Wymaga bota Discord 2.0.32; starszy bot publikuje ogłoszenie bez przycisków.
- **Przycisk tłumaczenia w ogłoszeniach bota**: ogłoszenia wysyłane z karty **Ogłoszenia** kończą się teraz przyciskiem **Przetłumacz**. Każdy, kto go naciśnie, dostaje prywatną kopię w swoim języku Discorda, przetłumaczoną przez model AI bota, a każdy język jest tłumaczony raz niezależnie od liczby naciśnięć. Odznacz **Dodaj przycisk Przetłumacz** w formularzu, aby go pominąć. Gdy jest włączony, jego etykieta zajmuje 33 z 3500 znaków wiadomości. Wymaga bota Discord 2.0.32.

### Improvements

- **Kontrakt API bota jest sprawdzany przy każdym pull requeście**: nowy workflow Bot API Contract uruchamia test kontraktu API bota po stronie panelu i własny test kontraktu bota Discord na wspólnych przykładach z `tests/fixtures/bot-api/` przy każdym pull requeście i pushu do `main`. Bot jest testowany na gałęzi `main` lub na czubku otwartego pull requesta bota z tymi samymi przykładami, więc zmiana żądania lub odpowiedzi trasy bota, której bot nie obsłuży, powoduje teraz błąd zarówno w panelu, jak i w bocie. Oba testy kończą się w około minutę, a sprawdzenie pozostaje poza wymaganą bramką scalania, więc zmiana czekająca w repozytorium bota nigdy nie blokuje niezwiązanych pull requestów.

### Upgrade Notes

- Nic nie zmienia się na Discordzie, dopóki administrator nie zapisze księgi zasad po raz pierwszy; do tego czasu bot publikuje wbudowane zasady. Starszy bot też zachowuje wbudowane zasady. Bez nowych ustawień po obu stronach.

## [2.0.42] - 2026-12-14

### New Features

- **Plany rozwoju według miesięcy**: pozycje mogą teraz mieć planowany miesiąc pokazany na karcie (np. **sty 2027**). Nowy filtr **Docelowy miesiąc** pokazuje jeden miesiąc lub cały kwartał, a planowane pozycje są w kolejności miesięcy, więc plan na Q1 2027 zaczyna się od stycznia. Planowany miesiąc to plan, nie obietnica.
- **Przeprojektowana strona planu rozwoju**: plan jest teraz przystosowany do rocznych planów. Kafelki u góry pokazują każdy kwartał (i pracę wydaną przed planowaniem kwartalnym) z liczbą pozycji i paskiem postępu; kliknij, aby otworzyć kwartał pogrupowany według miesięcy. Każdy kwartał to zwijana sekcja pokazująca pierwsze pozycje z **Pokaż więcej**, więc strona nie jest już jedną długą ścianą kart. Domyślny jest zwarty widok **Lista**, a widok **Karty** jest o jedno kliknięcie. Nowe filtry aplikacji, obszaru i typu dołączają do statusu (teraz szybkie przyciski z liczbami), priorytetu i docelowego miesiąca, sortowanie według kolejności planu, liczby głosów lub ostatniej aktualizacji oraz przycisk **Wyczyść filtry**. Filtry są zachowane w linku strony, więc **Kopiuj link do tego widoku** udostępnia dokładnie to, co widzisz. Większy tekst o wyższym kontraście i układ na telefon, który nie ściska już trzech kolumn. Obserwowanie i głosowanie działają jak dotąd.
- **Większe plany rozwoju**: plan czyta teraz do 500 pozycji z repozytorium zamiast 100 ostatnio aktualizowanych, więc starsze nie wypadają już z długiego planu.

## [2.0.40] - 2026-12-14

### Nowe funkcje

- **Sterowanie botem Discord z portalu**: administratorzy dostają nową stronę **Discord bot** w sekcji Admin. Pokazuje, czy bot jest online, jego wersję, połączenie z Discordem, bazę danych, most czatu gry, odtwarzacz muzyki i pamięć, oraz ma przełącznik dla każdego modułu (chatbot, pomocnik zgłoszeń, XP społeczności, asystent sugestii, kanał próśb muzycznych i honeypot). Wstrzymany moduł zatrzymuje się w ciągu 15 sekund bez restartu, zachowuje ustawienia i dane, a bot pamięta przełączniki nawet wtedy, gdy panel przestanie działać. Każda zmiana wymaga potwierdzenia administratora i trafia do dziennika audytu.
- **Panele, ogłoszenia i ustawienia kanałów bota Discord**: strona **Discord bot** ma teraz karty **Panels**, **Announcements** i **Settings**. Możesz odświeżyć dowolny panel bota (albo wszystkie), gdy jest nieaktualny lub został usunięty, napisać ogłoszenie i wybrać kanał oraz opcjonalnie rolę do oznaczenia, a także wybrać, gdzie bot publikuje i jakich ról używa, z list kanałów i ról serwera zamiast kopiowania identyfikatorów. Bot podejmuje każde zadanie w ciągu 15 sekund, wykonuje je raz, a lista **Recent jobs** pokazuje wynik. Wybór kanałów i ról działa od następnego uruchomienia bota; strona mówi, kiedy potrzebny jest restart, a właściciele mają przycisk **Restart the bot**. **Default** przywraca wartość z ustawień samego bota. Role ekipy zostają wyłącznie w ustawieniach bota, a ustawienie roli nigdy nie może wskazywać roli z uprawnieniami moderacji ani administracji. Wymaga bota Discord 2.0.31.
- **Podziękowania dla wspierających z Ko-fi na Discordzie**: panel odbiera teraz webhook płatności Ko-fi. Każdy napiwek, członkostwo, zamówienie lub zakup w sklepie na Ko-fi trafia do bota Discord, który w ciągu około minuty dziękuje wspierającemu na kanale, z imieniem i wiadomością, jeśli płatność była publiczna. Płatności prywatne dostają anonimowe podziękowanie, a e-mail i adres wspierającego nigdy nie są zapisywane.
- **Regulamin i polityka prywatności**: dwie nowe publiczne strony, **Terms of Service** pod `/terms` i **Privacy Policy** pod `/privacy-policy`, obejmują panel i bota Discord. Wyjaśniają zasady korzystania z Arrakis Control, co panel i bot przechowują i dlaczego, kto jeszcze dostaje dane, jak długo są przechowywane oraz jakie masz możliwości (eksport i usunięcie danych osobowych, centrum prywatności, Wyloguj wszędzie i `/chat optout` bota). Pytania kieruj na support@crimson-skies.org lub do zgłoszenia wsparcia na Discordzie, a regulamin podlega prawu Wirginii Zachodniej. Obie strony otwierają się bez logowania, więc wpis aplikacji bota na Discordzie może do nich linkować, a stopka każdej strony zawiera teraz te linki.

### Poprawki

- **Przycisk Ko-fi nie zasłania już dołu paska bocznego**: pływający przycisk **Support me** leżał na ostatnich linkach paska bocznego, takich jak **Owner** dla ekipy. Pasek boczny zostawia teraz wolny dolny róg, więc zawsze możesz przewinąć jego ostatni link nad przycisk, a na stronach bez paska bocznego stopka zostawia tyle samo miejsca.

### Uwagi do aktualizacji

- Przełączniki modułów wymagają bota 2.0.31 lub nowszego. Starszy bot dalej uruchamia każdy moduł, a strona informuje, że nie odczytuje jeszcze przełączników.
- Nowe ustawienie `KOFI_VERIFICATION_TOKEN` (puste wyłącza webhook). Na Ko-fi otwórz **More > API > Webhooks**, ustaw Webhook URL na `https://<your dashboard>/api/v2/support/kofi` i skopiuj token weryfikacyjny do tego ustawienia. Bot publikuje podziękowania od wersji 2.0.31 (`DONATION_ANNOUNCE_CHANNEL_ID`). Zaimportuj ponownie egg 2.0.40 w Pterodactyl, aby zobaczyć ustawienie na karcie Startup. Zobacz `docs/features/kofi-donations.md`.
- Aby pokazać linki we wpisie aplikacji bota na Discordzie, otwórz Discord Developer Portal, wybierz aplikację bota i w **General Information** ustaw **Terms of Service URL** na `<APP_URL>/terms`, a **Privacy Policy URL** na `<APP_URL>/privacy-policy`.

## [2.0.39] - 2026-12-13

### Nowe funkcje

- **Wesprzyj społeczność na Ko-fi**: w dolnym rogu każdej strony jest teraz pływający przycisk **Support me**. Otwiera mały panel Ko-fi, w którym możesz zostawić napiwek bez opuszczania panelu. Nigdy nie pojawia się w Activity z pokerem na Discordzie.
- **Import bazy z Discorda**: nowy panel bota **Import Base** wysyła pobraną bazę lub kopię zapasową bazy prosto do twojej połączonej postaci, tak samo jak strona **Kopie zapasowe baz**. Panel konwertuje ją tymi samymi wyuczonymi elementami i zasadami, magazyny wracają puste, a strona i Discord dzielą twoje trzy importy dziennie.

### Uwagi do aktualizacji

- Nowe ustawienie `KOFI_WIDGET` (domyślnie `realxkenny`): strona Ko-fi otwierana przez przycisk lub `off`, aby go usunąć. Gdy jest włączony, polityka bezpieczeństwa strony dopuszcza też skrypt, obrazy i panel darowizn Ko-fi (`storage.ko-fi.com`, `ko-fi.com`); przy `off` nie są dopuszczone wcale. Zaimportuj ponownie egg 2.0.39 w Pterodactyl, aby zobaczyć ustawienie na karcie Startup; bez tego obowiązuje wartość domyślna.

## [2.0.38] - 2026-12-13

### Ulepszenia

- **Konwerter kopii zapasowych baz pobiera każdą bazę**: automatyczna nauka eksportowała tylko trzy bazy co 30 minut, więc na zatłoczonym serwerze większość baz nigdy nie była odczytana. Teraz pobiera każdą bazę na serwerze i uczy się jej elementów, kontynuuje co kilka minut, aż nic nie zostanie, i pobiera każdą bazę ponownie 6 godzin po ostatnim odczycie, aby wychwycić zmienione bazy i aktualizacje gry. Świeżo postawiona baza zostaje zauważona w ciągu kilku minut zamiast czekać na następny przebieg. Każda baza jest wyuczana, gdy tylko dotrze jej pobranie, więc długi przebieg nigdy nie traci tego, czego już się nauczył.

### Poprawki

- **Konwersja bazy nie każe już „spróbować później” dla elementów już wyuczonych**: gdy pobrana baza miała elementy, których konwerter jeszcze nie wczytał, odczytywał twoją bazę z serwera, ale ponawiał konwersję tylko wtedy, gdy ten odczyt nauczył go czegoś nowego. Jeśli twoja baza została odczytana chwilę wcześniej, przez wcześniejszą próbę lub harmonogram, pomijał odczyt i odrzucał konwersję, choć znał już każdy element. Teraz zawsze ponawia z najnowszymi wyuczonymi elementami. Gdy elementów naprawdę brakuje, komunikat mówi, czy odczytał twoją bazę i tych elementów w niej nie ma (pobranie pochodzi z innej bazy albo baza się od tego czasu zmieniła), czy nie mógł teraz odczytać twojej bazy.

## [2.0.37] - 2026-12-12

### Ulepszenia

- **Informacje o wydaniach bota pojawiają się bez aktualizacji panelu**: gdy wychodzi nowa wersja bota, jej informacje pokazują się teraz na stronie **Changelog**, a bot ogłasza je na Discordzie, w ciągu około pięciu minut od dodania do repozytorium panelu, zamiast czekać na następne wydanie panelu. Od bota 2.0.29 informacje są dodawane automatycznie, gdy przejdą kontrole panelu. Panel odczytuje z GitHuba tylko plik z informacjami o bocie, nigdy nie pokazuje starszej kopii niż ta dołączona do niego i używa własnej kopii, gdy GitHub jest wolny lub niedostępny.

### Uwagi do aktualizacji

- Nowe ustawienie `BOT_CHANGELOG_LIVE` (domyślnie `true`). Ustaw `false`, aby pokazywać tylko informacje o bocie dołączone do każdego wydania panelu. Panel odczytuje publiczny plik `docs/changelog/bot.md` z gałęzi `main` tego repozytorium przez api.github.com najwyżej co pięć minut, używając `ROADMAP_GITHUB_TOKEN`, jeśli jest ustawiony. Zaimportuj ponownie egg 2.0.37 w Pterodactyl, aby zobaczyć ustawienie na karcie Startup; bez tego obowiązuje wartość domyślna.

## [2.0.36] - 2026-12-12

### Nowe funkcje

- **Śnieg na święta**: dopóki wiszą świąteczne lampki (od 1 do 30 grudnia, czas wschodni USA), na każdą stronę panelu pada delikatny śnieg w dwóch warstwach, które lekko dryfują. Nigdy nie przeszkadza: można przez niego klikać, leży pod menu i okienkami, i znika razem z lampkami 31 grudnia, gdy wchodzi wygląd noworoczny. Śniegu nie ma, jeśli urządzenie prosi o ograniczenie ruchu, ani przy drukowaniu.
- **Ślady czerwi na mapie na żywo**: każdy czerw zostawia teraz ślad z ostatnich pięciu minut, który z czasem blednie, więc widać, dokąd zmierza. Czerw, który zanurkował, zostawia przerywany ślad, aż ten zblednie. Kliknij czerwia, aby zobaczyć jego obecną prędkość i dystans śledzenia. Ślad buduje się od otwarcia mapy i zostaje, jeśli wyjdziesz z mapy i wrócisz w tej samej karcie.
- **Czerwie suną zamiast się teleportować**: czerwie poruszają się teraz płynnie po mapie między aktualizacjami zamiast skakać co dwie sekundy. Przy ograniczonym ruchu nadal poruszają się skokowo.
- **Przyprawa według sektorów na mapie Głębokiej Pustyni**: mapa Głębokiej Pustyni na żywo ma obok warstw nową listę **Spice by sector**. Pokazuje każdy sektor z aktywnymi teraz polami przyprawy i ile ma dużych, średnich i małych pól, najbogatszy najpierw, i aktualizuje się razem z mapą. Pozycje pochodzą z odkodowanych identyfikatorów pól z Console i nie zawsze są dokładne, dlatego lista idzie według sektorów. Bot może oznaczyć rolę, gdy zakwitnie nowe duże pole (bot 2.0.28, `SPICE_ALERT_ROLE_ID`); odczytuje nowy feed `GET /api/v1/bot/spice` (tylko identyfikatory aktywnych pól, sektory i rozmiary, z tego samego 30-sekundowego odczytu świata co portal).
- **Strony same się odświeżają**: rankingi PvP, czasu gry, przetworzonego lodu, najlepszych budowniczych i Galerii sław, a także Bazy, Pojazdy, Postać, Magazyn, Historia Landsraadu i Wyprawy odczytują teraz dane co minutę, gdy są otwarte, a Kalendarz społeczności i Wydarzenia społeczności co dwie minuty, tak jak już robił to Portal. Nowe liczby pojawiają się bez przeładowania strony, a to, co pisałeś lub miałeś otwarte, zostaje bez zmian. Karta w tle nie wysyła żądań i nadrabia, gdy tylko do niej wrócisz.
- **Bank gracza**: nowa strona **Bank** w sekcji **Assets**, gdzie możesz przechowywać Solari i przedmioty z postaci i odbierać je, kiedy chcesz. Wpłacaj Solari lub przedmioty z plecaka (część stosu albo cały stos) i wypłacaj je później; wyposażenie zachowuje jakość, zużycie i ulepszenia. Twoja postać musi być wylogowana podczas korzystania, bo inaczej gra nadpisałaby zmianę, a wypłacone przedmioty pojawiają się przy następnym wejściu. Każdy ruch jest sprawdzany z serwerem gry, nigdy nie jest wysyłany dwa razy, a wszystko, czego gra nie potwierdzi, czeka na administratora w **Solaris transfers** zamiast być zgadywane. Bank jest wyłączony, dopóki administrator go nie włączy.
- **Bank na Discordzie**: `/bank balance` bota pokazuje twoje przechowywane Solari, przedmioty i ostatnie przelewy, a `/bank withdraw` przenosi Solari lub przedmiot do twojej postaci, gdy jesteś wylogowany, z tymi samymi kontrolami co strona Bank. Wymaga bota 2.0.28.
- **Zgłaszanie graczy z Discorda**: członkowie mogą zgłaszać oszustów i griefujących ekipie na Discordzie (bot 2.0.28), z panelu zgłoszeń lub prawym kliknięciem na członka. Ekipa rozpatruje zgłoszenie na miejscu z zapisanym PvP zgłoszonej postaci, a zapisany werdykt (podjęto działanie, ostrzeżenie, nie złamano zasad, za mało dowodów lub duplikat) trafia do dziennika audytu jako **Player report**. Gdy zgłoszenie wskazywało członka Discorda, pojawia się też w jego historii na stronie Członkowie z wynikiem, notatką ekipy i osobą rozpatrującą. Zapisanie werdyktu nikogo nie karze; bany i wyciszenia pozostają osobnymi działaniami.
- **Handel z innymi graczami**: strona **Bank** ma nowy panel **Trade with another player**. Wybierz Solari i przedmioty ze swojego banku, utwórz wymianę i podaj jej jednorazowy kod drugiemu graczowi. Ten wpisuje kod, widzi dokładnie, co oferujesz, i wybiera, co daje w zamian, a wymiana kończy się dopiero, gdy zaakceptujesz jego stronę. Wszystko, co zaoferowano, jest zablokowane w każdym banku, dopóki wymiana się nie zakończy, nie zostanie anulowana lub nie wygaśnie po 24 godzinach, więc nie da się tego wypłacić ani zaoferować dwa razy, a każda strona może się wycofać do momentu twojej akceptacji. Wymiany przenoszą rzeczy między dwoma bankami bez dotykania gry, więc nikt nie musi się wylogowywać, a nic nie może zostać wysłane dwa razy ani zgubić się w połowie. Wymiany podlegają przełącznikowi banku.
- **Bank gildii**: nowa karta **Bank** w **My Guild** daje każdej gildii wspólny skarbiec na Solari i przedmioty. Każdy członek może przenieść do niego Solari lub przedmioty ze swojego banku, a Przywódca i Oficerowie gildii mogą z niego wypłacać do własnego banku. Członkowie proszą o to, czego potrzebują, prośbą, którą Przywódca lub Oficer zatwierdza (trafia od razu do banku członka) albo odrzuca z podaniem powodu. Każda wpłata, wypłata i zatwierdzona prośba trafia do dziennika, który pokazuje, kto co przeniósł, kiedy i dlaczego, aby cała gildia widziała, dokąd poszedł skarbiec. Wyposażenie zachowuje jakość, zużycie i ulepszenia również w banku gildii. Gildii nie da się rozwiązać, dopóki jej bank coś zawiera. Otwiera się i zamyka razem z bankiem gracza.

### Ulepszenia

- **Odliczanie do wtorkowego czyszczenia**: Głęboka Pustynia jest czyszczona dwa razy w tygodniu, więc karta **Field conditions** w Portalu odlicza teraz także do wtorkowego restartu serwera o 4:00 czasu wschodniego USA, który czyści ją drugi raz, obok cotygodniowego czyszczenia Głębokiej Pustyni.
- **Odliczanie do restartu na mapie**: wiersz statystyk mapy na żywo pokazuje teraz odliczanie do następnego codziennego restartu serwera o 4:00 czasu wschodniego USA, na Hagga Basin i na Głębokiej Pustyni. Przy wtorkowym restarcie informuje, że czyści on też Głęboką Pustynię. Bot może też oznaczyć rolę przed każdym restartem (bot 2.0.28).
- **Ustawienia dźwięku**: panel dźwięku jest szerszy i czytelniejszy. Przełączniki wyraźnie pokazują, czy są włączone, suwaki wypełniają się przy podgłaśnianiu, mikser głośności i ustawienia krupiera są w dwóch kolumnach, a wybór głosu krupiera pasuje do reszty panelu.
- **Kto wygrywa Landsraad**: karta Landsraadu pokazuje baner z rodem, który zdobył najwięcej rodów w tej kadencji, i z jaką przewagą. Zmienia się sam, gdy drugi ród obejmie prowadzenie, i informuje o remisie.
- **Save current settings as activity** jest teraz w wierszu **Your portal** razem z innymi przyciskami układu zamiast osobno nad nim.
- **Pojazdy**: zdjęcia pojazdów są większe na oświetlonej scenie, karty wypełniają cały wiersz bez pustego miejsca po nieparzystej liczbie pojazdów, paliwo jest w procentach z ilością w zbiorniku obok, pojazd z domyślną nazwą nie powtarza jej już poniżej, a właściciel jest obok **Plan a task**. Nagłówek strony podsumowuje flotę: pojazdy, średni stan i ile ma mało paliwa.
- **Paleta poleceń**: paleta Ctrl+K otwiera się blisko góry ekranu z jednym dużym polem wyszukiwania i grupuje cele według sekcji menu (Assets, World, Community itd.) z ikoną, jednowierszowym opisem i podmenu, w którym się znajdują. Nawigacja i Wyszukiwanie przedmiotów są w małym przełączniku obok tytułu, a klawisze do poruszania się, otwierania i zamykania są pokazane na dole zamiast akapitu pomocy.
- **Menu powiadomień i konta**: każdy wiersz zaczyna się teraz od tego samego kafelka z ikoną i jest tak samo wyrównany, **Character profile** dostaje opis jak inne wiersze, menu konta pokazuje na górze, kto jest zalogowany, a **Sign out** pasuje do wierszy powyżej.
- **Appearance studio**: motywy wyświetlają się jako karty z pełnym paskiem kolorów, po pięć w rzędzie na szerokich ekranach, przełączanie między biblioteką a własnymi kolorami to kontrolka segmentowa, zastosowany motyw ma znacznik, a panele mają łagodniej zaokrąglone rogi używane w całym panelu.
- **Server config**: każda grupa ustawień jest osobną kartą, a karty wypełniają stronę w dwóch kolumnach (trzech na ekranach ultraszerokich). Wartość każdego ustawienia jest tuż obok jego nazwy, zmienione ustawienia są wyróżnione z wartością domyślną pod spodem, a pasek wyszukiwania pokazuje, ile ustawień jest na liście i ile różni się od domyślnych.
- **Nowa scena logowania**: strona logowania ma nowe tło, oryginalny pustynny zmierzch z dwoma księżycami, skalnymi iglicami na tle zachodzącego słońca i ornitopterem w poświacie, narysowany dla Arrakis Control. Wypełnia ekrany ultraszerokie i utrzymuje księżyce w kadrze na telefonach.
- **Wspólne przykłady API bota są sprawdzane codziennie**: workflow Updater Sync porównuje teraz także przykłady kontraktu API bota w `tests/fixtures/bot-api/`, plik po pliku, z kopią w repozytorium bota, obok wspólnego updatera. Działa codziennie, przy pushach do `main` zmieniających którykolwiek folder i przy pull requestach, które ich dotyczą, i kończy się błędem, gdy kopie się różnią, więc panel i bot nie mogą już przechodzić swoich testów kontraktu, każde z innym kontraktem. Pull request przechodzi, dopóki otwarty pull request bota zawiera identyczną kopię. `npm run updater:sync:check` uruchamia to samo sprawdzenie lokalnie (dodaj `-- <bot-checkout>`, aby porównać z checkoutem).
- **Nieaktualne dane migają na żółto**: gdy ranking pokazuje starszy odczyt, a nowszy jest pobierany, jego znacznik stanu robi się żółty i miga (**Refreshing**, **Refresh delayed** lub **Cached**) zamiast stać szary, aby stare liczby nie uchodziły za aktualne. Wraca do stałego zielonego **Current**, gdy tylko dotrze nowy odczyt. Przy ograniczonym ruchu znacznik zostaje żółty, ale nie miga. Rankingi PvP, czasu gry, przetworzonego lodu i najlepszych budowniczych też pokazują teraz **Refreshing** zamiast **Current**, gdy ich odczyt jest nieaktualny.
- **Wiek w godzinach i dniach**: „Updated 768 minutes ago” brzmi teraz „Updated 12 hours 48 minutes ago”.
- **Rekordy lochów sprawdzane szybciej**: gdy nowszy odczyt lochów jest w drodze, strona sprawdza co minutę zamiast co pięć, więc nowe rekordy pojawiają się wkrótce po dotarciu.

### Poprawki

- **Show all zostaje na dole**: na stronie Postać otwarcie **Show all** pod Personalizacją pokazuje teraz całą listę w jednym kawałku z **Show less** pod spodem, zamiast wstawiać przycisk między pierwszy tuzin a resztę.
- **Bez uwagi o sektorach w Hagga Basin**: karta **Field conditions** w Portalu nie mówi już „Sector coordinates were not reported” dla Hagga Basin, która nie ma sektorów. Uwaga nadal pojawia się dla Głębokiej Pustyni, gdy brakuje jej sektorów.
- **Nazwy z Discorda z dwukropkiem**: na czacie na żywo wiadomość przekazana z Discorda przez kogoś, czyja nazwa wyświetlana zawiera dwukropek i spację (np. `Shai: Hulud`), pokazywała jako nazwę tylko część przed dwukropkiem, a resztę na początku wiadomości. Z botem 2.0.28 lub nowszym widać całą nazwę (`Shai:Hulud`), a wiadomość tak, jak została napisana. Wiadomości przekazane przez starsze boty nadal są dzielone na pierwszym dwukropku, bo sam wiersz nie odróżnia nazwy od wiadomości.
- **Ranking Solari zawieszony na „A refresh is on the way”**: pełne przejście Solari odczytuje co najmniej trzy trasy Console dla każdej postaci, więc na zatłoczonym serwerze mogło trwać znacznie dłużej niż jego trzyminutowe okno, a ranking mógł godzinami zapowiadać odświeżenie. Teraz przejście kończy się po dwóch minutach i zapisuje to, co odczytało; nieodwiedzone postacie zachowują ostatnie saldo, aż dotrze do nich kolejne przejście (kolejność jest za każdym razem tasowana, więc wszyscy są odwiedzeni w kilku przejściach). Postacie w grze są nadal odczytywane co 30 sekund. Odświeżenie oczekujące znacznie dłużej niż zwykle mówi teraz **Refresh delayed** zamiast je obiecywać.
- **Odświeżenie, które nigdy się nie kończy, zostaje porzucone**: każdy wspólny odczyt (rankingi, roadmapa, historia Landsraadu i inne), którego odświeżanie w tle nadal trwa po czterokrotności limitu czasu, zostaje porzucony, więc następne żądanie zaczyna nowe zamiast czekać w nieskończoność.

### Uwagi do aktualizacji

- **Bank gracza jest domyślnie wyłączony**: ustaw `BANK_ENABLED=true` (Pterodactyl: **Player Bank Enabled**), aby go otworzyć, po wypróbowaniu na serwerze testowym. Najpierw przeczytaj `docs/features/bank.md`. Wyposażenia, którego wiersz ekwipunku nie podaje ulepszeń, nie da się wpłacić.

## [2.0.35] - 2026-12-12

### Ulepszenia

- **Pasek adresu pokazuje tylko nazwę strony**: każda strona panelu pokazuje teraz w pasku adresu przeglądarki tylko adres witryny (`/`) zamiast własnego adresu strony, takiego jak `/vehicles` czy `/guild?tab=operations`. Odświeżenie otwiera stronę, na której byłeś, a przyciski Wstecz i Dalej przeglądarki nadal przechodzą przez odwiedzone strony. Stare linki i zakładki do strony nadal ją otwierają. Ponieważ adres strony nie jest już pokazywany, nie skopiujesz go z paska adresu, by go udostępnić; przyciski udostępniania na stronie (np. karty gracza i karty ratunkowe) nadal dają pełny link.
- **Porządniejsza strona Postaci**: panele rozkładają się teraz równo na dwie kolumny (trzy na ekranach ultraszerokich), więc jedna kolumna nie sięga już daleko poniżej drugiej. Personalizacja pokazuje pierwszy tuzin z **Show all** dla reszty, a etykiety Journey zaczynają się wielką literą (**Story**, **Codex**).
- **Scena awatara**: strona Postaci ma scenę portretu twojej postaci, gotową na model 3D twojej postaci z gry w założonym stroju w przyszłej aktualizacji. Do tego czasu pokazuje sylwetkę z imieniem, poziomem i gildią.
- **Czystsze siatki statystyk**: bloki takie jak **Vitals & progression**, **Survival** i **Combat & activity** leżą teraz w zaokrąglonych tackach obramowanych jak ich karta, bez jaśniejszego pasa, który wyglądał jak zabłąkany cień po prawej stronie.
- **Postęp, Zadania osobiste i widoki aktywności**: trzy karty podsumowania postępu dzielą jeden wiersz na szerokich ekranach, filtry zadań są razem w jednej tacce, a edytor widoków aktywności stawia listę widżetów obok skrzynki odbiorczej i filtrów zadań. Opcje menu, takie jak **All**, **Open** i **Task**, zaczynają się wielką literą.
- **Historia Landsraadu**: podsumowanie każdej kadencji wypełnia swój wiersz bez szarych bloków-wypełniaczy, pokazuje pasek postępu rozstrzygniętych rodów i wymienia rody za wyraźnym przełącznikiem **Houses**. Pula dekretów pokazuje pełne nazwy dekretów z kolorowymi znacznikami stanu, dekrety bez obrazka dostają symbol zwoju zamiast pustego pola, a pula zostaje w widoku podczas przewijania kadencji.
- **Pomoc graczom**: karty wolontariuszy i próśb są wyrównane, prośby o pomoc zajmują całą szerokość, kategorie zaczynają się wielką literą (**Getting started**), a stany próśb mają kolorowe znaczniki (bursztynowy, gdy otwarte, zielony w toku lub rozwiązane, czerwony po anulowaniu).
- **Wybór języka**: wybór języka w stopce ma trochę więcej miejsca i prostszą etykietę.

### Poprawki

- **Publikowanie prośby o pomoc**: po opublikowaniu formularz **Request help** się czyści, zamiast zachowywać tekst i pokazywać komunikat o błędzie nad kartami.
- **Dźwięki nawigacji**: od 2.0.34 nasłuchiwanie kliknięć w ustawieniach dźwięku mogło zatrzymywać się na linkach nawigacji panelu, więc dźwięk nawigacji nie grał.

### Uwagi do aktualizacji

- Mam nadzieję, że to ostatni push tej nocy ❤️

## [2.0.34] - 2026-12-12

### Ulepszenia

- **Nawigacja zostaje w panelu**: pasek boczny, górny pasek, menu, karty sekcji (np. karty gildii i Portalu) oraz wyniki palety poleceń nie oferują już opcji przeglądarki **Otwórz link w nowej karcie**, a kliknięcie środkowym przyciskiem lub przeciągnięcie nic nie robi. Kliknij lub naciśnij Enter, aby przechodzić między stronami jak dotąd. Linki wewnątrz stron, takie jak zaproszenie na Discorda czy linki GitHuba w roadmapie, pozostają zwykłymi linkami.
- **Bot 2.0.27 na stronie Bot releases**: kopia informacji o wydaniach bota w panelu zawiera teraz bota 2.0.27, więc jego informacje pokazują się w **Bot releases** i w ogłoszeniu wydania bota.

## [2.0.33] - 2026-12-12

### Ulepszenia

- **Kropki Na żywo i Online migają na zielono**: kropka przy znaczniku **Live** w Portalu, znacznik **Online** na karcie postaci, znacznik graczy **Online** na mapie na żywo i każdy inny zielony znacznik stanu (np. **Paid**, **Ready** czy **All clear**) delikatnie pulsują, aby od razu było widać, że są aktualne. Czerwone i bursztynowe znaczniki stoją w miejscu, a nic się nie rusza, jeśli urządzenie prosi o ograniczenie ruchu.
- **Czytelniejsze stany pusty i niedostępny**: gdy ranking lub lista nie ma jeszcze nic do pokazania albo konsola gry jest nieosiągalna, komunikat stoi teraz wyśrodkowany w karcie pod małym znacznikiem (czerwonym, gdy coś jest niedostępne), zamiast jednej linijki tekstu w pustym polu. Dotyczy to rankingów Solari, PvP, czasu gry, przetworzonego lodu, budowniczych i Galerii sław oraz innych list z tym samym komunikatem.
- **Portal jest adresem startowym**: Portal otwiera się teraz pod adresem głównym witryny (`/`) zamiast `/portal`. Stare linki `/portal`, zakładki i posty na Discordzie nadal działają i trafiają na adres główny. Niezalogowani odwiedzający są proszeni o zalogowanie i powrót do Portalu, a logowanie bez strony docelowej otwiera teraz od razu Portal zamiast przechodzić przez stary adres.
- **Linki zostają w tej samej karcie**: linki w panelu, w tym zaproszenie na Discorda, linki kalendarza, linki kart gracza i linki GitHuba w roadmapie, otwierają się teraz w tej samej karcie zamiast w nowej.
- **Porządniejsza strona Stan usług**: każda usługa ma własną kartę, a dni bez sprawdzeń to krótkie, blade kreski, więc dni z faktycznymi zapisami się wyróżniają. Puste historie gry i widoki kalendarza używają tego samego wyśrodkowanego stanu pustego co rankingi.
- **Więcej stron wypełnia się podczas ładowania**: **My guild**, **Community events**, **Progression** i **Solaris Exchange** pokazują tytuł od razu z zarysami w miejscu treści, a potem wypełniają się, gdy dociera każdy odczyt. Na Solaris Exchange tabele pojawiają się od razu, a twój portfel i ostatnie rundy ładują się same.

### Poprawki

- **Wolne API Console nie jest już pokazywane jako zdegradowane**: niektóre zapytania do API Console trwają zwykle 5–6 sekund, co strona **Service status** liczyła jako degradację i kolorowała na bursztynowo. Udana odpowiedź jest teraz pokazywana jako **Operational** z czasem obok, a sprawdzenie czeka do 20 sekund, zanim uzna Console za nieosiągalną. Wcześniejsze dni zachowują kolory, z którymi je zapisano.
- **Kropka znacznika Live znów jest zielona**: od 2.0.32 kropka przy znaczniku **Live** w Portalu była szara zamiast zielonej.

## [2.0.32] - 2026-12-12

### Ulepszenia

- **Online i offline na pierwszy rzut oka**: karta postaci w Portalu pokazuje twój stan jako znacznik, zielony, gdy jesteś online, i czerwony, gdy jesteś offline. Kafelek **Character** w **W skrócie** koloruje swój stan tak samo.

## [2.0.31] - 2026-12-12

### Ulepszenia

- **Prostszy panel Field conditions**: panel **Field conditions** w Portalu nie pokazuje już osobnej godziny **Last reading**, bo znacznik **Live** już mówi, jak świeży jest odczyt. Odliczanie **Deep Desert wipe in** i jego data stoją teraz wyśrodkowane we własnym polu z większym odliczaniem.

## [2.0.30] - 2026-12-12

### Ulepszenia

- **Strony wykorzystują cały ekran na szerokich i ultraszerokich monitorach**: górny pasek, karty sekcji i treść strony zajmują teraz całe miejsce obok paska bocznego przy każdej szerokości, z tymi samymi marginesami, zamiast kończyć się wcześniej i zostawiać pusty pas po prawej.
- **Mapa na żywo wypełnia ramkę na dużych ekranach**: ramka mapy zajmuje pełną szerokość strony, a mapa pokrywa ją od krawędzi do krawędzi. Na ekranach ultraszerokich ramka jest ograniczona do wysokości okna, więc nie wychodzi już poza dół; przeciągnij, aby zobaczyć resztę. Pełny ekran nadal pokazuje całą mapę.
- **Nowy baner Portalu**: pas za **Your world at a glance** to teraz szeroka scena pustyni o zmierzchu narysowana specjalnie dla niego, więc jest ostry na ekranach 2560 i 3440 pikseli zamiast rozciągać obraz logowania.
- **Porządniejszy formularz przesyłania baz**: etykiety i przycisk pliku w formularzu przesyłania baz używają tych samych stylów co reszta panelu.
- **Bot 2.0.26 na stronie Bot releases**: kopia informacji o wydaniach bota w panelu zawiera teraz bota 2.0.26, więc jego informacje pokazują się w **Bot releases** i w ogłoszeniu wydania bota.

## [2.0.29] - 2026-12-11

### Nowe funkcje

- **Bot może sprawdzić swoje role ekipy z panelem**: nowy feed tylko dla bota, `GET /api/v1/bot/staff-roles`, udostępnia identyfikatory ról Discorda stojące za poziomami właściciela, administratora i moderatora (nigdy identyfikatorów użytkowników-właścicieli ani uprawnień panelu). Bot 2.0.26 odczytuje go przy starcie i ostrzega, gdy któraś z jego ról ekipy nie daje dostępu do panelu.

### Ulepszenia

- **Jeden przewodnik po rolach ekipy dla bota i panelu**: **Administracja › Staff roles** pokazuje, jak sześć ról ekipy bota odpowiada trzem poziomom panelu, z przykładowym `.env` dla obu.

### Uwagi do aktualizacji

- Aby przypisać ekipę, dodaj `OWNER_ROLE_ID` bota do `OWNER_DISCORD_ROLE_IDS`, jego role głównego administratora i administratora do `ADMINISTRATOR_DISCORD_ROLE_IDS`, a role starszego moderatora i moderatora do `MODERATOR_DISCORD_ROLE_IDS`. Ekipa na okresie próbnym nie ma dostępu do panelu, chyba że ją dodasz. Zobacz `docs/administration/staff-roles.md`.

## [2.0.28] - 2026-12-11

### Nowe funkcje

- **Sprawdzanie klucza API Console na stronie administracji**: **Administracja › Konwerter kopii zapasowych baz** ma nowy panel **Console API key**, który wymienia trzy uprawnienia potrzebne kopiom zapasowym baz, oraz przycisk **Check the key**. Pyta Console o każde uprawnienie bez eksportowania ani importowania czegokolwiek i pokazuje, które są nadane, których brakuje i czy Console jest zbyt stara, by mieć tę trasę.

### Ulepszenia

- **Bardziej uporządkowana strona główna Portalu**: przełącznik **Hagga Basin** / **Deep Desert** to czytelna kontrolka z dwoma przyciskami, a karty **W skrócie** układają się na szerokich ekranach w jeden równy rząd. Pasek **Landsraadu** pokazuje jedno pole na każdy ród, więc kadencja bez rozstrzygniętych rodów wygląda jak puste pola, a **Szybkie akcje** mają teraz odstęp u góry i trzy wyrównane kolumny.
- **Czytelniejsza strona utrzymania baz**: **Informacje o bazach › Utrzymanie baz** ma nowy wygląd. Wykres wody każdej bazy zaczyna się teraz od obecnego poziomu, trendu zużycia i szacowanego czasu alertu, ma oś czasu i opisaną linię alertu oraz pokazuje czas i poziom odczytu po najechaniu, dotknięciu lub użyciu strzałek. Nieznane odczyty to dyskretny pas zamiast rzędów znaków zapytania, luki są zakreskowane, a baza bez przydatnego odczytu mówi o tym zamiast rysować pusty wykres. Skrzynka opieki nad bazą liczy ostrzeżenia według pilności, a **Odśwież odczyty** jest obok ustawienia wiadomości prywatnych na Discordzie.

### Poprawki

- **Odmowy podają dokładnie brakujące uprawnienie**: gdy Console odrzuca listę baz, eksport bazy lub import z HTTP 403, strona administracji i log podają teraz brakujące uprawnienie (na przykład `HTTP 403 (missing bases:export-backup)`) i mówią, jak ustawić klucz. Członkowie nadal widzą tylko, że importy nie są jeszcze dozwolone.
- **Starsza Console nie jest już zgłaszana jako brak uprawnienia**: Console, która nie zna trasy eksportu kopii zapasowych baz, też odpowiada 403. Ta odpowiedź mówi teraz „zaktualizuj Console” zamiast kazać zmienić klucz.
- **Aktualizacja egga w Pterodactyl 2.0**: aktualizator nie próbuje już importu eggów z Pelican na panelu Pterodactyl 2.0, który odpowiadał `405`. Teraz aktualizuje egg przez Admin API Pterodactyl 2.0, gdy `PTERODACTYL_CLIENT_KEY` należy do administratora root (albo z `PTERODACTYL_ADMIN_USER` i `PTERODACTYL_ADMIN_PASSWORD`), a w przeciwnym razie raz na wydanie podaje, jak zaimportować egg ręcznie.

### Uwagi do aktualizacji

- Klucz potrzebuje `bases:read` oprócz `bases:export-backup` i `bases:import-backup`. Lista **Custom** dla **Bases** nie dodaje `bases:read` sama, więc upewnij się, że nadal jest zaznaczone (przejście z Read+write zostawia je zaznaczone). Samo **Read+write** nigdy nie wystarcza. Następnie naciśnij **Check the key** w **Administracja › Konwerter kopii zapasowych baz**, aby to potwierdzić.

## [2.0.27] - 2026-12-09

### Poprawki

- **Konwerter kopii zapasowych baz mówi, dlaczego nie mógł się uczyć z bazy**: automatyczna nauka liczyła każdą próbowaną bazę jako nauczoną, nawet gdy Console odmówiła eksportu, więc **Administracja › Konwerter kopii zapasowych baz** mogła pokazywać „nauczono 3 z 37 baz”, choć niczego się nie nauczył. Teraz liczą się tylko bazy, które naprawdę trafiły do konwertera, a każda baza, której nie dało się wyeksportować, jest wymieniona z powodem (kluczowi API Console brakuje uprawnienia, baza nie ma właściciela, eksport trwał za długo lub był za duży, Console była nieosiągalna). Nieudana baza jest próbowana ponownie po 6 godzinach (po dniu, jeśli nie ma właściciela), zamiast blokować pozostałe, a **Ucz się z istniejącej bazy** też podaje powód.
- **Nauka z dużych baz**: eksporty dużych baz z pełnymi magazynami były ucinane przy 16 MiB i miały tylko 1 minutę. Teraz mogą mieć do 256 MiB i trwać do 5 minut.
- **Strona administracyjna pokazuje odpowiedź Console**: w **Administracja › Konwerter kopii baz** jest teraz **Co odpowiedziała Console**, ze statusem HTTP, kodem i komunikatem Console dla najnowszych nieudanych eksportów (także w logu), więc odmowę da się wyśledzić nawet wtedy, gdy klucz ma już właściwe uprawnienia.

### Uwagi do aktualizacji

- Console nigdy nie pozwala poziomowi Read ani Write dla **Bases** eksportować ani importować kopii zapasowych baz. W Console w **Settings › API keys** edytuj klucz panelu, ustaw **Bases** na **Custom** (zachowuje dotychczasowe uprawnienia) i zaznacz `bases:export-backup` oraz `bases:import-backup`. Przy następnym przebiegu nauka zacznie się od nowa z nowym licznikiem.

## [2.0.26] - 2026-12-09

### Poprawki

- **Węzły surowców znów widać na mapie Głębokiej Pustyni**: na mapie na żywo Głębokiej Pustyni węzły surowców i inne znaczniki były rysowane za terenem, więc nie dało się ich zobaczyć ani kliknąć. Teraz znaczniki na każdej mapie na żywo zawsze leżą nad terenem, siatką sektorów, strefami PvP, obszarami zagrożeń i konturami regionów, a otwarte okienko znacznika pozostaje nad znacznikami obok.

## [2.0.25] - 2026-12-09

### Nowe funkcje

- **Konwerter kopii zapasowych baz uczy się sam**: nikt nie musi już ręcznie uczyć konwertera nowych elementów budowli. Co 30 minut panel eksportuje z Console kilka baz, najpierw te, z których jeszcze się nie uczył, potem te, z których uczył się najdawniej, i poznaje nowe typy elementów i obiektów oraz aktualną wersję gry. Gdy konwertujesz bazę z elementami, których jeszcze nie zna, od razu uczy się ich z twojej bazy i próbuje ponownie, a gdy gra została zaktualizowana i serwer odrzuca import dla starej wersji, poznaje nową wersję z istniejącej bazy i wysyła import jeszcze raz. **Administracja › Konwerter kopii zapasowych baz** pokazuje, z ilu baz się uczył i jakie typy doszły ostatnio; ręczna nauka z jednej bazy nadal tam działa.
- **Prześlij prawdziwą kopię zapasową bazy i zachowaj skrzynie**: **Kopie zapasowe baz** przyjmują teraz także plik kopii zapasowej bazy (`…_base-backup_….json`), nie tylko pobraną bazę. Baza jest odbudowywana z elementów i pozycji z kopii, a skrzynie magazynowe, cysterny i wszystkie inne pojemniki są stawiane ponownie, ale puste, więc żadne przedmioty nigdy nie są kopiowane. Ponieważ kopia je zapisuje, totem jest zwrócony we właściwą stronę, a roszczenie terenu zachowuje swój pierwotny środek. Do panelu trafia tylko układ, więc nawet kopia pełna przedmiotów przesyła się szybko.
- **Większe bazy**: przyjmowane są pobrane bazy i kopie zapasowe do 64 MiB (wcześniej 8 MiB), a baza może mieć do 50 000 elementów budowli i 10 000 postawionych obiektów. Odbudowaną kopię większą niż limit importu serwera wynoszący 32 MiB nadal można pobrać.

### Uwagi do aktualizacji

- `BASE_BACKUP_AUTO_LEARN_MINUTES` (domyślnie `30`, `0` wyłącza harmonogram) ustala, jak często konwerter się uczy. Do nauki klucz API Console potrzebuje `bases:export-backup`, tak jak przy nauce ręcznej.

## [2.0.24] - 2026-12-08

### Nowe funkcje

- **Arrakeen i Harko Village wyglądają jak pozostałe mapy na żywo**: mapy Social Hubów używają teraz tego samego układu co Kotlina Hagga, Głęboka Pustynia i Polar Sink. Otwierają się z wierszem tytułu **Live map**, przełącznikiem **Auto-refresh** i **Refresh**, przyciskami **Map view** dla każdej mapy oraz wierszem **Overview** z liczbą widocznych znaczników, liczbą punktów zainteresowania huba, powiększeniem i informacją, czy twoja postać jest w hubie. Obok mapy **Search map** wyszukuje sprzedawców, trenerów, miejsca i kontrakty po nazwie, a **Layers** wymienia twoją postać oraz **Locations**, **Services and trainers** i **Contracts** huba, każdą z liczbą, ikoną i polem wyboru (wybory są zapamiętywane dla każdej mapy). Kontrakty są na początku ukryte, by hub był czytelny; zaznacz je w **Layers**, by je pokazać. Nad mapą są przyciski **Zoom in**, **Zoom out** i **Fit map** oraz suwak powiększenia; przeciągnij, aby przesunąć, i użyj kółka myszy, aby powiększyć. Sprzedawcy, Bank Gildii, Giełda CHOAM, Konsulat Imperialny, Dojo Duncana, taksówka i przedstawiciele rodów używają teraz ikon map z RedBlink Console, twoja postać tej samej ikony gracza co na innych mapach, a najechanie lub kliknięcie znacznika otwiera to samo okienko co na mapach na żywo.
- **Lżejsze obrazy przedmiotów z najnowszej RedBlink Console**: każdy obraz przedmiotu (2504) odświeżono z RedBlink Console v1.4.76, która dostarcza je jako obrazy 256-kolorowe. Wyglądają tak samo, ale zajmują teraz około 32 MB zamiast 112 MB, więc strony magazynu, rynku i postaci szybciej ładują obrazy, a pobieranie panelu jest mniejsze o około 80 MB.
- **Zaplecza moderatora, administratora i właściciela**: personel ma teraz trzy poziomy, właściciel, administrator i moderator, a wyższy poziom ma wszystkie narzędzia niższych. Personel widzi nową sekcję **Staff** na dole paska bocznego (i w menu na telefonie) z **Moderation**, **Administration** i **Owner**, każdą ze swoimi stronami jako kartami. Dostęp jest nadal sprawdzany z Discordem przy każdej stronie i akcji, a wszystko, co zmienia czyjś dostęp, najpierw prosi o potwierdzenie, że to ty (świeże logowanie lub kod z aplikacji uwierzytelniającej). Każda akcja personelu trafia do dziennika audytu.
- **Zaplecze moderacji**: moderatorzy dostają panel z członkami wyciszonymi lub zbanowanymi, ostatnią aktywnością personelu i konfiguracją dwuetapową, obok Moderator cases i Marketplace moderation. Nowa strona **Members** wyszukuje członka po ID użytkownika Discorda i pokazuje jego nazwę na serwerze, poziom personelu, czy ma konto w panelu i jego dostęp. Moderatorzy mogą prowadzić prywatne notatki personelu o członku, **wyciszyć go w panelu** od 1 godziny do 7 dni z powodem, zdjąć wyciszenie lub **wylogować go wszędzie**. Wyciszenie od razu wylogowuje członka i blokuje logowanie do końca; nigdy nie dotyka Discorda ani gry. Personel może działać tylko wobec członków poniżej własnego poziomu.
- **Pełniejsze zaplecze administracji**: administratorzy mają wszystko, co moderatorzy, plus **Site controls**: baner ogłoszenia u góry każdej strony (informacja lub ostrzeżenie, widoczny do usunięcia lub od 1 godziny do 1 tygodnia) oraz **tryb konserwacji**, który pokazuje członkom twoją wiadomość zamiast stron po zalogowaniu, podczas gdy personel dalej pracuje. Przeszukiwalna strona **Audit log** filtruje logowania, odmowy i akcje personelu według zdarzenia, członka i wyniku, a administratorzy mogą **zbanować** członka w panelu bez daty końca. Health, przelewy Solaris, nagrody tygodniowe, konwerter kopii baz i kopie zapasowe Redis są teraz kartami w tej samej sekcji.
- **Zaplecze właściciela**: właściciele mają wszystko, co administratorzy, plus panel, kto jest w personelu, z wynikiem bezpieczeństwa, stronę **Staff** do nadawania i odbierania dostępu moderatora i administratora panelu członkowi bez roli na Discordzie oraz stronę **Security**, by wymagać aplikacji uwierzytelniającej przy każdej akcji personelu, włączyć **awaryjną blokadę** narzędzi personelu (do odblokowania dostęp mają tylko właściciele), wylogować cały personel nadany w panelu i pobrać dziennik audytu.
- **Panele personelu**: strony Moderation, Administration i Owner otwierają się pełnym panelem w stylu Console. **Panel Moderatora** pokazuje otwarte, nieprzypisane i najstarsze sprawy, nowe sprawy w tym tygodniu, członków z ograniczeniami, ukryte oferty, kolejkę spraw (od najstarszych), otwarte sprawy według typu, 14-dniowy wykres nowych spraw i aktywności personelu oraz ostatnie akcje personelu. **Panel Admina** dodaje graczy online teraz ze szczytami dzisiejszymi i z tego tygodnia oraz wykresem 24-godzinnym, każdy test statusu usług z 30-dniową dostępnością, ostatnie zmiany statusu, czy bot się zgłasza, logowania i odmowy na godzinę, przekrój zdarzeń audytu, pamięć panelu, opóźnienie pętli zdarzeń, błędy usług zewnętrznych i procesy w tle, Solaris w obiegu z najbogatszymi postaciami oraz ile przelewów i nagród tygodniowych czeka na administratora. **Panel Właściciela** dodaje wynik bezpieczeństwa na 100 z listą rzeczy do poprawy, skład personelu (i czy każda osoba jest wciąż na serwerze Discord), role personelu według poziomu, aktywność personelu dziennie i na osobę, odrzucone akcje personelu oraz które opcjonalne funkcje są włączone (nigdy ich wartości). Każdy panel kończy się skrótami do wszystkich narzędzi twojego poziomu, a jego karta w pasku bocznym nazywa się teraz **Dashboard**. Wolne lub niedostępne źródło pokazuje notatkę zamiast wstrzymywać stronę.
- **Liczby z bota na panelach personelu**: z botem 2.0.24 **Panel Moderatora** pokazuje otwarte i nieprzejęte zgłoszenia na Discordzie, zgłoszenia dziennie i według kategorii, medianę czasu zamknięcia, złapanych przez honeypot i oczekujące podania do personelu. **Panel Admina** pokazuje członków Discorda i ilu jest online, zarchiwizowane wiadomości dziennie, otwarte zgłoszenia, sugestie, trwające giveawaye, członków z poziomami, oczekujące przypomnienia i prywatne pokoje głosowe. Bot wysyła tylko liczby, co 5 minut, na nową trasę API bota `POST /api/v1/bot/stats` (ten sam `BOT_API_TOKEN` co jego meldunek). Panel informuje, gdy bot jeszcze ich nie wysłał lub przestał.
- **Osiągnięcia z gry**: bot może pokazać członkowi jego przejścia lochów i poziomy specjalizacji.
- **Twój tydzień**: jedna strona z tym, co udało Ci się ukończyć i co przed Tobą.
- **Listy członków gildii**: bot może utrzymywać listę członków każdej gildii na kanale Discorda.
- **Raport zasobów**: bot może zapisywać użycie pamięci, procesora i dysku do planowania hostingu.
- **Podsumowanie sezonu**: Twój poziom, punkty i nagrody po zakończeniu sezonu.
- **`/unwrapped`**: bot może pokazać członkowi jego własny rok.
- **Teraz na żywo**: zobacz, którzy członkowie społeczności nadają na Twitchu.
- **Oceny baz**: członkowie oceniają udostępnione bazy od jednej do pięciu gwiazdek.
- **Galeria wydarzeń**: zatwierdzone zdjęcia z wydarzeń w jednym miejscu.
- **Opieka nad bazą sprawdza się sama**: nie musisz już otwierać **Base upkeep**, żeby był aktualny. Panel sam sprawdza mniej więcej co 30 minut wodę i czas pracy generatora w bazach każdego zalogowanego członka, więc skrzynka opieki jest gotowa od razu po otwarciu (naciśnij **Refresh readings**, by uzyskać odczyt teraz), a wykres historii wody uzupełnia się także między wizytami. Jeśli woda lub czas pracy generatora w bazie spadnie do twojego progu (10% wody i 24 godziny generatora albo twoje własne progi z **Base plans**), bot Discorda wysyła ci jedną DM z informacją, która baza potrzebuje wody lub paliwa i kiedy generator prawdopodobnie się wyczerpie, oraz jeszcze jedną, gdy sytuacja stanie się krytyczna. Nic się nie powtarza, dopóki baza nie zostanie uzupełniona. Odznacz **Send me a Discord DM when water or generator runtime gets low** w skrzynce opieki, aby wyłączyć te wiadomości.
- **Alerty cen rynkowych przez DM na Discordzie**: alerty cenowe z listy obserwowanych w **Market planner** nie czekają już, aż sprawdzisz oferty. Panel mniej więcej co 10 minut sprawdza najniższą cenę ofertową każdego obserwowanego przedmiotu, a gdy spadnie ona do twojego dolnego alertu lub wzrośnie do górnego, bot Discorda wysyła ci jedną DM z przedmiotem, ceną i twoim alertem. Każde przekroczenie to jedna DM (cena musi wrócić do twojego zakresu przed następnym) i nadal obowiązuje czas odnowienia obserwacji. Odznacz **Send me a Discord DM when a watched price crosses my alert** na liście obserwowanych, aby je wyłączyć.
- **Osiągnięcia z gry**: bot może pokazać członkowi jego przejścia lochów i poziomy specjalizacji.
- **Twój tydzień**: jedna strona z tym, co udało Ci się ukończyć i co przed Tobą.
- **Listy członków gildii**: bot może utrzymywać listę członków każdej gildii na kanale Discorda.
- **Raport zasobów**: bot może zapisywać użycie pamięci, procesora i dysku do planowania hostingu.
- **Podsumowanie sezonu**: Twój poziom, punkty i nagrody po zakończeniu sezonu.
- **`/unwrapped`**: bot może pokazać członkowi jego własny rok.
- **Teraz na żywo**: zobacz, którzy członkowie społeczności nadają na Twitchu.
- **Oceny baz**: członkowie oceniają udostępnione bazy od jednej do pięciu gwiazdek.
- **Galeria wydarzeń**: zatwierdzone zdjęcia z wydarzeń w jednym miejscu.
- **Twoje bazy na Discordzie z `/base`**: nowa komenda bota `/base` pokazuje wodę w każdej z twoich baz, kiedy prawdopodobnie się skończy i kiedy skończy się paliwo w generatorze, na podstawie tych samych odczytów co **Base upkeep**.
- **Schludniejszy górny pasek**: na komputerze pasek nad każdą stroną jest teraz osobnym panelem Console, z taką samą ramką, narożnikami i wypełnieniem jak panel strony pod nim oraz krótkim bursztynowym akcentem na górnej krawędzi. Pokazuje ikonę strony z paska bocznego w kafelku, nazywa sekcję paska bocznego i bieżącą stronę (na przykład **World / Base Marketplace**) wraz z jednozdaniowym opisem tej strony zamiast tej samej linii wszędzie, a panel strony poniżej nie powtarza już nazwy sekcji. Świąteczne lampki wiszą z dolnej krawędzi paska. Przyciski dźwięku, kolorów, ⌘K, powiadomień i konta tworzą teraz jeden rząd dopasowanych przycisków z ramką i fioletową poświatą po najechaniu jak w pasku bocznym. Na Portalu linki Quick actions są zwykłymi przyciskami Console zamiast podkreślonych linków, małe etykiety używają tego samego stylu nagłówków co reszta strony, a **Save current settings as activity** ma więcej miejsca nad paskiem układu. Tło i ramka paska bocznego ciągną się teraz przez całą długość długich stron.
- **Noworoczny wygląd**: po zdjęciu świątecznych lampek panel sam zakłada noworoczny wygląd od 31 grudnia do 2 stycznia (czasu wschodniego USA): złotą girlandę ze złotymi i szampańskimi bombkami wzdłuż górnego paska, srebrne, złote i fioletowe iskrzące się konfetti pod nim, ciepłą złotą poświatę w pasku i złotą etykietę wersji w pasku bocznym. Podobnie jak lampki to czysty CSS, który migocze tylko wtedy, gdy twoje urządzenie pozwala na animacje.
- **Ustawienia serwera dla bota Discorda**: panel informacji o serwerze bota Discorda może teraz śledzić prawdziwe ustawienia serwera. Nowy kanał danych dla bota, `GET /api/v1/bot/server-config` (token bota, 30 na minutę), daje botowi ten sam odczyt co strona **Server config**: ustawienia serwera oraz linie `Game.ini` / `Engine.ini` potrzebne graczom, bez haseł, tokenów, adresów i portów. W samym panelu nic się nie zmienia.
- **Wydarzenia społeczności na Discordzie i w twoim kalendarzu**: post na Discordzie opublikowanego wydarzenia ma teraz przyciski **Join**, **Leave** i **My status**, więc członkowie mogą zapisać się bezpośrednio na Discordzie. Kliknięcie Join zajmuje to samo miejsce co **Register for event** w panelu (te same 100 miejsc i lista rezerwowa), a post pokazuje, ile osób idzie i czeka, aktualizując się w ciągu minuty. Przyciski znikają, gdy wydarzenie się zacznie. Post i każde wydarzenie w **Community events** mają też linki **Google Calendar** i **Apple / Outlook (.ics)**, a **Community events** i **Community calendar** mają wiersz **Subscribe**: dodaj raz kanał kalendarza w Kalendarzu Google, Kalendarzu Apple lub Outlooku, a każde opublikowane wydarzenie pojawi się tam i będzie aktualne. Kanał zawiera tylko opublikowane wydarzenia z datą, nigdy listę zapisanych. Zapisani członkowie nadal dostają od bota przypomnienia DM przed startem (`EVENT_REMINDER_MINUTES`), a bot może ich teraz także oznaczyć na kanale.
- **Znajdź członka po nazwie lub postaci, z jedną historią**: strona **Members** w Moderation wyszukuje teraz po nazwie na Discordzie, nazwie postaci w grze lub ID użytkownika Discorda i wymienia każde trafienie z postacią i czasem, kiedy panel ostatnio go widział. Otwarcie członka pokazuje jedną historię, od najnowszych, łączącą moderację Discorda (bany, odbanowania, wyrzucenia, wyciszenia i blokady AutoMod, wysyłane przez bota 2.0.24 niezależnie od wykonawcy), akcje personelu w panelu wobec niego, notatki personelu i datę utworzenia konta, z filtrem według źródła. Moderatorzy widzą te same wpisy, które już mogą czytać w dzienniku audytu. Moderacja Discorda trafia do panelu nową trasą API bota `POST /api/v1/bot/moderation-events` (ten sam `BOT_API_TOKEN` co inne trasy bota) i jest przechowywana przez rok, do 100 wpisów na członka.
- **Publiczne karty gracza**: w **Privacy** możesz teraz włączyć publiczną kartę połączonej postaci z twoimi pozycjami w Solaris, PvP, czasie gry, Processed Ice i budowaniu baz oraz zwycięstwami i miejscami na podium w Hall of fame. Wybierasz, które części pokazuje (Processed Ice i budowanie baz są na początku ukryte), i dostajesz trudny do odgadnięcia link, który możesz skopiować, zamienić na nowy (stary przestaje działać) lub wyłączyć w dowolnej chwili. Wklejony na Discordzie lub gdzie indziej link pokazuje obrazek podglądu karty. Karta nigdy nie pokazuje twojej nazwy na Discordzie, baz ani tego, gdzie jesteś, jest ukryta przed wyszukiwarkami i pokazuje tylko liczby, które rankingi już odczytały, więc jej otwarcie nigdy nie spowalnia serwera gry.
- **DM od bota w twoim języku**: przypomnienia, DM o utrzymaniu i alerty rynkowe od bota używają teraz języka wybranego w panelu, więc przychodzą w twoim języku, choć Discord nie podaje botowi twojego języka w DM.
- **Ostatnie dane zamiast pustych pól**: gdy serwer gry działa wolno lub nie odpowiada, strony Portal, Postać, Magazyn, Base Info, Postępy, Gildia, Rynek i Flota nadal pokazują ostatnie dane widziane przez panel, z **Showing the last data we saw · as of** i godziną, zamiast pustego pola „niedostępne”. Każda strona, która nadal nie może się wczytać, pokazuje, co poszło nie tak, z przyciskiem **Retry**, który przeładowuje tylko tę stronę.
- **Wygodniej na telefonie**: rzędy kart (Base Info, Rankingi, Map view i pozostałe) mieszczą się teraz w jednej linii przewijanej w bok, z otwartą kartą w widoku i delikatnym zanikaniem tam, gdzie ukryte są kolejne karty. Menu na telefonie wymienia teraz najpierw strony, a **Search** i **Themes** pod nimi.
- **Rynek jako tabela z trendami cen**: Rynek to teraz prawdziwa tabela z obrazem, nazwą i klasą każdego przedmiotu, najniższą ceną ofertową, 7-dniową linią trendu ze zmianą w procentach, jednostkami i zleceniami oraz przyciskiem **Plan**. Panel zapisuje ceny co 10 minut, więc trendy wypełniają się przez pierwsze dni; do tego czasu wiersz pokazuje **Not enough readings yet**.
- **Portal zaczyna od tego, co ważne**: Portal zaczyna się teraz wierszem **At a glance**: twoja postać i poziom, twoje Solari, baza, w której najszybciej skończy się woda lub generator, odliczanie do następnej burzy Coriolisa i ilu graczy jest teraz online. Przypięte cele, twoje widżety i Quick actions są poniżej.
- **Tytuły w górnym pasku wszędzie**: **Actionable inbox**, **Landsraad history**, gry kasyna i każda strona Moderation, Administration i Owner pokazują teraz w górnym pasku swoją sekcję, nazwę strony i jednozdaniowy opis (na przykład **Moderation / Cases**), jak reszta panelu.
- **Krótsze strony narzędzi z formularzami w okienkach**: w **Expeditions** (zakładki, trasy, dziennik i karty ratunkowe) oraz **Market planner** (obserwuj przedmiot, koszyk, projekty i zapisane filtry) formularze dodawania otwierają się teraz w okienku z jednego przycisku i zamykają po zapisaniu, więc listy są na pierwszym miejscu. **Storage**, **Privacy** i **Personal data** mają krótsze wstępy, a objaśnienie w Personal data można zwinąć. Link **Plan** z Rynku nadal od razu otwiera formularz obserwacji.
- **Jasny komunikat o terenie Głębokiej Pustyni**: podczas ładowania cieniowanego terenu Głębokiej Pustyni mapa pokazuje teraz **Loading Deep Desert terrain…**, a jeśli przeglądarka nie może go narysować (brak WebGL2), pokazuje **Showing the flat map: terrain unavailable**, zamiast po cichu wyświetlać płaski obraz piasku.

### Uwagi do aktualizacji

- Aby korzystać z zaplecza właściciela, ustaw `OWNER_DISCORD_USER_IDS` na swoje ID użytkownika Discorda (kilku właścicieli oddziel przecinkami) i/lub `OWNER_DISCORD_ROLE_IDS` na rolę właściciela. `MODERATOR_DISCORD_ROLE_IDS` i `ADMINISTRATOR_DISCORD_ROLE_IDS` działają jak wcześniej; administratorzy mają teraz także narzędzia moderatora. Zaimportuj ponownie egg 2.0.24 w Pterodactylu, aby zobaczyć dwie nowe zmienne właściciela. Wszystko pozostaje wyłączone, dopóki nie ustawisz co najmniej jednej z nich.
- `HOLIDAY_THEME` wybiera teraz między dwoma wyglądami: `auto` (domyślnie) pokazuje świąteczne lampki od 1 do 30 grudnia i noworoczny wygląd od 31 grudnia do 2 stycznia, czasu wschodniego USA. `christmas` lub `new-year` wymuszają jeden wygląd przez cały rok, `on` pokazuje ten, który akurat obowiązuje (poza sezonem świąteczny), a `off` wyłącza oba. Zaimportuj ponownie egg 2.0.24 w Pterodactylu, aby wybrać nowe wartości z listy.
- Zapisy na wydarzenia na Discordzie wymagają bota 2.0.24, `DISCORD_BOT_TOKEN` i `COMMUNITY_EVENTS_CHANNEL_ID` w panelu (post jest wysyłany z tokenem bota, aby bot odpowiadał na jego przyciski) oraz `BOT_API_TOKEN` w panelu z pasującym `DASHBOARD_API_TOKEN` w bocie. Aby przed wydarzeniem oznaczać zapisanych członków także na kanale, ustaw `EVENT_REMINDER_CHANNEL_ID` na ten kanał (zaimportuj ponownie egg 2.0.24 w Pterodactylu, aby ją zobaczyć). Kanał kalendarza jest pod `https://<your dashboard>/api/v2/events/calendar.ics` i nie wymaga logowania.
- Aby moderacja Discorda pojawiała się w historii członków, uruchom bota 2.0.24 i nadaj mu uprawnienie **View Audit Log**. Bez niego historia członków pokazuje tylko akcje i notatki z panelu.

## [2.0.23] - 2026-12-08

### Nowe funkcje

- **Nowy wygląd pasujący do Konsoli RedBlink**: każda strona używa teraz tego samego spokojnego, płaskiego stylu co konsola serwera RedBlink. Karty i panele są płaskie, z cienkimi obramowaniami i małymi zaokrągleniami, tytuły stron i nagłówki sekcji są czytelniejsze, przyciski mają pełny kolor przyprawowej pomarańczy z jasnym tekstem, a tło ma jedną miękką, ciepłą poświatę w górnym rogu. Wybrane przez Ciebie kolory, własne motywy kolorów i świąteczne lampki nadal działają.
- **Nawigacja w pasku bocznym**: na ekranach komputerów (od 1280 pikseli szerokości) panel jest ułożony jak Konsola. Pasek boczny na całą wysokość po lewej ma u góry nazwę Arrakis Control i wersję, a pod nią każdą stronę jako obramowany przycisk pod nagłówkiem wielkimi literami jej kategorii (Assets, World, Community, Leaderboards, Casino i Personal), z wyróżnioną bieżącą stroną. Pasek nad stroną podaje nazwę bieżącej strony i zachowuje powiadomienia oraz menu konta, a każda strona znajduje się w jednym dużym panelu. Telefony i mniejsze ekrany zachowują wysuwane menu.
- **Mapa na żywo ułożona jak w Konsoli**: mapy Niecki Hagga, Głębokiej Pustyni i Polar Sink otwierają się teraz z wierszem tytułu **Live map** z Konsoli i przełącznikiem **Auto-refresh** (domyślnie włączony; wyłącz go, aby mapa stała w miejscu, aż naciśniesz **Refresh**). Pole **Map view** ma przyciski do przełączania między trzema mapami, wybór **Partition**, gdy dane w czasie rzeczywistym mają więcej niż jedną instancję, oraz wiersz **Overview** pokazujący, ile znaczników jest widocznych, ile jest w obrębie mapy, powiększenie, czy czas rzeczywisty jest włączony, układ Głębokiej Pustyni i odliczanie do Coriolisa. Obok mapy pole **Search map** znajduje graczy, bazy i pojazdy po nazwie lub właścicielu, a lista **Layers** grupuje warstwy w **Spice & Resources** i **World**, każdą z liczbą, ikoną na mapie, polem wyboru i **+** do pokazania podtypów. Zaznaczenie pola grupy pokazuje lub ukrywa całą grupę naraz. Nad mapą są przyciski **Zoom in**, **Zoom out** i **Fit map**, suwak powiększenia i przypomnienie, że przeciągasz, aby przesuwać, a kółkiem myszy powiększasz. Wybór warstw jest zapamiętywany dla każdej mapy.
- **Znaczniki i okienka mapy jak w Konsoli**: każdy znacznik na mapach na żywo używa teraz ikon i sygnałów Konsoli: tych samych odznak pól przyprawy, ikon surowców i punktów zainteresowania, ikon handlarzy i przedstawicieli rodów, kropek graczy i etykiet LIVE dla znaczników w czasie rzeczywistym. Najedź na znacznik, aby zobaczyć podgląd jego okienka, albo kliknij, aby pozostało otwarte. Okienko pokazuje nazwę i rodzaj, listę **Found here** z obrazkiem każdego przedmiotu dla miejsc takich jak jaskinie, wraki i punkty handlowe, właściciela baz i pojazdów, mapę i instancję, sektor i pozycję, z linkiem do Holdings lub Vehicles dla Twoich baz i pojazdów. Kliknij mapę lub **×**, aby je zamknąć.
- **Regiony i strefy zagrożenia w Niecce Hagga**: warstwa **Regions** rysuje teraz nazwane regiony Niecki Hagga (jak wcześniej na Polar Sink) z przerywanymi granicami i etykietami z Konsoli, a strefy zagrożenia z gry (niskie i wysokie promieniowanie, bębniący piasek i ruchome piaski) są rysowane jako zacienione obszary, które możesz włączać i wyłączać w **Layers**, zamiast pojedynczych pinezek.
- **Nowy obraz mapy Niecki Hagga**: Niecka Hagga używa nowszego, ostrzejszego obrazu mapy z Konsoli RedBlink, z pełnymi szczegółami po przybliżeniu.
- **Jeden wpis Live map i brak strony głównej**: pasek boczny ma jeden wpis **Live map** zamiast pięciu linków do map; użyj przycisków **Map view** na mapie, aby przełączać między Niecką Hagga, Głęboką Pustynią, Polar Sink, Arrakeen i Harko Village. **Base Marketplace** i **Share a base** to teraz również jeden wpis, z kartami **Browse bases** i **Share a base** u góry strony. Strony głównej już nie ma: otwarcie panelu prosi o zalogowanie, jeśli nie jesteś zalogowany, a potem prowadzi prosto do Portalu. Nazwa Arrakis Control w pasku bocznym i górnym pasku również prowadzi do Portalu.
- **Nasza własna strona statusu usług**: raport hostingu HetrixTools zniknął. **Service status** pokazuje teraz tablicę na żywo, którą panel sam sprawdza raz na minutę: serwer gry, każdy serwer mapy, bazę danych gry, RabbitMQ, router czatu gry, Director, bramę serwera, listę serwerów Funcom, API Konsoli i strumień mapy na żywo, a także panel, Redis, bota Discord, bazę danych bota, mostek czatu Discorda i odtwarzacz muzyki. Każdy wiersz mówi, czy usługa działa, działa z problemami, nie działa lub nie jest skonfigurowana, z krótkim powodem, i ma pasek dla każdego z ostatnich 90 dni (30 na telefonie) oraz dostępność. Baner u góry podsumowuje całość, a lista **Recent status changes** pokazuje, kiedy coś przestało działać lub wróciło. Strona odświeża się co minutę, dopóki jest otwarta.
- **Aktualizacje Dune Docker instalują się same**: skieruj webhook **Generic JSON** Konsoli RedBlink (Updates: Game update available i Console update available) na panel, a gdy Konsola znajdzie nowy build gry lub nowe wydanie Dune Docker, panel każe Konsoli od razu je zainstalować, zamiast czekać, aż ktoś naciśnie Update. Każda wiadomość musi mieć podpis Konsoli, stare lub powtórzone wiadomości są ignorowane, a każda wersja jest instalowana raz. Aktualizacja gry podąża za kolejką restartów Konsoli, więc gracze online dostają jej odliczanie, gdy kolejka jest włączona.
- **Strona Server config**: nowa sekcja **Server** w pasku bocznym ma stronę **Server config**, która pokazuje, jak skonfigurowany jest serwer, odczytywane na żywo z serwera co kilka minut: ustawienia serwera, takie jak czerwie, burze, pojazdy na gracza i mnożniki wydobycia, oraz ustawienia rozgrywki, takie jak wytrzymałość, budowanie i magazynowanie, każde z wartością domyślną i etykietą **Changed**, gdy serwer się różni. Możesz przeszukiwać ustawienia lub pokazać tylko zmienione. Pod nimi **Your game files** pokazuje dokładne linie, których potrzebują Twoje własne Game.ini i Engine.ini, z przyciskiem **Copy**. Hasła, porty i inne prywatne wartości nigdy nie są pokazywane. Changelog, Roadmap i Service status przeniesiono do tej samej sekcji.
- **Krótszy pasek boczny z kartami**: powiązane strony są teraz jednym wpisem w pasku bocznym, ze stronami jako kartami u góry: **Base Info** (Holdings, Base upkeep, Base Storage), **Fleet** (Vehicles, Expeditions), **Rankings** (wszystkie rankingi), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile** i **Privacy**.
- **Strefy PvP na Głębokiej Pustyni**: nowa warstwa **PvP zones** na Głębokiej Pustyni zaznacza rzędy PvP (od C do I) na jasnoczerwono, a rzędy PvE (A i B) na jasnozielono, każdy z etykietą, i możesz ją wyłączyć w **Layers**.
- **Strona logowania w nowym wyglądzie**: strona logowania pasuje teraz do reszty panelu, z jednym wyśrodkowanym panelem na przyciemnionym tle Niecki Hagga, kartami Sign in i Sign up oraz tymi samymi polami i przyciskami co na każdej innej stronie.
- **Kopie zapasowe baz z pobranej bazy**: nowa karta **Base backups** w **Base Info** zamienia pobraną bazę (plik `…_base_<number>.json` z Download base w Konsoli) w prawdziwą kopię zapasową bazy. Prześlij plik, zobacz, ile ma elementów budowy i obiektów do postawienia, a potem naciśnij **Send to my base backups**, aby dodać ją do połączonej postaci, albo pobierz plik kopii. W grze otwórz narzędzie kopii zapasowej bazy i postaw bazę tak samo jak bazę, którą podniosłeś, zamiast używać narzędzia Solido. Zawartość magazynów, nazwy pojemników, uszkodzenia, woda i paliwo nie są częścią pobranej bazy, więc baza wraca pusta. Do 3 importów dziennie. Administratorzy mogą nauczyć konwerter nowych typów elementów z dowolnej bazy na żywo w **Administration → Base backup converter** i powinni to zrobić raz po każdej aktualizacji gry.
- **Fazy burzy Coriolisa**: panel Field conditions w Portalu odlicza teraz do wyczyszczenia Głębokiej Pustyni i pokazuje fazy burzy (6-godzinne ostrzeżenie Communinet, około 9 godzin narastania, około godziny w szczycie, a potem wyczyszczenie i reset) z każdym czasem w Twojej strefie czasowej i zaznaczoną bieżącą fazą, a także to, co burza czyści i co pozostaje bezpieczne. Kafelek Coriolisa na mapie na żywo podaje bieżącą fazę, a sprawdzenie wyjazdu wyprawy uwzględnia teraz narastanie burzy i prosi o wyruszenie co najmniej 1–2 godziny przed wyczyszczeniem. Czasy pochodzą z Konsoli serwera; gdy nie zgłasza ona cyklu, zastępuje go tygodniowy reset (wtorek 10:00 UTC, oficjalna Ameryka Północna), a panel o tym informuje.

### Poprawki

- **Strony Portalu znów otwierają się szybko**: kliknięcie strony Portalu (Holdings, Upkeep, Storage, Character, Progression i innych) mogło trwać od 30 sekund do minuty, bo panel na nowo wczytywał całą postać z Konsoli. Strony pokazują teraz zarys ładowania od razu po kliknięciu, Twoja postać jest przechowywana i odświeżana w tle (czeka tylko pierwsza wizyta), Twoja gildia jest znajdowana na jednej wspólnej liście gildii zamiast sprawdzania każdej gildii dla każdego członka, a jedna wolna odpowiedź Konsoli nie może już zatrzymać strony dłużej niż na około 10 sekund.
- **Widoku 3D mapy już nie ma**: widok terenu 3D wyglądał dziwnie, a Konsola RedBlink go nie ma, więc każda mapa otwiera się teraz w czytelniejszym widoku 2D, który też szybciej się ładuje.
- **Usunięto podgląd 3D baz**: podglądu 3D Twoich baz już nie ma, razem z jego stroną, przyciskiem na stronie Bases i wszystkimi plikami modeli 3D, których używał, a także starymi plikami terenu 3D Niecki Hagga. Pobieranie panelu jest mniejsze o około 200 MB. Pobieranie schematów ze strony Bases nadal działa.

### Uwagi do aktualizacji

- Na serwerze nie trzeba nic zmieniać. Wybory warstw zapisane na mapie zostają.
- Aby bot był widoczny w Service status, potrzebuje `DASHBOARD_URL` i `DASHBOARD_API_TOKEN` (`BOT_API_TOKEN` panelu), których już używa do przypomnień i rankingów. Historia zaczyna się wypełniać od pierwszej minuty po aktualizacji.
- Aby Dune Docker aktualizował się sam: ustaw w panelu `DUNE_WEBHOOK_SECRET` (16+ znaków) i `DUNE_ADMIN_PASSWORD` (hasło administratora Konsoli; klucze API Konsoli nie mogą uruchamiać aktualizacji), a potem w Konsoli dodaj webhook **Generic JSON** z adresem URL `https://<your dashboard>/api/v2/updates/dune-docker`, tym samym sekretem podpisu i oboma zdarzeniami **Updates**. `DUNE_AUTO_UPDATE` wybiera, co się instaluje: `game,console` (domyślnie), `game`, `console` lub `off`. `DUNE_API_URL` musi używać HTTPS (lub być adresem prywatnym), aby hasło zostało wysłane.
- Kopie zapasowe baz: klucz API Konsoli używany przez panel potrzebuje uprawnienia **bases: import-backup**, aby wysyłać przekonwertowane bazy graczom, oraz **bases: export-backup** dla **Learn from live base** na stronie administratora.
- Jeśli strony nadal są wolne, sprawdź klucz API Konsoli używany przez panel (`DUNE_API_KEY`): Konsola pozwala każdemu kluczowi na 60 żądań na minutę, chyba że przy tworzeniu wybrano więcej, a panel potrzebuje znacznie więcej. Utwórz nowy klucz w Konsoli w **Settings → API keys** z **Requests per Minute** ustawionym na co najmniej 3000 i wpisz go do `DUNE_API_KEY`.

## [2.0.22] - 2026-12-07

### Nowe funkcje

- **Więcej grafik z gry**: 19 nowych i 457 odświeżonych obrazków przedmiotów z najnowszej aktualizacji gry, a przedmioty, które gra rysuje wspólną ikoną (warianty zestawów, próbniki kolorów, kontrakty), pokazują teraz tę ikonę zamiast pustego pola. Obrazki pochodzą z konsoli RedBlink.
- **Zworniki specjalizacji**: strona Postać pokazuje każdą ścieżkę specjalizacji z jej ikoną z gry i poziomem oraz rozwijaną listę jej zworników z zaznaczonymi tymi, które posiadasz.
- **Personalizacje, badania i odmrożenia na stronie Postać**: nowe panele pokazują kosmetyki odblokowane przez twoją postać wraz z obrazkami oraz postęp badań z zakładką Dyscyplina wody narysowaną jak karty w grze. Sekcja Przetrwanie pokazuje też kumulacje odmrożeń.
- **Przechowywane pojazdy**: twoich pojazdów w kopii zapasowej lub przechowywanych do odzyskania brakowało, bo gra czyści ich listę dostępu. Teraz widać je na stronie Flota z plakietką mówiącą, który to stan, oraz na stronie Postać z datą odstawienia. Pojazdy, dla których nie mamy obrazka, jak Battle Tank, dostają ikonę z gry.
- **Pojemność paliwa generatorów**: karty posiadłości pokazują paliwo generatorów bazy w stosunku do tego, ile mieszczą jej generatory, na przykład „250 / 998 cells”. „+” oznacza typ generatora bez znanej pojemności, np. generator izotopowy, więc rzeczywista pojemność jest większa.
- **Historia Landsraadu**: nowa strona **Landsraad history**, podlinkowana pod panelem Landsraadu w portalu, pokazuje 12 ostatnich kadencji ze zwycięzcą, właścicielem miejsca, obowiązującym i wybranym dekretem oraz wynikiem każdego rodu z jego symbolem, a także pulę dekretów z informacją, który obowiązuje, został wybrany, jest w rotacji lub jest wyłączony. Panel Landsraadu w portalu również pokazuje symbole rodów i obrazki dekretów.
- **Okienka kalendarza adwentowego, które naprawdę się otwierają**: każde okienko wygląda teraz jak małe drewniane drzwi z wieńcem wokół numeru i mosiężną gałką, a dzisiejsze okienka świecą, dopóki ich nie otworzysz. Dotknij okienka, a otworzy się na zawiasach w złotym rozbłysku i pokaże prezent, więc to, co jest w środku, pozostaje niespodzianką aż do otwarcia. Okienka, które jeszcze się nie otworzyły, są oszronione i pokazują dzień otwarcia, odliczanie jest na kartach jak w zegarze klapkowym, a pasek w kształcie laski cukrowej pokazuje, ile prezentów odebrałeś. Osoby, które wolą ograniczony ruch, zobaczą łagodne wygaszenie zamiast otwierania.

### Poprawki

- **Prezenty adwentowe, które dotarły, nie pokazują już „Sprawdzanie”**: prezenty, które trafiły do ekwipunku, mogły nadal pokazywać „Sprawdzanie”, bo odpowiedź serwera gry nie potwierdzała dostawy dokładnie w formie, jakiej oczekiwał panel. Panel akceptuje teraz także własne sprawdzenie serwera gry, gdy przekazuje on przedmiot podczas gry, a gdy odpowiedź nadal tego nie potwierdza, ponownie liczy przedmiot w ekwipunku i oznacza prezent jako dostarczony, jeśli tam jest. Prezent, którego wciąż nie da się potwierdzić, pokazuje **Jeszcze niepotwierdzone** z przyciskiem **Dotarło**, aby można było samemu oznaczyć prezent, który dotarł (w żadnym przypadku nic nie jest wysyłane dwa razy). Prezenty czekają też, aż gra pokaże, że jesteś całkowicie offline, a nie tylko zniknąłeś z listy online podczas wylogowania lub zmiany mapy.

### Uwagi do aktualizacji

- Nowe dane wymagają konsoli RedBlink z grudnia 2026 (v1.4.75 lub nowszej). Ze starszą konsolą te panele informują, że dane są niedostępne, a wszystko inne działa jak dotąd. Historia Landsraadu korzysta z zakresu `landsraad:read`, który klucz API konsoli już ma.

## [2.0.21] - 2026-12-07

### Nowe funkcje

- **Świeższy, nowocześniejszy wygląd każdej strony**: cały panel przeszedł przegląd projektu, aby każda strona sprawiała wrażenie jednej aplikacji. Karty i panele mają łagodniej zaokrąglone rogi, lżejsze obramowania i warstwową głębię, tytuły stron są większe z zanikającą bursztynową linią pod spodem, a przyciski, pola tekstowe, listy rozwijane i zakładki mają jeden zaokrąglony kształt z delikatną poświatą po kliknięciu. Rankingi i inne tabele mają spokojniejsze nagłówki kolumn, równe kolumny liczb i podświetlenie wiersza pod kursorem, paski postępu są zaokrąglone, plakietki stanu są zabarwione, a komunikaty mają cienki kolorowy pasek zamiast ciężkiej krawędzi. Przyciski menu i listy rozwijane na górnym pasku są zaokrąglone w tym samym stylu. Na telefonach strony wykorzystują nieco więcej szerokości ekranu, a karty zachowują ten sam zaokrąglony styl. Ciepłe piaskowe i ciemne kolory Arrakis oraz świąteczne światełka zostają bez zmian.

### Poprawki

- **Portal pokazuje dzisiejszy świat, a nie ten z ostatniej wizyty**: po spokojniejszym okresie pierwsze wczytanie portalu pokazywało odczyt z ostatniego otwarcia przez kogokolwiek, czasem sprzed wielu godzin, więc mapa cieplna aktywności pokazywała „(nieaktualne)”, odliczania były błędne, a pasek **Przynależność graczy** twierdził, że jest niedostępny, dopóki nie zmieniło się mapy. Odczyt starszy niż dwie minuty nigdy nie jest już pokazywany: strona czeka kilka sekund na świeży. Przynależność jest odczytywana podczas serwowania strony, więc pasek pojawia się, gdy tylko dotrze pierwsze zliczenie, a odliczania Coriolis i Landsraadu tykają dalej, dopóki strona jest otwarta. Jeśli pierwsze zliczenie przynależności się nie powiedzie, jest ponawiane po pięciu minutach zamiast przy każdej wizycie, a log panelu podaje przyczynę.
- **Czytelniejszy panel Landsraadu**: panel Landsraadu w portalu został przerobiony, aby pasował do reszty portalu, i lepiej czyta się go na telefonach. Pokazuje odliczanie kadencji obok tytułu, rody wygrane przez każdą stronę z cienkim paskiem dla rodów wygranych i nierozstrzygniętych, który Ród zajmuje miejsce, obowiązujący i następny dekret, kiedy kadencja kończy się w twoim czasie lokalnym oraz rozwijaną listę wszystkich rodów na tablicy ze zwycięzcą lub tym, jak wyrównana jest walka. Kolory Atreidów, neutralny i Harkonnenów są stonowane, aby pasowały do piaskowych i przyprawowych barw portalu, liczba, nazwa i udział każdej strony są w osobnych wierszach, aby nic nie łamało się nieładnie, a pasek mówi, ilu postaci policzono i kiedy. Drobne poprawki w innych miejscach portalu: „1 baza” i „1 pojazd” zamiast „1 baz”, a karta Exchange nie pokazuje już kreski, gdy liczba przedmiotów nie jest podawana.
- **Tygodniowe nagrody nie utykają już na „Czeka na administratora”**: gdy serwer gry nie potwierdził wypłaty tygodniowej nagrody Solaris lub za przejścia lochów, nagroda była pokazywana jako czekająca na administratora, ale nie było ekranu, na którym administrator mógłby coś zrobić, więc utykała. Administratorzy mają teraz **Wypłaty tygodniowych nagród** w sekcji Administracja (`/admin/prizes`), gdzie jest każda niepotwierdzona nagroda ze zwycięzcą, tygodniem, saldem Solaris tuż przed wypłatą i saldem teraz, oraz informacją, czy saldo wzrosło o kwotę nagrody. Po sprawdzeniu w Konsoli oznacz nagrodę jako **wypłaconą** (nic nie jest wysyłane ponownie, a nagroda nadal nie liczy się do tygodniowego przyrostu Solaris zwycięzcy) albo **niewypłaconą** (zostanie automatycznie wypłacona ponownie, gdy zwycięzca następnym razem będzie offline). Każda decyzja wymaga zwykłego potwierdzenia administratora i powodu oraz trafia do dziennika audytu. Wypłaty od tego wydania zapamiętują saldo sprzed wysłania; starsze pokazują „Nie zapisano”.
- **Wypłacone nagrody są rozpoznawane jako wypłacone**: gdy odpowiedzi serwera gry na wypłatę Solaris nie da się odczytać albo nie pokazuje ona nowego salda (lub w ogóle nie przychodzi), panel teraz ponownie odczytuje saldo zwycięzcy, zanim się podda. Jeśli jest to dokładnie saldo oczekiwane po wypłacie, wypłata liczy się jako wykonana, więc nagroda, która naprawdę dotarła, sama zostaje oznaczona jako wypłacona zamiast czekać na administratora. Dotyczy to także wpłat i wypłat w kasynie. Nic nigdy nie jest wysyłane dwa razy, gracz, którego gra zgłasza jako online, nadal zostaje dla administratora, a log konsoli podaje teraz, co się nie zgadzało.
- **Nagrody czekają, aż zwycięzca naprawdę będzie offline**: serwer gry zna trzy stany, Offline, Logging out i Online, a lista graczy online pokazuje tylko Online. Zwycięzca, który właśnie się wylogowywał albo podróżował między mapami, nie był na niej widoczny i dostawał wypłatę w tym momencie, a odpowiedź serwera gry mówiła wtedy, że nie jest offline, więc nagroda zostawała dla administratora, choć dotarła. Przed wypłatą panel pyta teraz serwer gry bezpośrednio o zwycięzcę i płaci dopiero, gdy jest Offline.

## [2.0.20] - 2026-12-06

### Nowe funkcje

- **Egg Pterodactyla aktualizuje się sam**: z `PTERODACTYL_URL` i kluczem API aplikacji (`PTERODACTYL_APPLICATION_KEY`) każde nowe wydanie aktualizuje teraz także egg panelu, a nie tylko polecenie startowe i obraz Dockera serwera. Nowe ustawienia pojawiają się w zakładce Startup z wartościami domyślnymi, zmienione opisy, wartości domyślne i reguły są odświeżane, nieistniejące już ustawienia są usuwane, a skrypt instalacyjny i obrazy idą za wydaniem; opis egga pokazuje odpowiadające mu wydanie, a już ustawione wartości nigdy się nie zmieniają. Na panelach Pelican robi to bezpośrednio API (daj kluczowi odczyt i zapis Eggs). API Pterodactyla nie potrafi edytować eggów, więc tam aktualizacja loguje się do panelu administracyjnego jako `PTERODACTYL_ADMIN_USER` z `PTERODACTYL_ADMIN_PASSWORD` (plus `PTERODACTYL_ADMIN_TOTP_SECRET`, jeśli konto używa dwuetapowego logowania), importuje nowy egg, sprawdza go i się wylogowuje; reCAPTCHA panelu musi być wyłączona. Bez logowania administratora nowy egg zapisuje się jako `.arrakis/pterodactyl-egg.json`, a konsola raz na wydanie podaje różnice. Zmieniany jest tylko egg samego panelu, nieudane logowanie jest ponawiane najwcześniej po 6 godzinach, a `PTERODACTYL_EGG_SYNC=false` zostawia egg w spokoju.
- **Wszystkie ustawienia w panelu**: każda zmienna egga jest teraz widoczna i edytowalna w zakładce Startup serwera, łącznie z sekretami, które wcześniej widział tylko administrator panelu, a egg oferuje też `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` i `ARRAKIS_ENV_MIGRATE`. Każdy z dostępem do Startup na serwerze może odczytać sekrety, więc dawaj ten dostęp tylko zaufanym osobom.
- **Ranking przetworzonego lodu**: nowa strona **Przetworzony lód** w Rankingach układa postacie według przetworzonego lodu, licząc to, co mają przy sobie, plus to, co leży w ich bazach, z podziałem w każdym wierszu i polem wyszukiwania. Współdzielona baza liczy się tylko dla właściciela, a konsola gry jest odczytywana najwyżej co dziesięć minut dla wszystkich.
- **Najlepsi budowniczowie baz**: nowa strona **Budowniczowie** w Rankingach układa postacie według elementów konstrukcji w posiadanych bazach, a potem według postawionych obiektów, z liczbą baz każdej postaci i polem wyszukiwania. Korzysta z tego samego odczytu konsoli gry co strona przetworzonego lodu.
- **Pasek Atreides kontra Harkonnen**: panel Landsraadu w portalu pokazuje teraz na jednym pasku, jak gracze serwera dzielą się między Rody, zielony Atreides po lewej, biali neutralni w środku i czerwony Harkonnen po prawej, z liczbą i udziałem każdej grupy. Lista graczy w Console nie mówi, do którego Rodu ktoś dołączył, więc każda postać liczy się dla Rodu, u którego ma większą reputację frakcji; brak reputacji lub taka sama u obu oznacza neutralność. Jedno liczenie służy wszystkim i odświeża się najwyżej co 15 minut. Nowe `/factions` bota czyta te same liczby z `GET /api/v1/bot/factions`.

### Uwagi do aktualizacji

- Na Pterodactylu zaimportuj raz ręcznie egg 2.0.20 (Admin → Nests → egg → Update Egg), żeby istniały nowe ustawienia logowania administratora, a potem je uzupełnij. Od tej pory egg sam idzie za każdym wydaniem, od następnego restartu serwera po aktualizacji.

## [2.0.19] - 2026-12-06

### Nowe funkcje

- **Uporządkowany pasek nawigacji**: górny pasek ma teraz osiem pozycji zamiast jedenastu: **Start**, **Portal**, **Zasoby**, **Świat**, **Społeczność**, **Rankingi**, **Kasyno** i **Osobiste**. **Zasoby** zawierają twoje bazy (posiadłości, utrzymanie, magazyn, podgląd 3D) i flotę; **Świat** zawiera wszystkie mapy na żywo, także Polar Sink, obok Rynku i Rynku baz; **Społeczność** jest podzielona na Gildie, Czat i pomoc, Wydarzenia i sezony oraz Wiadomości i stan; rankingi Solaris, lochów, PvP i czasu gry oraz Galeria sław mają własne menu **Rankingi**; **Osobiste** zaczyna się teraz od twojej postaci i postępów. Każda strona jest nadal o jedno kliknięcie od paska, każde menu jest tylko tak szerokie jak jego grupy, a strony mają własne ikony, więc łatwiej je odróżnić. Na telefonie menu zwija każdą sekcję do wiersza otwieranego dotknięciem, a sekcja bieżącej strony jest już otwarta. Przetłumaczone na wszystkie języki panelu.

## [2.0.18] - 2026-12-05

### Nowe funkcje

- **Ranking PvP**: nowa strona **PvP** w sekcji Społeczność ustawia graczy według zabójstw PvP, a potem według najmniejszej liczby śmierci, ze śmierciami i współczynnikiem K/D każdego gracza, na podstawie zapisanej przez konsolę gry historii walk (te same liczby co na stronie Postaci). Liczą się tylko walki między graczami, więc śmierci od burz, czerwi pustyni czy upadków nigdy się nie liczą, a gracze, którzy nie brali udziału w walce PvP, nie są wymieniani. Pokazuje też najnowsze zabójstwa graczy i od kiedy konsola prowadzi zapis. Jeden wspólny odczyt na minutę obsługuje wszystkich odwiedzających. Nowe `/leaderboard pvp` bota i jego post PvP na żywo korzystają z tego samego rankingu. Przetłumaczona na wszystkie języki panelu.
- **Galeria sław**: nowa strona **Galeria sław** w sekcji Społeczność pokazuje podium każdego tygodniowego wyścigu Solaris i wyścigu w lochach z ostatnich ośmiu tygodni oraz postacie z największą liczbą tygodniowych wygranych. Czyta zapisane wyniki tygodniowe, więc nic nie kosztuje serwera gry. Nowe `/leaderboard halloffame` bota korzysta z tych samych wyników.
- **Znajdź gracza w rankingach**: strony **PvP** i **Czas gry** mają pole wyszukiwania. Wpisz część nazwy postaci, aby zobaczyć tylko pasujące wiersze z ich prawdziwym miejscem; wielkość liter i akcenty nie mają znaczenia, a wynik to link do udostępnienia.
- **Informacje o wydaniach przez RSS**: dziennik zmian ma teraz link **Kanał RSS**, z jednym kanałem dla panelu i jednym dla bota (`/changelog/feed.xml` i `/changelog/feed.xml?project=bot`), aby czytniki kanałów i boty kanałów na Discordzie mogły śledzić nowe wydania.
- **Łatwiejsze wpłaty Solaris do kasyna**: pole **Wpłać i wypłać** w portfelu sprawdza teraz wszystko przed rozpoczęciem. Pokazuje, czy twoja postać z gry jest połączona i czy jesteś wylogowany z gry (z przyciskiem **Sprawdź ponownie**), oraz ile Solaris ma twoja postać i portfel kasyna. Wpłata i Wypłata to dwa duże przyciski, szybkie kwoty (1000, 10 000, 100 000 i **Wszystko**) wypełniają pole jednym kliknięciem, a kwota większa niż posiadana jest wykrywana przed potwierdzeniem. Hol kasyna ma przycisk **Wpłać Solaris**, który prowadzi prosto tam.

## [2.0.17] - 2026-12-04

### Nowe funkcje

- **Ranking czasu gry**: nowa strona **Czas gry** w sekcji Społeczność ustawia każdą postać według łącznego czasu gry, tej samej wartości, którą pokazuje strona Postaci, po pięćdziesiąt na stronę, obok rankingów Solaris i lochów. Jest odświeżana z Console co pięć minut i wspólna dla wszystkich odwiedzających, więc jej otwarcie nic dodatkowo nie kosztuje serwera gry. Nowe `/leaderboard playtime` bota i jego post czasu gry na żywo korzystają z tego samego rankingu. Przetłumaczona na wszystkie języki panelu.

## [2.0.16] - 2026-12-04

### Nowe funkcje

- **Cotygodniowy wyścig Solaris sprawdza graczy co 30 sekund**: każdemu, kto jest w grze, Solaris są odczytywane ponownie co 30 sekund, pomiędzy pełnymi 10-minutowymi aktualizacjami, więc ranking **Ten tydzień** i ranking Solaris nadążają za tym, co zarabiają gracze online. Solaris w banku liczą się dokładnie tak samo jak monety noszone przy sobie lub przechowywane w twoich bazach, a tabela tygodniowa pokazuje teraz obok przyrostu, ile każda postać ma w banku, przy sobie i w magazynie baz. Postać, której przez chwilę nie dało się odczytać, zachowuje teraz swoje miejsce zamiast wypadać z tygodnia. `SOLARIS_LIVE_SECONDS` zmienia częstotliwość (co najmniej 30), a `0` ją wyłącza; odczytywane są tylko postacie online, więc koszt zależy od tego, ile osób gra.
- **Więcej statystyk postaci**: strona Postaci ma nowy panel **Przetrwanie** ze zdrowiem, nawodnieniem, uzależnieniem od przyprawy, wyczerpaniem upałem (z oznaczeniem **Udar słoneczny**) oraz, gdy gra zacznie go zapisywać, paskiem zimna z aktualizacji gry 1.6.0 wraz ze stopniem odmrożenia. Nowy panel **Walka i aktywność** pokazuje twoje zabójstwa PvP, śmierci PvP i współczynnik K/D z zapisanej przez Console historii walk, twoje przejścia lochów, łączny czas gry i Przetworzony lód, który nosisz.
- **Głęboka Pustynia otwiera się w 2D i pamięta swój teren**: mapa Głębokiej Pustyni otwiera się teraz na płaskiej mapie, która pojawia się dużo szybciej niż scena 3D (przycisk **Mapa 3D** jest nadal o jedno kliknięcie). Gdy teren zostanie raz narysowany, przeglądarka zachowuje jego obraz dla bieżącego układu Coriolis i przy następnej wizycie od razu go pokazuje, a teren na żywo wczytuje się pod spodem. Same pliki terenu przeglądarka przechowuje teraz, dopóki wydanie ich nie zmieni, zamiast pobierać je ponownie co godzinę.
- **Teren Głębokiej Pustyni na telefonach**: płaski teren Głębokiej Pustyni rysuje się teraz na telefonach i tabletach, których układy graficzne nie obsługują formatów tekstur z komputerów, zamiast kończyć się błędem „EXT_texture_compression_bptc is not available”. Te urządzenia pobierają te same tekstury bez kompresji (około 3 MB więcej, jednorazowo).

### Poprawki

- **Czytelniejsze błędy czatu gildii**: gdy broker odrzuca wiadomość czatu gildii, zwykle dlatego, że użytkownik brokera panelu nie ma jeszcze prawa zapisu do `chat.guild.*`, log mówi to teraz wprost i podaje kanał gildii, np. `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. Wcześniej winił „checking chat.map”, co nie miało z tym nic wspólnego. Wiadomość od razu pokazuje się też jako **nieudana** zamiast „nieznana” i nie jest już wysyłana trzy razy z rzędu do brokera, który już odmówił.
- **Czat gildii wyjaśnia, dlaczego wiadomość do nikogo nie dotarła**: RabbitMQ zwraca wiadomość czatu gildii, gdy żaden członek gildii nie jest online w grze, bo nikt nie nasłuchuje na kanale tej gildii. Panel mówi teraz „Nikt z gildii nie jest online w grze, by ją odebrać” zamiast zwykłego „nie udało się wysłać”, zapisuje to w logu, a pierwsza wiadomość gildii po restarcie chwilę czeka na połączenie zamiast od razu się nie udać.
- **Cichsza konsola**: nadzorca aktualizacji nie zapisuje już „Up to date” przy każdym sprawdzeniu. Pisze to raz przy starcie panelu i ponownie dopiero po zmianie wersji; znalezione aktualizacje, instalacje i nieudane sprawdzenia nadal się pojawiają. Kanał przypomnień bota, który bot odczytuje co minutę, też nie wypisuje już co pięć minut wiersza `GET /api/v1/bot/reminders → 200`; pojawia się on przy `LOG_LEVEL=DEBUG`, a nieudane żądania nadal zapisują ostrzeżenie.
- **Szybsze strony wszędzie**: otwarcie mapy na żywo sprawiało, że serwer panelu zamieniał każdy obraz mapy i każdy plik terenu na tekst, by wyliczyć znacznik pamięci podręcznej, co zamrażało cały serwer na około ćwierć sekundy na plik. Jedna osoba otwierająca Głęboką Pustynię wstrzymywała każdą inną stronę na kilka sekund. Pliki są teraz wysyłane bez zmian, a przeglądarka, która już ma plik, dostaje szybką odpowiedź „bez zmian” zamiast całego pliku.
- **Dużo mniejsze mapy**: dopasowana mapa Hagga Basin lub Głębokiej Pustyni wczytuje teraz jeden obraz 0,5 MB zamiast czterech kafelków o łącznym rozmiarze 23 MB; kafelki w pełnej rozdzielczości wczytują się dopiero, gdy przybliżysz na tyle, by były potrzebne, i nigdy pod narysowanym terenem Głębokiej Pustyni. Scena 3D też korzysta z małego obrazu. Pierwsza wizyta na Głębokiej Pustyni spadła z około 33 MB do około 10 MB, a kolejne wizyty korzystają z pamięci podręcznej przeglądarki.
- **Lżejsze czcionki**: dwie czcionki strony są teraz wysyłane w postaci skompresowanej (WOFF2), 260 KB zamiast 830 KB przy pierwszej wizycie.
- **Bez czekania na Discorda**: co 30 minut twoje logowanie jest ponownie sprawdzane w Discordzie. Dopóki twoja sesja mieści się wyraźnie w okresie karencji, strona czeka teraz na tę odpowiedź najwyżej 1,5 sekundy i działa dalej, zamiast czekać tyle, ile zajmie to Discordowi. Podsumowanie świata w portalu jest też pokazywane z ostatniego odczytu, gdy wczytuje się nowy, zamiast kazać odwiedzającemu czekać na nie co 30 sekund.

## [2.0.15] - 2026-12-04

### Nowe funkcje

- **Czat gildii w czacie na żywo**: członkowie z połączoną postacią mają teraz czat swojej gildii w wyborze czatu na żywo, pod nazwą **Czat gildii · <nazwa gildii>**. Widzisz, co twoja gildia pisze w grze, z historią, wyszukiwaniem i wyciszaniem jak na czacie mapy, i możesz odpisać: twoja wiadomość trafia do wszystkich w gildii w grze. Czat gildii i drużyny to w grze ten sam kanał, więc obejmuje to oba. Czat gildii widzą wyłącznie jej członkowie: panel sprawdza twoją postać na liście gildii w Console, sprawdza ponownie co minutę, gdy czat jest otwarty, i nic nie pokazuje, gdy nie może sprawdzić. Domyślnie wyłączone: ustaw `CHAT_GUILD_ENABLED=true`. Użytkownik brokera potrzebuje odczytu w `chat.intercept` i zapisu w `chat.guild.*` (zobacz przewodnik czatu na żywo). To kończy punkt #27 planu rozwoju.
- **Wersja w nagłówku**: mała plakietka obok logo Arrakis Control pokazuje teraz używaną wersję panelu, np. **v2.0.15**, zamiast samego „V2”, więc od razu widać, czy przyszła aktualizacja. Najedź na nią, aby przeczytać „Wersja panelu” i numer.
- **Przetłumaczone informacje o wydaniach dla Discorda**: API listy zmian przyjmuje `?lang=` (dowolny język panelu) i zwraca przetłumaczony opis każdego wydania obok angielskiego, aby przycisk **Przetłumacz** bota przy postach z listą zmian mógł pokazać członkom opis w ich języku. Tłumaczenia są w `docs/changelog/translations/<language>/bot.md` i `dashboard.md`, w tym samym formacie co angielski opis. Tłumaczenie, które nie zgadza się już punkt po punkcie z angielskim opisem, jest pomijane do czasu aktualizacji, a bez `?lang=` API odpowiada dokładnie tak jak wcześniej.
- **Dołącz do naszego Discorda**: strona główna i strona logowania zawierają teraz link do społecznościowego Discorda, [discord.gg/crimsonskies](https://discord.gg/crimsonskies), a gdy logowanie cię odrzuca, bo nie ma cię jeszcze na serwerze, komunikat prowadzi prosto do zaproszenia. `DISCORD_INVITE_URL` zmienia link (adres `discord.gg` lub `discord.com/invite`), a `off` go ukrywa.

## [2.0.14] - 2026-12-03

### Nowe funkcje

- **Kalendarz adwentowy**: nowa strona **Kalendarz adwentowy** w sekcji Społeczność ma 25 okienek, po jednym na każdy dzień od 1 grudnia do Bożego Narodzenia, a za każdym darmowy przedmiot w grze, od kubków wody i apteczek na początku po sztabki plastalu, likier korzenny w Wigilię i **The Emperor's Wings Mk6** w Boże Narodzenie. Nowe okienko otwiera się codziennie o północy czasu wschodniego USA, z odliczaniem do następnego, a przegapione okienka zostają otwarte do końca grudnia. Naciśnij **Odbierz prezent** w dowolnej chwili, nawet w trakcie gry: przedmiot trafi do twojej połączonej postaci minutę lub dwie po wylogowaniu. Jeden prezent za okienko dla każdego gracza.
- **Świąteczny wygląd**: od 1 grudnia do Nowego Roku wzdłuż górnego paska wisi sznur migających światełek, a pasek nabiera trochę czerwieni i zieleni. Światełka stoją w miejscu, gdy urządzenie prosi o ograniczenie ruchu.
- **10 nowych języków**: oprócz angielskiego, niemieckiego i francuskiego możesz teraz wybrać w menu języków w stopce chiński (uproszczony lub tradycyjny), włoski, japoński, koreański, polski, portugalski (Brazylia), rosyjski, hiszpański lub turecki. Każda strona, menu i strona logowania są przetłumaczone, a daty i liczby są zgodne z twoim językiem. Przy pierwszej wizycie panel wybiera język przeglądarki, jeśli jest wśród nich. Kolejne języki Discorda pojawią się w następnych wydaniach.
- **Mapa Polar Sink**: zamarznięte południe z aktualizacji 1.6.0 ma własną mapę na żywo w sekcji Mapy, z obrazem mapy poziomu, warstwą **Szelf lodowy** (wyłącz ją, aby zobaczyć, co jest pod lodem) i **Regionami** Czapa lodowa, Tundra polarna i Koncesja Shakkada. Polarne jaskinie, loch Facility, źródła ciepła i nowe surowce Lód lodowcowy, Odzyskany plastik i Napromieniowane części są pokazane z ikonami z gry. To płaska mapa; widok 3D zostaje przy Hagga Basin i Głębokiej Pustyni.
- **Obrazki przedmiotów z 1.6.0**: 408 nowych obrazków przedmiotów z aktualizacji 1.6.0 i 49 istniejących, których grafika się w niej zmieniła, dzięki czemu magazyn, pojazdy i rynek pokazują nowy sprzęt.
- **Ostrzejszy teren Głębokiej Pustyni**: płaska mapa Głębokiej Pustyni jest rysowana nowszym rendererem. Skały są malowane teksturami z gry i oświetlane jej własnymi normalnymi, szczeliny w klifach są zamknięte, rysowane są ściany tarcz i piasek za krawędzią mapy, a małe fragmenty wczytują się szybciej. Nowa warstwa **Poziomice** zaznacza zmiany wysokości, których samo cieniowanie nie pokaże z góry.
- **Szybsze automatyczne aktualizacje**: nadzorca aktualizacji sprawdza teraz GitHuba co 2 minuty (`AUTO_UPDATE_INTERVAL_MINUTES`, zastępuje `AUTO_UPDATE_INTERVAL_HOURS`; stare ustawienie działa, dopóki nowe nie jest ustawione). Bez `AUTO_UPDATE_GITHUB_TOKEN` sprawdza najwyżej co 5 minut, bo GitHub pozwala tylko na 60 anonimowych zapytań na godzinę na serwer; z tokenem niezmieniona odpowiedź nic nie kosztuje. Gdy limit GitHuba zostanie osiągnięty, czeka do czasu resetu GitHuba, zamiast pytać ponownie. Z webhookiem wydań na `/api/v2/updates/github` nowe wydanie instaluje się teraz w około 10 sekund zamiast 30.
- **Obsługa panelu Pterodactyl przy aktualizacjach**: z `PTERODACTYL_URL` i kluczem API aplikacji (`PTERODACTYL_APPLICATION_KEY`, Servers do odczytu i zapisu) nadzorca utrzymuje komendę startową i obraz Dockera serwera zgodnie z eggiem każdego instalowanego wydania, nie zmieniając żadnego ustawienia. Z kluczem API klienta (`PTERODACTYL_CLIENT_KEY`) dodatkowo raz restartuje serwer, żeby zmiana zadziałała. Zmienne dodane przez nowszy egg są wymienione w konsoli, bo Pterodactyl nie potrafi edytować eggów przez API. Sam panel nigdy nie widzi tych kluczy.

### Poprawki

- **Poprawne sektory Głębokiej Pustyni**: siatka sektorów i każda etykieta sektora używają teraz komórek, które rysuje sama gra (około 269 650 na 269 217 jednostek). Stare kwadraty po 250 000 jednostek umieszczały wszystko, co było trochę dalej od środka, w złym sektorze, na mapie, w wyprawach i w linkach do punktów nawigacyjnych.
- **Pojazdy zostają na swojej mapie**: każda mapa pokazuje teraz tylko pojazdy, których wpis wskazuje tę mapę, więc pojazd z Głębokiej Pustyni nie pojawia się już na Hagga Basin.
- **Nowe typy znaczników dostają własny wiersz legendy**: legenda mapy wymienia każdy rodzaj znacznika z bieżącego odczytu, także te, które gra doda później, a nie tylko już znane.

### Uwagi do aktualizacji

- Kalendarz adwentowy dostarcza przedmioty przez Console, tak jak nagrody sezonowe, więc wymaga `DUNE_API_KEY` z prawem zapisu dla graczy. Bez niego odbiory są zachowywane, a przedmioty dotrą, gdy dostawa zostanie skonfigurowana. `ADVENT_CALENDAR=false` wyłącza kalendarz, a `HOLIDAY_THEME` (`auto`, `on` lub `off`) steruje świątecznym wyglądem.
- Polar Sink wymaga Console znającej aktualizację 1.6.0. Starsza Console pokazuje na tej stronie „Polar Sink needs a Console updated for game update 1.6.0” i nic więcej się nie zmienia. Pozycje pochodzą z klienta testowego 1.6.0 i trzeba je jeszcze potwierdzić na prawdziwym serwerze 1.6.0.
- Nowy teren wymaga, jak wcześniej, przeglądarki z WebGL2 i obsługą tekstur BC7; w przeciwnym razie pokazywany jest płaski obraz mapy. Pobiera jednorazowo około 12 MB i trzyma je w pamięci podręcznej, a reset Coriolisa pobiera ponownie tylko około 0,25 MB.
- Egg panelu używa teraz obrazu `ghcr.io/ptero-eggs/yolks:nodejs_22` (Node.js 22, z utrzymywanego projektu eggów Pterodactyla) zamiast `ghcr.io/pterodactyl/yolks:nodejs_22`. Zaimportuj nowy egg; serwery na starym obrazie działają dalej, a przy skonfigurowanej integracji z panelem nadzorca je przełączy i raz zrestartuje. W przeciwnym razie zmień obraz w zakładce Startup serwera.
- Aby mieć sprawdzanie co 2 minuty, zaimportuj nowy egg obu aplikacji (zastępuje `AUTO_UPDATE_INTERVAL_HOURS` przez `AUTO_UPDATE_INTERVAL_MINUTES`) i ustaw `AUTO_UPDATE_GITHUB_TOKEN` (wystarczy token fine-grained bez uprawnień). Nowy nadzorca uruchomi się po najbliższym restarcie po tej aktualizacji.

## [2.0.13] - 2026-12-02

### Nowe funkcje

- **Cotygodniowy wyścig lochów z nagrodami**: ranking lochów ma nową zakładkę **Ten tydzień**. Każdy loch ukończony w tygodniu (od poniedziałku do poniedziałku, UTC) liczy się jako jedno przejście dla każdej postaci w drużynie, na każdym poziomie trudności. Wygrywa najwięcej przejść, a przy remisie wyżej jest ten, kto osiągnął wynik pierwszy. Zwycięzcy zeszłego tygodnia są pokazani z nagrodą, a nagrody wypłacane są w Solaris. Ustaw kwoty w `DUNGEON_WEEKLY_PRIZES`, na przykład `500000,250000,100000`.
- **Monety w bazie się liczą**: ranking Solaris dolicza teraz do twojej sumy monety Solaris przechowywane w twoich bazach, w nowej kolumnie **W bazach**. Przenoszenie monet między kieszeniami a bazą nie liczy się już jako tygodniowy zysk ani strata. Bazy współdzielone liczą się tylko dla właściciela, więc nic nie jest liczone dwa razy.

### Poprawki

- **Tygodniowe nagrody są wypłacane automatycznie**: zwycięzcy nie muszą już szukać przycisku **Odbierz nagrodę**. Po zamknięciu tygodnia pełna nagroda każdego zwycięzcy trafia na jego konto bankowe, gdy następnym razem będzie wylogowany z gry, zwykle w ciągu minuty lub dwóch. Zwycięzcy zeszłego tygodnia pokazują teraz, czy każda nagroda jest **Wypłacona**, **Wypłata po wylogowaniu** czy **W trakcie sprawdzania**. Liczba obok zwycięzcy, np. +1 624, to jego zarobek w tym tygodniu, a nie wypłata.

### Uwagi do aktualizacji

- Nagrody z wcześniejszych tygodni, których nigdy nie odebrano (do ośmiu tygodni wstecz), są wypłacane automatycznie po aktualizacji, gdy tylko dany zwycięzca będzie offline. Wypłaty wymagają, jak dotąd, `DUNE_API_KEY` z prawem zapisu dla graczy.
- `DUNGEON_WEEKLY_PRIZES` jest nowe i domyślnie puste (tylko ranking). Pierwszy odczyt lochów po aktualizacji jedynie zaznacza, od kiedy zaczyna się liczenie, więc przejścia sprzed aktualizacji się nie liczą.
- Ranking Solaris odczytuje teraz bazy każdej postaci, więc jego pierwsze odświeżenie po aktualizacji trwa nieco dłużej. To, że magazyn bazy zaczyna się liczyć, nie zmienia niczyjego tygodniowego zysku.

## [2.0.12] - 2026-12-02

### New Features

- **Cały panel po niemiecku i francusku**: tekst na każdej stronie funkcji (tabele, formularze, karty, filtry, przyciski i komunikaty) podąża teraz za językiem wybranym w stopce, nie tylko tytuły stron. Przeglądarka pobiera tylko czytany język.
- **Tagi w planie rozwoju**: każda pozycja pokazuje teraz, czy to funkcja, ulepszenie czy naprawa błędu, i jaki ma priorytet (wysoki, średni lub niski) do czasu wydania. Nowy filtr **Priorytet** jest obok filtrów statusu i kategorii, a prace w toku są oznaczone **W toku**.

### Fixes

- **Płynniejszy wykres aktywności graczy**: linia rytmu serwera na stronie przeglądu nie rozpada się już na szpice i przerwy, gdy przez kilka minut brakuje odczytu. Krótkie luki są łączone, a linia lekko wygładzona, przy czym podpis nadal pokazuje prawdziwy szczyt.
- **Aktywność według dnia i godziny**: pola „Aktywność według godzin” to teraz tygodniowa siatka średniej liczby graczy online według Twojego lokalnego dnia i godziny, cieniowana od spokojnych do ruchliwych, z wyróżnionymi najbardziej i najmniej obleganymi porami. Godziny bez odczytów są oznaczone zamiast pokazywać „No data, 0 samples”.
- **Krótsza strona statusu usługi**: restarty to po jednej linii z prostym czasem typu „4 min 11 s”, podsumowanie restartów, błędów i typowego czasu oraz zwinięte starsze restarty. Oś czasu stanu i restartów też jest zwarta, po dziesięć wpisów z **Pokaż więcej**.

### Upgrade Notes

- Nic nie trzeba konfigurować. Nowe tagi planu pochodzą z etykiet GitHuba `priority: high|medium|low` i `type: feature|improvement|bug` i pojawiają się od razu po aktualizacji.

## [2.0.11] - 2026-12-02

### Security

- **Własne logowanie**: panel nie zależy już od wersji beta Auth.js. Logowanie przez Discord używa teraz własnego kodu panelu z jednorazowym stanem powiązanym z przeglądarką i PKCE, więc linku logowania nie da się odtworzyć ani rozpocząć z innej przeglądarki. Każde logowanie dostaje zupełnie nową sesję, a wylogowanie działa tylko z samego panelu. Po aktualizacji pozostajesz zalogowany: istniejące sesje nadal działają.

### Upgrade Notes

- Nic nie trzeba zmieniać: adres przekierowania Discorda pozostaje `<APP_URL>/api/auth/callback/discord`, a `AUTH_SECRET` jest używany jak dotąd. Logowanie, które podczas aktualizacji było na ekranie Discorda, trzeba rozpocząć od nowa.

## [2.0.10] - 2026-12-02

### New Features

- **Więcej panelu po niemiecku i francusku**: tytuły i wstępy wszystkich stron, strona główna, strona logowania, strony błędów i „nie znaleziono” oraz wspólne komunikaty, np. **Spróbuj ponownie**, podążają teraz za językiem wybranym w stopce. Tekst wewnątrz stron funkcji (tabele, formularze i karty) jest na razie po angielsku.
- **Śledź swoją postać na żywo na mapie**: przy `CONSOLE_REALTIME_STREAM=true` mapa śledzi Twoją postać ze strumienia czasu rzeczywistego Console, około pięć razy na sekundę, zamiast sprawdzać co trzy sekundy. Panel utrzymuje jeden strumień do Console dla wszystkich, wysyła każdemu tylko jego pozycję, co 30 sekund ponownie sprawdza sesję i powiązanie postaci i wraca do zwykłych aktualizacji co trzy sekundy, gdy strumień jest niedostępny. Wymaga klucza Console z odczytem Realtime Data i Players.
- **Sezonowe cele reputacji frakcji**: przy `SEASON_REPUTATION_OBJECTIVES=true` automatyczne plany sezonu mogą zawierać „Zdobądź nową reputację frakcji” w kategorii Faction. Cel jest proponowany tylko, gdy Console potwierdzi, że reputacja należy do Twojej powiązanej postaci, a liczy się tylko reputacja zdobyta po rozpoczęciu śledzenia.
- **Badanie czatu gildii i drużyny**: `npm run chat:survey` przez kilka minut nasłuchuje strumienia czatu gry i raportuje, jak trasowane i zbudowane są wiadomości gildii i drużyny, bez zapisywania treści, nazw ani identyfikatorów. Udostępnienie tego raportu to następny krok do pokazania czatu gildii i drużyny w czacie na żywo.

### Upgrade Notes

- Wszystko nowe jest wyłączone, dopóki tego nie włączysz: `CONSOLE_REALTIME_STREAM` i `SEASON_REPUTATION_OBJECTIVES` domyślnie mają `false`. Zmiany językowe nie wymagają konfiguracji.

## [2.0.9] - 2026-12-01

### New Features

- **Obszar administratora**: nadaj jednej lub kilku rolom Discord dostęp administratora przez `ADMINISTRATOR_DISCORD_ROLE_IDS`, a ci członkowie mogą otworzyć `/admin` (po adresie; nie ma go w menu). Dostęp jest ponownie sprawdzany z Discordem przy każdej stronie i akcji, więc odebranie roli usuwa go od razu. Wszystko, co zmienia dane, wymaga najpierw niedawnego logowania lub, gdy administrator to włączy, kodu z aplikacji uwierzytelniającej (z dziesięcioma jednorazowymi kodami odzyskiwania). Ustaw `ADMIN_REQUIRE_TWO_STEP=true`, aby kod z aplikacji był obowiązkowy. Każdy krok trafia do dziennika audytu.
- **Naprawa utkniętych przelewów Solari**: administratorzy widzą każdą niezakończoną wpłatę lub wypłatę kasyna na `/admin/transfers` i mogą rozstrzygnąć taką o nieznanym wyniku jako **ukończoną** lub **nieudaną** po sprawdzeniu Solari gracza w Console, z obowiązkowym powodem. Solari z nieudanej wypłaty wracają do portfela. Nic nie jest wysyłane do gry, a przelewu nigdy nie można rozliczyć dwa razy.
- **Przegląd stanu i pełniejsze metryki**: `/admin/health` pokazuje na pierwszy rzut oka liczbę żądań i błędów na stronę, czasy odpowiedzi Console i Redis, zadania w tle i pamięci podręczne. `/api/metrics` raportuje teraz też żądania i opóźnienia dla tras, wywołania Console, czasy komend Redis i uruchomienia zadań.
- **Zaplanowane kopie Redis**: ustaw `REDIS_BACKUP_DIR`, a panel codziennie zapisze skompresowaną kopię Redis z sumą kontrolną (`REDIS_BACKUP_INTERVAL_HOURS`, przechowując `REDIS_BACKUP_RETENTION`, domyślnie 14). Sesje, pamięci podręczne i inne krótkotrwałe dane są pomijane. `npm run redis:backup` tworzy, wyświetla, weryfikuje i przywraca kopie (najpierw próbnie; dodaje tylko brakujące klucze, chyba że podasz `--replace`). Status i pliki są na `/admin/backups`.
- **Ogłoszenia baz mogą wygasać, być zgłaszane i moderowane**: ustaw `MARKETPLACE_LISTING_DAYS`, a ogłoszenia znikną z katalogu po tylu dniach od publikacji lub odnowienia; właściciele dostają przypomnienie w skrzynce tydzień wcześniej, a **Odnów ogłoszenie** je przywraca. Każdy członek może użyć **Zgłoś ogłoszenie**, co otwiera sprawę moderatora, a moderatorzy i administratorzy mogą je **Ukryć**, **Usunąć** lub **Przywrócić** na `/moderation/marketplace` z powodem widocznym dla właściciela.
- **Obserwuj pozycje planu**: użyj **Obserwuj** na `/roadmap`, a dostaniesz alert w skrzynce, gdy zmieni się status, na przykład na Testowanie lub Wydane.
- **Portfel Solari aktualizuje się na żywo na każdym urządzeniu**: zakład, wypłata, przelew lub doładowanie aktualizuje saldo w każdej otwartej karcie kasyna, na każdym zalogowanym urządzeniu, w mgnieniu oka. Wysyłany jest tylko sygnał „coś się zmieniło”; każda karta sama przeładowuje saldo.
- **Powiadomienia na urządzeniu**: włącz **Powiadomienia na urządzeniu** w ustawieniach skrzynki, a nowe alerty będą się pojawiać jako powiadomienia systemowe na tym telefonie lub komputerze, nawet gdy panel nie jest otwarty. Respektuje wyciszone kategorie, czasy odnowienia i godziny ciszy, mówi tylko, w której kategorii jest nowość (nigdy szczegóły) i przestaje po wylogowaniu urządzenia. Operator serwera włącza to raz przez `npm run push:keys`.
- **Przeszukuj cały czat na żywo i wyciszaj w różnych przeglądarkach**: **Przeszukaj całą historię** znajduje wiadomości po nazwie lub tekście we wszystkim, co panel wciąż przechowuje dla danej mapy, po 50 wstecz. Wyciszeni nadawcy są teraz zapisywani na koncie, więc lista idzie za Tobą do każdej przeglądarki, a serwer pomija ich w historii, wyszukiwaniu i na żywo.
- **Przypomnienia na Discordzie o operacjach gildii, ankietach i wydarzeniach**: liderzy gildii włączają je w **Operations → Discord reminders**: do trzech przypomnień przed każdą operacją (wiadomością prywatną do wszystkich zapisanych lub na kanale z wzmianką), powiadomienia o zmianie godziny lub miejsca zbiórki albo odwołaniu oraz o otwarciu i zamknięciu ankiet. Członkowie zapisani na wydarzenie społeczności dostają wiadomość przed startem (`EVENT_REMINDER_MINUTES`, domyślnie 60 i 10 minut). Wysyła je bot Arrakis; panel sam nigdy nie kontaktuje się z Discordem.
- **Bardziej urozmaicone plany sezonu**: automatyczne cele pamiętają teraz Twoje trzy ostatnie sezony, więc te same rodzaje pojawiają się rzadziej, a progi lekko rosną, gdy ukończono większość planu z poprzedniego sezonu, lub maleją, gdy niewiele.
- **Znacznik na mapie płynie**: znacznik Twojej postaci na mapie na żywo porusza się teraz płynnie między odczytami pozycji zamiast przeskakiwać, a nadal przeskakuje od razu po teleportacji, zmianie świata lub gdy wolisz ograniczony ruch.
- **Wydania są sprawdzane przed instalacją**: instalator i automatyczny aktualizator potwierdzają teraz na podstawie podpisanego przez GitHub zapisu pochodzenia kompilacji, że archiwum wydania zbudował workflow wydań tego repozytorium na `main`, zanim je zainstalują, oprócz sprawdzania sumy kontrolnej. Wydanie bez pasującego podpisanego zapisu jest odrzucane. Ustaw `AUTO_UPDATE_ATTESTATION=off` tylko wtedy, gdy serwer nie ma dostępu do API GitHuba.
- **Niemiecki i francuski**: wybierz **Deutsch** lub **Français** w nowym menu języka w stopce. Przetłumaczone są nawigacja, menu i stopka, a panel zapamiętuje wybór na koncie. Bez wyboru podąża za językiem przeglądarki. Strony funkcji są na razie po angielsku.

### Fixes

- **Wykres aktywności graczy jest teraz płynny**: wykres „Server rhythm” na portalu nie wygląda już jak kolczasty kod kreskowy. Odczyty są uśredniane w przedziałach 15-minutowych i rysowane jako miękka krzywa z lekkim wypełnieniem i delikatnymi liniami pomocniczymi. Krzywa nigdy nie wygina się powyżej ani poniżej odczytów, przez które przechodzi, luki w zbieraniu nadal widać jako przerwy, a **Szczyt** nadal pokazuje najwyższy pojedynczy odczyt.

### Upgrade Notes

- Wszystko nowe jest wyłączone lub nieszkodliwe, dopóki tego nie skonfigurujesz. Opcjonalne ustawienia: `ADMINISTRATOR_DISCORD_ROLE_IDS` i `ADMIN_REQUIRE_TWO_STEP` dla obszaru administratora, `REDIS_BACKUP_DIR` (oraz `REDIS_BACKUP_INTERVAL_HOURS` i `REDIS_BACKUP_RETENTION`) dla kopii, `MARKETPLACE_LISTING_DAYS` dla wygasania ogłoszeń i `EVENT_REMINDER_MINUTES` dla przypomnień o wydarzeniach (`0` wyłącza).
- Powiadomienia na urządzeniu: uruchom raz `npm run push:keys` i ustaw wypisane `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` (zachowaj w tajemnicy) i `WEB_PUSH_SUBJECT` (kontakt `mailto:` lub `https:`). `APP_URL` musi być publicznym adresem HTTPS.
- Przypomnienia na Discordzie wymagają bota 2.0.9 lub nowszego z ustawionymi `DASHBOARD_URL` i `DASHBOARD_API_TOKEN` (`BOT_API_TOKEN` panelu).
- Pochodzenie kompilacji jest sprawdzane od tego wydania (`AUTO_UPDATE_ATTESTATION=check`, domyślnie). Aktualizator i instalator muszą mieć dostęp do `api.github.com`, z którego już korzystają, by znaleźć wydania.

## [2.0.7] - 2026-11-28

### New Features

- **Linki do panelu wyglądają lepiej na Discordzie**: wklejenie linku do panelu pokazuje teraz porządną kartę zamiast zwykłego podglądu: tytuł i logo Arrakis Control, krótki opis, co można robić (mapy na żywo 3D, Twoje bazy, jedno miejsce pracy) i przyciski **Zaloguj się**, **Otwórz mapę** i **Co nowego**. Korzysta z nowych podglądów linków z komponentami Discorda, a tam, gdzie nie da się ich pokazać, nadal jest zwykły podgląd.
- **Metryki dla operatorów serwerów**: ustaw `METRICS_TOKEN` i skieruj Prometheusa (lub dowolny zbieracz) na `/api/metrics`, aby śledzić pamięć panelu, czas działania, opóźnienie pętli zdarzeń i działanie wspólnej pamięci podręcznej. Wyłączone, dopóki nie ustawisz tokenu, wymaga go przy każdym żądaniu i nigdy nie zawiera danych członków. Zobacz `docs/administration/monitoring.md`.
- **Głosuj na plan rozwoju**: zalogowani członkowie mogą teraz głosować na planowane i trwające pozycje na `/roadmap` (po jednym głosie, kliknij ponownie, by cofnąć), a wszyscy widzą liczbę głosów, więc wiadomo, czego społeczność chce najbardziej. Nigdy nie widać, kto głosował.
- **Zainstaluj panel jako aplikację**: Chrome, Edge i Android mogą teraz zainstalować Arrakis Control z paska adresu lub menu (**Install app** / **Add to Home Screen**), a Safari na iPhonie przez **Share → Add to Home Screen**. Otwiera się we własnym oknie z ikoną Arrakis i ma skróty do mapy na żywo, skrzynki i nowości. Nic nie jest zapisywane do użytku offline, więc potrzebuje połączenia jak strona.
- **Wyszukiwanie i wyciszanie w czacie na żywo**: przeszukuj załadowane wiadomości po nazwie lub tekście i wyciszaj nadawcę, aby ukryć jego wiadomości w tej przeglądarce (odwycisz w **Wyciszeni**). Wyciszenie zmienia tylko to, co widzisz: nic nie jest usuwane, a inni nadal widzą wszystko.
- **Portfel Solari synchronizuje się między kartami**: zakład, wypłata, przelew lub doładowanie w jednej karcie od razu aktualizuje saldo w innych otwartych kartach tej samej przeglądarki, bez czekania na przełączenie. Między kartami przechodzi tylko sygnał „coś się zmieniło”; każda karta przeładowuje własne saldo z serwera. Inne urządzenia nadal aktualizują się po otwarciu.
- **Podpisane wydania, które można sprawdzić**: każde wydanie od 2.0.7 ma podpisane poświadczenie pochodzenia kompilacji dla archiwum, manifestu i egga, więc możesz potwierdzić, że pobranie pochodzi z workflow wydań tego repozytorium przez `gh attestation verify <file> --repo RealXKenny/Arrakis-Control-Dashboard`. Instalator i automatyczny aktualizator na razie nadal używają sumy kontrolnej.
- **Redis Cluster testowany przy każdej zmianie**: pełny zestaw testów integracyjnych Redis działa teraz także na sześciowęzłowym klastrze Redis przy każdym pull requeście i musi przejść przed wydaniem, z obrazem Redis przypiętym do dokładnej wersji. Wdrożenia klastrowe mają takie samo pokrycie jak pojedynczy serwer Redis.

### Fixes

- **Konsola znów czyści się przy starcie i czyta się jak konsola bota**: panel czyści teraz konsolę i najpierw pokazuje baner Arrakis Control, dokładnie jak bot, więc restart zaczyna się na czystym ekranie. Każda linia ma jeden znacznik czasu, poziom i kolorową kategorię: własne linie panelu nie są już opakowane w drugi prefiks `NEXT` (który podwajał znacznik i oddzielał linie szczegółów), a baner startowy Next.js zwinięto w jedną linię `STARTUP` („Next.js 16.4.6 ready in 312ms”). Wszystko inne od Next.js nadal się pokazuje pod własną kategorią `NEXT`.

### Upgrade Notes

- Karta na Discordzie wymaga `APP_URL` ustawionego na publiczny adres panelu (już jest, jeśli działa logowanie); bez tego Discord pokazuje zwykły podgląd. Discord przechowuje podgląd około 30 minut, więc link wklejony przed aktualizacją może do tego czasu pokazywać stary.
- Opcjonalnie: ustaw `METRICS_TOKEN` (co najmniej 32 losowe znaki), aby włączyć `/api/metrics`.
- Nic nie trzeba konfigurować. Jak w bocie, konsola jest czyszczona tylko w terminalu lub kontenerze Pterodactyl, nigdy przy przekierowanym wyjściu lub ustawionym `NO_COLOR` / `LOG_COLOR=never`. Linie o aktualizacji wypisane przed restartem są czyszczone razem z nią.

## [2.0.6] - 2026-11-28

### New Features

- **Zobacz, gdzie jesteś zalogowany**: nowa strona **Signed-in devices** (Personal → Privacy oraz w menu konta) wyświetla każdą przeglądarkę i aplikację zalogowaną na Twoje konto, z przybliżoną nazwą typu „Firefox on Windows”, czasem logowania i ostatniego użycia. **Wyloguj** kończy sesję jednego nierozpoznanego urządzenia, a **Wyloguj wszędzie** (wpisz `SIGN OUT EVERYWHERE`, by potwierdzić) kończy naraz wszystkie, łącznie z bieżącą. Przechowywane są tylko ta przybliżona nazwa i czasy: bez adresu IP i lokalizacji.
- **Postępy w danych osobowych**: strona **Personal data** obejmuje teraz planer postępów (cele, listy badań i przepisów, buildy umiejętności, przypięte elementy podróży, listę kontrolną i notatnik) oraz dziennik obserwacji, więc możesz je wyeksportować z resztą danych lub usunąć. Oba należą do aktualnie powiązanej postaci; jeśli żadna nie jest powiązana lub nie da się teraz potwierdzić powiązania, są niedostępne i nic nie jest czytane ani zmieniane.

### Upgrade Notes

- Nic nie trzeba konfigurować. Logowania sprzed 2.0.6 pojawią się na liście urządzeń po ponownym użyciu; **Wyloguj wszędzie** też je kończy.

## [2.0.5] - 2026-11-27

### New Features

- **Tygodniowy ranking Solari z nagrodami**: nowa karta **Ten tydzień** na `/solaris` układa postacie według Solari zdobytych od poniedziałku 00:00 UTC, więc co tydzień każdy ma nową szansę. Działa sama: tablica jest zapisywana co kilka minut, tydzień zamyka się automatycznie i pokazywani są zwycięzcy poprzedniego. Ustaw `SOLARIS_WEEKLY_PRIZES` (na przykład `500000,250000,100000`), aby płacić nagrody za czołowe miejsca; zwycięzcy odbierają je na stronie przez **Odbierz nagrodę**, będąc wylogowani z gry, tą samą sprawdzoną płatnością Solari co kasyno (nigdy dwa razy, nigdy ponownie, gdy gra nie potwierdzi). Nagrody są wyłączone, dopóki nie ustawisz kwot.
- **Solari w banku w rankingu Solari**: suma postaci to teraz zdeponowany Solari Credit („Personal reserves” na stronie postaci) plus noszone monety Solari, a tabela pokazuje bank, monety i sumę.

### Fixes

- **Czat w pobliżu jest odbierany tak, jak wysyła go gra**: gra przekierowuje go na `chat.proximity`, a most czatu podsłuchuje strumień `chat.intercept` brokera przez prywatny exchange typu headers, który przepuszcza tylko kopie kierowane na `chat.proximity`, więc szepty oraz czat gildii i drużyny nigdy nie docierają do panelu. Czat w pobliżu widnieje w czacie na żywo pod nowym miejscem tylko do słuchania **Proximity (nearby)**, każda wiadomość jest zapisywana raz, a nadawca pochodzi z uwierzytelnionego użytkownika brokera. Włącz przez `CHAT_PROXIMITY_ENABLED=true`.
- **Ranking Solari pokazywał 0 postaci**: szukał `player_id` na liście graczy Console, a ta nazywa identyfikator postaci `actor_id`, więc każda postać była pomijana i buforowano pustą tablicę. Teraz czyta właściwy identyfikator, a lista graczy bez użytecznych identyfikatorów jest odrzucana zamiast buforowana jako pusta tablica.
- **Nieaktualna tablica Solari odświeża się teraz przy otwarciu strony**, a strona sprawdza co minutę, aż nadejdą nowe liczby, zamiast tkwić na starym odczycie.

### Upgrade Notes

- **Czat w pobliżu wymaga nowych uprawnień RabbitMQ**: użytkownik czatu potrzebuje configure, write i read na `arrakis-chat-filter-.*` oraz read na `chat.intercept`. Komenda jest w sekcji „Proximity chat” w `docs/features/live-chat.md`. Bez niej czat mapy nadal działa, a most zapisuje w logu, który krok odrzucono.
- Opcjonalnie: ustaw `SOLARIS_WEEKLY_PRIZES`, aby włączyć tygodniowe nagrody. Wypłata wymaga klucza API Console z prawem zapisu do graczy i adresu Console HTTPS, jak przy dostarczaniu nagród sezonu. Pierwszy tydzień liczy się od uruchomienia 2.0.5.

## [2.0.4] - 2026-11-27

### New Features

- **Czat w pobliżu w czacie na żywo**: ustaw `CHAT_PROXIMITY_ENABLED=true`, a czat w pobliżu słyszany na Twoich serwerach czatu pojawi się w czacie na żywo z oznaczeniem Proximity. Tylko do odczytu i domyślnie wyłączony; szepty oraz czat gildii i drużyny nigdy nie są pokazywane. To, czy Twoja gra wysyła czat w pobliżu przez RabbitMQ, wymaga jeszcze sprawdzenia na żywo (most czatu bota zapisuje, jakie rodzaje czatu widzi).

### Fixes

- **Dziennik zmian panelu 2.0.3 nigdy nie został opublikowany na Discordzie**: bot publikuje wydania panelu z opublikowanego dziennika zmian panelu (`docs/changelog/dashboard.md`), a 2.0.3 w nim pominięto. Teraz został dodany, więc bot opublikuje informacje 2.0.3, gdy ta wersja zacznie działać, a test pilnuje, by każde wydanie miało własne informacje.
- **Aktualizacje nie utykają już na oczekiwaniu na linię gotowości**: nadzorca aktualizacji czekał w nieskończoność na linię gotowości nowej wersji. Panel, który przeszedł z 2.0.1 na 2.0.2 (który nigdy jej nie wypisywał), działał dalej, ale przestał sprawdzać aktualizacje. Wersja, która nie wypisze linii gotowości po dwukrotności `AUTO_UPDATE_HEALTH_SECONDS`, jest teraz wycofywana. Aktualizator jest wspólny z botem.

### Upgrade Notes

- Panel zaktualizowany z 2.0.1 do 2.0.2 może nadal czekać na tę linię i się nie aktualizować. Zrestartuj raz serwer panelu: wróci do 2.0.1, a potem zainstaluje najnowsze wydanie.

## [2.0.3] - 2026-11-27

### New Features

- **Ranking Solari** (`/solaris`, w sekcji Community obok rankingu lochów): postacie uszeregowane według posiadanych Solari, z kluczowymi liczbami (liczba postaci, Solari w obiegu, najbogatszy, mediana), wyszukiwaniem po nazwie i Twoją pozycją. Salda pochodzą z tras graczy Console w jednym odświeżeniu co 10 minut współdzielonym przez pamięć podręczną Redis, nigdy po jednym na widza, a do przeglądarki trafiają tylko nazwy postaci i salda. Salda, których nie dało się odczytać, są pomijane i zliczane zamiast pokazywane jako zero.
- **Unwrapped** (`/unwrapped`, w sekcji Community): podsumowanie roku jako przesuwane karty, jeden zestaw dla serwera (wydane wersje, największe wydanie, przejścia lochów i najszybsze, posiadane Solari, wydane pozycje planu) i jeden dla Ciebie (Twoje rekordy lochów i rekordy serwera, pozycja w Solari oraz, jeśli dziennik postępów śledzi, zdobyte poziomy i doświadczenie). Korzysta tylko z danych, które panel już przechowuje: karta bez danych jest pomijana zamiast pokazywana jako zero, a liczby ogólne lub bieżące mówią o tym na karcie.

### Fixes

- **Aktualizacje nie zatrzymują się już na `package-lock.json`**: npm sam przepisuje lockfile (na przykład podczas ponownej instalacji egga), a aktualizator uznawał to za lokalną zmianę i odmawiał aktualizacji. Aktualizator, wspólny z botem, teraz zawsze zastępuje `package-lock.json` i `npm-shrinkwrap.json` kopią z wydania. Pliki edytowane przez Ciebie są nadal chronione.
- **Start jest wykrywany**: panel nigdy nie wypisywał linii `Arrakis Control Dashboard is listening`, na którą czeka kontrola stanu nadzorcy i egg Pterodactyl, więc panel mógł zostać na „Starting”, a zainstalowana aktualizacja nigdy nie była potwierdzona jako zdrowa. Linia gotowości programu startowego mówi teraz dokładnie to.
- **Każda linia konsoli zachowuje wspólny układ**: własne linie startowe Next.js i komunikaty programu startowego (w tym uwagi o migracji `.env`) są wypisywane w tym samym stylu pod `NEXT` i `STARTUP`, wiadomość dłuższa niż konsola (120 kolumn w Pterodactyl) jest kontynuowana we wciętych liniach pod własnym zakresem zamiast zawijać się pod znacznikiem czasu, a zakresy dłuższe niż 12 znaków wypisują krótką nazwę.

### Upgrade Notes

- Serwer zatrzymany na 2.0.1 z `Conflict: package-lock.json` nadal uruchamia stary aktualizator. Usuń `package-lock.json` w menedżerze plików panelu i raz zrestartuj; aktualizacja zainstaluje wtedy najnowsze wydanie.

## [2.0.2] - 2026-11-27

### New Features

- **Natychmiastowe aktualizacje**: panel i bot mogą teraz zainstalować nowe wydanie w około 30 sekund od publikacji zamiast czekać na następne zaplanowane sprawdzenie. Dodaj w obu repozytoriach webhook GitHuba dla zdarzeń wydań, wskazujący na `/api/v2/updates/github` i podpisany `UPDATE_WEBHOOK_SECRET`; panel sprawdza podpis i zapamiętuje nową wersję, a nadzorcy aktualizacji panelu i bota (`AUTO_UPDATE_SIGNAL_URL`) zaglądają do niej co `AUTO_UPDATE_SIGNAL_SECONDS`. Notatka tylko przyspiesza sprawdzenie: wydanie nadal jest pobierane z GitHuba i weryfikowane plik po pliku, a kanał, przypięta wersja, okno serwisowe, pomijane wersje i wycofywanie nadal obowiązują. Zaplanowane sprawdzanie pozostaje jako zapas.
- **Wyróżnienia rankingu lochów**: rząd kluczowych liczb (lochy z rekordem, zliczone przejścia, najszybsze przejście, najczęściej przechodzony) i postacie z największą liczbą rekordów serwera.
- **Filtr wielkości drużyny** na kartach rekordów i osobistych: solo, duet lub grupa (3+).
- **Strata do rekordu serwera**: ostatnie przejścia i osobiste rekordy mają odznakę „Rekord serwera” lub pokazują stratę do niego, a karta osobista zlicza rekordy serwera, które masz.

### Fixes

- **Przenoszenie serwera 2.0.0 na automatyczne aktualizacje**: instalacja 2.0.0 nie ma aktualizatora, a jej `package.json` brakuje ustawień wydania, które aktualizator czyta, więc nigdy nie mogła się sama zaktualizować. Ponowna instalacja takiego serwera z panelu dodaje teraz tylko zweryfikowane pliki aktualizatora i `.arrakis/bootstrap.json` (ustawienia wydania), nie zmienia żadnego istniejącego pliku i wypisuje komendę startową do ustawienia. Aktualizator instaluje potem najnowsze wydanie przy następnym starcie, zachowując `.env`, certyfikaty i Twoje pliki.

### Upgrade Notes

- Na serwerze nadal działającym na 2.0.0: zrób kopię Redis, zaimportuj nowy egg, wybierz **Reinstall Server**, następnie w **Admin → Servers → Startup** ustaw komendę startową na `cd /home/container && exec node scripts/deployment/updater/supervisor.mjs` i zrestartuj. Import egga nie zmienia komendy startowej istniejącego serwera. Kroki są w `docs/deployment/automatic-updates.md`.
- Serwery już na 2.0.1 z aktualizatorem zaktualizują się same.
- Aby włączyć natychmiastowe aktualizacje, ustaw `UPDATE_WEBHOOK_SECRET` (32 znaki lub więcej) w panelu, dodaj w obu repozytoriach GitHub webhook z adresem `https://<your dashboard>/api/v2/updates/github`, typem treści `application/json`, tym samym sekretem i tylko zdarzeniem **Releases**, a potem ustaw `AUTO_UPDATE_SIGNAL_URL=https://<your dashboard>/api/v2/updates/signal` w bocie. Bez tego aktualizacje zachowują zwykły harmonogram. Kroki są w `docs/deployment/automatic-updates.md`.

## [2.0.1] - 2026-11-26

### New Features

- **Ranking lochów** (`/dungeons`, w sekcji Community): najszybsze przejście każdego lochu i poziomu trudności, ostatnie przejścia z filtrami lochu i trudności i stronicowaniem oraz Twoje rekordy osobiste z powiązanej postaci. Czyta tylko udokumentowane endpointy Console `/api/dungeons/leaderboard` i `/api/dungeons/runs`, pokazuje, kiedy dane ostatnio zaktualizowano, odświeża się automatycznie, gdy strona jest widoczna, i zachowuje ostatni dobry odczyt z wyraźną etykietą „Z pamięci podręcznej”, gdy Console jest nieosiągalna. Członkowie drużyn, którzy usunęli postać, pozostają bezimienni.
- **Publiczny plan rozwoju** (`/roadmap`): planowana, trwająca, testowana i wydana praca z obu repozytoriów Arrakis Control. Pojawiają się tylko zgłoszenia z etykietą `roadmap`; oznaczone jako security, private, internal, confidential lub embargoed nigdy, pull requesty są wykluczone, a docelowa wersja lub termin są pokazywane tylko, gdy opiekun ustawił je w kamieniu milowym zgłoszenia.
- **Automatyczne aktualizacje dla Pterodactyl**: egg uruchamia teraz nadzorcę aktualizacji, który instaluje zweryfikowane wydania przy starcie i według harmonogramu (kanał stabilny lub przedpremierowy, przypięta wersja, częstotliwość, opcjonalne okno serwisowe UTC, opcjonalny token tylko do odczytu). Każdy plik jest sprawdzany względem sumy kontrolnej wydania, skrótu GitHuba i nowego manifestu plików; wydanie jest budowane w folderze przejściowym przed zatrzymaniem panelu; żaden zmieniony lub dodany przez Ciebie plik nie jest nadpisywany, a wersja, która nie startuje, jest wycofywana i pomijana.

### Improvements

- Centralna pamięć podręczna Redis obsługuje teraz odczyty Console wspólne dla wszystkich widzów (warstwy mapy, liczbę online, sumy graczy, historię restartów, katalog przedmiotów, punkty w centrach, rekordy lochów i plan rozwoju): jedno żądanie na odświeżenie niezależnie od liczby oglądających, odświeżanie w tle nieaktualnych danych, ostatnie dobre odczyty podczas awarii, rozproszone blokady odświeżania między instancjami, wersjonowane i walidowane wpisy i obsługa Redis Cluster. Operacje wrażliwe dla bezpieczeństwa nigdy nie używają buforowanych danych. Zobacz `docs/architecture/caching.md`.
- Odczyty Dune Console mają teraz konfigurowalny limit czasu (`DUNE_API_TIMEOUT_MS`, domyślnie 20 sekund; sonda statusu najwyżej 10 sekund), do dwóch ponowień z rozrzutem respektujących `Retry-After` i wyłącznik obwodu szybko odrzucający podczas awarii. Zapisy nigdy nie są ponawiane.
- Ostrzeżenie `Provider network failure … /api/server/status duration ms=5001` zniknęło: pojedyncze odwracalne błędy są logowane na DEBUG, długa awaria daje jedno ostrzeżenie (i krótkie podsumowanie najwyżej co dziesięć minut), a przywrócenie jedną linię info. Nieudane zapisy nadal są sygnalizowane.
- Strony odświeżane w tle wstrzymują się, gdy karta jest ukryta, i nie pobierają ponownie danych już wyrenderowanych przez serwer.
- Egg Pterodactyl oferuje teraz każde ustawienie aplikacji (czat na żywo, TLS RabbitMQ, kasyno, aktywność pokera, recenzenci wydarzeń, limit Console, ustawienia lochów i planu) i ukrywa poświadczenia RabbitMQ i GitHub przed użytkownikami panelu. Testy pilnują zgodności egga, `.env.example` i schematu zmiennych.

- Problemy z połączeniem Redis są teraz logowane z przyczyną, np. `ECONNREFUSED`, `ETIMEDOUT` lub `WRONGPASS`: jedno ostrzeżenie przy zerwaniu i jedna linia info przy przywróceniu, zamiast ciszy. Ostrzeżenia typu „Community event announcements are temporarily unavailable” i „Population sample unavailable” też zawierają przyczynę. Ciągi połączeń są z nich usuwane.
- Uruchomienie panelu bez kompilacji produkcyjnej kończy się teraz jasnym komunikatem, by uruchomić `npm run build` (lub przebudować serwer Pterodactyl), zamiast błędem Next.js.
- Aktualizacje zależności: Next.js 16.4.6, React 19.3.1, amqplib 2.4.2 oraz wydania poprawkowe Vitest, Playwright, Tailwind CSS, Prettier i konfiguracji ESLint dla Next.js.
- Porządki w kodzie bez zmian w działaniu: usunięto nieużywany kod (starą wymianę logowania Discord, nieużywane pomocniki pojazdów, rynku i baz oraz haki testowe, których nic nie wywoływało), przestano eksportować wartości używane tylko we własnym pliku i usunięto dwa nieużywane pakiety, `@fontsource/jetbrains-mono` (czcionka jest dołączona lokalnie) i `@types/amqplib` (amqplib dostarcza własne typy).
- Timery w tle i nasłuchiwacze zdarzeń nie przekazują już obietnic callbackom, które je ignorują, a workflow wydania startuje tylko dla uruchomień CI na `main`, więc pushe do pull requestów i gałęzi wydań nie tworzą już pominiętych uruchomień.

### Fixes

- Automatyczne sezony przypisują teraz wygenerowane cele każdego członka do kategorii, w której gra je śledzi: XP i poziomy do Levels, fabułę do Story, kontrakty do Side quests, wpisy kodeksu do Exploration, a inne cele podróży do Achievements. Wcześniej wszystkie 100 były w Achievements, a inne karty pokazywały „0/0 No objectives configured”. Nieużywane kategorie są ukrywane; Faction pozostaje ukryta, bo reputacja frakcji nie jest zweryfikowanym dowodem z gry.
- Synchronizacja postępu sezonu nie zatrzymuje się już na dobre z błędem JSON `Unexpected token '<'`, gdy proxy lub restartujący się serwer odpowie stroną, przekroczeniem czasu lub limitem. Wyjaśnia, co się stało, pokazuje status HTTP i ponawia automatycznie po 30 sekundach, potem po 1, 2 i do 5 minut. Jednoznaczne odmowy, np. brak powiązanej postaci, nadal zatrzymują z podaniem powodu.
- Brakujące lub nieładujące się logo gildii zastępują teraz inicjały gildii na stronie i w katalogu, nawet gdy obraz zawiódł przed załadowaniem strony, zamiast pokazywać zepsuty obraz.

### Upgrade Notes

- Serwery Pterodactyl utworzone ze starszego egga nadal uruchamiają panel bezpośrednio. Aby otrzymywać automatyczne aktualizacje, zaimportuj nowy egg (lub zmień komendę startową na `node scripts/deployment/updater/supervisor.mjs`), jak opisano w `docs/deployment/automatic-updates.md`. **Reinstall** nie nadpisuje już istniejącej instalacji.
- Nowe opcjonalne ustawienia: `DUNE_API_TIMEOUT_MS`, `DUNGEON_LEADERBOARD_REFRESH_SECONDS`, `ROADMAP_REPOSITORIES`, `ROADMAP_LABEL`, `ROADMAP_REFRESH_SECONDS`, `ROADMAP_GITHUB_TOKEN` i ustawienia `AUTO_UPDATE_*`. Wszystkie mają bezpieczne wartości domyślne.

## [2.0.0] - 2026-11-25

### New Features

- Arrakis Hold'em: opcjonalny Texas Hold'em na niby-pieniądze, który członkowie otwierają jako aktywność Discord, uruchamianą z Discorda lub komendą `/poker` bota. Do czterech graczy w lobby, z opcjonalnymi graczami AI dla tych, którzy nie mogą znaleźć drugiej osoby. Żetony to nigdy nie Solari. Wyłączony, o ile nie ustawiono `POKER_ACTIVITY_ENABLED=true`.
- Osobne strony Arrakeen i Harko Village pokazują obrazy map z gry z przybliżonymi znacznikami powiązanej postaci.
- Arrakeen ma filtrowalne, przybliżenie wyrównane znaczniki lokacji, usług i kontraktów ze społeczności z listą dostępną z klawiatury.
- Arrakeen używa ikon znaczników właściwych dla kategorii z dostarczonego atlasu.
- Mapy Arrakeen i Harko Village można przeciągać oraz przybliżać przyciskami lub kółkiem myszy, jak Hagga Basin.

- Harko Village pokazuje teraz punkty zainteresowania z Console (sprzedawców, CHOAM Exchange, Bank, Imperial Consulate, przedstawicieli rodów) jako znaczniki mapy i może umieścić powiązaną postać.
- Znaczniki społeczności w Arrakeen wyrównano ponownie względem ikon mapy w grze i zmierzonych pozycji, co zmniejsza typowe przesunięcie z około 8 m do około 4 m.
- Mapy na żywo mogą używać świeżej, jednoznacznej wywnioskowanej pozycji agenta dla powiązanej postaci, wracając do pozycji z Console, gdy dane czasu rzeczywistego są niedostępne.
- Panel rytmu serwera na portalu może pokazać siedem dni zaobserwowanej łącznej populacji według lokalnego dnia i godziny, z liczbą próbek i stanami braku danych.
- Status usługi pokazuje aktywną kolejkę restartów Console z odliczaniem skorygowanym o czas serwera i wyraźnym stanem niedostępności. Codzienne restarty i restarty po zmianie IP nie są w tej kolejce.
- Status usługi pokazuje ostatnie zapisy restartów Console, gdy są dostępne, bez traktowania restartów jako potwierdzonych incydentów i bez wymyślania przyczyn.
- Członkowie z osobno skonfigurowaną rolą przeglądającego kopie widzą oczyszczony status zaplanowanych kopii systemu i spisy bazy/systemu. Obecność archiwum nie dowodzi powodzenia ani próby przywrócenia; wyniki poszczególnych archiwów i dowody prób przywracania pozostają niedostępne.
- Status usługi zawiera opcjonalny raport tylko do odczytu o 13 możliwościach serwera, restartów, populacji i kopii, ze stanami uprawnień, braku obsługi, awarii i limitów oraz lokalnymi dla procesu nieaktualnymi czasami ostatniego sukcesu.
- Kalendarz społeczności łączy zaplanowane opublikowane wydarzenia, zweryfikowane osobiste zapisy gildii i aktywne restarty w kolejce w widokach agendy, tygodnia i miesiąca w czasie lokalnym; brakujące źródła pozostają widoczne.
- Status usługi zapisuje siedem dni oczyszczonych obserwacji stanu i oddziela zaobserwowane pogorszenia, awarie i przywrócenia od potwierdzonej historii restartów. Skrzynka działań dodaje kategorie zaplanowanych wydarzeń i restartów w kolejce z ustawieniami powiadomień dla konta.
- Wydarzenia społeczności obsługują prywatną rejestrację i rezygnację z ograniczoną liczbą miejsc i listami oczekujących, atomową ochroną ostatniego miejsca i automatycznym awansem oraz kontekstem własnego statusu w kalendarzu i skrzynce.
- Galerie wydarzeń przyjmują zgłoszenia dowodów zarządzane przez właściciela, ze sprawdzonymi obrazami, przeglądem z uwzględnieniem uprawnień i osobno potwierdzanymi wynikami sędziowania pod dedykowaną rolą Discord recenzenta wydarzeń.
- Pomoc graczom dodaje skategoryzowane prośby o pomoc, dostępność ochotników i atomowe dobieranie, pełny cykl zadań, prywatny czat uczestników, zgłaszanie nadużyć i alerty o aktywnych zadaniach w skrzynce.
- Obszar moderatora o minimalnych uprawnieniach przegląda bezpośrednie zgłoszenia graczy i migawki dowodów nadużyć pomocy, z przydziałami, filtrowaniem i wyszukiwaniem, decyzjami, zamykaniem, ograniczoną historią i świeżą weryfikacją roli moderatora.
- Przebudowana nawigacja: menu More zniknęło. Wszystko jest teraz w górnym rzędzie jako kategorie (Assets, Bases, Guilds, Casino, Community i Personal), a każda lista rozwijana używa takiego samego panelu jak Bases z kartą wstępną i grupami z tytułami. Na węższych ekranach komputerów rząd przenosi się do własnej linii zamiast ukrywać miejsca.
- Narzędzia floty w pojazdach: skrzynka konserwacji uszeregowana według paliwa i najsłabszej części, prywatne pseudonimy i tagi, porównanie części obok siebie, planer ładunku na wyprawę i lokalizator ostatnio widzianego pojazdu, wszystko z odczytów ze sprawdzonymi uprawnieniami, z wyraźnie oznaczonymi niewiadomymi.
- Strona wypraw: prywatne zakładki na mapie, zapisane trasy z szacunkami w linii prostej, dziennik zwiadowcy, lista kontrolna przed wyprawą na Głęboką Pustynię według zgłoszonego cyklu Coriolisa i dobrowolne, wygasające karty próśb o ratunek udostępniane przez niepubliczne linki dla członków.
- Narzędzia utrzymania baz na `/upkeep`: skrzynka opieki nad bazą z własnymi progami alertów wody i generatora, wykresy zaobserwowanego zużycia wody z widocznymi lukami, minimalne zapasy na bazę, prywatne aliasy i strefy pojemników, listy inspekcyjne, powtarzające się przypomnienia o konserwacji, prywatna biblioteka wersji planów z porównaniami i listy przeprowadzkowe. Nieznane odczyty pozostają nieznane i nic nie wykonuje akcji w grze.
- Uniwersalna wyszukiwarka przedmiotów przeszukuje Twój autoryzowany plecak, pojemniki baz i ładunek pojazdów ze sprawdzaniem uprawnień, a prywatne przypięte liczniki śledzą ważne dla Ciebie stosy.
- Magazyn dodaje prywatny planer ekwipunku: zapisane zestawy do zbierania, walki, budowania i eksploracji ze sprawdzaniem gotowości i listami uzupełnień, porównanie sprzętu obok siebie, listę obserwowanego zużycia z własnymi progami, filtry ekwipunku wielokrotnego użytku, sugestie składowania z etykiet pojemników i zweryfikowanych wolnych miejsc oraz historię zmian ekwipunku z zapisywanych migawek.
- Prywatny planer rynku dodaje listy obserwowanych według klasy z alertami cenowymi i czasami odnowienia, wykresy cen, koszyk z szacunkiem kosztów i braków, listy zakupów projektów porównane z magazynem, sprawdzenie budżetu względem salda Solari tylko do odczytu, zapisane filtry i ostatnie wyszukiwania, ceny gracza kontra broker oraz aktywność ukończonych zleceń i sprzedaży ze zweryfikowaną własnością, gdy Console je zapisuje.
- Konfigurowalne widżety portalu ze zwartym widokiem osobistym, zapisane widoki aktywności dla różnych zajęć oraz motyw domyślny Console z 66 dodatkowymi motywami i studiem własnych kolorów.
- Zunifikowana skrzynka działań dla potrzeb zasobów, działań zaopatrzeniowych i odpraw operacji, z ustawieniami powiadomień dla funkcji, godzinami ciszy, czasami odnowienia i drzemką.
- Prywatny planer postępów dla powiązanej postaci: cele przypięte na portalu, cele oszczędnościowe frakcji i Solari, buildy umiejętności porównane ze zweryfikowanymi rangami, listy badań i przepisów, przypięte cele podróży, dobrowolny dziennik obserwacji, notatnik i odprawa po powrocie do gry.
- Prywatne osobiste zadania i cele powiązane z przedmiotami, pojazdami, bazami i projektami oraz centrum prywatności do dobrowolnego udostępniania profilu, lokalizacji, rzemiosła i zaopatrzenia przez odwoływalne linki.
- Szybkie akcje terenowe na telefonie, autoryzowana paleta komend z klawiatury (Ctrl lub Command + K) oraz wskaźniki świeżości i awarii z wyraźnym czasem ostatniego sukcesu na panelach monitorowania.
- Eksport i usuwanie danych osobowych dla notatek, planów i przechowywanych migawek należących do panelu.
- Projekty i rzemiosło gildii: budżety budowy ustalane przez lidera z kamieniami milowymi i odpowiedzialnymi członkami, prośby o brakujące zasoby jednym kliknięciem bez duplikatów, dobrowolne wspólne zapasy z rezerwacjami tylko planistycznymi, przydziały zaopatrzenia, sprawdzany dziennik wkładów z historią poprawek, osobne podsumowania kosztów (szacowanych, ręcznych i dostarczonych), dobrowolny katalog rzemieślników i kolejka zamówień z potwierdzanym przez zamawiającego odbiorem.
- Prywatne narzędzia współpracy gildii: tablica ogłoszeń, planer operacji z zapisami na role, prośby o zasoby ze śledzeniem dostaw, wspólny katalog baz, wdrażanie rekrutów i ankiety gildii z głosowaniem zweryfikowanych postaci.
- Operacje gildii zyskują listy oczekujących z jawnymi zaproszeniami na miejsce, karty zgłaszanej gotowości, odprawy dla ról, prywatne punkty trasy połączone z mapą na żywo, plany konwojów i raporty po akcji ze zrzutami ekranu i sprawdzanymi zadaniami następczymi. Nowa karta Logistics dodaje powtarzające się szablony operacji, tablicę dostępności z uwzględnieniem stref czasowych, rezerwacje floty dla pojazdów opublikowanych przez właściciela ze sprawdzaniem kolizji oraz cele kampanii Landsraad powiązane z celami zgłaszanymi przez serwer.
- Sezony społeczności oferują 100-poziomową ścieżkę nagród, postęp weryfikowany przez serwer i trwałe kosmetyki profilu.
- Automatyczne sezony korzystają teraz z deterministycznych planów osobistych zbudowanych z niezmiennego stanu początkowego przy zapisie. Cele opierają się tylko na zweryfikowanych danych gry, nigdy się nie powtarzają ani nie losują ponownie, nie kończą się natychmiast z istniejącego postępu i zgłaszają ograniczenia zamiast obiecywać niemożliwe ukończenie. Postacie na poziomie 200 dostają tylko cele podróży.
- Osiem rotujących motywów sezonowych określa nazwy, podtytuły, opisy i nacisk nagród bez powtórzeń w cyklu.
- Gospodarka nagród oparta na katalogu: każdy ze 100 poziomów ma pakiet nagród (przedmioty, Solari i kredyty rodu) generowany z katalogu przedmiotów Console w ramach budżetów na poziom, sezon i walutę. Przedmioty deweloperskie, zadaniowe, kontrolowane uprawnieniami i nieskategoryzowane są wykluczone, a niebezpieczne plany odrzucane przed publikacją.
- Ręczne **Odbierz nagrodę** i **Odbierz wszystkie dostępne** dostarczają nagrody bezpośrednio bez zgody administratora: sprawdzanie po stronie serwera poziomu, własności, powiązania postaci i stanu offline, trwałe zapisy odbioru dla elementów, zapisany znacznik wysyłki przed każdym wywołaniem gry, dokładna weryfikacja salda i potwierdzeń oraz brak ponownej wysyłki niepewnych lub przerwanych dostaw. Odbiór pozostaje otwarty po zakończeniu sezonu.

- Uproszczona konfiguracja Console: `DUNE_API_URL` i `DUNE_API_KEY` zastępują `CONSOLE_URL`, `CONSOLE_API_KEY` i `ADMIN_CONSOLE_API_KEY`, a `ADAPTER_TOKEN` to teraz `DUNE_ADAPTER_TOKEN` dla adaptera Discord Console, który przyjmuje tylko własny token. Autoryzacja panelu, uprzywilejowany transport HTTPS/loopback i błąd startu przy wycofanych ustawieniach bez zmian co do celu. Usunięto przełączniki automatyzacji i dostaw sezonu.

- Dodano ilustrowane kategorie celów, podsumowania ukończenia i filtrowanie inspirowane Icehunter/dune-admin, z zachowanym przypisaniem MIT i oryginalną grafiką wektorową.

- Prywatne ankiety gildii: pytania jednokrotnego wyboru publikowane przez lidera, lokalne godziny zamknięcia, głosowanie aktualną postacią, zmiany i wycofywanie głosów, wyniki zbiorcze i wcześniejsze zamknięcie. Niezmienne opublikowane opcje, atomowe rewizje, terminy w momencie zapisu, ograniczona retencja i czyszczenie przy rozwiązaniu chronią głosowanie bez ujawniania głosujących w widokach członków.

- Wdrażanie rekrutów: prywatne przewodniki powitalne gildii, akceptacja zasad, przydatne miejsca, przydziały mentorów i postęp list kontrolnych dla postaci. Zweryfikowani liderzy sprawdzają postępy; zmienione zasady i pozycje wymagają ponownej akceptacji/ukończenia, z ograniczonym przechowywaniem, ochroną rewizji, zachowanymi szkicami i czyszczeniem przy rozwiązaniu.

- Wspólny katalog baz gildii: członkowie przeszukują prywatne lokalizacje i filtrują po mapie, przeznaczeniu i archiwizacji; zweryfikowani liderzy prowadzą dane kontaktowe, instrukcje dostępu i notatki. Ograniczone przechowywanie, konflikty rewizji, zachowane szkice i czyszczenie przy rozwiązaniu chronią koordynację bez zmiany uprawnień w grze i publikowania planów.

- Prośby o zasoby gildii: członkowie mogą prosić o materiały, deklarować dokładne ilości i zgłaszać dostawy; zamawiający lub liderzy osobno potwierdzają odbiór. Prywatne widoki, śledzenie częściowych dostaw, limity, konflikty rewizji i zachowane szkice chronią koordynację bez automatycznego przenoszenia przedmiotów czy waluty.

- Planer operacji gildii: liderzy planują wypady z miejscami zbiórki i liczbą miejsc na role, a członkowie mogą dołączać, zmieniać role lub rezygnować przed startem. Harmonogramy w czasie lokalnym, prywatne listy drużyn, ochrona przed konfliktami, zachowanie szkiców oraz anulowanie i kończenie przez lidera porządkują plany gildii.

- Tablica ogłoszeń gildii: obecni członkowie czytają prywatną wiadomość dnia, priorytety i przypięte ogłoszenia w Moja gildia. Świeżo zweryfikowani liderzy tworzą, edytują i usuwają posty, z ochroną przed konfliktami i zachowaniem szkiców po nieudanym zapisie.

- Nowa strona statusu usługi osadza raport dostępności hostingu HetrixTools z automatycznym dopasowaniem rozmiaru i zapasowym linkiem do raportu. Wymaga logowania.
- Nowa strona wydarzeń społeczności zbiera zawody, pule nagród, harmonogramy, instrukcje zgłoszeń i zasady. Członkowie mogą filtrować nadchodzące, bieżące i przeszłe wydarzenia; daty wyświetlają się w ich strefie czasowej.
- Pierwszy konkurs budowania baz oferuje 500 000 monet Solari i kilka nowych przedmiotów w grze. Daty, konkretne nagrody rzeczowe oraz szczegóły zgłoszeń i oceniania zostaną ogłoszone; lista nagród nie przyznaje automatycznie waluty ani przedmiotów.
- Arrakis Control zbudowano od podstaw jako wersję 2 z nowym wyglądem „Modern Dune”: głębokie obsydianowe tła, stonowane piaskowe panele, bursztyn przyprawy dla akcji i stanów aktywnych, ostre rogi i płaskie, twarde cienie.
- Nowa strona główna z własną tożsamością wydm, responsywnym nagłówkiem, ilustracjami funkcji i osobnymi sekcjami dla graczy, społeczności i operatorów serwerów. Nagłówek ma okrągłą odznakę V2; uproszczona stopka pokazuje markę i zastrzeżenie Funcom bez odznaki wersji.
- Nowa siatka rynku: ścisła plansza 5 × 5 z 25 ofertami na stronę, wyszukiwaniem, sortowaniem i filtrem Moje oferty. Usunięto stare moduły wywiadu i odkupu.
- Nowa strona pojazdów: przełącznik Własne / Udostępnione pojawia się tylko, gdy masz oba, i znika całkowicie, gdy nie masz dostępu. Pojazdy kontenerowe (BP_ContainerVehicle) pokazują pojemność ładunku i nie mają już paska paliwa.
- Nowy rynek baz: przesyłaj własne układy baz (JSON do 2 MiB) z tytułem, opisem i wymaganym zdjęciem frontowym, a potem przeglądaj, wyszukuj i filtruj udostępnienia społeczności według mapy. Każda baza ma stronę szczegółów z elementami, pobraniem układu i importem do mojej postaci. Właściciele mogą zmienić zdjęcie bez zmiany pozycji oferty lub usunąć oferty.
- Nowa strona posiadłości ze wskaźnikami czasu działania, wody i magazynu dla każdej własnej i udostępnionej bazy, pobieraniem planu i pełnoekranowym podglądem 3D.
- Nowa strona magazynu: przeszukuj ekwipunek, filtruj po pojemniku i przełączaj między siatką a listą.
- Nowa strona przeglądu z warunkami terenowymi na żywo dla Hagga Basin i Głębokiej Pustyni, odliczaniem Coriolisa, sumami z giełdy, 24-godzinnym wykresem populacji i układem sił Landsraad.
- Nowa strona postaci z parametrami życiowymi, pozycją we frakcjach, specjalizacjami, postępem podróży i założonym sprzętem.
- Gildie i Moja gildia zostały przebudowane: przeglądaj gildie rekrutujące, aplikuj z pytaniami gildii, rozmawiaj prywatnie z oceniającymi, zarządzaj składem i rangami, edytuj wymagania dołączenia, przesyłaj logo i przeglądaj podania. Pytania w podaniach obsługują krótki tekst, akapity, listy rozwijane, strefy czasowe, pola wyboru i liczby dziesiętne.
- Mapa na żywo ma teraz własną stronę dla Hagga Basin i Głębokiej Pustyni z widokami 2D i 3D, przeszukiwalnymi znacznikami, bazami, pojazdami i opcjonalną warstwą czasu rzeczywistego dla graczy online i obiektów świata. Zapasowy widok 2D pozostaje, gdy WebGL2 jest niedostępne.
- Opcjonalne automatyczne ogłaszanie każdego nowo wdrożonego wydania, wysyłane raz nawet przy jednoczesnym starcie kilku serwerów.
- Nowa publiczna strona dziennika zmian, do której prowadzą przyciski ogłoszeń, oraz czytelne maszynowo migawki wydań pod `/api/v2/changelog` i endpoint najnowszego wydania. Ogłoszenia panelu prowadzą bezpośrednio do tej historii wydań.
- Możesz teraz logować się adresem e-mail i hasłem, a także przez Discord. Hasło ustawisz po pierwszym logowaniu przez Discord. Sesje trwają 30 dni.
- Godziny są teraz pokazywane w Twojej strefie i języku, na przykład `Nov 7, 2026, 11:19 PM EST`, z automatyczną obsługą czasu letniego. Najedź na godzinę, by zobaczyć pełny czas lokalny i UTC. Dotyczy to „Last reading” na przeglądzie, dat publikacji baz, czatu gildii i czasów podań. Odliczania, np. cykl Coriolisa i kadencja Landsraad, nadal odliczają czas trwania.
- Strona dziennika zmian i ogłoszenia o wydaniach rozumieją pogrupowany format Patch Notes (New Features, Improvements, Fixes itd.).
- Opcjonalny czat na żywo łączy panel z Dune: Awakening przez istniejący protokół czatu gry zgodny z botem. Wybierz skonfigurowane miejsce, czytaj wiadomości graczy i wysyłaj z uwierzytelnionego konta panelu bez odświeżania strony.
- Czat na żywo łączy wiadomości z gry, panelu i zweryfikowanego przekaźnika Discord w jedną chronologiczną rozmowę. Przekazy z Discorda pokazują nazwę nadawcy i niebieską odznakę Discorda; prawdziwe wiadomości graczy zachowują odznakę Game, nawet gdy ich tekst naśladuje prefiks Discorda.
- Historia czatu jest przechowywana w Redis Streams, ze stronami początkowymi po 50 wiadomości, stronicowaniem starszych i konfigurowalnymi domyślnymi siedmioma dniami i 10 000 wiadomości na miejsce. Redis Pub/Sub i uwierzytelnione Server-Sent Events zapewniają aktualizacje na żywo i odzyskiwanie pominiętych wiadomości.
- Standardowy program startowy Node.js/Pterodactyl automatycznie uruchamia i nadzoruje most czatu, gdy czat jest włączony. Przychodzące wiadomości z gry są pobierane, zanim ktoś otworzy czat, a proces udostępnia lokalne endpointy stanu, gotowości i metryk bez treści.
- TLS RabbitMQ przyjmuje pełne certyfikaty PEM bezpośrednio w `.env`, także wieloliniowe i z eskejpowanymi nowymi liniami. Opcjonalne certyfikaty i klucze klienta obsługują wzajemne TLS; dotychczasowe ustawienia plików nadal działają.
- Zdjęcia profilowe Discorda są teraz przechowywane jako bajty obrazu w Redis i serwowane przez uwierzytelnione adresy panelu w nawigacji, profilach i czacie. Przeglądarki nie pobierają już ich z CDN Discorda; brakujące pobiera serwer i zapisuje przed podaniem.
- Solaris Exchange dodaje kasynowe lobby w stylu Diuny, portfel, historię rund, narzędzia uczciwości i zasady. Sześć gier to The Emperor's Hand (Blackjack), The Spice Wheel (ruletka), Fate of Arrakis (kości), Spice Harvest (miny), Ornithopter Run (crash) i The Great Houses (rzut monetą).
- Zakłady w kasynie używają prawdziwych Solari z gry przez portfel oparty na Redis, z saldami w dokładnych liczbach całkowitych, rezerwacją stawek, idempotentnym rozliczaniem, zobowiązanymi seedami serwera i konfigurowalnymi limitami stawek i wypłat. Wpłaty, wypłaty i zakłady są domyślnie wyłączone; przed włączeniem ruch prawdziwych pieniędzy wymaga weryfikacji dla danego wdrożenia.

### Community Contributions

- Studio wyglądu zawiera 66 motywów z PR #298, z zachowanym przypisaniem MIT z upstreamu i osobnymi warunkami danych próbek.
- Ilustrowane kategorie celów sezonu i grafiki wektorowe zainspirował Icehunter/dune-admin i zachowują przypisanie MIT z upstreamu.
- Integracje restartów, stanu i kopii korzystają z dokumentacji API i strukturalnych kontraktów odpowiedzi Dune Console od Red-Blink; nieobsługiwane dowody pozostają wyraźnie niedostępne.

### Improvements

- Mapy na żywo mają osobne pozycje nawigacji i legendę dopasowaną do warstw obecnych w każdym odczycie.
- `npm run env:migrate` automatycznie aktualizuje istniejący `.env`: zmienia nazwy zastąpionych zmiennych, usuwa wycofane, dodaje nowe jako zakomentowane pola, zachowuje kopię ze znacznikiem czasu i nigdy nie wypisuje wartości. Uruchamia się też przed `npm run dev` i `npm start`.
- Konfiguracja Console uproszczona do `DUNE_API_URL`, `DUNE_API_KEY` i `DUNE_ADAPTER_TOKEN` zamiast `CONSOLE_URL`, `CONSOLE_API_KEY`, `ADMIN_CONSOLE_API_KEY` i `ADAPTER_TOKEN`. Produkcja nie startuje na wycofanych nazwach bez zamienników. Egg Pterodactyl udostępnia nowe zmienne jako ukryte sekrety.
- Dopracowanie w stylu Console na komputerze i telefonie ze wspólnymi pomocnikami przycisków, kart, menu i kontrolek używanymi w sezonach i personalizacji.
- Rozszerzono pokrycie integracji Redis i przywracania klastra, w tym zapisy stanu początkowego, odbioru i dostaw na prawdziwych celach samodzielnych i sześciowęzłowych klastrach.
- Wszystkie wytyczne dla agentów kodujących są teraz w jednym `AGENTS.md`; foldery reguł dla narzędzi i pliki towarzyszące usunięto.
- Rozszerzono pokrycie komponentów, dostępności i responsywności na projekty Chromium, Safari, iPhone i Android.

- Weryfikacja Redis Cluster działa przy pushach V2 z trzema węzłami głównymi i trzema replikami, zachowując logi testów i końcową topologię. Szersze testy na prawdziwym Redis sprawdzają współbieżność przelewów, niepewność i uzgadnianie, odzyskiwanie wielostronicowe i przerwane rozliczanie rundy po ponownym połączeniu. Połączenia puli klastra nie dziedziczą już wyboru bazy z trybu samodzielnego, a zamknięcie puli zamyka wszystkie połączenia.

- Końcowy audyt wydania sprawdza 25 tras członków przy sześciu szerokościach komputera, tabletu i telefonu, automatyzację WCAG 2.0/2.1/2.2 AA, nawigację klawiaturą i ograniczony ruch. Poprawiono formularze przesyłania baz i uczciwości na małych ekranach, czytelny tekst drugorzędny, ogłaszanie ładowania i semantykę niedostępnych wskaźników. Dodano oczyszczone zrzuty z buildu produkcyjnego strony głównej, przeglądu, kasyna, Blackjacka, ustawień dźwięku i nawigacji.

- Zalogowani odwiedzający widzą teraz przyciski otwarcia panelu zamiast zachęt do logowania przez Discord. Górne paski dla niezalogowanych pokazują tylko markę i Zaloguj się, także na telefonach.
- Ogłoszenia o wydaniach i postępach na Discordzie używają teraz tokenu głównego bota i kontenerów Components V2 zamiast webhooków. Opublikowane wydarzenia społeczności ogłaszają się automatycznie, aktualizują istniejące posty i dokładnie raportują oczekujące lub niepewne wyniki.
- Duże ogłoszenia dziennika zmian dzielą pełne informacje i kategorie na numerowane wiadomości zamiast cicho ucinać wydanie. Zbyt długie pojedyncze wpisy są kontynuowane w częściach, a ogłoszenia przekraczające limit 50 wiadomości są odrzucane przed wysłaniem.
- Ogłoszenia o wydarzeniach odzyskują znane błędy przez niepokrywające się skanowanie w tle. Cofnięcie publikacji zastępuje ogłoszenie informacją o wycofaniu bez ujawniania prywatnych zmian szkicu; zapisy wydarzeń są oddzielone od wyników dostarczenia na Discord.
- Wspólne śledzenie ogłoszeń na Discordzie używa dzierżaw Redis i zapisanego zamiaru wysłania. Niezmienione wiadomości nie są publikowane ponownie, limity powodują wycofanie, a niepewne pierwsze utworzenie nie jest ślepo ponawiane po przekroczeniu czasu lub restarcie.
- Logi konsoli mają wyrównane kolumny poziomu i usługi, odrębne kolory Redis i mostu czatu oraz czytelne wiersze metadanych zamiast wbudowanego JSON. Wpisy audytu mają ten sam styl, z jasnymi komunikatami logowania i wylogowania, kolorowymi wynikami i identyfikatorami korelacji. Filtrowanie sekretów i strukturalne rekordy audytu w Redis pozostają; narzędzia przesyłające logi konsoli muszą się dostosować do czytelnego formatu.
- Status mostu czatu to teraz jedna zwięzła linia: bezczynne połączenia mówią, że czekają na wiadomości; aktywne podsumowania pokazują liczbę odebranych i zapisanych, a liczniki wyjątków tylko gdy wystąpiły. Identyczne podsumowania się nie powtarzają, awarie i przeciążenie dają ostrzeżenia, a pełna diagnostyka jest na DEBUG i w endpoincie metryk.
- Powtarzające się nawiązywanie połączeń puli Redis jest teraz tylko na DEBUG, co skraca zwykłe wyjście startowe. Ustawienie `NO_COLOR` wyłącza kolory ANSI, a przekierowane wyjście startowe nie jest już czyszczone jak w interaktywnym terminalu.
- Publiczny dziennik zmian ma szerszy układ wydań, karty kategorii, liczniki, wyszukiwanie we wszystkich wpisach, filtry kategorii i rozwijane podglądy. Kod w linii i wyróżnienia nadal są bezpiecznie renderowane jako tekstowe elementy React.
- Istniejące sesje zalogowanych automatycznie pobierają brakujące pseudonimy z serwera Discord bez wylogowywania. Nieudane opcjonalne odświeżenia profilu czekają pięć minut; zwykłe sprawdzanie autoryzacji i unieważnianie sesji nadal obowiązują.
- Strona główna używa teraz lokalnych ilustracji panelu, mapy i gildii zamiast przedstawiać przykładową telemetrię jako dane na żywo. Opisy funkcji prowadzą do ich stron, a akcje w nagłówku i na końcu zależą od bieżącej sesji.
- Strony są teraz renderowane na serwerze, a wspólne dane krótko buforowane, więc wielu członków otwierających tę samą stronę kosztuje jedno zapytanie do serwera gry zamiast wielu.
- Limity odczytu chronią panel: 120 odczytów na minutę na połączenie i 2400 na minutę ogółem (regulowane przez `API_GLOBAL_READ_LIMIT`).
- Ceny, stany magazynowe i inne bardzo duże liczby są przechowywane dokładnie i formatowane tylko przy wyświetlaniu.
- Wyszukiwanie, sortowanie, filtry i stronicowanie na stronach rynku, rynku baz i magazynu są w pasku adresu, więc każdy widok można dodać do zakładek i udostępnić.
- Lepsza dostępność: link przeskoku do treści, nawigacja przyjazna klawiaturze, czytelne dla czytników wartości wskaźników i wyłączanie wszystkich animacji, gdy system prosi o ograniczony ruch.
- Redis używa teraz ioredis i może działać na Redis Cluster po ustawieniu `REDIS_CLUSTER_NODES`. Wszystkie operacje na wielu kluczach używają kluczy z tagami hash, więc działają na klastrze.
- Podglądy linków do panelu pochodzą teraz z metadanych strony i używają publicznego `APP_URL`.
- Informacje o wydaniach używają nowego formatu Patch Notes, a workflow wydania publikuje sekcję zgodną z wersją pakietu.
- Strony dla zalogowanych używają teraz do 1600 pikseli szerokości zamiast wąskiej wyśrodkowanej kolumny, a przegląd to responsywna siatka: warunki przyprawy i Twoja postać, cztery karty podsumowań, a potem populacja serwera i Landsraad. Liczby w podsumowaniach są wyrównane w kolumnach, a małe etykiety powiększono dla czytelności.
- Karta warunków przyprawy pokazuje teraz odliczanie Coriolisa i ostatni odczyt jako dwie czytelne liczby, a karta rytmu serwera mówi słowami, gdy nikogo nie było online, zamiast rysować płaską linię.
- Stopka to teraz tylko znak Arrakis Control i „Fan-made. Not affiliated with Funcom.” bez linków.
- Kod jest teraz uporządkowany według funkcji (`src/features/…`) ze wspólnymi elementami w `src/components`, `src/server` i `src/lib`, a testy automatyczne pilnują układu, granicy przeglądarka/serwer i listy plików w katalogu głównym. Poradniki do tego są w `docs/architecture/`.
- Znacznie więcej testów automatycznych obejmuje teraz rynek, pojazdy, logowanie, adresy klientów, zachowanie Redis Cluster i ponowne sprawdzanie sesji.
- Czat na żywo ma responsywny układ: Twoje wiadomości po lewej, innych po prawej. O autorstwie w panelu decydują identyfikatory kont panelu. Wiadomości z gry, przekaźnika Discord i starsze są grupowane wizualnie według nazwy powiązanej postaci oraz nazwy użytkownika, nazwy wyświetlanej lub pseudonimu z Discorda; zgodność nazw wpływa tylko na wygląd i nigdy nie autoryzuje operacji na koncie. Zdjęcia profilowe, odznaki źródeł, separatory dat, znaczniki czasu i czytelniejsze pole pisania ułatwiają śledzenie rozmów na komputerze i telefonie.
- Czat zachowuje miejsce po wczytaniu starszej historii, oferuje skok do nowych wiadomości, gdy przewiniesz w górę, i ogranicza liczbę wiadomości w długo działającej karcie. Zmiana miejsca odrzuca nieaktualną historię, wysyłki i subskrypcje poprzedniego.
- Status publikacji w czacie publicznym to teraz `Sent`, `Sending`, `Not sent` lub `Unconfirmed`, bez nazw infrastruktury na stronie. Sent oznacza, że zgłoszenie przyjęto; nie twierdzi, że gra je wyświetliła.
- Potwierdzone błędy publikacji czatu są ponawiane łącznie do trzech prób z krótkimi przerwami i jednym stałym identyfikatorem wiadomości. Po ostatniej porażce wiadomość znika ze wspólnej rozmowy i pojawia się tylko u nadawcy w prywatnej informacji `Not sent` z przyciskiem `Dismiss message`.
- Połączenia i kanały wydawcy RabbitMQ są używane ponownie. Przywracanie brokera i procesu używa ograniczonego wycofywania, odtwarza powiązania konsumentów po ponownym połączeniu i wyłącza się razem z panelem przy SIGINT lub SIGTERM.
- Konsument panelu używa własnej wyłącznej kolejki generowanej przez brokera, zgodnej z uprawnieniami istniejącego brokera gry, bez konkurowania z botem Discord i bez nazwanych exchange dead-letter. Liczba kolejek, wiek wiadomości, prefetch i ponowienia przetwarzania są ograniczone.
- Przechowywanie awatarów Discorda używa zgodnej z klastrem, ograniczonej pamięci do 512 obrazów, z usuwaniem najdawniej używanych i wygasaniem po 30 dniach bezczynności. Zachowane obrazy są dostępne podczas awarii Discorda, a zmiana skrótu awatara wybiera nowy obraz po ponownej weryfikacji konta.
- Własność ofert na rynku obsługuje teraz klucze właściciela oparte na HMAC, z narzędziem migracji starszych ofert. Publikowanie, usuwanie, rozliczanie miejsca i sprawdzanie limitów są w Redis atomowe.
- Pełnoekranowe podglądy baz i modele na mapie mają wspólny katalog elementów, teren i natywne transformacje, łącznie z warstwami materiałów i zasięgiem pentashield. Renderowane są tylko pobliskie modele, usuwane przy zmianie widoku lub wyboru.
- Dokumentację zebrano w `docs/`: instalacja, konfiguracja, funkcje, API, integracje, bezpieczeństwo, operacje, migracja i rozwiązywanie problemów. Spisy repozytorium, zasady rozmieszczenia i adaptery narzędzi AI mają jeden autorytatywny kontrakt projektu.
- GitHub Actions sprawdza teraz jakość, dokumentację, konfigurację asystentów, bezpieczeństwo workflow i zależności. Weryfikacja przeglądarkowa działa na czterech shardach CI, obok niej test dymny produkcji, a osobne jednorazowe zestawy Redis obejmują tryb samodzielny i klaster.
- Automatyzacja wydań wymaga udanego CI dla stabilnej wersji już na `main`. Publikuje dokładne archiwum źródeł, sumę SHA-256 i egg Pterodactyl; instalator sprawdza archiwum i domyślnie odmawia przy brakujących lub błędnych danych integralności.
- Przelewy Solari wymagają świeżego sprawdzenia powiązanej postaci i postaci offline. Korekta w Console musi potwierdzić dokładną walutę, kwotę, stan offline i oczekiwane saldo przed rozliczeniem portfela; niejasne wyniki trafiają do kwarantanny zamiast automatycznego ponawiania. Odzyskiwanie obsługuje przerwane rezerwacje i rozliczanie rund bez dublowania salda.

### Fixes

- Liczby uczestników w sumach sezonu zaczynają się teraz od pierwszej zapisanej aktywności członka, a nie od utworzenia pustego rekordu przez śledzenie.
- Istniejące poziomy postaci i ukończone podróże nie kończą już od razu nowego sezonu.
- Odczyty ekwipunku resetują się przy zmianie kontekstu konta, akcje na tablecie zawijają się, wyświetlone potwierdzenia czatu są weryfikowane, a nawigacja po komendach pozostaje w granicach układu komputerowego.
- Siatki i etykiety przesyłania baz nie wychodzą już poza wąskie ekrany, a siatka magazynu mieści się na telefonach.
- Siedmiokartowa nawigacja gildii mieści się na szerokość, a dane testowe przeglądarki dla sezonów są izolowane między shardami CI i ponowieniami.

- Liczniki dziennika zmian rozróżniają aktualizacje wydań od pojedynczych zmian, więc wersja 2 jest pokazana jako jedna aktualizacja. Zaznaczony tekst ma widoczne niebieskie podświetlenie przy kopiowaniu.
- Przywrócono wspólne zmienne kolorów CSS Obsidian, Sand i Spice, więc przyciski główne, obwódki fokusu i style funkcji znów mają zamierzone kolory.
- Kontrolki i marka w nagłówku dopasowują się do wąskich ekranów, zachowując wygodne pola dotyku. Nawigacja dopasowuje się do wąskich ekranów bez poziomego przewijania.
- Naprawiono odczytywanie list węzłów Redis Cluster z adresami IPv6 z błędnym hostem i portem.
- Awaria lub limit Discorda przy ponownym sprawdzaniu logowania hasłem nie jest już traktowana jako cofnięte połączenie z Discordem.
- Siatka ładowania rynku przewija się teraz wewnątrz obszaru na telefonie zamiast rozpychać całą stronę poza ekran.
- Aktualizacje dostarczenia czatu nie próbują już dopisywać istniejącego identyfikatora Redis Stream. Osobne wygasające rekordy stanu są nakładane na historię, więc zmiana stanu nie może kolidować z zapisaną wiadomością ani pozostawić jej wiecznie oczekującej.
- Błędy sieci w przeglądarce i utracone potwierdzenia publikacji pozostają teraz `Unconfirmed` zamiast być raportowane jako pewna porażka. Niepewne wysyłki nigdy nie są ponawiane automatycznie; celowe sprawdzenie statusu używa pierwotnego klucza idempotencji.
- Ponowione lub równoległe żądania tej samej wiadomości czatu nie rozpoczynają już kolejnej sekwencji publikacji. Ponownie dostarczone zdarzenia przychodzące są atomowo deduplikowane przed powiadomieniem na żywo.
- Uzgadnianie SSE odświeża nierozstrzygnięte stany dostarczenia, chroni przed nadpisaniem nowszych stanów starymi zdarzeniami, subskrybuje przed wczytaniem historii i sprząta nasłuchiwacze po wyjściu klientów. Strumienie pozostają trwałym źródłem odzyskiwania, gdy powiadomienia Pub/Sub zostaną pominięte.
- Nieprawidłowe, wygasłe lub należące do innego miejsca rekordy Stream są odrzucane przy odczycie historii i uzgadnianiu, a kursory stronicowania i tak je mijają. Spóźnione zdarzenia z poprzedniego miejsca nie mogą przeciec do nowo wybranej rozmowy.
- Proces odbioru nie kończy się już błędem przy próbie zadeklarowania własnego exchange dead-letter, na który istniejący broker gry nie pozwala. Jego koperta wychodząca, dokładne klucze tras z rozróżnianiem wielkości liter i właściwości AMQP pozostają zgodne z botem referencyjnym.
- Uwierzytelnione obrazy profilowe używają teraz spójnych inicjałów zastępczych, gdy przechowywanie Redis lub ładowanie obrazu jest niedostępne, zamiast zostawiać zepsuty obraz w nawigacji, profilach lub czacie.

### Security

- Tylko strona aktywności pokera może być osadzana w ramce i tylko przez Discorda; wszystkie inne są nieosadzalne. Logowanie aktywności weryfikuje z Discordem rolę członka i instancję aktywności.
- Postęp sezonu, odbiory i dostawy są związane z kanonicznymi identyfikatorami pionka i kontrolera, używają atomowych rekordów CAS i nigdy nie przyjmują dowodów, kwot ani odbiorców od klienta.
- Token adaptera Discord jest oddzielny od klucza API Console, a uprzywilejowany transport Console wymaga HTTPS lub loopback.
- Role moderatora, recenzenta wydarzeń i przeglądającego kopie są niezależnie weryfikowane z aktualnym członkostwem w gildii Discord i domyślnie odmawiają. Dowody spraw, ocenianie wydarzeń i dowody kopii nigdy nie dziedziczą uprawnień lidera gildii, administratora ani siebie nawzajem.

- Członkowie, którzy opuszczą serwer Discord lub stracą wymaganą rolę, są teraz wylogowywani w ciągu 30 minut. Gdy Discord jest nieosiągalny, sesja pozostaje ważna do 6 godzin od ostatniego udanego sprawdzenia.
- Logowanie hasłem za każdym razem ponownie sprawdza gildię i rolę na Discordzie. Hasła są haszowane scrypt, tokeny odświeżania Discorda szyfrowane przed zapisem, a z kontem można powiązać tylko e-mail zweryfikowany przez Discorda.
- Logowanie hasłem jest ograniczone na e-mail, na połączenie i na parę e-mail–połączenie.
- Limity ufają teraz tylko adresowi dopisanemu przez Twoje reverse proxy do `X-Forwarded-For`, więc sfałszowany nagłówek nie może wybrać innego koszyka limitu. Ustaw `TRUSTED_PROXY_COUNT` na liczbę proxy przed panelem (domyślnie 1, użyj 0 przy bezpośrednim wystawieniu).
- Przesyłane pliki są liczone w trakcie, obrazy rozpoznawane po zawartości, a nie nazwie pliku, a każde nowe żądanie zmiany sprawdza, czy pochodzi z samego panelu.
- Żądania ogłoszeń na Discordzie wyłączają automatyczne wzmianki, używają stałego źródła API Discorda po HTTPS, odrzucają przekierowania i sprawdzają, czy skonfigurowane kanały należą do gildii panelu. Tokeny bota i surowe błędy dostawcy nigdy nie trafiają do przeglądarki ani podglądów.
- Ustawienia gildii, zmiany składu i decyzje o podaniach wymagają świeżo zweryfikowanego przywództwa powiązanej postaci. Dzierżawy przeglądu, sprawdzanie generacji i idempotencja chronią równoległe decyzje i ponowne podania; prywatne rozmowy są ograniczone do zamierzonych uczestników.
- Endpointy historii, wysyłania i SSE czatu niezależnie wymagają sesji i skonfigurowanego miejsca. Wysyłanie wymusza sprawdzanie tego samego pochodzenia, ograniczoną długość tekstu i limity na członka i miejsce; treść czatu jest renderowana jako tekst.
- Weryfikacja łańcucha certyfikatów i nazwy hosta RabbitMQ pozostaje włączona. Wbudowany PEM ma pierwszeństwo przed ścieżkami plików; błędne certyfikaty, niekompletne tożsamości klienta i niezgodne klucze bezpiecznie zawodzą bez logowania treści certyfikatów, kluczy prywatnych, haseł ani adresów z poświadczeniami.
- Pobieranie awatarów używa stałego endpointu Discorda po HTTPS bez przekierowań i przekazywania poświadczeń sesji, z limitem pięciu sekund, ścisłą kontrolą PNG i ograniczonym rozmiarem. Uwierzytelnione chybienia pamięci mają limity na członka i całe wdrożenie, a równoległe pobrania są ograniczone.
- Content Security Policy przeglądarki nie dopuszcza już CDN Discorda jako źródła obrazów. Odpowiedzi z obrazami profilowymi są prywatne, no-store, chronione przez `nosniff` i ograniczone do użycia z tego samego pochodzenia.
- Zdarzenia audytu bezpieczeństwa są redagowane i ograniczone, a indeksy sesji umożliwiają unieważnianie bez ujawniania surowych tokenów. Uprawnienia workflow, przypięte akcje i kontrole źródła wydań ograniczają uprzywilejowaną automatyzację do zaufanych ścieżek.
- Trasy kasyna wyprowadzają właściciela portfela z sesji i trzymają nieujawniony stan gry na serwerze. Niepewne korekty walut nigdy nie są automatycznie powtarzane, a niepewne przelewy trafiają do kwarantanny.
- Start ostrzega, gdy `DUNE_API_URL` używa zwykłego HTTP na publicznym hoście, bo klucz API Console leciałby niezaszyfrowany. Logowanie aktywności pokera jest ograniczone na aktywność i na adres, więc gracze za proxy Discorda nie dzielą jednego małego budżetu. Audyt startowy z 2026-11-26 jest w `docs/security/audit-2026-11-26.md`.

### Privacy

- Własność na rynku używa nieprzezroczystego klucza wydawcy zamiast ujawniać identyfikator konta jako klucz właściciela oferty.
- Twój adres e-mail pozostaje na serwerze i nigdy nie jest wysyłany do przeglądarki.
- Ładowanie zdjęcia profilowego nie łączy już przeglądarki członka bezpośrednio z CDN Discorda. Serwer panelu pobiera brakujący obraz raz do pamięci i obsługuje kolejne żądania z Redis, dopóki jest przechowywany.
- Oczekujące, nieudane i niepewne wiadomości czatu z panelu są wyłączone ze wspólnej historii i SSE. Ostateczne porażki pozostają lokalnie w otwartej rozmowie nadawcy; odrzucenie informacji nie wysyła żądania usunięcia ani ponowienia. Ograniczone rekordy wewnętrzne zostają dla idempotencji i uzgadniania.
- Logi operacyjne czatu, kontrole stanu i metryki pomijają treści wiadomości i poświadczenia brokera. Wbudowane klucze prywatne TLS nigdy nie są zapisywane do tymczasowych plików certyfikatów.
- Szkice wydarzeń społeczności są wyłączone ze stron członków i API odczytu. Token bota Discord pozostaje po stronie serwera.

### Removed

- Panel nie publikuje już dzienników zmian na Discordzie; jedynym publikującym je jest bot Arrakis Control, który czyta `/api/v2/changelog`. Usunięto `CHANGELOG_CHANNEL_ID` i `CHANGELOG_AUTO_ANNOUNCE`. Ogłoszenia wydarzeń społeczności bez zmian.
- Usunięto stronę mapy Overland, jej pozycję w nawigacji i obraz: Console nie raportuje dla niej punktów zainteresowania ani pozycji na żywo.
- Usunięto obszar administratora, API administratora, związaną konfigurację i interfejsy ręcznego uzgadniania. Wyspecjalizowane procesy po stronie serwera obsługują odzyskiwanie i poddają niepewne wyniki kwarantannie.
- Usunięto poradnik projektu dla konkretnego narzędzia i jego walidację; wspólne instrukcje dla agentów kodujących są w `AGENTS.md`.
- Usunięto menu nawigacji More, foldery reguł agentów dla narzędzi (Cursor, Windsurf, Cline, Roo, Continue, Codex, Copilot), pliki towarzyszące Codex, Kimi i Gemini oraz wycofane zmienne `CONSOLE_*`, `ADMIN_CONSOLE_API_KEY` i `ADAPTER_TOKEN`.

- Usunięto pliki Docker build, Compose i ignorowania w katalogu głównym, skrypty startowe kontenera i własny obraz aplikacji. Wydania używają standardowego środowiska Node.js w Pterodactyl, a opcjonalny czat startuje przez istniejący program startowy Node.js bez dodatkowego wymaganego menedżera procesów.
- Usunięto drugi rząd nawigacji, który był pod górnym paskiem.
- Usunięto sezonowe motywy kalendarzowe i widżet ogłoszeń Announcify.
- Usunięto moduł karty podglądu linku Discord, zastąpiony standardowymi metadanymi strony.
- Usunięto jednostronicowy portal z przełącznikiem `?view=`, zastąpiony osobnymi stronami z własnymi adresami.
- Usunięto techniczne nazwy brokera i klucze tras z publicznego widoku czatu, a nieudane wysyłki nie zostają już jako wpisy we wspólnej rozmowie ani nie oferują automatycznego ponownego wysłania.
- Dostarczanie dziennika zmian przez webhook i jego ustawienie URL zastąpiono wspólnym tokenem bota Discord i skonfigurowanymi identyfikatorami kanałów. Bot nie przejmuje ani nie edytuje istniejących postów webhooka.
- Usunięto demonstracyjne kredyty kasyna i uzupełnianie; Exchange używa prawdziwych Solari i jawnej bramki włączenia po stronie serwera.

### Upgrade Notes

- Ustaw `MODERATOR_DISCORD_ROLE_IDS` tylko dla obszaru spraw moderatora, a `EVENT_REVIEWER_DISCORD_ROLE_IDS` osobno dla przeglądu i oceniania zgłoszeń na wydarzenia. Każde wymaga aktualnej weryfikacji roli w gildii Discord i nie daje innych uprawnień.
- Ustaw `BACKUP_VIEWER_DISCORD_ROLE_IDS` na osobne role Discord uprawnione do oglądania statusu kopii i nadaj kluczowi Console zakres `backups:read`. Skonfigurowany bot Discord musi móc czytać członków gildii.
- Ustaw `AUTH_SECRET` na co najmniej 32 losowe znaki. Jest wymagany w produkcji.
- W portalu deweloperskim Discorda zmień adres przekierowania OAuth2 na `<APP_URL>/api/auth/callback/discord`.
- Przy zatrzymanym panelu uruchom `npm run redis:rekey` na próbę i `npm run redis:rekey -- --apply`, aby zmienić nazwy istniejących kluczy Redis, a potem uruchom wersję 2. Dane do klastra przenieś dopiero później.
- Po aktualizacji każdy zostanie raz poproszony o ponowne zalogowanie.
- Aby włączyć ogłoszenia na Discordzie, ustaw tylko po stronie serwera `DISCORD_BOT_TOKEN`, `CHANGELOG_CHANNEL_ID` i `COMMUNITY_EVENTS_CHANNEL_ID`. Można użyć istniejącego głównego bota; nie trzeba dodatkowego procesu ani sesji Gateway. Usuń przestarzałe `CHANGELOG_WEBHOOK_URL`. Opcjonalnie ustaw `CHANGELOG_AUTO_ANNOUNCE=true`; pierwsze uruchomienie zapisuje bieżące wydanie jako punkt odniesienia zamiast odtwarzać stare.
- Daj botowi View Channel, Send Messages i Read Message History na skonfigurowanych kanałach tekstowych lub ogłoszeń. Oba kanały muszą należeć do `DISCORD_GUILD_ID`; publiczny `APP_URL` po HTTPS dostarcza linki ogłoszeń. Trzymaj token poza Git i logami i wpisz go przez ukryte ustawienie sekretu przy korzystaniu z egga Pterodactyl.
- Każde stabilne wydanie dołącza teraz gotowy egg Pterodactyl (`egg-arrakis-control-dashboard.json`) do wydania na GitHubie. Egg pobiera najnowsze wydanie i buduje je w `/home/container`; host dostarcza `SERVER_PORT`.
- Użyj Node.js 22 lub nowszego. Zbuduj przez `npm run build` i uruchom przez `npm start`; `npm run dev` zachowuje program startowy dla programistów. Docker nie jest wymagany.
- Przed zachowaniem opublikowanych ofert rynku utrzymuj `OWNER_KEY_SECRET` stabilny i oddzielny od innych poświadczeń. Przejrzyj `npm run marketplace:rekey` i przewodnik migracji przed zmianą kluczy właścicieli; starsze klucze są przyjmowane do czasu migracji.
- Aby włączyć czat na żywo, ustaw `CHAT_ENABLED=true`, `RABBITMQ_URL`, `CHAT_BRIDGE_FUNCOM_ID` i `CHAT_SERVERS` z dokładnymi kluczami map (z rozróżnianiem wielkości liter). Program startowy sam uruchamia proces; `npm run chat:bridge` to osobna komenda diagnostyczna i nie może działać obok nadzorowanego procesu.
- Konto czatu na brokerze potrzebuje istniejącego exchange `chat.map` oraz uprawnień do kolejek `amq.gen-*` generowanych przez brokera, powiązań i publikowania. `CHAT_BRIDGE_QUEUE` zostaje tylko dla zgodności i jest ignorowane; nie trzeba tworzyć nazwanych zasobów dead-letter panelu.
- Dla TLS RabbitMQ użyj `amqps://` z wbudowanym `RABBITMQ_TLS_CA`, opcjonalną parą `RABBITMQ_TLS_CERT` i `RABBITMQ_TLS_KEY` lub ich wariantami `_PATH`. `RABBITMQ_CA_FILE` pozostaje starszym zapasem dla pliku CA. Ufaj wystawiającemu CA lub jawnie zaufanemu samopodpisanemu certyfikatowi serwera; certyfikat serwera nie jest tożsamością klienta. Użyj nazwy hosta zgodnej z certyfikatem i nie wyłączaj weryfikacji.
- Ustaw `CHAT_DISCORD_BOT_FUNCOM_ID` tylko na dokładny identyfikator Funcom zaufanego bota przekaźnika, aby włączyć przypisywanie do Discorda. Ujmuj w cudzysłów wartości środowiskowe zawierające `#`. Redis automatycznie zapewnia istniejącą pamięć awatarów; nie trzeba katalogu obrazów ani nowych ustawień.
- Istniejąca historia czatu w Redis przetrwa restarty panelu, dopóki jest przechowywana, ale wyłączna kolejka odbioru RabbitMQ nie zbiera zaległości offline. Wiadomości wysłanych, gdy żaden konsument panelu nie był połączony, nie da się odzyskać z Redis, jeśli nie zostały wcześniej zapisane. Potwierdzenie wydawcy nie dowodzi dostarczenia w grze.
- Wydarzenia społeczności inicjują pierwszy konkurs raz na magazyn Redis i zachowują edycje po restartach. Opublikowane wydarzenia są rozważane do automatycznych ogłoszeń na Discordzie przy starcie i po zapisach; skonfiguruj bota i kanał przed włączeniem tego w produkcji.
- Trzymaj `CASINO_SOLARIS_ENABLED=false`, dopóki proces przelewów i uzgadniania nie zostanie niezależnie zweryfikowany dla Twojego wdrożenia. Przejrzyj `CASINO_MAX_WAGER` i `CASINO_MAX_PAYOUT` przed włączeniem prawdziwych zakładów; nie ma zapasowych pieniędzy demo.
- Te informacje opisują zaimplementowany kod, a nie twierdzenie, że każda integracja jest zweryfikowana w produkcji. Dostarczanie w grze na żywo, jednorazowe skrypty Redis w trybie samodzielnym i klastrowym, uprawnienia kanałów Discord i prawdziwe przelewy Solari wymagają sprawdzenia odpowiedniej infrastruktury. Pozostałe ograniczenia opisują poradniki funkcji i postępu w `docs/`.
