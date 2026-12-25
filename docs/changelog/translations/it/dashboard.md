# Arrakis Control Dashboard – Note di rilascio (italiano)

<!-- Traduzione di docs/changelog/dashboard.md. Stesse sezioni e stesso numero di punti dell'originale, altrimenti la traduzione non viene usata. -->

## [3.0.6] - 2026-12-25

### Miglioramenti

- **Emoji personalizzate nei post Discord**: annunci di eventi, report e avvisi inviati dalla dashboard usano le emoji desertiche del bot.

## [3.0.5] - 2026-12-24

### Miglioramenti

- **Alberi di Natale**: ridisegnati come abeti più folti che poggiano sulla neve.
- **Log del database di gioco**: la dashboard ora segnala nel log quando si collega al database di Dune.

### Correzioni

- **Posizione degli alberi**: gli alberi di Natale tornano nell’angolo in basso a destra.

## [3.0.4] - 2026-12-23

### Fixes

- **Note di versione in tedesco**: le note della 3.0.3 sono ora scritte in tedesco. Mostravano il testo inglese.
- **Panoramica economica**: spazio tra i valori e le due tabelle sottostanti.
- **La slitta di Babbo Natale**: ridisegnata con Babbo Natale, un sacco di regali e tre renne al galoppo.
- **Grafici**: passa il mouse, tocca o usa i tasti freccia per scegliere un punto e leggerne il valore.
- **Neve**: i fiocchi ora sembrano veri fiocchi di neve a sei bracci.
- **Pagine delle dirette**: tutte le dirette di Dune: Awakening si possono sfogliare, 12 per pagina.
- **Dirette della community**: un canale in elenco appare solo mentre gioca a Dune: Awakening.
- **Loghi di gilda**: se un logo non si carica, ora anche in Safari compaiono le iniziali della gilda.
- **Alberi di Natale**: ora stanno in alto a destra invece di coprire i messaggi in basso.
- **Notifiche a comparsa**: i nuovi avvisi della posta entrano di lato, con un collegamento alla posta.
- **Avvisi sui territori di gilda**: la console ora spiega perché i territori non sono pronti, al massimo ogni dieci minuti, e tace mentre la prima lettura è ancora in preparazione.
- **Termini e privacy**: aggiornati per le valutazioni del chatbot, le domande nella chat di gioco, le dirette Twitch, i file degli annunci e le notifiche a comparsa.
- **Cumuli di neve**: la neve in basso ora sembra vera, con creste irregolari, ombre e luccichii.

## [3.0.3] - 2026-12-23

### New Features

- **Taglie su Discord**: il bot può mantenere una bacheca in tempo reale delle taglie attive, con il bersaglio, la ricompensa e chi ha pubblicato ciascuna. Il sito continua a mostrare il nome di chi le ha pubblicate solo a loro stessi e allo staff.

### Improvements

- **Log più silenziosi**: le chiamate riuscite dal bot Discord e i conteggi di routine dei messaggi di chat non vengono più stampati al livello di log predefinito. Avvisi, errori e interruzioni della chat sì.
- **Barra laterale della mappa in tempo reale**: ora scorre, così gli interruttori dei livelli restano raggiungibili.
- **Cronologia dello stato**: il riavvio giornaliero del server non colora più un giorno come degradato o non disponibile, compresi i giorni già registrati.
- **Grafici**: le dashboard dello staff e le ultime 24 ore del bot usano lo stesso grafico morbido del portale.
- **Casinò**: i tavoli usano le stesse schede e gli stessi angoli arrotondati del resto del sito.
- **Spaziature e valori**: la vetrina della stagione non tocca più le schede sottostanti, e l'uptime del servizio nella dashboard di amministrazione mostra 100% invece di 1.00%.

### Fixes

- **Pagina di stato**: le interruzioni di cinque minuti o meno non vengono più conteggiate nell'uptime né elencate, perché spesso si tratta di un solo controllo lento. Vale anche per i giorni già registrati.
- **Layout**: spazio tra i pulsanti Plan e Compare nel mercato, un piè di pagina che su desktop non preme più contro il bordo, e un registro di audit che su telefono non scorre più lateralmente.
- **Egg Pterodactyl**: gli aggiornamenti ora rinfrescano l'egg del pannello quando la sua descrizione non ha un numero di versione o ne ha uno più vecchio.
- **In diretta ora**: schede degli stream con immagine di anteprima, titolo, descrizione del canale, spettatori e durata della diretta, oltre ad altri streamer di Dune: Awakening.
- **Conto alla rovescia**: il conto alla rovescia di Natale ora è un orologio a palette.
- **Annunci**: allega fino a 4 immagini, GIF o video (50 MB ciascuno), pubblicati con l'annuncio. Richiede il bot 3.0.3.
- **Modulo annunci**: le caselle Channel e Ping a role non si sovrappongono più.
- **Convertitore di backup delle basi**: ciò che impara dalle tue basi ora viene conservato. Leggeva in modo errato la libreria salvata, quindi restava ai 61 oggetti piazzabili e 57 elementi di costruzione con cui è stato distribuito. Dopo l'aggiornamento reimpara ogni base.
- Il link di invito a Discord è stato sostituito con quello attuale.
- Le note di versione tradotte ora includono il bot 3.0.2.

## [3.0.2] - 2026-12-22

### New Features

- **Una roadmap più chiara**: avanzamento per stato a colpo d'occhio, raggruppamento per trimestre, stato o app, filtri più semplici e un pannello di dettaglio per ogni voce con descrizione ed elementi collegati.
- **Ogni voce della roadmap spiegata**: tutte le voci hanno ora una descrizione e un ID stabile di otto caratteri. Voti e follow vengono mantenuti, e il lavoro rilasciato nella 3.0.1 appare come Released.
- **Conto alla rovescia di Natale**: dal 1° dicembre un banner conta alla rovescia fino alla mezzanotte, ora della costa orientale, del 25 dicembre. Può essere ridotto e rimanda al calendario dell'avvento.
- **Una sorpresa per il giorno di Natale**: il 25 dicembre il banner offre un regalo da scartare, con un messaggio di ringraziamento e una scheda ricordo. Non dà alcuna ricompensa nel gioco.
- **Babbo Natale prende nuove rotte**: la slitta ora appare anche sui telefoni, arriva da punti diversi su percorsi diversi, vola sopra tutto senza bloccare i clic e a volte ha un elfo che sbircia.
- **Luci che sfarfallano una alla volta**: ogni luce dei pini agli angoli ora sfarfalla per conto proprio.
- **Checklist di gilda**: il capo gilda crea elenchi condivisi e ogni membro può spuntare le voci.
- **Ticket sulla dashboard**: lo staff legge e risponde ai ticket di supporto in Moderation → Tickets, li prende in carico, rilascia, chiude e riapre, e vede i nuovi messaggi senza ricaricare. Le trascrizioni chiuse ora sembrano una conversazione Discord.
- **Avvisi sulle richieste fallite**: il proprietario riceve un messaggio diretto e la bacheca di stato mostra un avviso quando aumenta la quota di richieste fallite.
- **Posticipa un tipo di DM**: sospendi per una settimana un tipo di DM del bot da `/notify`.
- **Avvisi di gruppo**: la casella in arrivo può raggruppare per categoria gli avvisi correlati.
- **Esportazione della gilda**: scarica il roster e i record della tua gilda come file JSON da My Guild.
- **Bacheca lavori**: pubblica contratti e ordini di creazione, o accettane uno, dalla nuova pagina Jobs o con `/job` in Discord.
- **Rapporto settimanale per il proprietario**: i proprietari ricevono il lunedì un messaggio sullo stato di salute e sull'uso delle risorse della dashboard.
- **Record e anniversari**: la hall of fame mostra i record settimanali e ogni anniversario viene segnalato.
- **Annunci e premi della community**: una bacheca di notizie e le votazioni dei membri per i premi di fine anno.
- **Spotlight, rivalità e casi di prova**: metti in risalto i membri, tieni il punteggio di rivalità amichevoli e forma i nuovi moderatori con segnalazioni inventate.
- **Prove dei casi**: i moderatori possono aggiungere prove a un caso aperto.
- **Quote e attività di gilda**: registra chi ha pagato questo mese e vedi le iscrizioni alle operazioni per membro.
- **Build, prestiti, tornei e clip**: quattro nuove pagine della community, condivise con Discord.
- **Obiettivi di gioco**: il bot può mostrare a un membro le sue spedizioni nei dungeon e i livelli di specializzazione.
- **La tua settimana**: una pagina con ciò che hai completato e ciò che sta per arrivare.
- **Post dei roster di gilda**: il bot può mantenere l'elenco dei membri di ogni gilda pubblicato in un canale Discord.
- **Rapporto sulle risorse**: il bot può registrare il suo uso di memoria, processore e disco per pianificare l'hosting.
- **Riepilogo della stagione**: il tuo livello, punti e ricompense al termine di una stagione.
- **`/unwrapped`**: il bot può mostrare a un membro il suo anno.
- **In diretta ora**: vedi quali membri della community sono in diretta su Twitch.
- **Valutazioni delle basi**: i membri valutano le basi condivise da una a cinque stelle.
- **Galleria degli eventi**: le immagini approvate degli eventi in un unico posto.
- **Manutenzione delle basi**: gli ufficiali di gilda vedono quali basi dei membri stanno esaurendo l'energia.
- **Promemoria dei compiti**: aderisci nella pagina Tasks per ricevere via messaggi Discord i compiti in scadenza e i progressi verso i tuoi obiettivi.
- **Classifica stagionale delle corse**: le top dieci settimanali di ogni mese si sommano in una tabella stagionale.
- **I tuoi movimenti di denaro**: Personal data ora consente di scaricare i record della banca e del casinò.
- **Copertura delle traduzioni**: `npm run translations:coverage` elenca i testi delle pagine che nessuna lingua può ancora tradurre.
- **Badge dei non letti**: l'icona dell'app installata mostra che hai notifiche non lette.
- **Conto alla rovescia di Capodanno**: dal 26 dicembre, sotto la barra superiore c'è un conto alla rovescia verso la mezzanotte ora di New York.
- **Obiettivo di risparmio**: imposta il tuo obiettivo di Solari nella pagina Bank e segui i progressi.
- **Cosa è cambiato**: la pagina Changelog indica le release uscite dalla tua ultima visita.
- **Giocatori in città**: la pagina Service status mostra quanti giocatori ci sono ad Arrakeen e Harko Village.
- **Avanzamento del percorso**: la scheda Journey mostra quanto della storia, dei contratti, del codex e dei tutorial hai completato.
- **Zone calde PvP ed esploratori**: vedi dove i giocatori combattono di più e chi ha scoperto di più, quando è impostato un accesso di sola lettura al database del gioco.
- **Stima della comparsa della spezia**: il pannello spezia mostra circa ogni quanto sono apparsi nuovi campi nel Deep Desert, indicato come stima.
- **Modalità demo**: `npm run demo` apre la dashboard con dati di esempio, isolata da ogni servizio reale.
- **Obiettivi suggeriti**: la pagina Achievements mostra i traguardi a cui sei più vicino.
- **I tuoi record di corsa**: la pagina Achievements mostra il tuo miglior punteggio, il miglior piazzamento e le settimane in classifica.
- **Statistiche del casinò**: partite, vincite, importo scommesso e vincita maggiore, per gioco, nella pagina della cronologia del casinò.
- **Indice dei prezzi in Solari**: la pagina Market mostra in un grafico come si muovono i prezzi nel complesso.
- **Oggetti più ricercati**: la pagina Market mostra quali oggetti sono osservati dal maggior numero di membri.
- **I badge degli obiettivi** possono essere aggiunti alla tua scheda giocatore.
- **Rapporto settimanale sulle guerre tra gilde** in Discord il lunedì. Richiede il bot 3.0.2.
- **Esporta e importa le impostazioni del bot** nella pagina Bot.
- **Più veloce sui telefoni**: scorciatoie a Market e Bank per l'app installata e controlli della mappa più grandi sui touch screen.
- **Nuove guide**: la configurazione di una nuova community, una guida per il proprietario e un elenco generato delle rotte API.

## [3.0.1] - 2026-12-21

### Novità

- **Unwrapped in video**: il tuo anno viene riprodotto come video nel tuo browser, con il tempo di gioco, i veicoli, i mesi in banca, i record e il tipo di giocatore.
- **Audio e condivisione di Unwrapped**: una colonna sonora che puoi disattivare e un link di condivisione che puoi interrompere in qualsiasi momento.
- **Scenografia natalizia**: gli alberi illuminati stanno davanti alla pagina con la neve davanti a loro, e il cappello di Babbo Natale poggia sul logo.
- Schede più leggibili: le schede Portal e base non tagliano più il testo, la scheda del percorso mostra barre di avanzamento e la vetrina della stagione è compatta.
- Corretto il fallimento delle ricompense stagionali con "Discord adapter request failed": la riscossione ora invia i tuoi ruoli Discord al server di gioco.
- Unwrapped ora è un racconto: scarta una scheda sigillata, poi le schede scorrono da sole con un pulsante di pausa e tocco per avanzare, con nuove schede su tempo di gioco, posizione e riepilogo.
- Le classifiche di Processed Ice, costruttori e tempo di gioco mostrano i primi dieci come barre, e la pagina della banca mostra in un grafico i Solaris movimentati negli ultimi 14 giorni.
- Il pulsante fluttuante di Ko-fi è stato rimosso (lo sostituisce quello nella barra superiore), Plan e Compare non sono più tagliati nel mercato su telefono, e il calendario funziona con i giorni di New York.
- La roadmap è ora conservata in un file di dati nella dashboard invece che nelle issue di GitHub.
- La barra superiore desktop ora è una barra piena che attraversa la pagina e resta in alto durante lo scorrimento.
- Natale: la neve che si accumula in basso sullo schermo ora sta davanti alle schede.
- Tutti gli orari del sito ora sono in ora di New York (ET), compresi i totali giornalieri di economia, prezzi e uptime, i filtri per data dell'audit e gli eventi ricorrenti.
- **Cronologia della banca su Discord**: `/bank history` elenca i tuoi depositi e prelievi passati, dieci per pagina. Richiede il bot 3.0.1.
- **Le tue taglie su Discord**: `/bounty mine` mostra le taglie che hai messo e come è finita ciascuna. Richiede il bot 3.0.1.
- **Duelli su Discord**: `/duel` decide un testa o croce o un lancio di dadi tra due membri con puntate uguali dalla banca del giocatore, senza commissioni. Richiede il bot 3.0.1, la banca e il gioco in Solaris.
- **Rapporto giornaliero del mercato**: il bot può pubblicare una volta al giorno i maggiori rialzi e ribassi di prezzo. Richiede il bot 3.0.1.
- **Più Natale sul sito**: abeti illuminati nell’angolo, ogni tanto la slitta di Babbo Natale, un cappello sul nome della barra laterale e un conto alla rovescia nel Portale.

### Correzioni

