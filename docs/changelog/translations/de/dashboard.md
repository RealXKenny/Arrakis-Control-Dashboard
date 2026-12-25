# Arrakis Control Dashboard – Versionshinweise (Deutsch)

<!-- Übersetzung von docs/changelog/dashboard.md. Gleiche Abschnitte und gleich viele Punkte wie das Original, sonst wird die Übersetzung nicht genutzt. -->

## [3.0.6] - 2026-12-25

### Verbesserungen

- **Eigene Emojis in Discord-Beiträgen**: Vom Dashboard gesendete Eventankündigungen, Berichte und Warnungen nutzen die Wüsten-Emojis des Bots.

## [3.0.5] - 2026-12-24

### Verbesserungen

- **Weihnachtsbäume**: neu gezeichnet als vollere Tannen, die auf dem Schnee stehen.
- **Protokoll zur Spieldatenbank**: Das Dashboard meldet jetzt im Log, wenn es sich mit der Dune-Spieldatenbank verbindet.

### Fehlerbehebungen

- **Position der Bäume**: Die Weihnachtsbäume stehen wieder unten rechts.

## [3.0.4] - 2026-12-23

### Fixes

- **Deutsche Versionshinweise**: Die Hinweise zu 3.0.3 sind jetzt auf Deutsch. Vorher zeigten sie den englischen Text.
- **Wirtschaftsübersicht**: Abstand zwischen den Kennzahlen und den zwei Tabellen darunter.
- **Weihnachtsschlitten**: neu gezeichnet, mit dem Weihnachtsmann, einem Geschenkesack und drei galoppierenden Rentieren.
- **Diagramme**: Mit Maus, Fingertipp oder Pfeiltasten einen Punkt wählen und seinen Wert ablesen.
- **Schneefall**: Die Flocken sehen jetzt wie echte Schneeflocken mit sechs Armen aus.
- **Streaming-Seiten**: Alle Dune: Awakening-Streams lassen sich durchblättern, 12 pro Seite.
- **Community-Streams**: Ein gelisteter Kanal wird nur angezeigt, während er Dune: Awakening spielt.
- **Gildenlogos**: Lädt ein Logo nicht, erscheinen jetzt auch in Safari die Initialen der Gilde.
- **Weihnachtsbäume**: Sie stehen jetzt oben rechts, statt unten Meldungen zu verdecken.
- **Pop-up-Benachrichtigungen**: Neue Hinweise aus dem Posteingang gleiten von der Seite herein, mit Link zum Posteingang.
- **Warnungen zu Gildengebieten**: Die Konsole nennt jetzt den Grund, warum die Gebiete noch nicht bereit sind, höchstens alle zehn Minuten, und bleibt still, während die erste Auswertung noch läuft.
- **Nutzungsbedingungen und Datenschutz**: aktualisiert für Antwortbewertungen des Chatbots, Fragen im Spielchat, Twitch-Streams, Ankündigungsdateien und Pop-up-Benachrichtigungen.
- **Schneewehe**: Der Schnee am unteren Rand sieht jetzt wie echte Verwehungen aus, mit unebenen Kämmen, Schatten und Glitzern.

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

- **Eine übersichtlichere Roadmap**: Fortschritt nach Status auf einen Blick, Gruppierung nach Quartal, Status oder App, einfachere Filter und ein Detail-Panel für jeden Eintrag mit Beschreibung und verknüpften Einträgen.
- **Jeder Roadmap-Eintrag erklärt**: Alle Einträge haben jetzt eine Beschreibung und eine stabile achtstellige ID. Stimmen und Abos werden übernommen, und in 3.0.1 ausgelieferte Arbeit erscheint als Released.
- **Weihnachts-Countdown**: Ab dem 1. Dezember zählt ein Banner bis Mitternacht Eastern Time am 25. Dezember herunter. Es kann verkleinert werden und verlinkt zum Adventskalender.
- **Eine Weihnachtsüberraschung**: Am 25. Dezember bietet das Banner ein Geschenk zum Auspacken, mit Dankesnachricht und Erinnerungskarte. Es gibt keine Belohnung im Spiel.
- **Santa nimmt neue Routen**: Der Schlitten erscheint jetzt auch auf Handys, kommt von verschiedenen Stellen auf verschiedenen Wegen, fliegt über allem, ohne Klicks zu blockieren, und manchmal lugt ein Elf heraus.
- **Lichter, die einzeln flackern**: Jedes Licht an den Eck-Tannen flackert jetzt für sich.
- **Gilden-Checklisten**: Der Gildenleiter erstellt geteilte Listen, und jedes Mitglied kann Punkte abhaken.
- **Tickets im Dashboard**: Das Team liest und beantwortet Support-Tickets unter Moderation → Tickets, übernimmt, gibt frei, schließt und öffnet sie wieder und sieht neue Nachrichten ohne Neuladen. Geschlossene Transkripte sehen jetzt wie eine Discord-Unterhaltung aus.
- **Warnungen bei fehlschlagenden Anfragen**: Der Besitzer bekommt eine Direktnachricht, und die Statustafel zeigt eine Warnung, wenn der Anteil fehlschlagender Anfragen steigt.
- **Eine DM-Art pausieren**: Halte eine Art von Bot-DM über `/notify` eine Woche lang zurück.
- **Gruppierte Meldungen**: Der Posteingang kann verwandte Meldungen nach Kategorie bündeln.
- **Gilden-Export**: Lade die Mitgliederliste und Aufzeichnungen deiner Gilde als JSON-Datei aus My Guild herunter.
- **Auftragsbörse**: Stelle Verträge und Handwerksaufträge ein oder übernimm einen, auf der neuen Aufträge-Seite oder mit `/job` in Discord.
- **Wöchentlicher Besitzerbericht**: Besitzer bekommen montags eine Nachricht über Zustand und Ressourcennutzung des Dashboards.
- **Rekorde und Jahrestage**: Die Ruhmeshalle zeigt Wochenrekorde, und jeder Jahrestag wird gewürdigt.
- **Ankündigungen und Community-Auszeichnungen**: ein Nachrichtenbrett und Mitgliederabstimmungen für Jahresauszeichnungen.
- **Spotlight, Rivalitäten und Übungsfälle**: Hebe Mitglieder hervor, zähle freundschaftliche Rivalitäten und schule neue Moderatoren an erfundenen Meldungen.
- **Fallbeweise**: Moderatoren können einem offenen Fall Beweise hinzufügen.
- **Gildenbeiträge und Aktivität**: Halte fest, wer diesen Monat gezahlt hat, und sieh die Operationsanmeldungen je Mitglied.
- **Builds, Leihgaben, Turniere und Clips**: vier neue Community-Seiten, geteilt mit Discord.
- **Spielerfolge**: Der Bot kann einem Mitglied seine Dungeon-Läufe und Spezialisierungsstufen zeigen.
- **Deine Woche**: eine Seite mit dem, was du erledigt hast und was ansteht.
- **Gildenlisten-Posts**: Der Bot kann die Mitgliederliste jeder Gilde in einem Discord-Kanal aktuell halten.
- **Ressourcenbericht**: Der Bot kann seine Speicher-, Prozessor- und Festplattennutzung aufzeichnen, um das Hosting zu planen.
- **Season-Rückblick**: dein Level, deine Punkte und Belohnungen, sobald eine Season endet.
- **`/unwrapped`**: Der Bot kann einem Mitglied sein eigenes Jahr zeigen.
- **Jetzt live auf Stream**: Sieh, welche Community-Mitglieder gerade auf Twitch live sind.
- **Basisbewertungen**: Mitglieder bewerten geteilte Basen mit einem bis fünf Sternen.
- **Event-Galerie**: freigegebene Event-Bilder an einem Ort.
- **Basisunterhalt**: Gildenoffiziere sehen, welchen Basen der Mitglieder der Strom ausgeht.
- **Aufgabenerinnerungen**: Melde dich auf der Aufgaben-Seite an, um fällige Aufgaben und deinen Zielfortschritt als Discord-Nachrichten zu bekommen.
- **Season-Rangliste der Rennen**: Die wöchentlichen Top Ten jedes Monats ergeben zusammen eine Season-Tabelle.
- **Deine Geldaufzeichnungen**: Unter Personal data kannst du jetzt deine Bank- und Casino-Aufzeichnungen herunterladen.
- **Übersetzungsabdeckung**: `npm run translations:coverage` listet Seitentext, den noch keine Sprache übersetzen kann.
- **Ungelesen-Badge**: Das Symbol der installierten App zeigt, dass du ungelesene Benachrichtigungen hast.
- **Neujahrs-Countdown**: Ab dem 26. Dezember läuft unter der oberen Leiste ein Countdown bis Mitternacht New Yorker Zeit.
- **Sparziel**: Setze auf der Bank-Seite dein eigenes Solari-Ziel und verfolge den Fortschritt.
- **Was sich geändert hat**: Die Changelog-Seite nennt die Releases, die seit deinem letzten Besuch erschienen sind.
- **Spieler in der Stadt**: Die Seite Service status zeigt, wie viele Spieler in Arrakeen und Harko Village sind.
- **Reisefortschritt**: Der Journey-Tab zeigt, wie viel von Story, Verträgen, Codex und Tutorials du erledigt hast.
- **PvP-Brennpunkte und Entdecker**: Sieh, wo Spieler am meisten kämpfen und wer am meisten entdeckt hat, wenn ein reiner Lesezugang zur Spieldatenbank eingerichtet ist.
- **Spice-Spawn-Schätzung**: Das Spice-Panel zeigt ungefähr, wie oft neue Felder in der Deep Desert erschienen sind, als Schätzung gekennzeichnet.
- **Demo-Modus**: `npm run demo` öffnet das Dashboard mit Beispieldaten, abgeschnitten von jedem echten Dienst.
- **Vorgeschlagene Ziele**: Die Erfolge-Seite zeigt die Meilensteine, denen du am nächsten bist.
- **Deine Rennrekorde**: Die Erfolge-Seite zeigt deine beste Punktzahl, deinen besten Platz und die platzierten Wochen.
- **Casino-Statistik**: Runden, Siege, Einsatzsumme und größter Gewinn je Spiel auf der Seite mit dem Casino-Verlauf.
- **Solari-Preisindex**: Die Markt-Seite zeigt als Diagramm, wie sich die Preise insgesamt bewegen.
- **Meistgesuchte Gegenstände**: Die Markt-Seite zeigt, welche Gegenstände die meisten Mitglieder beobachten.
- **Erfolgsabzeichen** können zu deiner Spielerkarte hinzugefügt werden.
- **Wöchentlicher Gildenkriegs-Bericht** in Discord montags. Benötigt Bot 3.0.2.
- **Die Einstellungen des Bots exportieren und importieren** auf der Bot-Seite.
- **Schneller auf Handys**: Verknüpfungen für Markt und Bank in der installierten App und größere Kartensteuerung auf Touchscreens.
- **Neue Anleitungen**: eine neue Community einrichten, eine Anleitung für Besitzer und eine generierte Liste der API-Routen.

## [3.0.1] - 2026-12-21

### Neue Funktionen

- **Unwrapped als Video**: Dein Jahr läuft als Video im eigenen Browser, mit Spielzeit, Fahrzeugen, Bankmonaten, Rekorden und Spielertyp.
- **Unwrapped mit Ton und Teilen**: ein abschaltbarer Soundtrack und ein Teillink, den du jederzeit stoppen kannst.
- **Weihnachtsszenerie**: Die beleuchteten Bäume stehen vor der Seite mit dem Schnee davor, und die Weihnachtsmütze sitzt auf dem Logo.
- Besser lesbare Karten: Portal- und Basiskarten schneiden keinen Text mehr ab, die Reisekarte zeigt Fortschrittsbalken, und die Season-Vitrine ist kompakt.
- Behoben: Season-Belohnungen schlugen mit „Discord adapter request failed“ fehl. Die Abholung sendet jetzt deine Discord-Rollen an den Spielserver.
- Unwrapped ist jetzt eine Story: Packe eine versiegelte Karte aus, dann laufen die Karten von selbst, mit Pause-Button und Tippen zum Weiterblättern, mit neuen Karten zu Spielzeit, Platzierung und Zusammenfassung.
- Die Ranglisten für Processed Ice, Baumeister und Spielzeit zeigen die Top Ten als Balken, und die Bank-Seite zeigt die in den letzten 14 Tagen bewegten Solaris als Diagramm.
- Der schwebende Ko-fi-Button ist weg (der Button in der oberen Leiste ersetzt ihn), Plan und Compare werden auf dem Handy-Markt nicht mehr abgeschnitten, und der Kalender arbeitet in New Yorker Tagen.
- Die Roadmap wird jetzt in einer Datendatei im Dashboard statt in GitHub-Issues gepflegt.
- Die obere Leiste am Desktop ist jetzt eine durchgehende Leiste über die Seite, die beim Scrollen oben bleibt.
- Weihnachten: Der Schnee, der sich unten am Bildschirm ansammelt, liegt jetzt vor den Karten.
- Alle Zeiten auf der Seite sind jetzt New Yorker Zeit (ET), einschließlich täglicher Wirtschafts-, Preis- und Uptime-Summen, Datumsfilter im Audit und wiederkehrender Events.
- **Bankverlauf in Discord**: `/bank history` listet deine früheren Einzahlungen und Abhebungen, zehn pro Seite. Benötigt Bot 3.0.1.
- **Deine Kopfgelder in Discord**: `/bounty mine` zeigt deine ausgesetzten Kopfgelder und wie jedes beendete ausging. Benötigt Bot 3.0.1.
- **Duelle in Discord**: `/duel` entscheidet einen Münzwurf oder Würfelwurf zwischen zwei Mitgliedern um gleiche Einsätze aus ihrer Spielerbank, ohne Abzug. Benötigt Bot 3.0.1, die Bank und Solaris-Spiele.
- **Täglicher Marktbericht**: Der Bot kann einmal am Tag die größten Preisanstiege und -rückgänge des Marktes posten. Benötigt Bot 3.0.1.
- **Mehr Weihnachten auf der Seite**: beleuchtete Tannen in der Ecke, ab und zu der Schlitten des Weihnachtsmanns, eine Mütze am Seitenleistennamen und ein Countdown im Portal.

### Fehlerbehebungen

- **Pterodactyl-Egg-Updates**: Das Panel-Egg aktualisiert sich nach einem automatischen Update jetzt auf das installierte Release, wie beim Bot. Starte den Server nach dem Update auf 3.0.1 einmal neu.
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

## [2.0.46] - 2026-12-15

### Improvements

- **Season Pass als Battle Pass neu gestaltet**: Die Seite **Season pass** liest sich jetzt wie ein echter Belohnungspfad. Ein Level-Abzeichen, eine dickere XP-Leiste und eine Vorschau deiner nächsten Belohnung stehen neben dem Season-Banner. Der Belohnungspfad hat eine Fortschrittsschiene mit nummeriertem Knoten für jedes Level, gefüllt bis zu deinem Stand, und öffnet bei der ersten wartenden Belohnung (oder deinem aktuellen Level), mit einem Button **Jump to your level**, um dorthin zurückzukehren. Belohnungskarten sind größer, mit klaren Zuständen für abgeholt (grüner Haken), abholbereit (leuchtendes Gold) und gesperrt (Schloss, blasse Grafik), und jedes zehnte Level ist eine breitere Karte **Milestone reward**. Die Level-Kapitel (Level 1–10 usw.) zeigen, wie weit du in jedem bist. **Claim All Available** sitzt jetzt am Belohnungspfad selbst statt in einer Leiste voller Breite weiter unten, der Hinweis zum automatischen Fortschritt ist ein schmaler Streifen, und eine Season mit nur einer Zielkategorie zeigt sie als breite Karte statt als einsame Kachel in leerer Reihe. Season-Seiten behalten in jedem Theme ihren dunklen Look.

### Fixes

- **Claim All behauptet nicht mehr ständig, Belohnungen seien bereit**: Nachdem **Claim All Available** alles geliefert hatte, konnte der Season Pass weiter „1 reward ready to claim“ anzeigen. Die Seite öffnet mit der Season-Liste, in der der Lieferstatus jeder Belohnung fehlte, sodass jede freigeschaltete Belohnung mit Ingame-Gegenständen ewig als nicht abgeholt zählte. Die Liste enthält ihn jetzt, sodass die Zahl sinkt, sobald Belohnungen geliefert sind, und eine Belohnungskarte zeigt **Claimed** erst, wenn die Lieferung im Spiel bestätigt ist. Wenn Claim All vorzeitig stoppt (zum Beispiel weil du noch im Spiel eingeloggt bist oder der Spielserver nicht geantwortet hat), zeigt es jetzt diesen Grund statt „Claim All finished“.

## [2.0.45] - 2026-12-15

### Fixes

