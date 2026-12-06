# Arrakis Control Bot – informacje o wydaniach (polski)

<!-- Tłumaczenie docs/changelog/bot.md. Te same sekcje i tyle samo punktów co w oryginale, inaczej tłumaczenie nie jest używane. -->

## [2.0.20] - 2026-12-06

### Nowości

- Poradniki dla członków. Ustaw `HOW_TO_CHANNEL_ID` na kanał forum, a bot opublikuje 19 poradników o korzystaniu z bota i panelu, oznaczonych tagiem **How-to** i aktualizowanych tak jak poradniki do gry: zacznij tutaj (przypięty na górze, gdy bot ma uprawnienie Zarządzanie wątkami), łączenie postaci przyciskiem Link Account, logowanie do panelu, twój profil, rankingi i cotygodniowe nagrody, przenoszenie Solaris i kasyno, mapa na żywo, czat na żywo i AI w grze, rozmowa z botem, przypomnienia i alerty burzowe, konkursy, kalendarz adwentowy i sezony, poker, poziomy, pokoje głosowe i muzyka, zgłoszenia, sugestie i plan rozwoju, języki i Tłumacz, przewodnik po panelu oraz ściągawka wszystkich komend dla członków. Linki do stron panelu używają `DASHBOARD_URL`, a kanały takie jak kanał łączenia, zgłoszeń i ról są wspominane na podstawie ustawień kanałów, które już masz, więc poradniki wskazują na twój serwer; to, czego nie skonfigurowano, wyświetla się jako zwykły tekst. Zwiadowca poradników nigdy nie publikuje na tym forum.

### Zmiany

- Pułapka działa teraz jak znane boty honeypot. Domyślnie **wyrzuca** każdego, kto napisze w kanale-pułapce (softban: ban i natychmiastowe odbanowanie), dzięki czemu Discord usuwa też wszystko, co ta osoba napisała w ostatniej godzinie we wszystkich kanałach, a ona może wrócić, gdy zabezpieczy konto. `HONEYPOT_ACTION` to teraz `softban` (domyślnie, `kick` też działa), `ban`, `timeout` lub `log`; `HONEYPOT_DELETE_MINUTES` określa, jak daleko wstecz usuwane są wiadomości (domyślnie 60, do 7 dni, 0 je zostawia). Przed działaniem bot wysyła członkowi DM, że wpadł w pułapkę, i jak zabezpieczyć przejęte konto (`HONEYPOT_DM`, domyślnie włączone; `HONEYPOT_REINVITE_URL` dodaje link powrotu do DM po wyrzuceniu). `HONEYPOT_TIMEOUT_FIRST=true` najpierw daje godzinną przerwę, która zostaje po ponownym dołączeniu, a `HONEYPOT_FORWARD_MESSAGE=true` przekazuje to, co napisał, na kanał logów. Kto użyje w pułapce komendy ukośnikowej innego bota, też zostanie złapany.
- Ostrzeżenie pułapki jest krótsze: jedna linia o tym, co daje pisanie tam, i przycisk licznika (**Kicks: 12**, **Bans: 3**…), który aktualizuje się po każdym złapaniu i nadal otwiera pełny stan. Wpisy w logach podają członka (bez pingowania), pokazują, kiedy założył konto i kiedy dołączył, oraz co się nie udało. Bany mają przez jeden dzień przycisk **Unban** dla ekipy z uprawnieniem Banowanie członków. Ekipa i właściciel, którzy napiszą w pułapce, są zapisywani zamiast ignorowani i dostają DM dla członków jako podgląd.

### Poprawki