- **Aggiornamenti dell'egg Pterodactyl**: l'egg del pannello ora si aggiorna alla release installata dopo un aggiornamento automatico, come quello del bot. Riavvia il server una volta dopo l'aggiornamento alla 3.0.1.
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

## [2.0.46] - 2026-12-15

### Improvements

- **Season pass ridisegnato come battle pass**: la pagina **Season pass** ora si legge come un vero percorso a ricompense. Un badge di livello, una barra XP più spessa e un'anteprima della prossima ricompensa stanno accanto al banner della stagione. Il percorso ha una barra di avanzamento con un nodo numerato per ogni livello, riempita fino al punto in cui sei, e si apre sulla prima ricompensa che ti aspetta (o sul tuo livello attuale), con un pulsante **Jump to your level** per tornarci. Le schede delle ricompense sono più grandi, con stati chiari: riscattata (spunta verde), pronta da riscattare (oro luminoso) e bloccata (lucchetto, grafica sbiadita), e ogni decimo livello ha una scheda **Milestone reward** più larga. I capitoli di livello (Levels 1–10 e così via) mostrano a che punto sei in ciascuno. **Claim All Available** ora sta sul percorso stesso invece che in una barra a tutta larghezza più in basso, la nota sull'avanzamento automatico è una striscia sottile e una stagione con una sola categoria di obiettivi la mostra come un'unica scheda larga invece di un riquadro solitario in una riga vuota. Le pagine delle stagioni mantengono l'aspetto scuro in ogni tema.

### Fixes

- **Claim All non continua più a dire che ci sono ricompense pronte**: dopo che **Claim All Available** aveva consegnato tutto, il season pass poteva ancora dire "1 reward ready to claim". La pagina si apre sull'elenco delle stagioni, che ometteva lo stato di consegna di ogni ricompensa, quindi ogni ricompensa sbloccata con oggetti di gioco contava come non riscattata per sempre. Ora l'elenco lo include, così il conteggio scende appena le ricompense vengono consegnate, e una scheda mostra **Claimed** solo quando la consegna in gioco è confermata. Quando Claim All si ferma in anticipo (per esempio perché sei ancora connesso al gioco o il server di gioco non ha risposto), ora mostra quel motivo invece di "Claim All finished".

## [2.0.45] - 2026-12-15

### Fixes

- **La sincronizzazione dell'avanzamento stagionale non si ferma più per una pagina del proxy**: dietro Cloudflare o Nginx, la sincronizzazione automatica poteva fermarsi con "The dashboard answered with a web page instead of season data (HTTP 502)". La dashboard chiudeva le connessioni inattive dopo 5 secondi mentre Cloudflare continua a riutilizzarle fino a 15 minuti, quindi una richiesta di sincronizzazione poteva finire su una connessione che si stava chiudendo, e Cloudflare non ritenta quel tipo di richiesta. Ora la dashboard tiene aperte le connessioni inattive più a lungo di quanto Cloudflare e Nginx le riutilizzino, e la pagina della stagione ritenta una sincronizzazione fallita una volta dopo 3 secondi prima di mostrare un messaggio di pausa.
- **La sincronizzazione dell'avanzamento stagionale funziona per i personaggi veterani**: la sincronizzazione salvava ogni nodo del percorso mai visto da un personaggio, quindi un personaggio con migliaia di voci completate di codex, contratti o storia superava il limite di dimensione del record di monitoraggio della stagione, e ogni sincronizzazione falliva. Ora vengono salvati solo i nodi che possono ancora contare (quelli appena completati e quelli non ancora finiti). Un gruppo del percorso che il gioco non segnala, o un nodo che la dashboard non riesce a leggere, viene saltato invece di far fallire l'intera sincronizzazione.
- **Gli errori della stagione mostrano il motivo reale**: ai problemi sui dati di gioco si rispondeva con HTTP 502, che Cloudflare sostituisce con la propria pagina di errore, quindi la pagina della stagione poteva solo dire di aver ricevuto "a web page instead of season data". Ora usano stati che Cloudflare lascia passare (422 e 424), così appare il motivo effettivo e la pagina continua a riprovare secondo la normale programmazione.
- **Motivo chiaro quando l'aggiornamento dell'egg non riesce ad accedere a Pterodactyl**: l'aggiornamento automatico dell'egg tramite l'area amministrativa del pannello registrava "the panel refused the admin sign-in (500); check the admin user and password" qualunque cosa andasse storta. Un 500 è un malfunzionamento del pannello, non una password errata: Pterodactyl 1.x risponde così quando il suo reCAPTCHA è attivo, come lo è per impostazione predefinita. L'aggiornatore ora legge la pagina di accesso e, quando il reCAPTCHA è attivo, si ferma prima di inviare la password e indica di disattivarlo in **Admin → Settings → Advanced**. Gli altri errori sono chiamati col loro nome: utente o password errati, sessione rifiutata, limite di frequenza, oppure un errore server del pannello (con il tipo di errore del pannello), che non dice nulla sulla password.

## [2.0.44] - 2026-12-15

### Improvements

- **Barre di avanzamento arrotondate**: ogni barra di avanzamento della dashboard ora ha le estremità completamente arrotondate, sia la barra sia il riempimento. Comprende le barre Survival della pagina Character (Salute, Idratazione, Dipendenza da spezia, Colpo di calore e Freddo), l'avanzamento degli obiettivi, le fasi della tempesta di Coriolis, le barre di livello e obiettivi della stagione, gli elementi di costruzione nella pagina di una base e la barra della storia in Unwrapped. Una barra con un valore oltre il massimo, come Salute 260 / 205, si ferma comunque al pieno, e i numeri sono mostrati come li riporta il gioco.
- **Controlli arrotondati nella mappa in tempo reale**: pulsanti, controlli dello zoom, pannello laterale, legenda, casella di ricerca, dettagli dei segnaposto e overlay della mappa ora hanno gli stessi angoli morbidi del resto della dashboard. La vista mappa a schermo intero resta da bordo a bordo.
- **Forme di caricamento invece del testo**: le schede di gilda (bacheca, flotta, progetti, sondaggi, candidature, disponibilità, operazioni, modelli, richieste di risorse, inserimento, directory delle basi e campagna del Landsraad), la banca di gilda, le impostazioni della scheda giocatore e le pagine di admin e proprietario ora mostrano schede segnaposto durante il caricamento, invece di una sola riga "Loading…", così la pagina mantiene la sua forma. Gli screen reader sentono ancora lo stesso messaggio di caricamento. Le schermate di caricamento di chat in tempo reale, basi e mercato usano lo stesso effetto luccicante.
- **Nessun vuoto nelle griglie di statistiche**: quando la pagina Character o di una base ha un numero dispari di statistiche, l'ultima ora occupa l'intera riga invece di lasciare una cella grigia vuota.
- **Piccole correzioni agli angoli**: la linea d'accento sulle schede giocatore ora sta dentro gli angoli arrotondati della scheda, e le celle e la legenda della heatmap delle attività usano angoli più morbidi.
- **Profondità più morbida su schede, pulsanti e menu**: schede e pannelli hanno un'ombra stratificata con un leggero bordo superiore illuminato, pulsanti e schede di navigazione sono leggermente rialzati, menu e moduli a comparsa fluttuano un gradino più in alto, e barre di avanzamento e campi di testo sembrano delicatamente incassati. Le ombre prendono la tinta dal tuo tema, così i temi chiari hanno ombre calde e morbide invece che grigie. Anche il piè di pagina ora segue il tema, così logo e link restano leggibili nei temi chiari.
- **Documentazione aggiornata**: ogni schermata della galleria della documentazione e del README è stata rifatta con questa release, con nuove immagini delle pagine banca e obiettivi, e la hall of fame, le schede pubbliche dei giocatori e le pagine di configurazione del server hanno ora pagine di documentazione proprie.
- **Le voci concluse della roadmap appaiono come rilasciate**: una voce chiusa come completata su GitHub ora appare sempre come **Released** nella pagina roadmap, anche se le era rimasta la vecchia etichetta **Planned** o **Testing**.
- **Registro di attivazione della banca giocatore**: la checklist di attivazione della banca ora registra quando la banca è stata aperta sul server live e resta come checklist per ogni nuovo server.

## [2.0.43] - 2026-12-14

### New Features

- **Modifica le regole della community sulla dashboard**: gli amministratori hanno una nuova pagina **Rule book** sotto Admin. Contiene l'introduzione, ogni sezione e regola numerata, i passaggi di applicazione, le infrazioni che portano direttamente a un ban permanente e le parole finali, e parte dalle regole che il bot Discord pubblica oggi. Il salvataggio mostra le modifiche in termini di numeri di regola (come **Changed rule 3.2** o **Added rule 8.6**), chiede conferma prima che una regola riceva un nuovo numero, richiede la verifica aggiuntiva dell'amministratore e viene registrato nel log di audit. Il bot Discord ricostruisce il post delle regole da ogni versione salvata, di solito entro 15 secondi. Richiede il bot Discord 2.0.32.
- **Cronologia del regolamento**: ogni salvataggio conserva una versione con chi l'ha salvata, quando e quali regole sono cambiate. Le 30 più recenti sono elencate nella pagina, e ognuna può essere ricaricata nell'editor.
- **Avvisi di modifica delle regole**: spunta **Post a change notice in the Discord rules channel** e scrivi ciò che i membri devono sapere. Il bot pubblica l'avviso una volta sotto le regole, con i numeri delle regole cambiate, e rimuove l'avviso precedente.
- **Pulsanti link negli annunci del bot**: la scheda **Announcements** della pagina **Discord bot** ha una nuova sezione **Link buttons**. Aggiungi fino a cinque pulsanti, ciascuno con il proprio testo e un link `https://`, e il bot li pubblica come pulsanti cliccabili in una riga sotto l'annuncio, così non serve più incollare un link grezzo nel testo. Gli annunci senza pulsanti appaiono come prima. Richiede il bot Discord 2.0.32; un bot più vecchio pubblica l'annuncio senza pulsanti.
- **Pulsante Traduci negli annunci del bot**: gli annunci inviati dalla scheda **Announcements** ora terminano con un pulsante **Translate**. Qualsiasi membro che lo prema riceve una copia privata dell'annuncio nella propria lingua Discord, tradotta dal modello di IA del bot, e ogni lingua viene tradotta una sola volta per quanti membri lo premano. Togli la spunta da **Add a Translate button** nel modulo per escluderlo. La sua etichetta occupa 33 dei 3.500 caratteri del messaggio quando è attivo. Richiede il bot Discord 2.0.32.

### Improvements

- **Il contratto dell'API del bot viene verificato a ogni pull request**: un nuovo workflow Bot API Contract esegue il test del contratto dell'API del bot della dashboard e il test del contratto del bot Discord stesso sugli esempi condivisi in `tests/fixtures/bot-api/` a ogni pull request e a ogni push su `main`. Il bot viene testato sul suo ramo `main`, o sulla testa di una pull request aperta del bot che contiene gli stessi esempi, così una modifica alla richiesta o risposta di una rotta che il bot non sa gestire ora fallisce sia nella dashboard sia nel bot. Entrambi i test terminano in circa un minuto, e il controllo resta fuori dal gate di merge obbligatorio, così una modifica in attesa nel repository del bot non blocca mai pull request non correlate.

### Upgrade Notes

- In Discord non cambia nulla finché un amministratore non salva il regolamento per la prima volta; fino ad allora il bot continua a pubblicare le sue regole integrate. Anche un bot più vecchio mantiene le sue regole integrate. Nessuna nuova impostazione da nessuna delle due parti.

## [2.0.42] - 2026-12-14

### New Features

