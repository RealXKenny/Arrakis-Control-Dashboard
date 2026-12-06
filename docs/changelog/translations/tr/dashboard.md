# Arrakis Control Dashboard – Sürüm notları (Türkçe)

<!-- docs/changelog/dashboard.md çevirisi. Orijinalle aynı bölümler ve aynı sayıda madde olmalı; yoksa çeviri kullanılmaz. -->

## [2.0.20] - 2026-12-06

### Yeni özellikler

- **Pterodactyl egg'i kendini günceller**: `PTERODACTYL_URL` ve bir uygulama API anahtarıyla (`PTERODACTYL_APPLICATION_KEY`) her yeni sürüm artık yalnızca sunucunun başlatma komutunu ve Docker imajını değil, panelin egg'ini de günceller. Yeni ayarlar varsayılan değerleriyle Startup sekmesinde görünür, değişen açıklamalar, varsayılanlar ve kurallar yenilenir, artık olmayan ayarlar kaldırılır, kurulum betiği ve imajlar sürümü izler; egg'in açıklaması karşılık geldiği sürümü gösterir ve önceden ayarlanan değerler asla değişmez. Pelican panellerinde bunu doğrudan API yapar (anahtara Eggs okuma ve yazma izni ver). Pterodactyl'in API'si egg düzenleyemez; bu yüzden orada güncelleme yönetim alanına `PTERODACTYL_ADMIN_USER` ve `PTERODACTYL_ADMIN_PASSWORD` ile giriş yapar (hesap iki adımlı doğrulama kullanıyorsa `PTERODACTYL_ADMIN_TOTP_SECRET` ile birlikte), yeni egg'i içe aktarır, kontrol eder ve çıkış yapar; panelin reCAPTCHA'sı kapalı olmalıdır. Yönetici girişi olmadan yeni egg `.arrakis/pterodactyl-egg.json` olarak kaydedilir ve konsol her sürümde bir kez neyin farklı olduğunu söyler. Yalnızca panelin kendi egg'i değiştirilir, başarısız bir giriş en erken 6 saat sonra yeniden denenir ve `PTERODACTYL_EGG_SYNC=false` egg'e dokunmaz.
- **Her ayar panelde**: egg'in her değişkeni artık sunucunun Startup sekmesinde görünür ve düzenlenebilir; önceden yalnızca panel yöneticisinin görebildiği sırlar da dahil. Egg ayrıca `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` ve `ARRAKIS_ENV_MIGRATE` ayarlarını da sunar. Sunucuda Startup erişimi olan herkes sırları okuyabilir, bu yüzden bu erişimi yalnızca güvendiğin kişilere ver.
- **İşlenmiş buz sıralaması**: Sıralamalar altındaki yeni **İşlenmiş buz** sayfası karakterleri üzerlerinde taşıdıkları artı sahip oldukları üslerde depoladıkları işlenmiş buza göre sıralar; her satırda dağılım ve bir arama kutusu vardır. Ortak sahipli bir üs yalnızca sahibine sayılır ve oyun konsolu herkes için en fazla on dakikada bir okunur.
- **En iyi üs inşaatçıları**: Sıralamalar altındaki yeni **İnşaatçılar** sayfası karakterleri sahip oldukları üslerdeki yapı parçalarına, ardından yerleştirilen nesnelere göre sıralar; her birinin üs sayısını ve bir arama kutusunu gösterir. Oyun konsolu okumasını İşlenmiş buz sayfasıyla paylaşır.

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
- **Discord'umuza katılın**: giriş sayfası ve oturum açma sayfası artık topluluk Discord'una bağlantı veriyor, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU); oturum açma henüz sunucuda olmadığınız için sizi reddettiğinde mesaj doğrudan davete götürür. `DISCORD_INVITE_URL` bağlantıyı değiştirir (bir `discord.gg` veya `discord.com/invite` adresi), `off` ise gizler.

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
