# Arrakis Control Dashboard – informacje o wydaniach (polski)

<!-- Tłumaczenie docs/changelog/dashboard.md. Te same sekcje i tyle samo punktów co w oryginale, inaczej tłumaczenie nie jest używane. -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **Śnieg**: płatki wyglądają teraz jak prawdziwe sześcioramienne płatki śniegu.

## [3.0.3] - 2026-12-23

### New Features

- **Bounties on Discord**: the bot can keep a live board of active bounties, naming the target, the reward and who posted each one. The website still names posters only to themselves and staff.

### Improvements

- **Quieter logs**: successful calls from the Discord bot and routine chat message counts are no longer printed at the default log level. Warnings, errors and chat outages still are.
- **Live map sidebar**: it scrolls now, so the layer toggles stay reachable.
- **Status history**: the daily server restart no longer colours a day as degraded or down, including days already recorded.
- **Graphs**: the staff dashboards and the bot's last 24 hours use the same smooth chart as the portal.
- **Casino**: the tables use the same cards and rounded corners as the rest of the site.
- **Spacing and figures**: the season showcase no longer touches the cards below it, and service uptime on the admin dashboard reads 100% instead of 1.00%.

### Fixes

- **Status page**: outages of five minutes or less are no longer counted against uptime or listed, since they are often one slow check. This covers days already recorded too.
- **Layout**: space between the Plan and Compare buttons on the market, a footer that no longer presses against its edge on desktop, and an audit log that no longer scrolls sideways on phones.
- **Pterodactyl egg**: updates now refresh the panel's egg when its description has no release number or an older one.
- **Streaming now**: stream cards with a preview picture, title, channel description, viewers and time live, plus other Dune: Awakening streamers.
- **Countdown**: the Christmas countdown is now a flip clock.
- **Announcements**: attach up to 4 pictures, GIFs or videos (50 MB each), posted with the announcement. Needs bot 3.0.3.
- **Announcements form**: the Channel and Ping a role boxes no longer overlap.
- **Base backup converter**: what it learns from your bases is now kept. It was reading its saved library wrongly, so it stayed at the 61 placeables and 57 building pieces it shipped with. It relearns every base after the update.
- The Discord invite link was replaced with the current one.
- The translated release notes now include bot 3.0.2.

## [3.0.2] - 2026-12-22

### New Features

- **A clearer roadmap**: progress by status at a glance, grouping by quarter, status or app, simpler filters and a detail panel for every item with its description and linked items.
- **Every roadmap item explained**: all items now have a description and a stable eight-character ID. Votes and follows carry over, and work shipped in 3.0.1 shows as Released.
- **Christmas countdown**: from December 1 a banner counts down to midnight Eastern Time on December 25. It can be made smaller and links to the advent calendar.
- **A Christmas Day surprise**: on December 25 the banner offers a gift to unwrap, with a thank-you message and a keepsake card. It gives no in-game reward.
- **Santa takes new routes**: the sleigh now appears on phones too, comes in from different places on different paths, flies above everything without blocking clicks, and sometimes has an elf peeking out.
- **Lights that flicker one by one**: every light on the corner pines now flickers on its own.
- **Guild checklists**: the guild leader makes shared lists, and any member can tick items off.
- **Tickets on the dashboard**: staff read and answer support tickets under Moderation → Tickets, claim, release, close and reopen them, and see new messages without refreshing. Closed transcripts now look like a Discord conversation.
- **Failing-request alerts**: the owner gets a direct message and the status board shows a warning when the share of failing requests rises.
- **Snooze a kind of DM**: hold one kind of bot DM back for a week from `/notify`.
- **Group alerts**: the inbox can group related alerts by category.
- **Guild export**: download your guild's roster and records as a JSON file from My Guild.
- **Jobs board**: post contracts and crafting orders, or take one on, from the new Jobs page or `/job` in Discord.
- **Weekly owner report**: owners get a Monday message about the dashboard's health and resource use.
- **Records and anniversaries**: the hall of fame shows weekly records, and each anniversary is marked.
- **Announcements and community awards**: a news board, and member voting for end-of-year awards.
- **Spotlight, rivalries and practice cases**: highlight members, score friendly rivalries, and train new moderators on made-up reports.
- **Case evidence**: moderators can add evidence to an open case.
- **Guild dues and activity**: record who paid this month, and see operation sign-ups per member.
- **Builds, loans, tournaments and clips**: four new community pages, shared with Discord.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Base upkeep**: guild officers see which member bases are running low on power.
- **Task reminders**: opt in on the Tasks page to get due tasks and your goal progress as Discord messages.
- **Season ranking on the races**: each month's weekly top tens add up to a season table.
- **Your money records**: Personal data can now download your bank and casino records.
- **Translation coverage**: `npm run translations:coverage` lists page text that no language can translate yet.
- **Unread badge**: the installed app's icon shows that you have unread notifications.
- **New Year countdown**: from December 26 a countdown to midnight New York time sits under the top bar.
- **Savings goal**: set your own Solari goal on the Bank page and follow the progress.
- **What changed**: the Changelog page names the releases that came out since your last visit.
- **Players in town**: the Service status page shows how many players are in Arrakeen and Harko Village.
- **Journey progress**: the Journey tab shows how much of the story, contracts, codex and tutorials you have done.
- **PvP hot spots and explorers**: see where players fight most and who has discovered the most, when a read-only game database login is set.
- **Spice spawn estimate**: the spice panel shows about how often new Deep Desert fields have appeared, marked as an estimate.
- **Demo Mode**: `npm run demo` opens the dashboard with sample data, cut off from every real service.
- **Suggested goals**: the Achievements page shows the milestones you are closest to.
- **Your race records**: the Achievements page shows your best score, best place and weeks placed.
- **Casino statistics**: rounds, wins, amount staked and biggest win, per game, on the casino history page.
- **Solari price index**: the Market page charts how prices move as a whole.
- **Most wanted items**: the Market page shows which items the most members are watching.
- **Achievement badges** can be added to your player card.
- **Weekly guild wars report** in Discord on Mondays. Needs bot 3.0.2.
- **Export and import the bot's settings** on the Bot page.
- **Quicker on phones**: Market and Bank shortcuts for the installed app and larger map controls on touch screens.
- **New guides**: setting up a new community, an owner guide and a generated list of API routes.