- **Die Synchronisierung des Season-Fortschritts pausiert nicht mehr wegen einer Proxy-Seite**: Hinter Cloudflare oder Nginx konnte die automatische Synchronisierung mit „The dashboard answered with a web page instead of season data (HTTP 502)“ stoppen. Das Dashboard schloss inaktive Verbindungen nach 5 Sekunden, während Cloudflare sie bis zu 15 Minuten wiederverwendet, sodass eine Sync-Anfrage auf eine gerade schließende Verbindung treffen konnte, und Cloudflare wiederholt solche Anfragen nicht. Das Dashboard hält inaktive Verbindungen jetzt länger offen, als Cloudflare und Nginx sie wiederverwenden, und die Season-Seite versucht eine fehlgeschlagene Synchronisierung nach 3 Sekunden einmal erneut, bevor sie eine Pausenmeldung zeigt.
- **Die Season-Synchronisierung funktioniert für Veteranen-Charaktere**: Sie speicherte jeden Reiseknoten, den ein Charakter je gesehen hatte, sodass ein Charakter mit Tausenden abgeschlossener Codex-, Vertrags- oder Story-Einträge den Season-Verfolgungsdatensatz über sein Größenlimit trieb und jede Synchronisierung fehlschlug. Jetzt werden nur noch Knoten gespeichert, die noch zählen können (neu abgeschlossene und noch nicht fertige). Eine Reisegruppe, die das Spiel nicht meldet, oder ein Knoten, den das Dashboard nicht lesen kann, wird übersprungen, statt die ganze Synchronisierung scheitern zu lassen.
- **Season-Fehler zeigen ihren echten Grund**: Probleme mit Spieldaten wurden mit HTTP 502 beantwortet, das Cloudflare durch eine eigene Fehlerseite ersetzt, sodass die Season-Seite nur sagen konnte, sie habe „eine Webseite statt Season-Daten“ bekommen. Sie nutzen jetzt Statuscodes, die Cloudflare durchlässt (422 und 424), sodass der echte Grund sichtbar ist, und die Seite versucht es weiter nach ihrem normalen Zeitplan.
- **Klare Begründung, wenn sich das Egg-Update nicht bei Pterodactyl anmelden kann**: Das automatische Egg-Update über den Adminbereich des Panels protokollierte früher „the panel refused the admin sign-in (500); check the admin user and password“, egal was schiefging. Ein 500 bedeutet, dass das Panel versagt, nicht ein falsches Passwort: Pterodactyl 1.x antwortet so, wenn sein reCAPTCHA an ist, was standardmäßig der Fall ist. Der Updater liest jetzt die Anmeldeseite, stoppt bei aktivem reCAPTCHA vor dem Senden des Passworts und sagt, man solle es unter **Admin → Settings → Advanced** abschalten. Andere Fehler werden klar benannt: falscher Benutzer oder falsches Passwort, abgelehnte Sitzung, Ratenbegrenzung oder ein Serverfehler des Panels (mit dem Fehlertyp des Panels), der nichts über das Passwort sagt.

## [2.0.44] - 2026-12-15

### Improvements

- **Abgerundete Fortschrittsbalken**: Jeder Fortschrittsbalken im Dashboard hat jetzt vollständig abgerundete Enden, am Balken und an der Füllung. Das betrifft die Überlebensbalken auf der Charakter-Seite (Gesundheit, Flüssigkeit, Spice-Sucht, Hitzeerschöpfung und Kälte), den Erfolgsfortschritt, die Phasen des Coriolis-Sturms, die Level- und Zielbalken der Season, die Bauteile auf einer Basisseite und den Story-Balken in Unwrapped. Ein Balken, dessen Wert über dem Maximum liegt, etwa Gesundheit 260 / 205, stoppt weiterhin bei voll, und die Zahlen werden so angezeigt, wie das Spiel sie meldet.
- **Abgerundete Steuerung der Live-Karte**: Die Buttons, Zoomsteuerung, Seitenleiste, Legende, Suchfeld, Markerdetails und Overlays der Live-Karte haben jetzt dieselben weichen Ecken wie der Rest des Dashboards. Die Vollbild-Kartenansicht bleibt randlos.
- **Ladeformen statt Ladetext**: Die Gilden-Tabs (Schwarzes Brett, Flotte, Projekte, Umfragen, Bewerbungen, Verfügbarkeit, Operationen, Vorlagen, Ressourcenanfragen, Onboarding, Basisverzeichnis und Landsraad-Kampagne), die Gildenbank, die Spielerkarten-Einstellungen und die Admin- und Besitzerseiten zeigen beim Laden jetzt Platzhalterkarten statt einer einzelnen Zeile „Loading…“, sodass die Seite ihre Form behält. Screenreader hören weiterhin dieselbe Lademeldung. Die Ladeansichten von Live-Chat, Basen und Markt nutzen denselben Schimmer.
- **Keine Lücke mehr in Statistikrastern**: Wenn die Charakter-Seite oder eine Basisseite eine ungerade Zahl an Werten hat, spannt sich der letzte jetzt über die ganze Zeile, statt eine leere graue Zelle zu lassen.
- **Kleine Eckenkorrekturen**: Die Akzentlinie auf Spielerkarten sitzt jetzt innerhalb der abgerundeten Ecken, und die Zellen und Legende der Aktivitäts-Heatmap nutzen weichere Ecken.
- **Weichere Tiefe bei Karten, Buttons und Menüs**: Karten und Panels bekommen einen mehrschichtigen Schatten mit schwach beleuchteter Oberkante, Buttons und Tabs sitzen leicht erhaben, Menüs und Pop-up-Formulare schweben eine Stufe höher, und Fortschrittsbalken und Textfelder wirken sanft eingedrückt. Schatten übernehmen die Tönung deines Themes, sodass helle Themes warme, weiche statt grauer Schatten bekommen. Auch der Seitenfuß folgt jetzt deinem Theme, sodass Logo und Links in hellen Themes lesbar bleiben.
- **Aktuelle Dokumentation**: Jeder Screenshot in der Dokumentationsgalerie und der README wurde aus diesem Release neu aufgenommen, mit neuen Bildern der Bank- und Erfolgsseiten, und Ruhmeshalle, öffentliche Spielerkarten und Serverkonfiguration haben jetzt eigene Dokumentationsseiten.
- **Fertige Roadmap-Einträge erscheinen als veröffentlicht**: Ein auf GitHub als erledigt geschlossener Eintrag erscheint auf der Roadmap-Seite jetzt immer als **Released**, auch wenn noch das alte Label **Planned** oder **Testing** daran hängt.
- **Nachweis zum Start der Spielerbank**: Die Go-live-Checkliste der Bank hält jetzt fest, wann die Bank auf dem Live-Server eröffnet wurde, und bleibt als Checkliste für jeden neuen Server.

## [2.0.43] - 2026-12-14

### New Features

- **Community-Regeln im Dashboard bearbeiten**: Administratoren bekommen unter Admin eine neue Seite **Rule book**. Sie enthält die Einleitung, jeden nummerierten Abschnitt und jede Regel, die Durchsetzungsschritte, die Verstöße mit direktem dauerhaftem Ban und die Schlussworte und startet mit den Regeln, die der Discord-Bot heute postet. Beim Speichern wird anhand der Regelnummern gezeigt, was sich ändert (etwa **Changed rule 3.2** oder **Added rule 8.6**), vor einer Neunummerierung wird nachgefragt, es braucht den Admin-Step-up, und es wird ins Audit-Log geschrieben. Der Discord-Bot baut seinen Regelpost aus jeder gespeicherten Version neu auf, meist innerhalb von 15 Sekunden. Benötigt Discord-Bot 2.0.32.
- **Regelbuch-Verlauf**: Jede Speicherung behält eine Version mit Person, Zeitpunkt und geänderten Regeln. Die neuesten 30 sind auf der Seite aufgelistet, und jede kann wieder in den Editor geladen werden.
- **Hinweise zu Regeländerungen**: Setze den Haken bei **Post a change notice in the Discord rules channel** und schreibe, was Mitglieder wissen sollten. Der Bot postet den Hinweis einmal unter den Regeln mit den geänderten Regelnummern und entfernt den vorherigen.
- **Link-Buttons bei Bot-Ankündigungen**: Der Tab **Announcements** der Seite **Discord bot** hat einen neuen Abschnitt **Link buttons**. Füge bis zu fünf Buttons hinzu, jeweils mit eigenem Text und `https://`-Link, und der Bot postet sie als anklickbare Buttons in einer Reihe unter der Ankündigung, sodass kein roher Link mehr in den Text muss. Ankündigungen ohne Buttons sehen aus wie bisher. Benötigt Discord-Bot 2.0.32; ein älterer Bot postet die Ankündigung ohne Buttons.
- **Übersetzen-Button bei Bot-Ankündigungen**: Über den Tab **Announcements** gesendete Ankündigungen enden jetzt mit einem Button **Translate**. Jedes Mitglied, das ihn drückt, bekommt eine private Kopie der Ankündigung in seiner eigenen Discord-Sprache, übersetzt vom KI-Modell des Discord-Bots, und jede Sprache wird einmal übersetzt, egal wie viele Mitglieder drücken. Entferne den Haken bei **Add a Translate button** im Formular, um ihn wegzulassen. Seine Beschriftung belegt, solange er aktiv ist, 33 der 3.500 Zeichen der Nachricht. Benötigt Discord-Bot 2.0.32.

### Improvements

- **Der Bot-API-Vertrag wird bei jedem Pull Request geprüft**: Ein neuer Workflow Bot API Contract führt bei jedem Pull Request und bei Pushes auf `main` den Bot-API-Vertragstest des Dashboards und den eigenen Vertragstest des Discord-Bots gegen die gemeinsamen Beispiele in `tests/fixtures/bot-api/` aus. Der Bot wird auf seinem `main`-Branch getestet oder am Head eines offenen Bot-Pull-Requests mit denselben Beispielen, sodass eine Änderung an Anfrage oder Antwort einer Bot-Route, die der Bot nicht verarbeiten kann, jetzt im Dashboard wie im Bot fehlschlägt. Beide Tests sind in etwa einer Minute fertig, und die Prüfung bleibt außerhalb des verpflichtenden Merge-Gates, sodass eine im Bot-Repository wartende Änderung nie unabhängige Pull Requests blockiert.

### Upgrade Notes

- In Discord ändert sich nichts, bis ein Administrator das Regelbuch zum ersten Mal speichert; bis dahin postet der Bot weiter seine eingebauten Regeln. Auch ein älterer Bot behält seine eingebauten Regeln. Keine neuen Einstellungen auf beiden Seiten.

## [2.0.42] - 2026-12-14

### New Features

- **Roadmap-Pläne nach Monat**: Roadmap-Einträge können jetzt einen geplanten Monat tragen, auf jeder Karte angezeigt (etwa **Jan 2027**). Ein neuer Filter **Target month** zeigt einen Monat oder ein ganzes Quartal, und geplante Einträge sind nach Monat sortiert, sodass der Plan für Q1 2027 mit Januar beginnt. Ein geplanter Monat ist ein Plan, kein Versprechen.
- **Neugestaltung der Roadmap-Seite**: Die Roadmap ist jetzt für ein Jahr voller Pläne gebaut. Kacheln oben zeigen jedes Quartal (und vor der Quartalsplanung Veröffentlichtes) mit Anzahl und Fortschrittsbalken; klicke eine an, um dieses Quartal nach Monaten gruppiert zu öffnen. Jedes Quartal ist ein einklappbarer Abschnitt, der seine ersten Einträge mit **Show more** zeigt, sodass die Seite keine endlose Kartenwand mehr wird. Eine kompakte Ansicht **List** ist der Standard, die Ansicht **Cards** ist einen Klick entfernt. Neue Filter für App, Bereich und Typ ergänzen Status (jetzt Schnellbuttons mit Zählern), Priorität und Zielmonat, dazu Sortierung nach Planreihenfolge, meisten Stimmen oder zuletzt aktualisiert und ein Button **Clear filters**. Die Filter stehen im Seitenlink, sodass **Copy link to this view** genau das teilt, was du siehst. Größerer Text mit höherem Kontrast und ein Handy-Layout, das keine drei Spalten mehr quetscht. Folgen und Abstimmen funktionieren wie bisher.
- **Größere Roadmaps**: Die Roadmap liest jetzt bis zu 500 Einträge pro Repository statt nur der 100 zuletzt aktualisierten, sodass ältere Einträge nicht mehr aus einem langen Plan herausfallen.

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
- **Spielerfolge**: Der Bot kann einem Mitglied seine Dungeon-Läufe und Spezialisierungsstufen zeigen.
- **Deine Woche**: eine Seite mit dem, was du erledigt hast und was ansteht.
- **Gildenlisten-Posts**: Der Bot kann die Mitgliederliste jeder Gilde in einem Discord-Kanal aktuell halten.
- **Ressourcenbericht**: Der Bot kann seine Speicher-, Prozessor- und Festplattennutzung aufzeichnen, um das Hosting zu planen.
- **Season-Rückblick**: dein Level, deine Punkte und Belohnungen, sobald eine Season endet.
- **`/unwrapped`**: Der Bot kann einem Mitglied sein eigenes Jahr zeigen.
- **Jetzt live auf Stream**: Sieh, welche Community-Mitglieder gerade auf Twitch live sind.
- **Basisbewertungen**: Mitglieder bewerten geteilte Basen mit einem bis fünf Sternen.
- **Event-Galerie**: freigegebene Event-Bilder an einem Ort.
- **Basispflege prüft sich selbst**: Du musst **Base upkeep** nicht mehr öffnen, um es aktuell zu halten. Das Dashboard prüft etwa alle 30 Minuten selbstständig Wasser und Generatorlaufzeit der Basen jedes angemeldeten Mitglieds, sodass der Pflege-Posteingang bereit ist, sobald du ihn öffnest (drücke **Refresh readings** für einen sofortigen Wert), und das Wasserverlaufsdiagramm füllt sich auch zwischen den Besuchen. Fällt Wasser oder Generatorlaufzeit einer Basis auf deine Warnschwelle (10 % Wasser und 24 Stunden Generatorzeit, oder deine eigenen Werte aus **Base plans**), schickt dir der Discord-Bot eine DM, welche Basis Wasser oder Treibstoff braucht und wann der Generator voraussichtlich leer ist, plus eine weitere, wenn es kritisch wird. Nichts wiederholt sich, bis die Basis aufgefüllt wurde. Entferne im Pflege-Posteingang das Häkchen bei **Send me a Discord DM when water or generator runtime gets low**, um die DMs abzuschalten.
- **Marktpreis-Alarme per Discord-DM**: Preisalarme auf der Watchlist des **Market planner** warten nicht mehr darauf, dass du Angebote prüfst. Das Dashboard prüft etwa alle 10 Minuten den niedrigsten Angebotspreis jedes beobachteten Gegenstands, und wenn er auf deinen unteren Alarm fällt oder deinen oberen erreicht, schickt dir der Discord-Bot eine DM mit Gegenstand, Preis und deinem Alarm. Jede Überschreitung sendet eine DM (der Preis muss erst wieder in deinen Bereich zurück) und die Abklingzeit der Beobachtung gilt weiter. Entferne auf der Watchlist das Häkchen bei **Send me a Discord DM when a watched price crosses my alert**, um sie abzuschalten.
- **Spielerfolge**: Der Bot kann einem Mitglied seine Dungeon-Läufe und Spezialisierungsstufen zeigen.
- **Deine Woche**: eine Seite mit dem, was du erledigt hast und was ansteht.
- **Gildenlisten-Posts**: Der Bot kann die Mitgliederliste jeder Gilde in einem Discord-Kanal aktuell halten.
- **Ressourcenbericht**: Der Bot kann seine Speicher-, Prozessor- und Festplattennutzung aufzeichnen, um das Hosting zu planen.
- **Season-Rückblick**: dein Level, deine Punkte und Belohnungen, sobald eine Season endet.
- **`/unwrapped`**: Der Bot kann einem Mitglied sein eigenes Jahr zeigen.
- **Jetzt live auf Stream**: Sieh, welche Community-Mitglieder gerade auf Twitch live sind.
- **Basisbewertungen**: Mitglieder bewerten geteilte Basen mit einem bis fünf Sternen.
- **Event-Galerie**: freigegebene Event-Bilder an einem Ort.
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

## [2.0.12] - 2026-12-02

### New Features

- **Das ganze Dashboard auf Deutsch und Französisch**: Der Text innerhalb jeder Funktionsseite (Tabellen, Formulare, Karten, Filter, Buttons und Meldungen) folgt jetzt der Sprache, die du im Seitenfuß wählst, nicht nur die Seitentitel. Dein Browser lädt nur die Sprache, die du liest.
- **Roadmap-Tags**: Jeder Roadmap-Eintrag zeigt jetzt, ob er ein Feature, eine Verbesserung oder eine Fehlerbehebung ist und wie hoch seine Priorität ist (hoch, mittel oder niedrig), bis er veröffentlicht ist. Ein neuer Filter **Priority** steht neben Status- und Kategoriefilter, und laufende Arbeit ist mit **In progress** beschriftet.

