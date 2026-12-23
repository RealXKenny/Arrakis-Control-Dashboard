# Arrakis Control Dashboard – Sürüm notları (Türkçe)

<!-- docs/changelog/dashboard.md çevirisi. Orijinalle aynı bölümler ve aynı sayıda madde olmalı; yoksa çeviri kullanılmaz. -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **Kar**: kar taneleri artık altı kollu gerçek kar tanelerine benziyor.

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

### Yeni Özellikler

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
- **Discord’da banka geçmişi**: `/bank history` geçmiş yatırma ve çekme işlemlerini sayfa başına on tane listeler. Bot 3.0.1 gerekir.
- **Discord’da ödüllerin**: `/bounty mine` koyduğun ödülleri ve biten her birinin nasıl sonuçlandığını gösterir. Bot 3.0.1 gerekir.
- **Discord'da düellolar**: `/duel`, iki üye arasında oyuncu bankalarından eşit bahisle yazı tura veya zar atışı oynatır; kesinti yoktur. Bot 3.0.1, banka ve Solari oyunu gerekir.
- **Günlük pazar raporu**: bot günde bir kez pazardaki en büyük fiyat artış ve düşüşlerini paylaşabilir. Bot 3.0.1 gerekir.
- **Sitede daha fazla Noel**: köşede ışıklı çamlar, ara sıra Noel Baba’nın kızağı, kenar çubuğundaki adda bir bere ve Portalda geri sayım.

### Düzeltmeler

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **Çevrilmiş 3.0.0 notları doğru bot sürümünü belirtiyor**: hiç yayımlanmamış bir sürüm isteniyordu; artık bot 3.0.0 yazıyor.
- **Ödül alma, yanıt vermeyen oyun sunucusunu açıklar**: "Internal server error" yerine daha uzun bekler ve hiçbir şey gönderilmediğini söyler.
- **Doğru sezon sayfası**: alınan ödül sayısı alınabilecek olanlarla uyuşur, metin doğrudur, tarihler okunur ve geçmiş başlamamış sezonları göstermez.
- **Sıfırlamalar New York saatine göre**: günlük ve haftalık sınırlar, yarışlar, seriler ve son tarihler artık 00:00 UTC yerine New York saatiyle gece yarısı değişir.
- **Saatler kendi diliminde**: UTC gösteren sayfalar artık yerel saatini, sunucunun yazdığı yerlerde ise New York saatini kullanıyor.
- **“Projeyi destekle” düğmesi**: üst çubuktaki mor düğme Ko-fi sayfasını açar.

## [3.0.0] - 2026-12-21

### Yeni Özellikler

- **Discord’dan üyelere ödeme**: `/bank pay`, bankandaki Solaris’i isteğe bağlı bir notla bağlı başka bir üyeye gönderir; büyük ödemeler onay ister. Bot 3.0.0 gerekir.
- **Haritada Coriolis fırtınası**: fırtına oluşurken veya zirvedeyken Deep Desert canlı haritası aşamasını ve silinmeye kalan süreyi gösterir.
- **XP artışları ve seviye rolleri**: yöneticiler Discord botu sayfasında çift XP planlar ve seviye rollerini seçer. Bot 3.0.0 gerekir.

## [2.1.1] - 2026-12-16

### Yeni özellikler

- **Lonca izinleri ve banka kontrolleri**: lonca liderleri banka, projeler, alım ve etkinlik yönetimini Subaylara veya Üyelere devredebilir; günlük çekim limitleri belirleyip istisnaları başka bir yöneticinin onayına sunabilir ve ortak Solaris tasarruf hedefi oluşturabilir.
- **Canlı harita araçları**: çevrimiçi oyuncuları bulup takip edin, isterseniz konumunuzu loncayla paylaşın, haritayı klavyeyle yönetin, rota ve mesafe ölçün ve rota bağlantılarını paylaşın.
- **Canlı harita katmanları**: ekip adlandırılmış yerler ekleyebilir; kaynak ısı haritaları kaynakların görüldüğü yerleri gösterir, **Spice by sector** ise mevcut ve önceki sekiz wipe döngüsündeki alanları görüntüler.
- **Erişilebilirlik ve mobil gezinme**: yüksek kontrastlı tema, ekran okuyucu dostu sıralama, telefon sekme çubuğu ve 15 adımlı çevrilmiş ilk ziyaret turu paneli kullanmayı kolaylaştırır.
- **Casino kontrolleri ve topluluk ikramiyesi**: günlük bahis sınırları, gecikmeli limit artışları ve molalar oyunu yönetmeye yardımcı olur; isteğe bağlı haftalık ikramiyeye turların ayarlanabilir bir payı eklenir.
- **Gelişmiş topluluk etkinlikleri**: lonca operasyonları topluluk takviminde gösterilebilir ve üyeler Discord üzerinden yoklama yapabilir. Anketler, sonuç sayfaları, takvim bağlantıları ve haftalık/aylık yinelenen etkinlikler de desteklenir.
- **Banka, pazar ve ödül geçmişi**: kişisel ve lonca bankası hareketlerini CSV olarak indirin, 30 günlük fiyatları ve yedi günlük ortalamayı görün, üretim maliyetlerini karşılaştırın, sona eren ödülleri ve iadeleri inceleyin.
- **Güçlü hesap koruması**: yeni tarayıcıdan oturum açıldığında gelen kutusunda uyarı görünür. İki adımlı doğrulaması açık ekip üyeleri ek doğrulamada geçiş anahtarı kullanabilir.
- **Bildirim kontrolleri**: sessiz saatlerde acil olmayan cihaz bildirimleri ve isteğe bağlı Discord DM'leri yerel sessiz dönem bitene kadar bekler. iPhone anlık bildirim kurulumu için yönergeler ve uygulama simgeleri eklendi.
- **Daha görünür moderasyon**: üye geçmişinde Discord uyarıları ve kaldırılmaları yer alır; moderatörler rapor eğilimlerini, yöneticiler Health sayfasında gruplandırılmış CSP raporlarını inceleyebilir.
- **Discord'da daha fazla panel özelliği**: bot komutları panel destekli takasları, ödül ödemelerini, giriş serilerini, lonca özetlerini, pazar izlemeyi, kendi konumunu, hesap dilini ve sezon ilerlemesini kullanabilir. Kapanan destek kayıtlarının dökümleri panelden güvenli şekilde okunabilir.
- **Daha fazla dil ve katılım**: ekip sayfaları seçilen dili kullanır; üyeler yöneticilerin incelemesi için çeviri önerileri gönderebilir.
- **Banka eşyası müzayedeleri**: bir banka eşyasını süreli bir müzayedeye çıkarın, diğer üyelere karşı teklif verin; süre dolduğunda en yüksek teklif otomatik olarak tamamlanır.
- **Lonca sıralamaları**: loncalar artık üyelerinin toplam Solaris, oyun süresi, PvP öldürme sayısı ve zindan koşuları temel alınarak sıralanıyor; yeni lonca sıralama sekmesinde haftalık ve tüm zamanlar tabloları bulunuyor.
- **Kişisel takvim akışı**: herhangi bir takvim uygulamasından yalnızca kendi katıldığınız ve bekleyen etkinliklerinizin bulunduğu özel bir bağlantıya abone olun.
- **Hizmet durumu olayları**: ekip, etkin hizmet olaylarını yayınlayıp güncelleyebilir; bunlar çözülene kadar durum kartlarının üstünde gösterilir.
- **Kaydedilmiş canlı harita katman kümeleri**: harita katmanlarının bir kombinasyonunu bir ad altında kaydedin ve tek tıkla geri yükleyin.
- **Denetim günlüğü filtreleri ve CSV dışa aktarma**: yöneticiler denetim günlüğünü tarihe, kullanıcıya ve sonuca göre filtreleyebilir ve filtrelenmiş sonuçları CSV olarak indirebilir.
- **Zamanlanmış Discord duyuruları**: ekip, bot duyurusunu hemen göndermek yerine ileride otomatik olarak yayınlanacak şekilde zamanlayabilir.
- **Ekonomi özeti**: yöneticiler, 30 günlük eklenen, çıkarılan ve dolaşımdaki net Solaris'i kaynağa göre ayrıştırılmış şekilde görebilir.
- **Geri alınabilir bot ayarları geçmişi**: bot modülü duraklatmaları ile kanal/rol ayarlarındaki değişiklikler artık eski değerleriyle kaydediliyor ve Ayarlar sekmesinden geri alınabiliyor.

### İyileştirmeler

- **Daha hızlı ilk açılış**: Portal hemen gerekmeyen kodu erteler ve başlangıç JavaScript miktarını yaklaşık %44 azaltır.
- **Daha hafif haritalar ve dengeli okumalar**: desteklenen tarayıcılara daha küçük AVIF/WebP haritaları gönderilir, liderlik tablosu Console istekleri zamana yayılır.
- **Discord bot ölçümleri**: yöneticiler son 30 günlük komut kullanımını ve son saatin yanıt sürelerini inceleyebilir.
- **Daha fazla tarayıcı testi**: ana Playwright paketi Chromium, Firefox ve WebKit'te çalışır; kurulum zaman aşımı CI parçalarının takılmasını önler.
- **Daha güvenilir Console ve bot API testleri**: her Console rotası için örnek yanıt ve kapsam denetimi vardır; bot API sözleşme testleri kodu indirmeden eşleşen bot PR'ını doğrular.
- **Canlı sohbet, Discord mesajlarının neden eksik olduğunu açıklıyor**: Discord botu ve panel aynı sohbet kişisini paylaşıyorsa ve `CHAT_DISCORD_BOT_FUNCOM_ID` ayarlanmamışsa veya başka bir ID gösteriyorsa, Discord mesajları oyuna ulaşıyordu ama Canlı Sohbet'te hiç görünmüyordu. Chat Bridge günlüğü bunları panelin kendi mesajları gibi “yankılar” olarak sayıyordu. Artık bunlar **doğrulanmamış Discord aktarımları** olarak sayılıyor ve Chat Bridge bunları gösteren ayarla birlikte bir kez uyarıyor. Önceki gibi yalnızca yapılandırılmış bot kimliğinin aktarımları gösteriliyor.
- **Canlı sohbet sorun giderme**: Canlı Sohbet kılavuzu artık **Sent** durumunun, hiçbir oyuncu mesajı almamış olsa bile RabbitMQ'nun mesajı kabul ettiği anlamına geldiğini açıklıyor ve oyun sunucusu silinmesinden sonra sohbet kişisini geri yüklemek için bot kılavuzundaki adımlara yönlendiriyor.
- **Redis bellek uyarıları**: hizmet durumu sayfası artık herhangi bir Redis düğümü bellek sınırının %80'ini aştığında uyarı veriyor ve veritabanı görüntüleyicisi hangi anahtar gruplarının en hızlı büyüdüğünü gösteriyor.

### Düzeltmeler

- **Console depolama örnekleri**: kaydedilmiş Console yanıtları yanlışlıkla 0/0 gösteren depolama göstergesini ortaya çıkardı ve düzeltilmesine yardımcı oldu.
- **Discord takvim bağlantıları düğme sınırında kalıyor**: uzun etkinlik açıklamaları artık takvim URL'sinin Discord düğmelerindeki 512 karakter sınırını aşarak gönderiyi engellemesine yol açmıyor.

### Yükseltme notları

- Panel artık Pterodactyl egg'i ve CI ile uyumlu olarak `package.json` içinde Node.js 22 veya üzerini şart koşuyor. Otomatik güncelleyici eski bir Node.js sürümüne bu sürümü yüklemeyecektir; egg'in standart Node.js 22 imajı etkilenmez.
- Bazı Discord özellikleri Arrakis Control Bot 2.1.1 veya üzerini gerektirir. Eski botlar çalışmaya devam eder, ancak bu komutları ve raporları sunmaz.
- Haftalık casino ikramiyesi varsayılan olarak kapalıdır. Casino, banka, ödül ve poker anahtarlarını yöneticiler kontrol eder; kapatmak devam eden ödemelerin sonuçlanmasını durdurmaz.

## [2.1.0] - 2026-12-15

### İyileştirmeler

- **Canlı sohbet, Discord mesajlarının neden eksik olduğunu söylüyor**: Discord botu ve panel tek bir sohbet personasını paylaştığında ve `CHAT_DISCORD_BOT_FUNCOM_ID` ayarlanmadığında (ya da başka bir kimliği gösterdiğinde), Discord'dan gelen mesajlar oyuna ulaşıyor ama Canlı Sohbet'te hiç görünmüyordu ve Chat Bridge günlüğü bunları panelin kendi mesajları gibi "yankı" olarak sayıyordu. Artık **unverified Discord relays** olarak sayılıyorlar ve Chat Bridge, bunları gösteren ayarla birlikte bir kez uyarıyor. Eskisi gibi yalnızca yapılandırılmış bot kimliğinden gelen aktarımlar gösteriliyor.
- **Canlı sohbet sorun giderme**: Canlı Sohbet kılavuzu artık **Sent** ifadesinin, hiçbir oyuncu almamış olsa bile RabbitMQ'nun mesajı kabul ettiği anlamına geldiğini açıklıyor ve oyun sunucusu sıfırlandıktan sonra sohbet personasını geri yükleme adımları için bot kılavuzuna yönlendiriyor.

### Yükseltme notları

- Panel artık `package.json` içinde Pterodactyl egg'i ve CI ile uyumlu olarak Node.js 22 veya daha yenisini belirtiyor. Otomatik güncelleyici daha eski bir Node.js üzerine sürüm kurmaz; egg'in standart Node.js 22 imajı bundan etkilenmez.

## [2.0.40] - 2026-12-14

### Yeni özellikler

