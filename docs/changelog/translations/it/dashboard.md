# Arrakis Control Dashboard – Note di rilascio (italiano)

<!-- Traduzione di docs/changelog/dashboard.md. Stesse sezioni e stesso numero di punti dell'originale, altrimenti la traduzione non viene usata. -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **Neve**: i fiocchi ora sembrano veri fiocchi di neve a sei bracci.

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

### Novità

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
- **Cronologia della banca su Discord**: `/bank history` elenca i tuoi depositi e prelievi passati, dieci per pagina. Richiede il bot 3.0.1.
- **Le tue taglie su Discord**: `/bounty mine` mostra le taglie che hai messo e come è finita ciascuna. Richiede il bot 3.0.1.
- **Duelli su Discord**: `/duel` decide un testa o croce o un lancio di dadi tra due membri con puntate uguali dalla banca del giocatore, senza commissioni. Richiede il bot 3.0.1, la banca e il gioco in Solaris.
- **Rapporto giornaliero del mercato**: il bot può pubblicare una volta al giorno i maggiori rialzi e ribassi di prezzo. Richiede il bot 3.0.1.
- **Più Natale sul sito**: abeti illuminati nell’angolo, ogni tanto la slitta di Babbo Natale, un cappello sul nome della barra laterale e un conto alla rovescia nel Portale.

### Correzioni

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **Le note tradotte della 3.0.0 indicano la versione corretta del bot**: chiedevano una versione mai pubblicata; ora indicano il bot 3.0.0.
- **Riscatta ricompensa spiega un server di gioco muto**: invece di «Internal server error», attende di più e dice che non è stato inviato nulla.
- **Pagina stagione precisa**: il conteggio corrisponde alle ricompense da riscattare, il testo è corretto, le date si leggono e lo storico omette le stagioni non iniziate.
- **I reset seguono l’ora di New York**: limiti giornalieri e settimanali, gare, serie e scadenze cambiano a mezzanotte di New York invece che alle 00:00 UTC.
- **Orari nel tuo fuso**: le pagine che mostravano UTC ora usano la tua ora locale, o quella di New York quando li scrive il server.
- **Pulsante «Sostieni il progetto»**: un pulsante viola nella barra in alto apre la pagina Ko-fi.

## [3.0.0] - 2026-12-21

### Novità

- **Paga i membri da Discord**: `/bank pay` invia Solaris dalla tua banca a un altro membro collegato, con una nota facoltativa; i pagamenti grandi chiedono conferma. Richiede il bot 3.0.0.
- **Tempesta di Coriolis sulla mappa**: mentre la tempesta si forma o è al culmine, la mappa live del Deep Desert mostra la fase e un conto alla rovescia fino al wipe.
- **Bonus XP e ruoli di livello**: gli amministratori programmano XP doppia e scelgono i ruoli per livello nella pagina del bot Discord. Richiede il bot 3.0.0.

## [2.1.1] - 2026-12-16

### Novità

- **Permessi di gilda e controlli della banca**: i leader possono delegare banca, progetti, reclutamento ed eventi a Ufficiali o Membri, impostare limiti giornalieri di prelievo con approvazione di un altro responsabile per le eccezioni e definire un obiettivo di risparmio Solaris condiviso.
- **Strumenti per la mappa in tempo reale**: trova e segui i giocatori online, condividi facoltativamente la tua posizione con la gilda, usa la tastiera per spostarti, misura percorsi e distanze e condividi i link dei percorsi.
- **Altri livelli della mappa**: lo staff può aggiungere luoghi con nome; le mappe di calore mostrano dove sono state osservate risorse e **Spice by sector** può mostrare il ciclo di wipe attuale e gli otto precedenti.
- **Accessibilità e navigazione mobile**: un tema ad alto contrasto, l’ordinamento delle classifiche leggibile dagli screen reader, una barra di navigazione per telefoni e un tour iniziale tradotto di 15 passaggi rendono il dashboard più semplice da usare.
- **Controlli del casinò e jackpot comunitario**: limiti giornalieri, aumenti ritardati e pause aiutano a gestire il gioco; un jackpot settimanale facoltativo riceve una quota configurabile delle puntate.
- **Eventi della community ampliati**: le operazioni di gilda possono apparire nel calendario; i membri possono fare check-in da Discord. Sono supportati anche sondaggi, pagine dei risultati, link calendario ed eventi ricorrenti settimanali o mensili.
- **Più cronologia per banche, mercato e taglie**: esporta in CSV le attività della banca personale e di gilda, consulta 30 giorni di prezzi e la media a sette giorni, confronta i costi di produzione e controlla taglie concluse e rimborsi.
- **Maggiore protezione dell’account**: un accesso da un nuovo browser genera un avviso nella posta in arrivo. Lo staff può usare passkey per la verifica rafforzata quando è attiva la verifica in due passaggi.
- **Controlli delle notifiche**: le ore di silenzio trattengono le notifiche non urgenti del dispositivo e i DM Discord facoltativi fino alla fine dell’intervallo locale. Istruzioni e icone aiutano a configurare le notifiche su iPhone.
- **Più visibilità sulla moderazione**: la cronologia membri include gli avvisi Discord e la loro rimozione; i moderatori possono analizzare le tendenze delle segnalazioni e gli amministratori i gruppi di report CSP in Health.
- **Altre funzioni del dashboard su Discord**: i comandi del bot possono usare scambi, pagamenti delle taglie, serie di accessi, riepiloghi di gilda, monitoraggio del mercato, posizione personale, lingua dell’account e progressi della stagione gestiti dal dashboard. Le trascrizioni dei ticket chiusi sono consultabili in modo privato sul dashboard.
- **Più lingue e partecipazione**: le pagine dello staff seguono la lingua scelta e i membri possono proporre traduzioni da sottoporre agli amministratori.
- **Aste di oggetti della banca**: metti all’asta un oggetto della banca per un tempo limitato, fai offerte contro altri membri e lascia che l’offerta più alta si concluda automaticamente alla scadenza.
- **Classifiche di gilda**: le gilde ora vengono classificate in base a Solaris, tempo di gioco, uccisioni PvP e dungeon combinati dei loro membri, con classifiche settimanali e complessive in una nuova scheda della classifica di gilda.
- **Feed del calendario personale**: iscriviti a un link privato con solo i tuoi eventi confermati e in attesa, da qualsiasi app di calendario.
- **Incidenti dello stato del servizio**: lo staff può pubblicare e aggiornare incidenti attivi del servizio, mostrati sopra le card di stato finché non vengono risolti.
- **Set di livelli mappa salvati**: salva una combinazione di livelli della mappa con un nome e ripristinala con un clic.
- **Filtri del registro di controllo ed esportazione CSV**: gli amministratori possono filtrare il registro di controllo per data, autore ed esito, e scaricare i risultati filtrati come CSV.
- **Annunci Discord programmati**: lo staff può programmare un annuncio del bot da pubblicare automaticamente in un momento futuro invece di inviarlo subito.
- **Panoramica dell’economia**: gli amministratori possono vedere 30 giorni di Solaris aggiunti, rimossi e in circolazione netta, suddivisi per fonte.
- **Cronologia delle impostazioni del bot con annulla**: le modifiche alle pause dei moduli del bot e alle impostazioni di canale/ruolo vengono ora registrate con il valore precedente e possono essere annullate dalla scheda Impostazioni.

### Miglioramenti

- **Caricamento iniziale più rapido**: il Portal rinvia il codice non necessario subito, riducendo di circa il 44% il JavaScript iniziale.
- **Mappe più leggere e letture distribuite**: i browser compatibili ricevono immagini AVIF/WebP più piccole e le scansioni delle classifiche distribuiscono nel tempo le richieste alla Console.
- **Metriche del bot Discord**: gli amministratori possono consultare l’utilizzo dei comandi negli ultimi 30 giorni e i tempi di risposta dell’ultima ora.
- **Più browser nei test**: la suite Playwright principale viene eseguita su Chromium, Firefox e WebKit; un limite rigido all’installazione evita shard CI bloccati.
- **Test Console e API del bot più affidabili**: ogni route Console ha una risposta di esempio con controlli di copertura; i test di contratto API del bot verificano la pull request corrispondente senza scaricarne il codice.
- **La chat dal vivo spiega perché mancano i messaggi Discord**: quando il bot Discord e il dashboard condividono la stessa persona di chat e `CHAT_DISCORD_BOT_FUNCOM_ID` non è impostato o indica un altro ID, i messaggi Discord arrivavano al gioco ma non comparivano mai nella chat dal vivo. Chat Bridge li contava come «echi», come i messaggi del dashboard. Ora vengono conteggiati come **relay Discord non verificati** e Chat Bridge mostra una volta l’avviso con l’impostazione che li rende visibili. Come prima, vengono mostrati solo i relay dell’identità configurata del bot.
- **Risoluzione dei problemi della chat dal vivo**: la guida della chat dal vivo spiega ora che **Sent** significa che RabbitMQ ha accettato il messaggio, anche se nessun giocatore lo ha ricevuto, e rimanda ai passaggi della guida del bot per ripristinare la persona di chat dopo un wipe del server di gioco.
- **Avvisi di memoria Redis**: la pagina dello stato del servizio ora avvisa quando un nodo Redis supera l’80% del proprio limite di memoria, e il visualizzatore del database mostra quali gruppi di chiavi crescono più rapidamente.

### Correzioni

- **Esempi dei dati di archiviazione Console**: le risposte Console registrate hanno rivelato e aiutato a correggere un indicatore di spazio che mostrava erroneamente 0 su 0.
- **Link calendario Discord entro il limite**: le descrizioni lunghe degli eventi non fanno più superare a un link calendario il limite di 512 caratteri per gli URL dei pulsanti Discord, bloccando la pubblicazione.

### Note di aggiornamento

- Il dashboard richiede ora Node.js 22 o superiore in `package.json`, in linea con l’egg Pterodactyl e la CI. L’aggiornamento automatico non installa una versione su Node.js precedente; l’immagine standard Node.js 22 dell’egg non è interessata.
- Alcune funzioni Discord richiedono Arrakis Control Bot 2.1.1 o successivo. I bot precedenti continuano a funzionare, ma non offrono questi comandi o report.
- Il jackpot settimanale del casinò è disattivato per impostazione predefinita. Gli amministratori controllano gli interruttori di casinò, banca, taglie e poker; disattivarli non interrompe la liquidazione delle operazioni già in corso.

## [2.1.0] - 2026-12-15

### Miglioramenti

- **La chat dal vivo spiega perché mancano i messaggi di Discord**: quando il bot Discord e la dashboard condividono una persona di chat e `CHAT_DISCORD_BOT_FUNCOM_ID` non è impostato (o indica un altro ID), i messaggi da Discord arrivavano nel gioco ma non comparivano mai nella chat dal vivo, e il log del Chat Bridge li contava come «echi», come i messaggi della dashboard stessa. Ora vengono contati come **unverified Discord relays**, e il Chat Bridge avvisa una volta indicando l'impostazione che li mostra. Come prima, vengono mostrati solo gli inoltri dell'identità del bot configurata.
- **Risoluzione dei problemi della chat dal vivo**: la guida della chat dal vivo ora spiega che **Sent** significa che RabbitMQ ha accettato il messaggio, anche se nessun giocatore l'ha ricevuto, e rimanda ai passaggi della guida del bot per ripristinare la persona di chat dopo un wipe del server di gioco.

### Note di aggiornamento

- La dashboard ora dichiara Node.js 22 o successivo in `package.json`, come l'egg di Pterodactyl e la CI. L'aggiornamento automatico non installa una versione su un Node.js più vecchio; l'immagine standard Node.js 22 dell'egg non è interessata.

## [2.0.40] - 2026-12-14

### Nuove funzionalità

- **Gestisci il bot Discord dal portale**: gli amministratori hanno una nuova pagina **Discord bot** sotto Admin. Mostra se il bot è online, la sua versione, la connessione a Discord, il database, il ponte della chat di gioco, il lettore musicale e la memoria, e ha un interruttore per ogni modulo (chatbot, assistente ticket, XP della community, assistente suggerimenti, canale delle richieste musicali e honeypot). Mettere in pausa un modulo lo ferma entro 15 secondi senza riavvio, ne conserva impostazioni e dati, e il bot mantiene gli interruttori anche se la dashboard va giù. Ogni modifica richiede la conferma da amministratore e finisce nel registro di audit.
- **Pannelli, annunci e impostazioni dei canali per il bot Discord**: la pagina **Discord bot** ha ora le schede **Panels**, **Announcements** e **Settings**. Aggiorna qualsiasi pannello del bot (o tutti) quando uno è vecchio o è stato eliminato, scrivi un annuncio scegliendo il canale e, se vuoi, un ruolo da menzionare, e scegli dove pubblica il bot e quali ruoli usa da elenchi dei canali e ruoli del tuo server invece di copiare gli id. Il bot prende ogni compito entro 15 secondi, lo esegue una volta e l'elenco **Recent jobs** mostra com'è andata. Le scelte di canali e ruoli valgono al prossimo avvio del bot; la pagina dice quando serve un riavvio e i proprietari hanno un pulsante **Restart the bot**. **Default** torna al valore delle impostazioni del bot. I ruoli dello staff restano solo nelle impostazioni del bot, e un'impostazione di ruolo non può mai puntare a un ruolo con permessi di moderazione o amministrazione. Richiede il bot Discord 2.0.31.
- **Ringrazia i sostenitori Ko-fi su Discord**: la dashboard riceve ora il webhook dei pagamenti di Ko-fi. Ogni mancia, abbonamento, commissione o ordine del negozio su Ko-fi viene passato al bot Discord, che ringrazia il sostenitore in un canale entro circa un minuto, con nome e messaggio se ha reso pubblico il pagamento. I pagamenti privati vengono ringraziati in forma anonima, e l'email e l'indirizzo del sostenitore non vengono mai salvati.
- **Termini di servizio e informativa sulla privacy**: due nuove pagine pubbliche, **Terms of Service** su `/terms` e **Privacy Policy** su `/privacy-policy`, coprono la dashboard e il bot Discord. Spiegano le regole d'uso di Arrakis Control, cosa salvano dashboard e bot e perché, chi altro riceve dati, per quanto vengono conservati e i controlli a tua disposizione (esportazione e cancellazione dei dati personali, il centro privacy, Esci ovunque e `/chat optout` del bot). Le domande vanno a support@crimson-skies.org o in un ticket di supporto su Discord, e i termini sono regolati dalla legge della Virginia Occidentale. Entrambe si aprono senza accesso, così la scheda dell'app Discord del bot può collegarle, e ogni piè di pagina ora le collega.

### Correzioni

