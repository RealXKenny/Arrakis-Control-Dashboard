# Arrakis Control Dashboard – Versionshinweise (Deutsch)

<!-- Übersetzung von docs/changelog/dashboard.md. Gleiche Abschnitte und gleich viele Punkte wie das Original, sonst wird die Übersetzung nicht genutzt. -->

## [3.0.4] - 2026-12-23

### Fixes

- **Deutsche Versionshinweise**: Die Hinweise zu 3.0.3 sind jetzt auf Deutsch. Vorher zeigten sie den englischen Text.
- **Wirtschaftsübersicht**: Abstand zwischen den Kennzahlen und den zwei Tabellen darunter.
- **Weihnachtsschlitten**: neu gezeichnet, mit dem Weihnachtsmann, einem Geschenkesack und drei galoppierenden Rentieren.
- **Diagramme**: Mit Maus, Fingertipp oder Pfeiltasten einen Punkt wählen und seinen Wert ablesen.
- **Schneefall**: Die Flocken sehen jetzt wie echte Schneeflocken mit sechs Armen aus.

## [3.0.3] - 2026-12-23

### New Features

- **Kopfgelder auf Discord**: Der Bot kann ein Live-Brett aktiver Kopfgelder führen, mit Ziel, Belohnung und Auftraggeber. Die Website nennt Auftraggeber weiterhin nur ihnen selbst und dem Team.

### Improvements

- **Ruhigere Protokolle**: Erfolgreiche Aufrufe des Discord-Bots und routinemäßige Zählungen der Chatnachrichten werden auf der Standard-Protokollstufe nicht mehr ausgegeben. Warnungen, Fehler und Chat-Ausfälle weiterhin.
- **Seitenleiste der Live-Karte**: Sie lässt sich jetzt scrollen, sodass die Ebenen-Schalter erreichbar bleiben.
- **Statusverlauf**: Der tägliche Serverneustart färbt einen Tag nicht mehr als beeinträchtigt oder ausgefallen, auch bei bereits erfassten Tagen.
- **Diagramme**: Die Team-Dashboards und die letzten 24 Stunden des Bots nutzen dasselbe geglättete Diagramm wie das Portal.
- **Casino**: Die Tische verwenden dieselben Karten und abgerundeten Ecken wie der Rest der Seite.
- **Abstände und Zahlen**: Die Saison-Übersicht berührt die Karten darunter nicht mehr, und die Dienst-Verfügbarkeit im Admin-Dashboard zeigt 100 % statt 1,00 %.

### Fixes

- **Statusseite**: Ausfälle von fünf Minuten oder weniger zählen nicht mehr gegen die Verfügbarkeit und werden nicht aufgeführt, da es oft nur eine langsame Prüfung ist. Das gilt auch für bereits erfasste Tage.
- **Layout**: Abstand zwischen den Knöpfen Planen und Vergleichen im Markt, eine Fußzeile, die auf dem Desktop nicht mehr am Rand klebt, und ein Audit-Log, das auf Handys nicht mehr seitwärts scrollt.
- **Pterodactyl-Egg**: Updates erneuern jetzt das Egg des Panels, wenn seine Beschreibung keine oder eine ältere Versionsnummer enthält.
- **Gerade im Stream**: Stream-Karten mit Vorschaubild, Titel, Kanalbeschreibung, Zuschauern und Live-Dauer, dazu weitere Dune: Awakening-Streamer.
- **Countdown**: Der Weihnachts-Countdown ist jetzt eine Klappzahlen-Uhr.
- **Ankündigungen**: Bis zu 4 Bilder, GIFs oder Videos (je 50 MB) anhängen, die mit der Ankündigung veröffentlicht werden. Benötigt Bot 3.0.3.
- **Ankündigungsformular**: Die Felder Kanal und Rolle anpingen überlappen nicht mehr.
- **Basis-Backup-Konverter**: Was er aus deinen Basen lernt, bleibt jetzt erhalten. Er las seine gespeicherte Bibliothek falsch und blieb deshalb bei den mitgelieferten 61 Platzierbaren und 57 Bauteilen. Nach dem Update lernt er jede Basis neu.
- Der Discord-Einladungslink wurde durch den aktuellen ersetzt.
- Die übersetzten Versionshinweise enthalten jetzt Bot 3.0.2.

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

### Neue Funktionen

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
- **Bankverlauf in Discord**: `/bank history` listet deine früheren Einzahlungen und Abhebungen, zehn pro Seite. Benötigt Bot 3.0.1.
- **Deine Kopfgelder in Discord**: `/bounty mine` zeigt deine ausgesetzten Kopfgelder und wie jedes beendete ausging. Benötigt Bot 3.0.1.
- **Duelle in Discord**: `/duel` entscheidet einen Münzwurf oder Würfelwurf zwischen zwei Mitgliedern um gleiche Einsätze aus ihrer Spielerbank, ohne Abzug. Benötigt Bot 3.0.1, die Bank und Solaris-Spiele.
- **Täglicher Marktbericht**: Der Bot kann einmal am Tag die größten Preisanstiege und -rückgänge des Marktes posten. Benötigt Bot 3.0.1.
- **Mehr Weihnachten auf der Seite**: beleuchtete Tannen in der Ecke, ab und zu der Schlitten des Weihnachtsmanns, eine Mütze am Seitenleistennamen und ein Countdown im Portal.

### Fehlerbehebungen

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **Übersetzte Hinweise zu 3.0.0 nennen die richtige Bot-Version**: Sie verlangten eine nie veröffentlichte Bot-Version; jetzt steht dort Bot 3.0.0.
- **„Belohnung abholen“ erklärt einen stummen Spielserver**: Statt „Internal server error“ wartet es länger und sagt, dass nichts gesendet wurde.
- **Genauere Saisonseite**: Der Abholzähler passt jetzt zu den abholbereiten Belohnungen, der Hinweistext stimmt, Daten sind lesbar und der Verlauf zeigt keine noch nicht gestarteten Saisons.
- **Zurücksetzungen nach New Yorker Zeit**: Tages- und Wochenlimits, Rennen, Serien und Fristen wechseln jetzt um 0:00 Uhr New Yorker Zeit statt um 00:00 UTC.
- **Zeiten in deiner Zeitzone**: Seiten, die UTC zeigten, verwenden jetzt deine Ortszeit oder die New Yorker Zeit, wo der Server sie schreibt.
- **Schaltfläche „Projekt unterstützen“**: eine violette Schaltfläche in der oberen Leiste öffnet die Ko-fi-Seite.

## [3.0.0] - 2026-12-21

### Neue Funktionen

- **Mitglieder über Discord bezahlen**: `/bank pay` sendet Solaris von deiner Bank an ein anderes verknüpftes Mitglied, optional mit Notiz; große Zahlungen müssen bestätigt werden. Benötigt Bot 3.0.0.
- **Coriolis-Sturm auf der Karte**: Während sich ein Sturm aufbaut oder seinen Höhepunkt hat, zeigt die Live-Karte der Deep Desert die Phase und einen Countdown bis zum Wipe.
- **XP-Boosts und Levelrollen**: Administratoren planen doppelte XP und wählen Rollen für Community-Level auf der Seite Discord-Bot. Benötigt Bot 3.0.0.

## [2.1.1] - 2026-12-16

### Neue Funktionen

- **Gildenrechte und Bankkontrollen**: Gildenanführer können Offizieren und Mitgliedern Rechte für Bank, Projekte, Rekrutierung und Events geben, tägliche Abhebungslimits mit Genehmigung durch einen anderen Manager festlegen und ein gemeinsames Solaris-Sparziel setzen.
- **Werkzeuge für die Live-Karte**: Finde und verfolge eingeloggte Spieler, teile deine Position optional mit der Gilde, steuere die Karte per Tastatur, miss Routen und Entfernungen und teile Routenlinks.
- **Weitere Ebenen der Live-Karte**: Teammitglieder können Orte markieren; Ressourcen-Heatmaps zeigen Fundorte, und **Spice by sector** zeigt Felder des aktuellen Wipe-Zyklus und der vorherigen acht.
- **Barrierefreiheit und mobile Navigation**: Ein kontrastreiches Theme, für Screenreader verständliche Bestenlisten-Sortierung, eine Handy-Tab-Leiste und eine übersetzte Tour mit 15 Schritten erleichtern die Nutzung.
- **Casino-Kontrollen und Community-Jackpot**: Tageslimits, verzögerte Limiterhöhungen und Spielpausen helfen bei der Kontrolle des Spiels; ein optionaler Wochen-Jackpot erhält einen einstellbaren Anteil jeder Runde.
- **Erweiterte Community-Events**: Gildenoperationen können im Community-Kalender erscheinen; Mitglieder können sich über Discord einchecken. Community-Umfragen, Ergebnisseiten, Kalenderlinks und wöchentliche oder monatliche Wiederholungen werden unterstützt.
- **Mehr Bank-, Markt- und Kopfgeldverlauf**: Bank- und Gildenbankaktivitäten als CSV herunterladen, 30 Tage Marktpreise samt Sieben-Tage-Durchschnitt ansehen, Herstellungskosten vergleichen sowie beendete Kopfgelder und Rückerstattungen prüfen.
- **Mehr Kontoschutz**: Bei einer Anmeldung über einen neuen Browser erhalten Mitglieder einen Inbox-Hinweis. Teammitglieder können Passkeys zur zusätzlichen Bestätigung nutzen, wenn Zwei-Faktor-Schutz aktiv ist.
- **Benachrichtigungseinstellungen**: Ruhezeiten halten nicht dringende Gerätebenachrichtigungen und optionale Discord-DMs bis zum Ende der lokalen Ruhezeit zurück. Hinweise und App-Symbole erleichtern die Push-Einrichtung auf dem iPhone.
- **Bessere Moderationsübersicht**: Im Mitgliederverlauf erscheinen Discord-Verwarnungen und deren Aufhebung; Moderatoren können Meldungstrends auswerten, Administratoren gruppierte CSP-Meldungen auf der Health-Seite prüfen.
- **Mehr Dashboard-Funktionen in Discord**: Bot-Befehle nutzen Dashboard-Handel, Kopfgeldauszahlungen, Login-Serien, Gildenübersichten, Marktbeobachtungen, eigene Positionen, Kontosprache und Saisonpass-Fortschritt. Geschlossene Ticket-Transkripte sind geschützt im Dashboard abrufbar.
- **Mehr Sprachen und Mitgestaltung**: Teamseiten folgen der gewählten Dashboardsprache; Mitglieder können Übersetzungsvorschläge einreichen, die Administratoren prüfen.
- **Bankversteigerungen**: Stelle ein Bankobjekt für eine zeitlich begrenzte Auktion ein, biete gegen andere Mitglieder, und das höchste Gebot wird bei Ablauf automatisch abgewickelt.
- **Gilden-Bestenlisten**: Gilden werden jetzt nach der kombinierten Solaris-Menge, Spielzeit, PvP-Kills und Dungeon-Läufen ihrer Mitglieder eingestuft, mit Wochen- und Gesamtzeit-Listen auf einem neuen Gilden-Bestenlisten-Tab.
- **Persönlicher Kalender-Feed**: Abonniere einen privaten Link nur deiner eigenen beigetretenen und wartenden Events in jeder Kalender-App.
- **Vorfälle im Servicestatus**: Teammitglieder können aktive Störungen melden und aktualisieren; sie werden oberhalb der Statuskarten angezeigt, bis sie behoben sind.
- **Gespeicherte Kartenlayer-Sets**: Speichere eine Kombination von Kartenlayern unter einem Namen und stelle sie mit einem Klick wieder her.
- **Audit-Log-Filter und CSV-Export**: Administratoren können das Audit-Log nach Datum, Akteur und Ergebnis filtern und die gefilterten Ergebnisse als CSV herunterladen.
- **Geplante Discord-Ankündigungen**: Teammitglieder können eine Bot-Ankündigung für einen späteren Zeitpunkt planen, statt sie sofort zu senden.
- **Wirtschaftsübersicht**: Administratoren sehen 30 Tage hinzugefügte, entfernte und im Umlauf verbleibende Solaris, aufgeschlüsselt nach Quelle.
- **Bot-Einstellungsverlauf mit Rückgängig**: Änderungen an Bot-Modulpausen und Kanal-/Rollen-Einstellungen werden jetzt mit ihrem alten Wert protokolliert und können im Tab Einstellungen rückgängig gemacht werden.

### Verbesserungen

- **Schnellerer erster Aufruf**: Das Portal lädt nicht sofort benötigten Code später und verringert sein anfängliches JavaScript um etwa 44 %.
- **Leichtere Karten und gleichmäßigere Datenabrufe**: Unterstützte Browser erhalten kleinere AVIF-/WebP-Kartenbilder, und Bestenlisten-Crawls verteilen Console-Anfragen über die Zeit.
- **Discord-Bot-Kennzahlen**: Administratoren sehen die Befehlsnutzung der letzten 30 Tage und Antwortzeitstatistiken der letzten Stunde.
- **Mehr Browsertests**: Die Playwright-Haupttests laufen in Chromium, Firefox und WebKit; eine feste Installationsfrist verhindert hängende CI-Shards.
- **Zuverlässigere Console- und Bot-API-Tests**: Für jede Console-Route gibt es eine Beispielantwort mit Abdeckungsprüfung. Bot-API-Vertragstests können den passenden Bot-Pull-Request prüfen, ohne dessen Code auszuchecken.
- **Live-Chat sagt, warum Discord-Nachrichten fehlen**: Wenn der Discord-Bot und das Dashboard dieselbe Chat-Persona verwenden und `CHAT_DISCORD_BOT_FUNCOM_ID` nicht gesetzt ist oder eine andere ID nennt, erreichen Discord-Nachrichten das Spiel, erscheinen aber nicht im Live-Chat. Das Chat-Bridge-Protokoll zählte sie bisher als „Echos“ wie die eigenen Nachrichten des Dashboards. Sie werden jetzt als **nicht bestätigte Discord-Weiterleitungen** gezählt, und die Chat-Brücke warnt einmal mit der Einstellung, die sie aktiviert. Wie bisher werden nur Weiterleitungen der konfigurierten Bot-Identität angezeigt.
- **Fehlerbehebung im Live-Chat**: Die Live-Chat-Anleitung erklärt jetzt, dass **Sent** bedeutet, dass RabbitMQ die Nachricht angenommen hat, auch wenn kein Spieler sie erhalten hat, und verweist auf die Schritte in der Bot-Anleitung zum Wiederherstellen der Chat-Persona nach einem Wipe des Spielservers.
- **Redis-Speicherwarnungen**: Die Servicestatus-Seite warnt jetzt, wenn ein Redis-Knoten 80 % seines Speicherlimits überschreitet, und der Datenbank-Viewer zeigt, welche Schlüsselgruppen am schnellsten wachsen.

### Fehlerbehebungen

- **Beispiele für Console-Speicherdaten**: Aufgezeichnete Console-Antworten deckten einen Fehler auf und halfen, eine Speichermengenanzeige zu korrigieren, die fälschlich 0 von 0 zeigte.
- **Discord-Kalenderlinks halten das URL-Limit ein**: Lange Eventbeschreibungen führen nicht mehr dazu, dass ein Kalenderlink das 512-Zeichen-Limit für Discord-Button-URLs überschreitet und das Event-Posting verhindert.

### Hinweise zum Upgrade

- Das Dashboard verlangt jetzt Node.js 22 oder neuer in `package.json`, passend zum Pterodactyl-Egg und zur CI. Der automatische Updater installiert keine Version auf einem älteren Node.js; das Standard-Image Node.js 22 des Eggs ist nicht betroffen.
- Einige Discord-Funktionen benötigen Arrakis Control Bot 2.1.1 oder neuer. Ältere Bots funktionieren weiterhin, bieten diese Befehle und Meldungen jedoch nicht.
- Der wöchentliche Casino-Jackpot ist standardmäßig ausgeschaltet. Administratoren steuern die Casino-, Bank-, Kopfgeld- und Poker-Schalter; bereits laufende Abwicklungen werden durch das Ausschalten nicht unterbrochen.

## [2.1.0] - 2026-12-15

### Verbesserungen

- **Live-Chat sagt, warum Discord-Nachrichten fehlen**: Wenn Discord-Bot und Dashboard eine Chat-Persona teilen und `CHAT_DISCORD_BOT_FUNCOM_ID` nicht gesetzt ist (oder eine andere ID nennt), kamen Nachrichten aus Discord im Spiel an, erschienen aber nie im Live-Chat, und das Chat-Bridge-Log zählte sie als „Echos“, genau wie die eigenen Nachrichten des Dashboards. Sie werden jetzt als **unverified Discord relays** gezählt, und die Chat-Bridge warnt einmal mit der Einstellung, die sie anzeigt. Wie bisher werden nur Weiterleitungen der eingestellten Bot-Identität angezeigt.
- **Fehlersuche im Live-Chat**: Die Live-Chat-Anleitung erklärt jetzt, dass **Sent** bedeutet, dass RabbitMQ die Nachricht angenommen hat, auch wenn kein Spieler sie erhalten hat, und verweist auf die Schritte in der Bot-Anleitung, mit denen du die Chat-Persona nach einem Wipe des Spielservers wiederherstellst.

### Hinweise zum Upgrade

