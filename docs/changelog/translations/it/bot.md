# Arrakis Control Bot – Note di rilascio (italiano)

<!-- Traduzione di docs/changelog/bot.md. Stesse sezioni e stesso numero di punti dell'originale, altrimenti la traduzione non viene usata. -->

## [2.0.18] - 2026-12-05

### Novità

- Una classifica PvP. `/leaderboard pvp` ordina i giocatori per uccisioni PvP, con le loro morti e il loro rapporto K/D, dalla cronologia dei combattimenti registrata dalla console di gioco (gli stessi numeri mostrati da `/profile`). Contano solo gli scontri tra giocatori: le morti per tempeste, vermi delle sabbie o errori propri no, e i giocatori che non hanno mai combattuto in PvP non sono elencati. Imposta `LEADERBOARD_PVP_CHANNEL_ID` e il bot tiene anche un post PvP dal vivo in quel canale, modificato sul posto ogni volta che la classifica cambia, come le altre classifiche dal vivo. Tradotto come il resto del bot.
- Il bot conosce Dune: Awakening fin da subito. Le risposte integrate coprono i veicoli (Sandbike, Treadwheel, Buggy, Sandcrawler e gli ornitotteri Scout, Assault e Carrier), le regioni (Hagga Basin, Deserto Profondo, Polar Sink, Arrakeen, Harko Village), la tempesta Coriolis, i vermi delle sabbie, la spezia, l'acqua e le tute distillanti, il calore, gli scudi, i Solari, le fazioni, il Landsraad e le cinque discipline, su Discord e nella chat di gioco.
- Le ricerche web consultano per prima la wiki di Dune: Awakening (awakening.wiki), prima della wiki sul mondo di Dune e di Wikipedia, così le domande sul gioco ottengono la risposta del gioco. `CHATBOT_GAME_WIKI_URL` la cambia, oppure `none` la disattiva.
- `/dune` è una guida rapida a Dune: Awakening. Inizia a scrivere un argomento (veicoli, regioni, la tempesta di Coriolis, vermi delle sabbie, spezia, acqua, scudi, fazioni, classi e altro) e il bot risponde con le stesse informazioni integrate che usa la sua IA. Aggiungi `private` per vedere la risposta solo tu.
- Giveaway. Lo staff ne avvia uno con `/giveaway start`, indicando il premio, la durata (fino a 60 giorni) e quanti vincitori. I membri premono **Partecipa** per entrare, o di nuovo per uscire. Allo scadere, il bot estrae i vincitori a caso, segna il post come terminato e li menziona. `/giveaway end` ne termina uno prima, `/giveaway reroll` estrae un altro vincitore e `/giveaway list` mostra quelli in corso.
- Un conto alla rovescia della tempesta nell'elenco dei canali. Imposta `STORM_COUNTDOWN_CHANNEL_ID` e il bot rinomina quel canale ogni 10 minuti con il tempo che manca alla prossima tempesta di Coriolis, come «🌪️ Tempesta tra 2d 4h», nella lingua del server. Al bot serve Gestire i canali lì.
- Risultati delle gare settimanali. Imposta `WEEKLY_RECAP_CHANNEL_ID` e, quando si chiude una settimana della gara di Solaris o della gara dei dungeon, il bot pubblica lì una volta i vincitori e i premi della settimana. `WEEKLY_RECAP_ROLE_ID` può menzionare un ruolo a ogni post.
- Trovati in classifica. `/leaderboard solaris`, `playtime` e `pvp` accettano un nome in `player` e si aprono sulla pagina di quel personaggio, con una riga che indica la sua posizione. Basta parte del nome.
- `/leaderboard halloffame` mostra i personaggi con più vittorie settimanali e i vincitori delle ultime quattro settimane, dal nuovo Albo d'oro della dashboard.

### Correzioni

- L'IA non inventa più risposte prese da altri giochi e film. Alla domanda «cos'è un ornitottero Scout?» nella chat di gioco, l'aveva descritto come una speeder bike di Star Wars. Il chatbot, l'IA **Arrakis** nel gioco e l'assistente dei ticket ora trattano ogni domanda come riferita a Dune: Awakening, a meno che non riguardi chiaramente altro, e quando non hanno nulla su cui basarsi dicono di non saperlo invece di tirare a indovinare.
- I comandi slash non si aggiornavano più nella 2.0.17: Discord rifiutava l'intero elenco dei comandi con «Command exceeds maximum size (8000)» perché `/player`, con le sue descrizioni tradotte, aveva superato il limite di 8.000 caratteri per comando di Discord. Alcune delle sue descrizioni di opzioni ripetute sono ora più brevi («Dune player ID.», «Confirm this action.», «Console confirmation phrase.»), il che lo riporta sotto il limite, e un test ora controlla la dimensione di ogni comando in ogni lingua, così non può più succedere.