- **Piani della roadmap per mese**: le voci della roadmap ora possono avere un mese pianificato, mostrato su ogni scheda (per esempio **Jan 2027**). Un nuovo filtro **Target month** mostra un mese o un intero trimestre, e le voci pianificate sono elencate in ordine di mese, così il piano del Q1 2027 si legge a partire da gennaio. Un mese pianificato è un piano, non una promessa.
- **Pagina roadmap ridisegnata**: la roadmap ora è costruita per un anno di piani. I riquadri in alto mostrano ogni trimestre (e il lavoro rilasciato prima della pianificazione trimestrale) con il numero di voci e una barra di avanzamento; cliccane uno per aprire quel trimestre, raggruppato per mese. Ogni trimestre è una sezione richiudibile che mostra le prime voci con **Show more**, così la pagina non diventa un unico lungo muro di schede. La vista compatta **List** è quella predefinita, con la vista **Cards** a un clic. Nuovi filtri per app, area e tipo si aggiungono a stato (ora pulsanti rapidi con conteggi), priorità e mese pianificato, ordinamento per piano, più votati o aggiornati di recente, e un pulsante **Clear filters**. I filtri sono conservati nel link della pagina, così **Copy link to this view** condivide esattamente ciò che vedi. Testo più grande e con maggior contrasto e un layout per telefono che non schiaccia più tre colonne. Segui e voto funzionano come prima.
- **Roadmap più grandi**: la roadmap ora legge fino a 500 voci per repository invece delle 100 aggiornate più di recente, così le voci più vecchie non scompaiono più da un piano lungo.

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
- **Obiettivi di gioco**: il bot può mostrare a un membro le sue spedizioni nei dungeon e i livelli di specializzazione.
- **La tua settimana**: una pagina con ciò che hai completato e ciò che sta per arrivare.
- **Post dei roster di gilda**: il bot può mantenere l'elenco dei membri di ogni gilda pubblicato in un canale Discord.
- **Rapporto sulle risorse**: il bot può registrare il suo uso di memoria, processore e disco per pianificare l'hosting.
- **Riepilogo della stagione**: il tuo livello, punti e ricompense al termine di una stagione.
- **`/unwrapped`**: il bot può mostrare a un membro il suo anno.
- **In diretta ora**: vedi quali membri della community sono in diretta su Twitch.
- **Valutazioni delle basi**: i membri valutano le basi condivise da una a cinque stelle.
- **Galleria degli eventi**: le immagini approvate degli eventi in un unico posto.
- **La cura delle basi si controlla da sola**: non devi più aprire **Base upkeep** per tenerla aggiornata. La dashboard controlla da sola acqua e autonomia del generatore delle basi di ogni membro con accesso circa ogni 30 minuti, così la casella della cura è pronta appena la apri (premi **Refresh readings** per una lettura immediata), e il grafico della cronologia dell'acqua si riempie anche tra una visita e l'altra. Se l'acqua o l'autonomia del generatore di una base scende alla tua soglia (10% d'acqua e 24 ore di generatore, o le tue soglie in **Base plans**), il bot Discord ti manda un DM con la base che ha bisogno di acqua o carburante e quando il generatore dovrebbe esaurirsi, più un altro se diventa critico. Nulla si ripete finché la base non viene rifornita. Togli la spunta da **Send me a Discord DM when water or generator runtime gets low** nella casella della cura per disattivare i DM.
- **Avvisi di prezzo del mercato via DM Discord**: gli avvisi di prezzo nella watchlist del **Market planner** non aspettano più che tu controlli gli annunci. La dashboard controlla circa ogni 10 minuti il prezzo richiesto più basso di ogni oggetto osservato, e quando scende al tuo avviso basso o sale al tuo avviso alto, il bot Discord ti manda un DM con l'oggetto, il prezzo e il tuo avviso. Ogni superamento invia un DM (il prezzo deve rientrare nel tuo intervallo prima del successivo) e il tempo di attesa dell'osservazione resta valido. Togli la spunta da **Send me a Discord DM when a watched price crosses my alert** nella watchlist per disattivarli.
- **Obiettivi di gioco**: il bot può mostrare a un membro le sue spedizioni nei dungeon e i livelli di specializzazione.
- **La tua settimana**: una pagina con ciò che hai completato e ciò che sta per arrivare.
- **Post dei roster di gilda**: il bot può mantenere l'elenco dei membri di ogni gilda pubblicato in un canale Discord.
- **Rapporto sulle risorse**: il bot può registrare il suo uso di memoria, processore e disco per pianificare l'hosting.
- **Riepilogo della stagione**: il tuo livello, punti e ricompense al termine di una stagione.
- **`/unwrapped`**: il bot può mostrare a un membro il suo anno.
- **In diretta ora**: vedi quali membri della community sono in diretta su Twitch.
- **Valutazioni delle basi**: i membri valutano le basi condivise da una a cinque stelle.
- **Galleria degli eventi**: le immagini approvate degli eventi in un unico posto.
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

## [2.0.12] - 2026-12-02

### New Features

- **Tutta la dashboard in tedesco e francese**: il testo dentro ogni pagina funzionale (tabelle, moduli, schede, filtri, pulsanti e messaggi) ora segue la lingua scelta nel piè di pagina, non solo i titoli. Il browser scarica solo la lingua che stai leggendo.
- **Tag della roadmap**: ogni voce ora indica se è una funzionalità, un miglioramento o una correzione, e quanto è alta la priorità (alta, media o bassa) finché non viene rilasciata. Un nuovo filtro **Priority** sta accanto ai filtri di stato e categoria, e il lavoro in corso è etichettato **In progress**.

### Fixes

- **Grafico dell'attività dei giocatori più fluido**: la linea Server rhythm nella Overview non si spezza più in picchi e giunture quando una lettura manca per qualche minuto. Le brevi lacune vengono colmate e la linea è leggermente smussata, mentre la didascalia mostra ancora il picco reale.
- **Attività per giorno e ora**: i riquadri "Activity by hour" sono ora una griglia settimanale della media dei giocatori online per giorno e ora locali, sfumata da tranquillo ad affollato, con gli orari più affollati e più tranquilli evidenziati. Le ore senza letture sono contrassegnate invece di mostrare "No data, 0 samples".
- **Pagina Service status più corta**: i riavvii appaiono su una riga ciascuno con una durata semplice come "4 min 11 s", un riepilogo di riavvii, errori e durata tipica, e i riavvii più vecchi richiusi. Anche la cronologia di salute e riavvii è compatta, dieci voci alla volta con **Show more**.

### Upgrade Notes

- Niente da configurare. I nuovi tag della roadmap derivano dalle etichette GitHub `priority: high|medium|low` e `type: feature|improvement|bug` e compaiono subito dopo l'aggiornamento.

## [2.0.11] - 2026-12-02

### Security

- **Accesso proprio**: la dashboard non dipende più dalla beta di Auth.js. L'accesso con Discord ora usa il codice della dashboard con uno state monouso legato al browser e PKCE, così un link di accesso non può essere riutilizzato o avviato da un altro browser. Ogni accesso ottiene una sessione nuova di zecca, e la disconnessione funziona solo dalla dashboard stessa. Resti connesso attraverso l'aggiornamento: le sessioni esistenti continuano a funzionare.

### Upgrade Notes

- Niente da cambiare: l'indirizzo di reindirizzamento di Discord resta `<APP_URL>/api/auth/callback/discord`, e `AUTH_SECRET` viene usato come prima. Un accesso che era sulla schermata di Discord durante l'aggiornamento va ricominciato.

## [2.0.10] - 2026-12-02

### New Features

- **Più dashboard in tedesco e francese**: titolo e introduzione di ogni pagina, la home, la pagina di accesso, le pagine di errore e "pagina non trovata" e i messaggi comuni come **Try again** ora seguono la lingua scelta nel piè di pagina. Il testo dentro le pagine funzionali (tabelle, moduli e schede) è per ora ancora in inglese.
- **Segui il tuo personaggio in tempo reale sulla mappa**: con `CONSOLE_REALTIME_STREAM=true`, la mappa segue il tuo personaggio dal flusso in tempo reale della Console, circa cinque volte al secondo, invece di controllare ogni tre secondi. La dashboard mantiene un unico flusso verso la Console per tutti, invia a ogni membro solo la propria posizione, ricontrolla la tua sessione e il collegamento del personaggio ogni 30 secondi e torna ai normali aggiornamenti di tre secondi quando il flusso non è disponibile. Richiede una chiave della Console con Realtime Data e Players in lettura.
- **Obiettivi stagionali di reputazione di fazione**: con `SEASON_REPUTATION_OBJECTIVES=true`, i piani stagionali automatici possono includere "Earn new faction reputation", sotto Faction. Viene proposto solo quando la Console conferma che la reputazione appartiene al tuo personaggio collegato, e conta solo la reputazione ottenuta dopo l'inizio del monitoraggio.
- **Indagine sulla chat di gilda e di gruppo**: `npm run chat:survey` ascolta per qualche minuto il feed chat del gioco e riporta come vengono instradati e strutturati i messaggi di gilda e gruppo, senza registrare testo dei messaggi, nomi o ID. Condividere quel rapporto è il passo successivo per mostrare la chat di gilda e gruppo nella Live Chat.

### Upgrade Notes

- Tutte le novità sono disattivate finché non le attivi: `CONSOLE_REALTIME_STREAM` e `SEASON_REPUTATION_OBJECTIVES` sono entrambi `false` per impostazione predefinita. Le modifiche sulle lingue non richiedono configurazione.

## [2.0.9] - 2026-12-01

### New Features

- **Un'area amministratore**: concedi l'accesso da amministratore a uno o più ruoli Discord con `ADMINISTRATOR_DISCORD_ROLE_IDS` e quei membri possono aprire `/admin` (tramite l'indirizzo; non è nel menu). L'accesso viene ricontrollato con Discord a ogni pagina e azione, quindi togliere il ruolo lo rimuove subito. Tutto ciò che modifica dati richiede prima un accesso recente o, dopo che un amministratore l'ha attivato, un codice di un'app di autenticazione (con dieci codici di recupero monouso). Imposta `ADMIN_REQUIRE_TWO_STEP=true` per rendere obbligatorio il codice dell'app. Ogni passaggio è nel log di audit.
- **Sblocca i trasferimenti di Solaris bloccati**: gli amministratori vedono ogni deposito o prelievo del casinò incompleto in `/admin/transfers` e possono chiudere quello dall'esito sconosciuto come **completed** o **failed** dopo aver controllato i Solaris del giocatore nella Console, con un motivo obbligatorio. I Solaris di un prelievo fallito tornano al portafoglio. Nulla viene inviato al gioco e un trasferimento non può mai essere chiuso due volte.
- **Una panoramica sulla salute e metriche più complete**: `/admin/health` mostra a colpo d'occhio tassi di richieste ed errori per pagina, tempi di risposta di Console e Redis, job in background e cache. `/api/metrics` ora riporta anche richieste e latenza per rotta, chiamate alla Console, tempi dei comandi Redis ed esecuzioni dei job.
- **Backup Redis programmati**: imposta `REDIS_BACKUP_DIR` e la dashboard scrive ogni giorno un backup compresso e con checksum del suo Redis (`REDIS_BACKUP_INTERVAL_HOURS`, conservandone `REDIS_BACKUP_RETENTION`, predefinito 14). Sessioni, cache e altri dati di breve durata sono esclusi. `npm run redis:backup` crea, elenca, verifica e ripristina i backup (prima una prova a vuoto; aggiunge solo le chiavi mancanti a meno che tu non indichi `--replace`). Stato e file sono in `/admin/backups`.
- **Gli annunci delle basi possono scadere, essere segnalati e moderati**: imposta `MARKETPLACE_LISTING_DAYS` e gli annunci escono dal catalogo dopo quel numero di giorni dalla pubblicazione o dal rinnovo; i proprietari ricevono un promemoria in casella una settimana prima e **Renew listing** li ripristina. Qualsiasi membro può usare **Report listing**, che apre un caso di moderazione, e moderatori e amministratori possono **Hide**, **Remove** o **Restore** un annuncio in `/moderation/marketplace` con un motivo visibile al proprietario.
- **Segui le voci della roadmap**: premi **Follow** su una voce in `/roadmap` e riceverai un avviso in casella quando cambia stato, per esempio in Testing o Released.
- **Il portafoglio Solaris si aggiorna in tempo reale su ogni dispositivo**: una scommessa, una vincita, un trasferimento o una ricarica ora aggiorna in un attimo il saldo in ogni scheda del casinò aperta, su qualsiasi dispositivo su cui hai effettuato l'accesso. Viene inviato solo un segnale "qualcosa è cambiato"; ogni scheda ricarica il proprio saldo.
- **Notifiche sul dispositivo**: attiva **Device notifications** nelle impostazioni della casella e i nuovi avvisi appariranno come notifiche di sistema su quel telefono o computer, anche quando la dashboard non è aperta. Rispetta le categorie silenziate, i cooldown e le ore di silenzio, indica solo quale categoria ha novità (mai i dettagli) e si interrompe quando quel dispositivo si disconnette. L'operatore del server lo attiva una volta con `npm run push:keys`.
- **Cerca in tutta la Live Chat e silenzia su tutti i browser**: **Search all history** trova messaggi per nome o testo in tutto ciò che la dashboard conserva ancora per quella mappa, 50 alla volta andando indietro. I mittenti silenziati ora sono salvati sul tuo account, quindi l'elenco ti segue su ogni browser, e il server li esclude da cronologia, ricerca e feed in diretta.
- **Promemoria Discord per operazioni di gilda, sondaggi ed eventi**: i capi gilda li attivano in **Operations → Discord reminders**: fino a tre promemoria prima di ogni operazione (via DM a tutti gli iscritti, o in un canale menzionandoli), avvisi quando cambiano orario o punto di ritrovo di un'operazione o questa viene annullata, e aperture e chiusure dei sondaggi. I membri iscritti a un evento della community ricevono un DM prima che inizi (`EVENT_REMINDER_MINUTES`, predefinito 60 e 10 minuti). Li invia il bot Arrakis; la dashboard non contatta mai Discord direttamente.
- **Piani stagionali più vari**: gli obiettivi stagionali automatici ora ricordano le tue ultime tre stagioni, così gli stessi tipi ricorrono meno spesso, e i traguardi crescono un po' quando hai completato gran parte del piano della stagione scorsa o si riducono quando ne hai completati pochi.
- **Il tuo segnaposto scorre**: il segnaposto del tuo personaggio sulla mappa in tempo reale ora si muove in modo fluido tra una lettura di posizione e l'altra invece di saltare, e salta comunque direttamente dopo un teletrasporto, un cambio di mondo o quando preferisci meno animazioni.
- **Le release vengono verificate prima di essere installate**: l'installer e l'aggiornatore automatico ora confermano, dal record di provenienza della build firmato da GitHub, che l'archivio di una release sia stato creato dal workflow di rilascio di questo repository su `main` prima di installarlo, oltre al controllo del checksum. Una release senza un record firmato corrispondente viene rifiutata. Imposta `AUTO_UPDATE_ATTESTATION=off` solo se il tuo server non riesce a raggiungere l'API di GitHub.
- **Tedesco e francese**: scegli **Deutsch** o **Français** dal nuovo menu **Language** nel piè di pagina. Navigazione, menu e piè di pagina sono tradotti, e la dashboard ricorda la scelta sul tuo account. Senza una scelta segue la lingua del browser. Le pagine funzionali sono per ora ancora in inglese.

### Fixes

- **Il grafico dell'attività dei giocatori ora è fluido**: il grafico "Server rhythm" del portale non sembra più un codice a barre pieno di picchi. Le letture vengono mediate in intervalli di 15 minuti e disegnate come una curva morbida con un leggero riempimento e tenui linee guida. La curva non va mai sopra o sotto le letture che attraversa, le lacune nella raccolta appaiono ancora come interruzioni e **Peak** mostra sempre la lettura singola più alta.

### Upgrade Notes

- Tutte le novità sono disattivate o innocue finché non le configuri. Impostazioni facoltative: `ADMINISTRATOR_DISCORD_ROLE_IDS` e `ADMIN_REQUIRE_TWO_STEP` per l'area amministratore, `REDIS_BACKUP_DIR` (più `REDIS_BACKUP_INTERVAL_HOURS` e `REDIS_BACKUP_RETENTION`) per i backup, `MARKETPLACE_LISTING_DAYS` per la scadenza degli annunci ed `EVENT_REMINDER_MINUTES` per i promemoria degli eventi (`0` li disattiva).
- Notifiche sul dispositivo: esegui `npm run push:keys` una volta e imposta i valori stampati `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` (tienila segreta) e `WEB_PUSH_SUBJECT` (un contatto `mailto:` o `https:`). `APP_URL` deve essere l'indirizzo HTTPS pubblico.
- I promemoria Discord richiedono il bot 2.0.9 o successivo con `DASHBOARD_URL` e `DASHBOARD_API_TOKEN` (il `BOT_API_TOKEN` della dashboard) impostati.
- La provenienza della build viene controllata da questa release in poi (`AUTO_UPDATE_ATTESTATION=check`, il valore predefinito). L'aggiornatore e l'installer devono poter raggiungere `api.github.com`, cosa che già fanno per trovare le release.

## [2.0.7] - 2026-11-28

### New Features

- **I link della dashboard appaiono meglio in Discord**: pubblicare un link alla dashboard in Discord ora mostra una vera scheda invece della semplice anteprima: titolo e logo di Arrakis Control, una breve descrizione, cosa puoi fare (mappe 3D in tempo reale, le tue basi, un unico spazio di lavoro) e pulsanti per **Sign in**, **Open the map** e **What's new**. Usa le nuove anteprime di link a componenti di Discord, e tutto ciò che non può mostrarle riceve comunque l'anteprima normale.
- **Metriche per gli operatori del server**: imposta `METRICS_TOKEN` e punta Prometheus (o qualsiasi scraper) a `/api/metrics` per monitorare memoria, uptime, ritardo del loop degli eventi della dashboard e l'efficacia della sua cache condivisa. È disattivato finché non imposti il token, lo richiede a ogni richiesta e non include mai dati dei membri. Vedi `docs/administration/monitoring.md`.
- **Vota sulla roadmap**: i membri che hanno effettuato l'accesso ora possono votare le voci pianificate e in corso in `/roadmap` (un voto ciascuno, clicca di nuovo per ritirarlo), e tutti vedono quanti voti ha ogni voce, così è chiaro cosa vuole di più la community. Chi ha votato non viene mai mostrato.
- **Installa la dashboard come app**: Chrome, Edge e Android ora possono installare Arrakis Control dalla barra degli indirizzi o dal menu (**Install app** / **Add to Home Screen**), e Safari su iPhone con **Share → Add to Home Screen**. Si apre in una propria finestra con l'icona di Arrakis e ha scorciatoie alla mappa in tempo reale, alla casella e alle novità. Nulla viene salvato per l'uso offline, quindi serve una connessione come per il sito.
- **Ricerca e silenziamento nella Live Chat**: cerca tra i messaggi caricati per nome o testo e silenzia un mittente per nasconderne i messaggi in questo browser (riattivalo quando vuoi da **Muted**). Il silenziamento cambia solo ciò che vedi tu: nulla viene eliminato e gli altri membri vedono ancora tutto.
- **Il portafoglio Solaris resta sincronizzato tra le schede**: una scommessa, una vincita, un trasferimento o una ricarica in una scheda ora aggiorna subito il saldo nelle altre schede aperte dello stesso browser, invece di attendere che tu ci torni. Tra le schede passa solo un segnale "qualcosa è cambiato"; ogni scheda ricarica il proprio saldo dal server. Gli altri dispositivi si aggiornano ancora quando li apri.
- **Release firmate che puoi verificare**: ogni release dalla 2.0.7 ha un'attestazione firmata di provenienza della build per archivio, manifest ed egg, così puoi confermare che un download provenga dal workflow di rilascio di questo repository con `gh attestation verify <file> --repo RealXKenny/Arrakis-Control-Dashboard`. Per ora installer e aggiornatore automatico continuano a usare il controllo del checksum.
- **Redis Cluster viene testato a ogni modifica**: l'intera suite di integrazione Redis ora viene eseguita anche su un Redis Cluster a sei nodi a ogni pull request e deve passare prima di una release, con l'immagine Redis fissata a una versione esatta. Le installazioni in cluster hanno la stessa copertura di un singolo server Redis.

### Fixes

- **La console si pulisce di nuovo all'avvio e si legge come quella del bot**: la dashboard ora pulisce la console e mostra prima il banner di Arrakis Control, esattamente come il bot, così un riavvio parte da uno schermo pulito. Ogni riga ha un timestamp, un livello e una categoria colorata: le righe della dashboard non sono più racchiuse in un secondo prefisso `NEXT` (che raddoppiava il timestamp e separava le righe di dettaglio), e il banner di avvio di Next.js è condensato in una sola riga `STARTUP` ("Next.js 16.4.6 ready in 312ms"). Qualsiasi altra cosa stampi Next.js appare ancora, sotto la sua categoria `NEXT`.

### Upgrade Notes

- La scheda Discord richiede `APP_URL` impostato sull'indirizzo pubblico della dashboard (lo è già se l'accesso funziona); senza, Discord mostra l'anteprima normale. Discord conserva un'anteprima per circa 30 minuti, quindi un link pubblicato prima dell'aggiornamento può mostrare fino ad allora la vecchia anteprima.
- Facoltativo: imposta `METRICS_TOKEN` (almeno 32 caratteri casuali) per attivare `/api/metrics`.
- Niente da configurare. Come per il bot, la console viene pulita solo in un terminale o in un container Pterodactyl, mai quando l'output è reindirizzato o è impostato `NO_COLOR` / `LOG_COLOR=never`. Le righe di aggiornamento stampate prima del riavvio vengono cancellate con essa.

## [2.0.6] - 2026-11-28

### New Features

- **Vedi dove hai effettuato l'accesso**: una nuova pagina **Signed-in devices** (Personal → Privacy, e nel menu account) elenca ogni browser e app connessi al tuo account, con un nome approssimativo come "Firefox on Windows", quando ha effettuato l'accesso e quando è stato usato l'ultima volta. **Sign out** chiude un dispositivo che non riconosci, e **Sign out everywhere** (digita `SIGN OUT EVERYWHERE` per confermare) chiude in una volta tutti gli accessi, compreso quello in uso. Vengono conservati solo quel nome approssimativo e gli orari: nessun indirizzo IP né posizione.
- **La progressione nei tuoi dati personali**: la pagina **Personal data** ora include il tuo pianificatore di progressione (obiettivi, elenchi di ricerca e ricette, build di abilità, pin del percorso, checklist e taccuino) e il tuo diario di osservazione, così puoi esportarli con gli altri dati o cancellarli. Entrambi appartengono al personaggio attualmente collegato; se nessun personaggio è collegato, o il collegamento non può essere confermato al momento, appaiono come non disponibili e nulla viene letto o modificato.

### Upgrade Notes

- Niente da configurare. Gli accessi effettuati prima della 2.0.6 compaiono nell'elenco dei dispositivi quando vengono usati di nuovo; anche **Sign out everywhere** li chiude.

## [2.0.5] - 2026-11-27

### New Features

- **Classifica settimanale di Solaris con premi**: una nuova scheda **This week** in `/solaris` classifica i personaggi in base ai Solaris guadagnati da lunedì 00:00 UTC, così ogni settimana tutti hanno una nuova possibilità. Funziona da sola: la classifica viene registrata ogni pochi minuti, la settimana si chiude automaticamente e vengono mostrati i vincitori della settimana precedente. Imposta `SOLARIS_WEEKLY_PRIZES` (per esempio `500000,250000,100000`) per pagare premi ai primi posti; i vincitori riscuotono il loro nella pagina con **Collect prize** mentre sono disconnessi dal gioco, con lo stesso pagamento in Solaris verificato del casinò (mai pagato due volte, mai reinviato quando il gioco non lo conferma). I premi sono disattivati finché non imposti gli importi.
- **Solari in banca nella classifica Solaris**: il totale di un personaggio ora è il suo Solari Credit in banca ("Personal reserves" nella pagina Character) più le monete Solaris che porta con sé, e la tabella mostra banca, monete e totale.

### Fixes

- **La chat di prossimità viene rilevata nel modo in cui il gioco la invia**: il gioco reindirizza la chat di prossimità a `chat.proximity`, e il Chat Bridge ora intercetta il feed `chat.intercept` del broker tramite un exchange headers privato che lascia passare solo le copie dirette a `chat.proximity`, così sussurri, chat di gilda e di gruppo non raggiungono mai la dashboard. La chat di prossimità appare sotto una nuova destinazione di sola lettura **Proximity (nearby)** nella Live Chat, ogni messaggio viene salvato una volta e chi parla è determinato dall'utente autenticato dal broker. Attivala con `CHAT_PROXIMITY_ENABLED=true`.
- **La classifica Solaris mostrava 0 personaggi**: cercava un `player_id` nell'elenco giocatori della Console, ma la Console chiama l'id del personaggio `actor_id`, quindi ogni personaggio veniva saltato e veniva memorizzata in cache una classifica vuota. Ora legge l'id corretto, e un elenco giocatori senza id utilizzabili viene rifiutato invece di essere salvato come classifica vuota.
- **Una classifica Solaris superata ora si aggiorna quando apri la pagina**, e la pagina ricontrolla ogni minuto finché arrivano i nuovi numeri, invece di restare su una vecchia lettura.

### Upgrade Notes

- **La chat di prossimità richiede nuovi permessi RabbitMQ**: l'utente chat necessita di configurazione, scrittura e lettura su `arrakis-chat-filter-.*` e lettura su `chat.intercept`. Il comando è sotto "Proximity chat" in `docs/features/live-chat.md`. Senza di esso, la chat di mappa continua a funzionare e il ponte registra quale passaggio è stato rifiutato.
- Facoltativo: imposta `SOLARIS_WEEKLY_PRIZES` per attivare i premi settimanali. Il pagamento dei premi richiede che la chiave API della Console abbia accesso in scrittura ai giocatori e un indirizzo HTTPS della Console, come la consegna delle ricompense stagionali. La prima settimana inizia a contare appena la 2.0.5 è in esecuzione.

## [2.0.4] - 2026-11-27

### New Features

- **Chat di prossimità nella Live Chat**: imposta `CHAT_PROXIMITY_ENABLED=true` e la chat di gioco vicina ascoltata sui tuoi server chat appare nella Live Chat con un badge Proximity. È di sola lettura e disattivata per impostazione predefinita; sussurri, chat di gilda e di gruppo non vengono mai mostrati. Se il tuo gioco invii la chat di prossimità tramite RabbitMQ richiede ancora una verifica dal vivo (il ponte chat del bot registra quali tipi di chat vede).

### Fixes

- **Il changelog 2.0.3 della dashboard non era mai stato pubblicato in Discord**: il bot pubblica le release della dashboard dal changelog pubblicato della dashboard (`docs/changelog/dashboard.md`), e la 2.0.3 ne era rimasta fuori. Ora è stata aggiunta, così il bot pubblica le note 2.0.3 quando questa versione è in esecuzione, e un test verifica che ogni release porti le proprie note.
- **Gli aggiornamenti non restano più bloccati in attesa di una riga di pronto**: il supervisore degli aggiornamenti aspettava per sempre la riga di pronto di una nuova versione. Una dashboard passata dalla 2.0.1 alla 2.0.2 (che non la stampava mai) restava in esecuzione ma smetteva di cercare aggiornamenti. Una versione che non ha stampato la riga di pronto dopo il doppio di `AUTO_UPDATE_HEALTH_SECONDS` ora viene annullata. L'aggiornatore è condiviso con il bot.

### Upgrade Notes

- Una dashboard aggiornata dalla 2.0.1 alla 2.0.2 potrebbe essere ancora in attesa di quella riga e non aggiornarsi. Riavvia una volta il server della dashboard: torna alla 2.0.1 e poi installa la release più recente.

## [2.0.3] - 2026-11-27

### New Features

- **Classifica Solaris** (`/solaris`, sotto Community accanto alla classifica dei dungeon): personaggi classificati per i Solaris posseduti, con numeri in evidenza (personaggi in classifica, Solaris disponibili, il più ricco, mediana), una ricerca per nome e la tua posizione. I saldi provengono dalle rotte giocatori della Console in un unico aggiornamento ogni 10 minuti condiviso tramite la cache Redis, mai uno per visitatore, e al browser arrivano solo nomi dei personaggi e saldi. I saldi non leggibili vengono esclusi e conteggiati invece di apparire come zero.
- **Unwrapped** (`/unwrapped`, sotto Community): l'anno in rassegna come schede da scorrere, una serie per il server (release pubblicate, release più grande, spedizioni nei dungeon e completamento più veloce, Solaris posseduti, voci della roadmap rilasciate) e una per te (i tuoi record nei dungeon e record del server, la tua posizione Solaris e, se il tuo diario di progressione sta monitorando, i livelli e l'esperienza guadagnati). Usa solo dati che la dashboard già conserva: una scheda senza dati viene omessa invece di mostrare zero, e le cifre di sempre o del momento lo indicano sulla scheda.