- Das Dashboard verlangt jetzt in `package.json` Node.js 22 oder neuer, passend zum Pterodactyl-Egg und zur CI. Der automatische Updater installiert keine Version auf einem älteren Node.js; das Standard-Image Node.js 22 des Eggs ist nicht betroffen.

## [2.0.40] - 2026-12-14

### Neue Funktionen

- **Den Discord-Bot aus dem Portal steuern**: Administratoren bekommen unter Admin eine neue Seite **Discord bot**. Sie zeigt, ob der Bot online ist, seine Version, seine Discord-Verbindung, Datenbank, Spielchat-Brücke, Musikplayer und Speicher, und hat einen Schalter für jedes Modul (Chatbot, Ticket-Helfer, Community-XP, Vorschlagsassistent, Musikwunsch-Kanal und Honeypot). Ein pausiertes Modul stoppt innerhalb von 15 Sekunden ohne Neustart, behält seine Einstellungen und Daten, und der Bot behält die Schalter auch, wenn das Dashboard ausfällt. Jede Änderung braucht die Admin-Bestätigung und wird ins Audit-Log geschrieben.
- **Panels, Ankündigungen und Kanaleinstellungen für den Discord-Bot**: Die Seite **Discord bot** hat jetzt die Reiter **Panels**, **Announcements** und **Settings**. Aktualisiere ein beliebiges Panel des Bots (oder alle), wenn eines veraltet ist oder gelöscht wurde, schreibe eine Ankündigung und wähle den Kanal und optional eine Rolle zum Pingen, und wähle aus Listen der Kanäle und Rollen deines Servers, wo der Bot postet und welche Rollen er nutzt, statt IDs zu kopieren. Der Bot holt jeden Auftrag innerhalb von 15 Sekunden ab, führt ihn einmal aus, und die Liste **Recent jobs** zeigt, wie es lief. Kanal- und Rollenauswahl gelten beim nächsten Start des Bots; die Seite sagt, wann ein Neustart nötig ist, und Besitzer bekommen einen Knopf **Restart the bot**. **Default** kehrt zum Wert aus den eigenen Einstellungen des Bots zurück. Teamrollen bleiben nur in den Einstellungen des Bots, und eine Rolleneinstellung kann nie auf eine Rolle mit Moderations- oder Adminrechten zeigen. Braucht Discord-Bot 2.0.31.
- **Ko-fi-Unterstützern in Discord danken**: Das Dashboard empfängt jetzt den Zahlungs-Webhook von Ko-fi. Jedes Trinkgeld, jede Mitgliedschaft, Auftragsarbeit oder Shop-Bestellung auf Ko-fi wird an den Discord-Bot weitergegeben, der dem Unterstützer innerhalb etwa einer Minute in einem Kanal dankt, mit Name und Nachricht, wenn die Zahlung öffentlich war. Private Zahlungen werden anonym bedankt, und E-Mail und Adresse des Unterstützers werden nie gespeichert.
- **Nutzungsbedingungen und Datenschutzerklärung**: Zwei neue öffentliche Seiten, **Terms of Service** unter `/terms` und **Privacy Policy** unter `/privacy-policy`, gelten für das Dashboard und den Discord-Bot. Sie erklären die Regeln für die Nutzung von Arrakis Control, was Dashboard und Bot speichern und warum, wer sonst Daten erhält, wie lange sie aufbewahrt werden, und welche Möglichkeiten du hast (Export und Löschen persönlicher Daten, das Datenschutzcenter, Überall abmelden und `/chat optout` des Bots). Fragen gehen an support@crimson-skies.org oder ein Discord-Support-Ticket, und die Bedingungen unterliegen dem Recht von West Virginia. Beide öffnen ohne Anmeldung, damit der Discord-App-Eintrag des Bots sie verlinken kann, und jede Fußzeile verlinkt sie jetzt.

### Fehlerbehebungen

- **Der Ko-fi-Knopf verdeckt das Ende der Seitenleiste nicht mehr**: Der schwebende Knopf **Support me** lag über den letzten Links der Seitenleiste, etwa **Owner** für das Team. Die Seitenleiste hält die untere Ecke jetzt frei, sodass du ihren letzten Link immer über den Knopf scrollen kannst, und auf Seiten ohne Seitenleiste lässt die Fußzeile denselben Platz.

### Hinweise zum Upgrade

- Die Modulschalter brauchen Bot 2.0.31 oder neuer. Ein älterer Bot lässt jedes Modul laufen, und die Seite sagt, dass er die Schalter noch nicht liest.
- Neue Einstellung `KOFI_VERIFICATION_TOKEN` (leer schaltet den Webhook ab). Öffne auf Ko-fi **More > API > Webhooks**, setze die Webhook-URL auf `https://<your dashboard>/api/v2/support/kofi` und kopiere das Verifizierungstoken in diese Einstellung. Der Bot postet die Danksagungen ab Bot 2.0.31 (`DONATION_ANNOUNCE_CHANNEL_ID`). Importiere das 2.0.40-Egg auf Pterodactyl neu, um die Einstellung im Startup-Reiter zu sehen. Siehe `docs/features/kofi-donations.md`.
- Um die Links im Discord-App-Eintrag des Bots zu zeigen, öffne das Discord Developer Portal, wähle die Anwendung des Bots und setze unter **General Information** die **Terms of Service URL** auf `<APP_URL>/terms` und die **Privacy Policy URL** auf `<APP_URL>/privacy-policy`.

## [2.0.39] - 2026-12-13

### Neue Funktionen

- **Die Community auf Ko-fi unterstützen**: In der unteren Ecke jeder Seite sitzt jetzt ein schwebender Knopf **Support me**. Er öffnet ein kleines Ko-fi-Fenster, in dem du ein Trinkgeld geben kannst, ohne das Dashboard zu verlassen. Er erscheint nie in der Poker-Activity in Discord.
- **Eine Basis aus Discord importieren**: Das neue Panel **Import Base** des Bots schickt einen Basis-Download oder ein Basis-Backup direkt an deinen verknüpften Charakter, genauso wie die Seite **Basis-Backups**. Das Dashboard wandelt sie mit denselben gelernten Teilen und Regeln um, Lager kommen leer zurück, und Website und Discord teilen sich deine drei Importe pro Tag.

### Hinweise zum Upgrade

- Neue Einstellung `KOFI_WIDGET` (Standard `realxkenny`): die Ko-fi-Seite, die der Knopf öffnet, oder `off`, um ihn zu entfernen. Solange er an ist, erlaubt die Sicherheitsrichtlinie der Seite auch Skript, Bilder und Spendenfenster von Ko-fi (`storage.ko-fi.com`, `ko-fi.com`); mit `off` sind sie gar nicht erlaubt. Importiere das 2.0.39-Egg auf Pterodactyl neu, um die Einstellung im Startup-Reiter zu sehen; ohne gilt der Standard.

## [2.0.38] - 2026-12-13

### Verbesserungen

- **Der Basis-Backup-Umwandler lädt jede Basis herunter**: Das automatische Lernen exportierte bisher nur drei Basen alle 30 Minuten, sodass auf einem vollen Server die meisten Basen nie gelesen wurden. Jetzt lädt er jede Basis auf dem Server herunter und lernt ihre Teile, macht alle paar Minuten weiter, bis keine mehr übrig ist, und lädt jede Basis 6 Stunden nach dem letzten Lesen erneut, damit geänderte Basen und Spielupdates erfasst werden. Eine gerade platzierte Basis wird innerhalb weniger Minuten bemerkt, statt auf den nächsten Lauf zu warten. Jede Basis wird gelernt, sobald ihr Download ankommt, sodass ein langer Lauf nie verliert, was er schon gelernt hat.

### Fehlerbehebungen

- **Das Umwandeln einer Basis sagt nicht mehr „später erneut versuchen“ bei Teilen, die schon gelernt sind**: Hatte ein Basis-Download Teile, die der Umwandler noch nicht geladen hatte, las er deine Basis vom Server, versuchte die Umwandlung aber nur erneut, wenn das Lesen etwas Neues brachte. War deine Basis kurz zuvor gelesen worden, durch einen früheren Versuch oder den Zeitplan, übersprang er das Lesen und lehnte ab, obwohl er jedes Teil kannte. Jetzt versucht er es immer erneut mit den neuesten gelernten Teilen. Fehlen wirklich Teile, sagt die Meldung, ob er deine Basis gelesen hat und die Teile nicht darin sind (der Download stammt von einer anderen Basis oder die Basis hat sich geändert) oder ob er deine Basis gerade nicht lesen konnte.

## [2.0.37] - 2026-12-12

### Verbesserungen

- **Bot-Versionshinweise erscheinen ohne Dashboard-Update**: Wenn eine neue Bot-Version erscheint, zeigen sich ihre Hinweise jetzt auf der Seite **Changelog**, und der Bot kündigt sie in Discord an, innerhalb von etwa fünf Minuten nachdem sie ins Dashboard-Repository aufgenommen wurden, statt auf das nächste Dashboard-Release zu warten. Ab Bot 2.0.29 werden die Hinweise automatisch aufgenommen, sobald die Prüfungen des Dashboards bestehen. Das Dashboard liest von GitHub nur die Datei mit den Bot-Hinweisen, zeigt nie eine ältere Kopie als die mitgelieferte und nutzt seine eigene Kopie, wenn GitHub langsam oder nicht erreichbar ist.

### Hinweise zum Upgrade

- Neue Einstellung `BOT_CHANGELOG_LIVE` (Standard `true`). Setze sie auf `false`, um nur die mit jedem Dashboard-Release gelieferten Bot-Hinweise zu zeigen. Das Dashboard liest die öffentliche Datei `docs/changelog/bot.md` aus `main` dieses Repositorys über api.github.com höchstens alle fünf Minuten, mit `ROADMAP_GITHUB_TOKEN`, wenn gesetzt. Importiere das 2.0.37-Egg auf Pterodactyl neu, um die Einstellung im Startup-Reiter zu sehen; ohne gilt der Standard.

## [2.0.36] - 2026-12-12

### Neue Funktionen

- **Schneefall zu Weihnachten**: Solange die Weihnachtsbeleuchtung hängt (1. bis 30. Dezember, Eastern Time), fällt sanfter Schnee über jede Seite des Dashboards, in zwei Schichten, die beim Fallen leicht treiben. Er stört nie: Du kannst durch ihn klicken, er liegt unter Menüs und Pop-ups, und er endet mit der Beleuchtung am 31. Dezember, wenn der Neujahrs-Look übernimmt. Kein Schnee, wenn dein Gerät reduzierte Bewegung verlangt, und keiner beim Drucken.
- **Sandwurm-Spuren auf der Live-Karte**: Jeder Sandwurm hinterlässt jetzt eine Spur seiner letzten fünf Minuten, die mit dem Alter verblasst, damit du siehst, wohin er zieht. Ein abtauchender Wurm behält eine gestrichelte Spur, bis sie verblasst. Klicke einen Wurm an, um seine aktuelle Geschwindigkeit und die verfolgte Strecke zu sehen. Die Spur beginnt, sobald du die Karte öffnest, und bleibt, wenn du die Karte im selben Tab verlässt und zurückkommst.
- **Sandwürmer gleiten statt zu springen**: Würmer bewegen sich zwischen Aktualisierungen jetzt flüssig über die Karte, statt alle zwei Sekunden zu springen. Mit reduzierter Bewegung bewegen sie sich weiter in Schritten.
- **Spice nach Sektor auf der Tiefe-Wüste-Karte**: Die Live-Karte der Tiefen Wüste hat neben den Ebenen eine neue Liste **Spice by sector**. Sie zeigt jeden Sektor, der gerade aktive Spicefelder hat, und wie viele große, mittlere und kleine Felder er hat, den reichsten Sektor zuerst, und aktualisiert sich mit der Karte. Feldpositionen stammen aus den entschlüsselten Feld-IDs der Console und sind nicht immer genau, daher geht die Liste nach Sektor. Der Bot kann eine Rolle pingen, wenn ein neues großes Feld erblüht (Bot 2.0.28, `SPICE_ALERT_ROLE_ID`); er liest den neuen Feed `GET /api/v1/bot/spice` (nur aktive Feld-IDs, Sektoren und Größen, aus derselben 30-Sekunden-Weltablesung wie das Portal).
- **Seiten aktualisieren sich selbst**: Die Bestenlisten PvP, Spielzeit, Verarbeitetes Eis, Top-Basisbauer und Ruhmeshalle sowie Basen, Fahrzeuge, Charakter, Lager, Landsraad-Verlauf und Expeditionen lesen ihre Daten jetzt jede Minute neu, solange sie offen sind, und Community-Kalender und Community-Events alle zwei Minuten, wie es das Portal schon tat. Neue Zahlen erscheinen ohne Neuladen, und was du gerade tippst oder offen hast, bleibt, wie es war. Ein Tab im Hintergrund stellt keine Anfragen und holt auf, sobald du zurückkommst.
- **Spielerbank**: Eine neue Seite **Bank** unter **Assets**, in der du Solaris und Gegenstände von deinem Charakter einlagern und jederzeit zurücknehmen kannst. Zahle Solaris oder Gegenstände aus deinem Rucksack ein (einen Teil eines Stapels oder einen ganzen) und hebe sie später ab; Ausrüstung behält Stufe, Verschleiß und Augmente. Dein Charakter muss dabei ausgeloggt sein, weil das Spiel die Änderung sonst überschreibt, und abgehobene Gegenstände erscheinen beim nächsten Einloggen. Jede Bewegung wird gegen den Spielserver geprüft, nie doppelt gesendet, und alles, was das Spiel nicht bestätigt, wartet auf einen Administrator unter **Solaris transfers**, statt geraten zu werden. Die Bank ist aus, bis ein Administrator sie einschaltet.
- **Bank in Discord**: `/bank balance` des Bots zeigt deine eingelagerten Solaris, Gegenstände und letzten Überweisungen, und `/bank withdraw` bewegt Solaris oder einen Gegenstand zu deinem Charakter, während du ausgeloggt bist, mit denselben Prüfungen wie die Seite Bank. Braucht Bot 2.0.28.
- **Spielermeldungen aus Discord**: Mitglieder können Cheater und Griefer in Discord dem Team melden (Bot 2.0.28), über das Ticket-Panel oder per Rechtsklick auf ein Mitglied. Das Team prüft die Meldung dort mit den aufgezeichneten PvP-Daten des gemeldeten Charakters, und das erfasste Urteil (Maßnahme ergriffen, Verwarnung, keine Regel verletzt, nicht genug Beweise oder Duplikat) landet als **Player report** im Audit-Log. Nennt die Meldung ein Discord-Mitglied, erscheint sie auch in dessen Verlauf auf der Seite Mitglieder, mit Ergebnis, Teamnotiz und Prüfer. Ein Urteil bestraft nie jemanden; Banns und Timeouts bleiben eigene Aktionen.
- **Mit anderen Spielern handeln**: Die Seite **Bank** hat ein neues Feld **Trade with another player**. Wähle Solaris und Gegenstände aus deiner Bank, erstelle einen Handel und teile seinen Einmalcode mit dem anderen Spieler. Er gibt den Code ein, sieht genau, was du anbietest, und wählt, was er zurückgibt, und der Handel wird erst abgeschlossen, wenn du seine Seite annimmst. Alles Angebotene wird in jeder Bank festgehalten, bis der Handel abgeschlossen, abgebrochen oder nach 24 Stunden abgelaufen ist, sodass es nicht abgehoben oder doppelt angeboten werden kann, und beide können bis zur Annahme aussteigen. Handel bewegt Dinge zwischen den zwei Banken, ohne das Spiel zu berühren, also muss sich niemand ausloggen, und nichts kann doppelt gesendet werden oder halb verloren gehen. Handel folgt dem Schalter der Bank.
- **Gildenbank**: Ein neuer Reiter **Bank** unter **My Guild** gibt jeder Gilde einen gemeinsamen Tresor für Solaris und Gegenstände. Jedes Mitglied kann Solaris oder Gegenstände aus seiner Bank hineinlegen, und Anführer und Offiziere der Gilde können daraus in ihre eigene Bank nehmen. Mitglieder bitten per Anfrage um das, was sie brauchen, und ein Anführer oder Offizier genehmigt sie (sie landet sofort in der Bank des Mitglieds) oder lehnt sie mit Grund ab. Jede Einzahlung, Abhebung und genehmigte Anfrage steht in einem Protokoll mit wer, was, wann und warum, damit die ganze Gilde sieht, wohin der Tresor ging. Ausrüstung behält auch in der Gildenbank Stufe, Verschleiß und Augmente. Eine Gilde kann nicht aufgelöst werden, solange ihre Bank noch etwas enthält. Sie öffnet und schließt mit der Spielerbank.

### Verbesserungen