- **Discord botunu portaldan yönet**: Yöneticiler Admin altında yeni bir **Discord bot** sayfası alıyor. Sayfa botun çevrimiçi olup olmadığını, sürümünü, Discord bağlantısını, veritabanını, oyun sohbeti köprüsünü, müzik çalarını ve belleğini gösteriyor ve her modül için bir anahtar sunuyor (sohbet botu, bilet yardımcısı, topluluk XP'si, öneri asistanı, müzik istek kanalı ve honeypot). Duraklatılan bir modül yeniden başlatma olmadan 15 saniye içinde durur, ayarlarını ve verilerini korur ve panel çökse bile bot anahtarları hatırlar. Her değişiklik yönetici onayı ister ve denetim günlüğüne yazılır.
- **Discord botu için paneller, duyurular ve kanal ayarları**: **Discord bot** sayfasında artık **Panels**, **Announcements** ve **Settings** sekmeleri var. Eskiyen veya silinen bir paneli (ya da hepsini) yenile, kanalı ve isteğe bağlı olarak etiketlenecek rolü seçip bir duyuru yaz, botun nereye gönderi yaptığını ve hangi rolleri kullandığını kimlik kopyalamak yerine sunucunun kanal ve rol listelerinden seç. Bot her işi 15 saniye içinde alır, bir kez çalıştırır ve **Recent jobs** listesi sonucu gösterir. Kanal ve rol seçimleri botun bir sonraki başlatılışında geçerli olur; sayfa yeniden başlatma gerektiğinde bunu söyler ve sahiplere **Restart the bot** düğmesi verir. **Default**, botun kendi ayarlarındaki değere döner. Yetkili rolleri yalnızca botun ayarlarında kalır ve bir rol ayarı asla moderasyon veya yönetici izni olan bir rolü gösteremez. Discord bot 2.0.31 gerekir.
- **Ko-fi destekçilerine Discord'da teşekkür et**: Panel artık Ko-fi'nin ödeme webhook'unu alıyor. Ko-fi'deki her bahşiş, üyelik, sipariş veya mağaza alışverişi Discord botuna iletilir ve bot yaklaşık bir dakika içinde bir kanalda destekçiye teşekkür eder; ödeme herkese açıksa adını ve mesajını da yazar. Gizli ödemelere anonim teşekkür edilir ve destekçinin e-postası ve adresi asla saklanmaz.
- **Hizmet Şartları ve Gizlilik Politikası**: İki yeni herkese açık sayfa, `/terms` adresinde **Terms of Service** ve `/privacy-policy` adresinde **Privacy Policy**, panel ile Discord botunu kapsıyor. Arrakis Control'ün kullanım kurallarını, panelin ve botun neyi neden sakladığını, verileri başka kimin aldığını, ne kadar tutulduğunu ve elindeki kontrolleri (kişisel verileri dışa aktarma ve silme, Gizlilik merkezi, Her yerden çıkış yap ve botun `/chat optout` komutu) açıklıyorlar. Sorular support@crimson-skies.org adresine veya bir Discord destek biletine gider ve şartlar Batı Virginia yasalarına tabidir. İkisi de giriş yapmadan açılır, böylece botun Discord uygulama sayfası bunlara bağlantı verebilir ve artık her sayfanın alt bilgisinde bağlantıları var.

### Düzeltmeler

- **Ko-fi düğmesi artık kenar çubuğunun altını kapatmıyor**: Yüzen **Support me** düğmesi, yetkililer için **Owner** gibi kenar çubuğunun son bağlantılarının üstünde duruyordu. Kenar çubuğu artık alt köşeyi boş bırakıyor, böylece son bağlantısını her zaman düğmenin üstüne kaydırabilirsin; kenar çubuğu olmayan sayfalarda da alt bilgi aynı boşluğu bırakıyor.

### Yükseltme notları

- Modül anahtarları bot 2.0.31 veya daha yenisini gerektirir. Daha eski bir bot her modülü çalıştırmaya devam eder ve sayfa henüz anahtarları okumadığını söyler.
- Yeni ayar `KOFI_VERIFICATION_TOKEN` (boş bırakmak webhook'u kapatır). Ko-fi'de **More > API > Webhooks** bölümünü aç, Webhook URL'sini `https://<your dashboard>/api/v2/support/kofi` olarak ayarla ve doğrulama belirtecini bu ayara kopyala. Bot teşekkür gönderilerini bot 2.0.31'den itibaren yapar (`DONATION_ANNOUNCE_CHANNEL_ID`). Ayarı Startup sekmesinde görmek için Pterodactyl'de 2.0.40 egg'ini yeniden içe aktar. Bkz. `docs/features/kofi-donations.md`.
- Bağlantıları botun Discord uygulama sayfasında göstermek için Discord Developer Portal'ı aç, botun uygulamasını seç ve **General Information** altında **Terms of Service URL** değerini `<APP_URL>/terms`, **Privacy Policy URL** değerini `<APP_URL>/privacy-policy` yap.

## [2.0.39] - 2026-12-13

### Yeni özellikler

- **Topluluğu Ko-fi'de destekle**: Artık her sayfanın alt köşesinde yüzen bir **Support me** düğmesi var. Panelden ayrılmadan bahşiş bırakabileceğin küçük bir Ko-fi paneli açar. Discord'daki poker Activity'sinin içinde asla görünmez.
- **Discord'dan üs içe aktar**: Botun yeni **Import Base** paneli bir üs indirmesini veya üs yedeğini doğrudan bağlı karakterine gönderir, tıpkı **Üs Yedekleri** sayfası gibi. Panel onu aynı öğrenilmiş parçalar ve kurallarla dönüştürür, depolar boş gelir ve site ile Discord günlük üç içe aktarma hakkını paylaşır.

### Yükseltme notları

- Yeni ayar `KOFI_WIDGET` (varsayılan `realxkenny`): Düğmenin açtığı Ko-fi sayfası ya da kaldırmak için `off`. Açık olduğu sürece sitenin güvenlik politikası Ko-fi'nin betiğine, görsellerine ve bağış paneline de (`storage.ko-fi.com`, `ko-fi.com`) izin verir; `off` iken hiç izin verilmez. Ayarı Startup sekmesinde görmek için Pterodactyl'de 2.0.39 egg'ini yeniden içe aktar; yapmazsan varsayılan geçerli olur.

## [2.0.38] - 2026-12-13

### İyileştirmeler

- **Üs yedeği dönüştürücüsü her üssü indiriyor**: Otomatik öğrenme 30 dakikada yalnızca üç üs dışa aktarıyordu, bu yüzden kalabalık bir sunucuda üslerin çoğu hiç okunmuyordu. Artık sunucudaki her üssü indirip parçalarını öğreniyor, hiç kalmayana kadar birkaç dakikada bir devam ediyor ve değişen üsleri ve oyun güncellemelerini yakalamak için her üssü son okumasından 6 saat sonra yeniden indiriyor. Yeni yerleştirdiğin bir üs, bir sonraki turu beklemek yerine birkaç dakika içinde fark ediliyor. Her üs indirmesi gelir gelmez öğreniliyor, böylece uzun bir tur önceden öğrendiklerini asla kaybetmiyor.

### Düzeltmeler

- **Üs dönüştürme artık öğrenilmiş parçalar için "daha sonra tekrar dene" demiyor**: Bir üs indirmesinde dönüştürücünün henüz yüklemediği parçalar olduğunda, üssünü sunucudan okumaya gidiyordu ama dönüştürmeyi yalnızca bu okuma yeni bir şey öğrettiyse yeniden deniyordu. Üssün az önce, önceki bir denemeyle ya da zamanlamayla okunmuşsa, okumayı atlıyor ve her parçayı bildiği halde dönüştürmeyi reddediyordu. Artık her zaman en son öğrenilmiş parçalarla yeniden deniyor. Parçalar gerçekten eksikse mesaj, üssünü okuduğunu ve parçaların içinde olmadığını (indirme başka bir üsten ya da üs o zamandan beri değişti) mı, yoksa üssünü şu anda okuyamadığını mı söylüyor.

## [2.0.37] - 2026-12-12

### İyileştirmeler

- **Bot sürüm notları panel güncellemesi olmadan görünüyor**: Yeni bir bot sürümü çıktığında notları artık **Changelog** sayfasında görünüyor ve bot bunları Discord'da duyuruyor; panel deposuna eklendikten yaklaşık beş dakika sonra, bir sonraki panel sürümünü beklemeden. Bot 2.0.29'dan itibaren notlar, panelin kontrolleri geçince otomatik olarak ekleniyor. Panel GitHub'dan yalnızca bot notları dosyasını okur, birlikte geldiği kopyadan eski bir kopyayı asla göstermez ve GitHub yavaş ya da erişilemez olduğunda kendi kopyasına döner.

### Yükseltme notları

- Yeni ayar `BOT_CHANGELOG_LIVE` (varsayılan `true`). Yalnızca her panel sürümüyle gelen bot notlarını göstermek için `false` yap. Panel bu deponun `main` dalındaki herkese açık `docs/changelog/bot.md` dosyasını api.github.com üzerinden en fazla beş dakikada bir okur; ayarlıysa `ROADMAP_GITHUB_TOKEN` kullanır. Ayarı Startup sekmesinde görmek için Pterodactyl'de 2.0.37 egg'ini yeniden içe aktar; yapmazsan varsayılan geçerli olur.

## [2.0.36] - 2026-12-12

### Yeni özellikler

- **Noel için kar yağışı**: Noel ışıkları açıkken (1–30 Aralık, ABD Doğu saati) panelin her sayfasına iki katman halinde, düşerken hafifçe sürüklenen yumuşak bir kar yağıyor. Asla engel olmaz: İçinden tıklayabilirsin, menülerin ve açılır pencerelerin altında kalır ve Yılbaşı görünümü geldiğinde 31 Aralık'ta ışıklarla birlikte durur. Cihazın hareketi azaltmayı istiyorsa ve yazdırırken kar yağmaz.
- **Canlı haritada kum solucanı izleri**: Her solucan artık son beş dakikada geçtiği yerlerin zamanla soluklaşan bir izini bırakıyor, böylece nereye gittiğini görebilirsin. Dalan bir solucan iz soluklaşana kadar kesikli bir iz bırakır. Anlık hızını ve ne kadar izlendiğini görmek için bir solucana tıkla. İz haritayı açtığın andan itibaren oluşur ve aynı sekmede haritadan çıkıp dönersen kalır.
- **Solucanlar ışınlanmak yerine kayıyor**: Solucanlar artık güncellemeler arasında iki saniyede bir zıplamak yerine harita üzerinde akıcı biçimde ilerliyor. Azaltılmış hareket açıkken yine adım adım ilerliyorlar.
- **Derin Çöl haritasında sektöre göre baharat**: Derin Çöl canlı haritasında katmanların yanında yeni bir **Spice by sector** listesi var. Şu anda etkin baharat alanı olan her sektörü ve kaç büyük, orta ve küçük alanı olduğunu, en zengini önce olacak şekilde gösteriyor ve haritayla birlikte güncelleniyor. Alan konumları Console'un çözülmüş alan kimliklerinden geliyor ve her zaman kesin değil, bu yüzden liste sektöre göre. Bot yeni bir büyük alan açtığında bir rolü etiketleyebilir (bot 2.0.28, `SPICE_ALERT_ROLE_ID`); yeni `GET /api/v1/bot/spice` akışını okur (yalnızca etkin alan kimlikleri, sektörler ve boyutlar; portalla aynı 30 saniyelik dünya okumasından).
- **Sayfalar kendiliğinden güncelleniyor**: PvP, Oyun süresi, İşlenmiş Buz, En iyi üs kurucular ve Şöhret Salonu sıralamaları ile Üsler, Araçlar, Karakter, Depo, Landsraad geçmişi ve Seferler artık açık oldukları sürece verilerini dakikada bir yeniden okuyor; Topluluk takvimi ve Topluluk etkinlikleri ise iki dakikada bir, tıpkı Portal'ın zaten yaptığı gibi. Yeni sayılar sayfayı yenilemeden görünür ve yazdığın ya da açık tuttuğun şeyler olduğu gibi kalır. Arka plandaki bir sekme istek yapmaz ve geri döndüğün anda güncellenir.
- **Oyuncu bankası**: **Assets** altında yeni bir **Bank** sayfası; karakterinden Solaris ve eşya saklayıp istediğin zaman geri alabilirsin. Sırt çantandan Solaris veya eşya yatır (bir yığının bir kısmını ya da tamamını) ve sonra çek; ekipman kalitesini, aşınmasını ve geliştirmelerini korur. Kullanırken karakterinin çıkış yapmış olması gerekir, aksi halde oyun değişikliğin üzerine yazar; çekilen eşyalar bir sonraki girişinde görünür. Her hareket oyun sunucusuyla doğrulanır, asla iki kez gönderilmez ve oyunun onaylamadığı her şey tahmin edilmek yerine **Solaris transfers** altında bir yöneticiyi bekler. Banka, bir yönetici açana kadar kapalıdır.
- **Discord'da banka**: Botun `/bank balance` komutu sakladığın Solaris'i, eşyaları ve son transferleri gösterir; `/bank withdraw` ise çıkış yapmışken Solaris'i veya bir eşyayı karakterine taşır, Bank sayfasıyla aynı kontrollerle. Bot 2.0.28 gerekir.
- **Discord'dan oyuncu raporları**: Üyeler hilecileri ve griefer'ları Discord'da yetkililere bildirebilir (bot 2.0.28); bilet panelinden ya da bir üyeye sağ tıklayarak. Yetkililer raporu orada, raporlanan karakterin kayıtlı PvP verileriyle inceler ve kaydettikleri karar (işlem yapıldı, uyarı, kural ihlali yok, yetersiz kanıt veya mükerrer) denetim günlüğüne **Player report** olarak düşer. Rapor bir Discord üyesini adlandırıyorsa, sonuç, yetkili notu ve inceleyen kişiyle birlikte o üyenin Üyeler sayfasındaki geçmişinde de görünür. Karar kaydetmek kimseyi cezalandırmaz; yasaklar ve susturmalar ayrı işlemler olarak kalır.
- **Diğer oyuncularla takas**: **Bank** sayfasında yeni bir **Trade with another player** paneli var. Bankandan Solaris ve eşya seçip bir takas oluştur, sonra tek kullanımlık kodunu diğer oyuncuyla paylaş. O kodu girer, tam olarak ne sunduğunu görür ve karşılığında ne vereceğini seçer; takas ancak sen onun tarafını kabul ettiğinde tamamlanır. Sunulan her şey takas tamamlanana, iptal edilene ya da 24 saat sonra süresi dolana kadar her iki bankada tutulur, böylece çekilemez veya iki kez sunulamaz ve sen kabul edene kadar iki taraf da vazgeçebilir. Takaslar oyuna dokunmadan iki banka arasında taşır, yani kimsenin çıkış yapması gerekmez ve hiçbir şey iki kez gönderilemez ya da yarı yolda kaybolamaz. Takaslar bankanın anahtarına bağlıdır.
- **Lonca bankası**: **My Guild** altındaki yeni **Bank** sekmesi her loncaya Solaris ve eşya için ortak bir kasa verir. Her üye kendi bankasından kasaya Solaris veya eşya koyabilir, loncanın Lideri ve Subayları ise kasadan kendi bankalarına alabilir. Üyeler ihtiyaç duyduklarını bir istekle ister; bir Lider veya Subay onaylar (hemen üyenin bankasına geçer) ya da bir gerekçeyle reddeder. Her yatırma, çekme ve onaylanan istek kimin neyi, ne zaman ve neden taşıdığını gösteren bir kayda yazılır, böylece tüm lonca kasanın nereye gittiğini görebilir. Ekipman lonca bankasında da kalitesini, aşınmasını ve geliştirmelerini korur. Bankasında bir şey olduğu sürece lonca dağıtılamaz. Oyuncu bankasıyla birlikte açılıp kapanır.

### İyileştirmeler

- **Salı silme geri sayımı**: Derin Çöl haftada iki kez siliniyor, bu yüzden Portal'ın **Field conditions** kartı artık haftalık Derin Çöl silmesinin yanında, onu ikinci kez silen Salı sabahı 4:00 (ABD Doğu) sunucu yeniden başlatmasına da geri sayıyor.
- **Haritada yeniden başlatma geri sayımı**: Canlı haritanın istatistik satırı artık Hagga Havzası'nda ve Derin Çöl'de bir sonraki günlük 4:00 (ABD Doğu) sunucu yeniden başlatmasına işleyen bir geri sayım gösteriyor. Salı yeniden başlatmasında Derin Çöl'ü de sildiğini söylüyor. Bot her yeniden başlatmadan önce bir rolü de etiketleyebilir (bot 2.0.28).
- **Ses ayarları**: Ses paneli daha geniş ve daha okunaklı. Anahtarlar açık mı kapalı mı net gösteriyor, kaydırıcılar arttırdıkça doluyor, ses karıştırıcı ve krupiye ayarları iki sütunda duruyor ve krupiye ses seçicisi panelin geri kalanıyla uyumlu.
- **Landsraad'ı kim kazanıyor**: Landsraad kartı bu dönemde en çok haneyi kazanan haneyi ve farkı gösteren bir başlık şeridi gösteriyor. Diğer hane öne geçince kendiliğinden değişiyor ve haneler berabereyse bunu söylüyor.
- **Save current settings as activity** artık tek başına üstte durmak yerine diğer düzen düğmeleriyle birlikte **Your portal** satırında.
- **Araçlar**: Araç görselleri ışıklı bir sahnede daha büyük, kartlar tek sayıda araçtan sonra boş yer bırakmadan tüm satırı dolduruyor, yakıt depo miktarı yanında yüzde olarak gösteriliyor, varsayılan adındaki bir araç adını altında tekrarlamıyor ve sahip **Plan a task** düğmesinin yanında. Sayfa başlığı filoyu özetliyor: araçlar, ortalama durum ve kaçının yakıtının az olduğu.
- **Komut paleti**: Ctrl+K paleti ekranın üstüne yakın, tek büyük bir arama alanıyla açılıyor ve hedefleri menü bölümüne göre (Assets, World, Community vb.) bir simge, tek satırlık açıklama ve bulundukları alt menüyle gruplandırıyor. Gezinme ve Eşya arama başlığın yanında küçük bir seçicide duruyor; hareket etme, açma ve kapatma tuşları yardım paragrafı yerine altta gösteriliyor.
- **Bildirim ve hesap menüleri**: Her satır artık aynı simge kutucuğuyla başlıyor ve aynı şekilde hizalanıyor, **Character profile** diğer satırlar gibi bir açıklama kazanıyor, hesap menüsü en üstte kimin giriş yaptığını gösteriyor ve **Sign out** üstteki satırlarla uyumlu.
- **Appearance studio**: Temalar tam renk şeritli kartlar olarak, geniş ekranlarda satırda beş tane gösteriliyor; kütüphane ile özel renkler arasındaki geçiş segmentli bir kontrol, uygulanan tema bir onay işaretiyle belirtiliyor ve paneller panelin geri kalanında kullanılan daha yumuşak yuvarlak köşelere sahip.
- **Server config**: Her ayar grubu kendi kartı ve kartlar sayfayı iki sütunda (ultra geniş ekranlarda üç) dolduruyor. Her ayarın değeri adının hemen yanında, değiştirilen ayarlar altında varsayılanlarıyla vurgulanıyor ve arama çubuğu kaç ayar listelendiğini ve kaçının varsayılandan farklı olduğunu gösteriyor.
- **Yeni giriş sahnesi**: Giriş sayfasının Arrakis Control için çizilmiş yeni bir arka planı var: iki aylı özgün bir çöl alacakaranlığı, batan güneşe karşı kaya sivrileri ve ışıltıda bir ornitopter. Ultra geniş ekranları dolduruyor ve telefonlarda ayları görünür tutuyor.
- **Paylaşılan bot API örnekleri her gün kontrol ediliyor**: Updater Sync iş akışı artık paylaşılan güncelleyicinin yanında `tests/fixtures/bot-api/` içindeki bot API sözleşme örneklerini de bot deposundaki kopyayla dosya dosya karşılaştırıyor. Her gün, iki klasörden birini değiştiren `main` push'larında ve onlara dokunan pull request'lerde çalışır ve kopyalar farklıysa başarısız olur, böylece panel ve bot artık her biri farklı bir sözleşmeye karşı kendi sözleşme testlerini geçemez. Açık bir bot pull request'i birebir aynı kopyayı taşıdığı sürece pull request geçer. `npm run updater:sync:check` aynı kontrolü yerelde çalıştırır (bir checkout ile karşılaştırmak için `-- <bot-checkout>` ekle).
- **Eski veriler sarı yanıp sönüyor**: Bir sıralama daha yenisi alınırken eski bir okumayı gösterdiğinde durum etiketi gri durmak yerine sararıp yanıp sönüyor (**Refreshing**, **Refresh delayed** veya **Cached**), böylece eski sayılar güncel gibi görünemiyor. Yeni okuma gelir gelmez sabit yeşil **Current** durumuna dönüyor. Azaltılmış hareket açıkken etiket sarı kalıyor ama yanıp sönmüyor. PvP, Oyun süresi, İşlenmiş Buz ve En iyi üs kurucular sıralamaları da okumaları eskiyken **Current** yerine **Refreshing** gösteriyor.
- **Saat ve gün cinsinden süreler**: "Updated 768 minutes ago" artık "Updated 12 hours 48 minutes ago" olarak okunuyor.
- **Zindan rekorları daha erken kontrol ediliyor**: Daha yeni bir zindan okuması yoldayken sayfa beş dakika yerine dakikada bir kontrol ediyor, böylece yeni rekorlar geldikten kısa süre sonra görünüyor.

### Düzeltmeler

- **Show all altta kalıyor**: Karakter sayfasında Özelleştirmeler altındaki **Show all** artık düğmeyi ilk düzine ile geri kalanın arasına koymak yerine tüm listeyi tek parça halinde, altında **Show less** ile gösteriyor.
- **Hagga Havzası'nda sektör notu yok**: Portal'ın **Field conditions** kartı artık sektörü olmayan Hagga Havzası için "Sector coordinates were not reported" demiyor. Not, sektörleri eksik olduğunda Derin Çöl için hâlâ görünüyor.
- **İki nokta içeren Discord adları**: Canlı sohbette, görünen adında iki nokta ve boşluk olan birinin (örneğin `Shai: Hulud`) Discord'dan aktarılan mesajı, ad olarak yalnızca iki noktadan önceki kısmı, geri kalanını ise mesajın başında gösteriyordu. Bot 2.0.28 veya üstüyle tam ad (`Shai:Hulud`) ve mesaj yazıldığı gibi görünüyor. Eski botların aktardığı mesajlar hâlâ ilk iki noktadan bölünüyor, çünkü satırın kendisi adı mesajdan ayırt edemiyor.
- **Solaris sıralaması "A refresh is on the way" durumunda takılıyordu**: Tam bir Solaris taraması her karakter için üç veya daha fazla Console rotası okuyor, bu yüzden kalabalık bir sunucuda üç dakikalık süresinden çok daha uzun sürebiliyor ve sıralama saatlerce bir yenilemenin yolda olduğunu söyleyebiliyordu. Artık tarama iki dakika sonra duruyor ve okuduklarını kaydediyor; ulaşamadığı karakterler sonraki bir tarama onlara ulaşana kadar son bakiyelerini koruyor (sıra her seferinde karıştırılıyor, böylece herkes birkaç taramada ulaşılıyor). Oyundaki karakterler yine her 30 saniyede bir yeniden okunuyor. Normalden çok daha uzun süre bekleyen bir yenileme artık bir tane vaat etmek yerine **Refresh delayed** diyor.
- **Hiç bitmeyen bir yenilemeden vazgeçiliyor**: Arka plan yenilemesi süre sınırının dört katından sonra hâlâ çalışan her paylaşılan okuma (sıralamalar, yol haritası, Landsraad geçmişi ve diğerleri) bırakılıyor, böylece bir sonraki istek sonsuza dek beklemek yerine yenisini başlatıyor.

### Yükseltme notları

- **Oyuncu bankası varsayılan olarak kapalı**: Bir test sunucusunda denedikten sonra açmak için `BANK_ENABLED=true` ayarla (Pterodactyl: **Player Bank Enabled**). Önce `docs/features/bank.md` dosyasını oku. Envanter satırı geliştirmelerini bildirmeyen ekipman yatırılamaz.

## [2.0.35] - 2026-12-12

### İyileştirmeler

- **Adres çubuğu yalnızca site adını gösteriyor**: Panelin her sayfası artık tarayıcının adres çubuğunda `/vehicles` veya `/guild?tab=operations` gibi kendi adresi yerine yalnızca sitenin adresini (`/`) gösteriyor. Yenilemek bulunduğun sayfayı yeniden açıyor ve tarayıcının Geri ve İleri düğmeleri ziyaret ettiğin sayfalar arasında gezinmeye devam ediyor. Bir sayfaya giden eski bağlantılar ve yer imleri o sayfayı açmaya devam ediyor. Sayfanın kendi adresi artık gösterilmediğinden paylaşmak için adres çubuğundan kopyalayamazsın; sayfadaki paylaşım düğmeleri (oyuncu kartları ve kurtarma kartları gibi) hâlâ tam bağlantı veriyor.
- **Daha düzenli bir Karakter sayfası**: Paneller artık iki sütuna (ultra geniş ekranlarda üç) eşit dağılıyor, böylece bir sütun diğerinin çok altına inmiyor. Özelleştirmeler ilk düzineyi, geri kalanı için **Show all** ile gösteriyor ve Journey etiketleri büyük harfle başlıyor (**Story**, **Codex**).
- **Avatar sahnesi**: Karakter sayfasında karakterin için, ileride bir güncellemeyle oyundaki karakterinin kuşandığı kıyafetlerle 3D modeline hazır bir portre sahnesi var. O zamana kadar adın, seviyen ve loncanla bir siluet gösteriyor.
- **Daha temiz istatistik ızgaraları**: **Vitals & progression**, **Survival** ve **Combat & activity** gibi istatistik blokları artık kartlarıyla aynı kenarlığa sahip yuvarlak tepsilerde duruyor; sağ kenarlarında başıboş bir gölge gibi görünen açık renkli şerit yok.
- **İlerleme, Kişisel görevler ve Etkinlik görünümleri**: İlerleme özetinin üç kartı geniş ekranlarda bir satırı paylaşıyor, görev filtreleri tek bir tepside bir arada duruyor ve etkinlik görünümü düzenleyicisi widget listesini gelen kutusu ve görev filtrelerinin yanına koyuyor. **All**, **Open** ve **Task** gibi menü seçenekleri büyük harfle başlıyor.
- **Landsraad geçmişi**: Her dönemin özeti gri dolgu blokları olmadan satırını dolduruyor, karara bağlanan haneler için bir ilerleme çubuğu gösteriyor ve haneleri net bir **Houses** anahtarının arkasında listeliyor. Ferman havuzu renkli durum rozetleriyle tam ferman adlarını gösteriyor, resmi olmayan fermanlara boş kutu yerine bir parşömen işareti veriyor ve dönemler arasında kaydırırken görünür kalıyor.
- **Oyuncu yardımı**: Gönüllü ve istek kartları hizalı, yardım istekleri tam genişliği kullanıyor, kategoriler büyük harfle başlıyor (**Getting started**) ve istek durumları renkli rozetler kullanıyor (açıkken kehribar, sürerken veya çözüldüğünde yeşil, iptal edildiğinde kırmızı).
- **Dil seçici**: Alt bilgideki dil seçicinin biraz daha fazla yeri ve daha sade bir etiketi var.

### Düzeltmeler

- **Yardım isteği yayımlama**: Yayımladıktan sonra **Request help** formu artık metnini tutup kartların üstünde bir hata mesajı göstermek yerine temizleniyor.
- **Gezinme sesleri**: 2.0.34'ten beri ses ayarlarının tıklama dinleyicisi panelin gezinme bağlantılarında durabiliyordu, bu yüzden gezinme sesi çalmıyordu.

### Yükseltme notları

- Umarım bu gecenin son push'u ❤️

## [2.0.34] - 2026-12-12

### İyileştirmeler

- **Gezinme panelin içinde kalıyor**: Kenar çubuğu, üst çubuk, menüler, bölüm sekmeleri (lonca ve Portal sekmeleri gibi) ve komut paleti sonuçları artık tarayıcının **Bağlantıyı yeni sekmede aç** seçeneğini sunmuyor; orta tıklama veya sürükleme hiçbir şey yapmıyor. Sayfalar arasında eskisi gibi tıklayarak veya Enter'a basarak geç. Discord daveti veya yol haritasının GitHub bağlantıları gibi sayfa içindeki bağlantılar normal bağlantı olarak kalıyor.
- **Bot releases sayfasında bot 2.0.27**: Panelin bot sürüm notları kopyası artık bot 2.0.27'yi içeriyor, böylece notları **Bot releases** sayfasında ve botun sürüm duyurusunda görünüyor.

## [2.0.33] - 2026-12-12

### İyileştirmeler

- **Canlı ve çevrimiçi noktaları yeşil yanıp sönüyor**: Portal'ın **Live** işaretindeki nokta, karakter kartındaki **Online** rozeti, canlı haritanın **Online** oyuncu etiketi ve diğer tüm yeşil durum rozetleri (**Paid**, **Ready** veya **All clear** gibi) artık güncel olduklarını bir bakışta anlaman için hafifçe nabız gibi atıyor. Kırmızı ve kehribar rozetler sabit kalıyor ve cihazın hareketi azaltmayı istiyorsa hiçbir şey hareket etmiyor.
- **Daha net boş ve kullanılamaz durumlar**: Bir sıralama veya liste henüz gösterecek bir şeye sahip olmadığında ya da oyun konsoluna ulaşılamadığında mesaj artık boş bir kutuda tek satır metin yerine kartının ortasında küçük bir işaretin altında duruyor (bir şey kullanılamıyorsa kırmızı). Bu, Solaris, PvP, Oyun süresi, İşlenmiş Buz, Üs kurucular ve Şöhret Salonu sıralamalarını ve aynı mesajı kullanan diğer listeleri kapsıyor.
- **Portal ana adres oldu**: Portal artık `/portal` yerine sitenin kökünde (`/`) açılıyor. Eski `/portal` bağlantıları, yer imleri ve Discord gönderileri çalışmaya devam ediyor ve köke yönleniyor. Çıkış yapmış ziyaretçilerden giriş yapıp Portal'a dönmeleri isteniyor ve dönülecek bir sayfa olmadan giriş yapmak artık eski adresten geçmek yerine doğrudan Portal'ı açıyor.
- **Bağlantılar aynı sekmede kalıyor**: Discord daveti, takvim bağlantıları, oyuncu kartı bağlantıları ve yol haritasının GitHub bağlantıları dahil paneldeki bağlantılar artık yeni bir sekme yerine aynı sekmede açılıyor.
- **Daha düzenli bir Hizmet durumu sayfası**: Her hizmet kendi kartında duruyor ve kontrol yapılmayan günler kısa, soluk çizgiler, böylece gerçekten kaydedilen günler öne çıkıyor. Boş oyun geçmişi ve takvim görünümleri sıralamalarla aynı ortalanmış boş durumu kullanıyor.
- **Daha fazla sayfa yüklenirken doluyor**: **My guild**, **Community events**, **Progression** ve **Solaris Exchange** başlıklarını hemen, içeriğin geleceği yerlerde ana hatlarla gösteriyor ve her okuma geldikçe doluyor. Solaris Exchange'te tablolar hemen görünüyor, cüzdanın ve son turlar kendiliğinden yükleniyor.

### Düzeltmeler

- **Yavaş bir Console API'si artık Bozulmuş görünmüyor**: Bazı Console API sorguları normalde 5–6 saniye sürüyor ve **Service status** sayfası bunları bozulmuş sayıp kehribar rengine boyuyordu. Başarılı bir yanıt artık yanında süresiyle **Operational** olarak gösteriliyor ve kontrol Console'a ulaşılamadığını söylemeden önce 20 saniyeye kadar bekliyor. Önceki günler kaydedildikleri renkleri koruyor.
- **Live işaretinin noktası yeniden yeşil**: 2.0.32'den beri Portal'ın **Live** işaretindeki nokta yeşil yerine gri görünüyordu.

## [2.0.32] - 2026-12-12

### İyileştirmeler

- **Bir bakışta çevrimiçi ve çevrimdışı**: Portal'ın karakter kartı durumunu bir rozetle gösteriyor; çevrimiçiyken yeşil, çevrimdışıyken kırmızı. **Bir bakışta** altındaki **Character** kutucuğu da durumunu aynı şekilde renklendiriyor.

## [2.0.31] - 2026-12-12

### İyileştirmeler

- **Daha sade bir Field conditions paneli**: Portal'ın **Field conditions** paneli artık ayrı bir **Last reading** zamanı göstermiyor, çünkü **Live** işareti okumanın ne kadar taze olduğunu zaten söylüyor. **Deep Desert wipe in** geri sayımı ve tarihi artık daha büyük bir geri sayımla kendi kutusunda ortalanmış duruyor.

## [2.0.30] - 2026-12-12

### İyileştirmeler

- **Sayfalar geniş ve ultra geniş monitörlerde tüm ekranı kullanıyor**: Üst çubuk, bölüm sekmeleri ve sayfa içeriği artık her genişlikte aynı yan boşluklarla kenar çubuğunun yanındaki tüm alanı kaplıyor; erken bitip sağda boş bir şerit bırakmıyor.
- **Canlı harita büyük ekranlarda çerçevesini dolduruyor**: Harita çerçevesi sayfanın tam genişliğini alıyor ve harita onu kenardan kenara kaplıyor. Ultra geniş ekranlarda çerçeve pencere yüksekliğiyle sınırlı, böylece artık alttan taşmıyor; geri kalanını görmek için sürükle. Tam ekran hâlâ tüm haritayı gösteriyor.
- **Yeni bir Portal başlık görseli**: **Your world at a glance** arkasındaki şerit artık onun için çizilmiş geniş bir alacakaranlık çöl sahnesi, böylece giriş görselini germek yerine 2560 ve 3440 piksel ekranlarda keskin kalıyor.
- **Daha düzenli bir üs yükleme formu**: Üs yükleme formundaki etiketler ve dosya düğmesi panelin geri kalanıyla aynı stilleri kullanıyor.
- **Bot releases sayfasında bot 2.0.26**: Panelin bot sürüm notları kopyası artık bot 2.0.26'yı içeriyor, böylece notları **Bot releases** sayfasında ve botun sürüm duyurusunda görünüyor.

## [2.0.29] - 2026-12-11

### Yeni özellikler

- **Bot yetkili rollerini panelle karşılaştırabiliyor**: Yalnızca bota özel yeni bir akış, `GET /api/v1/bot/staff-roles`, sahip, yönetici ve moderatör katmanlarının arkasındaki Discord rol kimliklerini paylaşıyor (asla sahip kullanıcı kimliklerini veya panel yetkilerini değil). Bot 2.0.26 bunu başlangıçta okuyor ve yetkili rollerinden biri panel erişimi vermediğinde uyarıyor.

### İyileştirmeler

- **Bot ve panel için tek bir yetkili rolleri rehberi**: **Yönetim › Staff roles**, botun altı yetkili rolünün panelin üç katmanına nasıl karşılık geldiğini her ikisi için örnek bir `.env` ile gösteriyor.

### Yükseltme notları

- Yetkili ekibini eşlemek için botun `OWNER_ROLE_ID` değerini `OWNER_DISCORD_ROLE_IDS`'e, baş yönetici ve yönetici rollerini `ADMINISTRATOR_DISCORD_ROLE_IDS`'e, kıdemli moderatör ve moderatör rollerini `MODERATOR_DISCORD_ROLE_IDS`'e ekle. Deneme yetkilileri sen eklemedikçe panele erişemez. Bkz. `docs/administration/staff-roles.md`.

## [2.0.28] - 2026-12-11

### Yeni özellikler

- **Console API anahtarını yönetim sayfasından kontrol et**: **Yönetim › Üs yedeği dönüştürücüsü** sayfasında üs yedeklerinin ihtiyaç duyduğu üç izni listeleyen yeni bir **Console API key** paneli ve **Check the key** düğmesi var. Hiçbir şeyi dışa veya içe aktarmadan Console’a her izni sorar; hangilerinin verildiğini, hangilerinin eksik olduğunu ve Console’un bu rotayı bilmeyecek kadar eski olup olmadığını gösterir.

### İyileştirmeler

- **Daha düzenli bir Portal ana sayfası**: **Hagga Basin** / **Deep Desert** geçişi iki düğmeli net bir kontrol oldu ve **Bir bakışta** kartları geniş ekranlarda tek ve düzgün bir sırada duruyor. **Landsraad** çubuğu her hane için bir kutu gösteriyor, böylece hiçbir hanenin karara bağlanmadığı bir dönem boş kutular olarak görünüyor; **Hızlı işlemler** bölümünün üstünde artık boşluk var ve üç sütunu hizalı.
- **Daha anlaşılır üs bakımı sayfası**: **Üs bilgisi › Üs bakımı** yenilendi. Her üssün su grafiği artık mevcut seviye, kullanım eğilimi ve tahmini uyarı zamanıyla başlıyor; bir zaman ekseni ve etiketli bir uyarı çizgisi var ve üzerine gelince, dokununca ya da ok tuşlarıyla bir okumanın zamanını ve seviyesini gösteriyor. Bilinmeyen okumalar soru işareti satırları yerine sade bir şerit, boşluklar taralı; kullanılabilir okuması olmayan bir üs ise boş grafik çizmek yerine bunu söylüyor. Üs bakımı gelen kutusu uyarıları önceliğe göre sayıyor ve **Okumaları yenile** Discord DM ayarının yanında duruyor.

### Düzeltmeler

- **Retler eksik olan izni tam olarak söylüyor**: Console bir üs listesini, bir üs dışa aktarımını veya bir içe aktarmayı HTTP 403 ile reddettiğinde yönetim sayfası ve günlük artık eksik izni (örneğin `HTTP 403 (missing bases:export-backup)`) ve anahtarın nasıl ayarlanacağını söylüyor. Üyeler yine yalnızca içe aktarmaya henüz izin verilmediğini görür.
- **Eski bir Console artık eksik izin olarak gösterilmiyor**: Üs yedeği dışa aktarma rotasını bilmeyen bir Console da 403 döndürür. Bu yanıt artık anahtarı değiştirmeni istemek yerine “Console’u güncelle” diyor.
- **Pterodactyl 2.0'da egg güncellemesi**: Güncelleyici artık Pterodactyl 2.0 panelinde Pelican'ın egg içe aktarmasını denemiyor; panel buna `405` ile yanıt veriyordu. `PTERODACTYL_CLIENT_KEY` bir root yöneticiye aitse (ya da `PTERODACTYL_ADMIN_USER` ve `PTERODACTYL_ADMIN_PASSWORD` ile) egg'i artık Pterodactyl 2.0'ın Admin API'si üzerinden güncelliyor, aksi halde egg'in elle nasıl içe aktarılacağını her sürümde bir kez söylüyor.

### Yükseltme notları

- Anahtarın `bases:export-backup` ve `bases:import-backup` yanında `bases:read` iznine de ihtiyacı var. **Bases** için **Custom** listesi `bases:read`’i kendiliğinden eklemez, bu yüzden hâlâ işaretli olduğundan emin ol (Read+write’tan geçişte işaretli kalır). Yalnızca **Read+write** asla yetmez. Ardından onaylamak için **Yönetim › Üs yedeği dönüştürücüsü** sayfasında **Check the key**’e bas.

## [2.0.27] - 2026-12-09

### Düzeltmeler

- **Üs yedeği dönüştürücüsü bir üsten neden öğrenemediğini söylüyor**: otomatik öğrenme, Console dışa aktarmayı reddetse bile denediği her üssü öğrenilmiş sayıyordu, bu yüzden **Yönetim › Üs yedeği dönüştürücüsü** hiçbir şey öğrenmeden “37 üsten 3’ü öğrenildi” gösterebiliyordu. Artık yalnızca gerçekten dönüştürücüye ulaşan üsler sayılıyor ve dışa aktarılamayan her üs nedeniyle listeleniyor (Console API anahtarında izin yok, üssün sahibi yok, dışa aktarma çok uzun sürdü ya da çok büyüktü, Console’a ulaşılamadı). Başarısız bir üs diğerlerini engellemek yerine 6 saat sonra (sahibi yoksa bir gün sonra) yeniden denenir ve **Etkin üsten öğren** de nedeni söyler.
- **Büyük üslerden öğrenilebiliyor**: deposu dolu büyük üslerin dışa aktarımları 16 MiB’de kesiliyor ve yalnızca 1 dakika bekleniyordu. Artık 256 MiB’a kadar olabilir ve 5 dakikaya kadar sürebilir.
- **Yönetim sayfası Console’un yanıtını gösteriyor**: **Yönetim › Üs yedeği dönüştürücü** altında artık **Console’un yanıtı** var; son başarısız dışa aktarımlar için Console’un HTTP durumu, kodu ve mesajı gösteriliyor (günlüğe de yazılıyor). Böylece anahtar doğru izinlere sahip olsa bile bir reddin nedeni izlenebiliyor.

### Yükseltme notları

- Console, **Bases** için Read ya da Write düzeyinin üs yedeklerini dışa veya içe aktarmasına asla izin vermez. Console’da **Settings › API keys** altında panelin anahtarını düzenle, **Bases**’i **Custom** yap (mevcut izinler korunur) ve `bases:export-backup` ile `bases:import-backup`’ı işaretle. Öğrenme bir sonraki çalışmada yeni sayımla baştan başlar.

## [2.0.26] - 2026-12-09

### Düzeltmeler

- **Kaynak noktaları Derin Çöl haritasında yeniden görünüyor**: Derin Çöl canlı haritasında kaynak noktaları ve diğer işaretler arazinin arkasına çiziliyordu, bu yüzden görülemiyor ve tıklanamıyordu. Artık her canlı haritada işaretler her zaman arazinin, sektör ızgarasının, PvP bölgelerinin, tehlike alanlarının ve bölge sınırlarının üstünde duruyor ve açık bir işaret penceresi çevresindeki işaretlerin üstünde kalıyor.

## [2.0.25] - 2026-12-09

### Yeni özellikler

- **Üs yedeği dönüştürücüsü kendi kendine öğreniyor**: artık kimsenin dönüştürücüye yeni yapı parçalarını elle öğretmesi gerekmiyor. Panel her 30 dakikada bir Console'dan birkaç üs dışa aktarır, önce hiç öğrenmediği üsleri, sonra en uzun süre önce öğrendiklerini, ve yeni parça ve yerleştirilebilir türlerini ve oyunun güncel sürümünü öğrenir. Henüz bilmediği parçalar içeren bir üssü dönüştürdüğünde, onları hemen kendi üssünden öğrenir ve tekrar dener; oyun güncellendiyse ve sunucu eski sürüm yüzünden bir içe aktarmayı reddederse, yeni sürümü etkin bir üsten öğrenir ve içe aktarmayı bir kez daha gönderir. **Yönetim › Üs yedeği dönüştürücüsü** kaç üsten öğrendiğini ve en son eklenen türleri gösterir; bir üsten elle öğrenmek orada hâlâ mümkün.
- **Gerçek bir üs yedeği yükle, depolama kutularını koru**: **Üs yedekleri** artık yalnızca üs indirmesini değil, üs yedeği dosyasını (`…_base-backup_….json`) da kabul ediyor. Üs, yedekteki parçalar ve konumlardan yeniden kurulur; depolama kutuları, sarnıçlar ve diğer tüm konteynerler yeniden yerleştirilir ama boş olur, bu yüzden hiçbir eşya asla kopyalanmaz. Yedek bunları kaydettiği için totem doğru yöne bakar ve arazi talebi özgün merkezini korur. Panele yalnızca yerleşim gönderilir, bu yüzden eşya dolu bir yedek bile hızla yüklenir.
- **Daha büyük üsler**: 64 MiB'a kadar üs indirmeleri ve yedekleri kabul edilir (önceden 8 MiB) ve bir üste en fazla 50.000 yapı parçası ve 10.000 yerleştirilebilir olabilir. Sunucunun 32 MiB içe aktarma sınırından büyük yeniden kurulmuş bir yedek yine de indirilebilir.

### Yükseltme notları

- `BASE_BACKUP_AUTO_LEARN_MINUTES` (varsayılan `30`, `0` zamanlamayı kapatır) dönüştürücünün ne sıklıkla öğreneceğini belirler. Öğrenmek için Console API anahtarında, elle öğrenmede olduğu gibi `bases:export-backup` gerekir.

## [2.0.24] - 2026-12-08

### Yeni özellikler

- **Arrakeen ve Harko Village diğer canlı haritalar gibi görünüyor**: Social Hub haritaları artık Hagga Havzası, Derin Çöl ve Polar Sink ile aynı düzeni kullanıyor. **Live map** başlık satırı, **Auto-refresh** anahtarı ve **Refresh**, her harita için **Map view** düğmeleri ve görünen işaret sayısını, hub'ın ilgi noktası sayısını, yakınlaştırmayı ve karakterinin hub'da olup olmadığını gösteren bir **Overview** satırıyla açılıyorlar. Haritanın yanında **Search map** satıcıları, eğitmenleri, yerleri ve kontratları adıyla bulur, **Layers** ise karakterini ve hub'ın **Locations**, **Services and trainers** ve **Contracts** öğelerini her biri bir sayı, simge ve onay kutusuyla listeler (seçimlerin harita başına saklanır). Kontratlar hub okunabilir kalsın diye gizli başlar; göstermek için **Layers**'da işaretle. Haritanın üstünde **Zoom in**, **Zoom out** ve **Fit map** düğmeleri ile yakınlaştırma kaydırıcısı var; kaydırmak için sürükle, yakınlaştırmak için fare tekerleğini kullan. Satıcılar, Lonca Bankası, CHOAM Borsası, İmparatorluk Konsolosluğu, Duncan'ın Dojosu, taksi ve hane temsilcileri artık RedBlink Console'un kendi harita simgelerini, karakterin diğer haritalardaki oyuncu simgesini kullanıyor; bir işaretin üzerine gelmek veya tıklamak canlı haritalardaki aynı açılır pencereyi açar.
- **En yeni RedBlink Console'dan daha hafif eşya resimleri**: her eşya resmi (toplam 2.504) bunları 256 renkli resimler olarak sunan RedBlink Console v1.4.76'dan yenilendi. Aynı görünüyorlar ama artık 112 MB yerine yaklaşık 32 MB tutuyorlar; böylece depo, pazar ve karakter sayfaları resimlerini daha hızlı yüklüyor ve panel indirmesi yaklaşık 80 MB küçüldü.
- **Moderatör, yönetici ve sahip arka uçları**: yetkililerin artık üç kademesi var, sahip, yönetici ve moderatör; üst kademe alttakilerin tüm araçlarına sahip. Yetkililer kenar çubuğunun altında (ve telefon menüsünde) **Moderation**, **Administration** ve **Owner** bulunan, her birinin sayfaları sekme olarak yer alan yeni bir **Staff** bölümü görür. Erişim hâlâ her sayfada ve eylemde Discord ile kontrol ediliyor ve birinin erişimini değiştiren her şey önce senin olduğunu doğrulamanı ister (yakın tarihli bir giriş veya kimlik doğrulama uygulamandan bir kod). Her yetkili eylemi denetim kaydına yazılır.
- **Moderasyon arka ucu**: moderatörler, Moderator cases ve Marketplace moderation'ın yanında, zaman aşımındaki veya yasaklı üyeleri, son yetkili etkinliğini ve iki adımlı kurulumu gösteren bir panel alır. Yeni **Members** sayfası bir üyeyi Discord kullanıcı ID'siyle bulur ve sunucudaki adını, yetkili kademesini, panel hesabı olup olmadığını ve erişimini gösterir. Moderatörler bir üye hakkında özel yetkili notları tutabilir, onu bir sebeple 1 saatten 7 güne kadar **panelden zaman aşımına alabilir**, bunu kaldırabilir veya onu **her yerden çıkış yaptırabilir**. Zaman aşımı üyeyi hemen çıkış yaptırır ve bitene kadar girişini engeller; Discord'a veya oyuna asla dokunmaz. Yetkililer yalnızca kendi kademelerinin altındaki üyeler üzerinde işlem yapabilir.
- **Daha kapsamlı bir yönetim arka ucu**: yöneticiler moderatörlerin sahip olduğu her şeyi ve ek olarak **Site controls**'u alır: her sayfanın üstünde bir duyuru afişi (bilgi veya uyarı, kaldırılana kadar ya da 1 saatten 1 haftaya kadar gösterilir) ve yetkililer çalışmaya devam ederken üyelere giriş yapılmış sayfalar yerine mesajını gösteren **bakım modu**. Aranabilir bir **Audit log** sayfası girişleri, retleri ve yetkili eylemlerini olay, üye ve sonuca göre filtreler; yöneticiler bir üyeyi bitiş tarihi olmadan panelden **yasaklayabilir**. Health, Solaris transferleri, haftalık ödüller, üs yedeği dönüştürücü ve Redis yedekleri artık aynı bölümde sekmeler.
- **Sahip arka ucu**: sahipler yöneticilerin sahip olduğu her şeyi ve ek olarak kimin yetkili olduğunu bir güvenlik puanıyla gösteren bir panel, Discord rolü olmayan bir üyeye panelde moderatör ve yönetici erişimi vermek veya almak için bir **Staff** sayfası ve her yetkili eylemi için kimlik doğrulama uygulaması zorunlu kılmak, yetkili araçlarını **acil kilitlemeye** almak (kilit açılana kadar yalnızca sahipler erişebilir), panelde yetki verilen tüm yetkilileri çıkış yaptırmak ve denetim kaydını indirmek için bir **Security** sayfası alır.
- **Yetkili panelleri**: Moderation, Administration ve Owner sayfaları Console görünümünde tam bir panelle açılıyor. **Moderatör paneli** açık, atanmamış ve en eski vakaları, bu haftaki yeni vakaları, kısıtlanan üyeleri, gizlenen ilanları, vaka kuyruğunu (en eskisi önce), türe göre açık vakaları, yeni vakaların ve yetkili etkinliğinin 14 günlük grafiğini ve son yetkili eylemlerini gösterir. **Yönetici paneli** buna şu an çevrimiçi oyuncuları bugünün ve bu haftanın zirveleri ve 24 saatlik bir grafikle, her hizmet durumu kontrolünü 30 günlük erişilebilirliğiyle, son durum değişikliklerini, botun bildirim gönderip göndermediğini, saatlik giriş ve retleri, denetim olaylarının dağılımını, panel belleğini, olay döngüsü gecikmesini, dış hizmet hatalarını ve arka plan işçilerini, en zengin karakterlerle birlikte dolaşımdaki Solaris'i ve kaç transfer ile haftalık ödülün bir yönetici beklediğini ekler. **Sahip paneli** düzeltilecekler kontrol listesiyle 100 üzerinden bir güvenlik puanı, yetkili kadrosu (ve her kişinin hâlâ Discord sunucusunda olup olmadığı), kademe başına yetkili rolleri, günlük ve kişi başına yetkili etkinliği, reddedilen yetkili eylemleri ve hangi isteğe bağlı özelliklerin açık olduğunu (asla değerlerini değil) ekler. Her panel kademendeki her araç için bir başlatıcıyla biter ve kenar çubuğundaki sekmesinin adı artık **Dashboard**. Yavaş veya erişilemeyen bir kaynak sayfayı bekletmek yerine bir not gösterir.
- **Yetkili panellerinde bot sayıları**: bot 2.0.24 ile **Moderatör paneli** açık ve sahiplenilmemiş Discord biletlerini, günlük ve kategoriye göre biletleri, kapanma süresinin medyanını, honeypot yakalamalarını ve bekleyen yetkili başvurularını gösterir. **Yönetici paneli** Discord üyelerini ve kaçının çevrimiçi olduğunu, günlük arşivlenen mesajları, açık biletleri, önerileri, süren çekilişleri, seviyesi olan üyeleri, bekleyen hatırlatmaları ve özel ses odalarını gösterir. Bot yalnızca sayıları, her 5 dakikada bir, yeni bot API rotası `POST /api/v1/bot/stats`'a gönderir (bildirimiyle aynı `BOT_API_TOKEN`). Bot bunları henüz göndermediğinde veya durduğunda bir panel bunu söyler.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Üs bakımı kendini kontrol ediyor**: güncel tutmak için artık **Base upkeep**'i açman gerekmiyor. Panel, giriş yapmış her üyenin üslerinin suyunu ve jeneratör süresini yaklaşık 30 dakikada bir kendisi kontrol eder; böylece bakım kutusu açtığın anda hazırdır (anında okuma için **Refresh readings**'e bas) ve su geçmişi grafiği ziyaretlerin arasında da dolar. Bir üssün suyu veya jeneratör süresi uyarı seviyene düşerse (%10 su ve 24 saat jeneratör süresi ya da **Base plans**'taki kendi seviyelerin), Discord botu sana hangi üssün suya veya yakıta ihtiyacı olduğunu ve jeneratörün ne zaman bitmesinin beklendiğini söyleyen bir DM, kritikleşirse bir DM daha gönderir. Üs doldurulana kadar hiçbir şey tekrarlanmaz. DM'leri kapatmak için bakım kutusunda **Send me a Discord DM when water or generator runtime gets low** işaretini kaldır.
- **Discord DM ile pazar fiyat uyarıları**: **Market planner** izleme listesindeki fiyat uyarıları artık ilanları kontrol etmeni beklemiyor. Panel yaklaşık 10 dakikada bir izlenen her eşyanın en düşük satış fiyatını kontrol eder ve fiyat alt uyarına düştüğünde veya üst uyarına çıktığında Discord botu sana eşya, fiyat ve uyarınla bir DM gönderir. Her geçiş bir DM gönderir (bir sonrakinden önce fiyatın aralığına geri dönmesi gerekir) ve izlemenin bekleme süresi yine geçerlidir. Kapatmak için izleme listesinde **Send me a Discord DM when a watched price crosses my alert** işaretini kaldır.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **`/base` ile Discord'da üslerin**: botun yeni `/base` komutu her üssünün suyunu, suyun ne zaman bitmesinin beklendiğini ve jeneratör yakıtının ne zaman bittiğini **Base upkeep** ile aynı okumalardan gösterir.
- **Daha düzenli bir üst çubuk**: masaüstünde her sayfanın üstündeki çubuk artık kendi başına bir Console paneli; altındaki sayfa paneliyle aynı kenarlık, köşeler ve dolguya ve üst kenarında kısa bir kehribar vurguya sahip. Sayfanın kenar çubuğu simgesini bir karoda gösterir, kenar çubuğu bölümünü ve bulunduğun sayfayı (örneğin **World / Base Marketplace**) her sayfada aynı satır yerine o sayfanın kendi tek satırlık açıklamasıyla adlandırır ve alttaki sayfa paneli bölüm adını artık tekrarlamaz. Bayram ışıkları çubuğun alt kenarından sarkar. Ses, renkler, ⌘K, bildirimler ve hesap düğmeleri artık kenar çubuğunun kenarlığına ve mor üzerine gelme parıltısına sahip, birbirine uyan tek sıra düğme. Portal'da Quick actions bağlantıları altı çizili bağlantılar yerine sade Console düğmeleri, küçük etiketler sayfanın geri kalanıyla aynı başlık stilini kullanıyor ve **Save current settings as activity** düzen çubuğunun üstünde daha fazla nefes alıyor. Kenar çubuğunun arka planı ve kenarlığı uzun sayfalarda da sayfanın sonuna kadar uzanıyor.
- **Yılbaşı görünümü**: Noel ışıkları indirildikten sonra panel 31 Aralık'tan 2 Ocak'a kadar (ABD Doğu saati) kendiliğinden bir yılbaşı görünümüne geçer: üst çubuk boyunca altın ve şampanya renkli toplarla altın bir çelenk, altında gümüş, altın ve mor konfeti pırıltıları, çubukta sıcak altın bir parıltı ve kenar çubuğunda altın bir sürüm etiketi. Işıklar gibi tamamen CSS'tir ve yalnızca cihazın hareketlere izin verdiğinde parıldar.
- **Discord botu için sunucu ayarları**: Discord botunun sunucu bilgi paneli artık sunucunun gerçek ayarlarını izleyebiliyor. Yeni bir bot akışı, `GET /api/v1/bot/server-config` (bot token'ı, dakikada 30), bota **Server config** sayfasıyla aynı okumayı verir: sunucunun ayarları ve oyuncuların ihtiyaç duyduğu `Game.ini` / `Engine.ini` satırları; şifreler, token'lar, adresler ve portlar çıkarılmış olarak. Panelin kendisinde hiçbir şey değişmez.
- **Discord'da ve takviminde topluluk etkinlikleri**: yayınlanmış bir etkinliğin Discord gönderisinde artık **Join**, **Leave** ve **My status** düğmeleri var; üyeler doğrudan Discord'dan kaydolabilir. Join'e basmak paneldeki **Register for event** ile aynı yeri alır (aynı 100 yer ve bekleme listesi) ve gönderi kaç kişinin katıldığını ve beklediğini bir dakika içinde güncelleyerek gösterir. Etkinlik başlayınca düğmeler kaybolur. Gönderide ve **Community events**'teki her etkinlikte ayrıca **Google Calendar** ve **Apple / Outlook (.ics)** bağlantıları var, **Community events** ve **Community calendar**'da ise bir **Subscribe** satırı var: takvim akışını Google Takvim, Apple Takvim veya Outlook'a bir kez ekle, yayınlanan her etkinlik orada görünür ve güncel kalır. Akış yalnızca tarihi olan yayınlanmış etkinlikleri listeler, asla kimin kaydolduğunu değil. Kaydolan üyeler başlangıçtan önce botun hatırlatma DM'lerini almaya devam eder (`EVENT_REMINDER_MINUTES`) ve bot artık onları bir kanalda da etiketleyebilir.
- **Bir üyeyi adıyla veya karakteriyle bul, tek bir geçmişle**: Moderation altındaki **Members** sayfası artık Discord adı, oyun içi karakter adı veya Discord kullanıcı ID'siyle arama yapıyor ve her eşleşmeyi karakteri ve panelin onu en son ne zaman gördüğüyle listeliyor. Bir üyeyi açmak, en yeniden başlayarak Discord moderasyonunu (kim yapmış olursa olsun bot 2.0.24 tarafından gönderilen yasaklamalar, yasak kaldırmalar, atmalar, zaman aşımları ve AutoMod engellemeleri), panelde ona yönelik yetkili eylemlerini, yetkili notlarını ve hesabının ne zaman oluşturulduğunu kaynak başına bir filtreyle bir araya getiren tek bir geçmiş gösterir. Moderatörler denetim kaydında zaten okuyabildikleri kayıtların aynısını görür. Discord moderasyonu panele yeni bot API rotası `POST /api/v1/bot/moderation-events` üzerinden ulaşır (diğer bot rotalarıyla aynı `BOT_API_TOKEN`) ve üye başına en fazla 100 kayıt olmak üzere bir yıl saklanır.
- **Herkese açık oyuncu kartları**: **Privacy**'de artık bağlı karakterin için Solaris, PvP, oyun süresi, Processed Ice ve üs inşası sıralamalarını ve Hall of fame galibiyetlerini ve podyumlarını gösteren herkese açık bir kartı açabilirsin. Hangi bölümleri göstereceğini sen seçersin (Processed Ice ve üs inşası gizli başlar) ve kopyalayabileceğin, yenisiyle değiştirebileceğin (eskisi çalışmayı bırakır) veya istediğin zaman kapatabileceğin, tahmin edilmesi zor bir bağlantı alırsın. Discord'a veya başka bir yere yapıştırıldığında bağlantı kartın önizleme resmini gösterir. Kart asla Discord adını, üslerini veya nerede olduğunu göstermez, arama motorlarından gizlidir ve yalnızca sıralamaların zaten okuduğu rakamları gösterir; bu yüzden açmak oyun sunucusunu asla yavaşlatmaz.
- **Kendi dilinde bot DM'leri**: botun hatırlatma, bakım ve pazar uyarısı DM'leri artık panelde seçtiğin dili kullanıyor; Discord DM'de bota dilini söylemese de senin dilinde gelirler.
- **Boş kutular yerine son veriler**: oyun sunucusu yavaş olduğunda veya yanıt vermediğinde Portal, Karakter, Depo, Base Info, İlerleme, Lonca, Pazar ve Filo sayfaları artık boş bir "kullanılamıyor" kutusu yerine panelin gördüğü son verileri **Showing the last data we saw · as of** ve saatle göstermeye devam ediyor. Yine de yüklenemeyen her sayfa neyin ters gittiğini yalnızca o sayfayı yeniden yükleyen bir **Retry** düğmesiyle gösterir.
- **Telefonlarda daha kolay**: sekme sıraları (Base Info, Sıralamalar, Map view ve diğerleri) artık yana kaydırdığın tek bir satırda; açık sekme görünüme kaydırılır ve daha fazla sekmenin gizli olduğu yerde yumuşak bir solma olur. Telefon menüsü artık önce sayfaları, altında **Search** ve **Themes**'i listeliyor.
- **Fiyat eğilimleriyle tablo olarak pazar**: Pazar artık her eşyanın resmi, adı ve kalitesi, en düşük satış fiyatı, yüzde değişimle 7 günlük fiyat eğilim çizgisi, birimler ve emirler ve bir **Plan** düğmesi olan gerçek bir tablo. Panel fiyatları her 10 dakikada bir kaydeder, bu yüzden eğilimler ilk günlerde dolar; o zamana kadar bir satır **Not enough readings yet** der.
- **Portal önemli olanla açılıyor**: Portal artık bir **At a glance** satırıyla başlıyor: karakterin ve seviyesi, Solari'n, suyu veya jeneratörü ilk bitecek üs, bir sonraki Coriolis fırtınasına geri sayım ve şu an kaç oyuncunun çevrimiçi olduğu. Sabitlenmiş hedefler, widget'ların ve Quick actions altta gelir.
- **Her yerde üst çubuk başlıkları**: **Actionable inbox**, **Landsraad history**, kumarhane oyunları ve her Moderation, Administration ve Owner sayfası artık panelin geri kalanı gibi üst çubukta bölümünü, sayfa adını ve tek satırlık açıklamasını (örneğin **Moderation / Cases**) gösteriyor.
- **Açılır formlarla daha kısa araç sayfaları**: **Expeditions**'ta (yer imleri, rotalar, günlük ve kurtarma kartları) ve **Market planner**'da (eşya izleme, sepet, projeler ve kayıtlı filtreler) ekleme formları artık tek bir düğmeden açılır pencerede açılıyor ve kaydedince kapanıyor; böylece listeler önce geliyor. **Storage**, **Privacy** ve **Personal data** daha kısa girişlere sahip ve Personal data açıklaması katlanabiliyor. Pazardan bir **Plan** bağlantısı izleme formunu yine doğrudan açar.
- **Derin Çöl arazisi için net bildirim**: Derin Çöl'ün gölgeli arazisi yüklenirken harita artık **Loading Deep Desert terrain…** diyor ve tarayıcın onu çizemezse (WebGL2 yok) sessizce düz kum resmini göstermek yerine **Showing the flat map: terrain unavailable** diyor.

### Yükseltme notları

- Sahip arka ucunu kullanmak için `OWNER_DISCORD_USER_IDS`'i Discord kullanıcı ID'ne (birden fazla sahibi virgülle ayır) ve/veya `OWNER_DISCORD_ROLE_IDS`'i bir sahip rolüne ayarla. `MODERATOR_DISCORD_ROLE_IDS` ve `ADMINISTRATOR_DISCORD_ROLE_IDS` eskisi gibi çalışır; yöneticiler artık moderatör araçlarına da sahip. İki yeni sahip değişkenini görmek için 2.0.24 egg'ini Pterodactyl'e yeniden içe aktar. Bunlardan en az birini ayarlayana kadar her şey kapalı kalır.
- `HOLIDAY_THEME` artık iki görünüm arasında seçim yapıyor: `auto` (varsayılan) 1–30 Aralık arasında Noel ışıklarını, 31 Aralık–2 Ocak arasında yılbaşı görünümünü ABD Doğu saatine göre gösterir. `christmas` veya `new-year` tek bir görünümü tüm yıl boyunca zorlar, `on` zamanı gelen görünümü gösterir (sezon dışında Noel) ve `off` ikisini de kapatır. Yeni değerleri listeden seçmek için 2.0.24 egg'ini Pterodactyl'e yeniden içe aktar.
- Discord'da etkinlik kayıtları bot 2.0.24, panelde `DISCORD_BOT_TOKEN` ve `COMMUNITY_EVENTS_CHANNEL_ID` (gönderi botun token'ıyla gönderilir, böylece düğmelerini bot yanıtlar) ve panelde `BOT_API_TOKEN` ile botta eşleşen `DASHBOARD_API_TOKEN` gerektirir. Kaydolan üyeleri bir etkinlikten önce bir kanalda da etiketlemek için `EVENT_REMINDER_CHANNEL_ID`'yi o kanala ayarla (görmek için 2.0.24 egg'ini Pterodactyl'e yeniden içe aktar). Takvim akışı `https://<your dashboard>/api/v2/events/calendar.ics` adresindedir ve giriş gerektirmez.
- Üye geçmişlerinde Discord moderasyonu için bot 2.0.24'ü çalıştır ve bota **View Audit Log** iznini ver. Bu izin olmadan üye geçmişleri yalnızca panel eylemlerini ve notlarını gösterir.

## [2.0.23] - 2026-12-08

### Yeni özellikler

- **RedBlink Konsolu ile uyumlu yeni bir görünüm**: her sayfa artık RedBlink'in sunucu Konsolu ile aynı sakin, düz stili kullanıyor. Kartlar ve paneller ince kenarlıklı ve küçük köşeli düz yüzeyler, sayfa başlıkları ve bölüm başlıkları daha sade, düğmeler açık renk yazılı düz baharat turuncusu ve arka planın üst köşesinde tek bir yumuşak, sıcak parıltı var. Seçtiğiniz renkler, özel renk temaları ve tatil ışıkları geçerliliğini koruyor.
- **Kenar çubuğunda gezinme**: masaüstü ekranlarda (1280 piksel ve üzeri genişlik) panel Konsol gibi düzenleniyor. Solda tam yükseklikte bir kenar çubuğunun üstünde Arrakis Control adı ve sürüm, ardından her sayfa kendi kategorisinin büyük harfli başlığı altında (Assets, World, Community, Leaderboards, Casino ve Personal) kenarlıklı bir düğme olarak yer alıyor ve bulunduğunuz sayfa vurgulanıyor. Sayfanın üstündeki çubuk bulunduğunuz sayfanın adını gösteriyor, bildirimleri ve hesap menünüzü tutuyor ve her sayfa tek büyük bir panelde duruyor. Telefonlar ve küçük ekranlar menü çekmecesini koruyor.
- **Konsoldakine benzer canlı harita**: Hagga Havzası, Derin Çöl ve Polar Sink haritaları artık Konsolun **Live map** başlık satırı ve bir **Auto-refresh** anahtarıyla açılıyor (varsayılan olarak açık; **Refresh** düğmesine basana kadar haritayı sabit tutmak için kapatın). Bir **Map view** kutusunda üç harita arasında geçiş için düğmeler, gerçek zamanlı verinin birden fazla örneği olduğunda bir **Partition** seçici ve kaç işaretçinin görünür olduğunu, kaçının harita içinde olduğunu, yakınlaştırmayı, gerçek zamanlının açık olup olmadığını, Derin Çöl düzenini ve Coriolis geri sayımını gösteren bir **Overview** satırı var. Haritanın yanında bir **Search map** kutusu oyuncuları, üsleri ve araçları ada veya sahibe göre buluyor ve **Layers** listesi katmanları **Spice & Resources** ve **World** olarak grupluyor; her birinin bir sayısı, harita simgesi, onay kutusu ve alt türlerini göstermek için bir **+** düğmesi var. Bir grubun kutusunu işaretlemek tüm grubu tek seferde gösterir veya gizler. Haritanın üstünde **Zoom in**, **Zoom out** ve **Fit map** düğmeleri, bir yakınlaştırma kaydırıcısı ve kaydırmak için sürüklemenizi, yakınlaştırmak için fare tekerleğini kullanmanızı hatırlatan bir not var. Katman seçimleriniz her harita için saklanıyor.
- **Konsoldaki gibi harita işaretçileri ve açılır pencereler**: canlı haritalardaki her işaretçi artık Konsolun kendi simgelerini ve işaretlerini kullanıyor: aynı baharat alanı rozetleri, kaynak ve ilgi çekici yer simgeleri, satıcı ve hane temsilcisi simgeleri, oyuncu noktaları ve gerçek zamanlı işaretçiler için LIVE etiketleri. Açılır pencereyi önizlemek için bir işaretçinin üzerine gelin ya da açık kalması için tıklayın. Açılır pencere adı ve türü, mağaralar, gemi enkazları ve ticaret noktaları gibi yerler için her eşyanın resmini içeren bir **Found here** listesi, üslerin ve araçların sahibini, haritayı ve örneği, sektörü ve konumu gösteriyor; kendi üsleriniz ve araçlarınız için Holdings veya Vehicles bağlantısı da var. Kapatmak için haritaya veya **×** düğmesine tıklayın.
- **Hagga Havzası'nda bölgeler ve tehlike alanları**: **Regions** katmanı artık Hagga Havzası'nın adlandırılmış bölgelerini (Polar Sink'te zaten yaptığı gibi) Konsolun kesikli sınırları ve etiketleriyle çiziyor ve oyunun tehlike alanları (düşük ve yüksek radyasyon, davul kumu ve bataklık kumu), tek tek tehlike iğneleri yerine **Layers** içinde açıp kapatabileceğiniz gölgeli alanlar olarak çiziliyor.
- **Yeni Hagga Havzası harita görseli**: Hagga Havzası, RedBlink Konsolunun kullandığı daha yeni ve daha keskin harita görselini kullanıyor ve yakınlaştırdığınızda tüm ayrıntıları gösteriyor.
- **Tek bir Live map girişi ve Ana sayfa yok**: kenar çubuğunda beş harita bağlantısı yerine tek bir **Live map** girişi var; Hagga Havzası, Derin Çöl, Polar Sink, Arrakeen ve Harko Village arasında geçmek için haritadaki **Map view** düğmelerini kullanın. **Base Marketplace** ve **Share a base** de artık tek bir giriş; sayfanın üstünde **Browse bases** ve **Share a base** sekmeleri var. Ana sayfa kaldırıldı: paneli açtığınızda henüz giriş yapmadıysanız giriş yapmanız isteniyor, ardından doğrudan Portal'a gidiyorsunuz. Kenar çubuğundaki ve üst çubuktaki Arrakis Control adı da Portal'a götürüyor.
- **Kendi Hizmet durumu sayfamız**: HetrixTools barındırma raporu kaldırıldı. **Service status** artık panelin dakikada bir kendisinin kontrol ettiği canlı bir pano gösteriyor: oyun sunucusu, her harita sunucusu, oyun veritabanı, RabbitMQ, oyun sohbet yönlendiricisi, Director, sunucu ağ geçidi, Funcom sunucu listesi, Konsol API'si ve canlı harita akışı; ayrıca panel, Redis, Discord botu, botun veritabanı, Discord sohbet köprüsü ve müzik çalar. Her satır, hizmetin çalışır durumda, düşük performanslı, kapalı ya da kurulmamış olduğunu kısa bir nedenle söylüyor ve son 90 günün her biri için (telefonda 30) bir çubuk ve çalışma süresi oranını gösteriyor. Üstteki bir afiş durumu özetliyor ve bir **Recent status changes** listesi bir şeyin ne zaman çöktüğünü veya geri geldiğini gösteriyor. Sayfa açık olduğu sürece her dakika kendini yeniliyor.
- **Dune Docker güncellemeleri kendiliğinden kuruluyor**: RedBlink Konsolunun **Generic JSON** webhook'unu (Updates: Game update available ve Console update available) panele yönlendirin; Konsol yeni bir oyun derlemesi veya yeni bir Dune Docker sürümü bulduğunda panel, birinin Update düğmesine basmasını beklemek yerine Konsola onu hemen kurmasını söyler. Her mesaj Konsolun imzasını taşımalı, eski veya tekrarlanan mesajlar yok sayılır ve her sürüm bir kez kurulur. Bir oyun güncellemesi Konsolun yeniden başlatma kuyruğunu izler; böylece kuyruk açıkken çevrimiçi oyuncular onun geri sayımını alır.
- **Server config sayfası**: kenar çubuğundaki yeni **Server** bölümünde, sunucunun nasıl ayarlandığını birkaç dakikada bir sunucudan canlı okuyarak gösteren bir **Server config** sayfası var: kum solucanları, fırtınalar, oyuncu başına araç ve madencilik çarpanları gibi sunucu ayarları ve dayanıklılık, inşa ve depolama gibi oynanış ayarları; her biri varsayılan değeriyle ve sunucu farklıysa bir **Changed** etiketiyle. Ayarlarda arama yapabilir veya yalnızca değişenleri gösterebilirsiniz. Altlarında **Your game files**, kendi Game.ini ve Engine.ini dosyalarınızın ihtiyaç duyduğu satırları bir **Copy** düğmesiyle birebir gösteriyor. Parolalar, portlar ve diğer özel değerler asla gösterilmiyor. Changelog, Roadmap ve Service status aynı bölüme taşındı.
- **Sekmeli daha kısa bir kenar çubuğu**: ilgili sayfalar artık kenar çubuğunda tek bir giriş ve sayfalar üstte sekme olarak yer alıyor: **Base Info** (Holdings, Base upkeep, Base Storage), **Fleet** (Vehicles, Expeditions), **Rankings** (tüm lider tabloları), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile** ve **Privacy**.
- **Derin Çöl PvP bölgeleri**: Derin Çöl'deki yeni **PvP zones** katmanı PvP sıralarını (C ile I arası) açık kırmızıya, PvE sıralarını (A ve B) açık yeşile boyuyor, her birinde bir etiket var ve **Layers** içinden kapatabilirsiniz.
- **Yeni görünümde giriş sayfası**: giriş sayfası artık panelin geri kalanıyla uyumlu; karartılmış bir Hagga Havzası arka planı üzerinde ortalanmış tek bir panel, Sign in ve Sign up sekmeleri ve diğer her sayfadaki alan ve düğmelerin aynısı var.
- **Üs indirmesinden üs yedeği**: **Base Info** altındaki yeni **Base backups** sekmesi bir üs indirmesini (Konsolun Download base özelliğinden gelen `…_base_<number>.json` dosyası) gerçek bir üs yedeğine dönüştürüyor. Dosyayı yükleyin, kaç yapı parçası ve yerleştirilebilir nesne içerdiğini görün, ardından bağlı karakterinize eklemek için **Send to my base backups** düğmesine basın ya da yedek dosyasını indirin. Oyunda Solido aracını kullanmak yerine üs yedekleme aracını açın ve üssü, topladığınız bir üs gibi yerleştirin. Depo içerikleri, konteyner adları, hasar, su ve yakıt üs indirmesine dahil değildir; bu yüzden üs boş geri gelir. Günde en fazla 3 içe aktarma. Yöneticiler, **Administration → Base backup converter** altında dönüştürücüye herhangi bir canlı üsten yeni parça türleri öğretebilir ve bunu her oyun güncellemesinden sonra bir kez yapmalıdır.
- **Coriolis fırtınası aşamaları**: Portal'daki Field conditions paneli artık Derin Çöl silinmesine kadar geri sayıyor ve fırtınanın aşamalarını (6 saatlik bir Communinet uyarısı, yaklaşık 9 saatlik oluşum, yaklaşık bir saatlik zirve, ardından silinme ve sıfırlama) her zamanı kendi saat diliminizde ve mevcut aşama işaretli olarak gösteriyor; ayrıca fırtınanın neyi sildiğini ve neyin güvende kaldığını da. Canlı haritanın Coriolis kutucuğu mevcut aşamanın adını veriyor ve sefer kalkış kontrolü artık fırtınanın oluşumunu da hesaba katarak silinmeden en az 1–2 saat önce ayrılmanızı istiyor. Saatler sunucunun Konsolundan geliyor; Konsol bir döngü bildirmediğinde yerine haftalık sıfırlama (Salı 10:00 UTC, resmi Kuzey Amerika) kullanılıyor ve panel bunu belirtiyor.

### Düzeltmeler

- **Portal sayfaları yeniden hızlı açılıyor**: bir Portal sayfasına (Holdings, Upkeep, Storage, Character, Progression ve diğerleri) tıklamak, panel tüm karakterinizi Konsoldan yeniden okurken 30 saniye ile bir dakika sürebiliyordu. Sayfalar artık tıkladığınız anda bir yükleme taslağı gösteriyor, karakteriniz saklanıyor ve arka planda yenileniyor (yalnızca ilk ziyaretiniz bekliyor), loncanız her üye için her loncayı kontrol etmek yerine ortak tek bir lonca listesinden bulunuyor ve Konsoldan gelen yavaş tek bir yanıt artık bir sayfayı yaklaşık 10 saniyeden fazla bekletemiyor.
- **3D harita görünümü kaldırıldı**: 3D arazi görünümü tuhaf görünüyordu ve RedBlink Konsolunda böyle bir görünüm yok; bu yüzden her harita artık daha net olan ve daha hızlı yüklenen 2D görünümde açılıyor.
- **3D üs önizlemesi kaldırıldı**: üslerinizin 3D önizlemesi; sayfası, Bases sayfasındaki düğmesi ve kullandığı tüm 3D model dosyalarıyla birlikte kaldırıldı, eski Hagga Havzası 3D arazi dosyaları da öyle. Panel indirmesi yaklaşık 200 MB küçüldü. Bases sayfasından plan indirmeleri hâlâ çalışıyor.

### Yükseltme notları

- Sunucunuzda değiştirilecek bir şey yok. Bir haritada kaydettiğiniz katman seçimleri korunuyor.
- Botu Service status sayfasında görmek için botun, hatırlatıcılar ve lider tabloları için zaten kullandığı `DASHBOARD_URL` ve `DASHBOARD_API_TOKEN` (panelin `BOT_API_TOKEN` değeri) ayarlarına ihtiyacı var. Geçmiş, güncellemeden sonraki ilk dakikadan itibaren dolmaya başlıyor.
- Dune Docker'ın kendini güncellemesi için: panelde `DUNE_WEBHOOK_SECRET` (16+ karakter) ve `DUNE_ADMIN_PASSWORD` (Konsolun yönetici parolası; Konsol API anahtarları güncelleme başlatamaz) ayarlayın, ardından Konsolda `https://<your dashboard>/api/v2/updates/dune-docker` URL'si, aynı imzalama sırrı ve iki **Updates** olayıyla bir **Generic JSON** webhook'u ekleyin. `DUNE_AUTO_UPDATE` neyin kurulacağını seçer: `game,console` (varsayılan), `game`, `console` veya `off`. Parolanın gönderilmesi için `DUNE_API_URL` HTTPS (veya özel bir adres) olmalıdır.
- Üs yedekleri: panelin kullandığı Konsol API anahtarı, dönüştürülmüş üsleri oyunculara göndermek için **bases: import-backup** iznine, yönetici sayfasındaki **Learn from live base** için de **bases: export-backup** iznine ihtiyaç duyar.
- Sayfalar hâlâ yavaşsa panelin kullandığı Konsol API anahtarını (`DUNE_API_KEY`) kontrol edin: Konsol, oluştururken daha fazlasını seçmediyseniz her anahtara dakikada 60 istek hakkı tanır ve panelin bundan çok daha fazlasına ihtiyacı vardır. Konsolda **Settings → API keys** altında **Requests per Minute** değeri en az 3000 olan yeni bir anahtar oluşturun ve onu `DUNE_API_KEY` içine yazın.

## [2.0.22] - 2026-12-07

### Yeni özellikler

- **Daha fazla oyun görseli**: son oyun güncellemesinden 19 yeni ve 457 yenilenmiş eşya görseli; oyunun ortak bir simgeyle çizdiği eşyalar (set varyantları, renk örnekleri, sözleşmeler) artık boş bir kutu yerine o simgeyi gösteriyor. Görseller RedBlink'in konsolundan alındı.
- **Uzmanlık kilit taşları**: Karakter sayfası her uzmanlık dalını oyun simgesi ve seviyesiyle, sahip olduklarının işaretli olduğu açılır bir kilit taşı listesiyle gösteriyor.
- **Karakter sayfanda özelleştirmeler, araştırma ve donma**: yeni paneller karakterinin açtığı kozmetikleri görselleriyle ve araştırma ilerlemeni, Su disiplini sekmesini oyunun kendi kartları gibi çizerek listeliyor. Hayatta kalma bölümü artık donma yığınlarını da gösteriyor.
- **Saklanan araçlar**: araç yedeğindeki ya da kurtarma için saklanan kendi araçların, oyun erişim listelerini temizlediği için görünmüyordu. Artık Filo sayfasında hangisi olduğunu söyleyen bir rozetle, Karakter sayfasında da ne zaman kaldırıldıklarıyla görünüyorlar. Bizde görseli olmayan araçlar, örneğin Battle Tank, oyunun kendi simgesini alıyor.
- **Jeneratör yakıt kapasitesi**: mülk kartları bir üssün jeneratör yakıtını jeneratörlerinin alabileceği miktara göre gösteriyor, örneğin "250 / 998 cells". "+" işareti izotop jeneratörü gibi kapasitesi bilinmeyen bir jeneratör türü olduğu anlamına gelir; gerçek kapasite daha yüksektir.
- **Landsraad geçmişi**: portalın Landsraad panelinin altından bağlantı verilen yeni **Landsraad history** sayfası son 12 dönemi kazananı, koltuğu kimin tuttuğu, yürürlükteki ve seçilen fermanı ve her hanenin sonucunu armasıyla listeliyor; ferman havuzunda da hangisinin yürürlükte, seçilmiş, rotasyonda ya da devre dışı olduğunu gösteriyor. Portalın Landsraad paneli de hane armalarını ve ferman görsellerini gösteriyor.
- **Gerçekten açılan advent takvimi kapıları**: her kapı artık numarasının etrafında bir çelenk ve pirinç bir topuzu olan küçük ahşap bir kapı gibi görünüyor ve bugünün kapıları sen açana kadar parlıyor. Bir kapıya dokun, menteşesi üzerinde altın bir parıltıyla açılıp hediyeyi göstersin; böylece arkasında ne olduğu açana kadar sürpriz kalır. Henüz açılmayan kapılar buzla kaplı ve açılacakları günü gösteriyor, geri sayım çevirmeli saat kartlarında duruyor ve şeker kamışı desenli bir çubuk kaç hediye aldığını gösteriyor. Hareketi azaltmayı tercih edenler kapının açılması yerine yumuşak bir solma görür.

### Düzeltmeler

- **Ulaşan advent hediyeleri artık “Kontrol ediliyor” demiyor**: envanterine ulaşan hediyeler, oyun sunucusunun yanıtı teslimatı panelin beklediği biçimde kanıtlamadığı için hâlâ “Kontrol ediliyor” gösterebiliyordu. Panel artık sen oyundayken eşyayı verdiğinde oyun sunucusunun kendi kontrolünü de kabul ediyor; bir yanıt yine de kanıtlamazsa eşyayı envanterinde yeniden sayıyor ve oradaysa hediyeyi teslim edildi olarak işaretliyor. Hâlâ onaylanamayan bir hediye **Henüz onaylanmadı** ve bir **Aldım** düğmesi gösteriyor, böylece ulaşan bir hediyeyi kendin işaretleyebilirsin (her iki durumda da hiçbir şey iki kez gönderilmez). Ayrıca hediyeler, çıkış yaparken veya harita değiştirirken çevrimiçi listeden kaybolman yerine oyun seni tamamen çevrimdışı gösterene kadar bekliyor.

### Yükseltme notları

- Yeni veriler Aralık 2026 veya sonrası bir RedBlink konsolu (v1.4.75 veya üstü) gerektirir. Daha eski bir konsolda bu paneller verilerin kullanılamadığını söyler ve geri kalan her şey eskisi gibi çalışır. Landsraad geçmişi, konsol API anahtarında zaten bulunan `landsraad:read` kapsamını kullanır.

## [2.0.21] - 2026-12-07

### Yeni özellikler

- **Her sayfada daha taze, daha modern bir görünüm**: Her sayfa tek bir uygulama gibi hissettirsin diye panelin tamamı bir tasarım elden geçirmesinden geçti. Kartlar ve paneller daha yumuşak yuvarlak köşelere, daha hafif kenarlıklara ve katmanlı derinliğe sahip, sayfa başlıkları altında solan kehribar bir çizgiyle daha büyük, ve düğmeler, metin kutuları, açılır menüler ve sekmeler içine tıkladığında yumuşak bir parıltıyla aynı yuvarlak şekli paylaşıyor. Lider tabloları ve diğer tablolar daha sakin sütun başlıklarına, düzgün sayı sütunlarına ve imlecin altındaki satırda vurguya sahip, ilerleme çubukları yuvarlatıldı, durum rozetleri renklendirildi ve bildirimlerde ağır bir kenar yerine ince renkli bir çubuk var. Üst çubuğun menü düğmeleri ve açılır menüleri de uyumlu şekilde yuvarlatıldı. Telefonlarda sayfalar ekran genişliğini biraz daha fazla kullanıyor ve kartlar aynı yuvarlak stili koruyor. Arrakis'in sıcak kum ve koyu renkleri ve yılbaşı ışıkları olduğu gibi kalıyor.

### Düzeltmeler

- **Portal son ziyaretin değil bugünün dünyasını gösteriyor**: Sakin bir dönemden sonra portalın ilk yüklemesi, birinin onu en son açtığı zamanki okumayı gösteriyordu, bazen saatlerce eski, bu yüzden etkinlik ısı haritası "(eski)" diyor, geri sayımlar yanlış oluyor ve **Oyuncu bağlılığı** çubuğu harita değiştirene kadar kullanılamadığını söylüyordu. İki dakikadan eski bir okuma artık hiç gösterilmiyor: sayfa yenisi için birkaç saniye bekliyor. Bağlılık sayımı sayfa sunulurken okunuyor, böylece çubuk ilk sayım gelir gelmez görünüyor, ve Coriolis ile Landsraad geri sayımları sayfa açık kaldıkça işlemeye devam ediyor. İlk bağlılık sayımı başarısız olursa her ziyarette değil beş dakika sonra yeniden deneniyor ve panel günlüğü nedenini söylüyor.
- **Daha derli toplu Landsraad paneli**: Portaldaki Landsraad paneli portalın geri kalanıyla uyumlu olacak şekilde yeniden yapıldı ve telefonlarda daha iyi okunuyor. Başlığın yanında dönem geri sayımını, her tarafın kazandığı haneleri kazanılmış ve kararsız haneler için ince bir çubukla, koltuğu hangi Hanenin tuttuğunu, yürürlükteki ve bir sonraki kararnameyi, dönemin senin yerel saatinle ne zaman bittiğini ve panodaki her hanenin kazananı ya da ne kadar yakın olduğuyla açılır bir listesini gösteriyor. Atreides, tarafsız ve Harkonnen renkleri portalın kum ve baharat renkleriyle uyumlu olacak şekilde yumuşatıldı, her tarafın sayısı, adı ve payı kendi satırında yer alıyor ki hiçbir şey çirkin biçimde kaymasın, ve çubuk kaç karakterin ne zaman sayıldığını söylüyor. Portalın başka yerlerinde küçük düzeltmeler: "1 bases" yerine "1 üs" ve "1 araç", ve Exchange kartı eşya sayısı bildirilmediğinde artık tire göstermiyor.
- **Haftalık ödüller artık "Bir yönetici bekleniyor" durumunda takılı kalmıyor**: Oyun sunucusu haftalık bir Solaris ya da zindan koşuları ödülü ödemesini onaylamadığında ödül bir yönetici bekliyor olarak gösteriliyordu, ama bir yöneticinin bununla ilgili bir şey yapabileceği bir ekran yoktu, bu yüzden takılı kalıyordu. Yöneticilerin artık Yönetim altında **Haftalık ödül ödemeleri** (`/admin/prizes`) var; burada onaylanmamış her ödül kazananı, haftası, ödemeden hemen önceki Solaris bakiyesi ve şimdiki bakiyesiyle listeleniyor ve bakiyenin ödül kadar artıp artmadığı söyleniyor. Console'u kontrol ettikten sonra ödülü **ödendi** (hiçbir şey yeniden gönderilmez ve ödül yine kazananın haftalık Solaris kazancına sayılmaz) ya da **ödenmedi** (kazanan bir sonraki çevrimdışı olduğunda otomatik olarak yeniden ödenir) olarak işaretle. Her karar olağan yönetici onayını ve bir gerekçeyi gerektirir ve denetim günlüğünde tutulur. Bu sürümden itibaren ödemeler gönderilmeden önceki bakiyeyi hatırlar; eskileri "Kaydedilmedi" gösterir.
- **Ödenen ödüller ödenmiş olarak tanınıyor**: Oyun sunucusunun bir Solaris ödemesine verdiği yanıt okunamadığında ya da yeni bakiyeyi göstermediğinde (ya da hiç gelmediğinde), panel artık vazgeçmeden önce kazananın bakiyesini yeniden okuyor. Bakiye ödemeden sonra beklenen bakiyeyle tam olarak aynıysa ödeme yapılmış sayılıyor, böylece gerçekten ulaşan bir ödül bir yönetici beklemek yerine kendiliğinden ödendi olarak işaretleniyor. Bu, kumarhane yatırma ve çekme işlemleri için de geçerli. Hiçbir şey asla iki kez gönderilmiyor, oyunun çevrimiçi bildirdiği bir oyuncu yine bir yöneticiye bırakılıyor ve konsol günlüğü artık neyin eşleşmediğini söylüyor.
- **Ödüller kazanan gerçekten çevrimdışı olana kadar bekliyor**: Oyun sunucusu üç durum biliyor, Offline, Logging out ve Online, ve çevrimiçi oyuncular listesi yalnızca Online olanları gösteriyor. Oturumu kapatmakta olan ya da haritalar arasında yolculuk eden bir kazanan bu listede yoktu ve o anda ödeme alıyordu, ardından oyun sunucusunun yanıtı çevrimdışı olmadığını söylüyordu, bu yüzden ödül ulaşmış olsa da bir yöneticiye bırakılıyordu. Panel artık ödemeden önce kazananı doğrudan oyun sunucusuna soruyor ve yalnızca Offline olduğunda ödüyor.

## [2.0.20] - 2026-12-06

### Yeni özellikler

- **Pterodactyl egg'i kendini günceller**: `PTERODACTYL_URL` ve bir uygulama API anahtarıyla (`PTERODACTYL_APPLICATION_KEY`) her yeni sürüm artık yalnızca sunucunun başlatma komutunu ve Docker imajını değil, panelin egg'ini de günceller. Yeni ayarlar varsayılan değerleriyle Startup sekmesinde görünür, değişen açıklamalar, varsayılanlar ve kurallar yenilenir, artık olmayan ayarlar kaldırılır, kurulum betiği ve imajlar sürümü izler; egg'in açıklaması karşılık geldiği sürümü gösterir ve önceden ayarlanan değerler asla değişmez. Pelican panellerinde bunu doğrudan API yapar (anahtara Eggs okuma ve yazma izni ver). Pterodactyl'in API'si egg düzenleyemez; bu yüzden orada güncelleme yönetim alanına `PTERODACTYL_ADMIN_USER` ve `PTERODACTYL_ADMIN_PASSWORD` ile giriş yapar (hesap iki adımlı doğrulama kullanıyorsa `PTERODACTYL_ADMIN_TOTP_SECRET` ile birlikte), yeni egg'i içe aktarır, kontrol eder ve çıkış yapar; panelin reCAPTCHA'sı kapalı olmalıdır. Yönetici girişi olmadan yeni egg `.arrakis/pterodactyl-egg.json` olarak kaydedilir ve konsol her sürümde bir kez neyin farklı olduğunu söyler. Yalnızca panelin kendi egg'i değiştirilir, başarısız bir giriş en erken 6 saat sonra yeniden denenir ve `PTERODACTYL_EGG_SYNC=false` egg'e dokunmaz.
- **Her ayar panelde**: egg'in her değişkeni artık sunucunun Startup sekmesinde görünür ve düzenlenebilir; önceden yalnızca panel yöneticisinin görebildiği sırlar da dahil. Egg ayrıca `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` ve `ARRAKIS_ENV_MIGRATE` ayarlarını da sunar. Sunucuda Startup erişimi olan herkes sırları okuyabilir, bu yüzden bu erişimi yalnızca güvendiğin kişilere ver.
- **İşlenmiş buz sıralaması**: Sıralamalar altındaki yeni **İşlenmiş buz** sayfası karakterleri üzerlerinde taşıdıkları artı sahip oldukları üslerde depoladıkları işlenmiş buza göre sıralar; her satırda dağılım ve bir arama kutusu vardır. Ortak sahipli bir üs yalnızca sahibine sayılır ve oyun konsolu herkes için en fazla on dakikada bir okunur.
- **En iyi üs inşaatçıları**: Sıralamalar altındaki yeni **İnşaatçılar** sayfası karakterleri sahip oldukları üslerdeki yapı parçalarına, ardından yerleştirilen nesnelere göre sıralar; her birinin üs sayısını ve bir arama kutusunu gösterir. Oyun konsolu okumasını İşlenmiş buz sayfasıyla paylaşır.
- **Atreides ile Harkonnen çubuğu**: portaldaki Landsraad paneli artık sunucunun oyuncularının Haneler arasında nasıl bölündüğünü tek bir çubukta gösteriyor; solda yeşil Atreides, ortada beyaz tarafsızlar, sağda kırmızı Harkonnen, her birinin sayısı ve payıyla. Console'un oyuncu listesi kimin hangi Haneye katıldığını söylemez, bu yüzden her karakter daha çok hizip itibarına sahip olduğu Haneye sayılır; itibarı yoksa ya da ikisinde eşitse tarafsızdır. Tek bir sayım herkese hizmet eder ve en fazla 15 dakikada bir yenilenir. Botun yeni `/factions` komutu aynı sayıları `GET /api/v1/bot/factions` üzerinden okur.

### Yükseltme notları

- Pterodactyl'de yeni yönetici girişi ayarlarının oluşması için 2.0.20 egg'ini bir kez elle içe aktar (Admin → Nests → egg → Update Egg), sonra bunları doldur. Bundan sonra egg, güncellemeden sonraki ilk sunucu yeniden başlatmasından itibaren her sürümü kendiliğinden izler.

## [2.0.19] - 2026-12-06

### Yeni özellikler

- **Daha düzenli gezinme çubuğu**: üst çubuk on bir girişten sekize indi: **Ana sayfa**, **Portal**, **Varlıklar**, **Dünya**, **Topluluk**, **Sıralamalar**, **Kumarhane** ve **Kişisel**. **Varlıklar** üslerini (mülkler, bakım, depo, 3D önizleme) ve filonu içerir; **Dünya**, Polar Sink dahil tüm canlı haritaları Pazar ve Üs pazarının yanında toplar; **Topluluk**; Loncalar, Sohbet ve yardım, Etkinlikler ve sezonlar ile Haberler ve durum olarak gruplandı; Solaris, zindan, PvP ve oyun süresi sıralamaları ile Şöhret salonu kendi **Sıralamalar** menüsüne kavuştu; **Kişisel** artık karakterin ve ilerlemenle başlıyor. Her sayfa yine çubuktan tek tık uzakta, her menü yalnızca grupları kadar geniş ve sayfaların kendi simgeleri var, böylece ayırt etmek daha kolay. Telefonda menü her bölümü dokunarak açılan bir satıra katlar ve bulunduğun sayfanın bölümü açık gelir. Panelin tüm dillerine çevrildi.

## [2.0.18] - 2026-12-05

### Yeni özellikler

- **PvP lider tablosu**: Topluluk altındaki yeni **PvP** sayfası oyuncuları, oyun konsolunun kaydettiği savaş geçmişine göre (Karakter sayfasıyla aynı sayılar) önce PvP öldürmelerine, sonra en az ölüme göre sıralar ve her oyuncunun ölümlerini ve K/D oranını gösterir. Yalnızca oyuncular arasındaki dövüşler sayılır; fırtına, kum solucanı ya da düşme kaynaklı ölümler asla sayılmaz ve hiç PvP dövüşüne girmemiş oyuncular listelenmez. Ayrıca son oyuncu öldürmelerini ve konsolun ne zamandan beri kayıt tuttuğunu gösterir. Dakikada bir yapılan ortak tek bir okuma tüm ziyaretçilere hizmet eder. Botun yeni `/leaderboard pvp` komutu ve canlı PvP gönderisi aynı sıralamayı kullanır. Panelin tüm dillerine çevrildi.
- **Şöhretler Salonu**: Topluluk altındaki yeni **Şöhretler Salonu** sayfası, son sekiz haftanın her haftalık Solaris yarışının ve zindan koşusu yarışının kürsüsünü ve en çok haftalık galibiyeti olan karakterleri gösterir. Kayıtlı haftalık sonuçları okur, bu yüzden oyun sunucusuna yük olmaz. Botun yeni `/leaderboard halloffame` komutu da aynı sonuçları kullanır.
- **Sıralamalarda oyuncu bul**: **PvP** ve **Oynama süresi** sayfalarında bir arama kutusu var. Yalnızca eşleşen satırları gerçek sıralarıyla görmek için bir karakter adının bir kısmını yaz; büyük-küçük harf ve aksanlar önemli değil, sonuç da paylaşılabilir bir bağlantı.
- **RSS ile sürüm notları**: Değişiklik günlüğünde artık bir **RSS akışı** bağlantısı var; panel için bir, bot için bir akış (`/changelog/feed.xml` ve `/changelog/feed.xml?project=bot`) bulunur, böylece akış okuyucular ve Discord akış botları yeni sürümleri takip edebilir.
- **Kumarhaneye Solaris yatırmak daha kolay**: cüzdandaki **Yatır ve çek** kutusu artık başlamadan önce her şeyi kontrol ediyor. Oyun karakterinin bağlı olup olmadığını ve oyundan çıkış yapıp yapmadığını (**Tekrar kontrol et** düğmesiyle), karakterinde ve kumarhane cüzdanında ne kadar Solaris olduğunu gösterir. Yatır ve Çek iki büyük düğme oldu, hızlı tutarlar (1.000, 10.000, 100.000 ve **Tümü**) kutuyu tek dokunuşla doldurur ve sahip olduğundan büyük bir tutar onaylamadan önce yakalanır. Kumarhane lobisinde seni doğrudan oraya götüren bir **Solaris yatır** düğmesi var.

## [2.0.17] - 2026-12-04

### Yeni özellikler

- **Oynama süresi lider tablosu**: Topluluk altındaki yeni **Oynama süresi** sayfası her karakteri, Karakter sayfasının gösterdiği aynı değer olan toplam oynama süresine göre, Solaris ve zindan tablolarının yanında, sayfa başına elli tane olacak şekilde sıralar. Console'dan her beş dakikada bir yenilenir ve tüm ziyaretçiler tarafından paylaşılır; bu yüzden açmak oyun sunucusuna ek bir yük getirmez. Botun yeni `/leaderboard playtime` komutu ve canlı oynama süresi gönderisi aynı sıralamayı kullanır. Panelin tüm dillerine çevrildi.

## [2.0.16] - 2026-12-04

### Yeni özellikler

- **Haftalık Solaris yarışı oyuncuları her 30 saniyede bir kontrol ediyor**: oyunda olan herkesin Solaris'i, 10 dakikalık tam güncellemelerin arasında her 30 saniyede bir yeniden okunur; böylece **Bu hafta** sıralaması ve Solaris lider tablosu çevrimiçi oyuncuların kazandıklarına yetişir. Bankadaki Solaris, üzerinde taşıdığın ya da üslerinde sakladığın paralarla tamamen aynı sayılır ve haftalık tablo artık kazancın yanında her karakterin bankada, üzerinde ve üs deposunda ne tuttuğunu gösterir. Bir an okunamayan karakter artık haftadan düşmek yerine yerini korur. `SOLARIS_LIVE_SECONDS` sıklığı değiştirir (en az 30) ve `0` kapatır; yalnızca çevrimiçi karakterler okunur, bu yüzden maliyet kaç kişinin oynadığına göre değişir.
- **Daha fazla karakter istatistiği**: Karakter sayfasında sağlık, su, baharat bağımlılığı, sıcak bitkinliği (**Güneş çarpması** etiketiyle) ve oyun kaydetmeye başladığında oyun güncellemesi 1.6.0'daki soğuk çubuğu ile donma evresini gösteren yeni bir **Hayatta kalma** paneli var. Yeni **Savaş ve etkinlik** paneli, Console'un kaydettiği savaş geçmişine göre PvP öldürmelerini, PvP ölümlerini ve K/D oranını, zindan koşularını, toplam oynama süreni ve taşıdığın İşlenmiş buzu gösterir.
- **Derin Çöl 2D açılıyor ve arazisini hatırlıyor**: Derin Çöl haritası artık 3D sahneden çok daha hızlı gelen düz haritada açılıyor (**3D harita** düğmesi hâlâ bir tık uzakta). Arazi bir kez çizildikten sonra tarayıcın mevcut Coriolis düzeni için onun bir görüntüsünü saklar ve bir sonraki ziyaretinde canlı arazi altta yüklenirken onu hemen gösterir. Arazi dosyalarının kendisi de artık her saat yeniden indirilmek yerine bir sürüm onları değiştirene kadar tarayıcında tutulur.
- **Telefonlarda Derin Çöl arazisi**: Derin Çöl'ün düz arazisi artık grafik yongası masaüstü doku biçimlerini desteklemeyen telefon ve tabletlerde de çiziliyor, "EXT_texture_compression_bptc is not available" hatasıyla başarısız olmuyor. Bu cihazlar aynı dokuları sıkıştırılmamış olarak indirir (bir kereye mahsus yaklaşık 3 MB fazla).

### Düzeltmeler

- **Daha anlaşılır lonca sohbeti hataları**: aracı (broker) bir lonca sohbeti mesajını reddettiğinde, genellikle panelin broker kullanıcısı henüz `chat.guild.*` üzerine yazamadığı için, günlük artık bunu söylüyor ve lonca kanalını adıyla belirtiyor, örneğin `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. Önceden suçu hiçbir ilgisi olmayan "checking chat.map" üzerine atıyordu. Mesaj ayrıca "bilinmiyor" yerine hemen **başarısız** olarak görünüyor ve zaten hayır demiş bir aracıya arka arkaya üç kez gönderilmiyor.
- **Lonca sohbeti bir mesajın neden kimseye ulaşmadığını söylüyor**: RabbitMQ, loncanın hiçbir üyesi oyunda çevrimiçi değilken lonca sohbeti mesajını geri gönderir, çünkü o loncanın kanalını dinleyen kimse yoktur. Panel artık düz bir "gönderilemedi" yerine "Loncadan kimse onu almak için oyunda çevrimiçi değil" diyor, bunu günlüğe yazıyor ve yeniden başlatmadan sonraki ilk lonca mesajı başarısız olmak yerine bağlantıyı biraz bekliyor.
- **Daha sessiz konsol**: güncelleme denetleyicisi artık her kontrolde "Up to date" yazmıyor. Bunu panel başlarken bir kez, sonra yalnızca sürüm değiştiğinde söylüyor; bulunan güncellemeler, kurulumlar ve başarısız kontroller görünmeye devam ediyor. Botun her dakika okuduğu hatırlatıcı akışı da artık beş dakikada bir `GET /api/v1/bot/reminders → 200` satırı yazmıyor; bu satır `LOG_LEVEL=DEBUG` ile görünüyor ve başarısız istekler yine bir uyarı yazıyor.
- **Her yerde daha hızlı sayfalar**: canlı bir harita açmak, panel sunucusunun bir önbellek etiketi hesaplamak için her harita görüntüsünü ve arazi dosyasını metne çevirmesine yol açıyor, bu da sunucunun tamamını dosya başına yaklaşık çeyrek saniye donduruyordu. Derin Çöl'ü açan tek bir kişi diğer tüm sayfaları birkaç saniye bekletiyordu. Dosyalar artık olduğu gibi gönderiliyor ve bir dosyaya zaten sahip olan tarayıcı tüm dosya yerine hızlı bir "değişmedi" yanıtı alıyor.
- **Çok daha küçük haritalar**: sığdırılmış bir Hagga Basin ya da Derin Çöl haritası artık toplam 23 MB tutan dört harita karosu yerine tek bir 0,5 MB'lık görüntü yüklüyor; tam ayrıntılı karolar yalnızca onlara ihtiyaç duyacak kadar yakınlaştırdığında yükleniyor ve çizilen Derin Çöl arazisinin arkasında asla yüklenmiyor. 3D sahne de küçük görüntüyü kullanıyor. Derin Çöl'e ilk ziyaret yaklaşık 33 MB'tan yaklaşık 10 MB'a indi, sonraki ziyaretler tarayıcının önbelleğinden geliyor.
- **Daha hafif yazı tipleri**: sitenin iki yazı tipi artık sıkıştırılmış (WOFF2) gönderiliyor, ilk ziyarette 830 KB yerine 260 KB.
- **Discord'u beklemek yok**: oturum açman her 30 dakikada bir Discord ile yeniden kontrol ediliyor. Oturumun hâlâ tolerans süresinin rahatça içindeyken, bir sayfa artık bu yanıtı en fazla 1,5 saniye bekleyip devam ediyor, Discord ne kadar sürerse o kadar beklemiyor. Portalın dünya özeti de yenisi yüklenirken son okumadan gösteriliyor, ziyaretçiyi her 30 saniyede bir onu beklemeye zorlamıyor.

## [2.0.15] - 2026-12-04

### Yeni özellikler

- **Canlı sohbette lonca sohbeti**: bağlı karakteri olan üyeler artık canlı sohbet seçicisinde loncalarının sohbetini **Lonca sohbeti · <lonca adı>** adıyla görüyor. Loncanızın oyunda yazdıklarını harita sohbetindeki gibi geçmiş, arama ve sessize alma ile görürsünüz ve yanıt verebilirsiniz: mesajınız oyunda loncadaki herkese ulaşır. Oyunda lonca ve grup sohbeti aynı kanaldır, bu yüzden ikisini de kapsar. Bir loncanın sohbetini yalnızca üyeleri görür: panel karakterinizi Console'daki lonca listesinde kontrol eder, sohbet açıkken her dakika yeniden kontrol eder ve kontrol edemediğinde hiçbir şey göstermez. Varsayılan olarak kapalı: `CHAT_GUILD_ENABLED=true` ayarlayın. Broker kullanıcısının `chat.intercept` üzerinde okuma ve `chat.guild.*` üzerinde yazma iznine ihtiyacı var (canlı sohbet kılavuzuna bakın). Bu, yol haritasındaki #27 maddesini tamamlıyor.
- **Üst bilgide sürüm**: Arrakis Control logosunun yanındaki küçük rozet artık yalnızca "V2" yerine çalışan panel sürümünü, örneğin **v2.0.15**, gösteriyor; böylece bir güncellemenin gelip gelmediğini bir bakışta görürsünüz. "Panel sürümü" ve numarayı okumak için üzerine gelin.
- **Discord için çevrilmiş sürüm notları**: değişiklik günlüğü API'si `?lang=` (herhangi bir panel dili) alır ve her sürümün çevrilmiş notlarını İngilizce notların yanında döndürür; böylece botun değişiklik günlüğü gönderilerindeki **Çevir** düğmesi üyelere notları kendi dillerinde gösterebilir. Çeviriler `docs/changelog/translations/<language>/bot.md` ve `dashboard.md` dosyalarında, İngilizce notlarla aynı biçimdedir. İngilizce notlarla madde madde artık eşleşmeyen bir çeviri güncellenene kadar kullanılmaz, `?lang=` olmadan da API tam olarak eskisi gibi yanıt verir.
- **Discord'umuza katılın**: giriş sayfası ve oturum açma sayfası artık topluluk Discord'una bağlantı veriyor, [discord.gg/crimsonskies](https://discord.gg/crimsonskies); oturum açma henüz sunucuda olmadığınız için sizi reddettiğinde mesaj doğrudan davete götürür. `DISCORD_INVITE_URL` bağlantıyı değiştirir (bir `discord.gg` veya `discord.com/invite` adresi), `off` ise gizler.

## [2.0.14] - 2026-12-03

### Yeni özellikler

- **Noel advent takvimi**: Topluluk altındaki yeni **Advent takvimi** sayfasında 1 Aralık'tan Noel gününe kadar her gün için bir tane olmak üzere 25 kapı var ve her birinin arkasında ücretsiz bir oyun içi eşya bulunuyor; başta su bardakları ve sağlık kitlerinden Plastanyum Külçeleri'ne, Noel arifesinde Baharatlı Likör'e ve Noel gününde **The Emperor's Wings Mk6**'ya kadar. Her gün ABD Doğu saatiyle gece 12'de yeni bir kapı açılır, bir sonrakine geri sayım gösterilir ve kaçırdığınız kapılar Aralık sonuna kadar açık kalır. **Hediyeyi al** düğmesine istediğiniz zaman, oynarken bile basın: eşya, oyundan çıkıştan bir iki dakika sonra bağlı karakterinize eklenir. Her oyuncu için kapı başına bir hediye.
- **Noel görünümü**: 1 Aralık'tan Yılbaşı'na kadar üst çubuk boyunca parıldayan ışıklar asılır ve çubuk biraz kırmızı ve yeşile bürünür. Cihazınız daha az hareket istediğinde ışıklar sabit kalır.
- **10 dil daha**: İngilizce, Almanca ve Fransızcanın yanında artık alt bilgideki dil menüsünden Çince (basitleştirilmiş veya geleneksel), İtalyanca, Japonca, Korece, Lehçe, Portekizce (Brezilya), Rusça, İspanyolca veya Türkçe seçebilirsiniz. Her sayfa, menüler ve giriş sayfası çevrildi; tarihler ve sayılar da dilinize uyar. İlk ziyaretinizde panel, tarayıcınızın dili bunlardan biriyse onu seçer. Discord'un diğer dilleri sonraki sürümlerde gelecek.
- **Polar Sink haritası**: 1.6.0 güncellemesinin donmuş güneyi, Haritalar altında kendi canlı haritasına sahip; seviyenin harita görseli, **Buz Sahanlığı** katmanı (buzun altını görmek için kapatın) ve **Bölgeler** Buz Örtüsü, Kutup Tundrası ve Shakkad'ın İmtiyazı ile. Kutup mağaraları, Facility zindanı, ısı kaynakları ve yeni Buzul Buzu, Kurtarılmış Plastik ve Işınlanmış Parçalar kaynakları oyun simgeleriyle gösterilir. Düz bir haritadır; 3B görünüm Hagga Basin ve Derin Çöl'de kalır.
- **1.6.0 eşya görselleri**: 1.6.0 güncellemesinden 408 yeni eşya görseli ve çizimi değişen 49 mevcut görsel; böylece depo, araçlar ve pazar yeni teçhizatı gösterir.
- **Daha net Derin Çöl arazisi**: düz Derin Çöl haritası daha yeni bir işleyiciyle çiziliyor. Kayalar oyunun kendi dokularıyla boyanıp kendi normalleriyle aydınlatılıyor, uçurumlardaki yarıklar kapatıldı, kalkan duvarları ve harita kenarının ötesindeki kum çiziliyor ve küçük parçalar daha hızlı yükleniyor. Yeni **Yükseklik Eğrileri** katmanı, tek başına gölgelendirmenin yukarıdan gösteremediği yükseklik değişimlerini işaretler.
- **Daha hızlı otomatik güncellemeler**: güncelleme denetleyicisi artık GitHub'ı 2 dakikada bir kontrol ediyor (`AUTO_UPDATE_INTERVAL_MINUTES`, `AUTO_UPDATE_INTERVAL_HOURS` ayarının yerini alır; yenisi ayarlanmadıkça eski ayar çalışmaya devam eder). `AUTO_UPDATE_GITHUB_TOKEN` olmadan en fazla 5 dakikada bir kontrol eder, çünkü GitHub sunucu başına saatte yalnızca 60 anonim isteğe izin verir; token ile değişmemiş bir yanıtın maliyeti yoktur. GitHub sınırına ulaşıldığında tekrar sormak yerine GitHub'ın sıfırlama zamanını bekler. `/api/v2/updates/github` üzerindeki sürüm webhook'u ile yeni bir sürüm artık 30 yerine yaklaşık 10 saniyede kurulur.
- **Güncellemeler için Pterodactyl panel desteği**: `PTERODACTYL_URL` ve bir uygulama API anahtarıyla (`PTERODACTYL_APPLICATION_KEY`, Servers okuma ve yazma), denetleyici sunucunun başlatma komutunu ve Docker imajını kurduğu her sürümün egg'iyle uyumlu tutar, hiçbir ayara dokunmaz. Bir istemci API anahtarıyla (`PTERODACTYL_CLIENT_KEY`) değişikliğin geçerli olması için sunucuyu bir kez de yeniden başlatır. Daha yeni bir egg'in eklediği değişkenler konsolda adlarıyla belirtilir, çünkü Pterodactyl egg'leri API üzerinden düzenleyemez. Panelin kendisi bu anahtarları asla görmez.

### Düzeltmeler

- **Doğru Derin Çöl sektörleri**: sektör ızgarası ve her sektör etiketi artık oyunun kendi çizdiği hücreleri kullanıyor (yaklaşık 269.650 x 269.217 birim). Eski 250.000 birimlik kareler, merkezden biraz uzaktaki her şeyi haritada, seferlerde ve yol noktası bağlantılarında yanlış sektöre koyuyordu.
- **Araçlar kendi haritalarında kalır**: her harita artık yalnızca kaydında o haritanın adı geçen araçları gösterir, böylece Derin Çöl'deki bir araç artık Hagga Basin'de görünmez.
- **Yeni işaretçi türleri kendi gösterge satırını alır**: harita göstergesi, yalnızca zaten bildiği türleri değil, oyunun sonradan eklediği türler de dahil olmak üzere mevcut okumadaki her işaretçi türünü listeler.

### Yükseltme notları

- Advent takvimi eşyaları sezon ödülleri gibi Console üzerinden teslim eder, bu yüzden oyuncular için yazma erişimine sahip `DUNE_API_KEY` gerekir. O olmadan talepler saklanır ve teslimat kurulduğunda eşyalar ulaşır. `ADVENT_CALENDAR=false` takvimi kapatır, `HOLIDAY_THEME` (`auto`, `on` veya `off`) Noel görünümünü kontrol eder.
- Polar Sink, 1.6.0 güncellemesini bilen bir Console gerektirir. Daha eski bir Console bu sayfada "Polar Sink needs a Console updated for game update 1.6.0" gösterir ve başka hiçbir şey değişmez. Konumlar 1.6.0 test istemcisinden alındı ve gerçek bir 1.6.0 sunucusunda doğrulanması gerekiyor.
- Yeni arazi, önceki gibi WebGL2 ve BC7 doku desteği olan bir tarayıcı gerektirir; aksi halde düz harita görseli gösterilir. Bir kez yaklaşık 12 MB indirir ve önbellekte tutar; bir Coriolis sıfırlaması yalnızca yaklaşık 0,25 MB'ı yeniden indirir.
- Panel egg'i artık `ghcr.io/pterodactyl/yolks:nodejs_22` yerine `ghcr.io/ptero-eggs/yolks:nodejs_22` imajını (Node.js 22, bakımı yapılan Pterodactyl egg'leri projesinden) kullanıyor. Yeni egg'i içe aktarın; eski imajdaki sunucular çalışmaya devam eder ve panel entegrasyonu kuruluysa denetleyici onları geçirip bir kez yeniden başlatır. Aksi halde imajı sunucunun Startup sekmesinden değiştirin.
- 2 dakikalık güncelleme kontrolleri için iki uygulamanın da yeni egg'ini içe aktarın (`AUTO_UPDATE_INTERVAL_HOURS` yerine `AUTO_UPDATE_INTERVAL_MINUTES` kullanır) ve `AUTO_UPDATE_GITHUB_TOKEN` ayarlayın (izinsiz bir fine-grained token yeterlidir). Yeni denetleyici bu güncellemeden sonraki ilk yeniden başlatmada devreye girer.

## [2.0.13] - 2026-12-02

### Yeni özellikler

- **Ödüllü haftalık zindan yarışı**: zindan sıralamasında yeni bir **Bu hafta** sekmesi var. Hafta içinde (pazartesiden pazartesiye, UTC) temizlediğiniz her zindan, hangi zorlukta olursa olsun gruptaki her karakter için bir koşu sayılır. En çok koşu kazanır; eşitlikte oraya ilk ulaşan önde yer alır. Geçen haftanın kazananları ödülleriyle gösterilir ve ödüller Solaris olarak ödenir. Tutarları `DUNGEON_WEEKLY_PRIZES` ile ayarlayın, örneğin `500000,250000,100000`.
- **Üssünüzdeki paralar sayılır**: Solaris sıralaması artık sahip olduğunuz üslerde saklanan Solaris paralarını yeni bir **Üslerde** sütununda toplamınıza ekler. Paraları cebinizle üssünüz arasında taşımak artık haftalık kazanç veya kayıp sayılmaz. Ortak üsler yalnızca sahibi için sayılır, böylece hiçbir şey iki kez sayılmaz.

### Düzeltmeler

- **Haftalık ödüller otomatik ödenir**: kazananların artık bir **Ödülü al** düğmesi aramasına gerek yok. Bir hafta kapandığında, her kazananın ödülünün tamamı oyundan bir sonraki çıkışında, genellikle bir iki dakika içinde bankasına eklenir. Geçen haftanın kazananları artık her ödülün **Ödendi**, **Çevrimdışıyken ödenecek** veya **Kontrol ediliyor** durumunda olduğunu gösterir. Bir kazananın yanındaki +1.624 gibi sayı, o hafta kazandığı miktardır, kendisine ödenen değil.

### Yükseltme notları

- Önceki haftalardan hiç alınmamış ödüller (sekiz haftaya kadar geriye) güncellemeden sonra, her kazanan çevrimdışı olduğunda otomatik ödenir. Ödemeler, önceden olduğu gibi oyuncular için yazma erişimine sahip `DUNE_API_KEY` gerektirir.
- `DUNGEON_WEEKLY_PRIZES` yenidir ve varsayılan olarak boştur (yalnızca sıralama). Güncellemeden sonraki ilk zindan okuması yalnızca saymanın başladığı yeri işaretler, bu yüzden güncellemeden önceki koşular sayılmaz.
- Solaris sıralaması artık her karakterin sahip olduğu üsleri okuyor, bu yüzden güncellemeden sonraki ilk yenilemesi biraz daha uzun sürer. Üs deposunun sayılmaya başlaması kimsenin haftalık kazancını değiştirmez.