## [3.0.1] - 2026-12-21

### Nowe funkcje

- **Unwrapped as a video**: your year plays as a video in your own browser, with your time played, vehicles, bank months, records and player type.
- **Unwrapped sound and sharing**: a soundtrack you can switch off, and a share link you can stop at any time.
- **Christmas scenery**: the lit trees stand in front of the page with the snow in front of them, and the Santa hat sits on the logo.
- Easier to read cards: Portal and base cards no longer cut text off, the journey card shows progress bars and the season showcase is compact.
- Fixed season rewards failing with "Discord adapter request failed": the claim now sends your Discord roles to the game server.
- Unwrapped is a story now: unwrap a sealed card, then cards play on their own with a pause button and tap to move, with new playtime, standing and summary cards.
- Processed Ice, builder and playtime leaderboards show the top ten as bars, and the bank page charts Solaris moved in the last 14 days.
- The floating Ko-fi button is gone (the top bar button replaces it), Plan and Compare are no longer cut off on the phone market, and the calendar works in New York days.
- The roadmap is now kept in a data file in the dashboard instead of GitHub issues.
- The desktop top bar is now a solid bar across the page that stays at the top while you scroll.
- Christmas: the snow that builds up along the bottom of the screen now lies in front of the cards.
- All times on the site are now New York time (ET), including daily economy, price and uptime totals, audit date filters and repeating events.
- **Historia banku na Discordzie**: `/bank history` pokazuje twoje wcześniejsze wpłaty i wypłaty, po dziesięć na stronę. Wymaga bota 3.0.1.
- **Twoje nagrody na Discordzie**: `/bounty mine` pokazuje wystawione przez ciebie nagrody i jak skończyła się każda z nich. Wymaga bota 3.0.1.
- **Pojedynki na Discordzie**: `/duel` rozstrzyga rzut monetą lub kośćmi między dwoma członkami o równe stawki z ich banków graczy, bez prowizji. Wymaga bota 3.0.1, banku i gry za Solari.
- **Dzienny raport z rynku**: bot może raz dziennie publikować największe wzrosty i spadki cen. Wymaga bota 3.0.1.
- **Więcej świąt na stronie**: rozświetlone choinki w rogu, od czasu do czasu sanie Świętego Mikołaja, czapka przy nazwie na pasku bocznym i odliczanie w Portalu.

### Poprawki

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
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
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Opieka nad bazą sprawdza się sama**: nie musisz już otwierać **Base upkeep**, żeby był aktualny. Panel sam sprawdza mniej więcej co 30 minut wodę i czas pracy generatora w bazach każdego zalogowanego członka, więc skrzynka opieki jest gotowa od razu po otwarciu (naciśnij **Refresh readings**, by uzyskać odczyt teraz), a wykres historii wody uzupełnia się także między wizytami. Jeśli woda lub czas pracy generatora w bazie spadnie do twojego progu (10% wody i 24 godziny generatora albo twoje własne progi z **Base plans**), bot Discorda wysyła ci jedną DM z informacją, która baza potrzebuje wody lub paliwa i kiedy generator prawdopodobnie się wyczerpie, oraz jeszcze jedną, gdy sytuacja stanie się krytyczna. Nic się nie powtarza, dopóki baza nie zostanie uzupełniona. Odznacz **Send me a Discord DM when water or generator runtime gets low** w skrzynce opieki, aby wyłączyć te wiadomości.
- **Alerty cen rynkowych przez DM na Discordzie**: alerty cenowe z listy obserwowanych w **Market planner** nie czekają już, aż sprawdzisz oferty. Panel mniej więcej co 10 minut sprawdza najniższą cenę ofertową każdego obserwowanego przedmiotu, a gdy spadnie ona do twojego dolnego alertu lub wzrośnie do górnego, bot Discorda wysyła ci jedną DM z przedmiotem, ceną i twoim alertem. Każde przekroczenie to jedna DM (cena musi wrócić do twojego zakresu przed następnym) i nadal obowiązuje czas odnowienia obserwacji. Odznacz **Send me a Discord DM when a watched price crosses my alert** na liście obserwowanych, aby je wyłączyć.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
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