### Fixes

- **Glatteres Spieleraktivitäts-Diagramm**: Die Linie Server rhythm in der Übersicht zerfällt nicht mehr in Zacken und Nähte, wenn ein Messwert ein paar Minuten fehlt. Kurze Lücken werden überbrückt und die Linie sanft geglättet, während die Bildunterschrift weiterhin den echten Höchstwert zeigt.
- **Aktivität nach Tag und Stunde**: Die Kästen „Activity by hour“ sind jetzt ein Wochenraster der durchschnittlich online befindlichen Spieler nach deinem lokalen Wochentag und Stunde, von ruhig bis voll schattiert, mit hervorgehobenen vollsten und ruhigsten Zeiten. Stunden ohne Messwerte sind markiert, statt „No data, 0 samples“ zu zeigen.
- **Kürzere Seite Service status**: Neustarts erscheinen je als eine Zeile mit verständlicher Dauer wie „4 min 11 s“, mit einer Zusammenfassung aus Neustarts, Fehlschlägen und typischer Dauer, und ältere Neustarts sind eingeklappt. Die Zeitleiste zu Zustand und Neustarts ist ebenfalls kompakt, zehn Einträge auf einmal mit **Show more**.

### Upgrade Notes

- Nichts einzurichten. Die neuen Roadmap-Tags kommen aus den GitHub-Labels `priority: high|medium|low` und `type: feature|improvement|bug` und erscheinen direkt nach dem Update.

## [2.0.11] - 2026-12-02

### Security

- **Unsere eigene Anmeldung**: Das Dashboard hängt nicht mehr von der Auth.js-Beta ab. Die Anmeldung mit Discord nutzt jetzt eigenen Code des Dashboards mit einmaligem, an den Browser gebundenem State und PKCE, sodass ein Anmeldelink nicht wiederverwendet oder aus einem anderen Browser gestartet werden kann. Jede Anmeldung bekommt eine brandneue Sitzung, und Abmelden funktioniert nur aus dem Dashboard selbst. Du bleibst über das Update hinweg angemeldet: Bestehende Sitzungen funktionieren weiter.

### Upgrade Notes

- Nichts zu ändern: Die Discord-Weiterleitungsadresse bleibt `<APP_URL>/api/auth/callback/discord`, und `AUTH_SECRET` wird wie bisher verwendet. Eine Anmeldung, die während des Updates auf dem Discord-Bildschirm stand, muss neu gestartet werden.

## [2.0.10] - 2026-12-02

### New Features

- **Mehr vom Dashboard auf Deutsch und Französisch**: Titel und Einleitung jeder Seite, die Startseite, die Anmeldeseite, die Fehler- und „Seite nicht gefunden“-Seiten sowie gemeinsame Meldungen wie **Try again** folgen jetzt der im Seitenfuß gewählten Sprache. Der Text innerhalb der Funktionsseiten (Tabellen, Formulare und Karten) ist vorerst noch Englisch.
- **Verfolge deinen Charakter live auf der Karte**: Mit `CONSOLE_REALTIME_STREAM=true` folgt die Karte deinem eigenen Charakter über den Echtzeit-Stream der Console, etwa fünfmal pro Sekunde, statt alle drei Sekunden nachzusehen. Das Dashboard hält einen einzigen Stream zur Console für alle, sendet jedem Mitglied nur die eigene Position, prüft alle 30 Sekunden deine Sitzung und Charakterverknüpfung erneut und kehrt zu den normalen Drei-Sekunden-Updates zurück, wenn der Stream nicht verfügbar ist. Benötigt einen Console-Schlüssel mit Lesezugriff auf Realtime Data und Players.
- **Season-Ziele zum Fraktionsansehen**: Mit `SEASON_REPUTATION_OBJECTIVES=true` können automatische Season-Pläne „Earn new faction reputation“ enthalten, unter Faction einsortiert. Es wird nur angeboten, wenn die Console bestätigt, dass das Ansehen zu deinem verknüpften Charakter gehört, und es zählt nur Ansehen, das nach Beginn der Verfolgung gewonnen wurde.
- **Erhebung zu Gilden- und Gruppenchat**: `npm run chat:survey` hört einige Minuten den Chat-Feed des Spiels ab und berichtet, wie Gilden- und Gruppennachrichten geleitet und aufgebaut sind, ohne Nachrichtentext, Namen oder IDs aufzuzeichnen. Das Teilen dieses Berichts ist der nächste Schritt, um Gilden- und Gruppenchat im Live Chat zu zeigen.

### Upgrade Notes

- Alles Neue ist aus, bis du es aktivierst: `CONSOLE_REALTIME_STREAM` und `SEASON_REPUTATION_OBJECTIVES` sind standardmäßig `false`. Die Sprachänderungen brauchen keine Einrichtung.

## [2.0.9] - 2026-12-01

### New Features

- **Ein Administratorbereich**: Gib einer oder mehreren Discord-Rollen mit `ADMINISTRATOR_DISCORD_ROLE_IDS` Administratorzugriff, und diese Mitglieder können `/admin` öffnen (über die Adresse; er steht nicht im Menü). Der Zugriff wird bei jeder Seite und Aktion erneut bei Discord geprüft, das Entziehen der Rolle wirkt also sofort. Alles, was Daten ändert, braucht zuerst eine kürzliche Anmeldung oder, sobald ein Administrator es aktiviert, einen Code aus einer Authenticator-App (mit zehn Einmal-Wiederherstellungscodes). Setze `ADMIN_REQUIRE_TWO_STEP=true`, um den App-Code zur Pflicht zu machen. Jeder Schritt steht im Audit-Log.
- **Hängende Solaris-Überweisungen reparieren**: Administratoren sehen jede unfertige Casino-Ein- oder -Auszahlung unter `/admin/transfers` und können eine mit unbekanntem Ausgang als **completed** oder **failed** abschließen, nachdem sie die Solaris des Spielers in der Console geprüft haben, mit Pflichtbegründung. Die Solaris einer fehlgeschlagenen Auszahlung gehen zurück in die Geldbörse. Nichts wird an das Spiel gesendet, und eine Überweisung kann nie zweimal abgeschlossen werden.
- **Zustandsübersicht und vollständigere Metriken**: `/admin/health` zeigt Anfrageraten und Fehler je Seite, Antwortzeiten von Console und Redis, Hintergrundjobs und Caches auf einen Blick. `/api/metrics` meldet jetzt auch Anfragen und Latenz je Route, Console-Aufrufe, Redis-Befehlszeiten und Jobläufe.
- **Geplante Redis-Backups**: Setze `REDIS_BACKUP_DIR`, und das Dashboard schreibt täglich ein komprimiertes Backup seines Redis mit Prüfsumme (`REDIS_BACKUP_INTERVAL_HOURS`, behält `REDIS_BACKUP_RETENTION`, Standard 14). Sitzungen, Caches und andere kurzlebige Daten werden ausgelassen. `npm run redis:backup` erstellt, listet, prüft und stellt Backups wieder her (zuerst ein Probelauf; es ergänzt nur fehlende Schlüssel, außer du gibst `--replace` an). Status und Dateien stehen unter `/admin/backups`.
- **Basis-Angebote können ablaufen, gemeldet und moderiert werden**: Setze `MARKETPLACE_LISTING_DAYS`, und Angebote verlassen den Katalog so viele Tage nach Veröffentlichung oder Erneuerung; Besitzer bekommen eine Woche vorher eine Erinnerung im Posteingang, und **Renew listing** stellt es wieder ein. Jedes Mitglied kann **Report listing**, was einen Moderationsfall öffnet, und Moderatoren und Administratoren können ein Angebot unter `/moderation/marketplace` mit einer für den Besitzer sichtbaren Begründung **Hide**, **Remove** oder **Restore**.
- **Roadmap-Einträgen folgen**: **Follow** einen Eintrag auf `/roadmap`, und du bekommst eine Meldung im Posteingang, wenn sich sein Status ändert, zum Beispiel auf Testing oder Released.
- **Die Solaris-Geldbörse aktualisiert sich live auf jedem Gerät**: Ein Einsatz, eine Auszahlung, Überweisung oder Aufladung aktualisiert jetzt binnen kurzer Zeit den Stand in jedem offenen Casino-Tab auf jedem angemeldeten Gerät. Gesendet wird nur ein Signal „etwas hat sich geändert“; jeder Tab lädt seinen eigenen Stand neu.
- **Gerätebenachrichtigungen**: Aktiviere **Device notifications** in den Posteingangseinstellungen, und neue Meldungen erscheinen als Systembenachrichtigungen auf diesem Handy oder Computer, auch wenn das Dashboard nicht offen ist. Sie folgt deinen stummgeschalteten Kategorien, Abklingzeiten und Ruhezeiten, sagt nur, in welcher Kategorie es Neues gibt (nie die Details), und stoppt, wenn das Gerät sich abmeldet. Der Serverbetreiber aktiviert es einmal mit `npm run push:keys`.
- **Den gesamten Live Chat durchsuchen und browserübergreifend stummschalten**: **Search all history** findet Nachrichten nach Name oder Text in allem, was das Dashboard für diese Karte noch speichert, jeweils 50 weiter zurück. Stummgeschaltete Absender werden jetzt in deinem Konto gespeichert, die Liste folgt dir also in jeden Browser, und der Server lässt sie in Verlauf, Suche und Live-Feed weg.
- **Discord-Erinnerungen für Gildenoperationen, Umfragen und Events**: Gildenleiter aktivieren sie unter **Operations → Discord reminders**: bis zu drei Erinnerungen vor jeder Operation (per DM an alle Angemeldeten oder in einem Kanal mit Erwähnung), Hinweise, wenn sich Zeit oder Treffpunkt einer Operation ändern oder sie abgesagt wird, sowie Eröffnung und Abschluss von Umfragen. Für ein Community-Event angemeldete Mitglieder bekommen vor dem Start eine DM (`EVENT_REMINDER_MINUTES`, Standard 60 und 10 Minuten). Der Arrakis-Bot sendet sie; das Dashboard kontaktiert Discord nie selbst.
- **Abwechslungsreichere Season-Pläne**: Automatische Season-Ziele merken sich jetzt deine letzten drei Seasons, sodass dieselben Arten seltener vorkommen, und die Vorgaben wachsen etwas, wenn du den Großteil des letzten Plans geschafft hast, oder schrumpfen, wenn du wenige geschafft hast.
- **Dein Kartenmarker gleitet**: Der Marker deines Charakters auf der Live-Karte bewegt sich jetzt flüssig zwischen Positionsmessungen statt zu springen und springt weiterhin direkt nach Teleport, Weltwechsel oder wenn du reduzierte Bewegung bevorzugst.
- **Releases werden vor der Installation geprüft**: Installer und automatischer Updater bestätigen jetzt anhand des signierten Build-Provenance-Eintrags von GitHub, dass ein Release-Archiv vom Release-Workflow dieses Repositorys auf `main` gebaut wurde, bevor sie es installieren, zusätzlich zur Prüfsumme. Ein Release ohne passenden signierten Eintrag wird abgelehnt. Setze `AUTO_UPDATE_ATTESTATION=off` nur, wenn dein Server die GitHub-API nicht erreicht.
- **Deutsch und Französisch**: Wähle **Deutsch** oder **Français** im neuen Menü **Language** im Seitenfuß. Navigation, Menüs und Seitenfuß sind übersetzt, und das Dashboard merkt sich die Wahl in deinem Konto. Ohne Wahl folgt es der Sprache deines Browsers. Funktionsseiten sind vorerst noch Englisch.

### Fixes

- **Das Spieleraktivitäts-Diagramm ist jetzt glatt**: Das Diagramm „Server rhythm“ im Portal sieht nicht mehr wie ein zackiger Barcode aus. Messwerte werden in 15-Minuten-Abschnitten gemittelt und als weiche Kurve mit leichter Füllung und dezenten Hilfslinien gezeichnet. Die Kurve biegt nie über oder unter die Werte, durch die sie läuft, Lücken in der Erfassung erscheinen weiterhin als Unterbrechungen, und **Peak** zeigt weiterhin den höchsten Einzelwert.

### Upgrade Notes

- Alles Neue ist aus oder harmlos, bis du es einrichtest. Optionale Einstellungen: `ADMINISTRATOR_DISCORD_ROLE_IDS` und `ADMIN_REQUIRE_TWO_STEP` für den Adminbereich, `REDIS_BACKUP_DIR` (plus `REDIS_BACKUP_INTERVAL_HOURS` und `REDIS_BACKUP_RETENTION`) für Backups, `MARKETPLACE_LISTING_DAYS` für den Ablauf von Angeboten und `EVENT_REMINDER_MINUTES` für Event-Erinnerungen (`0` schaltet sie ab).
- Gerätebenachrichtigungen: Führe einmal `npm run push:keys` aus und setze die ausgegebenen `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` (halte ihn geheim) und `WEB_PUSH_SUBJECT` (ein `mailto:`- oder `https:`-Kontakt). `APP_URL` muss die öffentliche HTTPS-Adresse sein.
- Discord-Erinnerungen brauchen den Bot in Version 2.0.9 oder neuer mit gesetzten `DASHBOARD_URL` und `DASHBOARD_API_TOKEN` (`BOT_API_TOKEN` des Dashboards).
- Die Build-Herkunft wird ab diesem Release geprüft (`AUTO_UPDATE_ATTESTATION=check`, der Standard). Updater und Installer müssen `api.github.com` erreichen, was sie zum Finden von Releases bereits tun.

## [2.0.7] - 2026-11-28

### New Features

- **Dashboard-Links sehen in Discord besser aus**: Ein Link zum Dashboard in Discord zeigt jetzt eine richtige Karte statt der schlichten Vorschau: Titel und Logo von Arrakis Control, eine kurze Beschreibung, was du tun kannst (3D-Live-Karten, deine Basen, ein Arbeitsbereich) und Buttons für **Sign in**, **Open the map** und **What's new**. Es nutzt Discords neue Komponenten-Linkvorschauen, und wer sie nicht anzeigen kann, bekommt weiterhin die normale Vorschau.
- **Metriken für Serverbetreiber**: Setze `METRICS_TOKEN` und richte Prometheus (oder einen anderen Scraper) auf `/api/metrics`, um Speicher, Laufzeit, Event-Loop-Verzögerung und die Wirksamkeit des gemeinsamen Caches des Dashboards zu verfolgen. Es ist aus, bis du den Token setzt, verlangt ihn bei jeder Anfrage und enthält nie Mitgliederdaten. Siehe `docs/administration/monitoring.md`.
- **Über die Roadmap abstimmen**: Angemeldete Mitglieder können jetzt für geplante und laufende Einträge auf `/roadmap` stimmen (je eine Stimme, erneutes Klicken nimmt sie zurück), und alle sehen die Stimmenzahl jedes Eintrags, sodass klar ist, was die Community am meisten will. Wer abgestimmt hat, wird nie angezeigt.
- **Installiere das Dashboard als App**: Chrome, Edge und Android können Arrakis Control jetzt aus der Adressleiste oder dem Menü installieren (**Install app** / **Add to Home Screen**), und Safari auf dem iPhone mit **Share → Add to Home Screen**. Es öffnet in eigenem Fenster mit dem Arrakis-Symbol und hat Verknüpfungen zur Live-Karte, deinem Posteingang und den Neuigkeiten. Nichts wird für die Offline-Nutzung gespeichert, es braucht also wie die Website eine Verbindung.
- **Suchen und Stummschalten im Live Chat**: Durchsuche die geladenen Nachrichten nach Name oder Text und schalte einen Absender stumm, um seine Nachrichten in diesem Browser auszublenden (jederzeit unter **Muted** aufhebbar). Stummschalten ändert nur, was du siehst: Nichts wird gelöscht, und andere Mitglieder sehen weiterhin alles.
- **Deine Solaris-Geldbörse bleibt über Tabs synchron**: Ein Einsatz, eine Auszahlung, Überweisung oder Aufladung in einem Tab aktualisiert jetzt sofort den Stand in deinen anderen offenen Tabs desselben Browsers, statt zu warten, bis du zurückwechselst. Zwischen den Tabs geht nur ein Signal „etwas hat sich geändert“; jeder lädt seinen Stand vom Server neu. Andere Geräte aktualisieren sich weiterhin, wenn du sie öffnest.
- **Signierte Releases zum Prüfen**: Jedes Release ab 2.0.7 trägt eine signierte Build-Provenance-Bescheinigung für Archiv, Manifest und Egg, sodass du mit `gh attestation verify <file> --repo RealXKenny/Arrakis-Control-Dashboard` bestätigen kannst, dass ein Download aus dem Release-Workflow dieses Repositorys stammt. Installer und automatischer Updater nutzen vorerst weiterhin die Prüfsumme.
- **Redis Cluster wird bei jeder Änderung getestet**: Die komplette Redis-Integrationssuite läuft jetzt bei jedem Pull Request auch gegen einen Redis Cluster mit sechs Knoten und muss vor einem Release bestehen, mit auf eine exakte Version gepinntem Redis-Image. Cluster-Deployments bekommen dieselbe Abdeckung wie ein einzelner Redis-Server.