### Fixes

- **Gli aggiornamenti non si fermano più su `package-lock.json`**: npm riscrive il lockfile da solo (per esempio durante la reinstallazione di un egg), e l'aggiornatore lo considerava una modifica locale e rifiutava di aggiornare. L'aggiornatore, condiviso con il bot, ora sostituisce sempre `package-lock.json` e `npm-shrinkwrap.json` con la copia della release. I file modificati da te restano protetti come prima.
- **L'avvio viene rilevato**: la dashboard non stampava mai la riga `Arrakis Control Dashboard is listening` che il controllo di salute del supervisore e l'egg Pterodactyl attendono, così il pannello poteva restare su "Starting" e un aggiornamento installato non veniva mai confermato come sano. La riga di pronto del launcher ora dice esattamente questo.
- **Ogni riga della console mantiene il layout condiviso**: le righe di avvio di Next.js e i messaggi del launcher (incluse le note sulla migrazione di `.env`) vengono stampati nello stesso stile sotto `NEXT` e `STARTUP`, un messaggio più lungo della console (120 colonne dentro Pterodactyl) continua su righe rientrate sotto il proprio scope invece di andare a capo sotto il timestamp, e gli scope più lunghi della colonna di 12 caratteri stampano un nome breve.

### Upgrade Notes

- Un server bloccato sulla 2.0.1 con `Conflict: package-lock.json` esegue ancora il vecchio aggiornatore. Elimina `package-lock.json` nel File Manager del pannello e riavvia una volta; l'aggiornamento installerà la release più recente.

## [2.0.2] - 2026-11-27

### New Features

- **Aggiornamenti istantanei**: la dashboard e il bot ora possono installare una nuova release entro circa 30 secondi dalla pubblicazione, invece di attendere il prossimo controllo programmato. Aggiungi a entrambi i repository un webhook di GitHub per gli eventi di release, che punti a `/api/v2/updates/github` e sia firmato con `UPDATE_WEBHOOK_SECRET`; la dashboard controlla la firma e annota la nuova versione, e i supervisori degli aggiornamenti di dashboard e bot (`AUTO_UPDATE_SIGNAL_URL`) la leggono ogni `AUTO_UPDATE_SIGNAL_SECONDS`. L'annotazione avvia solo un controllo in anticipo: la release viene comunque scaricata da GitHub e verificata file per file, e canale, pin, finestra di manutenzione, versioni saltate e rollback si applicano ancora. Il controllo programmato resta attivo come ripiego.
- **In evidenza nella classifica dei dungeon**: una riga di numeri principali (dungeon con un record, percorsi conteggiati, completamento più veloce, più giocato) e i personaggi che detengono più record del server.
- **Filtro per dimensione del gruppo** nelle schede dei record e personale: solo, coppia o gruppo (3+).
- **Distacco dal record del server**: i percorsi recenti e i record personali mostrano un badge "Server record" o quanto sono lontani dal record, e la scheda personale conta i record del server che detieni.

### Fixes

- **Passaggio di un server 2.0.0 agli aggiornamenti automatici**: un'installazione 2.0.0 non ha l'aggiornatore e il suo `package.json` non contiene le impostazioni di release che l'aggiornatore legge, quindi non avrebbe mai potuto aggiornarsi da sola. Reinstallare quel server dal pannello ora aggiunge solo i file verificati dell'aggiornatore e `.arrakis/bootstrap.json` (le impostazioni di release), non modifica alcun file esistente e stampa il comando di avvio da impostare. L'aggiornatore installa poi la release più recente al prossimo avvio, mantenendo `.env`, certificati e i tuoi file.

### Upgrade Notes

