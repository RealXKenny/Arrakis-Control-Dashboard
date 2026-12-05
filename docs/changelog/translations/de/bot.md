# Arrakis Control Bot – Versionshinweise (Deutsch)

<!-- Übersetzung von docs/changelog/bot.md. Gleiche Abschnitte und gleich viele Punkte wie das Original, sonst wird die Übersetzung nicht genutzt. -->

## [2.0.18] - 2026-12-05

### Neu

- Eine PvP-Bestenliste. `/leaderboard pvp` ordnet Spieler nach PvP-Kills, mit ihren Toden und ihrem K/D-Verhältnis, aus dem aufgezeichneten Kampfverlauf der Spielkonsole (dieselben Zahlen, die `/profile` zeigt). Nur Kämpfe zwischen Spielern zählen: Tode durch Stürme, Sandwürmer oder eigene Fehler nicht, und Spieler ohne PvP-Kampf werden nicht aufgeführt. Setze `LEADERBOARD_PVP_CHANNEL_ID`, und der Bot hält in diesem Kanal außerdem einen Live-PvP-Beitrag, der wie die anderen Live-Bestenlisten bearbeitet wird, sobald sich die Wertung ändert. Übersetzt wie der Rest des Bots.
- Der Bot kennt Dune: Awakening von Haus aus. Eingebaute Antworten decken die Fahrzeuge ab (Sandbike, Treadwheel, Buggy, Sandcrawler und die Scout-, Assault- und Carrier-Ornithopter), die Regionen (Hagga Basin, Tiefe Wüste, Polar Sink, Arrakeen, Harko Village), den Coriolis-Sturm, Sandwürmer, Spice, Wasser und Destillanzüge, Hitze, Schilde, Solari, Fraktionen, das Landsraad und die fünf Disziplinen, in Discord und im Spielchat.
- Websuchen durchsuchen zuerst das Dune: Awakening-Wiki (awakening.wiki), vor dem Dune-Lore-Wiki und Wikipedia, damit Spielfragen die Antwort des Spiels bekommen. `CHATBOT_GAME_WIKI_URL` ändert es, `none` schaltet es ab.
- `/dune` ist eine schnelle Dune: Awakening-Referenz. Tippe ein Thema an (Fahrzeuge, Regionen, der Coriolis-Sturm, Sandwürmer, Spice, Wasser, Schilde, Fraktionen, Klassen und mehr), und der Bot antwortet mit denselben eingebauten Fakten, die seine KI nutzt. Mit `private` siehst nur du die Antwort.
- Gewinnspiele. Das Team startet eines mit `/giveaway start` und gibt den Preis, die Laufzeit (bis zu 60 Tage) und die Zahl der Gewinner an. Mitglieder drücken **Teilnehmen**, um mitzumachen, oder erneut, um auszusteigen. Wenn die Zeit um ist, zieht der Bot die Gewinner zufällig, markiert den Beitrag als beendet und pingt sie. `/giveaway end` beendet eines früher, `/giveaway reroll` zieht einen weiteren Gewinner und `/giveaway list` zeigt die laufenden.
- Ein Sturm-Countdown in deiner Kanalliste. Setze `STORM_COUNTDOWN_CHANNEL_ID`, und der Bot benennt diesen Kanal alle 10 Minuten nach der Zeit bis zum nächsten Coriolis-Sturm um, etwa „🌪️ Sturm in 2d 4h“, in der Sprache des Servers. Der Bot braucht dort „Kanäle verwalten“.
- Ergebnisse der Wochenrennen. Setze `WEEKLY_RECAP_CHANNEL_ID`, und wenn eine Woche des Solaris-Rennens oder des Dungeon-Rennens endet, postet der Bot dort einmal die Gewinner und Preise dieser Woche. `WEEKLY_RECAP_ROLE_ID` kann bei jedem Beitrag eine Rolle pingen.
- Finde dich in einer Bestenliste. `/leaderboard solaris`, `playtime` und `pvp` nehmen einen `player`-Namen und öffnen die Seite mit diesem Charakter, mit einer Zeile zu seinem Platz. Ein Teil des Namens reicht.
- `/leaderboard halloffame` zeigt die Charaktere mit den meisten Wochensiegen und die Gewinner der letzten vier Wochen, aus der neuen Ruhmeshalle des Dashboards.