- Bot nie wisi już na swoim limicie CPU. Zwiadowca poradników z 2.0.19 kazał modelowi AI (`CHATBOT_AI`) pisać do 3 długich poradników zaraz po każdym starcie i przy każdym sprawdzeniu, każdy nawet przez 10 minut pełnego obciążenia CPU, a model używał 8 wątków CPU nawet na serwerze ograniczonym do 2 rdzeni („limit CPU 200%” w Pterodactylu), gdzie dodatkowe wątki tylko czekają na siebie nawzajem i trzymają CPU na maksimum. Teraz liczba wątków modelu wynika z limitu CPU serwera (`CHATBOT_AI_THREADS=auto`, nowa wartość domyślna: o jeden rdzeń mniej, niż serwer może użyć, najwyżej 8; wyższa liczba jest obniżana do limitu), AI pisze jeden poradnik na sprawdzenie, z krótszym zadaniem (najwyżej 5 minut), pierwsze sprawdzenie czeka 20 minut po starcie, a poradnik napisany, którego nie udało się opublikować, zostaje opublikowany następnym razem zamiast pisany od nowa. `GUIDE_SCOUT_AI=off` zostawia zwiadowcę, ale publikuje podsumowania z linkiem zamiast tekstów AI.

## [2.0.19] - 2026-12-06

### Nowości

- Fora z poradnikami pełne poradników do Dune: Awakening. Ustaw `GUIDES_CHANNEL_ID`, `GAME_TIPS_CHANNEL_ID`, `BUILDS_CHANNEL_ID`, `CRAFTING_CHANNEL_ID` i `RESOURCES_CHANNEL_ID` na swoje kanały forum, a bot opublikuje 57 pełnych poradników, aktualnych dla wersji gry 1.6.0, każdy jako osobny post na forum: Próby Aql, historia Polar Sink, Stacje testowe, każda linia zadań trenerów klas, przetrwanie i trasy na Głębokiej Pustyni, Landsraad i Lasgun w guides; przetrwanie, czerwie, burze, frakcje, podatki, PvP i zimno w game-tips; buildy postaci, specjalizacje i budowa baz w builds; ulepszenia, najlepsza broń, pancerze i narzędzia oraz każdy pojazd w crafting; a także gdzie farmić wodę, przyprawę, każdą rudę, materiały z Polar Sink i każdy komponent rzemieślniczy w resources. Posty mają kroki, lokalizacje i liczby, są otagowane i edytowane na miejscu, gdy poradnik zostanie zaktualizowany. Usunięty post nigdy nie zostanie opublikowany ponownie.
- Bot stale znajduje nowe poradniki. Co 6 godzin (`GUIDE_SCOUT_HOURS`) szuka w sieci poradników do Dune: Awakening, których jeszcze nie opublikował, i publikuje do 3 (`GUIDE_SCOUT_POSTS_PER_RUN`) z tagiem **New** na pasującym forum. Z włączonym AI bota (`CHATBOT_AI`) każdy jest pełnym poradnikiem napisanym własnymi słowami bota; bez niego to podsumowanie tego, co omawia poradnik, z linkiem. `GUIDE_SCOUT=off` to wyłącza. Posty z poradnikami podają strony, na których się opierają, w małej linii na końcu; `GUIDE_SOURCES=off` ją ukrywa.
- Przetłumacz dowolną wiadomość. Kliknij prawym przyciskiem (lub przytrzymaj) wiadomość → **Aplikacje** → **Translate**, a zobaczysz jej prywatną kopię w swoim języku Discorda. Pozycja też ma nazwę w Twoim języku (Übersetzen, Traduire, Traducir…). Własne posty bota są tłumaczone od razu z jego katalogu; wiadomości członków korzystają z modelu AI bota (`CHATBOT_AI`). Gdy AI jest wyłączone lub zajęte, dostajesz zamiast tego krótką notkę i link **Open in Google Translate**. Tłumaczenie nikogo nie oznacza.
- Reguły AutoMod Discorda. Ustaw `AUTOMOD_RULES=on`, a bot utworzy i będzie aktualizował reguły AutoMod na Twoim serwerze: listy obelg i treści seksualnych Discorda, wykrywanie spamu, spam wzmiankami z ochroną przed rajdami (`AUTOMOD_MENTION_LIMIT`, domyślnie 6), linki zaproszeń na inne serwery (`AUTOMOD_BLOCK_INVITES`, Twoje własne zaproszenia pozostają dozwolone, `AUTOMOD_INVITE_ALLOW` dodaje kolejne) oraz Twoje własne `AUTOMOD_BLOCKED_WORDS`. `AUTOMOD_ALERT_CHANNEL_ID` wysyła alerty Discorda na kanał ekipy, a role ekipy (lub `AUTOMOD_EXEMPT_ROLE_IDS`) są wyłączone. Reguły utworzone ręcznie przez ekipę nigdy nie są zmieniane; `AUTOMOD_RULES=remove` usuwa reguły bota. Wymaga uprawnienia Zarządzanie serwerem.
- Konfiguracja ustawień serwera jednym kliknięciem. Panel informacji o serwerze ma plik `crimson-skies-config.ps1`: zamknij grę, kliknij go prawym przyciskiem i wybierz **Uruchom za pomocą programu PowerShell**. Tworzy kopię zapasową `Game.ini` i `Engine.ini` (jako pliki `.bak` obok nich), wstawia sekcje serwera do `Game.ini` (zastępując starsze kopie), usuwa linie, o które prosiły wcześniejsze wersje panelu, i usuwa `Vehicle.MaxVehiclesPerPlayer` z `Engine.ini`. Powstaje z tych samych ustawień, które pokazuje panel, więc oba zawsze się zgadzają.

