# Arrakis Control Dashboard – informacje o wydaniach (polski)

<!-- Tłumaczenie docs/changelog/dashboard.md. Te same sekcje i tyle samo punktów co w oryginale, inaczej tłumaczenie nie jest używane. -->

## [2.0.20] - 2026-12-06

### Nowe funkcje

- **Egg Pterodactyla aktualizuje się sam**: z `PTERODACTYL_URL` i kluczem API aplikacji (`PTERODACTYL_APPLICATION_KEY`) każde nowe wydanie aktualizuje teraz także egg panelu, a nie tylko polecenie startowe i obraz Dockera serwera. Nowe ustawienia pojawiają się w zakładce Startup z wartościami domyślnymi, zmienione opisy, wartości domyślne i reguły są odświeżane, nieistniejące już ustawienia są usuwane, a skrypt instalacyjny i obrazy idą za wydaniem; opis egga pokazuje odpowiadające mu wydanie, a już ustawione wartości nigdy się nie zmieniają. Na panelach Pelican robi to bezpośrednio API (daj kluczowi odczyt i zapis Eggs). API Pterodactyla nie potrafi edytować eggów, więc tam aktualizacja loguje się do panelu administracyjnego jako `PTERODACTYL_ADMIN_USER` z `PTERODACTYL_ADMIN_PASSWORD` (plus `PTERODACTYL_ADMIN_TOTP_SECRET`, jeśli konto używa dwuetapowego logowania), importuje nowy egg, sprawdza go i się wylogowuje; reCAPTCHA panelu musi być wyłączona. Bez logowania administratora nowy egg zapisuje się jako `.arrakis/pterodactyl-egg.json`, a konsola raz na wydanie podaje różnice. Zmieniany jest tylko egg samego panelu, nieudane logowanie jest ponawiane najwcześniej po 6 godzinach, a `PTERODACTYL_EGG_SYNC=false` zostawia egg w spokoju.
- **Wszystkie ustawienia w panelu**: każda zmienna egga jest teraz widoczna i edytowalna w zakładce Startup serwera, łącznie z sekretami, które wcześniej widział tylko administrator panelu, a egg oferuje też `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` i `ARRAKIS_ENV_MIGRATE`. Każdy z dostępem do Startup na serwerze może odczytać sekrety, więc dawaj ten dostęp tylko zaufanym osobom.
- **Ranking przetworzonego lodu**: nowa strona **Przetworzony lód** w Rankingach układa postacie według przetworzonego lodu, licząc to, co mają przy sobie, plus to, co leży w ich bazach, z podziałem w każdym wierszu i polem wyszukiwania. Współdzielona baza liczy się tylko dla właściciela, a konsola gry jest odczytywana najwyżej co dziesięć minut dla wszystkich.
- **Najlepsi budowniczowie baz**: nowa strona **Budowniczowie** w Rankingach układa postacie według elementów konstrukcji w posiadanych bazach, a potem według postawionych obiektów, z liczbą baz każdej postaci i polem wyszukiwania. Korzysta z tego samego odczytu konsoli gry co strona przetworzonego lodu.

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
- **Dołącz do naszego Discorda**: strona główna i strona logowania zawierają teraz link do społecznościowego Discorda, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU), a gdy logowanie cię odrzuca, bo nie ma cię jeszcze na serwerze, komunikat prowadzi prosto do zaproszenia. `DISCORD_INVITE_URL` zmienia link (adres `discord.gg` lub `discord.com/invite`), a `off` go ukrywa.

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