### Behoben

- Die KI erfindet keine Antworten mehr aus anderen Spielen und Filmen. Auf die Frage „Was ist ein Scout-Ornithopter?“ im Spielchat hatte sie ihn als Star-Wars-Speeder-Bike bezeichnet. Der Chatbot, die **Arrakis**-KI im Spiel und der Ticket-Helfer behandeln jetzt jede Frage als Frage zu Dune: Awakening, sofern sie nicht klar etwas anderes betrifft, und wenn sie nichts haben, worauf sie sich stützen können, sagen sie, dass sie es nicht wissen, statt zu raten.
- Slash-Befehle wurden in 2.0.17 nicht mehr aktualisiert: Discord lehnte die ganze Befehlsliste mit „Command exceeds maximum size (8000)“ ab, weil `/player` mit seinen übersetzten Beschreibungen über Discords Grenze von 8.000 Zeichen pro Befehl gewachsen war. Einige seiner wiederholten Optionsbeschreibungen sind jetzt kürzer („Dune player ID.“, „Confirm this action.“, „Console confirmation phrase.“), was ihn wieder unter die Grenze bringt, und ein Test prüft jetzt die Größe jedes Befehls in jeder Sprache, damit das nicht noch einmal ausgeliefert wird.

## [2.0.17] - 2026-12-04

### Neu

- Live-Bestenlisten in Discord, jede in ihrem eigenen Kanal. Setze `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID` und `LEADERBOARD_PLAYTIME_CHANNEL_ID`, und der Bot postet die jeweilige Liste in ihrem Kanal und hält sie aktuell, indem er denselben Beitrag bearbeitet, sodass Mitglieder ohne Befehl sehen, wer vorne liegt. Der Solari-Beitrag zeigt das Rennen dieser Woche (Preise und die Gewinner der letzten Woche) und die ewige Top 10 mit der Aufteilung in Bank, Körper und Basislager; der Dungeon-Beitrag zeigt das Wochenrennen der Runs und die schnellsten Runs; der Spielzeit-Beitrag zeigt die zehn Charaktere mit der meisten Spielzeit. Der Bot prüft alle 2 Minuten (`LEADERBOARD_REFRESH_MINUTES`, 1 bis 60) und bearbeitet einen Beitrag nur, wenn sich die Wertung geändert hat. Eine Liste ohne Kanal ist aus. Die Beiträge haben den Translate-Button, und ein gelöschter Beitrag kommt bei der nächsten Prüfung zurück.
- `/leaderboard playtime` ordnet jeden Charakter nach seiner gesamten Spielzeit, zehn pro Seite, übersetzt wie der Rest des Bots.

### Geändert

- KI-Antworten zeigen keine Quellen mehr. Der Chatbot, die **Arrakis**-KI im Spiel und der Ticket-Helfer suchen für aktuelle Antworten weiter online, aber Antworten enden nicht mehr mit einer Zeile „Quellen“ oder „Quelle“ oder Links zu den Seiten, von denen sie stammen. Wetter-, Wörterbuch-, Steam- und Währungsantworten lassen ihre Quellenzeile ebenfalls weg, und Antworten, die der Bot aus dem Chat gelernt hat, verlinken nicht mehr auf die ursprüngliche Nachricht. Nachrichtenschlagzeilen verlinken weiterhin auf ihre Artikel.
- KI-Antworten im Spiel setzen kein **@** mehr vor den Spielernamen, da der Spielchat niemanden anpingen kann. Eine Antwort lautet jetzt „[Arrakis AI] Spielername …“, im Spiel und im Discord-Bridge-Kanal der Karte.

### Behoben

- Das Verknüpfen deines Spielcharakters hängt nicht mehr, wenn der Bot das Spiel nicht erreicht. **Verknüpfen**, **Bestätigen** und **Trennen** antworten jetzt mit einer kurzen Meldung, dass der Verknüpfungsdienst des Spielservers gerade nicht verfügbar ist, statt mit dem allgemeinen Fehler „Diese Interaktion ist fehlgeschlagen“, egal ob das Adapter-Token falsch, der Adapter aus oder der Server down ist. `ADAPTER_TOKEN` wird außerdem vor dem Senden bereinigt (Leerzeichen, verirrte Anführungszeichen und ein mitkopiertes `Bearer `-Präfix werden entfernt), und beim Start prüft der Bot das Token einmal und loggt eine klare Warnung mit `DUNE_DISCORD_ADAPTER_TOKEN`, wenn die Console es ablehnt. Die neuen Meldungen werden wie der Rest des Bots übersetzt.