### Zmiany

- Czat z gry wygląda w Discordzie jak prawdziwa rozmowa. Każda linia pojawia się teraz pod nazwą gracza i miejscem, w którym padła, np. **Keane · Hagga Basin** lub **Keane · Proximity**, z własną ikoną Dune gracza, zamiast pogrubionego prefiksu `[Hagga Basin] Keane:` przed każdą linią od bota. Kolejne linie jednego gracza są grupowane jak zwykłe wiadomości Discorda. Bot robi to za pomocą jednego webhooka na kanał mostu, więc daj mu tam **Zarządzanie webhookami**; bez tego, lub z `CHAT_BRIDGE_WEBHOOKS=off`, bot publikuje linie jako ``**Keane** `Hagga Basin` text``. Każdy gracz dostaje jedną ze 120 oryginalnych ikon Dune (czerw pustyni, kryształowy nóż, ornitopter, bliźniacze księżyce, dudnik, wybuch przyprawy i więcej, w sześciu kolorach), wylosowaną, gdy pierwszy raz odezwie się na czacie gry. Bot ją zapamiętuje, więc nigdy się nie zmienia, i żadnych dwóch graczy nie dzieli tej samej. Ikony serwuje panel (`DASHBOARD_URL`), a zapamiętywane są w PostgreSQL; bez któregoś z nich gracze dostają zwykły domyślny awatar.
- Czat z mapy Polar Sink (`PolarCap_1.0`) jest oznaczony jako **Polar Cap** zamiast surowej nazwy mapy.
- Crimson Skies ma teraz PvP na Głębokiej Pustyni. Panel FAQ to mówi („PvE + Deep Desert PvP”), odpowiedź na „Czy Crimson Skies to PvP czy PvE?” wyjaśnia, że inni gracze mogą Cię zaatakować na Głębokiej Pustyni, a chatbot odpowiada na jej podstawie na „czy ten serwer jest PvP?”.
- Panel informacji o serwerze pokazuje nowe ustawienia graczy: `Game.ini` zawiera teraz tylko sekcje BuildingSettings (9 segmentów roszczenia terenu, 30-minutowe ograniczenie Base Backup Tool, limity budowy wyłączone), InventorySystemSettings (80 miejsc, 500 objętości) i LandsraadSettings. Krok z `Engine.ini` zniknął, a wraz z nim stara linia z 50 pojazdami, więc obowiązuje domyślny limit pojazdów gry. Nowa sekcja „Ustawienia serwera w skrócie” podsumowuje ustawienia prostymi słowami, w tym Landsraad (7-dniowy cykl, 3 dekrety, głosowanie graczy i kontrola terytorium włączone, 2 punkty kontrolne na cykl, 5 najlepszych gildii, do 3 aktywnych kontraktów z dziennym bonusem 70 i celem zadań 56 000).

### Poprawki

- Kanał odliczania do burzy nie zalewa już dziennika aktywności. Za każdym razem, gdy bot zmieniał nazwę kanału `STORM_COUNTDOWN_CHANNEL_ID`, wpis „ChannelUpdate” z dziennika audytu Discorda trafiał na kanał dziennika aktywności. Bot pomija teraz własne zmiany nazwy tego kanału; zmiany wprowadzone przez kogoś innego oraz każda inna aktualizacja kanału są nadal rejestrowane.