### Fixes

- **Die Konsole wird beim Start wieder geleert und liest sich wie die des Bots**: Das Dashboard leert jetzt die Konsole und zeigt zuerst das Banner von Arrakis Control, genau wie der Bot, sodass ein Neustart mit sauberem Bildschirm beginnt. Jede Zeile hat einen Zeitstempel, ein Level und eine farbige Kategorie: Die eigenen Zeilen des Dashboards werden nicht mehr in ein zweites `NEXT`-Präfix gepackt (das den Zeitstempel verdoppelte und Detailzeilen abtrennte), und das Startbanner von Next.js ist zu einer Zeile `STARTUP` zusammengefasst („Next.js 16.4.6 ready in 312ms“). Alles andere, was Next.js ausgibt, erscheint weiterhin unter eigener Kategorie `NEXT`.

### Upgrade Notes

- Die Discord-Karte braucht `APP_URL` auf der öffentlichen Adresse des Dashboards (ist schon gesetzt, wenn die Anmeldung funktioniert); ohne zeigt Discord die normale Vorschau. Discord behält eine Vorschau etwa 30 Minuten, ein vor dem Update geposteter Link kann also bis dahin die alte zeigen.
- Optional: Setze `METRICS_TOKEN` (mindestens 32 zufällige Zeichen), um `/api/metrics` zu aktivieren.
- Nichts einzurichten. Wie beim Bot wird die Konsole nur in einem Terminal oder Pterodactyl-Container geleert, nie wenn die Ausgabe umgeleitet wird oder `NO_COLOR` / `LOG_COLOR=never` gesetzt ist. Vor dem Neustart ausgegebene Update-Zeilen werden dabei mitgeleert.

## [2.0.6] - 2026-11-28

### New Features

- **Sieh, wo du angemeldet bist**: Eine neue Seite **Signed-in devices** (Personal → Privacy und im Kontomenü) listet jeden Browser und jede App, die in deinem Konto angemeldet sind, mit grobem Namen wie „Firefox on Windows“, Anmeldezeitpunkt und letzter Nutzung. **Sign out** beendet ein Gerät, das du nicht erkennst, und **Sign out everywhere** (gib zur Bestätigung `SIGN OUT EVERYWHERE` ein) beendet alle Anmeldungen auf einmal, auch die aktuelle. Gespeichert werden nur dieser grobe Gerätename und die Zeiten: keine IP-Adresse und kein Standort.
- **Fortschritt in deinen persönlichen Daten**: Die Seite **Personal data** enthält jetzt deinen Fortschrittsplaner (Ziele, Forschungs- und Rezeptlisten, Skill-Builds, Reise-Pins, Checkliste und Notizbuch) und dein Beobachtungstagebuch, sodass du sie mit deinen übrigen Daten exportieren oder löschen kannst. Beide gehören zu deinem aktuell verknüpften Charakter; ist keiner verknüpft oder kann die Verknüpfung gerade nicht bestätigt werden, erscheinen sie als nicht verfügbar, und nichts wird gelesen oder geändert.

### Upgrade Notes

- Nichts einzurichten. Vor 2.0.6 erfolgte Anmeldungen erscheinen in der Geräteliste, sobald sie wieder genutzt werden; **Sign out everywhere** beendet sie ebenfalls.

## [2.0.5] - 2026-11-27

### New Features

- **Wöchentliche Solaris-Rangliste mit Preisen**: Ein neuer Tab **This week** auf `/solaris` ordnet Charaktere danach, wie viele Solaris sie seit Montag 00:00 UTC verdient haben, sodass alle jede Woche eine neue Chance haben. Sie läuft von selbst: Die Tafel wird alle paar Minuten erfasst, die Woche schließt automatisch, und die Sieger der letzten Woche werden gezeigt. Setze `SOLARIS_WEEKLY_PRIZES` (zum Beispiel `500000,250000,100000`), um die Spitzenplätze zu bezahlen; Sieger holen ihren Preis auf der Seite mit **Collect prize** ab, während sie ausgeloggt sind, mit derselben geprüften Solaris-Zahlung wie im Casino (nie doppelt gezahlt, nie erneut gesendet, wenn das Spiel nicht bestätigt). Preise sind aus, bis du die Beträge setzt.
- **Gebankte Solari in der Solaris-Rangliste**: Die Summe eines Charakters ist jetzt sein Bankguthaben Solari Credit („Personal reserves“ auf der Charakter-Seite) plus die mitgeführten Solaris-Münzen, und die Tabelle zeigt Bank, Münzen und Gesamt.

### Fixes

- **Nahbereichs-Chat wird so aufgegriffen, wie das Spiel ihn sendet**: Das Spiel leitet ihn an `chat.proximity` um, und die Chat Bridge zapft jetzt den `chat.intercept`-Feed des Brokers über einen privaten Headers-Exchange an, der nur Kopien für `chat.proximity` durchlässt, sodass Flüstern, Gilden- und Gruppenchat nie beim Dashboard ankommen. Er erscheint unter einem neuen reinen Lese-Ziel **Proximity (nearby)** im Live Chat, jede Nachricht wird einmal gespeichert, und der Sprecher stammt vom Broker-authentifizierten Benutzer. Aktiviere ihn mit `CHAT_PROXIMITY_ENABLED=true`.
- **Die Solaris-Rangliste zeigte 0 Charaktere**: Sie suchte nach einer `player_id` in der Spielerliste der Console, die die Charakter-ID aber `actor_id` nennt, sodass jeder Charakter übersprungen und eine leere Tafel gecacht wurde. Sie liest jetzt die richtige ID, und eine Spielerliste ohne nutzbare IDs wird abgelehnt statt als leere Tafel gecacht.
- **Eine veraltete Solaris-Tafel wird jetzt beim Öffnen der Seite aktualisiert**, und die Seite schaut jede Minute nach, bis die neuen Zahlen da sind, statt auf einem alten Stand zu bleiben.

### Upgrade Notes

- **Nahbereichs-Chat braucht neue RabbitMQ-Berechtigungen**: Der Chat-Benutzer braucht configure, write und read auf `arrakis-chat-filter-.*` und read auf `chat.intercept`. Der Befehl steht unter „Proximity chat“ in `docs/features/live-chat.md`. Ohne sie funktioniert der Kartenchat weiter, und die Brücke protokolliert, welcher Schritt abgelehnt wurde.
- Optional: Setze `SOLARIS_WEEKLY_PRIZES`, um wöchentliche Preise zu aktivieren. Zum Auszahlen braucht der Console-API-Schlüssel Schreibzugriff auf Spieler und eine HTTPS-Adresse der Console, wie die Lieferung der Season-Belohnungen. Die erste Woche beginnt zu zählen, sobald 2.0.5 läuft.

## [2.0.4] - 2026-11-27

### New Features

- **Nahbereichs-Chat im Live Chat**: Setze `CHAT_PROXIMITY_ENABLED=true`, und in der Nähe gehörter Spielchat auf deinen Chat-Servern erscheint im Live Chat mit einem Proximity-Badge. Er ist nur lesbar und standardmäßig aus; Flüstern, Gilden- und Gruppenchat werden nie gezeigt. Ob dein Spiel den Nahbereichs-Chat über RabbitMQ sendet, muss noch live geprüft werden (die Chatbrücke des Bots protokolliert, welche Chat-Typen sie sieht).

### Fixes

- **Der 2.0.3-Changelog des Dashboards wurde nie in Discord gepostet**: Der Bot postet Dashboard-Releases aus dem veröffentlichten Changelog des Dashboards (`docs/changelog/dashboard.md`), und 2.0.3 fehlte darin. Er ist jetzt ergänzt, sodass der Bot die 2.0.3-Hinweise postet, sobald diese Version läuft, und ein Test stellt sicher, dass jedes Release eigene Hinweise hat.
- **Updates bleiben nicht mehr beim Warten auf eine Bereit-Zeile hängen**: Der Update-Supervisor wartete ewig auf die Bereit-Zeile einer neuen Version. Ein Dashboard, das von 2.0.1 auf 2.0.2 ging (das sie nie ausgab), lief weiter, suchte aber nicht mehr nach Updates. Eine Version, die ihre Bereit-Zeile nach dem Doppelten von `AUTO_UPDATE_HEALTH_SECONDS` nicht ausgegeben hat, wird jetzt zurückgerollt. Der Updater wird mit dem Bot geteilt.

### Upgrade Notes

- Ein Dashboard, das von 2.0.1 auf 2.0.2 aktualisiert hat, wartet vielleicht noch auf diese Bereit-Zeile und aktualisiert sich nicht. Starte den Dashboard-Server einmal neu: Er kehrt zu 2.0.1 zurück und installiert dann das neueste Release.

## [2.0.3] - 2026-11-27

### New Features

- **Solaris-Rangliste** (`/solaris`, unter Community neben der Dungeon-Rangliste): Charaktere nach ihren Solaris geordnet, mit Kennzahlen (geordnete Charaktere, Solaris im Bestand, reichster, Median), Namenssuche und deinem eigenen Rang. Die Guthaben kommen aus den Spieler-Routen der Console in einer über den Redis-Cache geteilten Aktualisierung alle 10 Minuten, nie eine je Betrachter, und nur Charakternamen und Guthaben erreichen den Browser. Nicht lesbare Guthaben werden ausgelassen und gezählt, statt als null angezeigt zu werden.
- **Unwrapped** (`/unwrapped`, unter Community): der Jahresrückblick als wischbare Karten, ein Satz für den Server (ausgelieferte Releases, größtes Release, Dungeon-Läufe und schnellste Bestzeit, gehaltene Solaris, veröffentlichte Roadmap-Einträge) und einer für dich (deine Dungeon- und Serverrekorde, dein Solaris-Rang und, falls dein Fortschrittstagebuch mitschreibt, die gewonnenen Level und Erfahrung). Es nutzt nur Daten, die das Dashboard schon speichert: Eine Karte ohne Inhalt wird weggelassen statt als null gezeigt, und Allzeit- oder Jetzt-Werte sind auf der Karte so gekennzeichnet.

### Fixes

- **Updates brechen nicht mehr an `package-lock.json` ab**: npm schreibt die Lockfile von selbst neu (zum Beispiel bei einer Egg-Neuinstallation), und der Updater nannte das eine lokale Änderung und verweigerte das Update. Der mit dem Bot geteilte Updater ersetzt jetzt immer `package-lock.json` und `npm-shrinkwrap.json` durch die Kopie des Releases. Von dir bearbeitete Dateien sind wie bisher geschützt.
- **Der Start wird erkannt**: Das Dashboard gab nie die Zeile `Arrakis Control Dashboard is listening` aus, auf die der Health-Check des Update-Supervisors und das Pterodactyl-Egg warten, sodass das Panel auf „Starting“ bleiben konnte und ein installiertes Update nie als gesund bestätigt wurde. Die Bereit-Zeile des Launchers sagt jetzt genau das.
- **Jede Konsolenzeile behält das gemeinsame Layout**: Die eigenen Startzeilen von Next.js und die Meldungen des Launchers (inklusive Migrationshinweise zu `.env`) werden im selben Stil unter `NEXT` und `STARTUP` ausgegeben, eine Nachricht länger als die Konsole (120 Spalten in Pterodactyl) geht in eingerückten Zeilen unter ihrem Bereich weiter, statt unter den Zeitstempel umzubrechen, und Bereiche länger als die 12-Zeichen-Spalte drucken einen Kurznamen.

### Upgrade Notes

- Ein Server, der mit `Conflict: package-lock.json` auf 2.0.1 festhängt, läuft noch mit dem alten Updater. Lösche `package-lock.json` im Dateimanager des Panels und starte einmal neu; das Update installiert dann das neueste Release.

## [2.0.2] - 2026-11-27

### New Features

- **Sofort-Updates**: Dashboard und Bot können jetzt ein neues Release innerhalb von etwa 30 Sekunden nach Veröffentlichung installieren, statt auf die nächste geplante Prüfung zu warten. Füge in beiden Repositories einen GitHub-Webhook für Release-Events hinzu, der auf `/api/v2/updates/github` zeigt und mit `UPDATE_WEBHOOK_SECRET` signiert ist; das Dashboard prüft die Signatur und merkt sich die neue Version, und die Update-Supervisoren von Dashboard und Bot (`AUTO_UPDATE_SIGNAL_URL`) sehen alle `AUTO_UPDATE_SIGNAL_SECONDS` nach. Der Vermerk startet nur eine Prüfung früher: Das Release wird weiterhin von GitHub geholt und Datei für Datei verifiziert, und Kanal, Pin, Wartungsfenster, übersprungene Versionen und Rollback gelten weiterhin. Die geplante Prüfung bleibt als Rückfall an.
- **Highlights der Dungeon-Rangliste**: eine Reihe von Kennzahlen (Dungeons mit Rekord, gezählte Läufe, schnellste Bestzeit, meistgelaufen) und die Charaktere mit den meisten Serverrekorden.
- **Filter nach Gruppengröße** in den Tabs für Rekorde und Persönliches: Solo, Duo oder Gruppe (3+).
- **Abstand zum Serverrekord**: Letzte Läufe und persönliche Bestzeiten zeigen ein Badge „Server record“ oder wie weit sie hinter dem Rekord liegen, und der persönliche Tab zählt deine Serverrekorde.

### Fixes

- **Einen 2.0.0-Server auf automatische Updates umstellen**: Eine 2.0.0-Installation hat keinen Updater, und ihrer `package.json` fehlen die Release-Einstellungen, die der Updater liest, sodass sie sich nie selbst aktualisieren konnte. Eine Neuinstallation über das Panel fügt jetzt nur die verifizierten Updater-Dateien und `.arrakis/bootstrap.json` (die Release-Einstellungen) hinzu, ändert keine vorhandene Datei und gibt den zu setzenden Startbefehl aus. Der Updater installiert dann beim nächsten Start das neueste Release und behält `.env`, Zertifikate und deine eigenen Dateien.

### Upgrade Notes

- Auf einem Server, der noch auf 2.0.0 läuft: Sichere Redis, importiere das neue Egg, wähle **Reinstall Server**, setze dann unter **Admin → Servers → Startup** den Startbefehl auf `cd /home/container && exec node scripts/deployment/updater/supervisor.mjs` und starte neu. Das Importieren eines Eggs ändert den Startbefehl eines vorhandenen Servers nicht. Die Schritte stehen in `docs/deployment/automatic-updates.md`.
- Server, die schon auf 2.0.1 mit Updater laufen, aktualisieren sich selbst.
- Für Sofort-Updates setze `UPDATE_WEBHOOK_SECRET` (32 Zeichen oder mehr) im Dashboard, füge beiden GitHub-Repositories einen Webhook mit der Payload-URL `https://<your dashboard>/api/v2/updates/github`, Content-Type `application/json`, demselben Secret und nur dem Event **Releases** hinzu und setze dann beim Bot `AUTO_UPDATE_SIGNAL_URL=https://<your dashboard>/api/v2/updates/signal`. Ohne diese behalten Updates ihren üblichen Zeitplan. Die Schritte stehen in `docs/deployment/automatic-updates.md`.

## [2.0.1] - 2026-11-26

### New Features

- **Dungeon-Rangliste** (`/dungeons`, unter Community): der schnellste Lauf für jeden Dungeon und Schwierigkeitsgrad, letzte Läufe mit Filtern nach Dungeon und Schwierigkeit und Seitenblättern sowie deine persönlichen Bestzeiten deines verknüpften Charakters. Sie liest nur die dokumentierten Endpunkte `/api/dungeons/leaderboard` und `/api/dungeons/runs` der Console, zeigt, wann die Daten zuletzt aktualisiert wurden, aktualisiert automatisch bei sichtbarer Seite und behält den letzten guten Stand mit klarem Label „Cached“, wenn die Console nicht erreichbar ist. Gruppenmitglieder, die ihren Charakter gelöscht haben, bleiben ohne Namen.
- **Öffentliche Roadmap** (`/roadmap`): geplante, laufende, getestete und veröffentlichte Arbeit aus beiden Arrakis-Control-Repositories. Nur Issues mit dem Label `roadmap` erscheinen; alles mit Label security, private, internal, confidential oder embargoed nie, Pull Requests sind ausgeschlossen, und eine Zielversion oder ein Fälligkeitsdatum wird nur gezeigt, wenn ein Maintainer sie am Milestone des Issues gesetzt hat.
- **Automatische Updates für Pterodactyl**: Das Egg startet jetzt einen Update-Supervisor, der verifizierte Releases beim Start und nach Zeitplan installiert (Kanal stable oder prerelease, feste Version, Intervall, optionales UTC-Wartungsfenster, optionaler Token nur mit Lesezugriff). Jede Datei wird gegen die Prüfsumme des Releases, den GitHub-Digest und ein neues Manifest je Datei geprüft; das Release wird in einem Staging-Ordner gebaut, bevor das Dashboard gestoppt wird; von dir geänderte oder hinzugefügte Dateien werden nie überschrieben, und eine nicht startende Version wird zurückgerollt und übersprungen.

