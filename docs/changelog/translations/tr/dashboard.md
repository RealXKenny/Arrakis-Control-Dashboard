# Arrakis Control Dashboard – Sürüm notları (Türkçe)

<!-- docs/changelog/dashboard.md çevirisi. Orijinalle aynı bölümler ve aynı sayıda madde olmalı; yoksa çeviri kullanılmaz. -->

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