- **Countdown zum Dienstags-Wipe beim Neustart**: Die Tiefe Wüste wird zweimal pro Woche gewipt, daher zählt die Portal-Karte **Field conditions** neben dem wöchentlichen Tiefe-Wüste-Wipe jetzt auch bis zum Serverneustart am Dienstag um 4:00 Uhr Eastern herunter, der sie ein zweites Mal wipt.
- **Neustart-Countdown auf der Karte**: Die Statuszeile der Live-Karte zeigt jetzt einen laufenden Countdown bis zum nächsten täglichen Serverneustart um 4:00 Uhr Eastern, auf Hagga-Becken und Tiefer Wüste. Beim Dienstagsneustart sagt sie, dass er auch die Tiefe Wüste wipt. Der Bot kann vor jedem Neustart auch eine Rolle pingen (Bot 2.0.28).
- **Toneinstellungen**: Das Ton-Fenster ist breiter und leichter zu lesen. Schalter zeigen klar, ob sie an oder aus sind, Regler füllen sich beim Aufdrehen, Lautstärkemixer und Dealer-Einstellungen stehen in zwei Spalten, und die Auswahl der Dealer-Stimme passt zum Rest des Dashboards.
- **Wer den Landsraad gewinnt**: Die Landsraad-Karte zeigt ein Banner mit dem Haus, das in dieser Amtszeit die meisten Häuser gewonnen hat, und mit welchem Vorsprung. Es wechselt von selbst, wenn das andere Haus führt, und sagt, wenn beide gleichauf sind.
- **Save current settings as activity** steht jetzt in der Zeile **Your portal** bei den anderen Layout-Knöpfen statt allein darüber.
- **Fahrzeuge**: Fahrzeugbilder sind größer auf einer beleuchteten Bühne, Karten füllen die ganze Zeile ohne leeren Platz nach einer ungeraden Zahl, Treibstoff steht als Prozent mit der Tankmenge daneben, ein Fahrzeug mit Standardnamen wiederholt ihn nicht darunter, und der Besitzer steht neben **Plan a task**. Der Seitenkopf fasst die Flotte zusammen: Fahrzeuge, durchschnittlicher Zustand und wie viele wenig Treibstoff haben.
- **Befehlspalette**: Die Strg+K-Palette öffnet oben auf dem Bildschirm mit einem großen Suchfeld und gruppiert Ziele nach ihrem Menübereich (Assets, World, Community usw.) mit Symbol, einer Zeile Beschreibung und dem Untermenü, in dem sie liegen. Navigation und Asset-Suche sitzen in einem kleinen Schalter neben dem Titel, und die Tasten zum Bewegen, Öffnen und Schließen stehen unten statt eines Hilfeabsatzes.
- **Benachrichtigungs- und Kontomenüs**: Jede Zeile beginnt jetzt mit derselben Symbolkachel und ist gleich ausgerichtet, **Character profile** bekommt eine Beschreibung wie die anderen Zeilen, das Kontomenü zeigt oben, wer angemeldet ist, und **Sign out** passt zu den Zeilen darüber.
- **Appearance studio**: Themes erscheinen als Karten mit vollem Farbstreifen, fünf pro Zeile auf breiten Bildschirmen, der Wechsel zwischen Bibliothek und eigenen Farben ist ein Segmentschalter, das aktive Theme trägt ein Häkchen, und Felder haben die weicheren runden Ecken des restlichen Dashboards.
- **Server config**: Jede Einstellungsgruppe ist eine eigene Karte, und die Karten füllen die Seite in zwei Spalten (drei auf Ultrawide-Bildschirmen). Der Wert jeder Einstellung steht direkt neben ihrem Namen, geänderte Einstellungen sind hervorgehoben mit dem Standard darunter, und die Suchleiste zeigt, wie viele Einstellungen gelistet sind und wie viele vom Standard abweichen.
- **Neue Anmeldeszene**: Die Anmeldeseite hat einen neuen Hintergrund, eine eigene Wüstendämmerung mit zwei Monden, Felsnadeln vor der untergehenden Sonne und einem Ornithopter im Glühen, gezeichnet für Arrakis Control. Sie füllt Ultrawide-Bildschirme und hält die Monde auf Handys im Bild.
- **Gemeinsame Bot-API-Beispiele werden täglich geprüft**: Der Workflow Updater Sync vergleicht jetzt neben dem gemeinsamen Updater auch die Bot-API-Vertragsbeispiele in `tests/fixtures/bot-api/` Datei für Datei mit der Kopie im Bot-Repository. Er läuft täglich, bei Pushes auf `main`, die einen der Ordner ändern, und bei Pull Requests, die sie berühren, und schlägt fehl, wenn die Kopien abweichen, damit Dashboard und Bot ihre Vertragstests nicht mehr gegen verschiedene Verträge bestehen. Ein Pull Request besteht, solange ein offener Bot-Pull-Request die identische Kopie trägt. `npm run updater:sync:check` führt dieselbe Prüfung lokal aus (füge `-- <bot-checkout>` hinzu, um mit einem Checkout zu vergleichen).
- **Veraltete Daten blinken gelb**: Zeigt eine Bestenliste eine ältere Ablesung, während eine neue geholt wird, wird ihr Status-Pill jetzt gelb und blinkt (**Refreshing**, **Refresh delayed** oder **Cached**), statt still grau zu bleiben, damit alte Zahlen nicht als aktuell durchgehen. Sobald die neue Ablesung da ist, wird er wieder ruhig grün **Current**. Mit reduzierter Bewegung bleibt er gelb, blinkt aber nicht. Die Listen PvP, Spielzeit, Verarbeitetes Eis und Top-Basisbauer zeigen jetzt ebenfalls **Refreshing** statt **Current**, solange ihre Ablesung veraltet ist.
- **Alter in Stunden und Tagen**: „Updated 768 minutes ago“ heißt jetzt „Updated 12 hours 48 minutes ago“.
- **Dungeon-Rekorde prüfen früher nach**: Solange eine neuere Dungeon-Ablesung unterwegs ist, prüft die Seite jede Minute statt alle fünf, sodass neue Rekorde bald nach ihrem Eintreffen erscheinen.

### Fehlerbehebungen

- **Show all bleibt unten**: Auf der Charakterseite zeigt **Show all** unter Anpassungen jetzt die ganze Liste am Stück mit **Show less** darunter, statt den Knopf zwischen das erste Dutzend und den Rest zu setzen.
- **Kein Sektorhinweis im Hagga-Becken**: Die Portal-Karte **Field conditions** sagt für das Hagga-Becken, das keine Sektoren hat, nicht mehr „Sector coordinates were not reported“. Für die Tiefe Wüste erscheint der Hinweis weiterhin, wenn ihre Sektoren fehlen.
- **Discord-Namen mit Doppelpunkt**: Im Live-Chat zeigte eine aus Discord weitergeleitete Nachricht von jemandem, dessen Anzeigename einen Doppelpunkt und ein Leerzeichen enthält (etwa `Shai: Hulud`), nur den Teil vor dem Doppelpunkt als Namen und den Rest am Anfang der Nachricht. Mit Bot 2.0.28 oder neuer erscheint der ganze Name (`Shai:Hulud`) und die Nachricht wie geschrieben. Von älteren Bots weitergeleitete Nachrichten werden weiter am ersten Doppelpunkt getrennt, weil die Zeile selbst Name und Nachricht nicht unterscheiden kann.
- **Solaris-Bestenliste hing bei „A refresh is on the way“**: Ein voller Solaris-Durchlauf liest drei oder mehr Console-Routen pro Charakter, sodass er auf einem vollen Server weit länger als sein Drei-Minuten-Fenster laufen konnte und die Liste stundenlang eine kommende Aktualisierung ankündigte. Ein Durchlauf stoppt jetzt nach zwei Minuten und speichert, was er gelesen hat; nicht erreichte Charaktere behalten ihren letzten Stand, bis ein späterer Durchlauf sie erreicht (die Reihenfolge wird jedes Mal gemischt, sodass alle innerhalb weniger Durchläufe dran sind). Charaktere im Spiel werden weiterhin alle 30 Sekunden neu gelesen. Eine Aktualisierung, die viel länger als üblich aussteht, sagt jetzt **Refresh delayed**, statt eine anzukündigen.
- **Eine Aktualisierung, die nie fertig wird, wird aufgegeben**: Jede gemeinsame Ablesung (Bestenlisten, Roadmap, Landsraad-Verlauf und andere), deren Hintergrundaktualisierung nach dem Vierfachen ihres Zeitlimits noch läuft, wird verworfen, sodass die nächste Anfrage eine neue startet, statt ewig zu warten.

### Hinweise zum Upgrade

- **Die Spielerbank ist standardmäßig aus**: Setze `BANK_ENABLED=true` (Pterodactyl: **Player Bank Enabled**), um sie zu öffnen, nachdem du sie auf einem Testserver ausprobiert hast. Lies zuerst `docs/features/bank.md`. Ausrüstung, deren Inventarzeile ihre Augmente nicht meldet, kann nicht eingezahlt werden.

## [2.0.35] - 2026-12-12

### Verbesserungen

- **Die Adressleiste zeigt nur den Seitennamen**: Jede Dashboard-Seite zeigt in der Adressleiste jetzt nur die Adresse der Website (`/`) statt der eigenen Adresse der Seite wie `/vehicles` oder `/guild?tab=operations`. Neu laden öffnet die Seite, auf der du warst, und Zurück und Vor im Browser gehen weiter durch die besuchten Seiten. Alte Links und Lesezeichen öffnen weiterhin die Seite. Weil die eigene Adresse nicht mehr angezeigt wird, kannst du sie nicht aus der Adressleiste kopieren; Teilen-Knöpfe auf der Seite (etwa Spielerkarten und Rettungskarten) geben weiterhin einen vollen Link.
- **Eine aufgeräumtere Charakterseite**: Die Felder verteilen sich jetzt gleichmäßig auf zwei Spalten (drei auf Ultrawide-Bildschirmen), sodass eine Spalte nicht mehr weit unter die andere reicht. Anpassungen zeigen das erste Dutzend mit **Show all** für den Rest, und Journey-Bezeichnungen sind großgeschrieben (**Story**, **Codex**).
- **Avatar-Bühne**: Die Charakterseite hat eine Porträtbühne für deinen Charakter, bereit für ein 3D-Modell deines Spielcharakters in deiner angelegten Kleidung in einem späteren Update. Bis dahin zeigt sie eine Silhouette mit Name, Stufe und Gilde.
- **Sauberere Werteraster**: Werteblöcke wie **Vitals & progression**, **Survival** und **Combat & activity** sitzen jetzt in abgerundeten Schalen mit dem Rand ihrer Karte, ohne den helleren Streifen, der wie ein verirrter Schatten an ihrer rechten Seite aussah.
- **Progression, persönliche Aufgaben und Aktivitätsansichten**: Die drei Karten der Progression-Übersicht teilen sich auf breiten Bildschirmen eine Zeile, die Aufgabenfilter sitzen zusammen in einer Schale, und der Editor für Aktivitätsansichten stellt die Widgetliste neben Posteingang und Aufgabenfilter. Menüauswahlen wie **All**, **Open** und **Task** sind großgeschrieben.
- **Landsraad-Verlauf**: Die Zusammenfassung jeder Amtszeit füllt ihre Zeile ohne graue Füllblöcke, zeigt einen Fortschrittsbalken für entschiedene Häuser und listet Häuser hinter einem klaren Schalter **Houses**. Der Dekretpool zeigt volle Dekretnamen mit farbigen Statusabzeichen, gibt Dekreten ohne Bild ein Schriftrollen-Zeichen statt eines leeren Kastens und bleibt beim Scrollen durch die Amtszeiten sichtbar.
- **Spielerhilfe**: Die Karten für Helfer und Anfragen sind ausgerichtet, Hilfeanfragen nutzen die volle Breite, Kategorien sind großgeschrieben (**Getting started**), und Anfragestatus nutzen die farbigen Abzeichen (gelb solange offen, grün in Bearbeitung oder gelöst, rot wenn abgebrochen).
- **Sprachauswahl**: Die Sprachauswahl in der Fußzeile hat etwas mehr Platz und eine schlichtere Beschriftung.

### Fehlerbehebungen

- **Eine Hilfeanfrage veröffentlichen**: Nach dem Veröffentlichen leert sich das Formular **Request help** jetzt, statt deinen Text zu behalten und eine Fehlermeldung über den Karten zu zeigen.
- **Navigationstöne**: Seit 2.0.34 konnte der Klick-Listener der Toneinstellungen an Navigationslinks des Dashboards stoppen, sodass der Navigationston nicht spielte.

### Hinweise zum Upgrade

- Hoffentlich der letzte Push für heute Nacht ❤️

## [2.0.34] - 2026-12-12

### Verbesserungen

- **Die Navigation bleibt im Dashboard**: Seitenleiste, obere Leiste, Menüs, Bereichsreiter (etwa die Gilden- und Portal-Reiter) und Ergebnisse der Befehlspalette bieten nicht mehr die Browser-Option **Link in neuem Tab öffnen** an, und Mittelklick oder Ziehen tut nichts. Klicke oder drücke Enter, um wie bisher zwischen Seiten zu wechseln. Links innerhalb von Seiten, etwa die Discord-Einladung oder die GitHub-Links der Roadmap, bleiben normale Links.
- **Bot 2.0.27 auf der Seite Bot releases**: Die Dashboard-Kopie der Bot-Versionshinweise enthält jetzt Bot 2.0.27, sodass seine Hinweise unter **Bot releases** und in der Release-Ankündigung des Bots erscheinen.

## [2.0.33] - 2026-12-12

### Verbesserungen

- **Live- und Online-Punkte blinken grün**: Der Punkt an der Portal-Markierung **Live**, das Abzeichen **Online** auf deiner Charakterkarte, der Spieler-Pill **Online** der Live-Karte und jedes andere grüne Statusabzeichen (etwa **Paid**, **Ready** oder **All clear**) pulsieren jetzt sanft, damit du auf einen Blick siehst, dass sie aktuell sind. Rote und gelbe Abzeichen bleiben still, und nichts bewegt sich, wenn dein Gerät reduzierte Bewegung verlangt.
- **Klarere leere und nicht verfügbare Zustände**: Hat eine Bestenliste oder Liste noch nichts zu zeigen oder ist die Spiel-Console nicht erreichbar, steht die Meldung jetzt zentriert in ihrer Karte unter einer kleinen Markierung (rot, wenn etwas nicht verfügbar ist), statt einer einzelnen Textzeile in einem sonst leeren Kasten. Das gilt für die Listen Solaris, PvP, Spielzeit, Verarbeitetes Eis, Basisbauer und Ruhmeshalle und andere Listen mit derselben Meldung.
- **Das Portal ist die Startadresse**: Das Portal öffnet jetzt an der Wurzel der Website (`/`) statt unter `/portal`. Alte `/portal`-Links, Lesezeichen und Discord-Posts funktionieren weiter und landen an der Wurzel. Abgemeldete Besucher werden gebeten, sich anzumelden und zum Portal zurückzukehren, und eine Anmeldung ohne Rückkehrseite öffnet jetzt direkt das Portal, statt über die alte Adresse zu gehen.
- **Links bleiben im selben Tab**: Links im Dashboard, darunter die Discord-Einladung, Kalenderlinks, Spielerkartenlinks und die GitHub-Links der Roadmap, öffnen jetzt im selben Tab statt in einem neuen.
- **Eine aufgeräumtere Seite Dienststatus**: Jeder Dienst sitzt in einer eigenen Karte, und Tage ohne Prüfungen sind kurze, blasse Stummel, damit die wirklich aufgezeichneten Tage hervorstechen. Leere Spielverläufe und Kalenderansichten nutzen denselben zentrierten Leerzustand wie die Bestenlisten.
- **Mehr Seiten füllen sich beim Laden**: **My guild**, **Community events**, **Progression** und die **Solaris Exchange** zeigen ihren Titel sofort mit Umrissen, wo der Inhalt hinkommt, und füllen sich, sobald jede Ablesung ankommt. In der Solaris Exchange erscheinen die Tabellen sofort, und deine Börse und die letzten Runden laden von selbst.

### Fehlerbehebungen

- **Eine langsame Console-API gilt nicht mehr als beeinträchtigt**: Manche Console-API-Abfragen dauern normal 5 bis 6 Sekunden, was die Seite **Service status** als beeinträchtigt zählte und gelb färbte. Eine erfolgreiche Antwort zeigt jetzt **Operational** mit ihrer Dauer daneben, und die Prüfung wartet bis zu 20 Sekunden, bevor sie die Console als nicht erreichbar meldet. Frühere Tage behalten die Farben, mit denen sie aufgezeichnet wurden.
- **Der Punkt der Live-Markierung ist wieder grün**: Seit 2.0.32 war der Punkt an der Portal-Markierung **Live** grau statt grün.

## [2.0.32] - 2026-12-12

### Verbesserungen

- **Online und offline auf einen Blick**: Die Charakterkarte im Portal zeigt deinen Status als Abzeichen, grün wenn du online bist und rot wenn du offline bist. Die Kachel **Character** unter **Auf einen Blick** färbt ihren Status genauso.

## [2.0.31] - 2026-12-12

### Verbesserungen

- **Ein einfacheres Feld Field conditions**: Das Portal-Feld **Field conditions** zeigt keine eigene Zeit **Last reading** mehr, weil die Markierung **Live** schon sagt, wie frisch die Ablesung ist. Der Countdown **Deep Desert wipe in** und sein Datum stehen jetzt zentriert in einem eigenen Kasten mit größerem Countdown.

## [2.0.30] - 2026-12-12

### Verbesserungen