### Improvements

- Ein zentraler Redis-Cache stützt jetzt die für alle geteilten Console-Lesezugriffe (Kartenebenen, Online-Zahl, Spielersummen, Neustart-Verlauf, Gegenstandskatalog, Interessenpunkte der Hubs, Dungeon-Rekorde und Roadmap): eine Upstream-Anfrage pro Aktualisierung, egal wie viele zusehen, Hintergrundaktualisierung veralteter Daten, letzter guter Stand bei Ausfällen, verteilte Refresh-Sperren über Instanzen, versionierte und validierte Einträge und Redis-Cluster-Unterstützung. Sicherheitsrelevante Vorgänge nutzen nie gecachte Daten. Siehe `docs/architecture/caching.md`.
- Lesezugriffe auf die Dune Console haben jetzt ein konfigurierbares Zeitlimit (`DUNE_API_TIMEOUT_MS`, standardmäßig 20 Sekunden; die Statusprüfung bleibt bei höchstens 10 Sekunden), bis zu zwei Wiederholungen mit Jitter, die `Retry-After` beachten, und einen Circuit Breaker, der bei Ausfällen schnell abbricht. Schreibzugriffe werden nie wiederholt.
- Die Warnung `Provider network failure … /api/server/status duration ms=5001` ist weg: einzelne behebbare Fehler werden auf DEBUG protokolliert, ein anhaltender Ausfall erzeugt eine Warnung (plus höchstens alle zehn Minuten eine kurze Zusammenfassung) und die Wiederherstellung eine Info-Zeile. Vor fehlgeschlagenen Schreibzugriffen wird weiterhin gewarnt.
- Seiten, die im Hintergrund aktualisieren, pausieren, solange der Tab verborgen ist, und laden keine vom Server bereits gerenderten Daten mehr neu.
- Das Pterodactyl-Egg bietet jetzt jede Anwendungseinstellung an (Live Chat, RabbitMQ-TLS, Casino, Poker-Activity, Event-Prüfer, Console-Zeitlimit, Dungeon- und Roadmap-Einstellungen) und verbirgt RabbitMQ- und GitHub-Zugangsdaten vor Panel-Nutzern. Tests halten Egg, `.env.example` und Umgebungsschema synchron.

- Redis-Verbindungsprobleme werden jetzt mit Ursache protokolliert, etwa `ECONNREFUSED`, `ETIMEDOUT` oder `WRONGPASS`: eine Warnung beim Verbindungsabbruch und eine Info-Zeile bei der Wiederherstellung, statt Stille. Warnungen wie „Community event announcements are temporarily unavailable“ und „Population sample unavailable“ enthalten jetzt ebenfalls diese Ursache. Verbindungszeichenfolgen werden aus diesen Meldungen entfernt.
- Das Starten des Dashboards ohne Produktions-Build stoppt jetzt mit einer klaren Meldung, `npm run build` auszuführen (oder den Pterodactyl-Server neu zu bauen), statt mit einem Next.js-Fehler.
- Abhängigkeits-Updates: Next.js 16.4.6, React 19.3.1, amqplib 2.4.2 sowie Patch-Releases von Vitest, Playwright, Tailwind CSS, Prettier und der Next.js-ESLint-Konfiguration.
- Code-Aufräumen ohne Verhaltensänderung: ungenutzten Code entfernt (einen alten Discord-Anmeldeaustausch, ungenutzte Helfer für Fahrzeuge, Markt und Basen und nur für Tests gedachte Hooks, die nichts aufrief), Werte, die nur in ihrer Datei genutzt werden, nicht mehr exportiert und zwei ungenutzte Pakete entfernt, `@fontsource/jetbrains-mono` (die Schrift ist lokal gebündelt) und `@types/amqplib` (amqplib bringt eigene Typen mit).
- Hintergrund-Timer und Event-Listener übergeben keine Promises mehr an Callbacks, die sie ignorieren, und der Release-Workflow startet nur bei CI-Läufen auf `main`, sodass Pushes zu Pull Requests und Release-Branches keinen übersprungenen Release-Lauf mehr erzeugen.

### Fixes

- Automatische Seasons sortieren die generierten Ziele jedes Mitglieds jetzt in die Kategorie ein, in der das Spiel sie verfolgt: XP- und Levelziele unter Levels, Story unter Story, Verträge unter Side quests, Codex-Einträge unter Exploration und andere Reiseziele unter Achievements. Vorher lagen alle 100 unter Achievements, und die anderen Karten zeigten „0/0 No objectives configured“. Von einer Season nicht genutzte Kategorien werden ausgeblendet; Faction bleibt ausgeblendet, weil Fraktionsansehen kein verifizierter Spielnachweis ist.
- Die Synchronisierung des Season-Fortschritts bricht nicht mehr endgültig mit dem JSON-Fehler `Unexpected token '<'` ab, wenn ein Proxy oder neu startender Server mit einer Webseite, einem Timeout oder Ratenlimit antwortet. Sie erklärt, was passiert ist, zeigt den HTTP-Status und versucht es automatisch nach 30 Sekunden, dann 1, 2 und bis zu 5 Minuten erneut. Eindeutige Ablehnungen, etwa ein fehlender verknüpfter Charakter, stoppen weiterhin mit Begründung.
- Fehlende oder nicht ladende Gildenlogos fallen jetzt auf der Gildenseite und im Gildenverzeichnis auf die Gildeninitialen zurück, auch wenn das Bild vor Abschluss des Seitenladens fehlschlug, statt ein kaputtes Bild zu zeigen.

### Upgrade Notes

- Aus einem älteren Egg erstellte Pterodactyl-Server starten das Dashboard weiterhin direkt. Für automatische Updates importiere das neue Egg (oder ändere den Startbefehl auf `node scripts/deployment/updater/supervisor.mjs`) wie in `docs/deployment/automatic-updates.md` beschrieben. **Reinstall** überschreibt keine vorhandene Installation mehr.
- Neue optionale Einstellungen: `DUNE_API_TIMEOUT_MS`, `DUNGEON_LEADERBOARD_REFRESH_SECONDS`, `ROADMAP_REPOSITORIES`, `ROADMAP_LABEL`, `ROADMAP_REFRESH_SECONDS`, `ROADMAP_GITHUB_TOKEN` und die `AUTO_UPDATE_*`-Einstellungen. Alle haben sichere Standardwerte.

## [2.0.0] - 2026-11-25

### New Features

- Arrakis Hold'em: optionales Texas Hold'em mit Spielgeld, das Mitglieder als Discord-Activity öffnen, gestartet aus Discord oder mit dem Bot-Befehl `/poker`. Bis zu vier Spieler pro Lobby, mit optionalen KI-Spielern für alle, die keine zweite Person finden. Chips sind nie Solaris. Aus, sofern nicht `POKER_ACTIVITY_ENABLED=true`.
- Eigene Seiten für Arrakeen und Harko Village zeigen Spielkartenbilder mit ungefähren Markern verknüpfter Charaktere.
- Arrakeen enthält filterbare, ungefähr ausgerichtete Community-Marker für Orte, Dienste und Verträge mit per Tastatur bedienbarer Liste.
- Arrakeen nutzt kategoriespezifische Kartenmarker-Symbole aus dem bereitgestellten Atlas.
- Die Karten von Arrakeen und Harko Village lassen sich wie Hagga Basin zum Verschieben ziehen und mit den Buttons oder dem Mausrad zoomen.

- Harko Village zeigt jetzt die Interessenpunkte der Console (Händler, CHOAM Exchange, Bank, Imperial Consulate, Hausvertreter) als Kartenmarker und kann den verknüpften Charakter platzieren.
- Die Community-Marker in Arrakeen wurden an den Kartensymbolen im Spiel und gemessenen Positionen neu ausgerichtet, die typische Abweichung sinkt von etwa 8 m auf etwa 4 m.
- Live-Karten können eine frische, eindeutige abgeleitete Agentenposition für den verknüpften Charakter nutzen und fallen auf Console-Positionen zurück, wenn Echtzeitdaten fehlen.
- Das Server-Rhythmus-Panel im Portal kann sieben Tage beobachteter Gesamtbevölkerung nach lokalem Wochentag und Stunde zeigen, mit Stichprobenzahlen und Zuständen für fehlende Daten.
- Service status zeigt die aktive Neustart-Warteschlange der Console mit serverkorrigierten Countdowns und explizitem Nicht-verfügbar-Zustand. Tägliche und IP-Wechsel-Neustartpläne sind in dieser Warteschlange nicht enthalten.
- Service status zeigt, sofern verfügbar, die letzten Neustarteinträge der Console, ohne Neustarts als bestätigte Störungen zu behandeln oder Ursachen zu erfinden.
- Mitglieder mit separat konfigurierter Backup-Viewer-Rolle sehen bereinigten Status geplanter System-Backups und Datenbank-/System-Inventare. Ein vorhandenes Archiv ist kein Beweis für Erfolg oder Wiederherstellungsprobe; Ergebnisse je Archiv und Nachweise von Wiederherstellungsproben sind weiterhin nicht verfügbar.
- Service status enthält einen optionalen schreibgeschützten Bericht über 13 Server-, Neustart-, Bevölkerungs- und Backup-Fähigkeiten, mit Zuständen für Berechtigung, nicht unterstützt, Ausfall und Ratenlimit sowie prozesslokalen veralteten Zeitstempeln des letzten Erfolgs.
- Ein Community-Kalender führt geplante veröffentlichte Events, verifizierte persönliche Gildenanmeldungen und aktive Neustarts in der Warteschlange in Agenda-, Wochen- und Monatsansichten in lokaler Zeit zusammen; fehlende Quellen bleiben sichtbar.
- Service status speichert sieben Tage bereinigter Zustandsbeobachtungen und trennt beobachtete Einschränkungen, Ausfälle und Erholung vom bestätigten Neustartverlauf. Der umsetzbare Posteingang bekommt Kategorien für geplante Events und Neustarts in der Warteschlange mit Benachrichtigungseinstellungen je Konto.
- Community-Events unterstützen private Anmeldung und Abmeldung mit begrenzten Teilnehmerplätzen und Wartelisten, atomarem Schutz des letzten Platzes und automatischem Nachrücken sowie Kalender- und Posteingangskontext zum eigenen Status.
- Event-Galerien nehmen vom Besitzer verwaltete Beweiseinreichungen mit validierten Bildern, berechtigungsbewusster Prüfung und separat bestätigten Jury-Ergebnissen unter einer eigenen Discord-Rolle für Event-Prüfer an.
- Spielerhilfe bringt kategorisierte Hilfsanfragen, Verfügbarkeit von Freiwilligen und atomares Matching, vollständige Auftragsabläufe, privaten Chat der Beteiligten, Missbrauchsmeldungen und Posteingangsmeldungen zu aktiven Aufträgen.
- Ein Moderatorenbereich mit minimalen Rechten prüft direkte Spielermeldungen und Beweis-Snapshots zu Hilfsmissbrauch mit Zuweisung, Filter/Suche, Entscheidungen, Abschluss, begrenztem Verlauf und frischer Prüfung der Moderatorenrolle.
- Navigation neu geordnet: Das Menü More ist weg. Alles sitzt jetzt in der oberen Reihe als Kategorien (Assets, Bases, Guilds, Casino, Community und Personal), und jedes Dropdown nutzt dasselbe Panel im Basen-Stil mit Einführungskarte und betitelten Gruppen. Bei schmaleren Desktop-Breiten steht die Reihe in eigener Zeile, statt Ziele zu verbergen.
- Flottenwerkzeuge bei den Fahrzeugen: ein Wartungsposteingang, sortiert nach Treibstoff und schwächstem Bauteil, private Spitznamen und Tags, Bauteilvergleich nebeneinander, ein Frachtplaner für Fahrten und eine Ortung des zuletzt gesehenen Fahrzeugs, alles aus berechtigungsgeprüften Messwerten mit ausdrücklich gekennzeichneten Unbekannten.
- Seite Expeditions: private Kartenlesezeichen, gespeicherte Routen mit Luftlinien-Schätzungen, ein Erkundungstagebuch, eine Abfahrtscheckliste für die Deep Desert mit dem gemeldeten Coriolis-Zyklus und optionale ablaufende Rettungsanfragen, geteilt über nicht gelistete Mitgliederlinks.
- Werkzeuge für Basisunterhalt unter `/upkeep`: ein Basispflege-Posteingang mit eigenen Warnschwellen für Wasser und Generator, Diagramme des beobachteten Wasserverbrauchs mit sichtbaren Lücken, Mindestbestände je Basis, private Behälter-Aliasse und -Zonen, Inspektionschecklisten, wiederkehrende Wartungserinnerungen, eine private Blueprint-Versionsbibliothek mit Vergleichen und Umzugschecklisten. Unbekannte Werte bleiben unbekannt, und nichts führt eine Spielaktion aus.
- Der universelle Gegenstandsfinder durchsucht deinen berechtigten Rucksack, Basisbehälter und Fahrzeugfracht mit Rechteprüfung, und private angeheftete Gegenstandszähler verfolgen die Stapel, die dir wichtig sind.
- Storage bekommt einen privaten Ausrüstungsplaner: gespeicherte Loadouts zum Ernten, Kämpfen, Bauen und Erkunden mit Bereitschaftsprüfungen und Nachschub-Checklisten, Ausrüstungsvergleich nebeneinander, eine Verschleiß-Beobachtungsliste mit eigenen Schwellen, wiederverwendbare Inventarfilter, Lagervorschläge aus deinen Behälterbeschriftungen und verifizierten freien Plätzen und den beobachteten Verlauf der Inventaränderungen aus von dir aufgezeichneten Snapshots.
- Ein privater Marktplaner bringt güteklassenspezifische Beobachtungslisten mit Preisalarmen und Abklingzeiten, Diagramme beobachteter Preise, einen Warenkorb mit Schätzungen zu Listenkosten und Fehlmengen, Projekt-Einkaufslisten im Vergleich zu deinem Lager, einen Budgetcheck gegen dein schreibgeschütztes Solaris-Guthaben, gespeicherte Filter und letzte Suchen, Spieler- gegen Brokerpreise sowie abgeschlossene Aufträge und eigentumsgeprüfte Verkäufe, wo die Console sie erfasst.
- Anpassbare Portal-Widgets mit kompakter persönlicher Ansicht, gespeicherten Aktivitätsansichten für verschiedene Tätigkeiten und einem Console-Standard-Theme mit 66 zusätzlichen Themes und eigenem Farbstudio.
- Einheitlicher umsetzbarer Posteingang für Bedarf an Gütern, Nachfragen zur Versorgung und Briefings zu Operationen, mit Benachrichtigungseinstellungen je Funktion, Ruhezeiten, Abklingzeiten und Snooze.
- Ein privater Fortschrittsplaner für deinen verknüpften Charakter: ans Portal geheftete Ziele, Sparziele für Fraktion und Solari, Skill-Builds im Vergleich mit verifizierten Rängen, Checklisten für Forschung und Rezepte, angeheftete Reiseziele, ein optionales Beobachtungstagebuch, ein Notizbuch und ein Briefing für die Rückkehr ins Spiel.
- Private persönliche Aufgaben und Ziele, verknüpft mit Gegenständen, Fahrzeugen, Basen und Projekten, und ein Datenschutzzentrum für freiwilliges Teilen von Profil, Standort, Handwerk und Versorgung mit widerrufbaren Links.
- Schnellaktionen für unterwegs, eine berechtigungsgeprüfte Befehlspalette per Tastatur (Ctrl oder Command + K) sowie Anzeigen für Aktualität und Ausfälle mit ausdrücklichen Zeitstempeln des letzten Erfolgs auf Monitoring-Panels.
- Export und Löschung persönlicher Daten für vom Dashboard gehaltene Notizen, Pläne und aufbewahrte Snapshots.
- Gildenprojekte und Handwerk: vom Leiter festgelegte Baubudgets mit Meilensteinen und Verantwortlichen, Ressourcenanfragen bei Engpässen mit einem Klick ohne Duplikate, freiwillig geteilte Vorräte mit reinen Planungsreservierungen, Beschaffungsaufträge, ein geprüftes Beitragsjournal mit Korrekturverlauf, getrennte Kostenübersichten für beobachtete Schätzung/manuell/geliefert, ein freiwilliges Handwerksverzeichnis und eine Auftragsschlange mit vom Auftraggeber bestätigten Übergabebelegen.
- Private Werkzeuge zur Gildenzusammenarbeit: Schwarzes Brett, Operationsplaner mit Rollenanmeldungen, Ressourcenanfragen mit Lieferverfolgung, geteiltes Basisverzeichnis, Onboarding für Rekruten und Gildenumfragen mit Abstimmung durch verifizierte Charaktere.
- Gildenoperationen bekommen Wartelisten mit ausdrücklichen Platzeinladungen, selbst gemeldete Bereitschaftskarten, rollenspezifische Briefings, private Wegpunkte mit Verbindung zur Live-Karte, Konvoipläne und Nachberichte mit Screenshots und geprüften Folgeaufgaben. Ein neuer Tab Logistics ergänzt wiederkehrende Operationsvorlagen, eine zeitzonenbewusste Verfügbarkeitstafel, Flottenbuchungen für vom Besitzer freigegebene Fahrzeuge mit Konfliktprüfung und Landsraad-Kampagnenziele, verknüpft mit den vom Server gemeldeten Zielen.
- Community-Seasons bieten einen Belohnungspfad mit 100 Leveln, servergeprüften Fortschritt und dauerhafte Profil-Kosmetik.
- Automatische Seasons nutzen jetzt deterministische persönliche Pläne aus einer unveränderlichen Ausgangsbasis bei der Anmeldung. Ziele beruhen nur auf verifizierten Spieldaten, wiederholen oder würfeln sich nie neu, sind nie durch vorhandenen Fortschritt sofort erfüllt und melden Einschränkungen, statt Unmögliches zu versprechen. Charaktere mit Level 200 bekommen nur Reiseziele.
- Acht rotierende Season-Themen bestimmen Season-Namen, Untertitel, Beschreibungen und Belohnungsschwerpunkt, ohne sich innerhalb eines Zyklus zu wiederholen.
- Kataloggestützte Belohnungswirtschaft: Jedes der 100 Level trägt ein Belohnungspaket aus Gegenständen, Solaris und House Credits, erzeugt aus dem Gegenstandskatalog der Console innerhalb von Budgets je Level, je Season und je Währung. Entwickler-, Quest-, berechtigungsgesteuerte und unklassifizierte Gegenstände sind ausgeschlossen, und unsichere Pläne werden vor der Veröffentlichung abgelehnt.
- Manuelles **Claim Reward** und **Claim All Available** liefern Belohnungen direkt ohne Admin-Freigabe: serverseitige Prüfung von Level, Eigentum, Charakterbindung und Offline-Status, dauerhafte Abholdatensätze auf Bauteilebene, ein gespeicherter Sendevermerk vor jedem Spielaufruf, exakte Prüfung von Guthaben und Quittung und kein erneutes Senden unsicherer oder unterbrochener Lieferungen. Abholungen bleiben nach Season-Ende offen.

