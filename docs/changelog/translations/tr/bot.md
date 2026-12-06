# Arrakis Control Bot – Sürüm notları (Türkçe)

<!-- docs/changelog/bot.md çevirisi. Orijinalle aynı bölümler ve aynı sayıda madde olmalı; yoksa çeviri kullanılmaz. -->

## [2.0.20] - 2026-12-06

### Eklenenler

- Üyeler için nasıl yapılır rehberleri. `HOW_TO_CHANNEL_ID` ayarını bir forum kanalına ayarlayın; bot, botu ve paneli kullanmayla ilgili 19 rehberi **How-to** etiketiyle paylaşır ve oyun rehberleri gibi güncel tutar: buradan başlayın (botun Mesaj Dizilerini Yönet izni varsa en üste sabitlenir), Link Account düğmesiyle oyun karakterini bağlama, panele giriş, profiliniz, sıralamalar ve haftalık ödüller, Solaris aktarma ve kumarhane, canlı harita, canlı sohbet ve oyun içi yapay zekâ, botla konuşma, hatırlatıcılar ve fırtına uyarıları, çekilişler, advent takvimi ve sezonlar, poker, seviyeler, ses odaları ve müzik, destek talepleri, öneriler ve yol haritası, diller ve Çevir, bir panel turu ve tüm üye komutlarının özet listesi. Panel sayfalarına bağlantılar `DASHBOARD_URL` kullanır; bağlama, destek ve rol kanalları gibi kanallar zaten sahip olduğunuz kanal ayarlarıyla anılır, böylece rehberler kendi sunucunuzu gösterir; ayarlanmamış olanlar düz metin olarak görünür. Rehber kâşifi bu foruma asla paylaşım yapmaz.

### Değişenler