- Su un server ancora alla 2.0.0: esegui il backup di Redis, importa il nuovo egg, scegli **Reinstall Server**, poi imposta il comando di avvio in **Admin → Servers → Startup** su `cd /home/container && exec node scripts/deployment/updater/supervisor.mjs` e riavvia. Importare un egg non cambia il comando di avvio di un server esistente. I passaggi sono in `docs/deployment/automatic-updates.md`.
- I server già alla 2.0.1 con l'aggiornatore si aggiornano da soli.
- Per attivare gli aggiornamenti istantanei, imposta `UPDATE_WEBHOOK_SECRET` (32 caratteri o più) sulla dashboard, aggiungi a entrambi i repository GitHub un webhook con URL del payload `https://<your dashboard>/api/v2/updates/github`, tipo di contenuto `application/json`, lo stesso segreto e solo l'evento **Releases**, poi imposta `AUTO_UPDATE_SIGNAL_URL=https://<your dashboard>/api/v2/updates/signal` sul bot. Senza questi, gli aggiornamenti mantengono la solita programmazione. I passaggi sono in `docs/deployment/automatic-updates.md`.

## [2.0.1] - 2026-11-26

### New Features

- **Classifica dei dungeon** (`/dungeons`, sotto Community): il percorso più veloce per ogni dungeon e difficoltà, i percorsi recenti con filtri per dungeon e difficoltà e paginazione, e i tuoi record personali dal personaggio collegato. Legge solo gli endpoint documentati `/api/dungeons/leaderboard` e `/api/dungeons/runs` della Console, mostra quando i dati sono stati aggiornati l'ultima volta, si aggiorna automaticamente mentre la pagina è visibile e conserva l'ultima lettura valida con un'etichetta "Cached" chiara quando la Console non è raggiungibile. I membri del gruppo che hanno eliminato il personaggio restano senza nome.
- **Roadmap pubblica** (`/roadmap`): il lavoro pianificato, in corso, in test e rilasciato di entrambi i repository Arrakis Control. Compaiono solo le issue con l'etichetta `roadmap`; tutto ciò che è etichettato security, private, internal, confidential o embargoed non compare mai, le pull request sono escluse e una versione target o una scadenza viene mostrata solo quando un manutentore l'ha impostata sulla milestone della issue.
- **Aggiornamenti automatici per Pterodactyl**: l'egg ora avvia un supervisore degli aggiornamenti che installa le release verificate all'avvio e a intervalli programmati (canale stabile o prerelease, versione fissata, intervallo, finestra di manutenzione UTC facoltativa, token di sola lettura facoltativo). Ogni file viene verificato con il checksum della release, il digest di GitHub e un nuovo manifest per singolo file; la release viene costruita in una cartella di staging prima di fermare la dashboard; i file che hai modificato o aggiunto non vengono mai sovrascritti, e una versione che non si avvia viene annullata e saltata.

### Improvements

- Una cache Redis centrale ora supporta le letture della Console condivise da tutti i visitatori (livelli della mappa, conteggio online, totali giocatori, cronologia dei riavvii, catalogo oggetti, punti di interesse degli hub, record dei dungeon e roadmap): una richiesta a monte per aggiornamento indipendentemente da quante persone stiano guardando, aggiornamento in background dei dati superati, ultime letture valide durante le interruzioni, lock di aggiornamento distribuiti tra istanze, voci con versione e convalidate, e supporto per Redis Cluster. Le operazioni sensibili alla sicurezza non usano mai dati in cache. Vedi `docs/architecture/caching.md`.
- Le letture della Dune Console ora hanno un timeout configurabile (`DUNE_API_TIMEOUT_MS`, 20 secondi per impostazione predefinita; la sonda di stato resta al massimo 10 secondi), fino a due nuovi tentativi con jitter che rispettano `Retry-After` e un circuit breaker che fallisce subito durante un'interruzione. Le scritture non vengono mai ritentate.
- L'avviso `Provider network failure … /api/server/status duration ms=5001` è sparito: i singoli errori recuperabili vengono registrati a livello DEBUG, un'interruzione prolungata produce un solo avviso (più un breve riepilogo al massimo ogni dieci minuti) e il ripristino una riga informativa. Le scritture fallite generano ancora avvisi.
- Le pagine che si aggiornano in background si mettono in pausa mentre la scheda è nascosta e non richiedono più di nuovo dati che il server ha già renderizzato.
- L'egg Pterodactyl ora offre ogni impostazione dell'applicazione (chat in tempo reale, TLS RabbitMQ, casinò, Attività Poker, revisori degli eventi, timeout della Console, impostazioni di dungeon e roadmap) e nasconde le credenziali di RabbitMQ e GitHub agli utenti del pannello. I test mantengono sincronizzati egg, `.env.example` e schema dell'ambiente.

- I problemi di connessione a Redis ora vengono registrati con il motivo, come `ECONNREFUSED`, `ETIMEDOUT` o `WRONGPASS`: un avviso quando la connessione cade e una riga informativa quando si ripristina, invece del silenzio. Anche avvisi come "Community event announcements are temporarily unavailable" e "Population sample unavailable" ora includono il motivo. Le stringhe di connessione vengono ripulite da questi messaggi.
- Avviare la dashboard prima che esista una build di produzione ora si ferma con un messaggio chiaro che invita a eseguire `npm run build` (o ricostruire il server Pterodactyl) invece di un errore di Next.js.
- Aggiornamenti delle dipendenze: Next.js 16.4.6, React 19.3.1, amqplib 2.4.2 e release patch di Vitest, Playwright, Tailwind CSS, Prettier e della configurazione ESLint di Next.js.
- Pulizia del codice senza cambi di comportamento: rimosso codice inutilizzato (un vecchio scambio di accesso Discord, helper inutilizzati per veicoli, mercato e basi e hook solo per i test che nulla chiamava), smesso di esportare valori usati solo nel proprio file ed eliminati due pacchetti inutilizzati, `@fontsource/jetbrains-mono` (il font è incluso in locale) e `@types/amqplib` (amqplib include i propri tipi).
- Timer in background e listener di eventi non passano più promise a callback che le ignorano, e il workflow di release parte solo per le esecuzioni CI su `main`, così i push su pull request e rami di release non creano più un'esecuzione di release saltata.

### Fixes

- Le stagioni automatiche ora ordinano gli obiettivi generati di ogni membro nella categoria in cui il gioco li traccia: obiettivi XP e livello sotto Levels, storia sotto Story, contratti sotto Side quests, voci del codex sotto Exploration e gli altri obiettivi del percorso sotto Achievements. Prima tutti e 100 stavano sotto Achievements e le altre schede mostravano "0/0 No objectives configured". Le categorie che una stagione non usa sono nascoste; Faction resta nascosta perché la reputazione di fazione non è una prova di gioco verificata.
- La sincronizzazione dell'avanzamento stagionale non si ferma più definitivamente con un errore JSON `Unexpected token '<'` quando un proxy o un server in riavvio risponde con una pagina web, un timeout o un limite di frequenza. Spiega cosa è successo, mostra lo stato HTTP e riprova automaticamente dopo 30 secondi, poi 1, 2 e fino a 5 minuti. I rifiuti definitivi, come un personaggio collegato mancante, si fermano ancora con il loro motivo.
- I loghi di gilda mancanti o che non si caricano ora ripiegano sulle iniziali della gilda nella pagina della gilda e nella directory delle gilde, anche quando l'immagine è fallita prima che la pagina finisse di caricarsi, invece di mostrare un'immagine rotta.

### Upgrade Notes

- I server Pterodactyl creati da un egg più vecchio continuano ad avviare direttamente la dashboard. Per ottenere gli aggiornamenti automatici, importa il nuovo egg (o cambia il comando di avvio in `node scripts/deployment/updater/supervisor.mjs`) come descritto in `docs/deployment/automatic-updates.md`. **Reinstall** non sovrascrive più un'installazione esistente.
- Nuove impostazioni facoltative: `DUNE_API_TIMEOUT_MS`, `DUNGEON_LEADERBOARD_REFRESH_SECONDS`, `ROADMAP_REPOSITORIES`, `ROADMAP_LABEL`, `ROADMAP_REFRESH_SECONDS`, `ROADMAP_GITHUB_TOKEN` e le impostazioni `AUTO_UPDATE_*`. Tutte hanno valori predefiniti sicuri.

## [2.0.0] - 2026-11-25

### New Features

- Arrakis Hold'em: Texas Hold'em facoltativo con denaro virtuale che i membri aprono come Attività Discord, avviata da Discord o dal comando `/poker` del bot. Fino a quattro giocatori per lobby, con giocatori IA facoltativi per chi non trova una seconda persona. Le fiche non sono mai Solaris. Disattivato a meno che `POKER_ACTIVITY_ENABLED=true`.
- Pagine separate per Arrakeen e Harko Village mostrano le immagini delle mappe di gioco con i segnaposto approssimativi dei personaggi collegati.
- Arrakeen include segnaposto della community filtrabili e allineati in modo approssimativo per luoghi, servizi e contratti, con un elenco accessibile da tastiera.
- Arrakeen usa icone dei segnaposto specifiche per categoria dall'atlante fornito.
- Le mappe di Arrakeen e Harko Village si possono trascinare per spostarsi e ingrandire con i pulsanti o la rotellina del mouse, come Hagga Basin.

- Harko Village ora mostra i punti di interesse della Console (venditori, CHOAM Exchange, Bank, Imperial Consulate, rappresentanti delle casate) come segnaposto sulla mappa e può posizionare il personaggio collegato.
- I segnaposto della community di Arrakeen sono stati riallineati rispetto alle icone della mappa di gioco e alle posizioni misurate, riducendo lo scarto tipico da circa 8 m a circa 4 m.
- Le mappe in tempo reale possono usare una posizione dedotta dell'agente, recente e non ambigua, per il personaggio collegato, ripiegando sulle posizioni della Console quando i dati in tempo reale non sono disponibili.
- Il pannello del ritmo del server nel portale può mostrare sette giorni di popolazione aggregata osservata per giorno della settimana e ora locali, inclusi conteggi dei campioni e stati di dati mancanti.
- Lo stato del servizio mostra la coda di riavvio attiva della Console con conti alla rovescia corretti sull'ora del server e uno stato esplicito di non disponibilità. Le programmazioni di riavvio giornaliero e per cambio IP non sono incluse in quella coda.
- Lo stato del servizio mostra i record recenti dei riavvii della Console quando disponibili, senza trattare i riavvii come incidenti confermati né inventare cause.
- I membri con un ruolo di visualizzatore dei backup configurato separatamente possono vedere lo stato sanificato dei backup di sistema programmati e gli inventari di database/sistema. La presenza di un archivio non prova il successo né un ripristino di prova; i risultati per archivio e le prove di ripristino restano non disponibili.
- Lo stato del servizio include un rapporto facoltativo di sola lettura su 13 funzionalità di server, riavvii, popolazione e backup, con stati di permessi, non supportato, interruzione e limite di frequenza, oltre agli orari locali al processo dell'ultimo successo ormai superato.
- Un calendario della community riunisce eventi pubblicati programmati, iscrizioni di gilda personali verificate e riavvii attivi in coda nelle viste agenda, settimana e mese in ora locale; le fonti mancanti restano visibili.
- Lo stato del servizio registra sette giorni di osservazioni di salute sanificate e separa degrado, interruzioni e ripristini osservati dalla cronologia confermata dei riavvii. La casella operativa aggiunge le categorie eventi programmati e riavvii in coda con controlli di notifica per account.
- Gli eventi della community supportano iscrizione e annullamento privati con posti limitati per i partecipanti e liste d'attesa, protezione atomica dell'ultimo posto e promozione automatica, oltre al contesto del proprio stato nel calendario e nella casella.
- Le gallerie degli eventi accettano invii di prove gestiti dal proprietario con immagini convalidate, revisione basata sui permessi e risultati di giudizio confermati separatamente sotto un ruolo Discord dedicato di revisore eventi.
- L'assistenza ai giocatori aggiunge richieste di aiuto per categoria, disponibilità dei volontari e abbinamento atomico, cicli completi di assegnazione, chat privata tra partecipanti, segnalazione di abusi e avvisi in casella sulle assegnazioni attive.
- Uno spazio di lavoro per moderatori con privilegi minimi esamina le segnalazioni dirette dei giocatori e le istantanee delle prove di abuso dell'assistenza con assegnazione, filtri/ricerca, decisioni, chiusura, cronologia limitata e nuova verifica del ruolo di moderatore.
- Navigazione riorganizzata: il menu More è sparito. Ora tutto sta nella riga superiore come categorie (Assets, Bases, Guilds, Casino, Community e Personal), e ogni menu a discesa usa lo stesso pannello in stile Bases con una scheda introduttiva e gruppi con titolo. Sui desktop più stretti la riga va su una linea propria invece di nascondere le destinazioni.
- Strumenti di flotta in Vehicles: una casella di manutenzione ordinata per carburante e componente più debole, soprannomi e tag privati, confronto affiancato dei componenti, un pianificatore del carico per i viaggi e un localizzatore dell'ultimo veicolo osservato, tutto da letture con controllo dei permessi e con le incognite indicate esplicitamente.
- Pagina Expeditions: segnalibri privati sulla mappa, rotte salvate con stime di pianificazione in linea retta, un diario di esplorazione, una checklist di partenza per il Deep Desert basata sul ciclo di Coriolis riportato e schede facoltative con scadenza per richieste di soccorso condivise tramite link non in elenco.
- Strumenti di manutenzione delle basi in `/upkeep`: una casella per la cura delle basi con i tuoi livelli di avviso per acqua e generatori, grafici del consumo d'acqua osservato con le lacune visibili, scorte minime per base, alias e zone privati dei contenitori, checklist di ispezione, promemoria di manutenzione ricorrenti, una libreria privata di revisioni dei blueprint con confronti e checklist di trasferimento. Le letture sconosciute restano sconosciute e nulla esegue azioni di gioco.
- La ricerca universale di oggetti cerca nel tuo zaino, nei contenitori delle basi e nel carico dei veicoli autorizzati con controlli dei permessi, e i contatori privati di oggetti fissati tengono traccia delle pile che ti interessano.
- Storage aggiunge un pianificatore privato dell'equipaggiamento: configurazioni salvate per raccolta, combattimento, costruzione ed esplorazione con controlli di prontezza e checklist di rifornimento, confronto affiancato dell'equipaggiamento, una lista di controllo dell'usura con soglie personali, filtri di inventario riutilizzabili, suggerimenti di stoccaggio dalle etichette dei contenitori e dagli spazi liberi verificati, e la cronologia delle variazioni di inventario osservate dalle istantanee che registri.
- Un pianificatore privato del mercato aggiunge watchlist per grado con avvisi di prezzo e cooldown, grafici dei prezzi osservati, un carrello della spesa con stime di costo da listino e carenze, liste della spesa di progetto confrontate con il tuo magazzino, un controllo del budget rispetto al saldo Solaris in sola lettura, filtri salvati e ricerche recenti, prezzi dei giocatori contro quelli del broker e l'attività degli ordini completati e le vendite con proprietà verificata dove la Console le registra.
- Widget del portale personalizzabili con una vista personale compatta, viste attività salvate per diverse attività e un tema predefinito della Console con 66 temi aggiuntivi e uno studio di colori personalizzato.
- Casella operativa unificata per necessità delle risorse, seguiti dei rifornimenti e briefing delle operazioni, con preferenze di notifica per funzione, ore di silenzio, cooldown e controlli di posticipo.
- Un pianificatore privato di progressione per il personaggio collegato: obiettivi fissati al portale, traguardi di risparmio di fazione e Solari, build di abilità confrontate con i gradi verificati, checklist di ricerca e ricette, obiettivi del percorso fissati, un diario di osservazione facoltativo, un taccuino e un briefing di rientro nel gioco.
- Compiti e obiettivi personali privati collegati a oggetti, veicoli, basi e progetti, e un centro privacy per la condivisione volontaria di profilo, posizione, creazione e rifornimenti con link revocabili.
- Azioni rapide sul campo da mobile, una palette di comandi da tastiera autorizzata (Ctrl o Command + K) e indicatori di aggiornamento e interruzione con orari espliciti dell'ultimo successo nei pannelli di monitoraggio.
- Controlli di esportazione e cancellazione dei dati personali per note, piani e istantanee conservate di proprietà della dashboard.
- Progetti e creazione di gilda: budget di costruzione definiti dai capi con traguardi e responsabili, richieste di risorse in caso di carenza con un clic senza duplicati, scorte condivise facoltative con prenotazioni solo di pianificazione, incarichi di approvvigionamento, un registro dei contributi revisionato con storico delle correzioni, riepiloghi di costo separati tra stime osservate, manuali e consegnati, una directory di creazione facoltativa e una coda di commissioni con ricevute di consegna confermate dal richiedente.
- Strumenti privati di collaborazione di gilda: bacheca, pianificatore di operazioni con iscrizioni per ruolo, richieste di risorse con tracciamento delle consegne, directory condivisa delle basi, inserimento delle reclute e sondaggi di gilda con voto dei personaggi verificati.
- Le operazioni di gilda ottengono liste d'attesa con inviti espliciti al posto, schede di prontezza autodichiarata, briefing specifici per ruolo, waypoint privati collegati alla mappa in tempo reale, piani di convoglio e rapporti post-operazione con schermate e compiti di follow-up revisionati. Una nuova scheda Logistics aggiunge modelli di operazioni ricorrenti, una bacheca delle disponibilità consapevole del fuso orario, prenotazioni di invio flotta per veicoli pubblicati dai proprietari con controllo dei conflitti e obiettivi della campagna del Landsraad collegati a quelli riportati dal server.
- Le stagioni della community offrono un percorso a ricompense di 100 livelli, progressione verificata dal server e cosmetici di profilo permanenti.
- Le stagioni automatiche ora usano piani personali deterministici costruiti da una baseline immutabile al momento dell'iscrizione. Gli obiettivi si basano solo su dati di gioco verificati, non si ripetono né si rigenerano, non si completano mai all'istante dai progressi esistenti e segnalano i limiti invece di promettere un completamento impossibile. I personaggi di livello 200 ricevono solo obiettivi di percorso.
- Otto temi stagionali a rotazione determinano nomi, sottotitoli, descrizioni e focus delle ricompense delle stagioni senza ripetersi all'interno di un ciclo.
- Economia delle ricompense basata sul catalogo: ognuno dei 100 livelli ha un pacchetto di ricompense di oggetti, Solaris e House Credits generato dal catalogo oggetti della Console entro budget per livello, per stagione e per valuta. Gli oggetti per sviluppatori, di missione, controllati da diritti e non classificati sono esclusi, e i piani non sicuri vengono rifiutati prima della pubblicazione.
- Il **Claim Reward** manuale e **Claim All Available** consegnano le ricompense direttamente senza approvazione dell'amministratore: controlli lato server di livello, proprietà, legame col personaggio e disconnessione, record di riscossione persistenti per componente, un indicatore di invio salvato prima di ogni chiamata al gioco, verifica esatta di saldo e ricevuta, e nessun reinvio di consegne incerte o interrotte. Le riscossioni restano aperte dopo la fine di una stagione.