- Vereinfachte Console-Konfiguration: `DUNE_API_URL` und `DUNE_API_KEY` ersetzen `CONSOLE_URL`, `CONSOLE_API_KEY` und `ADMIN_CONSOLE_API_KEY`, und `ADAPTER_TOKEN` heißt jetzt `DUNE_ADAPTER_TOKEN` für den Discord-Adapter der Console, der nur seinen eigenen Token akzeptiert. Autorisierung im Dashboard, privilegierter Transport über HTTPS/Loopback und der Startfehler bei veralteten Einstellungen bleiben in ihrer Absicht unverändert. Schalter für Season-Automatisierung und -Lieferung wurden entfernt.

- Illustrierte Zielkategorien, Abschlussübersichten und Filter, inspiriert von Icehunter/dune-admin, mit bewahrter MIT-Namensnennung und eigenen Vektorgrafiken.

- Private Gildenumfragen: vom Leiter veröffentlichte Einzelauswahlfragen, lokale Endzeiten, Abstimmung mit dem aktuellen Charakter, Ändern/Zurückziehen der Stimme, aggregierte Ergebnisse und vorzeitiger Abschluss. Unveränderliche veröffentlichte Optionen, atomare Revisionen, Fristen zum Commit-Zeitpunkt, begrenzte Aufbewahrung und Aufräumen bei Auflösung schützen die Abstimmung, ohne in Mitgliederansichten preiszugeben, wer gestimmt hat.

- Onboarding für Rekruten: private Willkommensleitfäden der Gilde, Regelbestätigungen, nützliche Orte, Mentorenzuweisungen und Checklistenfortschritt je Charakter. Verifizierte Leiter prüfen den Fortschritt; geänderte Regeln/Punkte verlangen erneute Bestätigung/Erledigung, mit begrenztem Speicher, Revisionsschutz, erhaltenen Entwürfen und Aufräumen bei Auflösung.

- Geteiltes Basisverzeichnis der Gilde: Mitglieder durchsuchen private Standorte und filtern nach Karte, Zweck und Archivstatus; verifizierte Leiter pflegen Kontaktdaten, Zugangshinweise und Notizen. Begrenzter Speicher, Revisionskonflikte, erhaltene Entwürfe und Aufräumen bei Auflösung schützen die Abstimmung, ohne Rechte im Spiel zu ändern oder Blueprints zu veröffentlichen.

- Ressourcenanfragen der Gilde: Mitglieder fordern Material an, sagen exakte Mengen zu und melden Lieferungen; Auftraggeber oder Leiter bestätigen den Empfang separat. Private Ansichten, Verfolgung von Teillieferungen, Kontingente, Revisionskonflikte und erhaltene Entwürfe schützen die Abstimmung, ohne Gegenstände oder Währung automatisch zu bewegen.

- Operationsplaner der Gilde: Leiter planen Läufe mit Treffpunkten und Rollenkapazitäten, während Mitglieder vor dem Start beitreten, Rollen wechseln oder sich zurückziehen können. Zeitpläne in lokaler Zeit, private Teamlisten, Konfliktschutz, erhaltene Entwürfe und Abbruch/Abschluss durch den Leiter halten Gildenpläne geordnet.

- Schwarzes Brett der Gilde: Aktuelle Mitglieder lesen unter My guild eine private Tagesnachricht, Prioritäten und angeheftete Ankündigungen. Frisch verifizierte Leiter erstellen, bearbeiten und entfernen Beiträge, mit Konfliktschutz und erhaltenen Entwürfen nach fehlgeschlagenem Speichern.

- Die neue Seite Service status bettet den Verfügbarkeitsbericht von HetrixTools zum Hosting mit automatischer Größenanpassung und direktem Berichtslink als Rückfall ein. Anmeldung erforderlich.
- Die neue Seite Community events bündelt Wettbewerbe, Preisgelder, Zeitpläne, Teilnahmehinweise und Regeln. Mitglieder filtern kommende, laufende und vergangene Events; Daten erscheinen in eigener Zeitzone.
- Der erste Basisbau-Wettbewerb bietet 500.000 Solaris-Münzen und ein paar neue Ingame-Gegenstände. Termine, konkrete Sachpreise sowie Details zu Teilnahme und Jury werden noch angekündigt; die Preisliste vergibt weder Währung noch Gegenstände automatisch.
- Arrakis Control wurde als Version 2 von Grund auf neu gebaut, mit neuem Look „Modern Dune“: tiefe Obsidian-Hintergründe, gedämpfte Wüstensand-Panels, Spice-Melange-Bernstein für Aktionen und aktive Zustände, scharfe Ecken und flache, harte Schatten.
- Neue Startseite mit eigener Dünenkamm-Identität, responsivem Hero, Funktionsillustrationen und eigenen Abschnitten für Spieler, Communitys und Serverbetreiber. Der Header hat ein rundes V2-Badge; der vereinfachte Seitenfuß zeigt Marke und Funcom-Hinweis ohne Versionsbadge.
- Neues Marktraster: ein strenges 5 × 5-Feld mit 25 Angeboten pro Seite, Suche, Sortierung und Filter My listings. Die alten Module für Intelligence und Rückkauf wurden entfernt.
- Neue Fahrzeugseite: Der Umschalter Owned / Shared erscheint nur, wenn du beides hast, und verschwindet ganz, wenn du keinen Zugriff hast. Behälterfahrzeuge (BP_ContainerVehicle) zeigen die Frachtkapazität und keine Treibstoffleiste mehr.
- Neuer Basis-Marktplatz: Lade eigene Basislayouts hoch (JSON bis 2 MiB) mit Titel, Beschreibung und Pflicht-Titelbild und durchstöbere, durchsuche und filtere dann nach Karte, was die Community geteilt hat. Jede Basis hat eine Detailseite mit ihren Bauteilen, Layout-Download und Import to my character. Besitzer ändern das Bild, ohne die Position des Angebots zu ändern, oder entfernen ihre Angebote.
- Neue Seite Holdings mit Anzeigen für Laufzeit, Wasser und Lager jeder eigenen und geteilten Basis, Blueprint-Download und Vollbild-3D-Vorschau.
- Neue Seite Storage: Durchsuche dein Inventar, filtere nach Behälter und wechsle zwischen Raster und Liste.
- Neue Übersichtsseite mit Live-Bedingungen für Hagga Basin und Deep Desert, Coriolis-Countdown, Börsensummen, 24-Stunden-Diagramm der Serverbevölkerung und dem Kräfteverhältnis im Landsraad.
- Neue Charakter-Seite mit Vitalwerten, Fraktionsansehen, Spezialisierungen, Reisefortschritt und angelegter Ausrüstung.
- Guilds und My Guild wurden neu gebaut: rekrutierende Gilden durchstöbern, mit den eigenen Fragen der Gilde bewerben, privat mit Prüfern chatten, Mitglieder und Ränge verwalten, Beitrittsanforderungen bearbeiten, ein Logo hochladen und Bewerbungen prüfen. Bewerbungsfragen unterstützen Kurztext, Absätze, Dropdowns, Zeitzonen, Kontrollkästchen und Dezimalzahl-Antworten.
- Die Live-Karte hat jetzt eine eigene Seite für Hagga Basin und die Deep Desert, mit 2D- und 3D-Ansicht, durchsuchbaren Markern, Basen, Fahrzeugen und einer optionalen Echtzeit-Ebene für Online-Spieler und Weltobjekte. Ein 2D-Rückfall bleibt, wenn WebGL2 nicht verfügbar ist.
- Optionale automatische Ankündigung jedes neu ausgerollten Releases, einmal gesendet, auch wenn mehrere Server gemeinsam starten.
- Neue öffentliche Changelog-Seite, auf die die Ankündigungs-Buttons verlinken, plus maschinenlesbare Release-Snapshots unter `/api/v2/changelog` und der Endpunkt für das neueste Release. Dashboard-Ankündigungen verlinken direkt auf diesen veröffentlichten Release-Verlauf.
- Du kannst dich jetzt neben Discord auch mit E-Mail und Passwort anmelden. Wähle nach deiner ersten Discord-Anmeldung ein Passwort. Sitzungen bleiben 30 Tage offen.
- Zeiten erscheinen jetzt in deiner Zeitzone und Sprache, zum Beispiel `Nov 7, 2026, 11:19 PM EST`, Sommerzeit inklusive. Fahre über eine Zeit, um die vollständige lokale und UTC-Angabe zu sehen. Das betrifft „Last reading“ der Übersicht, Veröffentlichungsdaten von Basen, Gildenchat und Bewerbungszeiten. Countdowns wie der Coriolis-Zyklus und die Landsraad-Amtszeit zählen weiterhin als Dauern herunter.
- Die Changelog-Seite und die Release-Ankündigungen verstehen das gruppierte Patch-Notes-Format (New Features, Improvements, Fixes usw.).
- Der optionale Live Chat verbindet das Dashboard über das vorhandene bot-kompatible Spielchat-Protokoll mit Dune: Awakening. Wähle ein konfiguriertes Ziel, lies eingehende Spielernachrichten und sende aus deinem angemeldeten Dashboard-Konto Nachrichten, ohne die Seite neu zu laden.
- Der Live Chat vereint Spiel-, Dashboard- und verifizierte Discord-Relay-Nachrichten in einer chronologischen Unterhaltung. Discord-Relays zeigen den Namen des weitergeleiteten Absenders und ein Discord-blaues Badge; echte Spielernachrichten behalten das Game-Badge, auch wenn ihr Text ein Discord-Präfix imitiert.
- Der Chatverlauf wird in Redis Streams gespeichert, mit ersten Seiten von 50 Nachrichten, Blättern zu älteren und konfigurierbaren Standards von sieben Tagen und 10.000 Nachrichten je Ziel. Redis Pub/Sub und authentifizierte Server-Sent Events liefern Live-Updates und die Wiederherstellung verpasster Nachrichten.
- Der Standard-Launcher für Node.js/Pterodactyl startet und überwacht die Chat Bridge automatisch, wenn der Chat aktiviert ist. Eingehende Spielnachrichten werden verarbeitet, bevor jemand den Live Chat öffnet, und der Worker bietet lokale Endpunkte für Zustand, Bereitschaft und inhaltsfreie Metriken.
- RabbitMQ-TLS akzeptiert vollständige PEM-Zertifikate direkt in `.env`, auch mehrzeilige Werte und maskierte Zeilenumbrüche. Optionale Client-Zertifikate und private Schlüssel unterstützen gegenseitiges TLS; vorhandene Einstellungen mit Zertifikatsdateien werden weiter unterstützt.
- Discord-Profilbilder werden jetzt als Bildbytes in Redis gespeichert und über authentifizierte Dashboard-URLs in Navigation, Profilen und Chat ausgeliefert. Browser laden Bilder nicht mehr vom Discord-CDN; fehlende holt der Server und speichert sie vor dem Ausliefern.
- Die Solaris Exchange bringt eine Casino-Lobby im Dune-Look, Geldbörse, Rundenverlauf, Fairness-Werkzeuge und Regeln. Ihre sechs Spielmodule sind The Emperor's Hand (Blackjack), The Spice Wheel (Roulette), Fate of Arrakis (Dice), Spice Harvest (Mines), Ornithopter Run (Crash) und The Great Houses (Coin Flip).
- Casino-Einsätze nutzen echte Ingame-Solaris über eine Redis-gestützte Geldbörse, mit exakten Ganzzahl-Guthaben, reservierten Einsätzen, idempotenter Abrechnung, festgelegten Server-Seeds und konfigurierbaren Einsatz- und Auszahlungsgrenzen. Einzahlungen, Auszahlungen und Einsätze bleiben standardmäßig deaktiviert; Bewegungen echten Geldes erfordern vor der Aktivierung eine deploymentspezifische Prüfung.

### Community Contributions

- Das Erscheinungsbild-Studio enthält 66 Theme-Optionen aus PR #298, mit bewahrter Upstream-MIT-Nennung und separaten Bedingungen für die Farbmusterdaten.
- Die illustrierten Season-Zielkategorien und Vektorgrafiken wurden von Icehunter/dune-admin inspiriert und behalten die Upstream-MIT-Nennung.
- Die Integrationen für Neustart, Zustand und Backup nutzen die API-Dokumentation und strukturierten Antwortverträge der Dune Console von Red-Blink; nicht unterstützte Nachweise bleiben ausdrücklich nicht verfügbar.

### Improvements

- Live-Karten haben getrennte Navigationsziele und eine Legende, die den in jedem Stand vorhandenen Ebenen folgt.
- `npm run env:migrate` aktualisiert eine vorhandene `.env` automatisch: Es benennt ersetzte Variablen um, entfernt veraltete, hängt neue als auskommentierte Platzhalter an, behält ein Backup mit Zeitstempel und gibt nie Werte aus. Es läuft auch vor `npm run dev` und `npm start`.
- Console-Konfiguration vereinfacht auf `DUNE_API_URL`, `DUNE_API_KEY` und `DUNE_ADAPTER_TOKEN`, anstelle von `CONSOLE_URL`, `CONSOLE_API_KEY`, `ADMIN_CONSOLE_API_KEY` und `ADAPTER_TOKEN`. Die Produktion verweigert den Start bei den veralteten Namen ohne Ersatz. Das Pterodactyl-Egg stellt die neuen Variablen als verborgene Secrets bereit.
- Feinschliff im Console-Stil für Desktop und Mobil mit gemeinsamen Helfern für Buttons, Karten, Menüs und Bedienelemente in Seasons und Personalisierung.
- Redis-Integrations- und Cluster-Wiederherstellungsabdeckung erweitert, inklusive Ausgangsbasis-, Abhol- und Lieferdatensätzen auf echten Einzel- und Sechs-Knoten-Cluster-Zielen.
- Alle Anweisungen für Coding-Agenten liegen jetzt in einer `AGENTS.md`; die Regelordner je Werkzeug und Begleitdateien wurden entfernt.
- Komponenten-, Barrierefreiheits- und Responsive-Abdeckung über Chromium-, Safari-, iPhone- und Android-Projekte erweitert.