- **Seiten nutzen den ganzen Bildschirm auf breiten und Ultrawide-Monitoren**: Obere Leiste, Bereichsreiter und Seiteninhalt reichen jetzt bei jeder Breite über den ganzen Platz neben der Seitenleiste, mit denselben Seitenrändern, statt vorher aufzuhören und rechts ein leeres Band zu lassen.
- **Die Live-Karte füllt ihren Rahmen auf großen Bildschirmen**: Der Kartenrahmen nimmt die volle Seitenbreite ein und die Karte bedeckt ihn von Rand zu Rand. Auf Ultrawide-Bildschirmen ist der Rahmen auf die Fensterhöhe begrenzt, damit er nicht mehr unten herausläuft; ziehe, um den Rest zu sehen. Vollbild zeigt weiterhin die ganze Karte.
- **Ein neues Portal-Banner**: Das Band hinter **Your world at a glance** ist jetzt eine breite Wüstendämmerung, eigens dafür gezeichnet, sodass es auf 2560- und 3440-Pixel-Bildschirmen scharf bleibt, statt das Anmeldebild zu strecken.
- **Ein aufgeräumteres Formular zum Hochladen von Basen**: Beschriftungen und Dateiknopf des Basis-Upload-Formulars nutzen dieselben Stile wie der Rest des Dashboards.
- **Bot 2.0.26 auf der Seite Bot releases**: Die Dashboard-Kopie der Bot-Versionshinweise enthält jetzt Bot 2.0.26, sodass seine Hinweise unter **Bot releases** und in der Release-Ankündigung des Bots erscheinen.

## [2.0.29] - 2026-12-11

### Neue Funktionen

- **Der Bot kann seine Teamrollen gegen das Dashboard prüfen**: Ein neuer Feed nur für den Bot, `GET /api/v1/bot/staff-roles`, teilt die Discord-Rollen-IDs hinter den Stufen Besitzer, Administrator und Moderator (nie Besitzer-Benutzer-IDs oder Dashboard-Freigaben). Bot 2.0.26 liest ihn beim Start und warnt, wenn eine seiner Teamrollen keinen Dashboard-Zugang gibt.

### Verbesserungen

- **Eine Anleitung für Teamrollen in Bot und Dashboard**: **Administration › Staff roles** zeigt, wie die sechs Teamrollen des Bots den drei Stufen des Dashboards entsprechen, mit einer Beispiel-`.env` für beide.

### Hinweise zum Upgrade

- Um dein Team zuzuordnen, füge die `OWNER_ROLE_ID` des Bots zu `OWNER_DISCORD_ROLE_IDS` hinzu, seine Rollen für Hauptadministrator und Administrator zu `ADMINISTRATOR_DISCORD_ROLE_IDS` und seine Rollen für Senior-Moderator und Moderator zu `MODERATOR_DISCORD_ROLE_IDS`. Probe-Teammitglieder bleiben dem Dashboard fern, außer du fügst sie hinzu. Siehe `docs/administration/staff-roles.md`.

## [2.0.28] - 2026-12-11

### Neue Funktionen

- **Den Console-API-Schlüssel auf der Admin-Seite prüfen**: **Administration › Basis-Backup-Umwandler** hat ein neues Feld **Console API key**, das die drei Berechtigungen für Basis-Backups auflistet, und einen Knopf **Check the key**. Er fragt die Console nach jeder Berechtigung, ohne etwas zu exportieren oder zu importieren, und zeigt, welche vorhanden sind, welche fehlen und ob die Console zu alt für die Route ist.

### Verbesserungen

- **Eine aufgeräumtere Portal-Startseite**: Der Umschalter **Hagga Basin** / **Deep Desert** ist ein klares Bedienelement mit zwei Schaltflächen, und die Karten unter **Auf einen Blick** stehen auf breiten Bildschirmen in einer gleichmäßigen Reihe. Die **Landsraad**-Leiste zeigt ein Feld pro Haus, sodass eine Amtszeit ohne entschiedene Häuser als leere Felder erscheint, und **Schnellaktionen** hat jetzt Abstand nach oben und drei sauber ausgerichtete Spalten.
- **Ein übersichtlicherer Basisunterhalt**: **Basis-Info › Basisunterhalt** sieht frischer aus. Das Wasserdiagramm jeder Basis beginnt jetzt mit dem aktuellen Stand, dem Verbrauchstrend und dem geschätzten Alarmzeitpunkt, hat eine Zeitachse und eine beschriftete Alarmlinie und zeigt Zeit und Stand einer Messung, wenn du darüberfährst, tippst oder die Pfeiltasten nutzt. Unbekannte Messungen sind ein dezentes Band statt Reihen von Fragezeichen, Lücken sind schraffiert, und eine Basis ohne verwertbare Messung sagt das, statt ein leeres Diagramm zu zeichnen. Der Posteingang zählt Warnungen nach Dringlichkeit, und **Messungen aktualisieren** steht neben der Discord-DM-Einstellung.

### Fehlerbehebungen

- **Ablehnungen nennen die genaue fehlende Berechtigung**: Lehnt die Console eine Basenliste, einen Basis-Export oder einen Import mit HTTP 403 ab, nennen die Admin-Seite und das Log jetzt die fehlende Berechtigung (zum Beispiel `HTTP 403 (missing bases:export-backup)`) und sagen, wie du den Schlüssel einrichtest. Mitglieder sehen weiterhin nur, dass Importe noch nicht erlaubt sind.
- **Eine ältere Console gilt nicht mehr als fehlende Berechtigung**: Eine Console, die die Export-Route für Basis-Backups nicht kennt, antwortet ebenfalls mit 403. Diese Antwort heißt jetzt „Console aktualisieren“, statt dich den Schlüssel ändern zu lassen.
- **Egg-Updates unter Pterodactyl 2.0**: Der Updater versucht auf einem Pterodactyl-2.0-Panel nicht mehr den Egg-Import von Pelican, den das Panel mit `405` beantwortet hat. Er aktualisiert das Egg jetzt über die Admin API von Pterodactyl 2.0, wenn `PTERODACTYL_CLIENT_KEY` einem Root-Administrator gehört (oder mit `PTERODACTYL_ADMIN_USER` und `PTERODACTYL_ADMIN_PASSWORD`), und sagt sonst einmal pro Release, wie du das Egg von Hand importierst.

### Hinweise zum Upgrade

- Der Schlüssel braucht neben `bases:export-backup` und `bases:import-backup` auch `bases:read`. Eine **Custom**-Liste für **Bases** fügt `bases:read` nicht von selbst hinzu, also achte darauf, dass es noch angehakt ist (beim Wechsel von Read+write bleibt es angehakt). **Read+write** allein reicht nie. Drücke danach **Check the key** unter **Administration › Basis-Backup-Umwandler**, um es zu bestätigen.

## [2.0.27] - 2026-12-09

### Fehlerbehebungen

- **Der Basis-Backup-Umwandler sagt, warum er von einer Basis nicht lernen konnte**: Das automatische Lernen zählte jede versuchte Basis als gelernt, auch wenn die Console den Export ablehnte, daher konnte **Administration › Basis-Backup-Umwandler** „3 von 37 Basen gelernt“ zeigen, ohne dass etwas gelernt wurde. Jetzt zählen nur Basen, die wirklich beim Umwandler angekommen sind, und jede Basis, die nicht exportiert werden konnte, wird mit Grund aufgeführt (dem Console-API-Schlüssel fehlt die Berechtigung, die Basis hat keinen Besitzer, der Export dauerte zu lange oder war zu groß, die Console war nicht erreichbar). Eine fehlgeschlagene Basis wird nach 6 Stunden erneut versucht (nach einem Tag, wenn sie keinen Besitzer hat), statt die anderen zu blockieren, und **Von bestehender Basis lernen** nennt den Grund ebenfalls.
- **Von großen Basen lernen**: Exporte großer Basen mit vollem Lager wurden bei 16 MiB abgeschnitten und bekamen nur 1 Minute. Jetzt dürfen sie bis zu 256 MiB groß sein und bis zu 5 Minuten dauern.
- **Die Admin-Seite zeigt die Antwort der Console**: Unter **Administration › Basen-Backup-Konverter** steht jetzt **Was die Console geantwortet hat**, mit HTTP-Status, Code und Meldung der Console für die neuesten fehlgeschlagenen Exporte (auch im Log). So lässt sich eine Ablehnung nachverfolgen, auch wenn der Schlüssel schon die richtigen Rechte hat.

### Hinweise zum Upgrade

- Die Console lässt eine Lese- oder Schreibstufe für **Bases** nie Basis-Backups exportieren oder importieren. Bearbeite in der Console unter **Settings › API keys** den Schlüssel des Dashboards, stelle **Bases** auf **Custom** (das Vorhandene bleibt erhalten) und hake `bases:export-backup` und `bases:import-backup` an. Beim nächsten Lauf beginnt das Lernen mit der neuen Zählung von vorn.

## [2.0.26] - 2026-12-09

### Fehlerbehebungen

- **Ressourcenknoten sind auf der Tiefen-Wüste-Karte wieder sichtbar**: Auf der Live-Karte der Tiefen Wüste wurden Ressourcenknoten und andere Markierungen hinter dem Gelände gezeichnet, sodass man sie weder sehen noch anklicken konnte. Markierungen liegen jetzt auf jeder Live-Karte immer über dem Gelände, dem Sektorraster, den PvP-Zonen, Gefahrenbereichen und Regionsumrissen, und ein geöffnetes Marker-Popup bleibt über den Markierungen in seiner Nähe.

## [2.0.25] - 2026-12-09

### Neue Funktionen

- **Der Basis-Backup-Umwandler lernt selbst**: Niemand muss dem Umwandler neue Bauteile mehr von Hand beibringen. Alle 30 Minuten exportiert das Dashboard ein paar Basen aus der Console, zuerst Basen, von denen es noch nie gelernt hat, dann die, von denen es am längsten nicht mehr gelernt hat, und lernt neue Bauteil- und Objekttypen sowie die aktuelle Spielversion. Wandelst du eine Basis mit Teilen um, die es noch nicht kennt, lernt es sie sofort von deiner eigenen Basis und versucht es erneut, und wenn das Spiel aktualisiert wurde und der Server einen Import für die alte Version ablehnt, lernt es die neue Version von einer bestehenden Basis und sendet den Import noch einmal. **Administration › Basis-Backup-Umwandler** zeigt, von wie vielen Basen es gelernt hat und welche Typen zuletzt dazukamen; das Lernen von einer Basis von Hand geht dort weiterhin.
- **Ein echtes Basis-Backup hochladen und die Lagerkisten behalten**: **Basis-Backups** nimmt jetzt auch eine Basis-Backup-Datei (`…_base-backup_….json`) an, nicht nur einen Basis-Download. Die Basis wird aus den Teilen und Positionen des Backups neu aufgebaut, Lagerkisten, Zisternen und alle anderen Behälter werden wieder platziert, aber leer, es werden also nie Gegenstände kopiert. Weil ein Backup sie speichert, zeigt das Totem in die richtige Richtung und der Landanspruch behält seinen ursprünglichen Mittelpunkt. Nur der Grundriss wird an das Dashboard gesendet, daher lädt selbst ein Backup voller Gegenstände schnell hoch.
- **Größere Basen**: Basis-Downloads und Backups bis 64 MiB werden angenommen (vorher 8 MiB), und eine Basis darf bis zu 50.000 Bauteile und 10.000 platzierte Objekte haben. Ein neu aufgebautes Backup, das größer als die 32-MiB-Importgrenze des Servers ist, kann weiterhin heruntergeladen werden.

### Hinweise zum Upgrade

- `BASE_BACKUP_AUTO_LEARN_MINUTES` (Standard `30`, `0` schaltet den Zeitplan ab) legt fest, wie oft der Umwandler lernt. Zum Lernen braucht der Console-API-Schlüssel `bases:export-backup`, wie schon beim Lernen von Hand.

## [2.0.24] - 2026-12-08

### Neue Funktionen