- Configurazione della Console semplificata: `DUNE_API_URL` e `DUNE_API_KEY` sostituiscono `CONSOLE_URL`, `CONSOLE_API_KEY` e `ADMIN_CONSOLE_API_KEY`, e `ADAPTER_TOKEN` è rinominato `DUNE_ADAPTER_TOKEN` per l'adapter Discord della Console, che accetta solo il proprio token. L'autorizzazione della dashboard, il trasporto privilegiato HTTPS/loopback e l'errore di avvio per impostazioni ritirate restano invariati nell'intento. Gli interruttori di automazione e consegna delle stagioni sono stati rimossi.

- Aggiunte categorie di obiettivi illustrate, riepiloghi di completamento e filtri ispirati a Icehunter/dune-admin, con attribuzione MIT conservata e grafica vettoriale originale.

- Sondaggi di gilda privati: domande a scelta singola pubblicate dai capi, orari di chiusura locali, voto col personaggio attuale, modifica/ritiro del voto, risultati aggregati e chiusura anticipata. Scelte pubblicate immutabili, revisioni atomiche, scadenze applicate al commit, conservazione limitata e pulizia allo scioglimento proteggono il voto senza esporre l'identità dei votanti nelle viste dei membri.

- Inserimento delle reclute: guide di benvenuto private di gilda, accettazione delle regole, luoghi utili, assegnazione di mentori e avanzamento della checklist per personaggio. I capi verificati controllano i progressi; regole o voci modificate richiedono nuova accettazione o completamento, con archiviazione limitata, protezione delle revisioni, bozze conservate e pulizia allo scioglimento.

- Directory condivisa delle basi di gilda: i membri possono cercare posizioni private e filtrare per mappa, scopo e stato di archiviazione; i capi verificati gestiscono contatti, istruzioni di accesso e note. Archiviazione limitata, conflitti di revisione, bozze conservate e pulizia allo scioglimento proteggono il coordinamento senza cambiare i permessi in gioco né pubblicare blueprint.

- Richieste di risorse di gilda: i membri possono richiedere materiali, promettere quantità esatte e segnalare consegne; richiedenti o capi confermano separatamente la ricezione. Viste private, tracciamento delle consegne parziali, quote, conflitti di revisione e bozze conservate proteggono il coordinamento senza spostare automaticamente oggetti o valuta.

- Pianificatore delle operazioni di gilda: i capi possono programmare uscite con punti di ritrovo e capienze per ruolo, mentre i membri possono partecipare, cambiare ruolo o ritirarsi prima dell'inizio. Orari in ora locale, elenchi di squadra privati, protezione dai conflitti, conservazione delle bozze e controlli di annullamento/completamento del capo mantengono organizzati i piani di gilda.

- Bacheca di gilda: i membri attuali possono leggere in My guild un messaggio quotidiano privato, le priorità e gli annunci fissati. I capi appena verificati possono creare, modificare e rimuovere post, con protezione dai conflitti e bozze conservate dopo un salvataggio fallito.

- La nuova pagina Service status incorpora il rapporto di disponibilità dell'hosting di HetrixTools con ridimensionamento automatico e ripiego sul rapporto diretto. Richiede l'accesso.
- La nuova pagina Community events riunisce competizioni, montepremi, programmi, istruzioni di iscrizione e regole. I membri possono filtrare eventi futuri, in corso e passati; le date sono mostrate nel proprio fuso orario.
- La prima Base Building Competition offre 500.000 monete Solaris e un paio di nuovi oggetti di gioco. Date, premi specifici in oggetti e dettagli di iscrizione o giudizio saranno annunciati; l'elenco dei premi non assegna automaticamente valuta o oggetti.
- Arrakis Control è stato ricostruito da zero come versione 2 con un nuovo look "Modern Dune": sfondi ossidiana profondi, pannelli color sabbia del deserto attenuati, ambra Spice Melange per azioni e stati attivi, angoli netti e ombre piatte e dure.
- Nuova landing page con un'identità a crinale di dune personalizzata, un hero responsive, illustrazioni delle funzionalità e sezioni dedicate a giocatori, community e gestori di server. L'intestazione ha un badge circolare V2; il piè di pagina semplificato mostra il marchio e il disclaimer Funcom senza badge di versione.
- Nuova griglia Market: una rigida tavola 5 × 5 con 25 annunci per pagina, ricerca, ordinamento e un filtro My listings. I vecchi moduli intelligence e buyback sono stati rimossi.
- Nuova pagina Vehicles: il selettore Owned / Shared appare solo quando hai entrambi e scompare del tutto quando non hai accesso. I veicoli contenitore (BP_ContainerVehicle) mostrano la capacità di carico e non mostrano più la barra del carburante.
- Nuovo Base Marketplace: carica i tuoi layout di base (JSON fino a 2 MiB) con titolo, descrizione e immagine frontale obbligatoria, poi sfoglia, cerca e filtra per mappa ciò che la community ha condiviso. Ogni base ha una pagina di dettaglio con i suoi elementi, il download del layout e Import to my character. I proprietari possono cambiare l'immagine senza cambiare la posizione dell'annuncio, o rimuovere i propri annunci.
- Nuova pagina Holdings con indicatori di autonomia, acqua e stoccaggio per ogni base di proprietà e condivisa, download dei blueprint e anteprima 3D a schermo intero.
- Nuova pagina Storage: cerca nel tuo inventario, filtra per contenitore e passa tra griglia ed elenco.
- Nuova pagina Overview con le condizioni di campo in tempo reale per Hagga Basin e il Deep Desert, il conto alla rovescia di Coriolis, i totali dell'exchange, un grafico della popolazione del server delle ultime 24 ore e l'equilibrio di potere del Landsraad.
- Nuova pagina Character con parametri vitali, posizione di fazione, specializzazioni, avanzamento del percorso ed equipaggiamento.
- Guilds e My Guild sono stati ricostruiti: sfoglia le gilde che reclutano, candidati rispondendo alle domande della gilda, chatta in privato con i revisori, gestisci roster e gradi, modifica i requisiti di ingresso, carica un logo ed esamina le candidature. Le domande di candidatura supportano testo breve, paragrafi, menu a discesa, fusi orari, caselle di controllo e numeri decimali.
- La Live Map ha ora una propria pagina per Hagga Basin e il Deep Desert, con viste 2D e 3D, segnaposto ricercabili, basi, veicoli e un livello facoltativo in tempo reale per giocatori online e oggetti del mondo. Resta disponibile un ripiego 2D quando WebGL2 non è disponibile.
- Annuncio automatico facoltativo di ogni nuova release distribuita, inviato una sola volta anche quando più server si avviano insieme.
- Nuova pagina Changelog pubblica a cui rimandano i pulsanti degli annunci, più istantanee di release leggibili dalle macchine in `/api/v2/changelog` e l'endpoint dell'ultima release. Gli annunci della dashboard rimandano direttamente a quella cronologia pubblicata.
- Ora puoi accedere con email e password oltre che con Discord. Scegli una password dopo il primo accesso con Discord. Le sessioni restano aperte per 30 giorni.
- Gli orari sono ora mostrati nel tuo fuso orario e nella tua lingua, per esempio `Nov 7, 2026, 11:19 PM EST`, con l'ora legale gestita per te. Passa il mouse su un orario per vedere le letture locale e UTC complete. Riguarda "Last reading" nella Overview, le date di pubblicazione delle basi, la chat di gilda e gli orari delle candidature. I conti alla rovescia come il ciclo di Coriolis e il mandato del Landsraad continuano a contare come durate.
- La pagina Changelog e gli annunci di release comprendono il formato Patch Notes raggruppato (New Features, Improvements, Fixes e così via).
- La Live Chat facoltativa collega la dashboard a Dune: Awakening tramite il protocollo di chat di gioco compatibile con il bot esistente. Scegli una destinazione configurata, leggi i messaggi dei giocatori in arrivo e invia messaggi dal tuo account autenticato della dashboard senza ricaricare la pagina.
- La Live Chat combina messaggi di gioco, dashboard e inoltri Discord verificati in un'unica conversazione cronologica. Gli inoltri Discord mostrano il nome del mittente inoltrato e un badge blu Discord; i veri messaggi dei giocatori mantengono il badge Game, anche quando il testo imita un prefisso Discord.
- La cronologia della chat è memorizzata in Redis Streams, con pagine iniziali di 50 messaggi, paginazione dei messaggi più vecchi e valori predefiniti configurabili di sette giorni e 10.000 messaggi per destinazione. Redis Pub/Sub e Server-Sent Events autenticati forniscono aggiornamenti in tempo reale e recupero dei messaggi persi.
- Il launcher standard Node.js/Pterodactyl avvia e supervisiona automaticamente il Chat Bridge quando la chat è abilitata. I messaggi di gioco in arrivo vengono consumati prima che qualcuno apra la Live Chat, e il worker espone endpoint locali di salute, prontezza e metriche senza contenuti.
- Il TLS di RabbitMQ accetta certificati PEM completi direttamente in `.env`, inclusi valori su più righe e newline con escape. Certificati client e chiavi private facoltativi supportano il TLS reciproco; restano supportate le impostazioni con file di certificato esistenti.
- Le immagini del profilo Discord ora vengono salvate come byte in Redis e servite tramite URL autenticati della dashboard in navigazione, profili e chat. I browser non caricano più le immagini dalla CDN di Discord; quelle mancanti vengono scaricate dal server e salvate prima di essere servite.
- Il Solaris Exchange aggiunge una lobby di casinò a tema Dune, portafoglio, cronologia delle partite, strumenti di equità e regole. I suoi sei moduli di gioco sono The Emperor's Hand (Blackjack), The Spice Wheel (Roulette), Fate of Arrakis (Dice), Spice Harvest (Mines), Ornithopter Run (Crash) e The Great Houses (Coin Flip).
- Le scommesse del casinò usano Solaris reali del gioco tramite un portafoglio basato su Redis, con saldi a interi esatti, puntate riservate, liquidazione idempotente, seed del server preimpegnati e tetti configurabili per puntate e vincite. Depositi, prelievi e scommesse restano disattivati per impostazione predefinita; i movimenti di denaro reali richiedono una verifica specifica della distribuzione prima di abilitarli.

### Community Contributions

- Lo studio dell'aspetto include 66 temi dalla PR #298, con il relativo credito MIT a monte e i termini separati dei dati dei campioni di colore conservati.
- Le categorie illustrate degli obiettivi stagionali e la grafica vettoriale sono ispirate a Icehunter/dune-admin e mantengono l'attribuzione MIT a monte.
- Le integrazioni di riavvio, salute e backup usano la documentazione della Dune Console API di Red-Blink e contratti di risposta strutturati; le prove non supportate restano esplicitamente non disponibili.

### Improvements