- **Il pulsante Ko-fi non copre più il fondo della barra laterale**: il pulsante fluttuante **Support me** stava sopra gli ultimi link della barra laterale, come **Owner** per lo staff. La barra laterale ora lascia libero l'angolo in basso, così puoi sempre scorrere l'ultimo link sopra il pulsante, e nelle pagine senza barra laterale il piè di pagina lascia lo stesso spazio.

### Note di aggiornamento

- Gli interruttori dei moduli richiedono il bot 2.0.31 o successivo. Un bot più vecchio continua a eseguire tutti i moduli e la pagina dice che non legge ancora gli interruttori.
- Nuova impostazione `KOFI_VERIFICATION_TOKEN` (vuota disattiva il webhook). Su Ko-fi apri **More > API > Webhooks**, imposta il Webhook URL su `https://<your dashboard>/api/v2/support/kofi` e copia il token di verifica in questa impostazione. Il bot pubblica i ringraziamenti dal bot 2.0.31 (`DONATION_ANNOUNCE_CHANNEL_ID`). Reimporta l'egg 2.0.40 su Pterodactyl per vedere l'impostazione nella scheda Startup. Vedi `docs/features/kofi-donations.md`.
- Per mostrare i link nella scheda dell'app Discord del bot, apri il Discord Developer Portal, scegli l'applicazione del bot e sotto **General Information** imposta **Terms of Service URL** su `<APP_URL>/terms` e **Privacy Policy URL** su `<APP_URL>/privacy-policy`.

## [2.0.39] - 2026-12-13

### Nuove funzionalità

- **Sostieni la community su Ko-fi**: un pulsante fluttuante **Support me** si trova ora nell'angolo in basso di ogni pagina. Apre un piccolo pannello Ko-fi dove puoi lasciare una mancia senza uscire dalla dashboard. Non appare mai dentro l'Activity di poker su Discord.
- **Importa una base da Discord**: il nuovo pannello **Import Base** del bot invia un download di base o un backup di base direttamente al tuo personaggio collegato, come fa la pagina **Backup delle basi**. La dashboard la converte con gli stessi pezzi appresi e le stesse regole, i depositi tornano vuoti, e sito e Discord condividono le tue tre importazioni al giorno.

### Note di aggiornamento

- Nuova impostazione `KOFI_WIDGET` (predefinita `realxkenny`): la pagina Ko-fi aperta dal pulsante, oppure `off` per rimuoverlo. Finché è attivo, la policy di sicurezza del sito permette anche lo script, le immagini e il pannello donazioni di Ko-fi (`storage.ko-fi.com`, `ko-fi.com`); con `off` non sono permessi affatto. Reimporta l'egg 2.0.39 su Pterodactyl per vedere l'impostazione nella scheda Startup; senza, vale il valore predefinito.

## [2.0.38] - 2026-12-13

### Miglioramenti

- **Il convertitore di backup delle basi scarica ogni base**: l'apprendimento automatico esportava solo tre basi ogni 30 minuti, quindi su un server affollato la maggior parte delle basi non veniva mai letta. Ora scarica ogni base del server e ne impara i pezzi, continua ogni paio di minuti finché non ne restano, e riscarica ogni base 6 ore dopo l'ultima lettura, così coglie basi modificate e aggiornamenti del gioco. Una base appena piazzata viene notata entro pochi minuti invece di aspettare il passaggio successivo. Ogni base viene appresa appena arriva il suo download, così un passaggio lungo non perde mai ciò che ha già imparato.

### Correzioni

- **Convertire una base non dice più «riprova più tardi» per pezzi già appresi**: quando un download di base aveva pezzi che il convertitore non aveva ancora caricato, andava a leggere la tua base dal server, ma ritentava la conversione solo se quella lettura gli insegnava qualcosa di nuovo. Se la tua base era stata letta pochi istanti prima, da un tentativo precedente o dalla pianificazione, saltava la lettura e rifiutava la conversione anche se conosceva già ogni pezzo. Ora ritenta sempre con gli ultimi pezzi appresi. Quando mancano davvero dei pezzi, il messaggio dice se ha letto la tua base e i pezzi non ci sono (il download viene da un'altra base, o la base è cambiata nel frattempo) oppure se al momento non ha potuto leggerla.

## [2.0.37] - 2026-12-12

### Miglioramenti

- **Le note di rilascio del bot appaiono senza aggiornare la dashboard**: quando esce una nuova versione del bot, le sue note compaiono ora nella pagina **Changelog**, e il bot le annuncia su Discord, entro circa cinque minuti dall'aggiunta al repository della dashboard, invece di aspettare il prossimo rilascio della dashboard. Dal bot 2.0.29 le note vengono aggiunte automaticamente quando i controlli della dashboard passano. La dashboard legge da GitHub solo il file delle note del bot, non mostra mai una copia più vecchia di quella inclusa e usa la propria copia quando GitHub è lento o irraggiungibile.

### Note di aggiornamento

- Nuova impostazione `BOT_CHANGELOG_LIVE` (predefinita `true`). Impostala su `false` per mostrare solo le note del bot incluse in ogni rilascio della dashboard. La dashboard legge il file pubblico `docs/changelog/bot.md` da `main` di questo repository su api.github.com al massimo ogni cinque minuti, usando `ROADMAP_GITHUB_TOKEN` se impostato. Reimporta l'egg 2.0.37 su Pterodactyl per vedere l'impostazione nella scheda Startup; senza, vale il valore predefinito.

## [2.0.36] - 2026-12-12

### Nuove funzionalità

- **Neve per Natale**: finché sono accese le luci di Natale (dal 1° al 30 dicembre, ora della costa orientale) una neve leggera cade su tutte le pagine della dashboard, in due strati che scivolano un po' cadendo. Non dà mai fastidio: puoi cliccarci attraverso, sta sotto menu e popup, e si ferma con le luci il 31 dicembre quando arriva l'aspetto di Capodanno. Niente neve se il tuo dispositivo chiede movimento ridotto, né in stampa.
- **Scie dei vermi delle sabbie sulla mappa dal vivo**: ogni verme lascia ora una scia di dov'è stato negli ultimi cinque minuti, che sbiadisce col tempo, così vedi dove sta andando. Un verme che si immerge mantiene una scia tratteggiata finché non sbiadisce. Clicca un verme per vedere la sua velocità attuale e quanta strada è stata seguita. La scia si forma da quando apri la mappa e resta se esci dalla mappa e torni nella stessa scheda.
- **I vermi scivolano invece di teletrasportarsi**: i vermi si muovono ora fluidi sulla mappa tra un aggiornamento e l'altro invece di saltare ogni due secondi. Con il movimento ridotto si muovono ancora a scatti.
- **Spezia per settore sulla mappa del Deserto Profondo**: la mappa dal vivo del Deserto Profondo ha un nuovo elenco **Spice by sector** accanto ai livelli. Mostra ogni settore con campi di spezia attivi in questo momento e quanti campi grandi, medi e piccoli ha, il più ricco per primo, e si aggiorna con la mappa. Le posizioni vengono dagli id dei campi decodificati dalla Console e non sono sempre esatte, quindi l'elenco va per settore. Il bot può menzionare un ruolo quando sboccia un nuovo campo grande (bot 2.0.28, `SPICE_ALERT_ROLE_ID`); legge il nuovo feed `GET /api/v1/bot/spice` (solo id dei campi attivi, settori e dimensioni, dalla stessa lettura del mondo ogni 30 secondi del portale).
- **Le pagine si aggiornano da sole**: le classifiche PvP, Tempo di gioco, Ghiaccio lavorato, Migliori costruttori e Albo d'oro, oltre a Basi, Veicoli, Personaggio, Deposito, Storico del Landsraad e Spedizioni, rileggono ora i dati ogni minuto finché sono aperte, e il Calendario e gli Eventi della community ogni due minuti, come già faceva il Portale. I nuovi numeri compaiono senza ricaricare la pagina, e ciò che stavi scrivendo o avevi aperto resta com'era. Una scheda in background non fa richieste e si rimette in pari appena ci torni.
- **Banca del giocatore**: una nuova pagina **Bank** sotto **Assets** dove puoi depositare Solaris e oggetti dal tuo personaggio e riprenderli quando vuoi. Deposita Solaris o oggetti dallo zaino (parte di una pila o una pila intera) e prelevali più tardi; l'equipaggiamento mantiene grado, usura e potenziamenti. Il tuo personaggio deve essere disconnesso mentre la usi, perché altrimenti il gioco sovrascriverebbe la modifica, e gli oggetti prelevati compaiono al prossimo accesso. Ogni movimento viene verificato col server di gioco, mai inviato due volte, e tutto ciò che il gioco non conferma attende un amministratore in **Solaris transfers** invece di essere indovinato. La banca è spenta finché un amministratore non la accende.
- **Banca su Discord**: `/bank balance` del bot mostra i tuoi Solaris, oggetti depositati e trasferimenti recenti, e `/bank withdraw` sposta Solaris o un oggetto al tuo personaggio mentre sei disconnesso, con gli stessi controlli della pagina Bank. Richiede il bot 2.0.28.
- **Segnalazioni di giocatori da Discord**: i membri possono segnalare imbroglioni e griefer allo staff su Discord (bot 2.0.28), dal pannello dei ticket o col clic destro su un membro. Lo staff esamina la segnalazione lì con il PvP registrato del personaggio segnalato, e il verdetto registrato (azione presa, avvertimento, nessuna regola violata, prove insufficienti o duplicato) finisce nel registro di audit come **Player report**. Quando la segnalazione nominava un membro Discord, compare anche nella sua cronologia nella pagina Membri con l'esito, la nota dello staff e chi l'ha esaminata. Registrare un verdetto non punisce mai nessuno; ban e timeout restano azioni separate.
- **Scambia con altri giocatori**: la pagina **Bank** ha un nuovo pannello **Trade with another player**. Scegli Solaris e oggetti dalla tua banca e crea uno scambio, poi condividi il suo codice monouso con l'altro giocatore. Lui inserisce il codice, vede esattamente cosa offri e sceglie cosa dare in cambio, e lo scambio si completa solo quando accetti la sua parte. Tutto ciò che viene offerto è trattenuto in ciascuna banca finché lo scambio si completa, viene annullato o scade dopo 24 ore, quindi non può essere prelevato né offerto due volte, e ognuno può tirarsi indietro finché non accetti. Gli scambi spostano le cose tra le due banche senza toccare il gioco, quindi nessuno deve disconnettersi, e niente può essere inviato due volte o perso a metà. Gli scambi seguono l'interruttore della banca.
- **Banca della gilda**: una nuova scheda **Bank** sotto **My Guild** dà a ogni gilda una cassaforte comune per Solaris e oggetti. Ogni membro può spostarci Solaris o oggetti dalla propria banca, e il Capo e gli Ufficiali della gilda possono prelevarne verso la propria banca. I membri chiedono ciò che serve con una richiesta, che un Capo o un Ufficiale approva (arriva subito nella banca del membro) o rifiuta con un motivo. Ogni deposito, prelievo e richiesta approvata resta in un registro che dice chi ha spostato cosa, quando e perché, così tutta la gilda vede dove è finita la cassaforte. Anche nella banca della gilda l'equipaggiamento mantiene grado, usura e potenziamenti. Una gilda non può essere sciolta finché la sua banca contiene qualcosa. Si apre e si chiude con la banca del giocatore.

### Miglioramenti

- **Conto alla rovescia per il wipe del martedì**: il Deserto Profondo viene azzerato due volte a settimana, quindi la scheda **Field conditions** del Portale conta ora anche fino al riavvio del server del martedì alle 4:00 ora della costa orientale, che lo azzera una seconda volta, accanto al wipe settimanale del Deserto Profondo.
- **Conto alla rovescia del riavvio sulla mappa**: la riga dei dati della mappa dal vivo mostra ora un conto alla rovescia fino al prossimo riavvio giornaliero del server alle 4:00 ora della costa orientale, sia sul Bacino di Hagga sia nel Deserto Profondo. Al riavvio del martedì indica che azzera anche il Deserto Profondo. Il bot può anche menzionare un ruolo prima di ogni riavvio (bot 2.0.28).
- **Impostazioni audio**: il pannello audio è più largo e più leggibile. Gli interruttori mostrano chiaramente se sono attivi, i cursori si riempiono man mano che alzi, il mixer del volume e le impostazioni del croupier stanno su due colonne, e la scelta della voce del croupier si accorda col resto della dashboard.
- **Chi vince il Landsraad**: la scheda del Landsraad mostra un banner con la casata che ha vinto più casate in questo mandato e con quale distacco. Cambia da solo quando l'altra casata passa in testa e dice quando sono in parità.
- **Save current settings as activity** sta ora nella riga **Your portal** con gli altri pulsanti di layout, invece che da solo sopra.
- **Veicoli**: le immagini dei veicoli sono più grandi su un palco illuminato, le schede riempiono tutta la riga senza spazi vuoti dopo un numero dispari di veicoli, il carburante appare in percentuale con la quantità del serbatoio accanto, un veicolo col nome predefinito non lo ripete più sotto, e il proprietario sta accanto a **Plan a task**. L'intestazione riassume la flotta: veicoli, condizione media e quanti sono a corto di carburante.
- **Tavolozza dei comandi**: la tavolozza Ctrl+K si apre vicino alla parte alta dello schermo con un grande campo di ricerca e raggruppa le destinazioni per sezione di menu (Assets, World, Community e così via) con un'icona, una riga di descrizione e il sottomenu in cui si trovano. Navigazione e Ricerca oggetti stanno in un piccolo selettore accanto al titolo, e i tasti per muoversi, aprire e chiudere sono mostrati in basso invece di un paragrafo di aiuto.
- **Menu delle notifiche e dell'account**: ogni riga inizia ora con la stessa tessera icona e si allinea allo stesso modo, **Character profile** ha una descrizione come le altre righe, il menu dell'account mostra in alto chi ha effettuato l'accesso, e **Sign out** si accorda con le righe sopra.
- **Appearance studio**: i temi appaiono come schede con una striscia di colori completa, cinque per riga su schermi larghi, il passaggio tra libreria e colori personalizzati è un controllo segmentato, il tema applicato ha una spunta, e i pannelli hanno gli angoli arrotondati più morbidi usati nel resto della dashboard.
- **Server config**: ogni gruppo di impostazioni è una scheda a sé, e le schede riempiono la pagina su due colonne (tre su schermi ultrawide). Il valore di ogni impostazione sta proprio accanto al suo nome, le impostazioni modificate sono evidenziate con il valore predefinito sotto, e la barra di ricerca indica quante impostazioni sono elencate e quante differiscono dal predefinito.
- **Nuova scena di accesso**: la pagina di accesso ha un nuovo sfondo, un crepuscolo originale nel deserto con due lune, guglie di roccia contro il sole al tramonto e un ornitottero nel bagliore, disegnato per Arrakis Control. Riempie gli schermi ultrawide e tiene in vista le lune sui telefoni.
- **Gli esempi condivisi dell'API del bot vengono controllati ogni giorno**: il workflow Updater Sync confronta ora anche gli esempi di contratto dell'API del bot in `tests/fixtures/bot-api/`, file per file, con la copia del repository del bot, oltre all'updater condiviso. Gira ogni giorno, sui push a `main` che cambiano una delle cartelle e sulle pull request che le toccano, e fallisce quando le copie differiscono, così dashboard e bot non possono più superare ciascuno i propri test di contratto con un contratto diverso. Una pull request passa finché una pull request aperta del bot porta la copia identica. `npm run updater:sync:check` esegue lo stesso controllo in locale (aggiungi `-- <bot-checkout>` per confrontare con un checkout).
- **I dati vecchi lampeggiano in giallo**: quando una classifica mostra una lettura vecchia mentre ne viene recuperata una nuova, il suo indicatore di stato diventa giallo e lampeggia (**Refreshing**, **Refresh delayed** o **Cached**) invece di restare grigio, così i numeri vecchi non passano per attuali. Torna a un **Current** verde fisso appena arriva la nuova lettura. Con il movimento ridotto l'indicatore resta giallo ma non lampeggia. Anche le classifiche PvP, Tempo di gioco, Ghiaccio lavorato e Migliori costruttori mostrano **Refreshing** invece di **Current** finché la loro lettura è vecchia.
- **Età in ore e giorni**: «Updated 768 minutes ago» ora diventa «Updated 12 hours 48 minutes ago».
- **I record dei dungeon si ricontrollano prima**: mentre è in arrivo una lettura dei dungeon più recente, la pagina controlla ogni minuto invece che ogni cinque, così i nuovi record compaiono poco dopo il loro arrivo.

### Correzioni

- **Show all resta in fondo**: nella pagina Personaggio, aprire **Show all** sotto Personalizzazioni mostra ora l'elenco intero tutto insieme con **Show less** sotto, invece di mettere il pulsante tra la prima dozzina e il resto.
- **Nessuna nota sui settori nel Bacino di Hagga**: la scheda **Field conditions** del Portale non dice più «Sector coordinates were not reported» per il Bacino di Hagga, che non ha settori. La nota resta per il Deserto Profondo quando mancano i suoi settori.
- **Nomi Discord con i due punti**: nella chat dal vivo, un messaggio inoltrato da Discord da qualcuno il cui nome visualizzato contiene due punti e uno spazio (come `Shai: Hulud`) mostrava come nome solo la parte prima dei due punti e il resto all'inizio del messaggio. Con il bot 2.0.28 o successivo appare il nome intero (`Shai:Hulud`) e il messaggio come è stato scritto. I messaggi inoltrati da bot più vecchi vengono ancora divisi ai primi due punti, perché la riga da sola non distingue un nome da un messaggio.
- **Classifica Solaris bloccata su «A refresh is on the way»**: un giro completo dei Solaris legge tre o più percorsi della Console per ogni personaggio, quindi su un server affollato poteva durare molto più della sua finestra di tre minuti e la classifica poteva restare per ore ad annunciare un aggiornamento. Ora un giro si ferma dopo due minuti e salva ciò che ha letto; i personaggi non raggiunti mantengono l'ultimo saldo finché un giro successivo non li raggiunge (l'ordine viene rimescolato ogni volta, così tutti vengono raggiunti in pochi giri). I personaggi in gioco vengono ancora riletti ogni 30 secondi. Un aggiornamento in attesa da molto più del solito ora dice **Refresh delayed** invece di prometterne uno.
- **Un aggiornamento che non finisce mai viene abbandonato**: qualsiasi lettura condivisa (classifiche, roadmap, storico del Landsraad e altre) il cui aggiornamento in background è ancora in corso dopo quattro volte il suo limite di tempo viene abbandonata, così la richiesta successiva ne avvia uno nuovo invece di aspettare per sempre.