- **Arrakeen und Harko Village sehen aus wie die anderen Live-Karten**: Die Social-Hub-Karten nutzen jetzt dasselbe Layout wie Hagga-Becken, Tiefe Wüste und Polar Sink. Sie öffnen mit der Titelzeile **Live map**, dem Schalter **Auto-refresh** und **Refresh**, den Buttons **Map view** für jede Karte und einer Zeile **Overview** mit der Zahl sichtbarer Marker, den Orten von Interesse des Hubs, dem Zoom und ob dein Charakter im Hub ist. Neben der Karte findet **Search map** Händler, Trainer, Orte und Verträge nach Namen, und **Layers** listet deinen Charakter und die **Locations**, **Services and trainers** und **Contracts** des Hubs, jeweils mit Anzahl, Symbol und Häkchen (deine Auswahl wird pro Karte gespeichert). Verträge starten ausgeblendet, damit der Hub lesbar bleibt; hake sie unter **Layers** an. Über der Karte gibt es **Zoom in**, **Zoom out** und **Fit map** sowie den Zoom-Regler; Ziehen verschiebt, das Mausrad zoomt. Händler, Gildenbank, CHOAM-Börse, Imperiales Konsulat, Duncans Dojo, Taxi und Hausvertreter nutzen jetzt die eigenen Kartensymbole der RedBlink-Konsole, dein Charakter dasselbe Spielersymbol wie auf den anderen Karten, und Überfahren oder Anklicken eines Markers öffnet dasselbe Popup wie auf den Live-Karten.
- **Leichtere Gegenstandsbilder aus der neuesten RedBlink-Konsole**: Jedes Gegenstandsbild (2.504 Stück) wurde aus RedBlink Console v1.4.76 erneuert, die sie als 256-Farben-Bilder liefert. Sie sehen gleich aus, sind aber zusammen etwa 32 MB statt 112 MB groß, sodass Lager-, Markt- und Charakterseiten ihre Bilder schneller laden und der Dashboard-Download etwa 80 MB kleiner ist.
- **Backends für Moderatoren, Administratoren und Besitzer**: Staff hat jetzt drei Stufen, Besitzer, Administrator und Moderator, und eine höhere Stufe hat alle Werkzeuge der darunterliegenden. Staff sieht unten in der Seitenleiste (und im Handymenü) einen neuen Bereich **Staff** mit **Moderation**, **Administration** und **Owner**, jeweils mit ihren Seiten als Tabs. Der Zugriff wird weiterhin bei jeder Seite und Aktion mit Discord geprüft, und alles, was den Zugriff von jemandem ändert, fragt zuerst nach einer Bestätigung (eine frische Anmeldung oder ein Code aus deiner Authenticator-App). Jede Staff-Aktion wird ins Audit-Log geschrieben.
- **Moderations-Backend**: Moderatoren bekommen ein Dashboard mit den Mitgliedern, die ein Timeout haben oder gebannt sind, der letzten Staff-Aktivität und der Zwei-Schritt-Einrichtung, neben Moderator cases und Marketplace moderation. Die neue Seite **Members** sucht ein Mitglied über die Discord-Nutzer-ID und zeigt seinen Namen im Server, die Staff-Stufe, ob es ein Dashboard-Konto hat, und seinen Zugriff. Moderatoren können private Staff-Notizen zu einem Mitglied führen, es für 1 Stunde bis 7 Tage mit Grund **aus dem Dashboard timeouten**, das wieder aufheben oder es **überall abmelden**. Ein Timeout meldet das Mitglied sofort ab und verhindert die Anmeldung bis zum Ende; Discord und das Spiel bleiben unberührt. Staff kann nur auf Mitglieder unter der eigenen Stufe einwirken.
- **Ein umfangreicheres Administrations-Backend**: Administratoren bekommen alles, was Moderatoren haben, plus **Site controls**: ein Ankündigungsbanner oben auf jeder Seite (Information oder Warnung, sichtbar bis zum Entfernen oder für 1 Stunde bis 1 Woche) und einen **Wartungsmodus**, der Mitgliedern deine Nachricht statt der angemeldeten Seiten zeigt, während Staff weiterarbeitet. Eine durchsuchbare Seite **Audit log** filtert Anmeldungen, Ablehnungen und Staff-Aktionen nach Ereignis, Mitglied und Ergebnis, und Administratoren können ein Mitglied ohne Enddatum vom Dashboard **bannen**. Health, Solaris-Überweisungen, Wochenpreise, der Basis-Backup-Konverter und Redis-Backups sind jetzt Tabs im selben Bereich.
- **Besitzer-Backend**: Besitzer bekommen alles, was Administratoren haben, plus ein Dashboard, wer Staff ist, mit einem Sicherheitswert, eine Seite **Staff**, um einem Mitglied ohne Discord-Rolle Moderator- oder Administratorzugriff im Dashboard zu geben oder zu nehmen, und eine Seite **Security**, um für jede Staff-Aktion eine Authenticator-App vorzuschreiben, die Staff-Werkzeuge in einen **Notfall-Lockdown** zu setzen (bis zum Entsperren haben nur Besitzer Zugriff), alle im Dashboard vergebenen Staff abzumelden und das Audit-Log herunterzuladen.
- **Staff-Dashboards**: Die Seiten Moderation, Administration und Owner öffnen mit einem vollständigen Dashboard im Konsolen-Look. Das **Moderator-Dashboard** zeigt offene, nicht zugewiesene und älteste Fälle, neue Fälle dieser Woche, eingeschränkte Mitglieder, ausgeblendete Angebote, die Fallwarteschlange (älteste zuerst), offene Fälle nach Typ, ein 14-Tage-Diagramm neuer Fälle und Staff-Aktivität sowie letzte Staff-Aktionen. Das **Admin-Dashboard** ergänzt aktuell online Spieler mit den Spitzen von heute und dieser Woche und einem 24-Stunden-Diagramm, jede Dienststatusprüfung mit 30-Tage-Verfügbarkeit, letzte Statusänderungen, ob der Bot sich meldet, Anmeldungen und Ablehnungen pro Stunde, die Mischung der Audit-Ereignisse, Dashboard-Speicher, Event-Loop-Verzögerung, Upstream-Fehler und Hintergrund-Worker, Solaris im Umlauf mit den reichsten Charakteren und wie viele Überweisungen und Wochenpreise auf einen Administrator warten. Das **Owner-Dashboard** ergänzt einen Sicherheitswert von 100 mit einer Checkliste, was zu beheben ist, die Staff-Liste (und ob jede Person noch im Discord-Server ist), Staff-Rollen pro Stufe, Staff-Aktivität pro Tag und pro Person, abgelehnte Staff-Aktionen und welche optionalen Funktionen eingeschaltet sind (nie ihre Werte). Jedes Dashboard endet mit einem Starter für jedes Werkzeug deiner Stufe, und sein Seitenleisten-Tab heißt jetzt **Dashboard**. Eine langsame oder nicht verfügbare Quelle zeigt einen Hinweis, statt die Seite aufzuhalten.
- **Bot-Zahlen auf den Staff-Dashboards**: Mit Bot 2.0.24 zeigt das **Moderator-Dashboard** offene und nicht übernommene Discord-Tickets, Tickets pro Tag und nach Kategorie, die mittlere Zeit bis zum Schließen, Honeypot-Fänge und wartende Staff-Bewerbungen. Das **Admin-Dashboard** zeigt Discord-Mitglieder und wie viele online sind, archivierte Nachrichten pro Tag, offene Tickets, Vorschläge, laufende Giveaways, Mitglieder mit Levels, ausstehende Erinnerungen und private Sprachräume. Der Bot sendet nur Zahlen, alle 5 Minuten, an die neue Bot-API-Route `POST /api/v1/bot/stats` (dasselbe `BOT_API_TOKEN` wie seine Statusmeldung). Ein Panel sagt, wenn der Bot sie noch nicht gesendet oder damit aufgehört hat.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Basispflege prüft sich selbst**: Du musst **Base upkeep** nicht mehr öffnen, um es aktuell zu halten. Das Dashboard prüft etwa alle 30 Minuten selbstständig Wasser und Generatorlaufzeit der Basen jedes angemeldeten Mitglieds, sodass der Pflege-Posteingang bereit ist, sobald du ihn öffnest (drücke **Refresh readings** für einen sofortigen Wert), und das Wasserverlaufsdiagramm füllt sich auch zwischen den Besuchen. Fällt Wasser oder Generatorlaufzeit einer Basis auf deine Warnschwelle (10 % Wasser und 24 Stunden Generatorzeit, oder deine eigenen Werte aus **Base plans**), schickt dir der Discord-Bot eine DM, welche Basis Wasser oder Treibstoff braucht und wann der Generator voraussichtlich leer ist, plus eine weitere, wenn es kritisch wird. Nichts wiederholt sich, bis die Basis aufgefüllt wurde. Entferne im Pflege-Posteingang das Häkchen bei **Send me a Discord DM when water or generator runtime gets low**, um die DMs abzuschalten.
- **Marktpreis-Alarme per Discord-DM**: Preisalarme auf der Watchlist des **Market planner** warten nicht mehr darauf, dass du Angebote prüfst. Das Dashboard prüft etwa alle 10 Minuten den niedrigsten Angebotspreis jedes beobachteten Gegenstands, und wenn er auf deinen unteren Alarm fällt oder deinen oberen erreicht, schickt dir der Discord-Bot eine DM mit Gegenstand, Preis und deinem Alarm. Jede Überschreitung sendet eine DM (der Preis muss erst wieder in deinen Bereich zurück) und die Abklingzeit der Beobachtung gilt weiter. Entferne auf der Watchlist das Häkchen bei **Send me a Discord DM when a watched price crosses my alert**, um sie abzuschalten.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Deine Basen in Discord mit `/base`**: Der neue Bot-Befehl `/base` zeigt für jede deiner Basen das Wasser, wann es voraussichtlich ausgeht und wann der Generatortreibstoff ausgeht, aus denselben Werten wie **Base upkeep**.
- **Eine aufgeräumtere obere Leiste**: Auf dem Desktop ist die Leiste über jeder Seite jetzt ein eigenes Konsolen-Panel mit demselben Rand, denselben Ecken und derselben Füllung wie das Seitenpanel darunter und einem kurzen bernsteinfarbenen Akzent oben. Sie zeigt das Seitenleistensymbol der Seite in einer Kachel, nennt Seitenleistenbereich und aktuelle Seite (zum Beispiel **World / Base Marketplace**) mit der eigenen Kurzbeschreibung der Seite statt überall derselben Zeile, und das Seitenpanel darunter wiederholt den Bereichsnamen nicht mehr. Die Festtagslichter hängen an der Unterkante der Leiste. Die Buttons für Ton, Farben, ⌘K, Benachrichtigungen und Konto sind jetzt eine Reihe gleicher Buttons mit dem Rand und dem violetten Hover-Leuchten der Seitenleiste. Im Portal sind die Quick-actions-Links schlichte Konsolen-Buttons statt unterstrichener Links, die kleinen Beschriftungen nutzen denselben Überschriftenstil wie der Rest der Seite, und **Save current settings as activity** hat über der Layoutleiste mehr Luft. Hintergrund und Rand der Seitenleiste reichen auf langen Seiten jetzt über die ganze Seite.
- **Neujahrs-Look**: Wenn die Weihnachtslichter abgehängt sind, zeigt das Dashboard vom 31. Dezember bis 2. Januar (Eastern Time) von selbst einen Neujahrs-Look: eine goldene Girlande mit Gold- und Champagnerkugeln entlang der oberen Leiste, silberne, goldene und violette Konfetti-Funken darunter, ein warmes goldenes Leuchten in der Leiste und ein goldenes Versionsschild in der Seitenleiste. Wie die Lichter ist es reines CSS und funkelt nur, wenn dein Gerät Bewegung erlaubt.
- **Servereinstellungen für den Discord-Bot**: Das Serverinfo-Panel des Discord-Bots kann jetzt den echten Servereinstellungen folgen. Ein neuer Bot-Feed, `GET /api/v1/bot/server-config` (Bot-Token, 30 pro Minute), gibt dem Bot dieselbe Auslesung wie die Seite **Server config**: die Einstellungen des Servers und die `Game.ini`-/`Engine.ini`-Zeilen, die Spieler brauchen, ohne Passwörter, Tokens, Adressen und Ports. Im Dashboard selbst ändert sich nichts.
- **Community-Events in Discord und deinem Kalender**: Der Discord-Post eines veröffentlichten Events hat jetzt die Buttons **Join**, **Leave** und **My status**, sodass sich Mitglieder direkt in Discord anmelden können. Ein Join-Klick belegt denselben Platz wie **Register for event** im Dashboard (dieselben 100 Plätze und dieselbe Warteliste), und der Post zeigt, wie viele dabei sind und warten, aktualisiert innerhalb einer Minute. Die Buttons verschwinden, sobald das Event beginnt. Der Post und jedes Event unter **Community events** haben außerdem Links **Google Calendar** und **Apple / Outlook (.ics)**, und **Community events** und **Community calendar** haben eine Zeile **Subscribe**: Füge den Kalender-Feed einmal in Google Calendar, Apple Kalender oder Outlook hinzu, und jedes veröffentlichte Event erscheint dort und bleibt aktuell. Der Feed listet nur veröffentlichte Events mit Datum, nie, wer sich angemeldet hat. Angemeldete Mitglieder bekommen weiterhin die Erinnerungs-DMs des Bots vor dem Start (`EVENT_REMINDER_MINUTES`), und der Bot kann sie jetzt auch in einem Kanal anpingen.
- **Ein Mitglied nach Name oder Charakter finden, mit einem Verlauf**: Die Seite **Members** unter Moderation sucht jetzt nach Discord-Name, Charaktername im Spiel oder Discord-Nutzer-ID und listet jeden Treffer mit Charakter und wann das Dashboard ihn zuletzt gesehen hat. Ein geöffnetes Mitglied zeigt einen Verlauf, neueste zuerst, der Discord-Moderation (Banns, Entbannungen, Kicks, Timeouts und AutoMod-Sperren, gesendet von Bot 2.0.24, egal wer sie ausgeführt hat), Staff-Aktionen im Dashboard, Staff-Notizen und die Kontoerstellung zusammenführt, mit einem Filter pro Quelle. Moderatoren sehen dieselben Einträge, die sie schon im Audit-Log lesen können. Discord-Moderation erreicht das Dashboard über die neue Bot-API-Route `POST /api/v1/bot/moderation-events` (dasselbe `BOT_API_TOKEN` wie die anderen Bot-Routen) und wird ein Jahr lang aufbewahrt, bis zu 100 Einträge pro Mitglied.
- **Öffentliche Spielerkarten**: Unter **Privacy** kannst du jetzt eine öffentliche Karte für deinen verknüpften Charakter einschalten, mit deinen Rängen bei Solaris, PvP, Spielzeit, Processed Ice und Basenbau sowie deinen Siegen und Podestplätzen in der Hall of fame. Du wählst, welche Teile sie zeigt (Processed Ice und Basenbau starten ausgeblendet), und bekommst einen schwer zu erratenden Link, den du kopieren, gegen einen neuen tauschen (der alte funktioniert dann nicht mehr) oder jederzeit abschalten kannst. In Discord oder anderswo eingefügt, zeigt der Link ein Vorschaubild der Karte. Die Karte zeigt nie deinen Discord-Namen, deine Basen oder wo du bist, ist vor Suchmaschinen verborgen und zeigt nur Werte, die die Bestenlisten schon gelesen haben, sodass ihr Öffnen den Spielserver nie bremst.
- **Bot-DMs in deiner Sprache**: Erinnerungs-, Unterhalts- und Marktalarm-DMs des Bots nutzen jetzt die Sprache, die du im Dashboard gewählt hast, sodass sie in deiner Sprache ankommen, obwohl Discord dem Bot in einer DM deine Sprache nicht mitteilt.
- **Letzte Daten statt leerer Kästen**: Wenn der Spielserver langsam ist oder nicht antwortet, zeigen Portal, Charakter, Lager, Base Info, Fortschritt, Gilde, Markt und Flotte jetzt weiter die letzten Daten, die das Dashboard gesehen hat, mit **Showing the last data we saw · as of** und der Uhrzeit, statt eines leeren „nicht verfügbar“-Kastens. Jede Seite, die trotzdem nicht laden kann, zeigt, was schiefging, mit einem Button **Retry**, der nur diese Seite neu lädt.
- **Einfacher auf Handys**: Tab-Reihen (Base Info, Bestenlisten, Map view und die übrigen) liegen jetzt in einer Zeile, die du seitlich wischst, mit dem offenen Tab im Blick und einer sanften Ausblendung, wo weitere Tabs verborgen sind. Das Handymenü listet jetzt zuerst die Seiten, mit **Search** und **Themes** darunter.
- **Markt als Tabelle mit Preistrends**: Der Markt ist jetzt eine richtige Tabelle mit Bild, Name und Stufe jedes Gegenstands, dem niedrigsten Angebotspreis, einer 7-Tage-Preistrendlinie mit der Veränderung in Prozent, Einheiten und Aufträgen sowie einem Button **Plan**. Das Dashboard zeichnet alle 10 Minuten Preise auf, daher füllen sich Trends in den ersten Tagen; bis dahin sagt eine Zeile **Not enough readings yet**.
- **Das Portal beginnt mit dem Wichtigsten**: Das Portal startet jetzt mit einer Zeile **At a glance**: dein Charakter und Level, deine Solari, die Basis, deren Wasser oder Generator zuerst ausgeht, ein Countdown zum nächsten Coriolis-Sturm und wie viele Spieler gerade online sind. Angeheftete Ziele, deine Widgets und Quick actions folgen darunter.
- **Titel in der oberen Leiste überall**: Der **Actionable inbox**, die **Landsraad history**, die Casinospiele und jede Seite von Moderation, Administration und Owner zeigen jetzt Bereich, Seitenname und Kurzbeschreibung in der oberen Leiste (zum Beispiel **Moderation / Cases**) wie der Rest des Dashboards.
- **Kürzere Werkzeugseiten mit Pop-up-Formularen**: Bei **Expeditions** (Lesezeichen, Routen, Journal und Rettungskarten) und im **Market planner** (Gegenstand beobachten, Korb, Projekte und gespeicherte Filter) öffnen sich die Formulare zum Hinzufügen jetzt in einem Pop-up über einen Button und schließen beim Speichern, sodass die Listen zuerst kommen. **Storage**, **Privacy** und **Personal data** haben kürzere Einleitungen, und die Erklärung bei Personal data lässt sich einklappen. Ein **Plan**-Link aus dem Markt öffnet weiterhin direkt das Beobachtungsformular.
- **Klarer Hinweis zum Terrain der Tiefen Wüste**: Während das schattierte Terrain der Tiefen Wüste lädt, sagt die Karte jetzt **Loading Deep Desert terrain…**, und wenn dein Browser es nicht zeichnen kann (kein WebGL2), sagt sie **Showing the flat map: terrain unavailable**, statt stillschweigend das flache Sandbild zu zeigen.

### Hinweise zum Upgrade

- Für das Besitzer-Backend setze `OWNER_DISCORD_USER_IDS` auf deine Discord-Nutzer-ID (mehrere Besitzer mit Komma trennen) und/oder `OWNER_DISCORD_ROLE_IDS` auf eine Besitzerrolle. `MODERATOR_DISCORD_ROLE_IDS` und `ADMINISTRATOR_DISCORD_ROLE_IDS` funktionieren wie bisher; Administratoren haben jetzt auch die Moderatorwerkzeuge. Importiere das 2.0.24-Egg in Pterodactyl neu, um die zwei neuen Besitzervariablen zu sehen. Alles bleibt aus, bis du mindestens eine davon setzt.
- `HOLIDAY_THEME` wählt jetzt zwischen zwei Looks: `auto` (Standard) zeigt vom 1. bis 30. Dezember die Weihnachtslichter und vom 31. Dezember bis 2. Januar den Neujahrs-Look, Eastern Time. `christmas` oder `new-year` erzwingen einen Look das ganze Jahr, `on` zeigt den gerade fälligen (außerhalb der Saison Weihnachten), und `off` schaltet beide ab. Importiere das 2.0.24-Egg in Pterodactyl neu, um die neuen Werte aus der Liste zu wählen.
- Event-Anmeldungen in Discord brauchen Bot 2.0.24, `DISCORD_BOT_TOKEN` und `COMMUNITY_EVENTS_CHANNEL_ID` im Dashboard (der Post wird mit dem Token des Bots gesendet, damit der Bot seine Buttons beantwortet) und `BOT_API_TOKEN` im Dashboard mit dem passenden `DASHBOARD_API_TOKEN` im Bot. Um angemeldete Mitglieder vor einem Event auch in einem Kanal anzupingen, setze `EVENT_REMINDER_CHANNEL_ID` auf diesen Kanal (importiere das 2.0.24-Egg in Pterodactyl neu, um ihn zu sehen). Der Kalender-Feed liegt unter `https://<your dashboard>/api/v2/events/calendar.ics` und braucht keine Anmeldung.
- Für Discord-Moderation in Mitgliederverläufen betreibe Bot 2.0.24 und gib dem Bot die Berechtigung **View Audit Log**. Ohne sie zeigen Mitgliederverläufe nur Dashboard-Aktionen und Notizen.

## [2.0.23] - 2026-12-08

### Neue Funktionen