- Tuzak kanal artık bilinen honeypot botları gibi çalışıyor. Varsayılan olarak tuzak kanala yazan herkesi **atar** (softban: yasakla ve hemen yasağı kaldır); böylece Discord kişinin son bir saatte tüm kanallarda yazdıklarını da siler ve kişi hesabını güvene aldıktan sonra geri katılabilir. `HONEYPOT_ACTION` artık `softban` (varsayılan, `kick` de çalışır), `ban`, `timeout` veya `log`; `HONEYPOT_DELETE_MINUTES` mesajlarının ne kadar geriye kadar silineceğini belirler (varsayılan 60, en fazla 7 gün, 0 saklar). İşlemden önce bot üyeye yakalandığını ve ele geçirilmiş bir hesabı nasıl koruyacağını DM ile bildirir (`HONEYPOT_DM`, varsayılan açık; `HONEYPOT_REINVITE_URL` atma DM'lerine geri katılma bağlantısı ekler). `HONEYPOT_TIMEOUT_FIRST=true` önce bir saat susturur, bu geri katılsa da kalır; `HONEYPOT_FORWARD_MESSAGE=true` yazdığını kayıt kanalına iletir. Tuzakta başka bir botun eğik çizgi komutunu kullanan üyeler de yakalanır.
- Tuzak uyarısı daha kısa: oraya yazınca ne olacağını söyleyen tek satır ve her yakalamadan sonra güncellenen, hâlâ tam durumu açan bir sayaç düğmesi (**Kicks: 12**, **Bans: 3**…). Kayıt girdileri üyeyi (etiketlemeden) adlandırır, hesabın ne zaman açıldığını ve ne zaman katıldığını gösterir ve neyin başarısız olduğunu listeler. Yasaklamalarda bir gün boyunca Üyeleri Yasakla iznine sahip ekip için **Unban** düğmesi olur. Tuzağa yazan ekip ve sunucu sahibi yok sayılmak yerine kaydedilir ve üye DM'sini önizleme olarak alır.

### Düzeltmeler

- Bot artık CPU sınırına takılı kalmıyor. 2.0.19'daki rehber izcisi, her başlatmadan hemen sonra ve her kontrolde yapay zeka modeline (`CHATBOT_AI`) 3'e kadar uzun rehber yazdırıyordu; her biri 10 dakikaya kadar tam CPU kullanıyordu. Model, 2 çekirdekle sınırlı bir sunucuda bile (Pterodactyl'in "CPU sınırı %200" ayarı) 8 CPU iş parçacığı kullanıyordu; fazla iş parçacıkları yalnızca birbirini bekleyip CPU'yu sınırda tutuyordu. Artık modelin iş parçacıkları sunucunun CPU sınırını izliyor (`CHATBOT_AI_THREADS=auto`, yeni varsayılan: sunucunun kullanabildiği çekirdeklerden bir eksik, en fazla 8; daha büyük bir sayı sınıra indirilir), yapay zeka her kontrolde daha kısa bir işle (en fazla 5 dakika) tek rehber yazıyor, ilk kontrol başlatmadan 20 dakika sonra yapılıyor ve yazılıp paylaşılamayan bir rehber yeniden yazılmak yerine bir sonraki sefer paylaşılıyor. `GUIDE_SCOUT_AI=off` izciyi açık tutar ama yapay zeka metinleri yerine bağlantılı özetler paylaşır.

## [2.0.19] - 2026-12-06

### Eklenenler

- Dune: Awakening rehberleriyle dolu rehber forumları. `GUIDES_CHANNEL_ID`, `GAME_TIPS_CHANNEL_ID`, `BUILDS_CHANNEL_ID`, `CRAFTING_CHANNEL_ID` ve `RESOURCES_CHANNEL_ID` değerlerini forum kanallarına ayarla; bot, oyunun 1.6.0 sürümüne güncel 57 tam rehberi her biri ayrı bir forum gönderisi olarak paylaşır: guides kanalında Aql Sınavları, Polar Sink hikâyesi, Test İstasyonları, her sınıf eğitmeninin görev zinciri, Derin Çöl'de hayatta kalma ve rotalar, Landsraad ve Lasgun; game-tips kanalında hayatta kalma, solucanlar, fırtınalar, hizipler, vergiler, PvP ve soğuk; builds kanalında karakter build'leri, uzmanlıklar ve üs inşası; crafting kanalında güçlendirmeler, en iyi silahlar, zırhlar ve aletler ile her araç; resources kanalında da su, baharat, her maden, Polar Sink malzemeleri ve her üretim bileşeninin nerede toplanacağı. Gönderilerde adımlar, konumlar ve sayılar var, etiketlidir ve bir rehber güncellendiğinde yerinde düzenlenir. Silinen bir gönderi asla yeniden paylaşılmaz.
- Bot yeni rehber bulmaya devam eder. Her 6 saatte bir (`GUIDE_SCOUT_HOURS`) internette henüz paylaşmadığı Dune: Awakening rehberlerini arar ve en fazla 3 tanesini (`GUIDE_SCOUT_POSTS_PER_RUN`) **New** etiketiyle uygun foruma paylaşır. Botun yapay zekâsı açıkken (`CHATBOT_AI`) her biri botun kendi sözleriyle yazılmış tam bir rehberdir; kapalıyken rehberin neyi anlattığına dair bir özet ve bağlantıdır. `GUIDE_SCOUT=off` bunu kapatır. Rehber gönderileri dayandıkları siteleri sonda küçük bir satırda belirtir; `GUIDE_SOURCES=off` bu satırı gizler.
- Her mesajı çevir. Bir mesaja sağ tıkla (veya basılı tut) → **Uygulamalar** → **Translate** sana mesajın Discord dilindeki özel bir kopyasını gösterir. Seçeneğin adı da senin dilindedir (Übersetzen, Traduire, Traducir…). Botun kendi gönderileri hemen kataloğundan çevrilir; üyelerin mesajları botun yapay zekâ modelini (`CHATBOT_AI`) kullanır. Yapay zekâ kapalı ya da meşgulse bunun yerine kısa bir not ve **Open in Google Translate** bağlantısı alırsın. Çeviri kimseyi etiketlemez.
- Discord AutoMod kuralları. `AUTOMOD_RULES=on` ayarla; bot sunucunda AutoMod kuralları oluşturur ve güncel tutar: Discord'un hakaret ve cinsel içerik listeleri, spam algılama, baskın korumalı bahsetme spamı (`AUTOMOD_MENTION_LIMIT`, varsayılan 6), başka sunuculara davet bağlantıları (`AUTOMOD_BLOCK_INVITES`, kendi davetlerine izin verilmeye devam eder, `AUTOMOD_INVITE_ALLOW` başkalarını ekler) ve kendi `AUTOMOD_BLOCKED_WORDS` listen. `AUTOMOD_ALERT_CHANNEL_ID` Discord'un uyarılarını bir yetkili kanalına gönderir; yetkili rolleri (veya `AUTOMOD_EXEMPT_ROLE_IDS`) muaftır. Yetkililerin elle oluşturduğu kurallar asla değiştirilmez; `AUTOMOD_RULES=remove` botun kurallarını siler. Sunucuyu Yönet izni gerekir.
- Sunucu ayarları için tek tıkla kurulum. Sunucu bilgi panelinde bir `crimson-skies-config.ps1` dosyası var: oyunu kapat, dosyaya sağ tıkla ve **PowerShell ile Çalıştır**'ı seç. `Game.ini` ve `Engine.ini` dosyalarını yedekler (yanlarına `.bak` dosyaları olarak), sunucunun bölümlerini `Game.ini` içine yazar (eski kopyaların yerine), panelin önceki sürümlerinin istediği satırları kaldırır ve `Engine.ini` içinden `Vehicle.MaxVehiclesPerPlayer` satırını siler. Panelin gösterdiği ayarlarla aynı ayarlardan oluşturulur, bu yüzden ikisi her zaman eşleşir.

### Değişenler

- Oyun içi sohbet Discord'da gerçek bir konuşma gibi görünüyor. Her satır artık botun her satırın başına koyduğu kalın `[Hagga Basin] Keane:` öneki yerine oyuncunun kendi adı ve söylendiği yerle, örneğin **Keane · Hagga Basin** veya **Keane · Proximity**, ve oyuncunun kendi Dune simgesiyle görünür. Bir oyuncunun art arda satırları normal Discord mesajları gibi gruplanır. Bot bunu köprü kanalı başına bir webhook ile yapar, bu yüzden ona orada **Webhook'ları Yönet** iznini ver; bu izin olmadan ya da `CHAT_BRIDGE_WEBHOOKS=off` ile bot satırları ``**Keane** `Hagga Basin` text`` olarak paylaşır. Her oyuncu, oyun sohbetinde ilk kez konuştuğunda rastgele seçilen 120 özgün Dune simgesinden birini alır (kum solucanı, kris bıçağı, ornitopter, ikiz aylar, thumper, baharat patlaması ve daha fazlası, altı renkte). Bot bunu hatırlar, yani asla değişmez ve iki oyuncu aynı simgeyi paylaşmaz. Simgeler panel (`DASHBOARD_URL`) tarafından sunulur ve PostgreSQL'de saklanır; ikisinden biri yoksa oyuncular sade bir varsayılan avatar alır.
- Polar Sink haritasından (`PolarCap_1.0`) gelen sohbet, ham harita adı yerine **Polar Cap** olarak etiketlenir.
- Crimson Skies'ta artık Derin Çöl'de PvP var. SSS paneli bunu söylüyor ("PvE + Deep Desert PvP"), "Crimson Skies PvP mi PvE mi?" cevabı Derin Çöl'de diğer oyuncuların sana saldırabileceğini açıklıyor ve sohbet botu "bu sunucu PvP mi?" sorusunu buna göre cevaplıyor.
- Sunucu bilgi paneli yeni oyuncu ayarlarını gösterir: `Game.ini` artık yalnızca BuildingSettings (9 arazi talebi bölümü, Base Backup Tool için 30 dakikalık kısıtlama, inşa kısıtlama sınırları kapalı), InventorySystemSettings (80 yuva, 500 hacim) ve LandsraadSettings bölümlerini içerir. `Engine.ini` adımı kaldırıldı, onunla birlikte eski 50 araç satırı da gitti, bu yüzden oyunun varsayılan araç sınırı geçerli. Yeni "Bir bakışta sunucu ayarları" bölümü ayarları sade bir dille özetler; buna Landsraad da dahil (7 günlük döngü, 3 ferman, oyuncu oylaması ve bölge kontrolü açık, döngü başına 2 kontrol noktası, ilk 5 lonca, günlük 70 bonus ve 56.000 görev hedefiyle en fazla 3 aktif sözleşme).

### Düzeltmeler

- Fırtına geri sayım kanalı artık etkinlik günlüğünü doldurmuyor. Bot `STORM_COUNTDOWN_CHANNEL_ID` kanalını her yeniden adlandırdığında, Discord'un denetim kaydından bir "ChannelUpdate" girdisi etkinlik günlüğü kanalına iletiliyordu. Bot artık bu kanalı kendi yeniden adlandırmalarını atlıyor; başkalarının bu kanalda yaptığı değişiklikler ve diğer tüm kanal güncellemeleri kaydedilmeye devam ediyor.

## [2.0.18] - 2026-12-05

### Eklenenler

- Bir PvP lider tablosu. `/leaderboard pvp`, oyuncuları oyun konsolunun kaydettiği savaş geçmişine göre (`/profile` ile aynı sayılar) PvP öldürmelerine göre, ölümleri ve K/D oranlarıyla birlikte sıralar. Yalnızca oyuncular arasındaki dövüşler sayılır: fırtınalar, kum solucanları ya da kendi hataların yüzünden ölmek sayılmaz ve hiç PvP dövüşüne girmemiş oyuncular listelenmez. `LEADERBOARD_PVP_CHANNEL_ID` ayarlarsan bot o kanalda, diğer canlı lider tabloları gibi sıralama her değiştiğinde yerinde düzenlenen canlı bir PvP gönderisi de tutar. Botun geri kalanı gibi çevrilmiştir.
- Bot Dune: Awakening'i baştan biliyor. Yerleşik yanıtlar araçları (Sandbike, Treadwheel, Buggy, Sandcrawler ve Scout, Assault ve Carrier ornitopterleri), bölgeleri (Hagga Basin, Derin Çöl, Polar Sink, Arrakeen, Harko Village), Coriolis fırtınasını, kum solucanlarını, baharatı, suyu ve damıtıcı giysileri, sıcağı, kalkanları, Solari'yi, fraksiyonları, Landsraad'ı ve beş disiplini Discord'da ve oyun sohbetinde kapsar.
- Web aramaları önce Dune: Awakening wikisinde (awakening.wiki), Dune evreni wikisinden ve Wikipedia'dan önce arar; böylece oyunla ilgili sorular oyunun yanıtını alır. `CHATBOT_GAME_WIKI_URL` bunu değiştirir, `none` kapatır.
- `/dune`, Dune: Awakening için hızlı bir rehberdir. Bir konu yazmaya başla (araçlar, bölgeler, Coriolis fırtınası, kum solucanları, baharat, su, kalkanlar, gruplar, sınıflar ve daha fazlası); bot, yapay zekâsının kullandığı yerleşik bilgilerle yanıt verir. Yanıtı yalnızca senin görmen için `private` ekle.
- Çekilişler. Yetkililer `/giveaway start` ile ödülü, süreyi (en fazla 60 gün) ve kazanan sayısını belirterek bir çekiliş başlatır. Üyeler katılmak için **Katıl**'a basar, ayrılmak için tekrar basar. Süre dolunca bot kazananları rastgele seçer, gönderiyi bitti olarak işaretler ve onları etiketler. `/giveaway end` birini erken bitirir, `/giveaway reroll` bir kazanan daha seçer, `/giveaway list` devam edenleri gösterir.
- Kanal listende fırtına geri sayımı. `STORM_COUNTDOWN_CHANNEL_ID` ayarla; bot bu kanalın adını her 10 dakikada bir sonraki Coriolis fırtınasına kalan süreyle, örneğin "🌪️ Fırtınaya 2d 4h", sunucunun dilinde değiştirir. Botun orada Kanalları Yönet iznine ihtiyacı var.
- Haftalık yarış sonuçları. `WEEKLY_RECAP_CHANNEL_ID` ayarla; Solaris yarışının veya zindan koşusu yarışının bir haftası kapandığında bot o haftanın kazananlarını ve ödüllerini oraya bir kez gönderir. `WEEKLY_RECAP_ROLE_ID` her gönderide bir rolü etiketleyebilir.
- Sıralamada kendini bul. `/leaderboard solaris`, `playtime` ve `pvp` bir `player` adı alır ve o karakterin bulunduğu sayfada, sırasını belirten bir satırla açılır. Adın bir kısmı yeterli.
- `/leaderboard halloffame`, panelin yeni Şöhretler Salonu'ndan en çok haftalık galibiyeti olan karakterleri ve son dört haftanın kazananlarını gösterir.

### Düzeltmeler

- Yapay zekâ artık başka oyunlardan ve filmlerden yanıt uydurmuyor. Oyun sohbetinde "Scout ornitopter nedir?" diye sorulduğunda onu bir Star Wars speeder motoru olarak anlatmıştı. Sohbet botu, oyun içi **Arrakis** yapay zekâsı ve bilet yardımcısı artık açıkça başka bir şeyle ilgili olmadıkça her soruyu Dune: Awakening hakkında kabul ediyor ve dayanacak bir şeyleri olmadığında tahmin etmek yerine bilmediklerini söylüyor.
- Eğik çizgi komutları 2.0.17'de güncellenmeyi bıraktı: `/player`, çevrilmiş açıklamalarıyla Discord'un komut başına 8.000 karakter sınırını aştığı için Discord tüm komut listesini "Command exceeds maximum size (8000)" hatasıyla reddediyordu. Tekrarlanan bazı seçenek açıklamaları artık daha kısa ("Dune player ID.", "Confirm this action.", "Console confirmation phrase."), bu da onu sınırın altına geri getiriyor ve bir test artık her komutun her dildeki boyutunu kontrol ediyor; böylece bu bir daha yayınlanamaz.

## [2.0.17] - 2026-12-04

### Eklenenler

- Discord'da canlı lider tabloları, her biri kendi kanalında. `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID` ve `LEADERBOARD_PLAYTIME_CHANNEL_ID` ayarlarını yap, bot her tabloyu kendi kanalına gönderir ve aynı gönderiyi düzenleyerek güncel tutar; böylece üyeler komut kullanmadan kimin önde olduğunu görür. Solari gönderisi bu haftanın yarışını (ödüller ve geçen haftanın kazananları) ve banka, üzerinde ve üs deposu dağılımıyla tüm zamanların ilk 10'unu gösterir; zindan gönderisi haftalık koşu yarışını ve en hızlı koşuları gösterir; oynama süresi gönderisi en çok oynayan on karakteri gösterir. Bot her 2 dakikada bir kontrol eder (`LEADERBOARD_REFRESH_MINUTES`, 1 ile 60 arası) ve bir gönderiyi yalnızca sıralama değiştiğinde düzenler. Kanalı ayarlanmamış bir tablo kapalıdır. Gönderilerde Translate düğmesi vardır ve silinen bir gönderi bir sonraki kontrolde geri gelir.
- `/leaderboard playtime` her karakteri toplam oynama süresine göre sıralar, sayfa başına on tane, botun geri kalanı gibi çevrilmiş olarak.

### Değişenler

- Yapay zekâ yanıtları artık kaynaklarını göstermiyor. Sohbet botu, oyun içi **Arrakis** yapay zekâsı ve bilet yardımcısı güncel yanıtlar için hâlâ internette arama yapıyor, ancak yanıtlar artık bir "Kaynaklar" ya da "Kaynak" satırıyla veya geldikleri sitelerin bağlantılarıyla bitmiyor. Hava durumu, sözlük, Steam ve döviz yanıtları da kaynak satırını bırakıyor ve botun sohbetten öğrendiği yanıtlar artık özgün mesaja bağlantı vermiyor. Haber başlıkları hâlâ kendi makalelerine bağlanıyor.
- Oyun içi yapay zekâ yanıtları artık oyuncunun adının önüne **@** koymuyor, çünkü oyun sohbeti kimseyi etiketleyemez. Bir yanıt artık oyunda ve haritanın Discord köprü kanalında "[Arrakis AI] OyuncuAdı …" şeklinde görünüyor.

### Düzeltmeler

- Oyun karakterini bağlamak, bot oyuna ulaşamadığında artık takılı kalmıyor. **Bağla**, **Doğrula** ve **Bağlantıyı kaldır** artık genel "Bu etkileşim başarısız oldu" hatası yerine, oyun sunucusunun bağlama hizmetinin şu anda kullanılamadığını söyleyen kısa bir mesajla yanıt veriyor; adaptör belirteci yanlış da olsa, adaptör kapalı da olsa, sunucu çökmüş de olsa. `ADAPTER_TOKEN` da gönderilmeden önce temizleniyor (boşluklar, fazladan tırnaklar ve yapıştırılmış bir `Bearer ` öneki kaldırılıyor) ve bot başlangıçta belirteci bir kez kontrol edip Console reddederse `DUNE_DISCORD_ADAPTER_TOKEN` adını veren tek ve açık bir uyarı yazıyor. Yeni mesajlar botun geri kalanı gibi çevriliyor.

## [2.0.16] - 2026-12-04

### Eklenenler

- `/profile` karakterinden daha fazlasını gösteriyor. Yeni **Savaş ve etkinlik** bölümü, Console'un kaydettiği savaş geçmişine göre PvP öldürmelerini, PvP ölümlerini ve K/D oranını, zindan koşularını ve toplam oynama süreni listeler. **Para birimi** üzerinde taşıdığın İşlenmiş buzu (oyun güncellemesi 1.6.0) ekler, **Yaşamsal değerler** ise **Güneş çarpması** etiketiyle sıcak bitkinliğini ve oyun kaydetmeye başladığında soğuk çubuğunu ve donma evresini ekler. Yeni satırlar botun geri kalanı gibi çevrilir.
- `/leaderboard solaris` içindeki haftalık Solaris yarışı artık bankadaki, üzerinde taşınan ve üslerde saklanan tüm Solaris'in sayıldığını ve oyundaki oyuncuların her 30 saniyede bir kontrol edildiğini söylüyor. Panel artık çevrimiçi olan herkesi her 30 saniyede bir yeniden okuyor, böylece haftalık sıralama oyuncuların tam güncellemeler arasında kazandıklarına yetişiyor.

### Düzeltmeler

- Güncelleme denetleyicisi artık konsolu birkaç dakikada bir "Up to date" ile doldurmuyor. "Up to date" iletisini bot başlarken bir kez, sonra yalnızca sürüm değiştiğinde yazar; yeni bir şey bulmayan kontroller sessiz kalır. Bulunan güncellemeler, kurulumlar ve başarısız kontroller eskisi gibi günlüğe yazılmaya devam eder.

## [2.0.15] - 2026-12-04

### Eklenenler

- Yapay zekâya doğrudan oyundan sorun. Harita sohbetinde bir mesajı **Arrakis** ve bir soruyla başlatın, örneğin "Arrakis sonraki fırtına ne zaman?"; botun sohbet botu kısa süre sonra aynı harita sohbetinde **[Arrakis AI]** etiketiyle size hitaben yanıt verir. Discord sohbet botunun bildiği her şeyi bilir: SSS, ekibin öğrettiği ve öğrenilmiş yanıtlar, komut listesi, fırtınalar, sunucu durumu, Solari sıralaması, web aramaları ve `CHATBOT_AI` açıkken botun kendi yapay zekâ modeli. Soru ve yanıt, haritanın Discord köprü kanalında da görünür. `CHAT_BRIDGE_ROUTES` içindeki haritalarda çalışır ve sohbet köprüsü ile sohbet botu açık olduğu sürece açıktır; kapatmak için `GAME_CHAT_AI=off` ayarlayın. Her oyuncu 15 saniyede bir soru sorabilir (`GAME_CHAT_AI_COOLDOWN_SECONDS`) ve her harita dakikada en fazla 6 yanıt alır (`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG` ve `GAME_CHAT_AI_MAX_LENGTH` (400 karakter) kelimeyi, etiketi ve yanıt uzunluğunu değiştirir. `GAME_CHAT_AI_GUILD_CHAT=on` ile lonca sohbetinde de yanıt verir (oyunda lonca ve grup sohbeti aynıdır), yalnızca o loncanın sohbetinde, ve lonca sohbetini asla Discord'a göndermez; bunun için `chat.guild.*` üzerinde yazma ve `chat.intercept` üzerinde okuma izni gerekir. Yakınlık sohbetine ve fısıltılara asla yanıt verilmez.
- Her değişiklik günlüğü gönderisinde bir **Translate · Übersetzen · Traduire** düğmesi. Değişiklik günlüğü forumundaki sürüm gönderileri, notlarının her bölümü ve `/changelog` artık bu düğmeyi taşıyor; düğmeye basınca sürümün tamamının Discord dilinizdeki özel bir kopyası gösterilir. Notlar panelin çevrilmiş sürüm notlarından gelir; panelin henüz çevirmediği bir sürümü `CHATBOT_AI` açıksa botun kendi yapay zekâ modeli çevirir (bir sürüme ilk basış CPU'da birkaç dakika sürebilir, sonrakiler anında gelir), aksi halde bunu belirten bir satırla İngilizce gösterilir. Mevcut sürüm gönderileri, botun bir sonraki başlatılışında yerinde düzenlenerek düğmeyi alır, yani hiçbir şey yeniden gönderilmez.
- Botun README dosyası artık topluluk Discord sunucumuza bağlantı veriyor: [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU).

### Düzeltmeler

- Otomatik gönderilerdeki **Çevir** düğmesi artık özel kopyasını kendi dilinizde bir notla bitiriyor. Önceden İspanyolca, Japonca ve diğer yeni dilleri kullanan üyeler bu notu Fransızca görüyordu.

## [2.0.14] - 2026-12-03

### Eklenenler

- `/advent`, panelin Noel advent takvimini Discord'da gösterir: bugünün kapısı ve oyun içi ücretsiz hediyesi, sonraki kapının ne zaman açılacağı (1-25 Aralık arasında her gün ABD Doğu saatiyle gece 12'de), hâlâ açık olan önceki kapıların hediyeleri ve bunları panelde almak için bir düğme. Hediyeler oyundan çıkıştan bir iki dakika sonra oyuna ulaşır. `/roadmap` gibi `DASHBOARD_URL` gerekir.
- Bot 10 dil daha konuşuyor. İngilizce, Almanca ve Fransızcanın yanında artık Çince (basitleştirilmiş ve geleneksel), İtalyanca, Japonca, Korece, Lehçe, Portekizce (Brezilya), Rusça, İspanyolca (İspanya ve Latin Amerika) ve Türkçe yanıt veriyor. Discord'un diğer dilleri sonraki sürümlerde gelecek. Her üye komut yanıtlarını, düğmeleri, menüleri, formları ve otomatik tamamlama önerilerini Discord ayarlarındaki dilde alır; eğik çizgi komutlarının açıklamaları da Discord'un komut seçicisinde o dilde görünür. Otomatik gönderilerdeki **Çevir** düğmesi de bu dillerin hepsinde çalışır. Discord dili listede olmayan üyeler sunucunun dilini, o da yoksa İngilizceyi alır. `BOT_TRANSLATIONS=false` her yanıtı yine İngilizce tutar.
- Daha hızlı otomatik güncellemeler. Güncelleme denetleyicisi artık GitHub'ı 2 dakikada bir kontrol ediyor (`AUTO_UPDATE_INTERVAL_MINUTES`, `AUTO_UPDATE_INTERVAL_HOURS` ayarının yerini alır; yenisi ayarlanmadıkça eski ayar çalışmaya devam eder). `AUTO_UPDATE_GITHUB_TOKEN` olmadan en fazla 5 dakikada bir kontrol eder, çünkü GitHub sunucu başına saatte yalnızca 60 anonim isteğe izin verir; token ile değişmemiş bir yanıtın maliyeti yoktur. GitHub sınırına ulaşıldığında tekrar sormak yerine GitHub'ın sıfırlama zamanını bekler. Panelin sürüm sinyali 30 yerine 10 saniyede bir okunur.
- Bot, GitHub'ın sürüm webhook'unu kendisi alabilir. Panelde bot sunucusuna ikinci bir port verin, `AUTO_UPDATE_WEBHOOK_PORT` ve `UPDATE_WEBHOOK_SECRET` ayarlayın ve bot deposunun sürüm webhook'unu ona yönlendirin: bot, panele uğramadan bir sürümden saniyeler sonra güncellenir. Yalnızca botun kendi deposuna ait imzalı sürüm teslimatları bir kontrol başlatır ve sürüm her zamanki gibi doğrulanır.
- Güncellemeler için Pterodactyl panel desteği. `PTERODACTYL_URL` ve bir uygulama API anahtarıyla (`PTERODACTYL_APPLICATION_KEY`, Servers okuma ve yazma), denetleyici sunucunun başlatma komutunu ve Docker imajını kurduğu her sürümün egg'iyle uyumlu tutar, hiçbir ayara dokunmaz. Bir istemci API anahtarıyla (`PTERODACTYL_CLIENT_KEY`) değişikliğin geçerli olması için sunucuyu bir kez de yeniden başlatır. Daha yeni bir egg'in eklediği değişkenler konsolda adlarıyla belirtilir, çünkü Pterodactyl egg'leri API üzerinden düzenleyemez. Botun kendisi bu anahtarları asla görmez.

### Düzeltmeler

- Bilet değerlendirme formu "evet" ve "hayır"ı üyenin kendi dilinde kabul eder ("Ja", "Nein", "Oui", "Sí", "はい" vb.). Önceden yalnızca İngilizce kelimeleri kabul ediyordu ve Almanca "Nein" kutuya sığmıyordu.

### Yükseltme

- 2 dakikalık güncelleme kontrolleri için yeni bot egg'ini içe aktarın (`AUTO_UPDATE_INTERVAL_HOURS` yerine `AUTO_UPDATE_INTERVAL_MINUTES` kullanır) ve `AUTO_UPDATE_GITHUB_TOKEN` ayarlayın. Yeni denetleyici bu güncellemeden sonraki ilk yeniden başlatmada devreye girer.

## [2.0.13] - 2026-12-02

### Eklenenler

- Bot Almanca ve Fransızca konuşuyor. Her üyeye Discord ayarlarındaki dilde yanıt verir: komut yanıtları, düğmeler, menüler, formlar ve otomatik tamamlama önerileri İngilizce, Almanca veya Fransızca gelir. Başka bir Discord dili kullanan üyeler, sunucunun dili Almanca veya Fransızcaysa onu, değilse İngilizceyi alır. Eğik çizgi komutlarının açıklamaları Discord'un komut seçicisinde de Almanca ve Fransızca görünür; komut adları ise herkes için aynı kalır. Botun kendiliğinden yaptığı gönderiler İngilizce kalır (aşağıdaki Çevir düğmesine bakın), sürüm gönderileri ve resimli kartlar da öyle. Her yanıtı İngilizce tutmak için `BOT_TRANSLATIONS=false` ayarlayın.
- Botun otomatik gönderilerinde bir **Çevir** düğmesi. Paneller (kurallar, SSS, roller, biletler, müzik, ses ve daha fazlası), fırtına uyarıları ve hoş geldin mesajları artık gönderinin Discord dilinizdeki özel bir kopyasını gösteren **Translate · Übersetzen · Traduire** düğmesine sahip. Mevcut paneller düğmeyi botun bir sonraki başlatılışında alır.
- `/leaderboard dungeons` ve `/leaderboard solaris` en üstte bu haftanın yarışını gösterir: bu hafta en çok zindan koşusu yapan (veya en çok Solaris kazanan) üç karakter, her sıranın ödülü ve geçen haftanın kazananları ile kazandıkları Solaris ve ödenip ödenmediği. Discord hatırlatıcıları gibi `DASHBOARD_URL` ve `DASHBOARD_API_TOKEN` gerekir.
- Bir yapay zekâ **bilet yardımcısı**, destek biletlerinde üyelere ilk yanıtı verir. Bilet formunu okur ve SSS, ekibin öğrettiği yanıtlar, komut listesi ve web aramalarıyla hemen yanıtlar; `CHATBOT_AI` açıkken sohbet botunun kendi yapay zekâ modelini kullanır. Her yanıtta **Ekiple konuş** ve **Çözüldü, bileti kapat** düğmeleri vardır. Yardım edemediğinde, üye bir insan istediğinde (İngilizce, Almanca veya Fransızca), son yanıtından sonra (`TICKET_ASSISTANT_MAX_REPLIES`, varsayılan 4) ya da ekip yanıt verir veya bileti üstlenir üstlenmez bileti ekibe devreder: ekip rollerini bir kez etiketler, bilet kartını **Ekip bekleniyor** olarak işaretler ve yeniden başlatmadan sonra bile o bilette bir daha yanıt vermez. Oyuncu şikâyetleri doğrudan ekibe gider (`TICKET_ASSISTANT_SKIP_CATEGORIES`). Varsayılan olarak kapalı: `TICKET_ASSISTANT=true` ayarlayın. Yardımcı açıkken sohbet botu bilet kanallarındaki etiketlemelere artık yanıt vermez.

### Değişenler

- `/leaderboard solaris`, bir oyuncunun sahip olduğu üslerde saklanan Solaris paralarını sayar; bunlar bankadaki ve üzerinde taşınan Solaris'in yanında "üslerde" olarak gösterilir. Ortak üsler yalnızca sahibi için sayılır, böylece hiçbir şey iki kez sayılmaz.