## [2.0.16] - 2026-12-04

### Neu

- `/profile` zeigt mehr von deinem Charakter. Ein neuer Abschnitt **Kampf & Aktivität** listet deine PvP-Kills, PvP-Tode und dein K/D-Verhältnis aus dem aufgezeichneten Kampfverlauf der Console, deine Dungeon-Runs und deine gesamte Spielzeit. **Währung** zeigt zusätzlich das Verarbeitete Eis, das du trägst (Spielupdate 1.6.0), und **Vitalwerte** zeigen Hitzeerschöpfung mit einer **Sonnenstich**-Markierung und, sobald das Spiel sie speichert, die Kälteleiste und die Erfrierungsstufe. Die neuen Zeilen werden wie der Rest des Bots übersetzt.
- Das wöchentliche Solaris-Rennen in `/leaderboard solaris` sagt jetzt, dass Solaris auf der Bank, am Körper und in Basen gelagert alle zählen und dass Spieler im Spiel alle 30 Sekunden geprüft werden. Das Dashboard liest jetzt alle 30 Sekunden jeden neu ein, der online ist, damit die Wochenwertung mit dem mithält, was Spieler zwischen den vollständigen Aktualisierungen verdienen.

### Behoben

- Der Update-Supervisor füllt die Konsole nicht mehr alle paar Minuten mit „Up to date“. Er meldet „Up to date“ einmal beim Start des Bots und erst wieder, wenn sich die Version ändert; Prüfungen ohne Neuigkeiten bleiben still. Gefundene Updates, Installationen und fehlgeschlagene Prüfungen werden weiter wie bisher geloggt.

## [2.0.15] - 2026-12-04

### Neu

- Frag die KI direkt im Spiel. Beginne eine Nachricht im Karten-Chat mit **Arrakis** und einer Frage, etwa „Arrakis wann kommt der nächste Sturm?“, und der Chatbot des Bots antwortet kurz darauf im selben Karten-Chat, markiert mit **[Arrakis AI]** und an dich gerichtet. Er weiß alles, was der Discord-Chatbot weiß: FAQ, vom Team beigebrachte und gelernte Antworten, die Befehlsliste, Stürme, Serverstatus, die Solari-Bestenliste, Websuchen und, wenn `CHATBOT_AI` an ist, das eigene KI-Modell des Bots. Frage und Antwort erscheinen auch im Discord-Bridge-Kanal der Karte. Es funktioniert auf den Karten in `CHAT_BRIDGE_ROUTES` und ist an, sobald Chat-Bridge und Chatbot an sind; setze `GAME_CHAT_AI=off`, um es abzuschalten. Jeder Spieler kann alle 15 Sekunden fragen (`GAME_CHAT_AI_COOLDOWN_SECONDS`), und jede Karte bekommt höchstens 6 Antworten pro Minute (`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG` und `GAME_CHAT_AI_MAX_LENGTH` (400 Zeichen) ändern das Wort, die Markierung und die Antwortlänge. Mit `GAME_CHAT_AI_GUILD_CHAT=on` antwortet er auch im Gildenchat (Gilden- und Gruppenchat sind im Spiel derselbe), nur im Chat dieser Gilde, und postet Gildenchat nie in Discord; dafür braucht er Schreibrechte auf `chat.guild.*` und Leserechte auf `chat.intercept`. Auf Nah- und Flüsterchat wird nie geantwortet.
- Ein **Translate · Übersetzen · Traduire**-Button an jedem Changelog-Beitrag. Release-Beiträge im Changelog-Forum, jeder Teil ihrer Hinweise und `/changelog` haben jetzt den Button, und ein Druck darauf zeigt dir eine private Kopie des ganzen Releases in deiner Discord-Sprache. Die Hinweise kommen aus den übersetzten Versionshinweisen des Dashboards; ein Release, das das Dashboard noch nicht übersetzt hat, übersetzt das eigene KI-Modell des Bots, wenn `CHATBOT_AI` an ist (der erste Druck auf ein Release kann auf der CPU einige Minuten dauern, spätere sind sofort da), sonst erscheint es auf Englisch mit einem Hinweis darauf. Bestehende Release-Beiträge bekommen den Button beim nächsten Start des Bots, indem sie bearbeitet werden, es wird also nichts neu gepostet.
- Die README des Bots verlinkt jetzt unseren Community-Discord, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU).