- Le mappe in tempo reale hanno destinazioni di navigazione separate e una legenda che segue i livelli presenti in ogni lettura.
- `npm run env:migrate` aggiorna automaticamente un `.env` esistente: rinomina le variabili sostituite, rimuove quelle ritirate, aggiunge le nuove come segnaposto commentati, conserva un backup con timestamp e non stampa mai i valori. Viene eseguito anche prima di `npm run dev` e `npm start`.
- Configurazione della Console semplificata in `DUNE_API_URL`, `DUNE_API_KEY` e `DUNE_ADAPTER_TOKEN`, che sostituiscono `CONSOLE_URL`, `CONSOLE_API_KEY`, `ADMIN_CONSOLE_API_KEY` e `ADAPTER_TOKEN`. In produzione l'avvio viene rifiutato con i nomi ritirati privi di sostituti. L'egg Pterodactyl espone le nuove variabili come segreti nascosti.
- Rifiniture desktop e mobile in stile console con helper condivisi per pulsanti, schede, menu e controlli usati nelle stagioni e nella personalizzazione.
- Ampliata la copertura di integrazione Redis e di ripristino Cluster, inclusi record di baseline, riscossione e consegna su istanze reali standalone e Cluster a sei nodi.
- Tutte le istruzioni per gli agenti di programmazione ora stanno in un unico `AGENTS.md`; le cartelle di regole per singolo strumento e i file di accompagnamento sono stati rimossi.
- Ampliata la copertura di componenti, accessibilità e responsività sui progetti Chromium, Safari, iPhone e Android.

- La verifica di Redis Cluster viene eseguita sui push V2 con tre master e tre repliche, conservando i log dei test e la topologia finale. La copertura ampliata su Redis reale mette alla prova concorrenza dei trasferimenti, incertezza/riconciliazione, ripristino su più pagine e liquidazione di partite interrotte dopo la riconnessione. Le connessioni del pool Cluster non ereditano più la selezione del database standalone, e l'arresto del pool ora chiude ogni connessione.

- La copertura dell'audit finale di release controlla 25 rotte dei membri a sei larghezze desktop/tablet/mobile, l'automazione WCAG 2.0/2.1/2.2 AA, la navigazione da tastiera e la riduzione delle animazioni. Migliorati i moduli di caricamento base ed equità su schermi piccoli, il testo secondario leggibile, gli annunci di caricamento e la semantica degli indicatori non disponibili. Aggiunte schermate sanificate dalla build di produzione per landing page, overview, casinò, Blackjack, impostazioni audio e navigazione.

- I visitatori che hanno effettuato l'accesso ora vedono le azioni Open dashboard invece degli inviti ad accedere con Discord. Le barre superiori da disconnessi mostrano solo il marchio e Sign in, anche su mobile.
- Gli annunci Discord di release e avanzamento ora usano il token del bot principale e container Components V2 invece dei webhook. Gli eventi della community pubblicati vengono annunciati automaticamente, aggiornano i post esistenti e segnalano con precisione gli esiti in sospeso o incerti.
- Gli annunci di changelog lunghi suddividono note e categorie complete in messaggi Discord numerati invece di tagliare silenziosamente la release. Le singole note troppo grandi continuano tra le parti, e gli annunci che superano il limite di 50 messaggi vengono rifiutati prima dell'invio.
- Gli annunci degli eventi recuperano i fallimenti noti tramite una scansione in background senza sovrapposizioni. Ritirare la pubblicazione sostituisce un annuncio esistente con un avviso di ritiro senza esporre le modifiche private in bozza; il salvataggio degli eventi resta separato dall'esito della consegna su Discord.
- Il tracciamento condiviso degli annunci Discord usa lease Redis e intenzioni di invio persistenti. I messaggi invariati non vengono ripubblicati, i limiti di frequenza applicano il backoff e una prima creazione incerta non viene ritentata alla cieca dopo un timeout o un riavvio.
- I log della console ora usano colonne allineate di gravità e servizio, colori distinti per Redis e Chat Bridge e righe di metadati leggibili invece di JSON in linea. Le voci di audit in console condividono lo stile, con messaggi chiari di accesso/disconnessione, esiti colorati e ID di correlazione. Il filtro dei segreti e i record di audit strutturati in Redis sono conservati; i sistemi di raccolta dei log devono adattarsi al formato leggibile.
- Lo stato del Chat Bridge ora è una riga concisa: le connessioni inattive dicono di essere in attesa di messaggi; i riepiloghi attivi mostrano i totali ricevuti e salvati, con contatori eccezionali solo quando presenti. I riepiloghi identici restano silenziosi, interruzioni e backpressure generano avvisi, e la diagnostica completa resta disponibile a livello DEBUG e nell'endpoint delle metriche.
- La configurazione ripetuta delle connessioni del pool Redis ora è solo DEBUG, per un output di avvio di routine più breve. Impostare `NO_COLOR` disattiva i colori ANSI, e l'output di avvio reindirizzato non viene più pulito come un terminale interattivo.
- Il Changelog pubblico ora ha un diario delle release più ampio, schede di categoria, conteggi, ricerca in tutte le note, filtri di categoria e anteprime espandibili. Il codice inline e l'enfasi vengono ancora resi in modo sicuro come elementi React testuali.
- Le sessioni già connesse ora recuperano automaticamente i nickname del server Discord mancanti, senza disconnettersi. Gli aggiornamenti facoltativi del profilo falliti attendono cinque minuti; i normali controlli di autorizzazione e la revoca delle sessioni restano applicati.
- La landing page ora usa illustrazioni locali di dashboard, mappa e gilda invece di presentare telemetria di esempio come dati in tempo reale. Le descrizioni delle funzionalità rimandano alle rispettive pagine della dashboard, e le azioni iniziali e finali seguono la sessione corrente.
- Le pagine ora vengono renderizzate sul server e i dati condivisi memorizzati brevemente in cache, così molti membri che aprono la stessa pagina costano una sola richiesta al server di gioco invece di molte.
- I limiti di lettura proteggono la dashboard: 120 letture al minuto per connessione e 2.400 al minuto in totale (regolabile con `API_GLOBAL_READ_LIMIT`).
- Prezzi, scorte e altri numeri molto grandi vengono mantenuti esatti e formattati solo quando mostrati.
- Ricerca, ordinamento, filtri e paginazione nelle pagine Market, Base Marketplace e Storage stanno nella barra degli indirizzi, così ogni vista può essere salvata nei preferiti e condivisa.
- Migliore accessibilità: un link per saltare al contenuto, navigazione adatta alla tastiera, valori degli indicatori leggibili per gli screen reader e ogni animazione disattivata quando il sistema richiede meno movimento.
- Redis ora usa ioredis e può funzionare su un Redis Cluster impostando `REDIS_CLUSTER_NODES`. Tutte le operazioni di archiviazione su più chiavi usano chiavi con hash tag, così funzionano su un cluster.
- Le anteprime dei link della dashboard ora derivano dai metadati della pagina, usando il tuo `APP_URL` pubblico.
- Le note di versione usano il nuovo formato Patch Notes, e il workflow di release pubblica la sezione corrispondente alla versione del pacchetto.
- Le pagine per chi ha effettuato l'accesso ora usano fino a 1.600 pixel di larghezza invece di una colonna centrale stretta, e la Overview è una griglia responsive: condizioni della spezia e il tuo personaggio, le quattro schede di riepilogo, poi la popolazione del server e il Landsraad. I numeri di riepilogo sono allineati in colonne e le etichette piccole sono state ingrandite per la leggibilità.
- La scheda delle condizioni della spezia ora mostra il conto alla rovescia di Coriolis e l'ultima lettura come due cifre chiare, e la scheda Server rhythm dice a parole quando non c'era nessuno online invece di disegnare una linea piatta.
- Il piè di pagina ora è solo il marchio Arrakis Control e "Fan-made. Not affiliated with Funcom." senza link.
- Il codice è ora organizzato per funzionalità (`src/features/…`) con le parti condivise in `src/components`, `src/server` e `src/lib`, e test automatici impongono la struttura, il confine tra browser e server e l'elenco dei file radice. Le guide relative sono in `docs/architecture/`.
- Molti più test automatici ora coprono mercato, veicoli, accesso, indirizzi client, comportamento di Redis Cluster e nuove verifiche delle sessioni.
- La Live Chat usa un layout responsive con i tuoi messaggi a sinistra e gli altri mittenti a destra. Gli ID account della dashboard determinano la paternità dei messaggi della dashboard. I messaggi di gioco, inoltrati da Discord e legacy sono raggruppati visivamente usando il nome del personaggio collegato e il nome utente, nome visualizzato o nickname del server di Discord; le corrispondenze di nome influiscono solo sulla presentazione e non autorizzano mai operazioni sull'account. Foto profilo, badge di provenienza, separatori di data, orari e un campo di scrittura più chiaro rendono le conversazioni più facili da seguire su desktop e mobile.
- La chat mantiene la posizione quando si caricano i messaggi più vecchi, offre un salto ai nuovi messaggi quando hai scorso verso l'alto e limita i messaggi conservati da una scheda del browser aperta a lungo. Il cambio di destinazione scarta cronologia, invii e sottoscrizioni superati della destinazione precedente.
- Lo stato di pubblicazione della chat pubblica ora indica `Sent`, `Sending`, `Not sent` o `Unconfirmed`, senza nomi di infrastruttura nella pagina. Sent significa che l'invio è stato accettato; non afferma che il gioco l'abbia mostrato.
- I fallimenti confermati di pubblicazione in chat ricevono fino a tre tentativi totali con brevi ritardi e un ID messaggio stabile. Dopo l'ultimo fallimento, il messaggio esce dalla conversazione condivisa e appare solo al mittente in un avviso privato `Not sent` con un pulsante `Dismiss message`.
- Le connessioni e i canali di pubblicazione RabbitMQ vengono riutilizzati. Il ripristino di broker e worker usa un backoff limitato, ripristina i binding dei consumer dopo la riconnessione e si chiude con la dashboard su SIGINT o SIGTERM.
- Il consumer della dashboard usa una propria coda esclusiva generata dal broker, compatibile con i permessi del broker di gioco esistente, senza competere con il bot Discord né richiedere exchange dead-letter con nome. Numero di code, età dei messaggi, prefetch e tentativi di elaborazione sono limitati.
- L'archiviazione degli avatar Discord usa una cache limitata e compatibile con Cluster di fino a 512 immagini, con rimozione delle meno usate di recente e scadenza dopo 30 giorni di inattività. Le immagini conservate restano disponibili durante le interruzioni di Discord, e il cambio dell'hash dell'avatar seleziona automaticamente la nuova immagine dopo una nuova verifica dell'account.
- La proprietà nel marketplace ora supporta chiavi proprietario basate su HMAC, con uno strumento di migrazione per gli annunci più vecchi. Pubblicazione, eliminazione, contabilità dello spazio e controlli delle quote sono atomici in Redis.
- Le anteprime delle basi a schermo intero e i modelli sulla mappa condividono catalogo delle costruzioni, terreno e trasformazioni native, inclusi livelli dei materiali e copertura dei pentascudi. Il rendering è limitato ai modelli vicini, con rilascio delle risorse quando cambiano viste o selezioni.
- La documentazione è consolidata in `docs/` e copre installazione, configurazione, funzionalità, API, integrazioni, sicurezza, operazioni, migrazione e risoluzione dei problemi. Inventari del repository, regole di collocazione e adattatori per strumenti di IA condividono un unico contratto di progetto autorevole.
- GitHub Actions ora convalida qualità, documentazione, configurazione dell'assistente, sicurezza dei workflow e dipendenze. La verifica nel browser viene eseguita su quattro shard CI, lo smoke test di produzione in parallelo, e suite Redis usa e getta separate coprono il comportamento standalone e Cluster.
- L'automazione delle release richiede una CI riuscita per una versione stabile già su `main`. Pubblica l'archivio sorgente esatto, un checksum SHA-256 e un egg Pterodactyl; l'installer convalida l'archivio e per impostazione predefinita si ferma se le informazioni di integrità mancano o non sono valide.
- I trasferimenti di Solaris richiedono una nuova verifica del personaggio collegato e che il personaggio sia offline. Una rettifica della Console deve confermare esattamente valuta, importo, stato offline e saldo risultante atteso prima della liquidazione del portafoglio; gli esiti non chiari vengono messi in quarantena invece di essere ritentati automaticamente. Il ripristino gestisce prenotazioni e liquidazioni di partite interrotte senza concedere saldi duplicati.

### Fixes

- I conteggi dei partecipanti nei totali stagionali ora partono dalla prima attività registrata di un membro invece che da quando il monitoraggio crea un record vuoto.
- I livelli dei personaggi e i percorsi già completati non completano più subito una nuova stagione.
- Le letture dell'inventario si azzerano quando cambia il contesto dell'account, le azioni su tablet vanno a capo, le ricevute di lettura della chat sono verificate e la navigazione dei comandi resta entro i limiti dei breakpoint desktop.
- Le griglie e le etichette di caricamento delle basi non traboccano più sugli schermi stretti, e la griglia del magazzino si adatta agli schermi dei telefoni.
- La navigazione di gilda a sette schede si adatta alla sua larghezza e le fixture del browser per le stagioni sono isolate tra shard CI e tentativi.

- I contatori del changelog distinguono gli aggiornamenti di release dalle singole modifiche, così la versione 2 è mostrata come un solo aggiornamento. Il testo selezionato usa un'evidenziazione blu ben visibile per la copia.
- Ripristinate le variabili colore CSS condivise Obsidian, Sand e Spice, così pulsanti primari, anelli di focus e stili delle funzionalità risolvono coerentemente i colori previsti.
- I controlli dell'intestazione e il branding ora si adattano agli schermi stretti mantenendo aree di tocco utilizzabili. La navigazione si adatta agli schermi stretti senza scorrimento orizzontale.
- Corretta la lettura con host e porta errati degli elenchi di nodi Redis Cluster scritti con indirizzi IPv6.
- Un'interruzione di Discord o un limite di frequenza durante la nuova verifica di un accesso con password non viene più trattato come una connessione Discord revocata.
- La griglia di caricamento del Market ora scorre all'interno dell'area di lavoro mobile invece di allargare l'intera pagina oltre lo schermo.
- Gli aggiornamenti di consegna della chat non tentano più di accodare un ID Redis Stream esistente. Record di stato consegna separati e con scadenza vengono sovrapposti alla cronologia, così un cambio di stato non può collidere con un messaggio salvato né lasciarlo in sospeso per sempre.
- Gli errori di rete del browser e le conferme di pubblicazione perse ora restano `Unconfirmed`, invece di essere segnalati come fallimento certo. Gli invii incerti non vengono mai ritentati automaticamente; un controllo di stato volontario riutilizza la chiave di idempotenza originale.
- Le richieste ritentate o concorrenti per lo stesso messaggio in chat non avviano più un'altra sequenza di pubblicazione. Gli eventi in arrivo riconsegnati vengono deduplicati atomicamente prima della notifica in tempo reale.
- La riconciliazione SSE aggiorna gli stati di consegna non risolti, protegge dagli eventi superati che sovrascrivono stati più recenti, si iscrive prima di caricare la cronologia e rimuove i listener quando i client se ne vanno. Gli stream restano la fonte di ripristino persistente quando le notifiche Pub/Sub vengono perse.
- I record Stream non validi, scaduti o di altra destinazione vengono rifiutati nelle letture di cronologia e riconciliazione, mentre i cursori di paginazione avanzano comunque oltre. Gli eventi tardivi di una destinazione precedente non possono finire nella conversazione appena selezionata.
- Il worker di ricezione non fallisce più tentando di dichiarare un exchange dead-letter personalizzato che il broker di gioco esistente non consente. Envelope in uscita, routing key esatte con distinzione tra maiuscole e minuscole e proprietà AMQP restano compatibili con il bot di riferimento.
- Le immagini del profilo autenticate ora usano un ripiego coerente sulle iniziali se l'archiviazione Redis o il caricamento dell'immagine non sono disponibili, invece di lasciare un'immagine rotta in navigazione, profili o chat.