- Die Redis-Cluster-Prüfung läuft bei V2-Pushes mit drei Mastern und drei Replikas und behält Testprotokolle und finale Topologie. Erweiterte Abdeckung mit echtem Redis testet Überweisungs-Parallelität, Unsicherheit/Abgleich, mehrseitige Wiederherstellung und unterbrochene Rundenabrechnung nach dem Wiederverbinden. Cluster-Pool-Verbindungen übernehmen keine Einzel-Datenbankauswahl mehr, und das Herunterfahren des Pools schließt jetzt jede Verbindung.

- Die abschließende Release-Audit-Abdeckung prüft 25 Mitgliederrouten in sechs Breiten für Desktop/Tablet/Mobil, automatisiert WCAG 2.0/2.1/2.2 AA, Tastaturnavigation und reduzierte Bewegung. Verbesserte Basis-Upload- und Fairness-Formulare auf kleinen Bildschirmen, lesbarer Sekundärtext, Ladeankündigungen und Semantik für nicht verfügbare Anzeigen. Bereinigte Screenshots des Produktions-Builds für Startseite, Übersicht, Casino, Blackjack, Toneinstellungen und Navigation ergänzt.

- Angemeldete Besucher sehen jetzt Aktionen zum Öffnen des Dashboards statt Discord-Anmeldeaufforderungen. Obere Leisten ohne Anmeldung zeigen nur die Marke und Sign in, auch mobil.
- Ankündigungen zu Releases und Fortschritt in Discord nutzen jetzt den Haupt-Bot-Token und Components-V2-Container statt Webhooks. Veröffentlichte Community-Events werden automatisch angekündigt, aktualisieren ihre vorhandenen Posts und melden ausstehende oder unsichere Ergebnisse korrekt.
- Große Changelog-Ankündigungen verteilen vollständige Hinweise und Kategorien auf nummerierte Discord-Nachrichten, statt das Release still zu kürzen. Überlange Einzelhinweise werden über Teile fortgesetzt, Ankündigungen über dem Limit von 50 Nachrichten werden vor dem Senden abgelehnt.
- Event-Ankündigungen erholen sich von bekannten Fehlern durch einen nicht überlappenden Hintergrundscan. Das Zurückziehen ersetzt eine vorhandene Ankündigung durch einen Rücknahmehinweis, ohne private Entwurfsänderungen preiszugeben; das Speichern von Events bleibt von den Ergebnissen der Discord-Zustellung getrennt.
- Die gemeinsame Verfolgung von Discord-Ankündigungen nutzt Redis-Leases und gespeicherte Sendeabsicht. Unveränderte Nachrichten werden nicht neu gepostet, Ratenlimits führen zu Backoff, und eine unsichere erste Erstellung wird nach Timeout oder Neustart nicht blind wiederholt.
- Konsolenlogs nutzen jetzt ausgerichtete Spalten für Schweregrad und Dienst, eigene Farben für Redis und Chat Bridge und lesbare Metadatenzeilen statt Inline-JSON. Audit-Konsoleneinträge teilen diesen Stil, mit klaren An- und Abmeldemeldungen, farbigen Ergebnissen und Korrelations-IDs. Geheimnisfilterung und strukturierte Redis-Audit-Datensätze bleiben erhalten; Log-Sammler müssen sich auf das lesbare Format einstellen.
- Der Status der Chat Bridge ist jetzt eine knappe Zeile: untätige Verbindungen melden, dass sie auf Nachrichten warten; aktive Zusammenfassungen zeigen empfangene und gespeicherte Summen, mit Sonderzählern nur, wenn vorhanden. Identische Zusammenfassungen bleiben stumm, Ausfälle und Rückstau erzeugen Warnungen, und vollständige Diagnosen gibt es weiterhin auf DEBUG und am Metrik-Endpunkt.
- Wiederholter Verbindungsaufbau des Redis-Pools wird nur noch auf DEBUG ausgegeben, sodass die übliche Startausgabe kürzer ist. `NO_COLOR` deaktiviert ANSI-Farben, und umgeleitete Startausgabe wird nicht mehr wie ein interaktives Terminal geleert.
- Der öffentliche Changelog hat jetzt ein breiteres Release-Journal, Kategoriekarten, Zähler, Suche über alle Hinweise, Kategoriefilter und aufklappbare Vorschauen. Inline-Code und Hervorhebungen werden weiterhin sicher als textbasierte React-Elemente dargestellt.
- Bestehende Sitzungen holen fehlende Discord-Servernicknamen jetzt automatisch, ohne Abmeldung. Fehlgeschlagene optionale Profilaktualisierungen warten fünf Minuten; normale Berechtigungsprüfungen und Sitzungswiderruf bleiben wirksam.
- Die Startseite nutzt jetzt lokale Illustrationen von Dashboard, Karte und Gilde, statt Beispieltelemetrie als Live-Daten zu zeigen. Funktionsbeschreibungen verlinken zu ihren Dashboard-Seiten, und Hero und Abschlussaktionen folgen der aktuellen Sitzung.
- Seiten werden jetzt auf dem Server gerendert und geteilte Daten kurz gecacht, sodass viele Mitglieder auf derselben Seite eine statt viele Anfragen an den Spielserver kosten.
- Lese-Limits schützen das Dashboard: 120 Lesezugriffe pro Minute je Verbindung und 2.400 pro Minute insgesamt (anpassbar mit `API_GLOBAL_READ_LIMIT`).
- Preise, Bestände und andere sehr große Zahlen bleiben exakt und werden erst bei der Anzeige formatiert.
- Suche, Sortierung, Filter und Seiten auf den Seiten Market, Base Marketplace und Storage stehen in der Adresszeile, sodass jede Ansicht als Lesezeichen gespeichert und geteilt werden kann.
- Bessere Barrierefreiheit: ein Link zum Überspringen zum Inhalt, tastaturfreundliche Navigation, für Screenreader lesbare Anzeigewerte und alle Animationen aus, wenn dein System reduzierte Bewegung wünscht.
- Redis nutzt jetzt ioredis und kann mit `REDIS_CLUSTER_NODES` auf einem Redis Cluster laufen. Alle Speichervorgänge mit mehreren Schlüsseln nutzen Schlüssel mit Hash-Tags, damit sie auf einem Cluster funktionieren.
- Linkvorschauen für das Dashboard kommen jetzt aus den Seiten-Metadaten, mit deiner öffentlichen `APP_URL`.
- Versionshinweise nutzen das neue Patch-Notes-Format, und der Release-Workflow veröffentlicht den Abschnitt, der zur Paketversion passt.
- Angemeldete Seiten nutzen jetzt bis zu 1.600 Pixel Breite statt einer schmalen zentrierten Spalte, und die Übersicht ist ein responsives Raster: Spice-Bedingungen und dein Charakter, die vier Übersichtskarten, dann Serverbevölkerung und Landsraad. Zahlen stehen in Spalten, und kleine Beschriftungen wurden zur Lesbarkeit vergrößert.
- Die Karte zu den Spice-Bedingungen zeigt jetzt Coriolis-Countdown und letzten Messwert als zwei klare Zahlen, und die Karte Server rhythm sagt in Worten, wenn niemand online war, statt eine flache Linie zu zeichnen.
- Der Seitenfuß ist jetzt nur noch das Zeichen von Arrakis Control und „Fan-made. Not affiliated with Funcom.“ ohne Links.
- Der Code ist jetzt nach Funktionen organisiert (`src/features/…`), mit gemeinsamen Teilen in `src/components`, `src/server` und `src/lib`, und automatische Tests erzwingen den Aufbau, die Grenze zwischen Browser und Server und die Liste der Root-Dateien. Die Anleitungen dazu stehen in `docs/architecture/`.
- Viele weitere automatische Tests decken jetzt Markt, Fahrzeuge, Anmeldung, Client-Adressen, Redis-Cluster-Verhalten und Sitzungsnachprüfungen ab.
- Der Live Chat nutzt ein responsives Nachrichtenlayout mit deinen Nachrichten links und anderen rechts. Dashboard-Konto-IDs bestimmen die Urheberschaft. Spiel-, Discord-Relay- und Altnachrichten werden anhand deines verknüpften Charakternamens und deines Discord-Benutzer-, Anzeige- oder Servernamens optisch gruppiert; Namenstreffer betreffen nur die Darstellung und autorisieren nie Kontoaktionen. Profilbilder, Quellen-Badges, Datumstrenner, Zeitstempel und ein klareres Eingabefeld machen Unterhaltungen auf Desktop und Mobil leichter verfolgbar.
- Der Chat behält beim Laden älteren Verlaufs deine Position, bietet nach dem Hochscrollen einen Sprung zu neuen Nachrichten an und begrenzt die von einem lange laufenden Tab behaltenen Nachrichten. Ein Zielwechsel verwirft veralteten Verlauf, Sendevorgänge und Abos des vorherigen Ziels.
- Der öffentliche Veröffentlichungsstatus im Chat lautet jetzt `Sent`, `Sending`, `Not sent` oder `Unconfirmed`, ohne Infrastrukturnamen auf der Seite. Sent bedeutet, dass die Übermittlung angenommen wurde; es behauptet nicht, dass das Spiel sie angezeigt hat.
- Bestätigte Fehler beim Veröffentlichen erhalten bis zu drei Versuche insgesamt mit kurzen Pausen und einer stabilen Nachrichten-ID. Nach dem letzten Fehler verlässt die Nachricht die gemeinsame Unterhaltung und erscheint nur dem Absender in einem privaten Hinweis `Not sent` mit Button `Dismiss message`.
- RabbitMQ-Publisher-Verbindungen und -Kanäle werden wiederverwendet. Die Wiederherstellung von Broker und Worker nutzt begrenzten Backoff, stellt Consumer-Bindungen nach dem Wiederverbinden her und fährt mit dem Dashboard bei SIGINT oder SIGTERM herunter.
- Der Consumer des Dashboards nutzt seine eigene vom Broker erzeugte exklusive Queue, passend zu den Rechten des vorhandenen Spiel-Brokers, ohne mit dem Discord-Bot zu konkurrieren oder benannte Dead-Letter-Exchanges zu verlangen. Queue-Anzahl, Nachrichtenalter, Prefetch und Verarbeitungsversuche sind begrenzt.
- Der Discord-Avatar-Speicher nutzt einen Cluster-kompatiblen, begrenzten Cache mit bis zu 512 Bildern, Verdrängung nach der längsten Nichtnutzung und 30 Tagen Inaktivitätsablauf. Behaltene Bilder bleiben bei Discord-Ausfällen verfügbar, und geänderte Avatar-Hashes wählen nach erneuter Kontoprüfung automatisch ein neues Bild.
- Die Eigentümerschaft im Marktplatz unterstützt jetzt HMAC-basierte Besitzerschlüssel, mit einem Migrationswerkzeug für ältere Angebote. Veröffentlichen, Löschen, Speicherabrechnung und Kontingentprüfungen sind in Redis atomar.
- Vollbild-Basisvorschauen und Kartenmodelle teilen Baukatalog, Gelände und native Transformationen, inklusive Materialschichten und Pentashield-Abdeckung. Das Rendern ist auf nahe Modelle begrenzt, mit Freigabe, wenn sich Ansichten oder Auswahl ändern.
- Die Dokumentation ist unter `docs/` zusammengeführt und deckt Einrichtung, Konfiguration, Funktionen, APIs, Integrationen, Sicherheit, Betrieb, Migration und Fehlersuche ab. Repository-Inventare, Ablageregeln und Adapter für KI-Werkzeuge teilen einen maßgeblichen Projektvertrag.
- GitHub Actions prüft jetzt Qualität, Dokumentation, Assistenten-Konfiguration, Workflow-Sicherheit und Abhängigkeiten. Die Browser-Prüfung läuft in vier CI-Shards, ein Produktions-Smoke läuft daneben, und separate Wegwerf-Redis-Suiten decken Einzel- und Cluster-Verhalten ab.
- Die Release-Automatisierung verlangt erfolgreiche CI für eine stabile Version, die bereits auf `main` ist. Sie veröffentlicht das exakte Quellarchiv, eine SHA-256-Prüfsumme und ein Pterodactyl-Egg; der Installer prüft das Archiv und bricht bei fehlenden oder ungültigen Integritätsangaben standardmäßig ab.
- Solaris-Überweisungen erfordern eine frische Prüfung des verknüpften Charakters und einen Offline-Charakter. Eine Console-Anpassung muss Währung, Betrag, Offline-Status und erwartetes Ergebnisguthaben exakt bestätigen, bevor die Geldbörse abgerechnet wird; unklare Ergebnisse werden isoliert statt automatisch wiederholt. Die Wiederherstellung behandelt unterbrochene Reservierungen und Rundenabrechnungen, ohne doppeltes Guthaben zu vergeben.

### Fixes

- Die Teilnehmerzahlen in Season-Summen beginnen jetzt bei der ersten erfassten Aktivität eines Mitglieds statt bei der Anlage eines leeren Datensatzes durch die Verfolgung.
- Vorhandene Charakterlevel und abgeschlossene Reisen erfüllen eine neue Season nicht mehr sofort.
- Inventarwerte werden beim Wechsel des Kontokontexts zurückgesetzt, Tablet-Aktionen brechen um, gelesene Chat-Bestätigungen werden verifiziert, und die Befehlsnavigation bleibt innerhalb der Desktop-Breakpoints.
- Raster und Beschriftungen beim Basis-Upload laufen auf schmalen Bildschirmen nicht mehr über, und das Lagerraster passt auf Handybildschirme.
- Die Gildennavigation mit sieben Tabs passt in ihre Breite, und die Browser-Fixtures der Season sind zwischen CI-Shards und Wiederholungen isoliert.

- Die Changelog-Zähler unterscheiden Release-Updates von ihren einzelnen Änderungen, sodass Version 2 als ein Update erscheint. Markierter Text hat zum Kopieren eine sichtbare blaue Hervorhebung.
- Die gemeinsamen CSS-Farbvariablen Obsidian, Sand und Spice wurden wiederhergestellt, sodass primäre Buttons, Fokusringe und Funktionsstile durchgehend ihre vorgesehenen Farben nutzen.
- Header-Bedienelemente und Branding passen sich jetzt schmalen Bildschirmen an und behalten nutzbare Touch-Ziele. Die Navigation passt sich ohne horizontales Überlaufen an.
- Behoben: Redis-Cluster-Knotenlisten mit IPv6-Adressen wurden mit falschem Host und Port gelesen.
- Ein Discord-Ausfall oder Ratenlimit bei der erneuten Prüfung einer Passwortanmeldung wird nicht mehr als widerrufene Discord-Verbindung behandelt.
- Das Lade-Raster des Markts scrollt jetzt im mobilen Arbeitsbereich, statt die ganze Seite breiter als den Bildschirm zu machen.
- Aktualisierungen der Chat-Zustellung versuchen nicht mehr, eine vorhandene Redis-Stream-ID anzuhängen. Separate ablaufende Zustellstatus-Datensätze werden über den Verlauf gelegt, sodass eine Statusänderung weder mit einer gespeicherten Nachricht kollidieren noch sie dauerhaft ausstehend lassen kann.
- Netzwerkfehler im Browser und verlorene Veröffentlichungsbestätigungen bleiben jetzt `Unconfirmed`, statt als sicherer Fehler gemeldet zu werden. Unsichere Sendungen werden nie automatisch wiederholt; eine bewusste Statusprüfung nutzt den ursprünglichen Idempotenzschlüssel.
- Wiederholte oder gleichzeitige Anfragen für dieselbe Chatnachricht starten keine weitere Veröffentlichung mehr. Erneut zugestellte Ereignisse werden vor der Live-Benachrichtigung atomar dedupliziert.
- Die SSE-Abstimmung aktualisiert ungeklärte Zustellstatus, schützt vor veralteten Ereignissen, die neuere überschreiben, abonniert vor dem Laden des Verlaufs und räumt Listener auf, wenn Clients gehen. Streams bleiben die dauerhafte Quelle zur Wiederherstellung, wenn Pub/Sub-Meldungen verpasst werden.
- Ungültige, abgelaufene oder zielfremde Stream-Datensätze werden beim Lesen von Verlauf und Abstimmung abgelehnt, während Seiten-Cursor dennoch darüber hinausrücken. Späte Ereignisse eines früheren Ziels können nicht in die neu gewählte Unterhaltung gelangen.
- Der Empfangs-Worker scheitert nicht mehr beim Versuch, einen eigenen Dead-Letter-Exchange zu deklarieren, den der vorhandene Spiel-Broker nicht erlaubt. Sein ausgehender Umschlag, die exakt großschreibungsabhängigen Routing-Keys und AMQP-Eigenschaften bleiben mit dem Referenz-Bot kompatibel.
- Authentifizierte Profilbilder nutzen jetzt einen einheitlichen Initialen-Rückfall, wenn Redis-Speicher oder Bildladen nicht verfügbar sind, statt ein kaputtes Bild in Navigation, Profilen oder Chat zu zeigen.