- **Ein neuer Look passend zur RedBlink-Konsole**: Jede Seite nutzt jetzt denselben ruhigen, flachen Stil wie die Serverkonsole von RedBlink. Karten und Panels sind flach mit dünnen Rändern und kleinen Ecken, Seitentitel und Abschnittsüberschriften sind klarer, Buttons sind vollflächig Spice-Orange mit heller Schrift, und der Hintergrund hat ein sanftes, warmes Leuchten in der oberen Ecke. Deine gewählten Farben, eigene Farbthemen und die Weihnachtslichter gelten weiterhin.
- **Navigation in einer Seitenleiste**: Auf Desktop-Bildschirmen (ab 1280 Pixel Breite) ist das Dashboard wie die Konsole aufgebaut. Eine Seitenleiste über die volle Höhe links zeigt oben den Namen Arrakis Control und die Version, dann jede Seite als umrandeten Button unter einer Überschrift in Großbuchstaben für ihre Kategorie (Assets, World, Community, Leaderboards, Casino und Personal), wobei die aktuelle Seite hervorgehoben ist. Die Leiste über der Seite nennt die aktuelle Seite und behält Benachrichtigungen und dein Kontomenü, und jede Seite sitzt in einem großen Panel. Handys und kleinere Bildschirme behalten die Menüschublade.
- **Live-Karte wie die der Konsole**: Die Karten von Hagga-Becken, Tiefer Wüste und Polar Sink öffnen jetzt mit der Titelzeile **Live map** der Konsole und einem Schalter **Auto-refresh** (standardmäßig an; schalte ihn aus, damit die Karte stillsteht, bis du **Refresh** drückst). Ein Kasten **Map view** hat Buttons zum Wechseln zwischen den drei Karten, eine Auswahl **Partition**, wenn Echtzeitdaten mehr als eine Instanz haben, und eine Zeile **Overview**, die zeigt, wie viele Marker sichtbar sind, wie viele innerhalb der Karte liegen, den Zoom, ob Echtzeit an ist, das Layout der Tiefen Wüste und den Coriolis-Countdown. Neben der Karte findet ein Feld **Search map** Spieler, Basen und Fahrzeuge nach Name oder Besitzer, und die Liste **Layers** gruppiert Ebenen in **Spice & Resources** und **World**, jeweils mit Anzahl, Kartensymbol, Häkchenfeld und einem **+**, um die Untertypen zu zeigen. Ein Häkchen am Gruppenfeld blendet die ganze Gruppe auf einmal ein oder aus. Über der Karte gibt es die Buttons **Zoom in**, **Zoom out** und **Fit map**, einen Zoom-Schieberegler und den Hinweis, dass du zum Verschieben ziehst und mit dem Mausrad zoomst. Deine Ebenenauswahl wird pro Karte gespeichert.
- **Kartenmarker und Popups wie in der Konsole**: Jeder Marker auf den Live-Karten nutzt jetzt die eigenen Symbole und Blips der Konsole: dieselben Spice-Feld-Abzeichen, Ressourcen- und Ortssymbole, Symbole für Händler und Hausvertreter, Spielerpunkte und LIVE-Markierungen für Echtzeitmarker. Fahre über einen Marker, um sein Popup in der Vorschau zu sehen, oder klicke ihn an, damit das Popup offen bleibt. Das Popup zeigt Name und Art, eine Liste **Found here** mit dem Bild jedes Gegenstands für Orte wie Höhlen, Schiffswracks und Handelsposten, den Besitzer von Basen und Fahrzeugen, Karte und Instanz, Sektor und Position, mit einem Link zu Holdings oder Vehicles für deine eigenen Basen und Fahrzeuge. Klicke auf die Karte oder das **×**, um es zu schließen.
- **Regionen und Gefahrenzonen im Hagga-Becken**: Die Ebene **Regions** zeichnet jetzt die benannten Regionen des Hagga-Beckens (wie schon bei Polar Sink) mit den gestrichelten Rändern und Beschriftungen der Konsole, und die Gefahrenzonen des Spiels (niedrige und hohe Strahlung, Trommelsand und Treibsand) werden als schattierte Flächen gezeichnet, die du unter **Layers** ein- und ausschalten kannst, statt einzelner Gefahren-Pins.
- **Neues Kartenbild des Hagga-Beckens**: Das Hagga-Becken nutzt das neuere, schärfere Kartenbild der RedBlink-Konsole, mit vollen Details beim Hineinzoomen.
- **Ein Eintrag Live map und keine Startseite**: Die Seitenleiste hat einen Eintrag **Live map** statt fünf Kartenlinks; nutze die Buttons **Map view** auf der Karte, um zwischen Hagga-Becken, Tiefer Wüste, Polar Sink, Arrakeen und Harko Village zu wechseln. **Base Marketplace** und **Share a base** sind jetzt ebenfalls ein Eintrag, mit den Tabs **Browse bases** und **Share a base** oben auf der Seite. Die Startseite ist weg: Beim Öffnen des Dashboards wirst du um die Anmeldung gebeten, falls du noch nicht angemeldet bist, und landest dann direkt im Portal. Der Name Arrakis Control in Seitenleiste und oberer Leiste führt ebenfalls zum Portal.
- **Unsere eigene Statusseite**: Der Hosting-Bericht von HetrixTools ist weg. **Service status** zeigt jetzt eine Live-Übersicht, die das Dashboard selbst einmal pro Minute prüft: den Spielserver, jeden Kartenserver, die Spieldatenbank, RabbitMQ, den Chat-Router des Spiels, den Director, das Server-Gateway, die Funcom-Serverliste, die Konsolen-API und den Live-Karten-Feed, dazu das Dashboard, Redis, den Discord-Bot, die Datenbank des Bots, die Discord-Chatbrücke und den Musikplayer. Jede Zeile sagt, ob der Dienst läuft, beeinträchtigt, ausgefallen oder nicht eingerichtet ist, mit kurzem Grund, und hat einen Balken für jeden der letzten 90 Tage (30 auf dem Handy) und ihre Verfügbarkeit. Ein Banner oben fasst alles zusammen, und eine Liste **Recent status changes** zeigt, wann etwas ausfiel oder zurückkam. Die Seite aktualisiert sich jede Minute, solange sie offen ist.
- **Dune-Docker-Updates installieren sich selbst**: Richte den Webhook **Generic JSON** der RedBlink-Konsole (Updates: Game update available und Console update available) auf das Dashboard, und wenn die Konsole einen neuen Spiel-Build oder ein neues Dune-Docker-Release findet, lässt das Dashboard die Konsole es sofort installieren, statt zu warten, bis jemand auf Update drückt. Jede Nachricht muss die Signatur der Konsole tragen, alte oder wiederholte Nachrichten werden ignoriert, und jede Version wird einmal installiert. Ein Spielupdate folgt der Neustart-Warteschlange der Konsole, sodass Spieler online deren Countdown bekommen, wenn die Warteschlange an ist.
- **Seite Server config**: Ein neuer Bereich **Server** in der Seitenleiste hat eine Seite **Server config**, die zeigt, wie der Server eingerichtet ist, alle paar Minuten live vom Server gelesen: Servereinstellungen wie Sandwürmer, Stürme, Fahrzeuge pro Spieler und Abbau-Multiplikatoren sowie Spieleinstellungen wie Haltbarkeit, Bauen und Lagerung, jeweils mit Standardwert und einer Markierung **Changed**, wenn der Server abweicht. Du kannst die Einstellungen durchsuchen oder nur die geänderten zeigen. Darunter zeigt **Your game files** genau die Zeilen, die deine eigene Game.ini und Engine.ini brauchen, mit einem Button **Copy**. Passwörter, Ports und andere private Werte werden nie gezeigt. Changelog, Roadmap und Service status sind in denselben Bereich umgezogen.
- **Eine kürzere Seitenleiste mit Tabs**: Zusammengehörige Seiten sind jetzt ein Eintrag in der Seitenleiste, mit den Seiten als Tabs oben: **Base Info** (Holdings, Base upkeep, Base Storage), **Fleet** (Vehicles, Expeditions), **Rankings** (jede Bestenliste), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile** und **Privacy**.
- **PvP-Zonen der Tiefen Wüste**: Eine neue Ebene **PvP zones** in der Tiefen Wüste färbt die PvP-Reihen (C bis I) hellrot und die PvE-Reihen (A und B) hellgrün, jeweils mit Beschriftung, und du kannst sie unter **Layers** ausschalten.
- **Anmeldeseite im neuen Look**: Die Anmeldeseite passt jetzt zum Rest des Dashboards, mit einem zentrierten Panel über einem abgedunkelten Hagga-Becken-Hintergrund, den Tabs Sign in und Sign up und denselben Feldern und Buttons wie auf jeder anderen Seite.
- **Basis-Backups aus einem Basis-Download**: Ein neuer Tab **Base backups** unter **Base Info** macht aus einem Basis-Download (der Datei `…_base_<number>.json` aus Download base der Konsole) ein echtes Basis-Backup. Lade die Datei hoch, sieh, wie viele Bauteile und platzierbare Objekte sie hat, und drücke dann **Send to my base backups**, um es deinem verknüpften Charakter hinzuzufügen, oder lade die Backup-Datei herunter. Öffne im Spiel das Basis-Backup-Werkzeug und platziere die Basis wie eine Basis, die du aufgehoben hast, statt das Solido-Werkzeug zu nutzen. Lagerinhalte, Behälternamen, Schäden, Wasser und Treibstoff sind nicht Teil eines Basis-Downloads, daher kommt die Basis leer zurück. Bis zu 3 Importe pro Tag. Administratoren können dem Konverter unter **Administration → Base backup converter** neue Bauteiltypen aus jeder Live-Basis beibringen und sollten das nach jedem Spielupdate einmal tun.
- **Phasen des Coriolis-Sturms**: Das Panel Field conditions im Portal zählt jetzt bis zur Löschung der Tiefen Wüste herunter und zeigt die Phasen des Sturms (eine 6-stündige Communinet-Warnung, etwa 9 Stunden Aufbau, etwa eine Stunde auf dem Höhepunkt, dann Löschung und Zurücksetzen), jede Zeit in deiner eigenen Zeitzone und die aktuelle Phase markiert, dazu, was der Sturm löscht und was sicher bleibt. Die Coriolis-Kachel der Live-Karte nennt die aktuelle Phase, und die Abflugprüfung für Expeditionen zählt jetzt den Aufbau des Sturms mit und bittet dich, mindestens 1–2 Stunden vor der Löschung aufzubrechen. Die Zeiten kommen von der Konsole des Servers; meldet sie keinen Zyklus, springt der wöchentliche Reset ein (Dienstag 10:00 UTC, offizielles Nordamerika), und das Panel sagt das.

### Fehlerbehebungen

- **Portalseiten öffnen wieder schnell**: Ein Klick auf eine Portalseite (Holdings, Upkeep, Storage, Character, Progression und andere) konnte 30 Sekunden bis eine Minute dauern, während das Dashboard deinen ganzen Charakter neu von der Konsole las. Seiten zeigen jetzt sofort beim Klick einen Ladeumriss, dein Charakter wird vorgehalten und im Hintergrund aufgefrischt (nur dein erster Besuch wartet), deine Gilde wird aus einer gemeinsamen Gildenliste gefunden, statt für jedes Mitglied jede Gilde zu prüfen, und eine langsame Antwort der Konsole kann eine Seite nicht mehr länger als etwa 10 Sekunden aufhalten.
- **Die 3D-Kartenansicht ist weg**: Die 3D-Geländeansicht sah seltsam aus, und die RedBlink-Konsole hat keine, daher öffnet jede Karte jetzt in der klareren 2D-Ansicht, die auch schneller lädt.
- **3D-Basisvorschau entfernt**: Die 3D-Vorschau deiner Basen ist weg, zusammen mit ihrer Seite, ihrem Button auf der Seite Bases und jeder 3D-Modelldatei, die sie nutzte, ebenso die alten 3D-Geländedateien des Hagga-Beckens. Der Dashboard-Download ist etwa 200 MB kleiner. Bauplan-Downloads von der Seite Bases funktionieren weiterhin.

### Hinweise zum Upgrade

- Auf deinem Server ist nichts zu ändern. Ebenenauswahlen, die du auf einer Karte gespeichert hast, bleiben erhalten.
- Damit der Bot unter Service status erscheint, braucht er `DASHBOARD_URL` und `DASHBOARD_API_TOKEN` (das `BOT_API_TOKEN` des Dashboards), die er schon für Erinnerungen und Bestenlisten nutzt. Der Verlauf füllt sich ab der ersten Minute nach dem Update.
- Damit sich Dune Docker selbst aktualisiert: Setze `DUNE_WEBHOOK_SECRET` (16+ Zeichen) und `DUNE_ADMIN_PASSWORD` (das Admin-Passwort der Konsole; API-Schlüssel der Konsole können keine Updates starten) im Dashboard, und füge dann in der Konsole einen Webhook **Generic JSON** mit der URL `https://<your dashboard>/api/v2/updates/dune-docker`, demselben Signaturgeheimnis und beiden **Updates**-Ereignissen hinzu. `DUNE_AUTO_UPDATE` wählt, was installiert wird: `game,console` (Standard), `game`, `console` oder `off`. `DUNE_API_URL` muss HTTPS (oder eine private Adresse) sein, damit das Passwort gesendet wird.
- Basis-Backups: Der Konsolen-API-Schlüssel des Dashboards braucht die Berechtigung **bases: import-backup**, um umgewandelte Basen an Spieler zu senden, und **bases: export-backup** für **Learn from live base** auf der Administratorseite.
- Wenn Seiten immer noch langsam sind, prüfe den Konsolen-API-Schlüssel des Dashboards (`DUNE_API_KEY`): Die Konsole erlaubt jedem Schlüssel 60 Anfragen pro Minute, sofern du beim Erstellen nicht mehr gewählt hast, und das Dashboard braucht weit mehr. Erstelle unter **Settings → API keys** in der Konsole einen neuen Schlüssel mit **Requests per Minute** auf mindestens 3000 und trage ihn in `DUNE_API_KEY` ein.

## [2.0.22] - 2026-12-07

### Neue Funktionen

- **Mehr Spielgrafiken**: 19 neue und 457 aufgefrischte Gegenstandsbilder aus dem neuesten Spielupdate, und Gegenstände, die das Spiel mit einem gemeinsamen Symbol zeichnet (Set-Varianten, Farbmuster, Verträge), zeigen jetzt dieses Symbol statt eines leeren Kastens. Die Bilder stammen aus RedBlinks Konsole.
- **Schlusssteine der Spezialisierungen**: Die Charakterseite zeigt jeden Spezialisierungszweig mit seinem Spielsymbol und seiner Stufe sowie eine aufklappbare Liste seiner Schlusssteine, in der deine eigenen abgehakt sind.
- **Anpassungen, Forschung und Erfrierung auf deiner Charakterseite**: Neue Bereiche listen die freigeschalteten Kosmetika deines Charakters mit Bildern und deinen Forschungsstand, wobei der Tab Wasserdisziplin als die Karten des Spiels gezeichnet wird. Unter Überleben stehen jetzt auch deine Erfrierungsstapel.
- **Eingelagerte Fahrzeuge**: Deine eigenen Fahrzeuge in der Fahrzeugsicherung oder zur Bergung eingelagert fehlten, weil das Spiel ihre Besatzungsliste leert. Sie erscheinen jetzt auf der Flottenseite mit einem Abzeichen, das sagt, welches von beiden, und auf der Charakterseite mit dem Zeitpunkt der Einlagerung. Fahrzeuge, für die wir kein Bild haben, etwa der Battle Tank, bekommen das Symbol des Spiels.
- **Generator-Treibstoffkapazität**: Die Besitzkarten zeigen den Generator-Treibstoff einer Basis im Verhältnis zu dem, was ihre Generatoren fassen können, etwa „250 / 998 cells“. Ein „+“ bedeutet einen Generatortyp ohne bekannte Kapazität, etwa den Isotopengenerator, die echte Kapazität ist also höher.
- **Landsraad-Verlauf**: Eine neue Seite **Landsraad history**, verlinkt unter dem Landsraad-Bereich des Portals, listet die letzten 12 Amtszeiten mit Sieger, Inhaber des Sitzes, dem geltenden und dem gewählten Dekret und dem Ergebnis jedes Hauses mit seinem Symbol, dazu den Dekretpool mit dem Hinweis, welches Dekret in Kraft, gewählt, in Rotation oder deaktiviert ist. Auch der Landsraad-Bereich des Portals zeigt jetzt Haussymbole und Dekretbilder.
- **Adventstürchen, die sich wirklich öffnen**: Jedes Türchen sieht jetzt aus wie eine kleine Holztür mit einem Kranz um die Zahl und einem Messingknauf, und die heutigen Türchen leuchten, bis du sie öffnest. Tippe auf ein Türchen, und es schwingt in seinen Angeln auf, mit einem goldenen Funkenregen, der das Geschenk zeigt. So bleibt bis zum Öffnen eine Überraschung, was dahinter steckt. Noch geschlossene Türchen sind vereist und zeigen, wann sie öffnen, der Countdown steht auf Klappziffern, und ein Zuckerstangen-Balken zeigt, wie viele Geschenke du abgeholt hast. Wer reduzierte Bewegung bevorzugt, bekommt ein sanftes Ausblenden statt des Aufschwingens.

### Fehlerbehebungen

- **Angekommene Adventsgeschenke zeigen nicht mehr „Wird geprüft“**: Geschenke, die in deinem Inventar gelandet waren, konnten trotzdem „Wird geprüft“ zeigen, weil die Antwort des Spielservers die Zustellung nicht in genau der Form belegte, die das Dashboard erwartete. Das Dashboard akzeptiert jetzt auch die eigene Prüfung des Spielservers, wenn er den Gegenstand übergibt, während du im Spiel bist, und wenn eine Antwort die Zustellung immer noch nicht belegt, zählt es den Gegenstand in deinem Inventar nach und markiert das Geschenk als zugestellt, wenn es da ist. Ein Geschenk, das sich weiterhin nicht bestätigen lässt, zeigt **Noch nicht bestätigt** mit einem Knopf **Ist angekommen**, damit du ein angekommenes Geschenk selbst markieren kannst (in keinem Fall wird etwas doppelt gesendet). Geschenke warten außerdem, bis das Spiel dich als vollständig offline meldet, statt nur darauf, dass du beim Ausloggen oder Kartenwechsel aus der Online-Liste verschwindest.

### Hinweise zum Upgrade

- Die neuen Werte brauchen eine RedBlink-Konsole ab Dezember 2026 (v1.4.75 oder neuer). Mit einer älteren Konsole melden diese Bereiche, dass die Werte nicht verfügbar sind, und alles andere funktioniert wie bisher. Der Landsraad-Verlauf nutzt den vorhandenen Bereich `landsraad:read` des Konsolen-API-Schlüssels.

