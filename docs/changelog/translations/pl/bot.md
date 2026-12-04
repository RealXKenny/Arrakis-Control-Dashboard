# Arrakis Control Bot – informacje o wydaniach (polski)

<!-- Tłumaczenie docs/changelog/bot.md. Te same sekcje i tyle samo punktów co w oryginale, inaczej tłumaczenie nie jest używane. -->

## [2.0.14] - 2026-12-03

### Nowości

- `/advent` pokazuje w Discordzie kalendarz adwentowy z panelu: dzisiejsze okienko i jego darmowy prezent w grze, kiedy otworzy się następne (codziennie o północy czasu wschodniego USA, od 1 do 25 grudnia), prezenty z wcześniejszych okienek, które są nadal otwarte, oraz przycisk do odebrania ich w panelu. Prezenty trafiają do gry minutę lub dwie po wylogowaniu. Wymaga `DASHBOARD_URL`, tak jak `/roadmap`.
- Bot mówi w 10 kolejnych językach. Oprócz angielskiego, niemieckiego i francuskiego odpowiada teraz po chińsku (uproszczonym i tradycyjnym), włosku, japońsku, koreańsku, polsku, portugalsku (Brazylia), rosyjsku, hiszpańsku (Hiszpania i Ameryka Łacińska) i turecku. Kolejne języki Discorda pojawią się w następnych wydaniach. Każdy członek dostaje odpowiedzi na komendy, przyciski, menu, formularze i podpowiedzi autouzupełniania w języku ustawionym w Discordzie, a opisy komend z ukośnikiem są w tym języku w wyborze komend Discorda. Przycisk **Przetłumacz** przy automatycznych postach też działa we wszystkich tych językach. Członkowie, których języka Discorda nie ma na liście, dostają język serwera, a potem angielski. `BOT_TRANSLATIONS=false` nadal zostawia wszystkie odpowiedzi po angielsku.
- Szybsze automatyczne aktualizacje. Nadzorca aktualizacji sprawdza teraz GitHuba co 2 minuty (`AUTO_UPDATE_INTERVAL_MINUTES`, zastępuje `AUTO_UPDATE_INTERVAL_HOURS`; stare ustawienie działa, dopóki nowe nie jest ustawione). Bez `AUTO_UPDATE_GITHUB_TOKEN` sprawdza najwyżej co 5 minut, bo GitHub pozwala tylko na 60 anonimowych zapytań na godzinę na serwer; z tokenem niezmieniona odpowiedź nic nie kosztuje. Gdy limit GitHuba zostanie osiągnięty, czeka do czasu resetu GitHuba, zamiast pytać ponownie. Sygnał wydania z panelu jest odczytywany co 10 sekund zamiast co 30.
- Bot może sam przyjmować webhook wydań z GitHuba. Daj serwerowi bota drugi port w panelu, ustaw `AUTO_UPDATE_WEBHOOK_PORT` i `UPDATE_WEBHOOK_SECRET` i skieruj na niego webhook wydań repozytorium bota: bot aktualizuje się kilka sekund po wydaniu, bez pośrednictwa panelu. Tylko podpisane dostawy wydań z własnego repozytorium bota uruchamiają sprawdzenie, a wydanie jest jak zawsze weryfikowane.
- Obsługa panelu Pterodactyl przy aktualizacjach. Z `PTERODACTYL_URL` i kluczem API aplikacji (`PTERODACTYL_APPLICATION_KEY`, Servers do odczytu i zapisu) nadzorca utrzymuje komendę startową i obraz Dockera serwera zgodnie z eggiem każdego instalowanego wydania, nie zmieniając żadnego ustawienia. Z kluczem API klienta (`PTERODACTYL_CLIENT_KEY`) dodatkowo raz restartuje serwer, żeby zmiana zadziałała. Zmienne dodane przez nowszy egg są wymienione w konsoli, bo Pterodactyl nie potrafi edytować eggów przez API. Sam bot nigdy nie widzi tych kluczy.

### Poprawki

