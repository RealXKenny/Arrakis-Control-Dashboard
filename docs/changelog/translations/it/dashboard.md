# Arrakis Control Dashboard – Note di rilascio (italiano)

<!-- Traduzione di docs/changelog/dashboard.md. Stesse sezioni e stesso numero di punti dell'originale, altrimenti la traduzione non viene usata. -->

## [2.0.15] - 2026-12-04

### Nuove funzionalità

- **Chat di gilda nella chat dal vivo**: i membri con un personaggio collegato hanno ora la chat della loro gilda nel selettore della chat dal vivo, chiamata **Chat di gilda · <nome della gilda>**. Vedi cosa dice la tua gilda nel gioco, con cronologia, ricerca e silenziamento come nella chat della mappa, e puoi rispondere: il tuo messaggio arriva a tutta la gilda nel gioco. Chat di gilda e di gruppo sono lo stesso canale nel gioco, quindi questo copre entrambe. Solo i membri di una gilda vedono la sua chat: la dashboard controlla il tuo personaggio nell'elenco della gilda sulla Console, ricontrolla ogni minuto finché la chat è aperta e non mostra nulla se non può controllare. Disattivato di default: imposta `CHAT_GUILD_ENABLED=true`. L'utente del broker ha bisogno di lettura su `chat.intercept` e scrittura su `chat.guild.*` (vedi la guida della chat dal vivo). Questo completa la voce #27 della roadmap.
- **Versione nell'intestazione**: il piccolo badge accanto al logo di Arrakis Control mostra ora la versione della dashboard in uso, come **v2.0.15**, invece del solo "V2", così vedi a colpo d'occhio se è arrivato un aggiornamento. Passaci sopra per leggere "Versione della dashboard" e il numero.
- **Note di rilascio tradotte per Discord**: l'API del changelog accetta `?lang=` (qualsiasi lingua della dashboard) e restituisce le note tradotte di ogni rilascio accanto a quelle inglesi, così il pulsante **Traduci** del bot sui post del changelog può mostrare ai membri le note nella loro lingua. Le traduzioni sono in `docs/changelog/translations/<language>/bot.md` e `dashboard.md`, nello stesso formato delle note inglesi. Una traduzione che non corrisponde più punto per punto alle note inglesi viene esclusa finché non è aggiornata, e senza `?lang=` l'API risponde esattamente come prima.
- **Unisciti al nostro Discord**: la pagina iniziale e la pagina di accesso ora rimandano al Discord della community, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU), e quando l'accesso ti respinge perché non sei ancora nel server, il messaggio rimanda direttamente all'invito. `DISCORD_INVITE_URL` cambia il link (un indirizzo `discord.gg` o `discord.com/invite`) e `off` lo nasconde.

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