## [2.0.18] - 2026-12-05

### Nowości

- Ranking PvP. `/leaderboard pvp` ustawia graczy według zabójstw PvP, z ich śmierciami i współczynnikiem K/D, na podstawie zapisanej przez konsolę gry historii walk (te same liczby, które pokazuje `/profile`). Liczą się tylko walki między graczami: śmierci od burz, czerwi pustyni czy własnych błędów się nie liczą, a gracze, którzy nie brali udziału w walce PvP, nie są wymieniani. Ustaw `LEADERBOARD_PVP_CHANNEL_ID`, a bot będzie też prowadził na tym kanale post PvP na żywo, edytowany w miejscu, gdy tylko ranking się zmieni, tak jak inne rankingi na żywo. Przetłumaczone jak reszta bota.
- Bot od razu zna Dune: Awakening. Wbudowane odpowiedzi obejmują pojazdy (Sandbike, Treadwheel, Buggy, Sandcrawler oraz ornitoptery Scout, Assault i Carrier), regiony (Hagga Basin, Głęboka Pustynia, Polar Sink, Arrakeen, Harko Village), burzę Coriolis, czerwie pustyni, przyprawę, wodę i filtrfraki, upał, tarcze, Solari, frakcje, Landsraad i pięć dyscyplin, na Discordzie i na czacie w grze.
- Wyszukiwania w sieci najpierw przeszukują wiki Dune: Awakening (awakening.wiki), przed wiki uniwersum Dune i Wikipedią, więc pytania o grę dostają odpowiedź z gry. `CHATBOT_GAME_WIKI_URL` to zmienia, a `none` wyłącza.
- `/dune` to szybki przewodnik po Dune: Awakening. Zacznij wpisywać temat (pojazdy, regiony, burza Coriolisa, czerwie pustyni, przyprawa, woda, tarcze, frakcje, klasy i więcej), a bot odpowie tymi samymi wbudowanymi informacjami, których używa jego AI. Dodaj `private`, aby tylko ty widział odpowiedź.
- Rozdania. Obsługa zaczyna je przez `/giveaway start`, podając nagrodę, czas trwania (do 60 dni) i liczbę zwycięzców. Członkowie klikają **Dołącz**, aby wziąć udział, lub ponownie, aby się wycofać. Po czasie bot losuje zwycięzców, oznacza post jako zakończony i ich oznacza. `/giveaway end` kończy rozdanie wcześniej, `/giveaway reroll` losuje kolejnego zwycięzcę, a `/giveaway list` pokazuje trwające.
- Odliczanie do burzy na liście kanałów. Ustaw `STORM_COUNTDOWN_CHANNEL_ID`, a bot co 10 minut zmieni nazwę tego kanału na czas do następnej burzy Coriolisa, np. „🌪️ Burza za 2d 4h”, w języku serwera. Bot potrzebuje tam uprawnienia Zarządzanie kanałami.
- Wyniki wyścigów tygodniowych. Ustaw `WEEKLY_RECAP_CHANNEL_ID`, a gdy zamknie się tydzień wyścigu Solaris lub wyścigu w lochach, bot raz opublikuje tam zwycięzców i nagrody z tego tygodnia. `WEEKLY_RECAP_ROLE_ID` może oznaczać rolę przy każdym poście.
- Znajdź siebie w rankingu. `/leaderboard solaris`, `playtime` i `pvp` przyjmują nazwę w `player` i otwierają stronę z tą postacią, z linijką podającą jej miejsce. Wystarczy część nazwy.
- `/leaderboard halloffame` pokazuje postacie z największą liczbą tygodniowych wygranych i zwycięzców z ostatnich czterech tygodni, z nowej Galerii sław w panelu.

### Poprawki