### Note di aggiornamento

- **La banca del giocatore è spenta per impostazione predefinita**: imposta `BANK_ENABLED=true` (Pterodactyl: **Player Bank Enabled**) per aprirla, dopo averla provata su un server di test. Leggi prima `docs/features/bank.md`. L'equipaggiamento la cui riga d'inventario non indica i potenziamenti non può essere depositato.

## [2.0.35] - 2026-12-12

### Miglioramenti

- **La barra degli indirizzi mostra solo il nome del sito**: ogni pagina della dashboard mostra ora solo l'indirizzo del sito (`/`) nella barra degli indirizzi, invece dell'indirizzo proprio della pagina come `/vehicles` o `/guild?tab=operations`. Ricaricare riapre la pagina in cui eri, e i pulsanti Indietro e Avanti del browser scorrono ancora le pagine visitate. Vecchi link e segnalibri a una pagina aprono ancora quella pagina. Poiché l'indirizzo della pagina non è più mostrato, non puoi copiarlo dalla barra per condividerlo; i pulsanti di condivisione nella pagina (come schede giocatore e schede di soccorso) danno ancora un link completo.
- **Una pagina Personaggio più ordinata**: i pannelli si dividono ora in modo uniforme su due colonne (tre su schermi ultrawide), così una colonna non scende più molto sotto l'altra. Le personalizzazioni mostrano la prima dozzina con **Show all** per il resto, e le etichette di Journey hanno la maiuscola (**Story**, **Codex**).
- **Palco dell'avatar**: la pagina Personaggio ha un palco per il ritratto del tuo personaggio, pronto per un modello 3D del tuo personaggio di gioco con l'abbigliamento equipaggiato in un aggiornamento futuro. Fino ad allora mostra una sagoma con nome, livello e gilda.
- **Griglie di statistiche più pulite**: blocchi come **Vitals & progression**, **Survival** e **Combat & activity** stanno ora in vassoi arrotondati bordati come la loro scheda, senza la striscia più chiara che sembrava un'ombra fuori posto sul lato destro.
- **Progressione, Attività personali e viste attività**: le tre schede del riepilogo di progressione condividono una riga su schermi larghi, i filtri delle attività stanno insieme in un vassoio, e l'editor delle viste attività mette l'elenco dei widget accanto alla posta in arrivo e ai filtri delle attività. Le voci di menu come **All**, **Open** e **Task** hanno la maiuscola.
- **Storico del Landsraad**: il riepilogo di ogni mandato riempie la sua riga senza blocchi grigi di riempimento, mostra una barra di avanzamento delle casate decise ed elenca le casate dietro un chiaro interruttore **Houses**. Il pool dei decreti mostra i nomi completi con badge di stato colorati, dà ai decreti senza immagine un simbolo di pergamena invece di un riquadro vuoto e resta visibile mentre scorri i mandati.
- **Assistenza ai giocatori**: le schede dei volontari e delle richieste sono allineate, le richieste di aiuto usano tutta la larghezza, le categorie hanno la maiuscola (**Getting started**) e gli stati delle richieste usano i badge colorati (ambra se aperte, verde in corso o risolte, rosso se annullate).
- **Selettore della lingua**: il selettore della lingua nel piè di pagina ha un po' più di spazio e un'etichetta più semplice.

### Correzioni

- **Pubblicare una richiesta di aiuto**: dopo la pubblicazione, il modulo **Request help** ora si svuota, invece di tenere il tuo testo e mostrare un messaggio di errore sopra le schede.
- **Suoni di navigazione**: dalla 2.0.34 l'ascoltatore dei clic delle impostazioni audio poteva fermarsi sui link di navigazione della dashboard, quindi il suono di navigazione non partiva.

### Note di aggiornamento

- Speriamo l'ultimo push di stanotte ❤️

## [2.0.34] - 2026-12-12

### Miglioramenti

- **La navigazione resta nella dashboard**: la barra laterale, la barra in alto, i menu, le schede di sezione (come quelle della gilda e del Portale) e i risultati della tavolozza dei comandi non offrono più l'opzione **Apri link in una nuova scheda** del browser, e il clic centrale o il trascinamento non fanno nulla. Clicca o premi Invio per spostarti tra le pagine come prima. I link dentro le pagine, come l'invito Discord o i link GitHub della roadmap, restano link normali.
- **Bot 2.0.27 nella pagina Bot releases**: la copia delle note di rilascio del bot nella dashboard include ora il bot 2.0.27, così le sue note compaiono in **Bot releases** e nell'annuncio di rilascio del bot.

## [2.0.33] - 2026-12-12

### Miglioramenti

- **I punti Live e Online lampeggiano in verde**: il punto dell'indicatore **Live** del Portale, il badge **Online** della tua scheda personaggio, l'indicatore giocatori **Online** della mappa dal vivo e ogni altro badge di stato verde (come **Paid**, **Ready** o **All clear**) pulsano ora piano, così capisci a colpo d'occhio che sono aggiornati. I badge rossi e ambra restano fermi, e niente si muove se il tuo dispositivo chiede movimento ridotto.
- **Stati vuoti e non disponibili più chiari**: quando una classifica o un elenco non ha ancora nulla da mostrare, o la console di gioco non è raggiungibile, il messaggio sta ora centrato nella sua scheda sotto un piccolo indicatore (rosso quando qualcosa non è disponibile), invece di una sola riga di testo in un riquadro altrimenti vuoto. Vale per le classifiche Solaris, PvP, Tempo di gioco, Ghiaccio lavorato, Costruttori e Albo d'oro e per gli altri elenchi con lo stesso messaggio.
- **Il Portale è l'indirizzo principale**: il Portale si apre ora alla radice del sito (`/`) invece che su `/portal`. I vecchi link `/portal`, i segnalibri e i post su Discord funzionano ancora e portano alla radice. Ai visitatori non connessi viene chiesto di accedere e tornare al Portale, e accedere senza una pagina a cui tornare apre ora direttamente il Portale invece di passare dal vecchio indirizzo.
- **I link restano nella stessa scheda**: i link della dashboard, compresi l'invito Discord, i link del calendario, delle schede giocatore e i link GitHub della roadmap, si aprono ora nella stessa scheda invece che in una nuova.
- **Una pagina Stato dei servizi più ordinata**: ogni servizio sta nella propria scheda, e i giorni senza controlli sono tacche corte e tenui, così risaltano i giorni effettivamente registrati. Gli storici di gioco e le viste del calendario vuoti usano lo stesso stato vuoto centrato delle classifiche.
- **Più pagine si riempiono durante il caricamento**: **My guild**, **Community events**, **Progression** e la **Solaris Exchange** mostrano subito il titolo con i contorni dove andrà il contenuto, poi si riempiono man mano che arriva ogni lettura. Nella Solaris Exchange le tabelle appaiono subito e il tuo portafoglio e i turni recenti si caricano da soli.

### Correzioni

- **Un'API Console lenta non risulta più degradata**: alcune query all'API della Console richiedono normalmente 5–6 secondi, e la pagina **Service status** le contava come degradate colorandole d'ambra. Una risposta riuscita appare ora come **Operational** con il suo tempo accanto, e il controllo attende fino a 20 secondi prima di dichiarare la Console irraggiungibile. I giorni precedenti mantengono i colori con cui sono stati registrati.
- **Il punto dell'indicatore Live è di nuovo verde**: dalla 2.0.32 il punto dell'indicatore **Live** del Portale era grigio invece che verde.

## [2.0.32] - 2026-12-12

### Miglioramenti

- **Online e offline a colpo d'occhio**: la scheda personaggio del Portale mostra il tuo stato come badge, verde quando sei online e rosso quando sei offline. Il riquadro **Character** sotto **A colpo d'occhio** colora il suo stato allo stesso modo.

## [2.0.31] - 2026-12-12

### Miglioramenti

- **Un pannello Field conditions più semplice**: il pannello **Field conditions** del Portale non mostra più un orario **Last reading** separato, perché l'indicatore **Live** dice già quanto è recente la lettura. Il conto alla rovescia **Deep Desert wipe in** e la sua data stanno ora centrati in un riquadro proprio con un conto alla rovescia più grande.

## [2.0.30] - 2026-12-12

### Miglioramenti

- **Le pagine usano tutto lo schermo su monitor larghi e ultrawide**: la barra in alto, le schede di sezione e il contenuto delle pagine occupano ora tutto lo spazio accanto alla barra laterale a ogni larghezza, con gli stessi margini, invece di fermarsi prima e lasciare una fascia vuota a destra.
- **La mappa dal vivo riempie la sua cornice su schermi grandi**: la cornice della mappa prende tutta la larghezza della pagina e la mappa la copre da bordo a bordo. Sugli schermi ultrawide la cornice è limitata all'altezza della finestra, così non esce più dal fondo; trascina per vedere il resto. Lo schermo intero mostra ancora tutta la mappa.
- **Un nuovo banner del Portale**: la fascia dietro **Your world at a glance** è ora un'ampia scena di deserto al crepuscolo disegnata apposta, che resta nitida su schermi da 2560 e 3440 pixel invece di stirare l'immagine di accesso.
- **Un modulo di caricamento delle basi più ordinato**: le etichette e il pulsante del file nel modulo di caricamento delle basi usano gli stessi stili del resto della dashboard.
- **Bot 2.0.26 nella pagina Bot releases**: la copia delle note di rilascio del bot nella dashboard include ora il bot 2.0.26, così le sue note compaiono in **Bot releases** e nell'annuncio di rilascio del bot.

## [2.0.29] - 2026-12-11

### Nuove funzionalità

- **Il bot può verificare i suoi ruoli staff con la dashboard**: un nuovo feed solo per il bot, `GET /api/v1/bot/staff-roles`, condivide gli id dei ruoli Discord dietro i livelli proprietario, amministratore e moderatore (mai gli id utente dei proprietari né le autorizzazioni della dashboard). Il bot 2.0.26 lo legge all'avvio e avvisa quando uno dei suoi ruoli staff non dà accesso alla dashboard.

### Miglioramenti

- **Un'unica guida ai ruoli staff per bot e dashboard**: **Amministrazione › Staff roles** mostra come i sei ruoli staff del bot corrispondono ai tre livelli della dashboard, con un `.env` d'esempio per entrambi.

### Note di aggiornamento

- Per mappare il tuo staff, aggiungi `OWNER_ROLE_ID` del bot a `OWNER_DISCORD_ROLE_IDS`, i suoi ruoli di amministratore capo e amministratore a `ADMINISTRATOR_DISCORD_ROLE_IDS`, e i suoi ruoli di moderatore senior e moderatore a `MODERATOR_DISCORD_ROLE_IDS`. Lo staff in prova resta fuori dalla dashboard a meno che non lo aggiunga tu. Vedi `docs/administration/staff-roles.md`.

## [2.0.28] - 2026-12-11

### Nuove funzionalità