- Formularz oceny ticketu przyjmuje „tak” i „nie” w języku członka („Ja”, „Nein”, „Oui”, „Sí”, „はい” itd.). Wcześniej przyjmował tylko angielskie słowa, a niemieckie „Nein” nie mieściło się w polu.

### Aktualizacja

- Zaimportuj nowy egg bota, aby mieć sprawdzanie co 2 minuty (zastępuje `AUTO_UPDATE_INTERVAL_HOURS` przez `AUTO_UPDATE_INTERVAL_MINUTES`), i ustaw `AUTO_UPDATE_GITHUB_TOKEN`. Nowy nadzorca uruchomi się po najbliższym restarcie po tej aktualizacji.

## [2.0.13] - 2026-12-02

### Nowości

- Bot mówi po niemiecku i francusku. Odpowiada każdemu członkowi w języku ustawionym w Discordzie: odpowiedzi na komendy, przyciski, menu, formularze i podpowiedzi autouzupełniania są po angielsku, niemiecku lub francusku. Członkowie z innym językiem Discorda dostają język serwera, jeśli jest niemiecki lub francuski, a w przeciwnym razie angielski. Opisy komend z ukośnikiem są też po niemiecku i francusku w wyborze komend Discorda, a nazwy komend pozostają takie same dla wszystkich. Posty, które bot robi sam, zostają po angielsku (zobacz przycisk Przetłumacz poniżej), podobnie jak posty o wydaniach i karty graficzne. Ustaw `BOT_TRANSLATIONS=false`, aby wszystkie odpowiedzi były po angielsku.
- Przycisk **Przetłumacz** przy automatycznych postach bota. Panele (zasady, FAQ, role, tickety, muzyka, głos i inne), alerty burzowe i wiadomości powitalne mają teraz przycisk **Translate · Übersetzen · Traduire**, który pokazuje ci prywatną kopię posta w twoim języku Discorda. Istniejące panele dostaną przycisk przy następnym starcie bota.
- `/leaderboard dungeons` i `/leaderboard solaris` pokazują na górze wyścig tego tygodnia: trzy postacie z największą liczbą przejść lochów (lub największą liczbą zarobionych Solaris) w tym tygodniu, nagrodę za każde miejsce oraz zwycięzców z zeszłego tygodnia z wygranymi Solaris i informacją, czy zostały wypłacone. Wymaga `DASHBOARD_URL` i `DASHBOARD_API_TOKEN`, tak jak przypomnienia w Discordzie.
- **Pomocnik ticketów** z AI odpowiada członkom jako pierwszy w ich ticketach wsparcia. Czyta formularz ticketu i od razu odpowiada na podstawie FAQ, odpowiedzi nauczonych przez ekipę, listy komend i wyszukiwań w sieci, używając modelu AI chatbota, gdy `CHATBOT_AI` jest włączone. Każda odpowiedź ma przycisk **Porozmawiaj z ekipą** i przycisk **Rozwiązane, zamknij ticket**. Gdy nie może pomóc, gdy członek prosi o człowieka (po angielsku, niemiecku lub francusku), po swojej ostatniej odpowiedzi (`TICKET_ASSISTANT_MAX_REPLIES`, domyślnie 4) albo gdy tylko ekipa odpowie lub przejmie ticket, przekazuje ticket ekipie: raz oznacza role ekipy, oznacza kartę ticketu jako **Czeka na ekipę** i już nigdy nie odpowiada w tym tickecie, nawet po restarcie. Zgłoszenia graczy trafiają prosto do ekipy (`TICKET_ASSISTANT_SKIP_CATEGORIES`). Domyślnie wyłączony: ustaw `TICKET_ASSISTANT=true`. Gdy pomocnik jest włączony, chatbot nie odpowiada już na wzmianki w kanałach ticketów.

### Zmiany

- `/leaderboard solaris` liczy monety Solaris przechowywane w bazach gracza, pokazane jako „w bazach” obok Solaris w banku i noszonych przy sobie. Bazy współdzielone liczą się tylko dla właściciela, więc nic nie jest liczone dwa razy.