- AI nie wymyśla już odpowiedzi z innych gier i filmów. Zapytana na czacie w grze „czym jest ornitopter Scout?”, nazwała go ścigaczem ze Star Wars. Chatbot, AI **Arrakis** w grze i pomocnik zgłoszeń traktują teraz każde pytanie jako dotyczące Dune: Awakening, chyba że wyraźnie dotyczy czegoś innego, a gdy nie mają na czym się oprzeć, mówią, że nie wiedzą, zamiast zgadywać.
- Komendy z ukośnikiem przestały się aktualizować w 2.0.17: Discord odrzucał całą listę komend z błędem „Command exceeds maximum size (8000)”, bo `/player` ze swoimi przetłumaczonymi opisami przekroczył discordowy limit 8000 znaków na komendę. Kilka powtarzających się opisów opcji jest teraz krótszych („Dune player ID.”, „Confirm this action.”, „Console confirmation phrase.”), co sprowadza go z powrotem poniżej limitu, a test sprawdza teraz rozmiar każdej komendy w każdym języku, żeby to się nie powtórzyło.

## [2.0.17] - 2026-12-04

### Nowości

- Rankingi na żywo w Discordzie, każdy na osobnym kanale. Ustaw `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID` i `LEADERBOARD_PLAYTIME_CHANNEL_ID`, a bot opublikuje każdy ranking na jego kanale i będzie go aktualizował, edytując ten sam post, więc członkowie widzą, kto prowadzi, bez wpisywania komendy. Post Solari pokazuje wyścig tego tygodnia (nagrody i zwycięzców zeszłego tygodnia) oraz top 10 wszech czasów z podziałem na bank, przy sobie i magazyn baz; post lochów pokazuje tygodniowy wyścig przejść i najszybsze przejścia; post czasu gry pokazuje dziesięć postaci z najdłuższym czasem gry. Bot sprawdza co 2 minuty (`LEADERBOARD_REFRESH_MINUTES`, od 1 do 60) i edytuje post tylko wtedy, gdy ranking się zmienił. Ranking bez ustawionego kanału jest wyłączony. Posty mają przycisk Translate, a usunięty post wraca przy następnym sprawdzeniu.
- `/leaderboard playtime` ustawia każdą postać według łącznego czasu gry, dziesięć na stronę, przetłumaczone jak reszta bota.

### Zmiany

- Odpowiedzi AI nie pokazują już źródeł. Chatbot, AI **Arrakis** w grze i pomocnik zgłoszeń nadal szukają w internecie aktualnych odpowiedzi, ale odpowiedzi nie kończą się już wierszem „Źródła” ani „Źródło” ani linkami do stron, z których pochodzą. Odpowiedzi o pogodzie, ze słownika, ze Steama i o walutach też tracą wiersz źródła, a odpowiedzi, których bot nauczył się z czatu, nie linkują już do oryginalnej wiadomości. Nagłówki wiadomości nadal linkują do swoich artykułów.
- Odpowiedzi AI w grze nie stawiają już **@** przed nazwą gracza, bo czat w grze nie może nikogo oznaczyć. Odpowiedź brzmi teraz „[Arrakis AI] NazwaGracza …”, w grze i na kanale mostu Discord danej mapy.

### Poprawki

- Łączenie postaci z grą nie zawiesza się już, gdy bot nie może połączyć się z grą. **Połącz**, **Zweryfikuj** i **Rozłącz** odpowiadają teraz krótką wiadomością, że usługa łączenia serwera gry jest w tej chwili niedostępna, zamiast ogólnego błędu „Ta interakcja się nie powiodła”, niezależnie od tego, czy token adaptera jest błędny, adapter wyłączony, czy serwer nie działa. `ADAPTER_TOKEN` jest też czyszczony przed wysłaniem (usuwane są spacje, zbędne cudzysłowy i wklejony prefiks `Bearer `), a przy starcie bot raz sprawdza token i zapisuje jedno jasne ostrzeżenie wskazujące `DUNE_DISCORD_ADAPTER_TOKEN`, jeśli Console go odrzuci. Nowe wiadomości są tłumaczone jak reszta bota.

## [2.0.16] - 2026-12-04

### Nowości