- **Controlla la chiave API della Console dalla pagina di amministrazione**: **Amministrazione › Convertitore di backup delle basi** ha un nuovo riquadro **Console API key** che elenca i tre permessi necessari ai backup delle basi e un pulsante **Check the key**. Chiede alla Console ogni permesso senza esportare né importare nulla e mostra quali sono concessi, quali mancano e se la Console è troppo vecchia per avere la route.

### Miglioramenti

- **Una home del Portale più ordinata**: il selettore **Hagga Basin** / **Deep Desert** è un controllo chiaro a due pulsanti e le schede **In breve** stanno su una sola riga regolare negli schermi larghi. La barra del **Landsraad** mostra una casella per casata, così un mandato senza casate decise appare come caselle vuote, e **Azioni rapide** ora ha spazio sopra e le sue tre colonne allineate.
- **Una pagina di manutenzione basi più chiara**: **Info basi › Manutenzione basi** ha un nuovo aspetto. Il grafico dell'acqua di ogni base ora si apre con il livello attuale, l'andamento del consumo e l'ora stimata dell'avviso, ha un asse del tempo e una linea di avviso etichettata, e mostra ora e livello di una lettura quando passi sopra, tocchi o usi le frecce. Le letture sconosciute sono una fascia discreta invece di file di punti interrogativi, i vuoti sono tratteggiati e una base senza letture utilizzabili lo dice invece di disegnare un grafico vuoto. La posta della manutenzione conta gli avvisi per priorità e **Aggiorna letture** è accanto all'impostazione dei DM di Discord.

### Correzioni

- **I rifiuti indicano il permesso esatto che manca**: quando la Console rifiuta un elenco di basi, un'esportazione di base o un'importazione con HTTP 403, la pagina di amministrazione e il log ora indicano il permesso mancante (per esempio `HTTP 403 (missing bases:export-backup)`) e spiegano come configurare la chiave. I membri vedono ancora solo che le importazioni non sono ancora consentite.
- **Una Console più vecchia non viene più segnalata come permesso mancante**: una Console che non conosce la route di esportazione dei backup delle basi risponde anch'essa 403. Ora quella risposta dice «aggiorna la Console» invece di chiederti di cambiare la chiave.
- **Aggiornamento dell'egg su Pterodactyl 2.0**: l'updater non prova più l'importazione degli egg di Pelican su un pannello Pterodactyl 2.0, che rispondeva `405`. Ora aggiorna l'egg tramite l'Admin API di Pterodactyl 2.0 quando `PTERODACTYL_CLIENT_KEY` appartiene a un amministratore root (oppure con `PTERODACTYL_ADMIN_USER` e `PTERODACTYL_ADMIN_PASSWORD`), altrimenti spiega una volta per release come importare l'egg a mano.

### Note di aggiornamento

- La chiave ha bisogno di `bases:read` oltre a `bases:export-backup` e `bases:import-backup`. Un elenco **Custom** su **Bases** non aggiunge `bases:read` da solo, quindi controlla che sia ancora spuntato (passando da Read+write resta spuntato). **Read+write** da solo non basta mai. Poi premi **Check the key** in **Amministrazione › Convertitore di backup delle basi** per confermare.

## [2.0.27] - 2026-12-09

### Correzioni

- **Il convertitore di backup delle basi dice perché non ha potuto imparare da una base**: l'apprendimento automatico contava come imparata ogni base che provava, anche quando la Console si rifiutava di esportarla, quindi **Amministrazione › Convertitore di backup delle basi** poteva mostrare «3 basi su 37 imparate» senza aver imparato nulla. Ora contano solo le basi arrivate davvero al convertitore, e ogni base che non è stato possibile esportare viene elencata con il motivo (alla chiave API della Console manca il permesso, la base non ha proprietario, l'esportazione è durata troppo o era troppo grande, la Console non era raggiungibile). Una base non riuscita viene riprovata dopo 6 ore (un giorno se non ha proprietario) invece di bloccare le altre, e **Impara da una base attiva** indica anch'esso il motivo.
- **Si può imparare dalle basi grandi**: le esportazioni di basi grandi con depositi pieni venivano troncate a 16 MiB e avevano solo 1 minuto. Ora possono arrivare a 256 MiB e durare fino a 5 minuti.
- **La pagina di amministrazione mostra la risposta della Console**: in **Amministrazione › Convertitore di backup delle basi** c'è **Cosa ha risposto la Console**, con stato HTTP, codice e messaggio della Console per le ultime esportazioni fallite (anche nel log), così si può risalire a un rifiuto anche quando la chiave ha già i permessi giusti.

### Note di aggiornamento

- La Console non consente mai a un livello Lettura o Scrittura su **Bases** di esportare o importare backup delle basi. Nella Console, in **Settings › API keys**, modifica la chiave della dashboard, imposta **Bases** su **Custom** (mantiene ciò che ha già) e spunta `bases:export-backup` e `bases:import-backup`. L'apprendimento riparte con il nuovo conteggio alla prossima esecuzione.

## [2.0.26] - 2026-12-09

### Correzioni

- **I nodi risorsa tornano visibili sulla mappa del Deserto Profondo**: sulla mappa in tempo reale del Deserto Profondo i nodi risorsa e gli altri indicatori venivano disegnati dietro il terreno, quindi non si potevano vedere né cliccare. Ora gli indicatori stanno sempre sopra il terreno, la griglia dei settori, le zone PvP, le aree di pericolo e i contorni delle regioni su ogni mappa in tempo reale, e il popup aperto di un indicatore resta sopra gli indicatori vicini.

## [2.0.25] - 2026-12-09

### Nuove funzionalità

- **Il convertitore di backup delle basi impara da solo**: nessuno deve più insegnargli a mano i nuovi pezzi da costruzione. Ogni 30 minuti la dashboard esporta alcune basi dalla Console, prima quelle da cui non ha mai imparato e poi quelle da cui ha imparato da più tempo, e impara i nuovi tipi di pezzi e oggetti e la versione attuale del gioco. Quando converti una base con pezzi che non conosce ancora, li impara subito dalla tua base e riprova, e quando il gioco è stato aggiornato e il server rifiuta un'importazione per la vecchia versione, impara la nuova versione da una base attiva e invia l'importazione ancora una volta. **Amministrazione › Convertitore di backup delle basi** mostra da quante basi ha imparato e gli ultimi tipi aggiunti; lì si può ancora imparare a mano da una base.
- **Carica un vero backup della base e tieni le tue casse**: **Backup delle basi** ora accetta anche un file di backup della base (`…_base-backup_….json`), non solo un download della base. La base viene ricostruita dai pezzi e dalle posizioni del backup, con casse di deposito, cisterne e ogni altro contenitore piazzati di nuovo ma vuoti, quindi nessun oggetto viene mai copiato. Poiché un backup li registra, il totem è orientato correttamente e la rivendicazione del terreno mantiene il suo centro originale. Alla dashboard viene inviata solo la disposizione, quindi anche un backup pieno di oggetti si carica in fretta.
- **Basi più grandi**: si accettano download e backup delle basi fino a 64 MiB (prima 8 MiB), e una base può avere fino a 50.000 pezzi da costruzione e 10.000 oggetti piazzati. Un backup ricostruito più grande del limite di importazione di 32 MiB del server si può comunque scaricare.

### Note di aggiornamento

- `BASE_BACKUP_AUTO_LEARN_MINUTES` (predefinito `30`, `0` disattiva la pianificazione) imposta ogni quanto impara il convertitore. Per imparare, la chiave API della Console deve avere `bases:export-backup`, come già per l'apprendimento manuale.

## [2.0.24] - 2026-12-08

### Nuove funzionalità