### Security

- Solo la pagina dell'Attività poker può essere inserita in un frame, e solo da Discord; ogni altra pagina resta non inseribile. L'accesso dell'Attività verifica con Discord il ruolo del membro e l'istanza dell'Attività.
- Avanzamento, riscossioni e consegne stagionali sono legati agli ID canonici di pawn e controller, usano record CAS atomici e non accettano mai prove, importi o destinatari forniti dal client.
- Il token dell'adapter Discord è separato dalla chiave API della Console, e il trasporto privilegiato verso la Console richiede HTTPS o loopback.
- I ruoli di moderatore, revisore eventi e visualizzatore backup sono verificati in modo indipendente rispetto all'attuale appartenenza al server Discord e negano in caso di errore. Le prove dei casi, il giudizio degli eventi e le prove dei backup non ereditano mai i permessi di capo gilda, amministratore o gli uni degli altri.

- I membri che lasciano il server Discord o perdono il ruolo richiesto vengono ora disconnessi entro 30 minuti. Se Discord non è raggiungibile, una sessione resta valida fino a 6 ore dopo l'ultima verifica riuscita.
- L'accesso con password verifica ogni volta il server Discord e il ruolo. Le password sono sottoposte a hash con scrypt, i refresh token di Discord vengono cifrati prima di essere salvati e solo un'email verificata da Discord può essere collegata a un account.
- L'accesso con password è limitato per email, per connessione e per coppia email-connessione.
- I limiti di frequenza ora considerano attendibile solo l'indirizzo che il tuo reverse proxy ha aggiunto a `X-Forwarded-For`, così un'intestazione falsificata non può più scegliere un altro contenitore di limiti. Imposta `TRUSTED_PROXY_COUNT` sul numero di proxy davanti alla dashboard (predefinito 1, usa 0 se è esposta direttamente).
- I caricamenti vengono conteggiati mentre arrivano in streaming, le immagini sono identificate dal contenuto invece che dal nome file e ogni richiesta di modifica verifica di provenire dalla dashboard stessa.
- Le richieste di annunci Discord disabilitano le menzioni automatiche, usano un'origine fissa HTTPS dell'API di Discord, rifiutano i redirect e verificano che i canali configurati appartengano al server Discord della dashboard. I token del bot e gli errori grezzi del provider non arrivano mai al browser né alle anteprime degli annunci.
- Impostazioni di gilda, modifiche al roster e decisioni sulle candidature richiedono la leadership di un personaggio collegato appena verificata. Lease di revisione, controlli di generazione e idempotenza proteggono decisioni concorrenti e nuove candidature; le conversazioni private restano riservate ai partecipanti previsti.
- Gli endpoint di cronologia, invio e SSE della chat richiedono ciascuno una sessione e una destinazione configurata. Gli invii applicano controlli same-origin, testo limitato e limiti di frequenza per membro e per destinazione; il contenuto della chat viene mostrato come testo.
- La verifica della catena di certificati e del nome host di RabbitMQ resta attiva. Il PEM in linea ha la precedenza sui percorsi dei file; certificati malformati, identità client incomplete e chiavi incompatibili falliscono in modo sicuro senza registrare contenuti dei certificati, chiavi private, password o URL di connessione con credenziali.
- I download degli avatar usano un endpoint HTTPS fisso di Discord senza redirect, senza inoltro di credenziali di sessione, con timeout di cinque secondi, rigorosi controlli PNG e dimensioni delle immagini limitate. I cache miss autenticati hanno limiti per membro e per l'intera distribuzione, e i download simultanei sono limitati.
- La Content Security Policy del browser non consente più la CDN di Discord come origine delle immagini. Le risposte delle immagini del profilo sono private, no-store, protette da `nosniff` e limitate all'uso same-origin.
- Gli eventi di audit di sicurezza sono oscurati e limitati, e gli indici delle sessioni consentono la revoca senza esporre i token di sessione grezzi. Permessi dei workflow, versioni fissate delle azioni e controlli sulla fonte delle release limitano l'automazione privilegiata a percorsi di release attendibili.
- Le rotte del casinò derivano la proprietà del portafoglio dalla sessione e tengono sul server lo stato di gioco non rivelato. Le rettifiche di valuta incerte non vengono mai ripetute automaticamente, e i trasferimenti incerti vengono messi in quarantena.
- All'avvio viene segnalato quando `DUNE_API_URL` usa HTTP semplice su un host pubblico, perché la chiave API della Console viaggerebbe non cifrata. L'accesso all'Attività poker è limitato per Attività oltre che per indirizzo, così i giocatori dietro il proxy di Discord non condividono un unico piccolo budget. L'audit di lancio del 2026-11-26 è in `docs/security/audit-2026-11-26.md`.

### Privacy

- La proprietà nel marketplace usa una chiave opaca dell'autore invece di esporre l'ID account come chiave del proprietario dell'annuncio.
- Il tuo indirizzo email resta sul server e non viene mai inviato al browser.
- Il caricamento di un'immagine del profilo non collega più direttamente il browser del membro alla CDN di Discord. Il server della dashboard scarica una volta l'immagine mancante per la sua cache e serve le richieste successive da Redis finché resta conservata.
- I contenuti di chat della dashboard in sospeso, falliti e incerti sono esclusi dalla cronologia condivisa e da SSE. I fallimenti definitivi restano locali alla conversazione aperta del mittente; chiudere un avviso non invia richieste di eliminazione o nuovo tentativo. Restano record interni limitati per idempotenza e riconciliazione.
- Log operativi, controlli di salute e metriche della chat omettono il testo dei messaggi e le credenziali del broker. Le chiavi private TLS in linea non vengono mai scritte in file di certificati temporanei.
- Le bozze degli eventi della community sono escluse dalle pagine dei membri e dalle API di lettura. Il token del bot Discord resta lato server.

### Removed

- La dashboard non pubblica più i changelog in Discord; il bot Arrakis Control è l'unico pubblicatore del changelog e legge `/api/v2/changelog`. `CHANGELOG_CHANNEL_ID` e `CHANGELOG_AUTO_ANNOUNCE` sono stati rimossi. Gli annunci degli eventi della community sono invariati.
- La pagina della mappa Overland, la voce di navigazione e l'immagine: la Console non riporta né punti di interesse né una posizione in tempo reale per essa.
- L'area di lavoro dell'amministratore, le API di amministrazione, la configurazione associata e le interfacce di riconciliazione manuale. Worker lato server con ambito limitato gestiscono il ripristino e mettono in quarantena gli esiti incerti.
- La guida di progetto specifica per strumento e la sua convalida; le istruzioni condivise per gli agenti di programmazione stanno in `AGENTS.md`.
- Il menu di navigazione More, le cartelle di regole per singolo strumento degli agenti (Cursor, Windsurf, Cline, Roo, Continue, Codex, Copilot), i file di accompagnamento per Codex, Kimi e Gemini e le variabili ritirate `CONSOLE_*`, `ADMIN_CONSOLE_API_KEY` e `ADAPTER_TOKEN`.

- I file di build Docker, Compose e ignore nella radice, gli script di entrypoint del container e l'immagine applicativa personalizzata. Le release usano il runtime Node.js standard di Pterodactyl, e la chat facoltativa parte tramite il launcher Node.js esistente senza richiedere un ulteriore gestore di processi.
- La seconda riga di navigazione che stava sotto la barra superiore.
- I temi stagionali del calendario e il widget di annunci Announcify.
- Il modulo delle schede di anteprima dei link Discord, sostituito dai metadati standard della pagina.
- Il portale a pagina singola con il selettore `?view=`, sostituito da pagine separate con indirizzi propri.
- I nomi tecnici del broker e le routing key sono stati rimossi dalla presentazione della chat pubblica, e gli invii falliti non restano più come voci della conversazione condivisa né offrono un reinvio automatico.
- La consegna del changelog via webhook e la relativa impostazione URL sono state sostituite dal token condiviso del bot Discord e dagli ID canale configurati. I post esistenti di proprietà del webhook non vengono presi in carico né modificati dal bot.
- I crediti demo del casinò e i flussi di ricarica sono stati rimossi; l'Exchange usa Solaris reali e il suo esplicito interruttore di abilitazione lato server.

### Upgrade Notes

- Imposta `MODERATOR_DISCORD_ROLE_IDS` solo per l'area di lavoro dei casi di moderazione e, separatamente, `EVENT_REVIEWER_DISCORD_ROLE_IDS` per la revisione e il giudizio degli invii agli eventi. Ciascuno richiede la verifica dell'attuale ruolo nel server Discord e non concede altri privilegi.
- Imposta `BACKUP_VIEWER_DISCORD_ROLE_IDS` sui ruoli Discord separati autorizzati a vedere lo stato dei backup, e concedi alla chiave della Console lo scope `backups:read`. Il bot Discord configurato deve poter leggere i membri del server.
- Imposta `AUTH_SECRET` su almeno 32 caratteri casuali. È obbligatorio in produzione.
- Nel portale sviluppatori di Discord, cambia l'URI di reindirizzamento OAuth2 in `<APP_URL>/api/auth/callback/discord`.
- Con la dashboard ferma, esegui `npm run redis:rekey` per una prova a vuoto e `npm run redis:rekey -- --apply` per rinominare le chiavi Redis esistenti, poi avvia la versione 2. Sposta i dati in un cluster solo dopo.
- Dopo l'aggiornamento a tutti viene chiesto di accedere di nuovo una volta.
- Per abilitare gli annunci Discord, imposta le variabili solo server `DISCORD_BOT_TOKEN`, `CHANGELOG_CHANNEL_ID` e `COMMUNITY_EVENTS_CHANNEL_ID`. Si può riutilizzare il bot principale esistente; non serve un altro processo bot né una sessione Gateway. Rimuovi l'impostazione obsoleta `CHANGELOG_WEBHOOK_URL`. Facoltativamente imposta `CHANGELOG_AUTO_ANNOUNCE=true`; la sua prima esecuzione registra la release corrente come baseline invece di ripubblicare quelle vecchie.
- Concedi al bot Visualizza canale, Invia messaggi e Leggi la cronologia dei messaggi nei canali testuali o di annunci configurati. Entrambi i canali devono appartenere a `DISCORD_GUILD_ID`; un `APP_URL` HTTPS pubblico fornisce i link degli annunci. Tieni il token fuori da Git e dai log e inseriscilo tramite l'impostazione segreta nascosta quando usi l'egg Pterodactyl.
- Ogni release stabile ora allega un egg Pterodactyl già pronto (`egg-arrakis-control-dashboard.json`) alla sua GitHub Release. L'egg scarica la release più recente e la costruisce in `/home/container`; l'host fornisce `SERVER_PORT`.
- Usa Node.js 22 o più recente. Compila con `npm run build` e avvia con `npm start`; `npm run dev` mantiene il launcher di sviluppo. Docker non è richiesto.
- Mantieni `OWNER_KEY_SECRET` stabile e separato dalle altre credenziali prima di conservare gli annunci pubblicati nel marketplace. Controlla `npm run marketplace:rekey` e la guida alla migrazione prima di cambiare le chiavi proprietario esistenti; le chiavi legacy restano accettate finché non vengono migrate.
- Per abilitare la Live Chat, configura `CHAT_ENABLED=true`, `RABBITMQ_URL`, `CHAT_BRIDGE_FUNCOM_ID` e `CHAT_SERVERS` con chiavi di mappa esatte, con distinzione tra maiuscole e minuscole. Il launcher avvia automaticamente il worker; `npm run chat:bridge` è un comando diagnostico autonomo e non deve essere eseguito accanto al worker supervisionato.
- L'account del broker chat richiede l'exchange `chat.map` esistente e i permessi per le code `amq.gen-*` generate dal broker, i binding e le pubblicazioni. `CHAT_BRIDGE_QUEUE` è mantenuto solo per compatibilità e viene ignorato; non serve creare risorse dead-letter con nome per la dashboard.
- Per il TLS di RabbitMQ, usa `amqps://` con `RABBITMQ_TLS_CA` in linea, facoltativamente la coppia `RABBITMQ_TLS_CERT` e `RABBITMQ_TLS_KEY`, o le loro alternative `_PATH`. `RABBITMQ_CA_FILE` resta un ripiego legacy per il file CA. Considera attendibile la CA emittente, o un certificato server autofirmato esplicitamente attendibile; un certificato server non è un'identità client. Usa un nome host corrispondente al certificato e mantieni attiva la verifica.
- Imposta `CHAT_DISCORD_BOT_FUNCOM_ID` solo sull'esatto Funcom ID del bot di inoltro attendibile per abilitare l'attribuzione Discord. Metti tra virgolette i valori d'ambiente che contengono `#`. Redis fornisce automaticamente la cache avatar esistente; non servono cartelle di immagini né nuove impostazioni d'ambiente per gli avatar.
- La cronologia chat di Redis esistente sopravvive ai riavvii della dashboard finché viene conservata, ma la coda di ricezione esclusiva di RabbitMQ non accumula un arretrato offline. I messaggi inviati mentre nessun consumer della dashboard è connesso non possono essere recuperati da Redis se non erano già stati salvati. La conferma del publisher non prova la consegna in gioco.
- Gli eventi della community inizializzano la prima competizione una volta per archivio Redis e conservano le modifiche tra i riavvii. Gli eventi pubblicati vengono considerati per gli annunci Discord automatici all'avvio e dopo i salvataggi; configura il bot e il canale prima di abilitare questo comportamento in produzione.
- Mantieni `CASINO_SOLARIS_ENABLED=false` finché il flusso di trasferimento e riconciliazione non è stato verificato in modo indipendente per la tua distribuzione. Controlla `CASINO_MAX_WAGER` e `CASINO_MAX_PAYOUT` prima di abilitare scommesse reali; non esiste un ripiego con denaro demo.
- Queste note descrivono il codice implementato, non affermano che ogni integrazione sia verificata in produzione. La consegna in gioco dal vivo, gli script Redis standalone/Cluster usa e getta, i permessi dei canali Discord e i trasferimenti reali di Solaris richiedono le rispettive verifiche sull'infrastruttura. Vedi le guide su funzionalità e avanzamento in `docs/` per le limitazioni residue.