- `/profile` pokazuje więcej o twojej postaci. Nowa sekcja **Walka i aktywność** wymienia twoje zabójstwa PvP, śmierci PvP i współczynnik K/D z zapisanej przez Console historii walk, twoje przejścia lochów i łączny czas gry. **Waluta** dodaje Przetworzony lód, który nosisz (aktualizacja gry 1.6.0), a **Parametry życiowe** dodają wyczerpanie upałem z oznaczeniem **Udar słoneczny** oraz, gdy gra zacznie je zapisywać, pasek zimna i stopień odmrożenia. Nowe wiersze są tłumaczone tak jak reszta bota.
- Cotygodniowy wyścig Solaris w `/leaderboard solaris` mówi teraz, że liczą się wszystkie Solaris: w banku, noszone przy sobie i przechowywane w bazach, oraz że gracze w grze są sprawdzani co 30 sekund. Panel odczytuje teraz co 30 sekund każdego, kto jest online, więc tygodniowy ranking nadąża za tym, co gracze zarabiają między pełnymi aktualizacjami.

### Poprawki

- Nadzorca aktualizacji nie zapełnia już konsoli komunikatem „Up to date” co kilka minut. Pisze „Up to date” raz przy starcie bota i ponownie dopiero po zmianie wersji; sprawdzenia, które nie znajdują nic nowego, pozostają ciche. Znalezione aktualizacje, instalacje i nieudane sprawdzenia są nadal zapisywane w logach jak wcześniej.

## [2.0.15] - 2026-12-04

### Nowości

- Pytaj AI prosto z gry. Zacznij wiadomość na czacie mapy od **Arrakis** i pytania, np. „Arrakis kiedy będzie następna burza?”, a chatbot bota odpowie chwilę później na tym samym czacie mapy, oznaczony **[Arrakis AI]** i skierowany do ciebie. Wie wszystko, co wie chatbot na Discordzie: FAQ, odpowiedzi nauczone przez ekipę i wyuczone, listę komend, burze, stan serwera, ranking Solari, wyszukiwania w sieci oraz, gdy `CHATBOT_AI` jest włączone, własny model AI bota. Pytanie i odpowiedź pojawiają się też na kanale mostu Discorda danej mapy. Działa na mapach z `CHAT_BRIDGE_ROUTES` i jest włączone, gdy włączone są most czatu i chatbot; ustaw `GAME_CHAT_AI=off`, aby to wyłączyć. Każdy gracz może pytać raz na 15 sekund (`GAME_CHAT_AI_COOLDOWN_SECONDS`), a każda mapa dostaje najwyżej 6 odpowiedzi na minutę (`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG` i `GAME_CHAT_AI_MAX_LENGTH` (400 znaków) zmieniają słowo, oznaczenie i długość odpowiedzi. Z `GAME_CHAT_AI_GUILD_CHAT=on` odpowiada też na czacie gildii (czat gildii i drużyny to w grze ten sam czat), tylko na czacie tej gildii, i nigdy nie publikuje czatu gildii na Discordzie; wymaga zapisu w `chat.guild.*` i odczytu w `chat.intercept`. Na czacie zbliżeniowym i szeptach nigdy nie odpowiada.
- Przycisk **Translate · Übersetzen · Traduire** przy każdym poście z listą zmian. Posty o wydaniach na forum zmian, każda część ich opisu i `/changelog` mają teraz ten przycisk, a jego naciśnięcie pokazuje ci prywatną kopię całego wydania w twoim języku Discorda. Opis pochodzi z przetłumaczonych informacji o wydaniach z panelu; wydanie, którego panel jeszcze nie przetłumaczył, tłumaczy własny model AI bota, gdy `CHATBOT_AI` jest włączone (pierwsze naciśnięcie przy wydaniu może potrwać kilka minut na CPU, kolejne są natychmiastowe), a w przeciwnym razie jest pokazane po angielsku z informacją o tym. Istniejące posty o wydaniach dostaną przycisk przy następnym starcie bota przez edycję w miejscu, więc nic nie jest publikowane ponownie.
- README bota zawiera teraz link do naszego społecznościowego Discorda, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU).

### Poprawki

- Przycisk **Przetłumacz** przy automatycznych postach kończy teraz prywatną kopię uwagą w twoim własnym języku. Wcześniej członkowie korzystający z hiszpańskiego, japońskiego i innych nowszych języków widzieli tę uwagę po francusku.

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