- **Arrakeen e Harko Village come le altre mappe live**: le mappe dei Social Hub ora usano lo stesso layout di Bacino di Hagga, Deserto Profondo e Polar Sink. Si aprono con la riga del titolo **Live map**, l'interruttore **Auto-refresh** e **Refresh**, i pulsanti **Map view** per ogni mappa e una riga **Overview** con quanti indicatori sono visibili, quanti punti di interesse ha l'hub, lo zoom e se il tuo personaggio è nell'hub. Accanto alla mappa, **Search map** trova venditori, addestratori, luoghi e contratti per nome, e **Layers** elenca il tuo personaggio e le **Locations**, **Services and trainers** e **Contracts** dell'hub, ciascuno con un conteggio, la sua icona e una casella (le tue scelte sono salvate per mappa). I contratti partono nascosti per mantenere l'hub leggibile; spuntali in **Layers** per mostrarli. Sopra la mappa ci sono i pulsanti **Zoom in**, **Zoom out** e **Fit map** e il cursore dello zoom; trascina per spostarti e usa la rotella del mouse per lo zoom. Venditori, Banca della Gilda, Borsa CHOAM, Consolato Imperiale, Dojo di Duncan, taxi e rappresentanti delle casate ora usano le icone di mappa della RedBlink Console, il tuo personaggio la stessa icona giocatore delle altre mappe, e passare sopra o cliccare un indicatore apre lo stesso popup delle mappe live.
- **Immagini degli oggetti più leggere dall'ultima RedBlink Console**: ogni immagine degli oggetti (2.504 in tutto) è stata aggiornata da RedBlink Console v1.4.76, che le fornisce a 256 colori. Hanno lo stesso aspetto, ma ora pesano circa 32 MB invece di 112 MB, quindi le pagine di magazzino, mercato e personaggio caricano le immagini più in fretta e il download della dashboard è più piccolo di circa 80 MB.
- **Area moderatore, amministratore e proprietario**: lo staff ora ha tre livelli, proprietario, amministratore e moderatore, e un livello superiore ha tutti gli strumenti di quelli inferiori. Lo staff vede una nuova sezione **Staff** in fondo alla barra laterale (e nel menu del telefono) con **Moderation**, **Administration** e **Owner**, ciascuna con le sue pagine come schede. L'accesso viene ancora verificato con Discord a ogni pagina e azione, e tutto ciò che cambia l'accesso di qualcuno ti chiede prima di confermare che sei tu (un accesso recente o un codice dalla tua app di autenticazione). Ogni azione dello staff viene scritta nel registro di controllo.
- **Area di moderazione**: i moderatori hanno una dashboard con i membri in timeout o bannati, l'attività recente dello staff e la configurazione in due passaggi, accanto a Moderator cases e Marketplace moderation. La nuova pagina **Members** cerca un membro per ID utente Discord e mostra il suo nome nel server, il livello staff, se ha un account sulla dashboard e il suo accesso. I moderatori possono tenere note private dello staff su un membro, **metterlo in timeout dalla dashboard** da 1 ora a 7 giorni con un motivo, revocarlo o **disconnetterlo ovunque**. Un timeout disconnette subito il membro e gli impedisce di accedere fino alla fine; non tocca mai Discord né il gioco. Lo staff può agire solo su membri di livello inferiore al proprio.
- **Un'area di amministrazione più completa**: gli amministratori hanno tutto ciò che hanno i moderatori, più **Site controls**: un banner di annuncio in cima a ogni pagina (informazione o avviso, mostrato finché non viene rimosso o da 1 ora a 1 settimana) e una **modalità manutenzione**, che mostra ai membri il tuo messaggio al posto delle pagine con accesso mentre lo staff continua a lavorare. Una pagina **Audit log** ricercabile filtra accessi, rifiuti e azioni dello staff per evento, membro ed esito, e gli amministratori possono **bannare** un membro dalla dashboard senza data di fine. Health, trasferimenti di Solaris, premi settimanali, il convertitore di backup delle basi e i backup Redis ora sono schede della stessa sezione.
- **Area proprietario**: i proprietari hanno tutto ciò che hanno gli amministratori, più una dashboard di chi fa parte dello staff con un punteggio di sicurezza, una pagina **Staff** per dare o togliere l'accesso da moderatore e amministratore della dashboard a un membro senza ruolo Discord, e una pagina **Security** per richiedere un'app di autenticazione per ogni azione dello staff, mettere gli strumenti dello staff in **blocco di emergenza** (solo i proprietari mantengono l'accesso fino allo sblocco), disconnettere tutto lo staff concesso dalla dashboard e scaricare il registro di controllo.
- **Dashboard dello staff**: le pagine Moderation, Administration e Owner si aprono su una dashboard completa nello stile della Console. La **dashboard Moderatore** mostra casi aperti, non assegnati e più vecchi, nuovi casi della settimana, membri limitati, annunci nascosti, la coda dei casi (dal più vecchio), casi aperti per tipo, un grafico a 14 giorni di nuovi casi e attività dello staff, e le azioni recenti dello staff. La **dashboard Admin** aggiunge i giocatori online ora con i picchi di oggi e della settimana e un grafico a 24 ore, ogni controllo dello stato dei servizi con la disponibilità a 30 giorni, i cambi di stato recenti, se il bot si sta segnalando, accessi e rifiuti per ora, la composizione degli eventi di controllo, la memoria della dashboard, il ritardo dell'event loop, gli errori a monte e i worker in background, i Solaris in circolazione con i personaggi più ricchi, e quanti trasferimenti e premi settimanali aspettano un amministratore. La **dashboard Proprietario** aggiunge un punteggio di sicurezza su 100 con una lista di cosa sistemare, l'elenco dello staff (e se ognuno è ancora nel server Discord), i ruoli staff per livello, l'attività dello staff per giorno e per persona, le azioni dello staff rifiutate e quali funzioni opzionali sono attive (mai i loro valori). Ogni dashboard termina con un lanciatore per ogni strumento del tuo livello, e la sua scheda nella barra laterale ora si chiama **Dashboard**. Una fonte lenta o non disponibile mostra una nota invece di bloccare la pagina.
- **I numeri del bot nelle dashboard dello staff**: con il bot 2.0.24, la **dashboard Moderatore** mostra i ticket Discord aperti e non presi in carico, i ticket al giorno e per categoria, il tempo mediano di chiusura, le catture dell'honeypot e le candidature staff in attesa. La **dashboard Admin** mostra i membri Discord e quanti sono online, i messaggi archiviati al giorno, i ticket aperti, i suggerimenti, i giveaway in corso, i membri con livelli, i promemoria in sospeso e le stanze vocali private. Il bot invia solo numeri, ogni 5 minuti, alla nuova rotta API del bot `POST /api/v1/bot/stats` (lo stesso `BOT_API_TOKEN` della sua segnalazione). Un pannello indica quando il bot non li ha ancora inviati o ha smesso.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **La cura delle basi si controlla da sola**: non devi più aprire **Base upkeep** per tenerla aggiornata. La dashboard controlla da sola acqua e autonomia del generatore delle basi di ogni membro con accesso circa ogni 30 minuti, così la casella della cura è pronta appena la apri (premi **Refresh readings** per una lettura immediata), e il grafico della cronologia dell'acqua si riempie anche tra una visita e l'altra. Se l'acqua o l'autonomia del generatore di una base scende alla tua soglia (10% d'acqua e 24 ore di generatore, o le tue soglie in **Base plans**), il bot Discord ti manda un DM con la base che ha bisogno di acqua o carburante e quando il generatore dovrebbe esaurirsi, più un altro se diventa critico. Nulla si ripete finché la base non viene rifornita. Togli la spunta da **Send me a Discord DM when water or generator runtime gets low** nella casella della cura per disattivare i DM.
- **Avvisi di prezzo del mercato via DM Discord**: gli avvisi di prezzo nella watchlist del **Market planner** non aspettano più che tu controlli gli annunci. La dashboard controlla circa ogni 10 minuti il prezzo richiesto più basso di ogni oggetto osservato, e quando scende al tuo avviso basso o sale al tuo avviso alto, il bot Discord ti manda un DM con l'oggetto, il prezzo e il tuo avviso. Ogni superamento invia un DM (il prezzo deve rientrare nel tuo intervallo prima del successivo) e il tempo di attesa dell'osservazione resta valido. Togli la spunta da **Send me a Discord DM when a watched price crosses my alert** nella watchlist per disattivarli.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Le tue basi su Discord con `/base`**: il nuovo comando `/base` del bot mostra per ognuna delle tue basi l'acqua, quando dovrebbe finire e quando finisce il carburante del generatore, con le stesse letture di **Base upkeep**.
- **Una barra superiore più ordinata**: su desktop, la barra sopra ogni pagina ora è un pannello Console a sé, con lo stesso bordo, gli stessi angoli e lo stesso riempimento del pannello di pagina sotto e un breve accento ambra sul bordo superiore. Mostra l'icona della pagina in un riquadro, nomina la sezione della barra laterale e la pagina in cui ti trovi (per esempio **World / Base Marketplace**) con la descrizione di una riga propria della pagina, invece della stessa riga ovunque, e il pannello di pagina non ripete più il nome della sezione. Le luci delle feste pendono dal bordo inferiore della barra. I pulsanti di suono, colori, ⌘K, notifiche e account sono ora una fila di pulsanti coordinati con il bordo e il bagliore viola al passaggio della barra laterale. Nel Portale, i link Quick actions sono semplici pulsanti Console invece di link sottolineati, le piccole etichette usano lo stesso stile di intestazione del resto della pagina e **Save current settings as activity** ha più spazio sopra la barra del layout. Lo sfondo e il bordo della barra laterale ora scendono per tutta la pagina sulle pagine lunghe.
- **Atmosfera di Capodanno**: quando si tolgono le luci di Natale, la dashboard mette da sola un'atmosfera di Capodanno dal 31 dicembre al 2 gennaio (ora della costa est USA): una ghirlanda dorata con palline oro e champagne lungo la barra superiore, coriandoli scintillanti argento, oro e viola sotto, un caldo bagliore dorato nella barra e un'etichetta di versione dorata nella barra laterale. Come le luci, è puro CSS e scintilla solo se il tuo dispositivo consente le animazioni.
- **Impostazioni del server per il bot Discord**: il pannello informazioni server del bot Discord ora può seguire le impostazioni reali del server. Un nuovo feed per il bot, `GET /api/v1/bot/server-config` (token del bot, 30 al minuto), gli fornisce la stessa lettura della pagina **Server config**: le impostazioni del server e le righe di `Game.ini` / `Engine.ini` di cui i giocatori hanno bisogno, senza password, token, indirizzi e porte. Sulla dashboard non cambia nulla.
- **Eventi della community su Discord e nel tuo calendario**: il post Discord di un evento pubblicato ora ha i pulsanti **Join**, **Leave** e **My status**, così i membri possono iscriversi direttamente su Discord. Premere Join occupa lo stesso posto di **Register for event** sulla dashboard (gli stessi 100 posti e la stessa lista d'attesa), e il post mostra quanti partecipano e quanti aspettano, aggiornato entro un minuto. I pulsanti scompaiono quando l'evento inizia. Il post e ogni evento in **Community events** hanno anche i link **Google Calendar** e **Apple / Outlook (.ics)**, e **Community events** e **Community calendar** hanno una riga **Subscribe**: aggiungi una volta il feed del calendario in Google Calendar, Calendario di Apple o Outlook e ogni evento pubblicato comparirà lì e resterà aggiornato. Il feed elenca solo gli eventi pubblicati con una data, mai chi si è iscritto. I membri iscritti ricevono ancora i DM di promemoria del bot prima dell'inizio (`EVENT_REMINDER_MINUTES`), e ora il bot può anche menzionarli in un canale.
- **Trova un membro per nome o personaggio, con un'unica cronologia**: la pagina **Members** in Moderation ora cerca per nome Discord, nome del personaggio in gioco o ID utente Discord, ed elenca ogni risultato con il suo personaggio e quando la dashboard l'ha visto l'ultima volta. Aprendo un membro si vede un'unica cronologia, dal più recente, che riunisce la moderazione Discord (ban, unban, espulsioni, timeout e blocchi AutoMod, inviati dal bot 2.0.24 chiunque li abbia fatti), le azioni dello staff della dashboard su di lui, le note dello staff e la creazione del suo account, con un filtro per fonte. I moderatori vedono le stesse voci che possono già leggere nel registro di controllo. La moderazione Discord arriva alla dashboard tramite la nuova rotta API del bot `POST /api/v1/bot/moderation-events` (lo stesso `BOT_API_TOKEN` delle altre rotte del bot) e viene conservata per un anno, fino a 100 voci per membro.
- **Schede giocatore pubbliche**: in **Privacy** ora puoi attivare una scheda pubblica per il tuo personaggio collegato con le tue posizioni in Solaris, PvP, tempo di gioco, Processed Ice e costruzione di basi, e le tue vittorie e i tuoi podi nella Hall of fame. Scegli quali parti mostra (Processed Ice e costruzione di basi partono nascosti) e ottieni un link difficile da indovinare, che puoi copiare, sostituire con uno nuovo (il vecchio smette di funzionare) o disattivare in qualsiasi momento. Incollato su Discord o altrove, il link mostra un'immagine di anteprima della scheda. La scheda non mostra mai il tuo nome Discord, le tue basi o dove ti trovi, è nascosta ai motori di ricerca e mostra solo cifre che le classifiche hanno già letto, quindi aprirla non rallenta mai il server di gioco.
- **I DM del bot nella tua lingua**: i DM di promemoria, manutenzione e avvisi di mercato del bot ora usano la lingua che hai scelto sulla dashboard, così arrivano nella tua lingua anche se Discord non comunica al bot la tua lingua in un DM.
- **Gli ultimi dati invece di riquadri vuoti**: quando il server di gioco è lento o non risponde, le pagine Portale, Personaggio, Magazzino, Base Info, Progressi, Gilda, Mercato e Flotta continuano a mostrare gli ultimi dati visti dalla dashboard, con **Showing the last data we saw · as of** e l'ora, invece di un riquadro vuoto "non disponibile". Ogni pagina che ancora non riesce a caricarsi mostra cosa è andato storto con un pulsante **Retry** che ricarica solo quella pagina.
- **Più comoda sul telefono**: le file di schede (Base Info, Classifiche, Map view e le altre) ora stanno su una riga che scorri di lato, con la scheda aperta in vista e una leggera sfumatura dove ci sono altre schede nascoste. Il menu del telefono ora elenca prima le pagine, con **Search** e **Themes** sotto.
- **Il mercato come tabella con andamento dei prezzi**: il Mercato ora è una vera tabella con immagine, nome e grado di ogni oggetto, il prezzo richiesto più basso, una linea di andamento a 7 giorni con la variazione percentuale, unità e ordini, e un pulsante **Plan**. La dashboard registra i prezzi ogni 10 minuti, quindi gli andamenti si riempiono nei primi giorni; fino ad allora una riga dice **Not enough readings yet**.
- **Il Portale si apre con ciò che conta**: il Portale ora inizia con una riga **At a glance**: il tuo personaggio e livello, i tuoi Solari, la base la cui acqua o il cui generatore finisce per primo, un conto alla rovescia alla prossima tempesta di Coriolis e quanti giocatori sono online ora. Obiettivi fissati, i tuoi widget e Quick actions seguono sotto.
- **Titoli nella barra superiore ovunque**: l'**Actionable inbox**, la **Landsraad history**, i giochi del casinò e ogni pagina di Moderation, Administration e Owner ora mostrano la sezione, il nome della pagina e la descrizione di una riga nella barra superiore (per esempio **Moderation / Cases**) come il resto della dashboard.
- **Pagine degli strumenti più corte con moduli a comparsa**: in **Expeditions** (segnalibri, percorsi, diario e schede di soccorso) e nel **Market planner** (osserva un oggetto, cestino, progetti e filtri salvati), i moduli per aggiungere ora si aprono in una finestra a comparsa da un pulsante e si chiudono al salvataggio, così gli elenchi vengono prima. **Storage**, **Privacy** e **Personal data** hanno introduzioni più brevi, e la spiegazione di Personal data si richiude. Un link **Plan** dal Mercato apre ancora subito il modulo di osservazione.
- **Avviso chiaro sul terreno del Deserto Profondo**: mentre il terreno ombreggiato del Deserto Profondo si carica, la mappa ora dice **Loading Deep Desert terrain…**, e se il tuo browser non riesce a disegnarlo (niente WebGL2) dice **Showing the flat map: terrain unavailable**, invece di mostrare in silenzio l'immagine piatta della sabbia.

### Note di aggiornamento

- Per usare l'area proprietario, imposta `OWNER_DISCORD_USER_IDS` con il tuo ID utente Discord (separa più proprietari con virgole) e/o `OWNER_DISCORD_ROLE_IDS` con un ruolo proprietario. `MODERATOR_DISCORD_ROLE_IDS` e `ADMINISTRATOR_DISCORD_ROLE_IDS` funzionano come prima; gli amministratori ora hanno anche gli strumenti da moderatore. Reimporta l'egg 2.0.24 su Pterodactyl per vedere le due nuove variabili del proprietario. Tutto resta spento finché non ne imposti almeno una.
- `HOLIDAY_THEME` ora sceglie tra due atmosfere: `auto` (predefinito) mostra le luci di Natale dal 1° al 30 dicembre e l'atmosfera di Capodanno dal 31 dicembre al 2 gennaio, ora della costa est USA. `christmas` o `new-year` forzano un'atmosfera tutto l'anno, `on` mostra quella del momento (Natale fuori stagione) e `off` le disattiva entrambe. Reimporta l'egg 2.0.24 su Pterodactyl per scegliere i nuovi valori dall'elenco.
- Le iscrizioni agli eventi su Discord richiedono il bot 2.0.24, `DISCORD_BOT_TOKEN` e `COMMUNITY_EVENTS_CHANNEL_ID` sulla dashboard (il post viene inviato con il token del bot, così il bot risponde ai suoi pulsanti) e `BOT_API_TOKEN` sulla dashboard con il `DASHBOARD_API_TOKEN` corrispondente sul bot. Per menzionare anche i membri iscritti in un canale prima di un evento, imposta `EVENT_REMINDER_CHANNEL_ID` su quel canale (reimporta l'egg 2.0.24 su Pterodactyl per vederla). Il feed del calendario è su `https://<your dashboard>/api/v2/events/calendar.ics` e non richiede l'accesso.
- Per la moderazione Discord nella cronologia dei membri, usa il bot 2.0.24 e dagli il permesso **View Audit Log**. Senza, la cronologia dei membri mostra solo le azioni e le note della dashboard.

## [2.0.23] - 2026-12-08

### Nuove funzionalità

- **Un nuovo aspetto in linea con la Console RedBlink**: ogni pagina usa ora lo stesso stile calmo e piatto della Console server di RedBlink. Schede e pannelli sono piatti con bordi sottili e angoli piccoli, i titoli delle pagine e delle sezioni sono più puliti, i pulsanti sono arancione spezia pieno con testo chiaro e lo sfondo ha un tenue bagliore caldo nell'angolo superiore. I colori che hai scelto, i temi colore personalizzati e le luci natalizie restano validi.
- **Navigazione in una barra laterale**: sugli schermi desktop (da 1280 pixel di larghezza in su) la dashboard è organizzata come la Console. Una barra laterale a tutta altezza a sinistra mostra in alto il nome Arrakis Control e la versione, poi ogni pagina come pulsante bordato sotto un'intestazione maiuscola della sua categoria (Assets, World, Community, Leaderboards, Casino e Personal), con la pagina corrente evidenziata. La barra sopra la pagina indica la pagina corrente e mantiene le notifiche e il menu del tuo account, e ogni pagina sta in un unico grande pannello. Telefoni e schermi più piccoli mantengono il menu a scomparsa.
- **Mappa live organizzata come quella della Console**: le mappe del Bacino di Hagga, del Deserto Profondo e di Polar Sink si aprono ora con la riga del titolo **Live map** della Console e un interruttore **Auto-refresh** (attivo per impostazione predefinita; disattivalo per tenere ferma la mappa finché non premi **Refresh**). Un riquadro **Map view** ha pulsanti per passare da una mappa all'altra, un selettore **Partition** quando i dati in tempo reale hanno più di un'istanza, e una riga **Overview** che mostra quanti indicatori sono visibili, quanti sono dentro la mappa, lo zoom, se il tempo reale è attivo, la disposizione del Deserto Profondo e il conto alla rovescia di Coriolis. Accanto alla mappa, una casella **Search map** trova giocatori, basi e veicoli per nome o proprietario, e l'elenco **Layers** raggruppa i livelli in **Spice & Resources** e **World**, ciascuno con un conteggio, la sua icona sulla mappa, una casella di spunta e un **+** per mostrarne i sottotipi. Spuntare la casella di un gruppo mostra o nasconde l'intero gruppo in una volta. Sopra la mappa ci sono i pulsanti **Zoom in**, **Zoom out** e **Fit map**, un cursore di zoom e un promemoria: trascina per spostarti e usa la rotellina del mouse per lo zoom. Le tue scelte di livelli vengono salvate per ogni mappa.
- **Indicatori e popup della mappa come quelli della Console**: ogni indicatore sulle mappe live usa ora le icone e i segnali della Console: gli stessi badge dei campi di spezia, icone di risorse e punti di interesse, icone di venditori e rappresentanti delle casate, punti dei giocatori ed etichette LIVE per gli indicatori in tempo reale. Passa sopra un indicatore per vedere l'anteprima del suo popup, o cliccalo per tenerlo aperto. Il popup mostra nome e tipo, un elenco **Found here** con l'immagine di ogni oggetto per luoghi come grotte, relitti e stazioni commerciali, il proprietario di basi e veicoli, la mappa e l'istanza, il settore e la posizione, con un link a Holdings o Vehicles per le tue basi e i tuoi veicoli. Clicca sulla mappa o sulla **×** per chiuderlo.
- **Regioni e zone di pericolo nel Bacino di Hagga**: il livello **Regions** disegna ora le regioni con nome del Bacino di Hagga (come già faceva su Polar Sink) con i bordi tratteggiati e le etichette della Console, e le zone di pericolo del gioco (radiazioni basse e alte, sabbia tamburo e sabbie mobili) sono disegnate come aree ombreggiate che puoi attivare e disattivare in **Layers**, al posto di singoli segnaposto.
- **Nuova immagine della mappa del Bacino di Hagga**: il Bacino di Hagga usa l'immagine di mappa più recente e nitida della Console RedBlink, con tutti i dettagli quando ingrandisci.
- **Una sola voce Live map e niente pagina Home**: la barra laterale ha una sola voce **Live map** invece di cinque link alle mappe; usa i pulsanti **Map view** sulla mappa per passare tra Bacino di Hagga, Deserto Profondo, Polar Sink, Arrakeen e Harko Village. Anche **Base Marketplace** e **Share a base** sono ora un'unica voce, con le schede **Browse bases** e **Share a base** in cima alla pagina. La pagina Home non c'è più: aprendo la dashboard ti viene chiesto di accedere se non l'hai già fatto, poi vai direttamente al Portale. Anche il nome Arrakis Control nella barra laterale e in quella superiore porta al Portale.
- **La nostra pagina di stato dei servizi**: il report di hosting di HetrixTools non c'è più. **Service status** mostra ora una bacheca live che la dashboard controlla da sola una volta al minuto: il server di gioco, ogni server di mappa, il database del gioco, RabbitMQ, il router della chat di gioco, il Director, il gateway del server, l'elenco server di Funcom, l'API della Console e il feed della mappa live, oltre alla dashboard, Redis, il bot Discord, il database del bot, il ponte chat di Discord e il lettore musicale. Ogni riga dice se è operativo, degradato, fuori servizio o non configurato, con un breve motivo, e ha una barra per ciascuno degli ultimi 90 giorni (30 su telefono) e la sua disponibilità. Un banner in alto riassume tutto e un elenco **Recent status changes** mostra quando qualcosa è andato giù o è tornato. La pagina si aggiorna ogni minuto finché è aperta.
- **Gli aggiornamenti di Dune Docker si installano da soli**: punta il webhook **Generic JSON** della Console RedBlink (Updates: Game update available e Console update available) verso la dashboard, e quando la Console trova una nuova build del gioco o una nuova versione di Dune Docker, la dashboard dice alla Console di installarla subito invece di aspettare che qualcuno prema Update. Ogni messaggio deve portare la firma della Console, i messaggi vecchi o ripetuti vengono ignorati e ogni versione viene installata una sola volta. Un aggiornamento del gioco segue la coda di riavvio della Console, quindi i giocatori online ricevono il suo conto alla rovescia quando la coda è attiva.
- **Pagina Server config**: una nuova sezione **Server** nella barra laterale ha una pagina **Server config** che mostra come è configurato il server, letta dal vivo dal server ogni paio di minuti: impostazioni del server come vermi delle sabbie, tempeste, veicoli per giocatore e moltiplicatori di estrazione, e impostazioni di gioco come durabilità, costruzione e magazzino, ciascuna con il suo valore predefinito e un'etichetta **Changed** quando il server è diverso. Puoi cercare tra le impostazioni o mostrare solo quelle modificate. Sotto, **Your game files** mostra le righe esatte di cui hanno bisogno i tuoi Game.ini ed Engine.ini, con un pulsante **Copy**. Password, porte e altri valori privati non vengono mai mostrati. Changelog, Roadmap e Service status sono stati spostati nella stessa sezione.
- **Una barra laterale più corta con schede**: le pagine correlate sono ora un'unica voce della barra laterale, con le pagine come schede in alto: **Base Info** (Holdings, Base upkeep, Base Storage), **Fleet** (Vehicles, Expeditions), **Rankings** (tutte le classifiche), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile** e **Privacy**.
- **Zone PvP del Deserto Profondo**: un nuovo livello **PvP zones** sul Deserto Profondo colora le file PvP (da C a I) di rosso chiaro e le file PvE (A e B) di verde chiaro, ciascuna con un'etichetta, e puoi disattivarlo in **Layers**.
- **Pagina di accesso con il nuovo aspetto**: la pagina di accesso ora si abbina al resto della dashboard, con un pannello centrato su uno sfondo scurito del Bacino di Hagga, le schede Sign in e Sign up e gli stessi campi e pulsanti di ogni altra pagina.
- **Backup della base da un download della base**: una nuova scheda **Base backups** sotto **Base Info** trasforma un download della base (il file `…_base_<number>.json` di Download base nella Console) in un vero backup della base. Carica il file, vedi quanti pezzi di costruzione e oggetti posizionabili contiene, poi premi **Send to my base backups** per aggiungerlo al tuo personaggio collegato, oppure scarica il file di backup. Nel gioco, apri lo strumento di backup della base e posiziona la base come una base che hai raccolto, invece di usare lo strumento Solido. Il contenuto dei magazzini, i nomi dei contenitori, i danni, l'acqua e il carburante non fanno parte di un download della base, quindi la base torna vuota. Fino a 3 importazioni al giorno. Gli amministratori possono insegnare al convertitore nuovi tipi di pezzi da qualsiasi base live in **Administration → Base backup converter**, e dovrebbero farlo una volta dopo ogni aggiornamento del gioco.
- **Fasi della tempesta di Coriolis**: il pannello Field conditions del Portale ora fa il conto alla rovescia fino alla cancellazione del Deserto Profondo e mostra le fasi della tempesta (un avviso Communinet di 6 ore, circa 9 ore di formazione, circa un'ora al culmine, poi cancellazione e ripristino) con ogni orario nel tuo fuso orario e la fase attuale evidenziata, oltre a cosa cancella la tempesta e cosa resta al sicuro. Il riquadro Coriolis della mappa live indica la fase attuale, e il controllo di partenza delle spedizioni ora tiene conto della formazione della tempesta e ti chiede di partire almeno 1–2 ore prima della cancellazione. Gli orari vengono dalla Console del server; quando non segnala alcun ciclo, subentra il ripristino settimanale (martedì 10:00 UTC, Nord America ufficiale) e il pannello lo dice.

### Correzioni

- **Le pagine del Portale si aprono di nuovo velocemente**: cliccare su una pagina del Portale (Holdings, Upkeep, Storage, Character, Progression e altre) poteva richiedere da 30 secondi a un minuto mentre la dashboard rileggeva tutto il tuo personaggio dalla Console. Ora le pagine mostrano una sagoma di caricamento appena clicchi, il tuo personaggio viene conservato e aggiornato in background (solo la tua prima visita attende), la tua gilda viene trovata in un elenco di gilde condiviso invece di controllare ogni gilda per ogni membro, e una risposta lenta della Console non può più bloccare una pagina per più di circa 10 secondi.
- **La vista 3D della mappa non c'è più**: la vista 3D del terreno aveva un aspetto strano e la Console RedBlink non ne ha una, quindi ogni mappa ora si apre nella vista 2D più chiara, che si carica anche più velocemente.
- **Anteprima 3D delle basi rimossa**: l'anteprima 3D delle tue basi non c'è più, insieme alla sua pagina, al suo pulsante nella pagina Bases e a tutti i file di modelli 3D che usava, così come i vecchi file del terreno 3D del Bacino di Hagga. Il download della dashboard è circa 200 MB più leggero. I download dei progetti dalla pagina Bases funzionano ancora.

### Note di aggiornamento

- Nulla da cambiare sul tuo server. Le scelte di livelli salvate su una mappa restano.
- Per vedere il bot in Service status, il bot ha bisogno di `DASHBOARD_URL` e `DASHBOARD_API_TOKEN` (il `BOT_API_TOKEN` della dashboard), che usa già per promemoria e classifiche. La cronologia inizia a riempirsi dal primo minuto dopo l'aggiornamento.
- Per far aggiornare Dune Docker da solo: imposta `DUNE_WEBHOOK_SECRET` (16+ caratteri) e `DUNE_ADMIN_PASSWORD` (la password di amministratore della Console; le chiavi API della Console non possono avviare aggiornamenti) sulla dashboard, poi nella Console aggiungi un webhook **Generic JSON** con l'URL `https://<your dashboard>/api/v2/updates/dune-docker`, lo stesso segreto di firma ed entrambi gli eventi **Updates**. `DUNE_AUTO_UPDATE` sceglie cosa installare: `game,console` (predefinito), `game`, `console` oppure `off`. `DUNE_API_URL` deve essere HTTPS (o un indirizzo privato) perché la password venga inviata.
- Backup della base: la chiave API della Console usata dalla dashboard ha bisogno del permesso **bases: import-backup** per inviare le basi convertite ai giocatori, e di **bases: export-backup** per **Learn from live base** nella pagina di amministrazione.
- Se le pagine sono ancora lente, controlla la chiave API della Console usata dalla dashboard (`DUNE_API_KEY`): la Console consente a ogni chiave 60 richieste al minuto, a meno che tu non ne abbia scelte di più alla creazione, e la dashboard ne ha bisogno di molte di più. Crea una nuova chiave nella Console in **Settings → API keys** con **Requests per Minute** impostato ad almeno 3000, poi inseriscila in `DUNE_API_KEY`.

## [2.0.22] - 2026-12-07

### Nuove funzionalità

- **Più grafica del gioco**: 19 immagini di oggetti nuove e 457 aggiornate dall'ultimo aggiornamento del gioco, e gli oggetti che il gioco disegna con un'icona condivisa (varianti di set, campioni di colore, contratti) ora mostrano quell'icona invece di un riquadro vuoto. Le immagini provengono dalla console di RedBlink.
- **Chiavi di volta delle specializzazioni**: la pagina Personaggio mostra ogni ramo di specializzazione con la sua icona di gioco e il suo livello, e un elenco espandibile delle sue chiavi di volta con quelle che possiedi spuntate.
- **Personalizzazioni, ricerca e congelamento nella pagina Personaggio**: nuovi pannelli elencano i cosmetici sbloccati dal tuo personaggio, con le loro immagini, e i tuoi progressi nella ricerca, con la scheda Disciplina dell'acqua disegnata come le carte del gioco. Sopravvivenza ora mostra anche i tuoi accumuli di congelamento.
- **Veicoli custoditi**: i tuoi veicoli nel backup o custoditi per il recupero mancavano perché il gioco svuota il loro elenco di accesso. Ora compaiono nella pagina Flotta con un badge che indica quale dei due, e nella pagina Personaggio con la data in cui sono stati riposti. I veicoli senza una nostra immagine, come il Battle Tank, ricevono l'icona del gioco.
- **Capacità di carburante dei generatori**: le schede dei possedimenti mostrano il carburante dei generatori di una base rispetto a quanto possono contenere i suoi generatori, ad esempio "250 / 998 cells". Un "+" indica un tipo di generatore senza capacità nota, come il generatore a isotopi, quindi la capacità reale è maggiore.
- **Storico del Landsraad**: una nuova pagina **Landsraad history**, collegata sotto il pannello Landsraad del portale, elenca gli ultimi 12 mandati con il vincitore, chi teneva il seggio, il decreto in vigore e quello eletto, e il risultato di ogni casata con il suo simbolo, oltre all'elenco dei decreti con quale è in vigore, eletto, in rotazione o disattivato. Anche il pannello Landsraad del portale mostra i simboli delle casate e le immagini dei decreti.
- **Finestrelle del calendario dell’Avvento che si aprono davvero**: ogni finestrella ora sembra una piccola porta di legno con una ghirlanda intorno al numero e un pomello d’ottone, e le finestrelle di oggi brillano finché non le apri. Tocca una finestrella e ruota sui cardini con una pioggia dorata che svela il regalo, così ciò che c’è dietro resta una sorpresa fino all’apertura. Le finestrelle non ancora aperte sono ghiacciate e mostrano il giorno di apertura, il conto alla rovescia è su tessere stile orologio a palette e una barra a bastoncino di zucchero mostra quanti regali hai ritirato. Chi preferisce ridurre il movimento vede una dissolvenza leggera al posto dell’apertura.

### Correzioni

- **I regali dell’Avvento arrivati non mostrano più «In verifica»**: regali già arrivati nel tuo inventario potevano ancora mostrare «In verifica», perché la risposta del server di gioco non provava la consegna esattamente nella forma attesa dalla dashboard. Ora la dashboard accetta anche il controllo del server di gioco stesso quando consegna l’oggetto mentre sei in gioco, e quando una risposta non lo prova ancora, riconta l’oggetto nel tuo inventario e segna il regalo come consegnato se c’è. Un regalo che non si può ancora confermare mostra **Non ancora confermato** con un pulsante **L’ho ricevuto**, così puoi segnare tu stesso un regalo arrivato (in nessun caso viene inviato qualcosa due volte). Inoltre i regali aspettano che il gioco ti segnali completamente offline prima di essere inviati, non solo assente dalla lista online mentre esci o cambi mappa.

### Note di aggiornamento

- I nuovi dati richiedono una console RedBlink di dicembre 2026 (v1.4.75 o successiva). Con una console più vecchia quei pannelli indicano che i dati non sono disponibili e tutto il resto funziona come prima. Lo storico del Landsraad usa l'ambito `landsraad:read` già presente sulla chiave API della console.

## [2.0.21] - 2026-12-07

### Nuove funzionalità

- **Un aspetto più fresco e moderno su ogni pagina**: l'intera dashboard ha ricevuto una revisione del design perché ogni pagina sembri un'unica app. Schede e pannelli hanno angoli arrotondati più morbidi, bordi più leggeri e profondità a strati, i titoli delle pagine sono più grandi con una linea ambrata sfumata sotto, e pulsanti, caselle di testo, menu a tendina e schede condividono un'unica forma arrotondata con un leggero bagliore quando ci clicchi. Le classifiche e le altre tabelle hanno intestazioni di colonna più discrete, colonne numeriche allineate e un'evidenziazione sulla riga sotto il puntatore, le barre di avanzamento sono arrotondate, i badge di stato sono colorati e gli avvisi hanno una sottile barra colorata invece di un bordo pesante. I pulsanti dei menu e i menu a tendina della barra superiore sono arrotondati in coordinato. Sui telefoni le pagine usano un po' più di larghezza dello schermo e le schede mantengono lo stesso stile arrotondato. I caldi colori sabbia e scuri di Arrakis e le luci natalizie restano come prima.

### Correzioni

- **Il portale mostra il mondo di oggi, non quello dell'ultima visita**: dopo un periodo tranquillo il primo caricamento del portale mostrava la lettura dell'ultima volta che qualcuno l'aveva aperto, a volte vecchia di ore, così la mappa di calore dell'attività indicava «(non aggiornata)», i conti alla rovescia erano sbagliati e la barra **Fedeltà dei giocatori** diceva di non essere disponibile finché non cambiavi mappa. Una lettura più vecchia di due minuti ora non viene mai mostrata: la pagina attende qualche secondo una lettura nuova. Il conteggio delle fedeltà viene letto quando la pagina viene servita, quindi la barra compare appena arriva il primo conteggio, e i conti alla rovescia di Coriolis e Landsraad continuano a scorrere finché la pagina è aperta. Se il primo conteggio fallisce, viene ritentato dopo cinque minuti invece che a ogni visita, e il log della dashboard spiega il motivo.
- **Pannello del Landsraad più pulito**: il pannello del Landsraad nel portale è rifatto per armonizzarsi con il resto del portale e si legge meglio sui telefoni. Mostra il conto alla rovescia del mandato accanto al titolo, le casate vinte da ciascuna parte con una barra sottile per casate vinte e indecise, quale Casata detiene il seggio, il decreto in vigore e il prossimo, quando termina il mandato nel tuo fuso orario e un elenco espandibile di tutte le casate del tabellone con il vincitore o quanto è combattuta. I colori Atreides, neutrale e Harkonnen sono attenuati per accordarsi ai colori sabbia e spezia del portale, conteggio, nome e quota di ciascuna parte stanno su righe proprie così che nulla vada a capo male, e la barra indica quanti personaggi sono stati contati e quando. Piccole correzioni altrove nel portale: «1 base» e «1 veicolo» invece di «1 basi», e la scheda dell'Exchange non mostra più un trattino quando il numero di oggetti non viene comunicato.
- **I premi settimanali non restano più bloccati su «In attesa di un amministratore»**: quando il server di gioco non confermava il pagamento di un premio settimanale Solaris o delle run nei dungeon, il premio risultava in attesa di un amministratore, ma non c'era alcuna schermata dove un amministratore potesse intervenire, quindi restava bloccato. Gli amministratori hanno ora **Pagamenti dei premi settimanali** in Amministrazione (`/admin/prizes`), che elenca ogni premio non confermato con vincitore, settimana, saldo Solaris appena prima del pagamento e saldo attuale, e indica se il saldo è cresciuto dell'importo del premio. Dopo aver controllato la Console, segna il premio come **pagato** (non viene inviato nulla di nuovo e il premio continua a non contare per il guadagno settimanale di Solaris del vincitore) o **non pagato** (viene ripagato automaticamente la prossima volta che il vincitore è offline). Ogni decisione richiede la consueta conferma da amministratore e un motivo, e resta nel registro di controllo. I pagamenti da questa versione ricordano il saldo prima dell'invio; quelli più vecchi mostrano «Non registrato».
- **I premi pagati vengono riconosciuti come pagati**: quando la risposta del server di gioco a un pagamento di Solaris non è leggibile o non mostra il nuovo saldo (o non arriva mai), la dashboard ora rilegge il saldo del vincitore prima di arrendersi. Se è esattamente il saldo atteso dopo il pagamento, il pagamento conta come eseguito, così un premio arrivato davvero viene segnato come pagato da solo invece di attendere un amministratore. Questo vale anche per depositi e prelievi del casinò. Nulla viene mai inviato due volte, un giocatore che il gioco segnala online resta comunque a un amministratore, e il log della console ora indica cosa non corrispondeva.
- **I premi aspettano che il vincitore sia davvero offline**: il server di gioco conosce tre stati, Offline, Logging out e Online, e l'elenco dei giocatori online mostra solo Online. Un vincitore che stava uscendo o viaggiando tra le mappe mancava dall'elenco e veniva pagato in quel momento, e la risposta del server di gioco diceva poi che non era offline, così il premio veniva lasciato a un amministratore anche se era arrivato. Prima di pagare, la dashboard ora chiede direttamente al server di gioco del vincitore e paga solo quando è Offline.

## [2.0.20] - 2026-12-06

### Nuove funzionalità

- **L'egg Pterodactyl si aggiorna da solo**: con `PTERODACTYL_URL` e una chiave API di applicazione (`PTERODACTYL_APPLICATION_KEY`), ogni nuova versione ora aggiorna anche l'egg della dashboard, non solo il comando di avvio e l'immagine Docker del server. Le nuove impostazioni compaiono nella scheda Startup con i loro valori predefiniti, descrizioni, valori predefiniti e regole cambiati vengono aggiornati, le impostazioni non più esistenti vengono rimosse, e lo script di installazione e le immagini seguono la versione; la descrizione dell'egg indica la versione corrispondente, e i valori già impostati non vengono mai cambiati. Sui pannelli Pelican lo fa direttamente l'API (dai alla chiave lettura e scrittura degli Eggs). L'API di Pterodactyl non può modificare gli egg, quindi lì l'aggiornamento accede all'area di amministrazione come `PTERODACTYL_ADMIN_USER` con `PTERODACTYL_ADMIN_PASSWORD` (più `PTERODACTYL_ADMIN_TOTP_SECRET` se l'account usa l'autenticazione a due fattori), importa il nuovo egg, lo controlla ed esce; il reCAPTCHA del pannello deve essere disattivato. Senza l'accesso da amministratore, il nuovo egg viene salvato come `.arrakis/pterodactyl-egg.json` e la console indica le differenze una volta per versione. Viene modificato solo l'egg della dashboard, un accesso fallito viene ritentato non prima di 6 ore, e `PTERODACTYL_EGG_SYNC=false` lascia stare l'egg.
- **Tutte le impostazioni nel pannello**: ogni variabile dell'egg è ora visibile e modificabile nella scheda Startup del server, compresi i segreti che prima poteva vedere solo un amministratore del pannello, e l'egg offre anche `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` e `ARRAKIS_ENV_MIGRATE`. Chiunque abbia accesso a Startup sul server può leggere i segreti, quindi dai questo accesso solo a persone fidate.
- **Classifica del ghiaccio lavorato**: una nuova pagina **Ghiaccio lavorato** in Classifiche ordina i personaggi per ghiaccio lavorato, contando quello che portano addosso più quello conservato nelle basi che possiedono, con la suddivisione su ogni riga e una casella di ricerca. Una base condivisa conta solo per il proprietario, e la console di gioco viene letta al massimo ogni dieci minuti per tutti.
- **Migliori costruttori di basi**: una nuova pagina **Costruttori** in Classifiche ordina i personaggi per pezzi di costruzione nelle basi che possiedono, poi per oggetti piazzati, con il numero di basi di ciascuno e una casella di ricerca. Condivide un’unica lettura della console di gioco con la pagina del ghiaccio lavorato.
- **Barra Atreides contro Harkonnen**: il pannello Landsraad del portale ora mostra in una barra come si dividono i giocatori del server tra le Case, Atreides in verde a sinistra, i neutrali in bianco al centro e Harkonnen in rosso a destra, con numero e quota di ciascuno. L'elenco giocatori della Console non dice a quale Casa si è unito un giocatore, quindi ogni personaggio conta per la Casa con cui ha più reputazione di fazione; senza reputazione, o con la stessa per entrambe, è neutrale. Un solo conteggio serve tutti e si aggiorna al massimo ogni 15 minuti. Il nuovo `/factions` del bot legge gli stessi numeri da `GET /api/v1/bot/factions`.

### Note di aggiornamento

- Su Pterodactyl, importa una volta a mano l'egg della 2.0.20 (Admin → Nests → l'egg → Update Egg) perché esistano le nuove impostazioni di accesso da amministratore, poi compilale. Da lì in poi l'egg segue ogni versione da solo, dal successivo riavvio del server dopo l'aggiornamento.

## [2.0.19] - 2026-12-06

### Nuove funzionalità

- **Barra di navigazione più ordinata**: la barra in alto passa da undici a otto voci: **Home**, **Portale**, **Beni**, **Mondo**, **Community**, **Classifiche**, **Casinò** e **Personale**. **Beni** raccoglie le tue basi (proprietà, manutenzione, magazzino, anteprima 3D) e la tua flotta; **Mondo** raccoglie tutte le mappe dal vivo, Polar Sink compresa, accanto al Mercato e al Mercato delle basi; **Community** è divisa in Gilde, Chat e aiuto, Eventi e stagioni, e Notizie e stato; le classifiche di Solaris, dungeon, PvP e tempo di gioco e la Hall of fame hanno un proprio menu **Classifiche**; **Personale** ora inizia con il tuo personaggio e la tua progressione. Ogni pagina resta a un clic dalla barra, ogni menu è largo solo quanto i suoi gruppi e le pagine hanno icone proprie per distinguerle meglio. Sul telefono il menu chiude ogni sezione in una riga da toccare, e la sezione della pagina in cui ti trovi è già aperta. Tradotto in tutte le lingue della dashboard.

## [2.0.18] - 2026-12-05

### Nuove funzionalità

- **Classifica PvP**: una nuova pagina **PvP** in Community ordina i giocatori per uccisioni PvP, poi per meno morti, con le morti e il rapporto K/D di ciascuno, dalla cronologia dei combattimenti registrata dalla console di gioco (gli stessi numeri della pagina Personaggio). Contano solo gli scontri tra giocatori, quindi le morti per tempeste, vermi delle sabbie o cadute non contano mai, e i giocatori che non hanno mai combattuto in PvP non sono elencati. Mostra anche le ultime uccisioni di giocatori e da quando la console registra. Un'unica lettura condivisa al minuto serve tutti i visitatori. Il nuovo `/leaderboard pvp` del bot e il suo post PvP dal vivo usano la stessa classifica. Tradotta in tutte le lingue della dashboard.
- **Albo d'oro**: una nuova pagina **Albo d'oro** in Community mostra il podio di ogni gara settimanale di Solaris e dei dungeon delle ultime otto settimane e i personaggi con più vittorie settimanali. Legge i risultati settimanali salvati, quindi non costa nulla al server di gioco. Il nuovo `/leaderboard halloffame` del bot usa gli stessi risultati.
- **Trova un giocatore nelle classifiche**: le pagine **PvP** e **Tempo di gioco** hanno una casella di ricerca. Scrivi parte del nome di un personaggio per vedere solo le righe corrispondenti, con la loro posizione reale; maiuscole e accenti non contano, e il risultato è un link da condividere.
- **Note di rilascio via RSS**: il changelog ora ha un link **Feed RSS**, con un feed per la dashboard e uno per il bot (`/changelog/feed.xml` e `/changelog/feed.xml?project=bot`), così i lettori di feed e i bot di feed su Discord possono seguire le nuove versioni.
- **Depositi di Solaris più semplici per il casinò**: il riquadro **Deposita e preleva** del portafoglio ora controlla tutto prima di iniziare. Mostra se il tuo personaggio di gioco è collegato e se sei disconnesso dal gioco (con un pulsante **Controlla di nuovo**), e quanti Solaris hanno il tuo personaggio e il tuo portafoglio del casinò. Deposita e Preleva sono due grandi pulsanti, gli importi rapidi (1.000, 10.000, 100.000 e **Tutto**) riempiono la casella con un tocco, e un importo superiore a quello che hai viene segnalato prima di confermare. La hall del casinò ha un pulsante **Deposita Solaris** che ti porta direttamente lì.

## [2.0.17] - 2026-12-04

### Nuove funzionalità

- **Classifica del tempo di gioco**: una nuova pagina **Tempo di gioco** in Community ordina ogni personaggio per tempo di gioco totale, lo stesso valore mostrato dalla pagina Personaggio, cinquanta per pagina, accanto alle classifiche dei Solaris e dei dungeon. Viene aggiornata dalla Console ogni cinque minuti ed è condivisa da tutti i visitatori, quindi aprirla non costa nulla in più al server di gioco. Il nuovo `/leaderboard playtime` del bot e il suo post dal vivo del tempo di gioco usano la stessa classifica. Tradotta in tutte le lingue della dashboard.

## [2.0.16] - 2026-12-04

### Nuove funzionalità

- **La gara settimanale dei Solaris controlla i giocatori ogni 30 secondi**: per chiunque sia in gioco i Solaris vengono riletti ogni 30 secondi, tra gli aggiornamenti completi ogni 10 minuti, così la classifica **Questa settimana** e la classifica dei Solaris tengono il passo con quello che guadagnano i giocatori online. I Solaris in banca contano esattamente come le monete che porti addosso o conservi nelle tue basi, e la tabella settimanale ora mostra, accanto al guadagno, quanto ogni personaggio ha in banca, addosso e nel deposito delle basi. Un personaggio che per un attimo non è stato letto ora mantiene il suo posto invece di sparire dalla settimana. `SOLARIS_LIVE_SECONDS` cambia la frequenza (almeno 30) e `0` la disattiva; vengono letti solo i personaggi online, quindi il costo segue quante persone stanno giocando.
- **Più statistiche del personaggio**: la pagina Personaggio ha un nuovo pannello **Sopravvivenza** con salute, idratazione, dipendenza dalla spezia, sfinimento da calore (con un'etichetta **Colpo di sole**) e, quando il gioco la salverà, la barra del freddo dell'aggiornamento 1.6.0 del gioco con il suo stadio di congelamento. Un nuovo pannello **Combattimento e attività** mostra le tue uccisioni PvP, le tue morti PvP e il tuo rapporto K/D dalla cronologia dei combattimenti registrata dalla Console, le tue incursioni nei dungeon, il tuo tempo di gioco totale e il Ghiaccio lavorato che porti con te.
- **Il Deserto Profondo si apre in 2D e ricorda il suo terreno**: la mappa del Deserto Profondo ora si apre sulla mappa piatta, che compare molto prima della scena 3D (il pulsante **Mappa 3D** resta a un clic). Dopo che il terreno è stato disegnato una volta, il tuo browser ne conserva un'immagine per la disposizione Coriolis attuale e la mostra subito alla visita successiva mentre il terreno dal vivo si carica sotto. I file del terreno ora vengono conservati dal tuo browser finché una versione non li cambia, invece di essere scaricati di nuovo ogni ora.
- **Il terreno del Deserto Profondo sui telefoni**: il terreno piatto del Deserto Profondo ora viene disegnato su telefoni e tablet il cui chip grafico non supporta i formati di texture dei computer, invece di fallire con «EXT_texture_compression_bptc is not available». Questi dispositivi scaricano le stesse texture non compresse (circa 3 MB in più, una sola volta).

### Correzioni

- **Errori della chat di gilda più chiari**: quando il broker rifiuta un messaggio della chat di gilda, di solito perché l'utente broker della dashboard non può ancora scrivere su `chat.guild.*`, il log ora lo dice e nomina il canale della gilda, ad esempio `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. Prima dava la colpa a «checking chat.map», che non c'entrava nulla. Il messaggio inoltre appare subito come **non riuscito** invece di «sconosciuto», e non viene più inviato tre volte di fila a un broker che ha già detto di no.
- **La chat di gilda spiega perché un messaggio non ha raggiunto nessuno**: RabbitMQ restituisce un messaggio della chat di gilda quando nessun membro della gilda è online in gioco, perché nessuno ascolta il canale di quella gilda. La dashboard ora ti dice «Nessuno della gilda è online in gioco per riceverlo» invece di un semplice «non è stato possibile inviarlo», lo registra, e il primo messaggio di gilda dopo un riavvio aspetta un attimo la connessione invece di fallire.
- **Console più silenziosa**: il supervisore degli aggiornamenti non registra più «Up to date» a ogni controllo. Lo dice una volta all'avvio della dashboard e di nuovo solo dopo un cambio di versione; aggiornamenti trovati, installazioni e controlli falliti compaiono ancora. Anche il feed dei promemoria del bot, che il bot legge ogni minuto, non stampa più una riga `GET /api/v1/bot/reminders → 200` ogni cinque minuti; compare con `LOG_LEVEL=DEBUG`, e le richieste fallite registrano ancora un avviso.
- **Pagine più veloci ovunque**: aprire una mappa dal vivo faceva convertire al server della dashboard ogni immagine della mappa e ogni file del terreno in testo per calcolare un'etichetta di cache, bloccando l'intero server per circa un quarto di secondo per file. Una sola persona che apriva il Deserto Profondo rallentava ogni altra pagina per diversi secondi. Ora i file vengono inviati così come sono, e un browser che ne ha già uno riceve una rapida risposta «non modificato» invece dell'intero file.
- **Mappe molto più leggere**: una mappa adattata di Hagga Basin o del Deserto Profondo ora carica un'unica immagine da 0,5 MB invece di quattro riquadri per un totale di 23 MB; i riquadri a piena risoluzione si caricano solo quando ingrandisci abbastanza da averne bisogno, e mai dietro il terreno disegnato del Deserto Profondo. Anche la scena 3D usa l'immagine piccola. Una prima visita al Deserto Profondo è passata da circa 33 MB a circa 10 MB, e le visite successive arrivano dalla cache del tuo browser.
- **Caratteri più leggeri**: i due caratteri del sito ora vengono inviati compressi (WOFF2), 260 KB invece di 830 KB alla prima visita.
- **Nessuna attesa per Discord**: ogni 30 minuti il tuo accesso viene ricontrollato con Discord. Finché la tua sessione è ancora ben dentro il periodo di tolleranza, una pagina ora aspetta al massimo 1,5 secondi quella risposta e poi prosegue, invece di aspettare quanto ci mette Discord. Anche il riepilogo del mondo del portale viene mostrato dall'ultima lettura mentre se ne carica una nuova, invece di far aspettare un visitatore ogni 30 secondi.

## [2.0.15] - 2026-12-04

### Nuove funzionalità

- **Chat di gilda nella chat dal vivo**: i membri con un personaggio collegato hanno ora la chat della loro gilda nel selettore della chat dal vivo, chiamata **Chat di gilda · <nome della gilda>**. Vedi cosa dice la tua gilda nel gioco, con cronologia, ricerca e silenziamento come nella chat della mappa, e puoi rispondere: il tuo messaggio arriva a tutta la gilda nel gioco. Chat di gilda e di gruppo sono lo stesso canale nel gioco, quindi questo copre entrambe. Solo i membri di una gilda vedono la sua chat: la dashboard controlla il tuo personaggio nell'elenco della gilda sulla Console, ricontrolla ogni minuto finché la chat è aperta e non mostra nulla se non può controllare. Disattivato di default: imposta `CHAT_GUILD_ENABLED=true`. L'utente del broker ha bisogno di lettura su `chat.intercept` e scrittura su `chat.guild.*` (vedi la guida della chat dal vivo). Questo completa la voce #27 della roadmap.
- **Versione nell'intestazione**: il piccolo badge accanto al logo di Arrakis Control mostra ora la versione della dashboard in uso, come **v2.0.15**, invece del solo "V2", così vedi a colpo d'occhio se è arrivato un aggiornamento. Passaci sopra per leggere "Versione della dashboard" e il numero.
- **Note di rilascio tradotte per Discord**: l'API del changelog accetta `?lang=` (qualsiasi lingua della dashboard) e restituisce le note tradotte di ogni rilascio accanto a quelle inglesi, così il pulsante **Traduci** del bot sui post del changelog può mostrare ai membri le note nella loro lingua. Le traduzioni sono in `docs/changelog/translations/<language>/bot.md` e `dashboard.md`, nello stesso formato delle note inglesi. Una traduzione che non corrisponde più punto per punto alle note inglesi viene esclusa finché non è aggiornata, e senza `?lang=` l'API risponde esattamente come prima.
- **Unisciti al nostro Discord**: la pagina iniziale e la pagina di accesso ora rimandano al Discord della community, [discord.gg/crimsonskies](https://discord.gg/crimsonskies), e quando l'accesso ti respinge perché non sei ancora nel server, il messaggio rimanda direttamente all'invito. `DISCORD_INVITE_URL` cambia il link (un indirizzo `discord.gg` o `discord.com/invite`) e `off` lo nasconde.

## [2.0.14] - 2026-12-03

### Nuove funzionalità

- **Calendario dell'Avvento**: una nuova pagina **Calendario dell'Avvento** in Community ha 25 caselle, una per ogni giorno dal 1° dicembre a Natale, e dietro ognuna un oggetto gratuito nel gioco, da bicchieri d'acqua e kit medici all'inizio fino a lingotti di plastanio, liquore di spezia la vigilia e **The Emperor's Wings Mk6** il giorno di Natale. Ogni giorno a mezzanotte, ora della costa orientale USA, si apre una nuova casella, con un conto alla rovescia per la successiva, e le caselle perse restano aperte fino a fine dicembre. Premi **Riscatta regalo** quando vuoi, anche mentre giochi: l'oggetto viene aggiunto al tuo personaggio collegato uno o due minuti dopo la disconnessione. Un regalo per casella per ogni giocatore.
- **Atmosfera natalizia**: dal 1° dicembre a Capodanno una fila di luci scintillanti pende lungo la barra superiore, che si tinge di un po' di rosso e verde. Le luci restano ferme quando il dispositivo chiede movimento ridotto.
- **10 lingue in più**: oltre a inglese, tedesco e francese, ora puoi scegliere cinese (semplificato o tradizionale), italiano, giapponese, coreano, polacco, portoghese (Brasile), russo, spagnolo o turco dal menu delle lingue nel piè di pagina. Ogni pagina, i menu e la pagina di accesso sono tradotti, e date e numeri seguono la tua lingua. Alla prima visita la dashboard sceglie la lingua del browser se è tra queste. Altre lingue di Discord arriveranno nelle prossime versioni.
- **Mappa di Polar Sink**: il sud ghiacciato dell'aggiornamento 1.6.0 ha la sua mappa dal vivo in Mappe, con l'immagine della mappa del livello, il livello **Piattaforma di ghiaccio** (disattivalo per vedere cosa c'è sotto il ghiaccio) e le **Regioni** Calotta polare, Tundra polare e Concessione di Shakkad. Grotte polari, il dungeon Facility, le fonti di calore e le nuove risorse Ghiaccio glaciale, Plastica recuperata e Parti irradiate appaiono con le icone del gioco. È una mappa piatta; la vista 3D resta su Hagga Basin e sul Deserto Profondo.
- **Immagini degli oggetti della 1.6.0**: 408 nuove immagini di oggetti dall'aggiornamento 1.6.0 e 49 esistenti la cui grafica è cambiata, così magazzino, veicoli e mercato mostrano il nuovo equipaggiamento.
- **Terreno del Deserto Profondo più nitido**: la mappa piatta del Deserto Profondo è disegnata con un renderer più recente. La roccia è dipinta con le texture del gioco e illuminata con le sue normali, le fessure nelle scogliere sono chiuse, i muri di scudo e la sabbia oltre il bordo della mappa sono disegnati, e i pezzi piccoli si caricano più in fretta. Un nuovo livello **Curve di livello** segna i cambi di altezza, che la sola ombreggiatura non mostra vista dall'alto.
- **Aggiornamenti automatici più rapidi**: il supervisore degli aggiornamenti ora controlla GitHub ogni 2 minuti (`AUTO_UPDATE_INTERVAL_MINUTES`, che sostituisce `AUTO_UPDATE_INTERVAL_HOURS`; la vecchia impostazione funziona finché la nuova non è impostata). Senza `AUTO_UPDATE_GITHUB_TOKEN` controlla al massimo ogni 5 minuti, perché GitHub consente solo 60 richieste anonime all'ora per server; con un token una risposta invariata non costa nulla. Quando si raggiunge il limite di GitHub, attende l'orario di reset di GitHub invece di richiedere. Con il webhook dei rilasci su `/api/v2/updates/github`, un nuovo rilascio ora si installa in circa 10 secondi invece di 30.
- **Supporto del pannello Pterodactyl per gli aggiornamenti**: con `PTERODACTYL_URL` e una chiave API applicazione (`PTERODACTYL_APPLICATION_KEY`, Servers in lettura e scrittura), il supervisore allinea il comando di avvio e l'immagine Docker del server all'egg di ogni rilascio che installa, lasciando ogni impostazione com'è. Con una chiave API client (`PTERODACTYL_CLIENT_KEY`) riavvia anche il server una volta perché la modifica abbia effetto. Le variabili aggiunte da un egg più recente vengono indicate nella console, perché Pterodactyl non può modificare gli egg tramite la sua API. La dashboard non vede mai queste chiavi.

### Correzioni

- **Settori corretti nel Deserto Profondo**: la griglia dei settori e ogni etichetta di settore usano ora le celle disegnate dal gioco stesso (circa 269.650 per 269.217 unità). I vecchi quadrati da 250.000 unità mettevano nel settore sbagliato tutto ciò che era un po' lontano dal centro, sulla mappa, nelle spedizioni e nei link ai waypoint.
- **I veicoli restano sulla loro mappa**: ogni mappa mostra ora solo i veicoli la cui riga nomina quella mappa, così un veicolo nel Deserto Profondo non appare più su Hagga Basin.
- **I nuovi tipi di marcatore hanno una riga di legenda**: la legenda della mappa elenca ogni tipo di marcatore della lettura attuale, compresi quelli che il gioco aggiungerà, invece dei soli tipi già noti.

### Note di aggiornamento

- Il calendario dell'Avvento consegna gli oggetti tramite la Console come le ricompense stagionali, quindi richiede `DUNE_API_KEY` con accesso in scrittura ai giocatori. Senza, i riscatti vengono conservati e gli oggetti arrivano quando la consegna è configurata. `ADVENT_CALENDAR=false` disattiva il calendario e `HOLIDAY_THEME` (`auto`, `on` o `off`) controlla l'atmosfera natalizia.
- Polar Sink richiede una Console che conosca l'aggiornamento 1.6.0. Una Console più vecchia mostra "Polar Sink needs a Console updated for game update 1.6.0" su quella pagina e nient'altro cambia. Le posizioni vengono dal client di test 1.6.0 e vanno ancora confermate su un vero server 1.6.0.
- Il nuovo terreno richiede, come prima, un browser con WebGL2 e supporto alle texture BC7; altrimenti viene mostrata l'immagine piatta della mappa. Scarica circa 12 MB una volta e li tiene in cache, e un reset di Coriolis riscarica solo circa 0,25 MB.
- L'egg della dashboard usa ora l'immagine `ghcr.io/ptero-eggs/yolks:nodejs_22` (Node.js 22, dal progetto mantenuto di egg Pterodactyl) invece di `ghcr.io/pterodactyl/yolks:nodejs_22`. Importa il nuovo egg; i server con la vecchia immagine continuano a funzionare e, con l'integrazione del pannello configurata, il supervisore li converte e riavvia una volta. Altrimenti cambia l'immagine nella scheda Startup del server.
- Per i controlli ogni 2 minuti importa il nuovo egg di entrambe le app (sostituisce `AUTO_UPDATE_INTERVAL_HOURS` con `AUTO_UPDATE_INTERVAL_MINUTES`) e imposta `AUTO_UPDATE_GITHUB_TOKEN` (basta un token fine-grained senza permessi). Il nuovo supervisore parte al riavvio successivo a questo aggiornamento.

## [2.0.13] - 2026-12-02

### Nuove funzionalità

- **Gara settimanale di dungeon con premi**: la classifica dei dungeon ha una nuova scheda **Questa settimana**. Ogni dungeon completato durante la settimana (da lunedì a lunedì, UTC) conta come un run per ogni personaggio del gruppo, a qualsiasi difficoltà. Vince chi ha più run e, a parità, sta davanti chi ci è arrivato per primo. I vincitori della settimana scorsa sono mostrati con il loro premio, e i premi sono pagati in Solaris. Imposta gli importi con `DUNGEON_WEEKLY_PRIZES`, per esempio `500000,250000,100000`.
- **Contano le monete nella tua base**: la classifica Solaris ora aggiunge al tuo totale le monete Solaris custodite nelle basi che possiedi, in una nuova colonna **Nelle basi**. Spostare monete tra le tasche e la base non conta più come guadagno o perdita settimanale. Le basi in comproprietà contano solo per il proprietario, così nulla viene contato due volte.

### Correzioni

- **I premi settimanali vengono pagati automaticamente**: i vincitori non devono più cercare un pulsante **Riscuoti premio**. Chiusa la settimana, il premio intero di ogni vincitore viene accreditato in banca la prossima volta che è disconnesso dal gioco, di solito in uno o due minuti. I vincitori della settimana scorsa mostrano ora se ogni premio è **Pagato**, **Pagato quando offline** o **In verifica**. Il numero accanto a un vincitore, come +1.624, è quanto ha guadagnato quella settimana, non quanto gli è stato pagato.

### Note di aggiornamento

- I premi delle settimane precedenti mai riscossi (fino a otto settimane indietro) vengono pagati automaticamente dopo l'aggiornamento, appena ogni vincitore è offline. I pagamenti richiedono `DUNE_API_KEY` con accesso in scrittura ai giocatori, come prima.
- `DUNGEON_WEEKLY_PRIZES` è nuovo e vuoto di default (solo classifica). La prima lettura dei dungeon dopo l'aggiornamento segna solo l'inizio del conteggio, quindi i run precedenti all'aggiornamento non contano.
- La classifica Solaris ora legge le basi di ogni personaggio, quindi il suo primo aggiornamento dopo il rilascio richiede un po' più di tempo. Il fatto che il magazzino delle basi inizi a contare non cambia il guadagno settimanale di nessuno.