## [2.0.17] - 2026-12-04

### Novità

- Classifiche dal vivo su Discord, ognuna nel proprio canale. Imposta `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID` e `LEADERBOARD_PLAYTIME_CHANNEL_ID` e il bot pubblica ogni classifica nel suo canale e la tiene aggiornata modificando lo stesso post, così i membri vedono chi è in testa senza usare un comando. Il post dei Solari mostra la gara di questa settimana (premi e vincitori della settimana scorsa) e la top 10 di sempre con la suddivisione tra banca, addosso e deposito delle basi; il post dei dungeon mostra la gara settimanale delle incursioni e le incursioni più veloci; il post del tempo di gioco mostra i dieci personaggi che hanno giocato di più. Il bot controlla ogni 2 minuti (`LEADERBOARD_REFRESH_MINUTES`, da 1 a 60) e modifica un post solo quando la classifica è cambiata. Una classifica senza canale è disattivata. I post hanno il pulsante Translate, e un post eliminato ritorna al controllo successivo.
- `/leaderboard playtime` ordina ogni personaggio per tempo di gioco totale, dieci per pagina, tradotto come il resto del bot.

### Modifiche

- Le risposte dell'IA non mostrano più le fonti. Il chatbot, l'IA **Arrakis** nel gioco e l'assistente dei ticket cercano ancora online per risposte aggiornate, ma le risposte non finiscono più con una riga «Fonti» o «Fonte» né con link ai siti da cui provengono. Anche le risposte su meteo, dizionario, Steam e valute tolgono la riga della fonte, e le risposte che il bot ha imparato dalla chat non rimandano più al messaggio originale. I titoli delle notizie rimandano ancora ai loro articoli.
- Le risposte dell'IA nel gioco non mettono più una **@** davanti al nome del giocatore, perché la chat di gioco non può menzionare nessuno. Una risposta ora è «[Arrakis AI] NomeGiocatore …», nel gioco e nel canale ponte Discord della mappa.

### Correzioni

- Il collegamento del tuo personaggio non si blocca più quando il bot non riesce a raggiungere il gioco. **Collega**, **Verifica** e **Scollega** ora rispondono con un breve messaggio che dice che il servizio di collegamento del server di gioco non è disponibile al momento, invece dell'errore generico «Interazione non riuscita», che il token dell'adattatore sia sbagliato, l'adattatore sia spento o il server non sia raggiungibile. `ADAPTER_TOKEN` viene anche ripulito prima dell'invio (vengono rimossi spazi, virgolette di troppo e un prefisso `Bearer ` incollato), e all'avvio il bot controlla il token una volta e registra un avviso chiaro che nomina `DUNE_DISCORD_ADAPTER_TOKEN` se la Console lo rifiuta. I nuovi messaggi sono tradotti come il resto del bot.

## [2.0.16] - 2026-12-04

### Novità

- `/profile` mostra di più del tuo personaggio. Una nuova sezione **Combattimento e attività** elenca le tue uccisioni PvP, le tue morti PvP e il tuo rapporto K/D dalla cronologia dei combattimenti registrata dalla Console, le tue incursioni nei dungeon e il tuo tempo di gioco totale. **Valuta** aggiunge il Ghiaccio lavorato che porti con te (aggiornamento 1.6.0 del gioco), e **Parametri vitali** aggiunge lo sfinimento da calore con un'etichetta **Colpo di sole** e, quando il gioco li salverà, la barra del freddo e lo stadio di congelamento. Le nuove righe sono tradotte come il resto del bot.
- La gara settimanale dei Solaris in `/leaderboard solaris` ora dice che contano tutti i Solaris in banca, quelli addosso e quelli conservati nelle basi, e che i giocatori in gioco vengono controllati ogni 30 secondi. La dashboard ora rilegge ogni 30 secondi chiunque sia online, così la classifica settimanale tiene il passo con quello che i giocatori guadagnano tra un aggiornamento completo e l'altro.

### Correzioni

- Il supervisore degli aggiornamenti non riempie più la console di «Up to date» ogni pochi minuti. Dice «Up to date» una volta all'avvio del bot e di nuovo solo quando cambia la versione; i controlli che non trovano nulla di nuovo restano silenziosi. Aggiornamenti trovati, installazioni e controlli falliti vengono ancora registrati come prima.

## [2.0.15] - 2026-12-04

### Novità