### Behoben

- Der **Übersetzen**-Button an automatischen Beiträgen beendet seine private Kopie jetzt mit einem Hinweis in deiner eigenen Sprache. Vorher sahen Mitglieder mit Spanisch, Japanisch und den anderen neueren Sprachen diesen Hinweis auf Französisch.

## [2.0.14] - 2026-12-03

### Neu

- `/advent` zeigt den Adventskalender des Dashboards in Discord: das heutige Türchen und sein kostenloses Geschenk im Spiel, wann sich das nächste Türchen öffnet (jeden Tag um 0:00 Uhr Eastern Time vom 1. bis 25. Dezember), die Geschenke früherer Türchen, die noch offen sind, und einen Button, um sie im Dashboard abzuholen. Geschenke kommen ein bis zwei Minuten nach dem Ausloggen im Spiel an. Braucht `DASHBOARD_URL`, wie `/roadmap`.
- Der Bot spricht 10 weitere Sprachen. Neben Englisch, Deutsch und Französisch antwortet er jetzt auf Chinesisch (vereinfacht und traditionell), Italienisch, Japanisch, Koreanisch, Polnisch, Portugiesisch (Brasilien), Russisch, Spanisch (Spanien und Lateinamerika) und Türkisch. Weitere Discord-Sprachen folgen in späteren Versionen. Jedes Mitglied bekommt Befehlsantworten, Buttons, Menüs, Formulare und Autovervollständigung in der Sprache aus seinen Discord-Einstellungen, und Beschreibungen der Slash-Befehle erscheinen in dieser Sprache in Discords Befehlsauswahl. Der **Übersetzen**-Button an automatischen Beiträgen funktioniert ebenfalls in allen. Mitglieder, deren Discord-Sprache nicht dabei ist, bekommen die Sprache des Servers, dann Englisch. `BOT_TRANSLATIONS=false` hält weiterhin jede Antwort auf Englisch.
- Schnellere automatische Updates. Der Update-Supervisor prüft GitHub jetzt alle 2 Minuten (`AUTO_UPDATE_INTERVAL_MINUTES`, ersetzt `AUTO_UPDATE_INTERVAL_HOURS`; die alte Einstellung gilt weiter, solange die neue nicht gesetzt ist). Ohne `AUTO_UPDATE_GITHUB_TOKEN` prüft er höchstens alle 5 Minuten, weil GitHub pro Server nur 60 anonyme Anfragen pro Stunde erlaubt; mit Token kostet eine unveränderte Antwort nichts. Ist GitHubs Limit erreicht, wartet er bis zur Rücksetzzeit von GitHub, statt erneut zu fragen. Das Release-Signal des Dashboards wird alle 10 statt 30 Sekunden gelesen.
- Der Bot kann GitHubs Release-Webhook selbst annehmen. Gib dem Bot-Server im Panel einen zweiten Port, setze `AUTO_UPDATE_WEBHOOK_PORT` und `UPDATE_WEBHOOK_SECRET` und richte den Release-Webhook des Bot-Repositorys darauf: Der Bot aktualisiert sich Sekunden nach einem Release, ohne Umweg über das Dashboard. Nur signierte Release-Zustellungen für das eigene Repository des Bots starten eine Prüfung, und das Release wird wie immer verifiziert.
- Pterodactyl-Panel-Unterstützung für Updates. Mit `PTERODACTYL_URL` und einem Application-API-Key (`PTERODACTYL_APPLICATION_KEY`, Servers lesen und schreiben) hält der Supervisor Startbefehl und Docker-Image des Servers passend zum Egg jedes installierten Releases und lässt jede Einstellung, wie sie ist. Mit einem Client-API-Key (`PTERODACTYL_CLIENT_KEY`) startet er den Server außerdem einmal neu, damit die Änderung wirkt. Variablen, die ein neueres Egg hinzufügt, werden in der Konsole genannt, weil Pterodactyl Eggs nicht über seine API bearbeiten kann. Der Bot selbst sieht diese Keys nie.

