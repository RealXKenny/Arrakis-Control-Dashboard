# Arrakis Control Dashboard – informacje o wydaniach (polski)

<!-- Tłumaczenie docs/changelog/dashboard.md. Te same sekcje i tyle samo punktów co w oryginale, inaczej tłumaczenie nie jest używane. -->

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