- Chiedi all'IA direttamente dal gioco. Inizia un messaggio nella chat della mappa con **Arrakis** e una domanda, come "Arrakis quando arriva la prossima tempesta?", e il chatbot del bot risponde poco dopo nella stessa chat della mappa, contrassegnato **[Arrakis AI]** e rivolto a te. Sa tutto ciò che sa il chatbot di Discord: le FAQ, le risposte insegnate dallo staff e apprese, l'elenco dei comandi, le tempeste, lo stato del server, la classifica Solari, le ricerche web e, quando `CHATBOT_AI` è attivo, il modello di IA del bot. Domanda e risposta compaiono anche nel canale ponte Discord della mappa. Funziona sulle mappe in `CHAT_BRIDGE_ROUTES` ed è attivo quando lo sono il ponte della chat e il chatbot; imposta `GAME_CHAT_AI=off` per fermarlo. Ogni giocatore può chiedere una volta ogni 15 secondi (`GAME_CHAT_AI_COOLDOWN_SECONDS`) e ogni mappa riceve al massimo 6 risposte al minuto (`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG` e `GAME_CHAT_AI_MAX_LENGTH` (400 caratteri) cambiano la parola, l'etichetta e la lunghezza della risposta. Con `GAME_CHAT_AI_GUILD_CHAT=on` risponde anche nella chat di gilda (chat di gilda e di gruppo sono la stessa nel gioco), solo nella chat di quella gilda, e non pubblica mai la chat di gilda su Discord; richiede scrittura su `chat.guild.*` e lettura su `chat.intercept`. Non risponde mai nella chat di prossimità né nei sussurri.
- Un pulsante **Translate · Übersetzen · Traduire** su ogni post del changelog. I post dei rilasci nel forum del changelog, ogni parte delle loro note e `/changelog` hanno ora il pulsante, che ti mostra una copia privata dell'intero rilascio nella tua lingua di Discord. Le note vengono dalle note di rilascio tradotte della dashboard; un rilascio non ancora tradotto dalla dashboard viene tradotto dal modello di IA del bot quando `CHATBOT_AI` è attivo (la prima pressione su un rilascio può richiedere qualche minuto sulla CPU, le successive sono immediate), altrimenti appare in inglese con una riga che lo dice. I post dei rilasci esistenti ricevono il pulsante al prossimo avvio del bot, modificandoli sul posto, quindi nulla viene ripubblicato.
- Il README del bot ora rimanda al nostro Discord della community, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU).

### Correzioni

- Il pulsante **Traduci** dei post automatici ora chiude la sua copia privata con una nota nella tua lingua. Prima, i membri in spagnolo, giapponese e nelle altre lingue nuove vedevano quella nota in francese.

## [2.0.14] - 2026-12-03

### Novità

- `/advent` mostra in Discord il calendario dell'Avvento della dashboard: la casella di oggi e il suo regalo gratuito nel gioco, quando si apre la prossima (ogni giorno a mezzanotte, ora della costa orientale USA, dal 1° al 25 dicembre), i regali delle caselle precedenti ancora aperte e un pulsante per riscattarli sulla dashboard. I regali arrivano nel gioco uno o due minuti dopo la disconnessione. Richiede `DASHBOARD_URL`, come `/roadmap`.
- Il bot parla 10 lingue in più. Oltre a inglese, tedesco e francese, ora risponde in cinese (semplificato e tradizionale), italiano, giapponese, coreano, polacco, portoghese (Brasile), russo, spagnolo (Spagna e America Latina) e turco. Altre lingue di Discord arriveranno nelle prossime versioni. Ogni membro riceve risposte ai comandi, pulsanti, menu, moduli e suggerimenti di completamento nella lingua impostata in Discord, e le descrizioni dei comandi slash appaiono in quella lingua nel selettore dei comandi di Discord. Anche il pulsante **Traduci** dei post automatici funziona in tutte. I membri la cui lingua di Discord non è nell'elenco ricevono la lingua del server, poi l'inglese. `BOT_TRANSLATIONS=false` mantiene ancora ogni risposta in inglese.
- Aggiornamenti automatici più rapidi. Il supervisore degli aggiornamenti ora controlla GitHub ogni 2 minuti (`AUTO_UPDATE_INTERVAL_MINUTES`, che sostituisce `AUTO_UPDATE_INTERVAL_HOURS`; la vecchia impostazione funziona finché la nuova non è impostata). Senza `AUTO_UPDATE_GITHUB_TOKEN` controlla al massimo ogni 5 minuti, perché GitHub consente solo 60 richieste anonime all'ora per server; con un token una risposta invariata non costa nulla. Quando si raggiunge il limite di GitHub, attende l'orario di reset di GitHub invece di richiedere. Il segnale di rilascio della dashboard viene letto ogni 10 secondi invece di 30.
- Il bot può ricevere da solo il webhook dei rilasci di GitHub. Assegna al server del bot una seconda porta nel pannello, imposta `AUTO_UPDATE_WEBHOOK_PORT` e `UPDATE_WEBHOOK_SECRET` e punta lì il webhook dei rilasci del repository del bot: il bot si aggiorna pochi secondi dopo un rilascio, senza passare dalla dashboard. Solo le consegne firmate di rilasci del repository del bot avviano un controllo, e il rilascio viene comunque verificato come sempre.
- Supporto del pannello Pterodactyl per gli aggiornamenti. Con `PTERODACTYL_URL` e una chiave API applicazione (`PTERODACTYL_APPLICATION_KEY`, Servers in lettura e scrittura), il supervisore allinea il comando di avvio e l'immagine Docker del server all'egg di ogni rilascio che installa, lasciando ogni impostazione com'è. Con una chiave API client (`PTERODACTYL_CLIENT_KEY`) riavvia anche il server una volta perché la modifica abbia effetto. Le variabili aggiunte da un egg più recente vengono indicate nella console, perché Pterodactyl non può modificare gli egg tramite la sua API. Il bot non vede mai queste chiavi.