### Behoben

- Das Ticket-Bewertungsformular akzeptiert „ja“ und „nein“ in der eigenen Sprache des Mitglieds („Ja“, „Nein“, „Oui“, „Sí“, „はい“ usw.). Vorher nahm es nur die englischen Wörter, und ein deutsches „Nein“ passte nicht ins Feld.

### Upgrade

- Importiere das neue Bot-Egg für Update-Prüfungen alle 2 Minuten (es ersetzt `AUTO_UPDATE_INTERVAL_HOURS` durch `AUTO_UPDATE_INTERVAL_MINUTES`) und setze `AUTO_UPDATE_GITHUB_TOKEN`. Der neue Supervisor startet nach dem nächsten Neustart nach diesem Update.

## [2.0.13] - 2026-12-02

### Neu

- Der Bot spricht Deutsch und Französisch. Er antwortet jedem Mitglied in der Sprache aus seinen Discord-Einstellungen: Befehlsantworten, Buttons, Menüs, Formulare und Autovervollständigung kommen auf Englisch, Deutsch oder Französisch. Mitglieder mit einer anderen Discord-Sprache bekommen die Sprache des Servers, wenn sie Deutsch oder Französisch ist, sonst Englisch. Beschreibungen der Slash-Befehle erscheinen auch in Discords Befehlsauswahl auf Deutsch und Französisch, während die Befehlsnamen für alle gleich bleiben. Beiträge, die der Bot von selbst macht, bleiben Englisch (siehe den Übersetzen-Button unten), ebenso Release-Beiträge und Bildkarten. Setze `BOT_TRANSLATIONS=false`, um jede Antwort auf Englisch zu halten.
- Ein **Übersetzen**-Button an den automatischen Beiträgen des Bots. Panels (Regeln, FAQ, Rollen, Tickets, Musik, Voice und mehr), Sturmwarnungen und Willkommensnachrichten haben jetzt einen **Translate · Übersetzen · Traduire**-Button, der dir eine private Kopie des Beitrags in deiner Discord-Sprache zeigt. Bestehende Panels bekommen den Button beim nächsten Start des Bots.
- `/leaderboard dungeons` und `/leaderboard solaris` zeigen oben das Rennen dieser Woche: die drei Charaktere mit den meisten Dungeon-Runs (oder den meisten verdienten Solaris) dieser Woche, den Preis für jeden Platz und die Gewinner der letzten Woche mit den gewonnenen Solaris und ob sie ausgezahlt wurden. Braucht `DASHBOARD_URL` und `DASHBOARD_API_TOKEN`, wie Discord-Erinnerungen.
- Ein KI-**Ticket-Helfer** antwortet Mitgliedern zuerst in ihren Support-Tickets. Er liest das Ticketformular und antwortet sofort aus FAQ, vom Team beigebrachten Antworten, der Befehlsliste und Websuchen, mit dem eigenen KI-Modell des Chatbots, wenn `CHATBOT_AI` an ist. Jede Antwort hat einen Button **Mit dem Team sprechen** und einen Button **Gelöst, Ticket schließen**. Wenn er nicht helfen kann, wenn das Mitglied nach einer Person fragt (auf Englisch, Deutsch oder Französisch), nach seiner letzten Antwort (`TICKET_ASSISTANT_MAX_REPLIES`, Standard 4) oder sobald das Team antwortet oder das Ticket übernimmt, übergibt er das Ticket ans Team: Er pingt die Team-Rollen einmal, markiert die Ticketkarte mit **Wartet auf das Team** und antwortet in diesem Ticket nie wieder, auch nicht nach einem Neustart. Spielermeldungen gehen direkt ans Team (`TICKET_ASSISTANT_SKIP_CATEGORIES`). Standardmäßig aus: setze `TICKET_ASSISTANT=true`. Solange der Helfer an ist, beantwortet der Chatbot keine Erwähnungen in Ticket-Kanälen mehr.

### Geändert

- `/leaderboard solaris` zählt die Solaris-Münzen, die in den Basen eines Spielers lagern, angezeigt als „in Basen“ neben Solaris auf der Bank und im Inventar. Basen mit Miteigentümern zählen nur für ihren Eigentümer, damit nichts doppelt gezählt wird.
