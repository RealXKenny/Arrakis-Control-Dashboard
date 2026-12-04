# Arrakis Control Dashboard – Versionshinweise (Deutsch)

<!-- Übersetzung von docs/changelog/dashboard.md. Gleiche Abschnitte und gleich viele Punkte wie das Original, sonst wird die Übersetzung nicht genutzt. -->

## [2.0.15] - 2026-12-04

### Neue Funktionen

- **Gildenchat im Live-Chat**: Mitglieder mit verknüpftem Charakter bekommen jetzt den Chat ihrer Gilde in der Live-Chat-Auswahl, benannt **Gildenchat · <Gildenname>**. Du siehst, was deine Gilde im Spiel schreibt, mit Verlauf, Suche und Stummschalten wie im Karten-Chat, und kannst antworten: Deine Nachricht erreicht alle in der Gilde im Spiel. Gilden- und Gruppenchat sind im Spiel derselbe Kanal, das deckt also beide ab. Nur Mitglieder einer Gilde sehen jemals ihren Chat: Das Dashboard prüft deinen Charakter in der Mitgliederliste der Gilde in der Console, prüft erneut jede Minute, solange der Chat offen ist, und zeigt nichts, wenn es nicht prüfen kann. Standardmäßig aus: setze `CHAT_GUILD_ENABLED=true`. Der Broker-Benutzer braucht Leserechte auf `chat.intercept` und Schreibrechte auf `chat.guild.*` (siehe Live-Chat-Anleitung). Damit ist Roadmap-Punkt #27 fertig.
- **Version in der Kopfzeile**: Das kleine Abzeichen neben dem Arrakis-Control-Logo zeigt jetzt die laufende Dashboard-Version, etwa **v2.0.15**, statt nur „V2“, damit du auf einen Blick siehst, ob ein Update angekommen ist. Zeige darauf, um „Dashboard-Version“ und die Nummer zu lesen.
- **Übersetzte Versionshinweise für Discord**: Die Changelog-API nimmt `?lang=` (jede Dashboard-Sprache) und liefert die übersetzten Hinweise jedes Releases neben den englischen, damit der **Übersetzen**-Button des Bots an Changelog-Beiträgen Mitgliedern die Hinweise in ihrer Sprache zeigen kann. Übersetzungen liegen in `docs/changelog/translations/<language>/bot.md` und `dashboard.md`, im selben Format wie die englischen Hinweise. Eine Übersetzung, die nicht mehr Punkt für Punkt zu den englischen Hinweisen passt, wird bis zur Aktualisierung weggelassen, und ohne `?lang=` antwortet die API genau wie bisher.
- **Tritt unserem Discord bei**: Die Startseite und die Anmeldeseite verlinken jetzt den Community-Discord, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU), und wenn die Anmeldung dich abweist, weil du noch nicht auf dem Server bist, verlinkt die Meldung direkt die Einladung. `DISCORD_INVITE_URL` ändert den Link (eine `discord.gg`- oder `discord.com/invite`-Adresse), und `off` blendet ihn aus.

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