### Security

- Nur die Seite der Poker-Activity darf eingebettet werden, und nur von Discord; jede andere Seite bleibt nicht einbettbar. Die Activity-Anmeldung prüft Mitgliederrolle und Activity-Instanz bei Discord.
- Season-Fortschritt, Abholungen und Lieferungen sind an kanonische Pawn- und Controller-IDs gebunden, nutzen atomare CAS-Datensätze und akzeptieren nie vom Client gelieferte Belege, Beträge oder Empfänger.
- Der Token des Discord-Adapters ist vom API-Schlüssel der Console getrennt, und privilegierter Console-Transport erfordert HTTPS oder Loopback.
- Die Rollen für Moderatoren, Event-Prüfer und Backup-Viewer werden unabhängig gegen die aktuelle Mitgliedschaft im Discord-Server geprüft und im Zweifel verweigert. Fallbeweise, Event-Jury und Backup-Nachweise erben nie Rechte von Gildenleiter, Administrator oder voneinander.

- Mitglieder, die den Discord-Server verlassen oder die nötige Rolle verlieren, werden jetzt innerhalb von 30 Minuten abgemeldet. Ist Discord nicht erreichbar, bleibt eine Sitzung bis zu 6 Stunden nach der letzten erfolgreichen Prüfung gültig.
- Die Passwortanmeldung prüft jedes Mal Discord-Server und Rolle erneut. Passwörter werden mit scrypt gehasht, Discord-Refresh-Tokens vor dem Speichern verschlüsselt, und nur eine von Discord verifizierte E-Mail kann mit einem Konto verknüpft werden.
- Die Passwortanmeldung ist pro E-Mail, pro Verbindung und pro E-Mail-Verbindung-Paar begrenzt.
- Ratenlimits vertrauen jetzt nur der Adresse, die dein Reverse Proxy an `X-Forwarded-For` angehängt hat, sodass ein gefälschter Header keinen anderen Limit-Bucket mehr wählen kann. Setze `TRUSTED_PROXY_COUNT` auf die Zahl der Proxys vor dem Dashboard (Standard 1, 0 bei direkter Erreichbarkeit).
- Uploads werden beim Hereinströmen gezählt, Bilder anhand ihres Inhalts statt ihres Dateinamens erkannt, und jede neue Änderungsanfrage wird darauf geprüft, dass sie vom Dashboard selbst kommt.
- Discord-Ankündigungen deaktivieren automatische Erwähnungen, nutzen einen festen HTTPS-Ursprung der Discord-API, verweigern Weiterleitungen und prüfen, dass konfigurierte Kanäle zum Discord-Server des Dashboards gehören. Bot-Tokens und rohe Anbieterfehler gelangen nie in den Browser oder in Ankündigungsvorschauen.
- Gildeneinstellungen, Mitgliederänderungen und Bewerbungsentscheidungen erfordern eine frisch verifizierte Leitung durch den verknüpften Charakter. Prüf-Leases, Generationsprüfungen und Idempotenz schützen parallele Entscheidungen und erneute Bewerbungen; private Unterhaltungen bleiben auf die vorgesehenen Beteiligten beschränkt.
- Chatverlauf-, Sende- und SSE-Endpunkte verlangen unabhängig eine Sitzung und ein konfiguriertes Ziel. Sendungen erzwingen Same-Origin-Prüfungen, begrenzten Text und Ratenlimits je Mitglied und Ziel; Chatinhalte werden als Text dargestellt.
- Die Prüfung von RabbitMQ-Zertifikatskette und Hostnamen bleibt aktiv. Inline-PEM hat Vorrang vor Dateipfaden; fehlerhafte Zertifikate, unvollständige Client-Identitäten und inkompatible Schlüssel schlagen sicher fehl, ohne Zertifikatsinhalte, private Schlüssel, Passwörter oder Verbindungs-URLs mit Zugangsdaten zu protokollieren.
- Avatar-Downloads nutzen einen festen HTTPS-Endpunkt von Discord ohne Weiterleitungen und ohne weitergereichte Sitzungsdaten, ein Zeitlimit von fünf Sekunden, strenge PNG-Prüfungen und begrenzte Bildgrößen. Authentifizierte Cache-Fehltreffer haben Limits je Mitglied und deploymentweit, und gleichzeitige Downloads sind gedeckelt.
- Die Content Security Policy des Browsers erlaubt das Discord-CDN nicht mehr als Bildquelle. Antworten mit Profilbildern sind privat, no-store, durch `nosniff` geschützt und auf Same-Origin-Nutzung beschränkt.
- Sicherheits-Audit-Ereignisse werden geschwärzt und begrenzt, und Sitzungsindizes unterstützen den Widerruf, ohne rohe Sitzungstokens preiszugeben. Workflow-Berechtigungen, Action-Pins und Prüfungen der Release-Quelle beschränken privilegierte Automatisierung auf vertrauenswürdige Release-Pfade.
- Casino-Routen leiten das Eigentum an der Geldbörse aus der Sitzung ab und halten nicht aufgedeckten Spielstand auf dem Server. Unsichere Währungsanpassungen werden nie automatisch wiederholt, und unsichere Überweisungen werden isoliert.
- Der Start warnt, wenn `DUNE_API_URL` auf einem öffentlichen Host einfaches HTTP nutzt, weil der Console-API-Schlüssel unverschlüsselt übertragen würde. Die Anmeldung der Poker-Activity ist je Activity und je Adresse begrenzt, sodass Spieler hinter Discords Proxy sich kein kleines Budget teilen. Das Start-Audit vom 26.11.2026 steht in `docs/security/audit-2026-11-26.md`.

### Privacy

- Die Marktplatz-Eigentümerschaft nutzt einen undurchsichtigen Veröffentlicherschlüssel, statt die Konto-ID als Besitzerschlüssel des Angebots preiszugeben.
- Deine E-Mail-Adresse bleibt auf dem Server und wird nie an deinen Browser gesendet.
- Das Laden eines Profilbilds verbindet den Browser des Mitglieds nicht mehr direkt mit dem Discord-CDN. Der Dashboard-Server lädt ein fehlendes Bild einmal für seinen Cache und liefert spätere Anfragen aus Redis, solange es behalten wird.
- Ausstehende, fehlgeschlagene und unsichere Chat-Inhalte aus dem Dashboard sind von geteiltem Verlauf und SSE ausgeschlossen. Endgültige Fehler bleiben lokal in der offenen Unterhaltung des Absenders; das Verwerfen eines Hinweises sendet keine Lösch- oder Wiederholungsanfrage. Begrenzte interne Datensätze bleiben für Idempotenz und Abgleich.
- Betriebslogs, Health-Checks und Metriken des Chats lassen Nachrichtentexte und Broker-Zugangsdaten weg. Inline übergebene private TLS-Schlüssel werden nie in temporäre Zertifikatsdateien geschrieben.
- Entwürfe von Community-Events sind von Mitgliederseiten und Lese-APIs ausgeschlossen. Der Discord-Bot-Token bleibt auf dem Server.

### Removed

- Das Dashboard postet keine Changelogs mehr in Discord; der Arrakis-Control-Bot ist der einzige Changelog-Veröffentlicher und liest `/api/v2/changelog`. `CHANGELOG_CHANNEL_ID` und `CHANGELOG_AUTO_ANNOUNCE` wurden entfernt. Ankündigungen zu Community-Events sind unverändert.
- Die Overland-Kartenseite, der Navigationseintrag und das Bild: Die Console meldet dafür weder Interessenpunkte noch eine Live-Position.
- Der Administratorbereich, die Administrator-APIs, die zugehörige Konfiguration und die Oberflächen zum manuellen Abgleich. Abgegrenzte serverseitige Worker übernehmen die Wiederherstellung und isolieren unsichere Ergebnisse.
- Der werkzeugspezifische Projektleitfaden und seine Prüfung; die gemeinsamen Anweisungen für Coding-Agenten liegen in `AGENTS.md`.
- Das Navigationsmenü More, die Regelordner je Werkzeug (Cursor, Windsurf, Cline, Roo, Continue, Codex, Copilot), die Begleitdateien für Codex, Kimi und Gemini und die veralteten Variablen `CONSOLE_*`, `ADMIN_CONSOLE_API_KEY` und `ADAPTER_TOKEN`.

- Die Docker-Build-, Compose- und Ignore-Dateien im Root, die Container-Entrypoint-Skripte und das eigene Anwendungs-Image. Releases nutzen die Standard-Node.js-Laufzeit von Pterodactyl, und der optionale Chat startet über den vorhandenen Node.js-Launcher ohne zusätzlich erforderlichen Prozessmanager.
- Die zweite Navigationszeile, die früher unter der oberen Leiste saß.
- Saisonale Kalender-Themes und das Ankündigungs-Widget Announcify.
- Das Modul für Discord-Linkvorschaukarten, ersetzt durch Standard-Seitenmetadaten.
- Das einseitige Portal mit seinem Umschalter `?view=`, ersetzt durch separate Seiten mit eigenen Adressen.
- Technische Broker-Namen und Routing-Keys wurden aus der öffentlichen Chat-Darstellung entfernt, und fehlgeschlagene Sendungen bleiben nicht mehr als Einträge in der gemeinsamen Unterhaltung und bieten keine automatische Neusendung an.
- Die Changelog-Zustellung per Webhook und ihre URL-Einstellung wurden durch den gemeinsamen Discord-Bot-Token und konfigurierte Kanal-IDs ersetzt. Vorhandene Posts eines Webhooks werden vom Bot nicht übernommen oder bearbeitet.
- Die Abläufe für Casino-Demoguthaben und Nachfüllen wurden entfernt; die Exchange nutzt echte Solaris und ihre ausdrückliche serverseitige Freischaltung.

### Upgrade Notes

- Setze `MODERATOR_DISCORD_ROLE_IDS` nur für den Moderatoren-Fallbereich und `EVENT_REVIEWER_DISCORD_ROLE_IDS` separat für Prüfung und Jury von Event-Einreichungen. Beide erfordern eine aktuelle Prüfung der Discord-Serverrolle und gewähren keine weiteren Rechte.
- Setze `BACKUP_VIEWER_DISCORD_ROLE_IDS` auf die separaten Discord-Rollen, die den Backup-Status sehen dürfen, und gib dem Console-Schlüssel den Scope `backups:read`. Der konfigurierte Discord-Bot muss Servermitglieder lesen können.
- Setze `AUTH_SECRET` auf mindestens 32 zufällige Zeichen. In der Produktion erforderlich.
- Ändere im Discord-Entwicklerportal die OAuth2-Weiterleitungs-URI auf `<APP_URL>/api/auth/callback/discord`.
- Führe bei gestopptem Dashboard `npm run redis:rekey` für einen Probelauf und `npm run redis:rekey -- --apply` zum Umbenennen vorhandener Redis-Schlüssel aus und starte dann Version 2. Verschiebe Daten erst danach in einen Cluster.
- Alle werden nach dem Upgrade einmal zur erneuten Anmeldung aufgefordert.
- Für Discord-Ankündigungen setze die nur serverseitigen `DISCORD_BOT_TOKEN`, `CHANGELOG_CHANNEL_ID` und `COMMUNITY_EVENTS_CHANNEL_ID`. Der vorhandene Haupt-Bot kann wiederverwendet werden; kein zusätzlicher Bot-Prozess und keine Gateway-Sitzung nötig. Entferne die veraltete Einstellung `CHANGELOG_WEBHOOK_URL`. Optional `CHANGELOG_AUTO_ANNOUNCE=true`; der erste Lauf erfasst das aktuelle Release als Ausgangsbasis, statt alte Releases erneut zu posten.
- Gib dem Bot Kanal ansehen, Nachrichten senden und Nachrichtenverlauf lesen in den konfigurierten Text- oder Ankündigungskanälen. Beide Kanäle müssen zu `DISCORD_GUILD_ID` gehören; eine öffentliche HTTPS-`APP_URL` liefert die Ankündigungslinks. Halte den Token aus Git und Logs heraus und gib ihn beim Pterodactyl-Egg über die verborgene Secret-Einstellung ein.
- Jedes stabile Release hängt jetzt ein fertiges Pterodactyl-Egg (`egg-arrakis-control-dashboard.json`) an sein GitHub-Release an. Das Egg lädt das neueste Release herunter und baut es in `/home/container`; der Host liefert `SERVER_PORT`.
- Nutze Node.js 22 oder neuer. Baue mit `npm run build` und starte mit `npm start`; `npm run dev` behält den Entwicklungs-Launcher. Docker ist nicht erforderlich.
- Halte `OWNER_KEY_SECRET` stabil und von anderen Zugangsdaten getrennt, bevor du veröffentlichte Marktplatz-Angebote behältst. Prüfe `npm run marketplace:rekey` und die Migrationsanleitung, bevor du vorhandene Besitzerschlüssel änderst; alte Schlüssel werden bis zur Migration weiter akzeptiert.
- Um den Live Chat zu aktivieren, konfiguriere `CHAT_ENABLED=true`, `RABBITMQ_URL`, `CHAT_BRIDGE_FUNCOM_ID` und `CHAT_SERVERS` mit exakten, großschreibungsabhängigen Kartenschlüsseln. Der Launcher startet den Worker automatisch; `npm run chat:bridge` ist ein eigenständiger Diagnosebefehl und darf nicht neben diesem überwachten Worker laufen.
- Das Chat-Broker-Konto braucht den vorhandenen Exchange `chat.map` und Rechte für vom Broker erzeugte `amq.gen-*`-Queues, Bindungen und Veröffentlichungen. `CHAT_BRIDGE_QUEUE` bleibt nur aus Kompatibilität und wird ignoriert; es müssen keine benannten Dead-Letter-Ressourcen des Dashboards angelegt werden.
- Für RabbitMQ-TLS nutze `amqps://` mit Inline-`RABBITMQ_TLS_CA`, optional gepaartem `RABBITMQ_TLS_CERT` und `RABBITMQ_TLS_KEY` oder deren `_PATH`-Alternativen. `RABBITMQ_CA_FILE` bleibt als alter CA-Datei-Rückfall. Vertraue der ausstellenden CA oder einem ausdrücklich vertrauenswürdigen selbstsignierten Serverzertifikat; ein Serverzertifikat ist keine Client-Identität. Nutze einen zum Zertifikat passenden Hostnamen und lass die Prüfung aktiv.
- Setze `CHAT_DISCORD_BOT_FUNCOM_ID` nur auf die exakte Funcom-ID des vertrauenswürdigen Relay-Bots, um Discord-Zuordnung zu aktivieren. Setze Umgebungswerte mit `#` in Anführungszeichen. Redis stellt den vorhandenen Avatar-Cache automatisch bereit; kein Bildverzeichnis und keine neuen Avatar-Einstellungen nötig.
- Vorhandener Redis-Chatverlauf übersteht Dashboard-Neustarts, solange er aufbewahrt wird, aber die exklusive RabbitMQ-Empfangsqueue sammelt keinen Offline-Rückstau. Nachrichten, die gesendet werden, während kein Dashboard-Consumer verbunden ist, können nicht aus Redis wiederhergestellt werden, sofern sie nicht vorher gespeichert wurden. Eine Publisher-Bestätigung ist kein Beweis für die Zustellung im Spiel.
- Community-Events legen den ersten Wettbewerb einmal je Redis-Speicher an und behalten Änderungen über Neustarts. Veröffentlichte Events werden beim Start und nach dem Speichern für automatische Discord-Ankündigungen berücksichtigt; konfiguriere Bot und Kanal, bevor du das in Produktion aktivierst.
- Lass `CASINO_SOLARIS_ENABLED=false`, bis der Ablauf für Überweisung und Abgleich für dein Deployment unabhängig verifiziert wurde. Prüfe `CASINO_MAX_WAGER` und `CASINO_MAX_PAYOUT`, bevor du echte Einsätze aktivierst; es gibt keinen Demo-Geld-Rückfall.
- Diese Hinweise beschreiben den implementierten Code und behaupten nicht, dass jede Integration produktiv verifiziert ist. Zustellung im laufenden Spiel, Wegwerf-Skripte für Redis Einzel/Cluster, Discord-Kanalrechte und echte Solaris-Überweisungen erfordern jeweils ihre eigenen Infrastrukturprüfungen. Verbleibende Einschränkungen stehen in den Funktions- und Fortschrittsleitfäden unter `docs/`.