## [2.0.21] - 2026-12-07

### Neue Funktionen

- **Ein frischerer, modernerer Look auf jeder Seite**: Das ganze Dashboard hat einen Design-Durchgang bekommen, damit sich jede Seite wie eine App anfühlt. Karten und Panels haben weichere runde Ecken, hellere Ränder und gestaffelte Tiefe, Seitentitel sind größer mit einer verblassenden Bernsteinlinie darunter, und Buttons, Textfelder, Dropdowns und Tabs teilen eine runde Form mit sanftem Leuchten, wenn du hineinklickst. Ranglisten und andere Tabellen haben ruhigere Spaltenüberschriften, gleichmäßige Zahlenspalten und eine Hervorhebung der Zeile unter dem Mauszeiger, Fortschrittsbalken sind abgerundet, Status-Badges getönt, und Hinweise haben einen schmalen farbigen Balken statt eines schweren Rands. Die Menübuttons und Dropdowns der oberen Leiste sind passend abgerundet. Auf Handys nutzen Seiten etwas mehr Bildschirmbreite, und Karten behalten denselben runden Stil. Die warmen Sand- und Dunkeltöne von Arrakis und die Weihnachtsbeleuchtung bleiben, wie sie waren.

### Fehlerbehebungen

- **Das Portal zeigt die heutige Welt, nicht die vom letzten Besuch**: Nach einer ruhigen Phase zeigte der erste Aufruf des Portals die Lesung vom letzten Mal, als jemand es geöffnet hatte, manchmal Stunden alt, sodass die Aktivitäts-Heatmap „(veraltet)“ anzeigte, die Countdowns falsch waren und der Balken **Spielerzugehörigkeit** sagte, er sei nicht verfügbar, bis man die Karte wechselte. Eine Lesung, die älter als zwei Minuten ist, wird jetzt nie angezeigt: Die Seite wartet ein paar Sekunden auf eine frische. Die Zugehörigkeit wird beim Ausliefern der Seite gelesen, sodass der Balken erscheint, sobald die erste Zählung da ist, und die Coriolis- und Landsraad-Countdowns laufen weiter, solange die Seite offen ist. Schlägt die erste Zählung fehl, wird sie nach fünf Minuten erneut versucht statt bei jedem Besuch, und das Dashboard-Log nennt den Grund.
- **Aufgeräumtes Landsraad-Panel**: Das Landsraad-Panel im Portal ist neu gemacht, passt zum Rest des Portals und liest sich auf Handys besser. Es zeigt den Countdown der Amtszeit neben dem Titel, die Häuser, die jede Seite gewonnen hat, mit einem schmalen Balken für gewonnene und offene Häuser, welches Haus den Sitz hält, das geltende und das nächste Dekret, wann die Amtszeit in deiner Ortszeit endet, und eine ausklappbare Liste aller Häuser auf dem Brett mit Gewinner oder wie knapp es ist. Die Farben für Atreides, neutral und Harkonnen sind gedämpft, damit sie zu den Sand- und Spice-Farben des Portals passen, Anzahl, Name und Anteil jeder Seite stehen in eigenen Zeilen, damit nichts unschön umbricht, und der Balken sagt, wie viele Charaktere wann gezählt wurden. Kleine Korrekturen sonst im Portal: „1 Basis“ und „1 Fahrzeug“ statt „1 Basen“, und die Exchange-Karte zeigt keinen Strich mehr, wenn die Artikelanzahl nicht gemeldet wird.
- **Wochenpreise hängen nicht mehr bei „Wartet auf einen Administrator“**: Wenn der Spielserver eine Zahlung eines wöchentlichen Solaris- oder Dungeon-Runs-Preises nicht bestätigte, wurde der Preis als wartend auf einen Administrator angezeigt, aber es gab keine Seite, auf der ein Administrator etwas tun konnte, also blieb er hängen. Administratoren haben jetzt **Wochenpreis-Zahlungen** unter Administration (`/admin/prizes`), mit jedem unbestätigten Preis samt Gewinner, Woche, Solaris-Kontostand kurz vor der Zahlung und Kontostand jetzt, und dem Hinweis, ob der Kontostand um den Preis gewachsen ist. Markiere den Preis nach einem Blick in die Konsole als **bezahlt** (nichts wird erneut gesendet, und der Preis zählt weiterhin nicht zum wöchentlichen Solaris-Zuwachs des Gewinners) oder **nicht bezahlt** (er wird automatisch erneut ausgezahlt, sobald der Gewinner das nächste Mal offline ist). Jede Entscheidung braucht die übliche Administrator-Bestätigung und einen Grund und landet im Audit-Log. Zahlungen ab diesem Release merken sich den Kontostand vor dem Senden; ältere zeigen „Nicht erfasst“.
- **Bezahlte Preise werden als bezahlt erkannt**: Wenn die Antwort des Spielservers auf eine Solaris-Zahlung nicht lesbar ist oder den neuen Kontostand nicht zeigt (oder nie ankommt), liest das Dashboard jetzt den Kontostand des Gewinners erneut, bevor es aufgibt. Ist er genau der nach der Zahlung erwartete Kontostand, gilt die Zahlung als erledigt, sodass ein Preis, der wirklich angekommen ist, von selbst als bezahlt markiert wird, statt auf einen Administrator zu warten. Das gilt auch für Casino-Ein- und -Auszahlungen. Nichts wird je doppelt gesendet, ein Spieler, den das Spiel als online meldet, bleibt weiterhin einem Administrator überlassen, und das Konsolen-Log nennt jetzt, was nicht übereinstimmte.
- **Preise warten, bis der Gewinner wirklich offline ist**: Der Spielserver kennt drei Zustände, Offline, Logging out und Online, und die Liste der Online-Spieler zeigt nur Online. Ein Gewinner, der sich gerade abmeldete oder zwischen Karten reiste, fehlte darin und wurde in diesem Moment ausgezahlt, und die Antwort des Spielservers sagte dann, er sei nicht offline, sodass der Preis einem Administrator überlassen wurde, obwohl er angekommen war. Vor dem Auszahlen fragt das Dashboard den Spielserver jetzt direkt nach dem Gewinner und zahlt erst, wenn er Offline ist.

## [2.0.20] - 2026-12-06

### Neue Funktionen

- **Das Pterodactyl-Egg aktualisiert sich selbst**: Mit `PTERODACTYL_URL` und einem Application-API-Schlüssel (`PTERODACTYL_APPLICATION_KEY`) aktualisiert jedes neue Release jetzt auch das Egg des Dashboards, nicht nur Startbefehl und Docker-Image des Servers. Neue Einstellungen erscheinen mit ihren Standardwerten im Startup-Tab, geänderte Beschreibungen, Standardwerte und Regeln werden aufgefrischt, entfallene Einstellungen entfernt, und Installationsskript und Images folgen dem Release; die Beschreibung des Eggs zeigt das passende Release, und bereits gesetzte Werte werden nie geändert. Auf Pelican-Panels erledigt das die API direkt (gib dem Schlüssel Eggs Lesen und Schreiben). Die API von Pterodactyl kann keine Eggs bearbeiten, daher meldet sich das Update dort als `PTERODACTYL_ADMIN_USER` mit `PTERODACTYL_ADMIN_PASSWORD` im Admin-Bereich an (plus `PTERODACTYL_ADMIN_TOTP_SECRET`, falls das Konto Zwei-Faktor nutzt), importiert das neue Egg, prüft es und meldet sich ab; das reCAPTCHA des Panels muss aus sein. Ohne Admin-Anmeldung wird das neue Egg als `.arrakis/pterodactyl-egg.json` gespeichert, und die Konsole nennt einmal pro Release, was abweicht. Nur das eigene Egg des Dashboards wird je geändert, eine fehlgeschlagene Anmeldung wird frühestens nach 6 Stunden erneut versucht, und `PTERODACTYL_EGG_SYNC=false` lässt das Egg in Ruhe.
- **Jede Einstellung im Panel**: Jede Egg-Variable ist jetzt im Startup-Tab des Servers sichtbar und bearbeitbar, auch die Geheimnisse, die vorher nur ein Panel-Administrator sehen konnte, und das Egg bietet jetzt auch `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` und `ARRAKIS_ENV_MIGRATE`. Jeder mit Startup-Zugriff auf den Server kann die Geheimnisse lesen, gib diesen Zugriff also nur Leuten, denen du sie anvertraust.
- **Rangliste für verarbeitetes Eis**: eine neue Seite **Verarbeitetes Eis** unter Ranglisten ordnet Charaktere nach verarbeitetem Eis, gezählt wird, was sie bei sich tragen plus was in ihren eigenen Basen lagert, mit der Aufteilung in jeder Zeile und einem Suchfeld. Eine gemeinsam besessene Basis zählt nur für ihren Besitzer, und die Spielkonsole wird höchstens alle zehn Minuten für alle gelesen.
- **Die besten Basenbauer**: eine neue Seite **Basenbauer** unter Ranglisten ordnet Charaktere nach den Bauteilen in ihren eigenen Basen, dann nach platzierten Objekten, mit der Zahl ihrer Basen und einem Suchfeld. Sie teilt sich eine Lesung der Spielkonsole mit der Seite für verarbeitetes Eis.
- **Balken Atreides gegen Harkonnen**: Das Landsraad-Panel im Portal zeigt jetzt als einen Balken, wie sich die Spieler des Servers auf die Häuser verteilen, grün Atreides links, weiß neutral in der Mitte und rot Harkonnen rechts, mit Anzahl und Anteil von jedem. Die Spielerliste der Console sagt nicht, welchem Haus jemand beigetreten ist, daher zählt jeder Charakter für das Haus, bei dem er mehr Fraktionsruf hat; kein Ruf oder gleich viel bei beiden ist neutral. Eine Zählung gilt für alle und wird höchstens alle 15 Minuten erneuert. Das neue `/factions` des Bots liest dieselben Zahlen über `GET /api/v1/bot/factions`.

### Hinweise zum Upgrade

- Importiere auf Pterodactyl das 2.0.20-Egg einmal von Hand (Admin → Nests → das Egg → Update Egg), damit die neuen Einstellungen für die Admin-Anmeldung existieren, und fülle sie dann aus. Danach folgt das Egg jedem Release von selbst, ab dem nächsten Neustart des Servers nach dem Update.

## [2.0.19] - 2026-12-06

### Neue Funktionen

- **Aufgeräumte Navigationsleiste**: Die obere Leiste hat jetzt acht statt elf Einträge: **Startseite**, **Portal**, **Vermögen**, **Welt**, **Community**, **Ranglisten**, **Casino** und **Persönlich**. **Vermögen** enthält deine Basen (Besitztümer, Unterhalt, Lager, 3D-Vorschau) und deine Flotte; **Welt** enthält alle Live-Karten, auch Polar Sink, neben dem Markt und dem Basis-Marktplatz; **Community** ist in Gilden, Chat & Hilfe, Events & Saisons sowie News & Status gegliedert; die Solaris-, Dungeon-, PvP- und Spielzeit-Ranglisten und die Ruhmeshalle haben ein eigenes Menü **Ranglisten**; **Persönlich** beginnt jetzt mit deinem Charakter und deinem Fortschritt. Jede Seite ist weiterhin mit einem Klick erreichbar, jedes Menü ist nur so breit wie seine Gruppen, und die Seiten haben eigene Symbole, damit man sie leichter unterscheiden kann. Auf dem Handy klappt das Menü jeden Bereich zu einer Zeile zum Antippen zusammen, und der Bereich der aktuellen Seite ist schon geöffnet. In alle Sprachen des Dashboards übersetzt.

## [2.0.18] - 2026-12-05

### Neue Funktionen

- **PvP-Rangliste**: Eine neue Seite **PvP** unter Community ordnet Spieler nach PvP-Kills, dann nach den wenigsten Toden, mit den Toden und dem K/D-Verhältnis jedes Spielers, aus dem aufgezeichneten Kampfverlauf der Spielkonsole (dieselben Zahlen wie auf der Charakterseite). Nur Kämpfe zwischen Spielern zählen, Tode durch Stürme, Sandwürmer oder Stürze also nie, und Spieler ohne PvP-Kampf werden nicht aufgeführt. Sie zeigt außerdem die neuesten Spieler-Kills und seit wann die Konsole aufzeichnet. Eine gemeinsame Abfrage pro Minute bedient alle Besucher. Das neue `/leaderboard pvp` des Bots und sein Live-PvP-Beitrag nutzen dieselbe Rangfolge. In jede Dashboard-Sprache übersetzt.
- **Ruhmeshalle**: Eine neue Seite **Ruhmeshalle** unter Community zeigt das Podest jedes wöchentlichen Solaris-Rennens und Dungeon-Rennens der letzten acht Wochen und die Charaktere mit den meisten Wochensiegen. Sie liest die gespeicherten Wochenergebnisse und kostet den Spielserver nichts. Das neue `/leaderboard halloffame` des Bots nutzt dieselben Ergebnisse.
- **Spieler in den Bestenlisten finden**: Die Seiten **PvP** und **Spielzeit** haben ein Suchfeld. Tippe einen Teil eines Charakternamens, um nur passende Zeilen mit ihrem echten Platz zu sehen; Groß- und Kleinschreibung und Akzente sind egal, und das Ergebnis ist ein Link zum Teilen.
- **Versionshinweise per RSS**: Das Changelog hat jetzt einen Link **RSS-Feed**, mit einem Feed für das Dashboard und einem für den Bot (`/changelog/feed.xml` und `/changelog/feed.xml?project=bot`), damit Feedreader und Discord-Feed-Bots neuen Versionen folgen können.
- **Einfachere Solaris-Einzahlungen fürs Casino**: Das Feld **Einzahlen und abheben** in der Geldbörse prüft jetzt alles, bevor du loslegst. Es zeigt, ob dein Spielcharakter verknüpft ist und ob du aus dem Spiel ausgeloggt bist (mit einem Button **Erneut prüfen**), und wie viele Solaris dein Charakter und deine Casino-Geldbörse haben. Einzahlen und Abheben sind zwei große Buttons, Schnellbeträge (1.000, 10.000, 100.000 und **Alles**) füllen das Feld mit einem Tipp, und ein Betrag über deinem Guthaben wird vor dem Bestätigen erkannt. Die Casino-Lobby hat einen Button **Solaris einzahlen**, der dich direkt dorthin bringt.

## [2.0.17] - 2026-12-04

### Neue Funktionen

- **Spielzeit-Rangliste**: Eine neue Seite **Spielzeit** unter Community ordnet jeden Charakter nach seiner gesamten Spielzeit, demselben Wert, den die Charakterseite zeigt, fünfzig pro Seite neben den Solaris- und Dungeon-Ranglisten. Sie wird alle fünf Minuten aus der Console aktualisiert und von allen Besuchern geteilt, sodass ihr Öffnen den Spielserver nichts extra kostet. Das neue `/leaderboard playtime` des Bots und sein Live-Spielzeit-Beitrag nutzen dieselbe Rangfolge. In jede Dashboard-Sprache übersetzt.

## [2.0.16] - 2026-12-04

### Neue Funktionen

- **Wöchentliches Solaris-Rennen prüft Spieler alle 30 Sekunden**: Bei allen, die im Spiel sind, werden die Solaris zwischen den vollständigen 10-Minuten-Aktualisierungen alle 30 Sekunden neu gelesen, damit die Wertung **Diese Woche** und die Solaris-Bestenliste mit dem mithalten, was Spieler online verdienen. Solaris auf der Bank zählen genau wie Münzen am Körper oder in deinen Basen, und die Wochentabelle zeigt neben dem Zuwachs jetzt, was jeder Charakter auf der Bank, am Körper und im Basislager hat. Ein Charakter, der kurz nicht gelesen werden konnte, behält jetzt seinen Platz, statt aus der Woche zu fallen. `SOLARIS_LIVE_SECONDS` ändert, wie oft (mindestens 30), und `0` schaltet es ab; gelesen werden nur Online-Charaktere, die Last richtet sich also danach, wie viele gerade spielen.
- **Mehr Charakterwerte**: Die Charakterseite hat ein neues Feld **Überleben** mit Gesundheit, Hydration, Spice-Sucht, Hitzeerschöpfung (mit einer **Sonnenstich**-Markierung) und, sobald das Spiel sie speichert, der Kälteleiste aus Spielupdate 1.6.0 mit ihrer Erfrierungsstufe. Ein neues Feld **Kampf & Aktivität** zeigt deine PvP-Kills, PvP-Tode und dein K/D-Verhältnis aus dem aufgezeichneten Kampfverlauf der Console, deine Dungeon-Runs, deine gesamte Spielzeit und das Verarbeitete Eis, das du trägst.
- **Tiefe Wüste öffnet in 2D und merkt sich ihr Terrain**: Die Karte der Tiefen Wüste öffnet jetzt auf der flachen Karte, die viel schneller da ist als die 3D-Szene (der Button **3D-Karte** ist weiter nur einen Klick entfernt). Nachdem das Terrain einmal gezeichnet wurde, behält dein Browser ein Bild davon für das aktuelle Coriolis-Layout und zeigt es beim nächsten Besuch sofort, während das Live-Terrain darunter lädt. Die Terrain-Dateien selbst behält dein Browser jetzt, bis ein Release sie ändert, statt sie jede Stunde neu herunterzuladen.
- **Terrain der Tiefen Wüste auf Handys**: Das flache Terrain der Tiefen Wüste wird jetzt auch auf Handys und Tablets gezeichnet, deren Grafikchips die Desktop-Texturformate fehlen, statt mit „EXT_texture_compression_bptc is not available“ zu scheitern. Diese Geräte laden dieselben Texturen unkomprimiert herunter (etwa 3 MB mehr, einmalig).