### Correzioni

- Il modulo di valutazione dei ticket accetta "sì" e "no" nella lingua del membro ("Ja", "Nein", "Oui", "Sí", "はい" e così via). Prima accettava solo le parole inglesi, e un "Nein" tedesco non entrava nel campo.

### Aggiornamento

- Importa il nuovo egg del bot per i controlli ogni 2 minuti (sostituisce `AUTO_UPDATE_INTERVAL_HOURS` con `AUTO_UPDATE_INTERVAL_MINUTES`) e imposta `AUTO_UPDATE_GITHUB_TOKEN`. Il nuovo supervisore parte al riavvio successivo a questo aggiornamento.

## [2.0.13] - 2026-12-02

### Novità

- Il bot parla tedesco e francese. Risponde a ogni membro nella lingua impostata in Discord: risposte ai comandi, pulsanti, menu, moduli e suggerimenti di completamento arrivano in inglese, tedesco o francese. I membri con un'altra lingua di Discord ricevono la lingua del server se è tedesco o francese, altrimenti l'inglese. Le descrizioni dei comandi slash appaiono in tedesco e francese anche nel selettore dei comandi di Discord, mentre i nomi dei comandi restano uguali per tutti. I post che il bot pubblica da solo restano in inglese (vedi il pulsante Traduci qui sotto), così come i post dei rilasci e le schede illustrate. Imposta `BOT_TRANSLATIONS=false` per mantenere ogni risposta in inglese.
- Un pulsante **Traduci** sui post automatici del bot. Pannelli (regole, FAQ, ruoli, ticket, musica, vocale e altro), allerte tempesta e messaggi di benvenuto hanno ora un pulsante **Translate · Übersetzen · Traduire** che ti mostra una copia privata del post nella tua lingua di Discord. I pannelli esistenti ricevono il pulsante al prossimo avvio del bot.
- `/leaderboard dungeons` e `/leaderboard solaris` mostrano in alto la gara di questa settimana: i tre personaggi con più run di dungeon (o più Solaris guadagnati) questa settimana, il premio per ogni posizione e i vincitori della settimana scorsa con i Solaris vinti e se sono stati pagati. Richiede `DASHBOARD_URL` e `DASHBOARD_API_TOKEN`, come i promemoria di Discord.
- Un **assistente ticket** con IA risponde per primo ai membri nei loro ticket di supporto. Legge il modulo del ticket e risponde subito usando le FAQ, le risposte insegnate dallo staff, l'elenco dei comandi e ricerche web, con il modello di IA del chatbot quando `CHATBOT_AI` è attivo. Ogni risposta ha un pulsante **Parla con lo staff** e un pulsante **Risolto, chiudi ticket**. Quando non può aiutare, quando il membro chiede una persona (in inglese, tedesco o francese), dopo la sua ultima risposta (`TICKET_ASSISTANT_MAX_REPLIES`, 4 di default) o appena lo staff risponde o prende in carico il ticket, passa il ticket allo staff: menziona una volta i ruoli dello staff, segna la scheda del ticket come **In attesa dello staff** e non risponde mai più in quel ticket, nemmeno dopo un riavvio. Le segnalazioni di giocatori vanno direttamente allo staff (`TICKET_ASSISTANT_SKIP_CATEGORIES`). Disattivato di default: imposta `TICKET_ASSISTANT=true`. Finché l'assistente è attivo, il chatbot non risponde più alle menzioni nei canali dei ticket.

### Modifiche

- `/leaderboard solaris` conta le monete Solaris custodite nelle basi possedute da un giocatore, mostrate come "nelle basi" accanto ai Solaris in banca e trasportati. Le basi in comproprietà contano solo per il proprietario, così nulla viene contato due volte.