### Fehlerbehebungen

- **Klarere Gildenchat-Fehler**: Wenn der Broker eine Gildenchat-Nachricht ablehnt, meist weil der Broker-Benutzer des Dashboards noch nicht auf `chat.guild.*` schreiben darf, sagt das Log das jetzt und nennt den Gildenkanal, etwa `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. Vorher wurde „checking chat.map“ beschuldigt, was nichts damit zu tun hatte. Die Nachricht wird außerdem sofort als **fehlgeschlagen** statt „unbekannt“ angezeigt und nicht mehr dreimal hintereinander an einen Broker geschickt, der schon Nein gesagt hat.
- **Gildenchat sagt, warum eine Nachricht niemanden erreicht hat**: RabbitMQ gibt eine Gildenchat-Nachricht zurück, wenn kein Mitglied der Gilde im Spiel online ist, weil dann niemand auf dem Kanal der Gilde zuhört. Das Dashboard sagt dir jetzt „Niemand aus der Gilde ist im Spiel online, um sie zu empfangen“ statt eines schlichten „konnte nicht gesendet werden“, loggt es, und die erste Gildennachricht nach einem Neustart wartet kurz auf die Verbindung, statt zu scheitern.
- **Ruhigere Konsole**: Der Update-Supervisor loggt nicht mehr bei jeder Prüfung „Up to date“. Er meldet es einmal beim Start des Dashboards und erst wieder, wenn sich die Version ändert; gefundene Updates, Installationen und fehlgeschlagene Prüfungen erscheinen weiterhin. Der Erinnerungs-Feed des Bots, den der Bot jede Minute liest, schreibt auch nicht mehr alle fünf Minuten eine Zeile `GET /api/v1/bot/reminders → 200`; sie erscheint bei `LOG_LEVEL=DEBUG`, und fehlgeschlagene Anfragen loggen weiter eine Warnung.
- **Schnellere Seiten überall**: Beim Öffnen einer Live-Karte hat der Dashboard-Server jedes Kartenbild und jede Terrain-Datei in Text umgewandelt, um ein Cache-Tag zu berechnen, und dabei den ganzen Server pro Datei etwa eine Viertelsekunde eingefroren. Eine Person, die die Tiefe Wüste öffnete, hielt jede andere Seite mehrere Sekunden auf. Dateien werden jetzt so gesendet, wie sie sind, und ein Browser, der eine Datei schon hat, bekommt eine schnelle „nicht geändert“-Antwort statt der ganzen Datei.
- **Viel kleinere Karten**: Eine eingepasste Karte von Hagga Basin oder der Tiefen Wüste lädt jetzt ein Bild mit 0,5 MB statt vier Kartenkacheln mit zusammen 23 MB; die Kacheln in voller Auflösung laden erst, wenn du weit genug hineinzoomst, um sie zu brauchen, und nie hinter dem gezeichneten Terrain der Tiefen Wüste. Die 3D-Szene nutzt ebenfalls das kleine Bild. Ein erster Besuch der Tiefen Wüste sank von etwa 33 MB auf etwa 10 MB, und spätere Besuche kommen aus dem Cache deines Browsers.
- **Leichtere Schriften**: Die beiden Schriften der Seite werden jetzt komprimiert (WOFF2) gesendet, 260 KB statt 830 KB beim ersten Besuch.
- **Kein Warten auf Discord**: Alle 30 Minuten wird deine Anmeldung bei Discord neu geprüft. Solange deine Sitzung noch deutlich in ihrer Kulanzzeit liegt, wartet eine Seite jetzt höchstens 1,5 Sekunden auf die Antwort und macht dann weiter, statt so lange zu warten, wie Discord braucht. Die Weltübersicht im Portal wird außerdem aus der letzten Messung angezeigt, während eine frische lädt, statt Besucher alle 30 Sekunden darauf warten zu lassen.

## [2.0.15] - 2026-12-04

### Neue Funktionen

- **Gildenchat im Live-Chat**: Mitglieder mit verknüpftem Charakter bekommen jetzt den Chat ihrer Gilde in der Live-Chat-Auswahl, benannt **Gildenchat · <Gildenname>**. Du siehst, was deine Gilde im Spiel schreibt, mit Verlauf, Suche und Stummschalten wie im Karten-Chat, und kannst antworten: Deine Nachricht erreicht alle in der Gilde im Spiel. Gilden- und Gruppenchat sind im Spiel derselbe Kanal, das deckt also beide ab. Nur Mitglieder einer Gilde sehen jemals ihren Chat: Das Dashboard prüft deinen Charakter in der Mitgliederliste der Gilde in der Console, prüft erneut jede Minute, solange der Chat offen ist, und zeigt nichts, wenn es nicht prüfen kann. Standardmäßig aus: setze `CHAT_GUILD_ENABLED=true`. Der Broker-Benutzer braucht Leserechte auf `chat.intercept` und Schreibrechte auf `chat.guild.*` (siehe Live-Chat-Anleitung). Damit ist Roadmap-Punkt #27 fertig.
- **Version in der Kopfzeile**: Das kleine Abzeichen neben dem Arrakis-Control-Logo zeigt jetzt die laufende Dashboard-Version, etwa **v2.0.15**, statt nur „V2“, damit du auf einen Blick siehst, ob ein Update angekommen ist. Zeige darauf, um „Dashboard-Version“ und die Nummer zu lesen.
- **Übersetzte Versionshinweise für Discord**: Die Changelog-API nimmt `?lang=` (jede Dashboard-Sprache) und liefert die übersetzten Hinweise jedes Releases neben den englischen, damit der **Übersetzen**-Button des Bots an Changelog-Beiträgen Mitgliedern die Hinweise in ihrer Sprache zeigen kann. Übersetzungen liegen in `docs/changelog/translations/<language>/bot.md` und `dashboard.md`, im selben Format wie die englischen Hinweise. Eine Übersetzung, die nicht mehr Punkt für Punkt zu den englischen Hinweisen passt, wird bis zur Aktualisierung weggelassen, und ohne `?lang=` antwortet die API genau wie bisher.
- **Tritt unserem Discord bei**: Die Startseite und die Anmeldeseite verlinken jetzt den Community-Discord, [discord.gg/crimsonskies](https://discord.gg/crimsonskies), und wenn die Anmeldung dich abweist, weil du noch nicht auf dem Server bist, verlinkt die Meldung direkt die Einladung. `DISCORD_INVITE_URL` ändert den Link (eine `discord.gg`- oder `discord.com/invite`-Adresse), und `off` blendet ihn aus.

## [2.0.14] - 2026-12-03

### Neue Funktionen

- **Adventskalender**: Eine neue Seite **Adventskalender** unter Community hat 25 Türchen, eines für jeden Tag vom 1. Dezember bis zum ersten Weihnachtstag, und hinter jedem ein kostenloses Item im Spiel, von Wasserbechern und Healkits am Anfang bis zu Plastanium-Barren, Gewürzlikör an Heiligabend und **The Emperor's Wings Mk6** am Weihnachtstag. Jeden Tag um 0:00 Uhr Eastern Time öffnet sich ein neues Türchen, mit Countdown bis zum nächsten, und verpasste Türchen bleiben bis Ende Dezember offen. Drücke jederzeit **Geschenk abholen**, auch während du spielst: Das Item kommt ein bis zwei Minuten nach dem Ausloggen bei deinem verknüpften Charakter an. Ein Geschenk pro Türchen für jeden Spieler.
- **Weihnachtlicher Look**: Vom 1. Dezember bis Neujahr hängt eine Lichterkette entlang der oberen Leiste, und die Leiste bekommt etwas Rot und Grün. Die Lichter bleiben still, wenn dein Gerät reduzierte Bewegung wünscht.
- **10 weitere Sprachen**: Neben Englisch, Deutsch und Französisch kannst du jetzt im Sprachmenü in der Fußzeile Chinesisch (vereinfacht oder traditionell), Italienisch, Japanisch, Koreanisch, Polnisch, Portugiesisch (Brasilien), Russisch, Spanisch oder Türkisch wählen. Jede Seite, die Menüs und die Anmeldeseite sind übersetzt, und Daten und Zahlen folgen deiner Sprache. Beim ersten Besuch wählt das Dashboard die Sprache deines Browsers, wenn sie dabei ist. Weitere Discord-Sprachen folgen in späteren Versionen.
- **Polar-Sink-Karte**: Der gefrorene Süden aus Spielupdate 1.6.0 hat unter Karten eine eigene Live-Karte, mit dem Kartenbild des Levels, der Ebene **Eisschelf** (schalte sie aus, um zu sehen, was unter dem Eis liegt) und den **Regionen** Eiskappe, Polartundra und Shakkads Konzession. Polarhöhlen, der Facility-Dungeon, Wärmequellen und die neuen Ressourcen Gletschereis, geborgenes Plastik und verstrahlte Teile erscheinen mit ihren Spielsymbolen. Es ist eine flache Karte; die 3D-Ansicht bleibt bei Hagga Basin und der Tiefen Wüste.
- **Item-Bilder aus 1.6.0**: 408 neue Item-Bilder aus Spielupdate 1.6.0 und 49 bestehende, deren Grafik sich darin geändert hat, sodass Lager, Fahrzeuge und Markt die neue Ausrüstung zeigen.
- **Schärferes Gelände der Tiefen Wüste**: Die flache Karte der Tiefen Wüste wird mit einem neueren Renderer gezeichnet. Fels wird mit den Texturen des Spiels bemalt und mit dessen Normalen beleuchtet, Spalten in Klippen sind geschlossen, die Schildwälle und der Sand jenseits des Kartenrands werden gezeichnet, und kleine Teile laden schneller. Eine neue Ebene **Höhenlinien** markiert Höhenunterschiede, die Schattierung allein von oben nicht zeigen kann.
- **Schnellere automatische Updates**: Der Update-Supervisor prüft GitHub jetzt alle 2 Minuten (`AUTO_UPDATE_INTERVAL_MINUTES`, ersetzt `AUTO_UPDATE_INTERVAL_HOURS`; die alte Einstellung gilt weiter, solange die neue nicht gesetzt ist). Ohne `AUTO_UPDATE_GITHUB_TOKEN` prüft er höchstens alle 5 Minuten, weil GitHub pro Server nur 60 anonyme Anfragen pro Stunde erlaubt; mit Token kostet eine unveränderte Antwort nichts. Ist GitHubs Limit erreicht, wartet er bis zur Rücksetzzeit von GitHub, statt erneut zu fragen. Mit dem Release-Webhook auf `/api/v2/updates/github` installiert sich ein neues Release jetzt in etwa 10 statt 30 Sekunden.
- **Pterodactyl-Panel-Unterstützung für Updates**: Mit `PTERODACTYL_URL` und einem Application-API-Key (`PTERODACTYL_APPLICATION_KEY`, Servers lesen und schreiben) hält der Supervisor Startbefehl und Docker-Image des Servers passend zum Egg jedes installierten Releases und lässt jede Einstellung, wie sie ist. Mit einem Client-API-Key (`PTERODACTYL_CLIENT_KEY`) startet er den Server außerdem einmal neu, damit die Änderung wirkt. Variablen, die ein neueres Egg hinzufügt, werden in der Konsole genannt, weil Pterodactyl Eggs nicht über seine API bearbeiten kann. Das Dashboard selbst sieht diese Keys nie.

### Fehlerbehebungen

- **Richtige Sektoren in der Tiefen Wüste**: Das Sektorraster und jede Sektorbeschriftung nutzen jetzt die Zellen, die das Spiel selbst zeichnet (etwa 269.650 mal 269.217 Einheiten). Die alten Quadrate mit 250.000 Einheiten setzten alles, was etwas weiter vom Zentrum entfernt war, in den falschen Sektor, auf der Karte, in Expeditionen und in Wegpunkt-Links.
- **Fahrzeuge bleiben auf ihrer Karte**: Jede Karte zeigt jetzt nur die Fahrzeuge, deren Eintrag diese Karte nennt, sodass ein Fahrzeug in der Tiefen Wüste nicht mehr auf Hagga Basin erscheint.
- **Neue Markertypen bekommen eine eigene Legendenzeile**: Die Kartenlegende listet jede Art von Marker in der aktuellen Abfrage, auch solche, die das Spiel später hinzufügt, statt nur der bereits bekannten.

### Hinweise zum Upgrade

- Der Adventskalender liefert Items wie Saisonbelohnungen über die Console, braucht also `DUNE_API_KEY` mit Schreibrechten für Spieler. Ohne ihn bleiben Abholungen gespeichert, und die Items kommen an, sobald die Lieferung eingerichtet ist. `ADVENT_CALENDAR=false` schaltet den Kalender aus, und `HOLIDAY_THEME` (`auto`, `on` oder `off`) steuert den weihnachtlichen Look.
- Polar Sink braucht eine Console, die Spielupdate 1.6.0 kennt. Eine ältere Console zeigt auf dieser Seite „Polar Sink needs a Console updated for game update 1.6.0“, sonst ändert sich nichts. Positionen stammen aus dem Testclient von 1.6.0 und müssen noch auf einem echten 1.6.0-Server bestätigt werden.
- Das neue Gelände braucht wie bisher einen Browser mit WebGL2 und BC7-Texturunterstützung; sonst wird das flache Kartenbild gezeigt. Es lädt einmal etwa 12 MB und hält sie im Cache, und ein Coriolis-Reset lädt nur etwa 0,25 MB neu.
- Das Dashboard-Egg nutzt jetzt das Image `ghcr.io/ptero-eggs/yolks:nodejs_22` (Node.js 22, aus dem gepflegten Pterodactyl-Eggs-Projekt) statt `ghcr.io/pterodactyl/yolks:nodejs_22`. Importiere das neue Egg; Server mit dem alten Image laufen weiter, und mit eingerichteter Panel-Anbindung stellt der Supervisor sie um und startet einmal neu. Sonst ändere das Image im Startup-Tab des Servers.
- Für Update-Prüfungen alle 2 Minuten importiere das neue Egg beider Apps (es ersetzt `AUTO_UPDATE_INTERVAL_HOURS` durch `AUTO_UPDATE_INTERVAL_MINUTES`) und setze `AUTO_UPDATE_GITHUB_TOKEN` (ein Fine-grained-Token ohne Berechtigungen reicht). Der neue Supervisor startet nach dem nächsten Neustart nach diesem Update.

## [2.0.13] - 2026-12-02

### Neue Funktionen

- **Wöchentliches Dungeon-Rennen mit Preisen**: Die Dungeon-Bestenliste hat einen neuen Tab **Diese Woche**. Jeder Dungeon, den du in der Woche abschließt (Montag bis Montag, UTC), zählt als ein Run für jeden Charakter der Gruppe, auf jeder Schwierigkeit. Die meisten Runs gewinnen, und bei gleich vielen liegt vorn, wer zuerst dort war. Die Gewinner der letzten Woche werden mit ihrem Preis gezeigt, und Preise werden in Solaris ausgezahlt. Lege die Beträge mit `DUNGEON_WEEKLY_PRIZES` fest, zum Beispiel `500000,250000,100000`.
- **Münzen in deiner Basis zählen**: Die Solaris-Bestenliste rechnet jetzt die Solaris-Münzen, die in deinen Basen lagern, zu deiner Summe, in einer neuen Spalte **In Basen**. Münzen zwischen Taschen und Basis hin- und herzuschieben zählt nicht mehr als Wochengewinn oder -verlust. Basen mit Miteigentümern zählen nur für ihren Eigentümer, damit nichts doppelt gezählt wird.

### Fehlerbehebungen

- **Wochenpreise werden automatisch ausgezahlt**: Gewinner müssen keinen Button **Preis abholen** mehr suchen. Sobald eine Woche endet, wird der volle Preis jedes Gewinners beim nächsten Ausloggen aus dem Spiel auf sein Bankkonto gebucht, meist innerhalb von ein bis zwei Minuten. Die Gewinner der letzten Woche zeigen jetzt, ob ein Preis **Ausgezahlt** ist, **Zahlt, wenn offline** oder **Wird geprüft**. Die Zahl neben einem Gewinner, etwa +1.624, ist sein Verdienst in dieser Woche, nicht die Auszahlung.

### Hinweise zum Upgrade

- Nie abgeholte Preise aus früheren Wochen (bis zu acht Wochen zurück) werden nach dem Update automatisch ausgezahlt, sobald der jeweilige Gewinner offline ist. Zahlungen brauchen wie bisher `DUNE_API_KEY` mit Schreibrechten für Spieler.
- `DUNGEON_WEEKLY_PRIZES` ist neu und standardmäßig leer (nur Rangliste). Die erste Dungeon-Abfrage nach dem Update markiert nur, wo das Zählen beginnt, Runs von vor dem Update zählen also nicht.
- Die Solaris-Bestenliste liest jetzt die eigenen Basen jedes Charakters, daher dauert ihre erste Aktualisierung nach dem Update etwas länger. Dass Basislager mitzählt, ändert niemandes Wochengewinn.
