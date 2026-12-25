# Arrakis Control Dashboard – Sürüm notları (Türkçe)

<!-- docs/changelog/dashboard.md çevirisi. Orijinalle aynı bölümler ve aynı sayıda madde olmalı; yoksa çeviri kullanılmaz. -->

## [3.0.6] - 2026-12-25

### İyileştirmeler

- **Discord gönderilerinde özel emojiler**: panelin gönderdiği etkinlik duyuruları, raporlar ve uyarılar botun çöl emojilerini kullanıyor.

## [3.0.5] - 2026-12-24

### İyileştirmeler

- **Noel ağaçları**: karın üzerinde duran daha gür köknarlar olarak yeniden çizildi.
- **Oyun veritabanı günlüğü**: panel artık Dune oyun veritabanına bağlandığında bunu günlüğe yazıyor.

### Düzeltmeler

- **Ağaçların yeri**: Noel ağaçları sağ alt köşeye geri döndü.

## [3.0.4] - 2026-12-23

### Fixes

- **Almanca sürüm notları**: 3.0.3 notları artık Almanca yazılmış durumda. Önceden İngilizce metin gösteriliyordu.
- **Ekonomi genel bakışı**: rakamlar ile altlarındaki iki tablo arasına boşluk eklendi.
- **Noel Baba'nın kızağı**: Noel Baba, bir hediye çuvalı ve dörtnala koşan üç ren geyiğiyle yeniden çizildi.
- **Grafikler**: bir nokta seçip değerini okumak için üzerine gelin, dokunun veya ok tuşlarını kullanın.
- **Kar**: kar taneleri artık altı kollu gerçek kar tanelerine benziyor.
- **Yayın sayfaları**: tüm Dune: Awakening yayınlarına sayfa başına 12 olacak şekilde göz atılabilir.
- **Topluluk yayınları**: listedeki bir kanal yalnızca Dune: Awakening oynarken gösterilir.
- **Lonca logoları**: bir logo yüklenmezse artık Safari’de de loncanın baş harfleri görünür.
- **Noel ağaçları**: artık alttaki mesajları kapatmak yerine sağ üst köşede duruyor.
- **Açılır bildirimler**: gelen kutusundaki yeni uyarılar yandan kayarak gelir ve gelen kutusu bağlantısı içerir.
- **Lonca bölgesi uyarıları**: konsol artık bölgelerin neden hazır olmadığını en fazla on dakikada bir belirtir ve ilk okuma hazırlanırken sessiz kalır.
- **Koşullar ve Gizlilik Politikası**: sohbet botu yanıt değerlendirmeleri, oyun içi sohbet soruları, Twitch yayınları, duyuru dosyaları ve açılır bildirimler için güncellendi.
- **Kar yığını**: alttaki kar artık düzensiz tepeleri, gölgeleri ve parıltılarıyla gerçek kar yığınlarına benziyor.

## [3.0.3] - 2026-12-23

### New Features

- **Discord'da ödüller**: bot, hedefi, ödülü ve her birini kimin koyduğunu belirten canlı bir aktif ödül panosu tutabiliyor. Web sitesi ilanı verenleri yine yalnızca kendilerine ve yetkililere gösteriyor.

### Improvements

- **Daha sessiz kayıtlar**: Discord botundan gelen başarılı çağrılar ve olağan sohbet mesajı sayıları artık varsayılan kayıt düzeyinde yazdırılmıyor. Uyarılar, hatalar ve sohbet kesintileri yazdırılmaya devam ediyor.
- **Canlı harita kenar çubuğu**: artık kaydırılıyor, böylece katman anahtarlarına hep ulaşılabiliyor.
- **Durum geçmişi**: günlük sunucu yeniden başlatması artık bir günü bozulmuş veya kapalı olarak renklendirmiyor; daha önce kaydedilen günler dahil.
- **Grafikler**: yetkili panoları ve botun son 24 saati, portalla aynı yumuşak grafiği kullanıyor.
- **Kumarhane**: masalar sitenin geri kalanıyla aynı kartları ve yuvarlatılmış köşeleri kullanıyor.
- **Boşluklar ve rakamlar**: sezon vitrini artık altındaki kartlara değmiyor ve yönetici panosundaki hizmet çalışma süresi %1,00 yerine %100 olarak okunuyor.

### Fixes

- **Durum sayfası**: beş dakika veya daha kısa kesintiler genellikle tek bir yavaş denetim olduğundan artık çalışma süresinden düşülmüyor ve listelenmiyor. Bu, daha önce kaydedilen günleri de kapsıyor.
- **Düzen**: pazardaki Planla ve Karşılaştır düğmeleri arasına boşluk, masaüstünde artık kenarına yapışmayan bir alt bilgi ve telefonlarda artık yana kaymayan bir denetim kaydı.
- **Pterodactyl egg'i**: güncellemeler artık açıklamasında sürüm numarası olmayan veya eski bir numara olan panel egg'ini yeniliyor.
- **Şu an yayında**: önizleme görseli, başlık, kanal açıklaması, izleyici ve yayın süresi içeren yayın kartları ve diğer Dune: Awakening yayıncıları.
- **Geri sayım**: Noel geri sayımı artık bir çevirmeli saat.
- **Duyurular**: duyuruyla birlikte paylaşılan en fazla 4 resim, GIF veya video (her biri 50 MB) ekleyin. 3.0.3 sürümü bot gerektirir.
- **Duyuru formu**: Kanal ve Rol etiketle kutuları artık üst üste binmiyor.
- **Üs yedeği dönüştürücü**: üslerinizden öğrendikleri artık saklanıyor. Kayıtlı kütüphanesini yanlış okuduğu için birlikte geldiği 61 yerleştirilebilir nesne ve 57 yapı parçasında kalıyordu. Güncellemeden sonra her üssü yeniden öğrenir.
- Discord davet bağlantısı güncel olanla değiştirildi.
- Çevrilmiş sürüm notları artık bot 3.0.2'yi de içeriyor.

## [3.0.2] - 2026-12-22

### New Features

- **Daha anlaşılır bir yol haritası**: duruma göre ilerleme bir bakışta, çeyrek, durum veya uygulamaya göre gruplama, daha sade filtreler ve her madde için açıklaması ve bağlantılı maddeleriyle bir ayrıntı paneli.
- **Her yol haritası maddesi açıklandı**: artık tüm maddelerin bir açıklaması ve sabit sekiz karakterli bir kimliği var. Oylar ve takipler korunuyor, 3.0.1'de yayınlanan işler Yayınlandı olarak görünüyor.
- **Noel geri sayımı**: 1 Aralık'tan itibaren bir afiş 25 Aralık'ta Doğu Saati ile gece yarısına geri sayar. Küçültülebilir ve advent takvimine bağlantı verir.
- **Noel Günü sürprizi**: 25 Aralık'ta afiş, teşekkür mesajı ve hatıra kartı içeren açılacak bir hediye sunar. Oyun içi ödül vermez.
- **Noel Baba yeni rotalar izliyor**: kızak artık telefonlarda da görünüyor, farklı yerlerden farklı yollarla geliyor, tıklamaları engellemeden her şeyin üzerinden uçuyor ve bazen bir elf kafasını uzatıyor.
- **Tek tek yanıp sönen ışıklar**: köşe çamlarındaki her ışık artık kendi başına titriyor.
- **Lonca kontrol listeleri**: lonca lideri ortak listeler oluşturur, her üye maddeleri işaretleyebilir.
- **Panelde destek talepleri**: yetkililer Moderasyon → Destek Talepleri altında talepleri okur ve yanıtlar, üstlenir, bırakır, kapatır ve yeniden açar, yeni mesajları sayfayı yenilemeden görür. Kapanan dökümler artık bir Discord konuşması gibi görünüyor.
- **Başarısız istek uyarıları**: başarısız isteklerin oranı yükseldiğinde sahip özel mesaj alır ve durum panosu uyarı gösterir.
- **Bir özel mesaj türünü erteleyin**: `/notify` üzerinden botun bir tür özel mesajını bir hafta bekletin.
- **Grup uyarıları**: gelen kutusu ilgili uyarıları kategoriye göre gruplayabiliyor.
- **Lonca dışa aktarımı**: loncanızın üye listesini ve kayıtlarını Loncam sayfasından JSON dosyası olarak indirin.
- **İş panosu**: yeni İşler sayfasından veya Discord'da `/job` ile sözleşme ve üretim siparişi yayınlayın ya da birini üstlenin.
- **Haftalık sahip raporu**: sahipler pazartesi günü panelin sağlığı ve kaynak kullanımı hakkında bir mesaj alır.
- **Rekorlar ve yıl dönümleri**: onur listesi haftalık rekorları gösterir ve her yıl dönümü işaretlenir.
- **Duyurular ve topluluk ödülleri**: bir haber panosu ve yıl sonu ödülleri için üye oylaması.
- **Öne çıkanlar, rekabetler ve alıştırma vakaları**: üyeleri öne çıkarın, dostça rekabetleri puanlayın ve yeni moderatörleri uydurma raporlarla eğitin.
- **Vaka kanıtları**: moderatörler açık bir vakaya kanıt ekleyebilir.
- **Lonca aidatları ve etkinliği**: bu ay kimin ödediğini kaydedin ve üye başına operasyon kayıtlarını görün.
- **Yapılar, borçlar, turnuvalar ve klipler**: Discord ile ortak dört yeni topluluk sayfası.
- **Oyun başarımları**: bot bir üyeye zindan turlarını ve uzmanlık seviyelerini gösterebiliyor.
- **Haftanız**: bitirdiklerinizi ve sırada olanları içeren tek sayfa.
- **Lonca üye listesi gönderileri**: bot her loncanın üye listesini bir Discord kanalında yayınlanmış tutabiliyor.
- **Kaynak raporu**: bot, barındırmayı planlamak için bellek, işlemci ve disk kullanımını kaydedebiliyor.
- **Sezon özeti**: sezon bittiğinde seviyeniz, puanlarınız ve ödülleriniz.
- **`/unwrapped`**: bot bir üyeye kendi yılını gösterebiliyor.
- **Şu an yayında**: hangi topluluk üyelerinin Twitch'te canlı yayında olduğunu görün.
- **Üs puanlamaları**: üyeler paylaşılan üslere bir ile beş yıldız arası puan verir.
- **Etkinlik galerisi**: onaylı etkinlik görselleri tek yerde.
- **Üs bakımı**: lonca subayları hangi üye üslerinin gücünün azaldığını görür.
- **Görev hatırlatmaları**: vadesi gelen görevlerinizi ve hedef ilerlemenizi Discord mesajı olarak almak için Görevler sayfasından katılın.
- **Yarışlarda sezon sıralaması**: her ayın haftalık ilk onları toplanıp bir sezon tablosu oluşturur.
- **Para kayıtlarınız**: Kişisel veriler artık banka ve kumarhane kayıtlarınızı indirebiliyor.
- **Çeviri kapsamı**: `npm run translations:coverage` henüz hiçbir dilin çeviremediği sayfa metinlerini listeler.
- **Okunmamış rozeti**: kurulu uygulamanın simgesi okunmamış bildiriminiz olduğunu gösterir.
- **Yılbaşı geri sayımı**: 26 Aralık'tan itibaren üst çubuğun altında New York saatiyle gece yarısına geri sayım yer alır.
- **Birikim hedefi**: Banka sayfasında kendi Solari hedefinizi belirleyin ve ilerlemeyi takip edin.
- **Neler değişti**: Değişiklik günlüğü sayfası son ziyaretinizden beri çıkan sürümleri belirtir.
- **Şehirdeki oyuncular**: Hizmet durumu sayfası Arrakeen ve Harko Village'da kaç oyuncu olduğunu gösterir.
- **Yolculuk ilerlemesi**: Yolculuk sekmesi hikâye, sözleşmeler, kodeks ve eğitimlerin ne kadarını yaptığınızı gösterir.
- **PvP sıcak noktaları ve kâşifler**: salt okunur oyun veritabanı girişi ayarlandığında oyuncuların en çok nerede dövüştüğünü ve en çok yeri kimin keşfettiğini görün.
- **Baharat oluşum tahmini**: baharat paneli yeni Deep Desert alanlarının yaklaşık ne sıklıkta belirdiğini, tahmin olarak işaretli gösterir.
- **Demo Modu**: `npm run demo` paneli örnek verilerle, tüm gerçek hizmetlerden kopuk olarak açar.
- **Önerilen hedefler**: Başarımlar sayfası en çok yaklaştığınız kilometre taşlarını gösterir.
- **Yarış rekorlarınız**: Başarımlar sayfası en iyi puanınızı, en iyi sıranızı ve sıralamaya girdiğiniz haftaları gösterir.
- **Kumarhane istatistikleri**: kumarhane geçmişi sayfasında oyun başına tur, galibiyet, yatırılan miktar ve en büyük kazanç.
- **Solari fiyat endeksi**: Pazar sayfası fiyatların bütün olarak nasıl hareket ettiğini grafikle gösterir.
- **En çok aranan eşyalar**: Pazar sayfası en çok üyenin izlediği eşyaları gösterir.
- **Başarım rozetleri** oyuncu kartınıza eklenebiliyor.
- Discord'da pazartesi günleri **haftalık lonca savaşları raporu**. 3.0.2 sürümü bot gerektirir.
- Bot sayfasında **botun ayarlarını dışa ve içe aktarın**.
- **Telefonlarda daha hızlı**: kurulu uygulama için Pazar ve Banka kısayolları ve dokunmatik ekranlarda daha büyük harita kontrolleri.
- **Yeni rehberler**: yeni bir topluluk kurma, sahip rehberi ve otomatik üretilen API rota listesi.

## [3.0.1] - 2026-12-21

### Yeni Özellikler

- **Video olarak Unwrapped**: yılınız, oynama süreniz, araçlarınız, banka aylarınız, rekorlarınız ve oyuncu tipinizle kendi tarayıcınızda video olarak oynar.
- **Unwrapped sesi ve paylaşımı**: kapatabileceğiniz bir müzik ve istediğiniz zaman durdurabileceğiniz bir paylaşım bağlantısı.
- **Noel manzarası**: ışıklı ağaçlar sayfanın önünde, kar da onların önünde duruyor ve Noel Baba şapkası logonun üzerinde.
- Daha kolay okunan kartlar: Portal ve üs kartları artık metni kesmiyor, yolculuk kartı ilerleme çubukları gösteriyor ve sezon vitrini daha kompakt.
- Sezon ödüllerinin "Discord adapter request failed" hatasıyla başarısız olması düzeltildi: talep artık Discord rollerinizi oyun sunucusuna gönderiyor.
- Unwrapped artık bir hikâye: mühürlü bir kartı açın, ardından kartlar duraklat düğmesi ve dokunarak ilerlemeyle kendiliğinden oynar; yeni oynama süresi, sıralama ve özet kartlarıyla.
- Processed Ice, inşaatçı ve oynama süresi sıralamaları ilk onu çubuklarla gösteriyor, banka sayfası da son 14 günde taşınan Solaris'i grafikle gösteriyor.
- Yüzen Ko-fi düğmesi kaldırıldı (yerini üst çubuk düğmesi aldı), Planla ve Karşılaştır artık telefondaki pazarda kesilmiyor ve takvim New York günleriyle çalışıyor.
- Yol haritası artık GitHub sorun kayıtları yerine paneldeki bir veri dosyasında tutuluyor.
- Masaüstü üst çubuğu artık sayfa boyunca uzanan ve kaydırırken üstte kalan dolu bir çubuk.
- Noel: ekranın alt kenarında biriken kar artık kartların önünde duruyor.
- Sitedeki tüm saatler artık New York saati (ET); günlük ekonomi, fiyat ve çalışma süresi toplamları, denetim tarih filtreleri ve yinelenen etkinlikler dahil.
- **Discord’da banka geçmişi**: `/bank history` geçmiş yatırma ve çekme işlemlerini sayfa başına on tane listeler. Bot 3.0.1 gerekir.
- **Discord’da ödüllerin**: `/bounty mine` koyduğun ödülleri ve biten her birinin nasıl sonuçlandığını gösterir. Bot 3.0.1 gerekir.
- **Discord'da düellolar**: `/duel`, iki üye arasında oyuncu bankalarından eşit bahisle yazı tura veya zar atışı oynatır; kesinti yoktur. Bot 3.0.1, banka ve Solari oyunu gerekir.
- **Günlük pazar raporu**: bot günde bir kez pazardaki en büyük fiyat artış ve düşüşlerini paylaşabilir. Bot 3.0.1 gerekir.
- **Sitede daha fazla Noel**: köşede ışıklı çamlar, ara sıra Noel Baba’nın kızağı, kenar çubuğundaki adda bir bere ve Portalda geri sayım.

### Düzeltmeler

- **Pterodactyl egg güncellemeleri**: panel egg'i artık botunki gibi otomatik güncellemeden sonra kurulan sürüme güncelleniyor. 3.0.1'e güncelledikten sonra sunucuyu bir kez yeniden başlatın.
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

## [2.0.46] - 2026-12-15

### Improvements

- **Sezon bileti savaş bileti olarak yeniden tasarlandı**: **Sezon bileti** sayfası artık gerçek bir ödül yolu gibi okunuyor. Sezon afişinin yanında bir seviye rozeti, daha kalın bir XP çubuğu ve sıradaki ödülünüzün önizlemesi var. Ödül yolunda her seviye için numaralı düğümlü, bulunduğunuz yere kadar dolu bir ilerleme rayı bulunur; yol sizi bekleyen ilk ödülde (veya mevcut seviyenizde) açılır ve oraya dönmek için bir **Seviyene atla** düğmesi vardır. Ödül kartları daha büyük; alındı (yeşil tik), alınmaya hazır (parlayan altın) ve kilitli (kilit, soluk görsel) durumları net ve her onuncu seviye daha geniş bir **Kilometre taşı ödülü** kartı. Seviye bölümleri (Seviye 1–10 vb.) her birinde ne kadar ilerlediğinizi gösterir. **Mevcutların Tümünü Al** artık aşağıdaki tam genişlikte çubuk yerine ödül yolunun üzerinde, otomatik ilerleme notu ince bir şerit ve tek hedef kategorili sezon, boş bir sırada yalnız bir kutu yerine tek geniş kart olarak gösteriyor. Sezon sayfaları her temada koyu görünümünü koruyor.

### Fixes

- **Tümünü Al artık ödüller hazır demeye devam etmiyor**: **Mevcutların Tümünü Al** her şeyi teslim ettikten sonra sezon bileti hâlâ "alınmaya hazır 1 ödül" diyebiliyordu. Sayfa, her ödülün teslim durumunu dışarıda bırakan sezon listesiyle açıldığından oyun içi eşyalı her açılmış ödül sonsuza kadar alınmamış sayılıyordu. Liste artık bunu içeriyor, böylece ödüller teslim edilir edilmez sayı düşüyor ve ödül kartı ancak oyun içi teslimat onaylanınca **Alındı** gösteriyor. Tümünü Al erken durduğunda (örneğin hâlâ oyuna giriş yapmış olduğunuz veya oyun sunucusu yanıt vermediği için) artık "Claim All finished" yerine bu nedeni gösteriyor.

## [2.0.45] - 2026-12-15

### Fixes

- **Sezon ilerlemesi eşitlemesi artık vekil sunucu sayfasında duraklamıyor**: Cloudflare veya Nginx arkasında otomatik sezon ilerlemesi eşitlemesi "The dashboard answered with a web page instead of season data (HTTP 502)" hatasıyla durabiliyordu. Panel boştaki bağlantıları 5 saniye sonra kapatıyordu, Cloudflare ise onları 15 dakikaya kadar yeniden kullanıyor; böylece bir eşitleme isteği tam kapanmakta olan bir bağlantıya düşebiliyordu ve Cloudflare bu tür isteği yeniden denemiyor. Panel artık boştaki bağlantıları Cloudflare ve Nginx'in yeniden kullanma süresinden daha uzun açık tutuyor, sezon sayfası da duraklama mesajı göstermeden önce başarısız eşitlemeyi 3 saniye sonra bir kez yeniden deniyor.
- **Sezon ilerlemesi eşitlemesi kıdemli karakterlerde de çalışıyor**: eşitleme bir karakterin gördüğü her yolculuk düğümünü saklıyordu; binlerce tamamlanmış kodeks, sözleşme veya hikâye kaydı olan karakter sezon takip kaydını boyut sınırının üzerine çıkarıyor ve her eşitleme başarısız oluyordu. Artık yalnızca hâlâ sayılabilecek düğümler saklanıyor (yeni tamamlananlar ve henüz bitmeyenler). Oyunun bildirmediği bir yolculuk grubu veya panelin okuyamadığı bir düğüm, tüm eşitlemeyi başarısız kılmak yerine atlanıyor.
- **Sezon hataları gerçek nedenlerini gösteriyor**: oyun verisi sorunları HTTP 502 ile yanıtlanıyordu; Cloudflare bunu kendi hata sayfasıyla değiştirdiği için sezon sayfası yalnızca "sezon verisi yerine bir web sayfası" aldığını söyleyebiliyordu. Artık Cloudflare'in geçirdiği durum kodları (422 ve 424) kullanılıyor, böylece asıl neden görünüyor ve sayfa normal zamanlamasıyla yeniden denemeyi sürdürüyor.
- **Egg güncellemesi Pterodactyl'e giriş yapamadığında net bir neden**: panelin yönetici alanı üzerinden yapılan otomatik egg güncellemesi, ne ters giderse gitsin "the panel refused the admin sign-in (500); check the admin user and password" kaydı düşüyordu. 500, panelin hata vermesidir, yanlış parola değildir: Pterodactyl 1.x, varsayılan olarak açık olan reCAPTCHA etkinken bu şekilde yanıt verir. Güncelleyici artık giriş sayfasını okuyor ve reCAPTCHA açıksa parolayı göndermeden durup **Admin → Settings → Advanced** altından kapatılmasını söylüyor. Diğer hatalar da ne oldukları ile adlandırılıyor: yanlış kullanıcı veya parola, reddedilen oturum, hız sınırlaması veya parola hakkında hiçbir şey söylemeyen bir panel sunucu hatası (panelin hata türüyle).

## [2.0.44] - 2026-12-15

### Improvements

- **Yuvarlak ilerleme çubukları**: paneldeki her ilerleme çubuğunun artık hem çubukta hem dolgusunda tamamen yuvarlak uçları var. Bu, Karakter sayfasındaki Hayatta Kalma çubuklarını (Can, Su, Baharat bağımlılığı, Sıcak bitkinliği ve Soğuk), başarım ilerlemesini, Coriolis fırtınası aşamalarını, sezon seviye ve hedef çubuklarını, üs sayfasındaki yapı parçalarını ve Unwrapped'teki hikâye çubuğunu kapsar. Can 260 / 205 gibi azami değeri aşan bir çubuk yine tam dolulukta durur ve sayılar oyunun bildirdiği gibi gösterilir.
- **Yuvarlak canlı harita kontrolleri**: canlı haritanın düğmeleri, yakınlaştırma kontrolleri, yan paneli, açıklaması, arama kutusu, işaretçi ayrıntıları ve katmanları artık panelin geri kalanıyla aynı yumuşak köşelere sahip. Tam ekran harita görünümü kenardan kenara kalıyor.
- **Yükleme metni yerine yükleme şekilleri**: lonca sekmeleri (ilan panosu, filo, projeler, anketler, başvurular, uygunluk, operasyonlar, şablonlar, kaynak istekleri, alıştırma, üs dizini ve Landsraad kampanyası), lonca bankası, oyuncu kartı ayarları ile yönetici ve sahip sayfaları artık yüklenirken tek bir "Yükleniyor…" satırı yerine yer tutucu kartlar gösteriyor, böylece sayfa şeklini koruyor. Ekran okuyucular yine aynı yükleme mesajını duyar. Canlı sohbet, üsler ve pazar yükleme ekranları da aynı parıltıyı kullanıyor.
- **İstatistik ızgaralarında boşluk yok**: Karakter sayfasında veya üs sayfasında tek sayıda istatistik olduğunda sonuncusu artık boş gri bir hücre bırakmak yerine tüm satırı kaplıyor.
- **Küçük köşe düzeltmeleri**: oyuncu kartlarındaki vurgu çizgisi artık kartın yuvarlak köşelerinin içinde, etkinlik ısı haritasının hücreleri ve açıklaması da daha yumuşak köşeli.
- **Kartlarda, düğmelerde ve menülerde daha yumuşak derinlik**: kartlar ve paneller hafif aydınlık bir üst kenarlı katmanlı gölge alıyor, düğmeler ve sekmeler hafif kabarık duruyor, menüler ve açılır formlar bir basamak yukarıda süzülüyor, ilerleme çubukları ve metin alanları hafifçe içe basılmış görünüyor. Gölgeler rengini temanızdan alır, böylece açık temalar gri yerine sıcak ve yumuşak gölgeler alır. Site alt bilgisi de artık temanızı izliyor, böylece logosu ve bağlantıları açık temalarda okunaklı kalıyor.
- **Güncel belgeler**: belge galerisindeki ve README'deki her ekran görüntüsü bu sürümden yeniden alındı; banka ve başarımlar sayfalarının yeni görselleri eklendi ve onur listesi, herkese açık oyuncu kartları ve sunucu yapılandırması sayfalarının artık kendi belge sayfaları var.
- **Tamamlanan yol haritası maddeleri yayınlandı görünüyor**: GitHub'da tamamlandı olarak kapatılan bir madde, üzerinde eski **Planlandı** veya **Test ediliyor** etiketi kalmış olsa bile artık yol haritası sayfasında her zaman **Yayınlandı** görünüyor.
- **Oyuncu bankası açılış kaydı**: banka açılış kontrol listesi artık bankanın canlı sunucuda ne zaman açıldığını kaydediyor ve yeni sunucular için kontrol listesi olarak kalıyor.

## [2.0.43] - 2026-12-14

### New Features

- **Topluluk kurallarını panelde düzenleyin**: yöneticiler Admin altında yeni bir **Kural kitabı** sayfasına sahip. Giriş, numaralı her bölüm ve kural, yaptırım adımları, doğrudan kalıcı yasaklamaya giden ihlaller ve kapanış sözleri buradadır ve Discord botunun bugün paylaştığı kurallardan başlar. Kaydetme, neyin değiştiğini kural numaraları üzerinden gösterir (örneğin **Kural 3.2 değişti** veya **Kural 8.6 eklendi**), herhangi bir kural yeni numara alacaksa önce onay ister, yönetici ek doğrulaması gerektirir ve denetim kaydına yazılır. Discord botu her kaydedilen sürümden kurallar gönderisini genellikle 15 saniye içinde yeniden oluşturur. Discord botu 2.0.32 gerektirir.
- **Kural kitabı geçmişi**: her kayıt, kimin, ne zaman kaydettiğini ve hangi kuralların değiştiğini içeren bir sürüm tutar. En yeni 30'u sayfada listelenir ve herhangi biri düzenleyiciye geri yüklenebilir.
- **Kural değişikliği bildirimleri**: **Discord kurallar kanalında değişiklik bildirimi paylaş** kutusunu işaretleyin ve üyelerin bilmesi gerekenleri yazın. Bot bildirimi değişen kural numaralarıyla kuralların altında bir kez paylaşır ve önceki bildirimi kaldırır.
- **Bot duyurularında bağlantı düğmeleri**: **Discord bot** sayfasının **Duyurular** sekmesinde yeni bir **Bağlantı düğmeleri** bölümü var. Her biri kendi metni ve `https://` bağlantısıyla en fazla beş düğme ekleyin; bot bunları duyurunun altında tek sırada tıklanabilir düğmeler olarak paylaşır, böylece gönderi metnine ham bağlantı yapıştırmaya gerek kalmaz. Düğmesiz duyurular eskisi gibi görünür. Discord botu 2.0.32 gerektirir; eski bot duyuruyu düğmeler olmadan paylaşır.
- **Bot duyurularında Çevir düğmesi**: **Duyurular** sekmesinden gönderilen duyurular artık bir **Çevir** düğmesiyle bitiyor. Basan her üye, duyurunun Discord botunun yapay zekâ modeli tarafından kendi Discord diline çevrilmiş gizli bir kopyasını alır ve kaç üye basarsa bassın her dil bir kez çevrilir. Düğmeyi kapatmak için formdaki **Çevir düğmesi ekle** işaretini kaldırın. Açıkken etiketi mesajın 3.500 karakterinin 33'ünü kullanır. Discord botu 2.0.32 gerektirir.

### Improvements

- **Bot API sözleşmesi her çekme isteğinde denetleniyor**: yeni bir Bot API Contract iş akışı, her çekme isteğinde ve `main` dalına yapılan gönderimlerde panelin bot API sözleşme testini ve Discord botunun kendi sözleşme testini `tests/fixtures/bot-api/` içindeki ortak örneklere karşı çalıştırıyor. Bot `main` dalında veya aynı örnekleri taşıyan açık bir bot çekme isteğinin ucunda test edilir; böylece bir bot rotasının isteğinde ya da yanıtında botun işleyemeyeceği bir değişiklik artık botta olduğu gibi panelde de başarısız olur. İki test yaklaşık bir dakikada biter ve denetim zorunlu birleştirme kapısının dışında kalır, böylece bot deposunda bekleyen bir değişiklik ilgisiz çekme isteklerini asla engellemez.

### Upgrade Notes

- Bir yönetici kural kitabını ilk kez kaydedene kadar Discord'da hiçbir şey değişmez; o zamana kadar bot yerleşik kurallarını paylaşmayı sürdürür. Eski bot da yerleşik kurallarını korur. İki tarafta da yeni ayar yok.

## [2.0.42] - 2026-12-14

### New Features

- **Aylara göre yol haritası planları**: yol haritası maddeleri artık her kartta gösterilen planlanan bir ay taşıyabiliyor (örneğin **Oca 2027**). Yeni bir **Hedef ay** filtresi tek bir ayı veya bütün bir çeyreği gösterir ve planlanan maddeler ay sırasıyla listelenir, böylece 2027 1. çeyrek planı ocaktan başlar. Planlanan ay bir plandır, söz değil.
- **Yol haritası sayfası yeniden tasarlandı**: yol haritası artık bir yıllık planlar için kurgulandı. Üstteki kutular her çeyreği (ve çeyrek planlamasından önce yayınlanan işleri) madde sayısı ve ilerleme çubuğuyla gösterir; birine tıklayınca o çeyrek aylara göre gruplanmış açılır. Her çeyrek, ilk maddelerini **Daha fazla göster** ile sunan daraltılabilir bir bölümdür; böylece sayfa artık uzun bir kart duvarına dönüşmüyor. Sade **Liste** görünümü varsayılandır, **Kartlar** görünümü bir tık uzakta. Duruma (artık sayılı hızlı düğmeler), önceliğe ve hedef aya yeni uygulama, alan ve tür filtreleri, plan sırasına, en çok oya veya son güncellemeye göre sıralama ve bir **Filtreleri temizle** düğmesi eklendi. Filtreler sayfa bağlantısında tutulur, böylece **Bu görünümün bağlantısını kopyala** tam gördüğünüzü paylaşır. Daha büyük, daha yüksek karşıtlıklı metin ve artık üç sütunu sıkıştırmayan bir telefon düzeni. Takip ve oy eskisi gibi çalışır.
- **Daha büyük yol haritaları**: yol haritası artık en son güncellenen 100 madde yerine depo başına 500 maddeye kadar okuyor, böylece eski maddeler uzun bir plandan düşmüyor.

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
- **Oyun başarımları**: bot bir üyeye zindan turlarını ve uzmanlık seviyelerini gösterebiliyor.
- **Haftanız**: bitirdiklerinizi ve sırada olanları içeren tek sayfa.
- **Lonca üye listesi gönderileri**: bot her loncanın üye listesini bir Discord kanalında yayınlanmış tutabiliyor.
- **Kaynak raporu**: bot, barındırmayı planlamak için bellek, işlemci ve disk kullanımını kaydedebiliyor.
- **Sezon özeti**: sezon bittiğinde seviyeniz, puanlarınız ve ödülleriniz.
- **`/unwrapped`**: bot bir üyeye kendi yılını gösterebiliyor.
- **Şu an yayında**: hangi topluluk üyelerinin Twitch'te canlı yayında olduğunu görün.
- **Üs puanlamaları**: üyeler paylaşılan üslere bir ile beş yıldız arası puan verir.
- **Etkinlik galerisi**: onaylı etkinlik görselleri tek yerde.
- **Üs bakımı kendini kontrol ediyor**: güncel tutmak için artık **Base upkeep**'i açman gerekmiyor. Panel, giriş yapmış her üyenin üslerinin suyunu ve jeneratör süresini yaklaşık 30 dakikada bir kendisi kontrol eder; böylece bakım kutusu açtığın anda hazırdır (anında okuma için **Refresh readings**'e bas) ve su geçmişi grafiği ziyaretlerin arasında da dolar. Bir üssün suyu veya jeneratör süresi uyarı seviyene düşerse (%10 su ve 24 saat jeneratör süresi ya da **Base plans**'taki kendi seviyelerin), Discord botu sana hangi üssün suya veya yakıta ihtiyacı olduğunu ve jeneratörün ne zaman bitmesinin beklendiğini söyleyen bir DM, kritikleşirse bir DM daha gönderir. Üs doldurulana kadar hiçbir şey tekrarlanmaz. DM'leri kapatmak için bakım kutusunda **Send me a Discord DM when water or generator runtime gets low** işaretini kaldır.
- **Discord DM ile pazar fiyat uyarıları**: **Market planner** izleme listesindeki fiyat uyarıları artık ilanları kontrol etmeni beklemiyor. Panel yaklaşık 10 dakikada bir izlenen her eşyanın en düşük satış fiyatını kontrol eder ve fiyat alt uyarına düştüğünde veya üst uyarına çıktığında Discord botu sana eşya, fiyat ve uyarınla bir DM gönderir. Her geçiş bir DM gönderir (bir sonrakinden önce fiyatın aralığına geri dönmesi gerekir) ve izlemenin bekleme süresi yine geçerlidir. Kapatmak için izleme listesinde **Send me a Discord DM when a watched price crosses my alert** işaretini kaldır.
- **Oyun başarımları**: bot bir üyeye zindan turlarını ve uzmanlık seviyelerini gösterebiliyor.
- **Haftanız**: bitirdiklerinizi ve sırada olanları içeren tek sayfa.
- **Lonca üye listesi gönderileri**: bot her loncanın üye listesini bir Discord kanalında yayınlanmış tutabiliyor.
- **Kaynak raporu**: bot, barındırmayı planlamak için bellek, işlemci ve disk kullanımını kaydedebiliyor.
- **Sezon özeti**: sezon bittiğinde seviyeniz, puanlarınız ve ödülleriniz.
- **`/unwrapped`**: bot bir üyeye kendi yılını gösterebiliyor.
- **Şu an yayında**: hangi topluluk üyelerinin Twitch'te canlı yayında olduğunu görün.
- **Üs puanlamaları**: üyeler paylaşılan üslere bir ile beş yıldız arası puan verir.
- **Etkinlik galerisi**: onaylı etkinlik görselleri tek yerde.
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

## [2.0.12] - 2026-12-02

### New Features

- **Tüm panel Almanca ve Fransızca**: her özellik sayfasının içindeki metinler (tablolar, formlar, kartlar, filtreler, düğmeler ve mesajlar) artık yalnızca sayfa başlıkları değil, alt bilgide seçtiğiniz dili izliyor. Tarayıcınız yalnızca okuduğunuz dili indirir.
- **Yol haritası etiketleri**: her yol haritası maddesi artık bir özellik mi, iyileştirme mi yoksa hata düzeltmesi mi olduğunu ve yayınlanana kadar önceliğinin ne kadar yüksek olduğunu (yüksek, orta veya düşük) gösteriyor. Durum ve kategori filtrelerinin yanında yeni bir **Öncelik** filtresi var ve devam eden işler **Devam ediyor** olarak etiketleniyor.

### Fixes

- **Daha akıcı oyuncu etkinliği grafiği**: Genel Bakış'taki Sunucu ritmi çizgisi, birkaç dakika bir okuma kaçtığında artık sivri uçlara ve kopukluklara bölünmüyor. Kısa boşluklar köprüleniyor ve çizgi hafifçe yumuşatılıyor; alt yazı yine gerçek zirveyi gösteriyor.
- **Güne ve saate göre etkinlik**: "Saate göre etkinlik" kutuları artık yerel gün ve saatinize göre ortalama çevrimiçi oyuncu sayısının haftalık ızgarası; sakinden yoğuna renklendirilmiş, en yoğun ve en sakin zamanlar belirtilmiş. Okuması olmayan saatler "Veri yok, 0 örnek" göstermek yerine işaretlenir.
- **Daha kısa Hizmet durumu sayfası**: yeniden başlatmalar "4 min 11 s" gibi sade bir süreyle tek satır olarak, yeniden başlatma, hata ve tipik süre özetiyle ve eski yeniden başlatmalar katlanmış şekilde gösteriliyor. Sağlık ve yeniden başlatma zaman çizelgesi de sade, her seferinde on kayıt ve **Daha fazla göster** ile.

### Upgrade Notes

- Kurulacak bir şey yok. Yeni yol haritası etiketleri `priority: high|medium|low` ve `type: feature|improvement|bug` GitHub etiketlerinden gelir ve güncellemeden hemen sonra görünür.

## [2.0.11] - 2026-12-02

### Security

- **Kendi oturum açma sistemimiz**: panel artık Auth.js beta sürümüne bağımlı değil. Discord ile giriş artık tek kullanımlık, tarayıcıya bağlı state ve PKCE içeren panelin kendi kodunu kullanıyor; böylece bir giriş bağlantısı yeniden oynatılamaz veya başka bir tarayıcıdan başlatılamaz. Her giriş yepyeni bir oturum alır ve çıkış yalnızca panelin kendisinden çalışır. Güncelleme boyunca girişiniz açık kalır: mevcut oturumlar çalışmaya devam eder.

### Upgrade Notes

- Değiştirilecek bir şey yok: Discord yönlendirme adresi `<APP_URL>/api/auth/callback/discord` olarak kalıyor ve `AUTH_SECRET` eskisi gibi kullanılıyor. Güncelleme sırasında Discord ekranının ortasında kalan bir girişin yeniden başlatılması gerekir.

## [2.0.10] - 2026-12-02

### New Features

- **Panelin daha fazlası Almanca ve Fransızca**: her sayfanın başlığı ve girişi, ana sayfa, giriş sayfası, hata ve "sayfa bulunamadı" sayfaları ve **Tekrar dene** gibi ortak mesajlar artık alt bilgide seçtiğiniz dili izliyor. Özellik sayfalarının içindeki metinler (tablolar, formlar ve kartlar) şimdilik hâlâ İngilizce.
- **Karakterinizi haritada canlı izleyin**: `CONSOLE_REALTIME_STREAM=true` ile harita, her üç saniyede bir denetlemek yerine kendi karakterinizi Console'un gerçek zamanlı akışından saniyede yaklaşık beş kez izler. Panel Console'a herkes için tek bir akış tutar, her üyeye yalnızca kendi konumunu gönderir, oturumunuzu ve karakter bağlantınızı her 30 saniyede bir yeniden denetler ve akış kullanılamadığında normal üç saniyelik güncellemelere döner. Realtime Data ve Players okuma izinli bir Console anahtarı gerektirir.
- **Hizip itibarı sezon hedefleri**: `SEASON_REPUTATION_OBJECTIVES=true` ile otomatik sezon planları, Hizip altında yer alan "Yeni hizip itibarı kazan" hedefini içerebilir. Yalnızca Console itibarın bağlı karakterinize ait olduğunu doğruladığında sunulur ve yalnızca izleme başladıktan sonra kazanılan itibar sayılır.
- **Lonca ve parti sohbeti taraması**: `npm run chat:survey` oyunun sohbet akışını birkaç dakika dinler ve lonca ile parti mesajlarının nasıl yönlendirildiğini ve düzenlendiğini hiçbir mesaj metni, ad veya kimlik kaydetmeden bildirir. Bu raporu paylaşmak, Canlı Sohbet'te lonca ve parti sohbetini göstermeye doğru bir sonraki adımdır.

### Upgrade Notes

- Yeni olan her şey siz açana kadar kapalıdır: `CONSOLE_REALTIME_STREAM` ve `SEASON_REPUTATION_OBJECTIVES` varsayılan olarak `false`. Dil değişiklikleri kurulum gerektirmez.

## [2.0.9] - 2026-12-01

### New Features

- **Yönetici alanı**: bir veya daha fazla Discord rolüne `ADMINISTRATOR_DISCORD_ROLE_IDS` ile yönetici erişimi verin; bu üyeler `/admin` sayfasını açabilir (adresiyle; menüde değil). Erişim her sayfada ve işlemde Discord'dan yeniden denetlenir, bu yüzden rolü almak erişimi hemen kaldırır. Veri değiştiren her şey önce yakın tarihli bir giriş veya yönetici bunu açtıysa kimlik doğrulama uygulamasından bir kod ister (on tek kullanımlık kurtarma koduyla). Uygulama kodunu zorunlu kılmak için `ADMIN_REQUIRE_TWO_STEP=true` ayarlayın. Her adım denetim kaydındadır.
- **Takılan Solaris aktarımlarını düzeltin**: yöneticiler `/admin/transfers` sayfasında bitmemiş her kumarhane yatırma veya çekme işlemini görür ve sonucu bilinmeyen birini, oyuncunun Solaris'ini Console'da denetledikten sonra zorunlu bir gerekçeyle **tamamlandı** veya **başarısız** olarak kapatabilir. Başarısız bir çekmenin Solaris'i cüzdana döner. Oyuna hiçbir şey gönderilmez ve bir aktarım asla iki kez kapatılamaz.
- **Sağlık genel bakışı ve daha kapsamlı ölçümler**: `/admin/health` sayfa başına istek oranları ve hatalarını, Console ve Redis yanıt sürelerini, arka plan işlerini ve önbellekleri bir bakışta gösterir. `/api/metrics` artık rota başına istek ve gecikmeyi, Console çağrılarını, Redis komut sürelerini ve iş çalışmalarını da bildirir.
- **Zamanlanmış Redis yedekleri**: `REDIS_BACKUP_DIR` ayarlayın; panel her gün Redis'inin sıkıştırılmış, sağlama toplamlı bir yedeğini yazar (`REDIS_BACKUP_INTERVAL_HOURS`, `REDIS_BACKUP_RETENTION` kadarını tutar, varsayılan 14). Oturumlar, önbellekler ve diğer kısa ömürlü veriler dışarıda bırakılır. `npm run redis:backup` yedekleri oluşturur, listeler, doğrular ve geri yükler (önce deneme çalışması; `--replace` demediğiniz sürece yalnızca eksik anahtarları ekler). Durum ve dosyalar `/admin/backups` sayfasındadır.
- **Üs ilanlarının süresi dolabilir, bildirilebilir ve denetlenebilir**: `MARKETPLACE_LISTING_DAYS` ayarlayın; ilanlar yayınlanmalarından veya yenilenmelerinden bu kadar gün sonra katalogdan çıkar; sahipler bir hafta önce gelen kutusu hatırlatması alır ve **İlanı yenile** onu geri koyar. Her üye **İlanı bildir** diyebilir; bu bir moderatör vakası açar. Moderatörler ve yöneticiler `/moderation/marketplace` sayfasında sahibin göreceği bir gerekçeyle bir ilanı **Gizle**, **Kaldır** veya **Geri yükle** yapabilir.
- **Yol haritası maddelerini takip edin**: `/roadmap` üzerinde bir maddeyi **Takip et**, durumu değiştiğinde (örneğin Test ediliyor veya Yayınlandı) gelen kutunuza uyarı gelsin.
- **Solaris cüzdanı her cihazda canlı güncelleniyor**: bahis, ödeme, aktarım veya yükleme artık giriş yaptığınız her cihazdaki her açık kumarhane sekmesinde bakiyeyi kısa sürede güncelliyor. Yalnızca "bir şey değişti" sinyali gönderilir; her sekme kendi bakiyesini yeniden yükler.
- **Cihaz bildirimleri**: gelen kutusu ayarlarında **Cihaz bildirimleri**'ni açın; yeni uyarılar, panel açık olmasa bile o telefonda veya bilgisayarda sistem bildirimi olarak görünür. Sessize aldığınız kategorilere, bekleme sürelerine ve sessiz saatlere uyar, yalnızca hangi kategoride haber olduğunu söyler (asla ayrıntıyı değil) ve o cihaz çıkış yapınca durur. Sunucu işletmecisi bunu `npm run push:keys` ile bir kez açar.
- **Tüm Canlı Sohbet'te arama ve tarayıcılar arası sessize alma**: **Tüm geçmişte ara**, panelin o harita için hâlâ sakladığı her şeyde adla veya metinle mesaj bulur, her seferinde 50 adet daha geriye gider. Sessize alınan gönderenler artık hesabınıza kaydediliyor, böylece liste her tarayıcıda sizinle gelir ve sunucu onları geçmişten, aramadan ve canlı akıştan çıkarır.
- **Lonca operasyonları, anketler ve etkinlikler için Discord hatırlatmaları**: lonca liderleri bunları **Operasyonlar → Discord hatırlatmaları** altında açar: her operasyondan önce en fazla üç hatırlatma (kaydolan herkese özel mesajla veya bir kanalda onları etiketleyerek), operasyonun zamanı veya buluşma noktası değiştiğinde ya da iptal edildiğinde bildirimler ve anket açılış ve kapanışları. Bir topluluk etkinliğine kaydolan üyeler başlamadan önce özel mesaj alır (`EVENT_REMINDER_MINUTES`, varsayılan 60 ve 10 dakika). Bunları Arrakis botu gönderir; panel Discord'a asla kendisi bağlanmaz.
- **Daha çeşitli sezon planları**: otomatik sezon hedefleri artık son üç sezonunuzu hatırlıyor, böylece aynı türler daha seyrek çıkıyor ve geçen sezon planının çoğunu bitirdiyseniz hedefler biraz büyüyor, azını bitirdiyseniz küçülüyor.
- **Harita işaretçiniz süzülüyor**: canlı haritadaki karakter işaretçiniz artık konum okumaları arasında zıplamak yerine yumuşakça hareket ediyor; ışınlanma, dünya değişimi veya azaltılmış hareketi tercih ettiğinizde yine doğrudan oraya atlıyor.
- **Sürümler kurulmadan önce denetleniyor**: kurulum aracı ve otomatik güncelleyici artık sağlama toplamı denetimine ek olarak, GitHub'ın imzalı derleme kaynağı kaydından, sürüm arşivinin bu deponun `main` üzerindeki sürüm iş akışı tarafından derlendiğini kurmadan önce doğruluyor. Eşleşen imzalı kaydı olmayan sürüm reddedilir. `AUTO_UPDATE_ATTESTATION=off` ayarını yalnızca sunucunuz GitHub API'sine erişemiyorsa yapın.
- **Almanca ve Fransızca**: alt bilgideki yeni **Dil** menüsünden **Deutsch** veya **Français** seçin. Gezinme, menüler ve alt bilgi çevrildi ve panel seçiminizi hesabınızda hatırlar. Seçim yoksa tarayıcınızın dilini izler. Özellik sayfaları şimdilik İngilizce.

### Fixes

- **Oyuncu etkinliği grafiği artık akıcı**: portaldaki "Sunucu ritmi" grafiği artık dikenli bir barkod gibi görünmüyor. Okumalar 15 dakikalık dilimlerde ortalanıp hafif dolgulu ve soluk kılavuz çizgili yumuşak bir eğri olarak çiziliyor. Eğri geçtiği okumaların üstüne veya altına taşmaz, veri toplamadaki boşluklar yine kopukluk olarak görünür ve **Zirve** yine en yüksek tekil okumayı gösterir.

### Upgrade Notes

- Yeni olan her şey siz kurana kadar kapalı veya zararsızdır. İsteğe bağlı ayarlar: yönetici alanı için `ADMINISTRATOR_DISCORD_ROLE_IDS` ve `ADMIN_REQUIRE_TWO_STEP`, yedekler için `REDIS_BACKUP_DIR` (ayrıca `REDIS_BACKUP_INTERVAL_HOURS` ve `REDIS_BACKUP_RETENTION`), ilan süresi için `MARKETPLACE_LISTING_DAYS` ve etkinlik hatırlatmaları için `EVENT_REMINDER_MINUTES` (`0` kapatır).
- Cihaz bildirimleri: `npm run push:keys` komutunu bir kez çalıştırın ve yazdırılan `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` (gizli tutun) ve `WEB_PUSH_SUBJECT` (bir `mailto:` veya `https:` iletişim adresi) değerlerini ayarlayın. `APP_URL` herkese açık HTTPS adresi olmalıdır.
- Discord hatırlatmaları için bot 2.0.9 veya üzeri olmalı ve `DASHBOARD_URL` ile `DASHBOARD_API_TOKEN` (panelin `BOT_API_TOKEN` değeri) ayarlanmış olmalıdır.
- Derleme kaynağı bu sürümden itibaren denetlenir (`AUTO_UPDATE_ATTESTATION=check`, varsayılan). Güncelleyici ve kurulum aracının `api.github.com` adresine erişmesi gerekir; sürümleri bulmak için zaten erişiyorlar.

## [2.0.7] - 2026-11-28

### New Features

- **Panel bağlantıları Discord'da daha iyi görünüyor**: Discord'da panelin bağlantısını paylaşmak artık sade önizleme yerine düzgün bir kart gösteriyor: Arrakis Control başlığı ve logosu, kısa bir açıklama, neler yapabileceğiniz (3B canlı haritalar, üsleriniz, tek çalışma alanı) ve **Giriş yap**, **Haritayı aç** ve **Yenilikler** düğmeleri. Discord'un yeni bileşen bağlantı önizlemelerini kullanır; bunları gösteremeyen yerler yine normal önizlemeyi alır.
- **Sunucu işletmecileri için ölçümler**: `METRICS_TOKEN` ayarlayıp Prometheus'u (veya herhangi bir toplayıcıyı) `/api/metrics` adresine yönlendirerek panelin belleğini, çalışma süresini, olay döngüsü gecikmesini ve ortak önbelleğin ne kadar iyi çalıştığını izleyin. Token ayarlayana kadar kapalıdır, her istekte o token'ı ister ve asla üye verisi içermez. Bkz. `docs/administration/monitoring.md`.
- **Yol haritasında oy verin**: giriş yapmış üyeler artık `/roadmap` üzerinde planlanan ve devam eden maddelere oy verebilir (kişi başı bir oy, geri almak için tekrar tıklayın) ve herkes her maddenin kaç oyu olduğunu görür; böylece topluluğun en çok neyi istediği anlaşılır. Kimin oy verdiği asla gösterilmez.
- **Paneli uygulama olarak kurun**: Chrome, Edge ve Android artık Arrakis Control'ü adres çubuğundan veya menüden kurabilir (**Uygulamayı yükle** / **Ana ekrana ekle**), iPhone'da Safari ise **Paylaş → Ana Ekrana Ekle** ile. Arrakis simgesiyle kendi penceresinde açılır ve canlı harita, gelen kutunuz ve yenilikler için kısayolları vardır. Çevrimdışı kullanım için hiçbir şey kaydedilmez, bu yüzden site gibi bağlantı gerektirir.
- **Canlı Sohbet'te arama ve sessize alma**: yüklenen mesajları adla veya metinle arayın ve bir göndereni sessize alarak mesajlarını bu tarayıcıda gizleyin (istediğiniz zaman **Sessize alınanlar** üzerinden açın). Sessize alma yalnızca sizin gördüğünüzü değiştirir: hiçbir şey silinmez ve diğer üyeler yine her şeyi görür.
- **Solaris cüzdanınız sekmeler arasında eşit kalıyor**: bir sekmedeki bahis, ödeme, aktarım veya yükleme artık aynı tarayıcının diğer açık sekmelerindeki bakiyenizi, onlara dönmenizi beklemeden hemen güncelliyor. Sekmeler arasında yalnızca "bir şey değişti" sinyali geçer; her sekme kendi bakiyesini sunucudan yeniden yükler. Diğer cihazlar yine açtığınızda güncellenir.
- **Denetleyebileceğiniz imzalı sürümler**: 2.0.7'den itibaren her sürüm, arşivi, bildirimi ve egg'i için imzalı bir derleme kaynağı kanıtı taşır; böylece bir indirmenin bu deponun sürüm iş akışından geldiğini `gh attestation verify <file> --repo RealXKenny/Arrakis-Control-Dashboard` ile doğrulayabilirsiniz. Kurulum aracı ve otomatik güncelleyici şimdilik sağlama toplamı denetimini kullanmaya devam ediyor.
- **Redis Cluster her değişiklikte test ediliyor**: tam Redis entegrasyon paketi artık her çekme isteğinde altı düğümlü bir Redis Cluster üzerinde de çalışıyor ve sürümden önce geçmesi gerekiyor; Redis imajı kesin bir sürüme sabitlendi. Cluster kurulumları tek Redis sunucusuyla aynı kapsamı alıyor.

### Fixes

- **Konsol başlangıçta yeniden temizleniyor ve botunki gibi okunuyor**: panel artık botta olduğu gibi konsolu temizleyip önce Arrakis Control afişini gösteriyor, böylece yeniden başlatma temiz ekranda başlıyor. Her satırın tek bir zaman damgası, düzeyi ve renkli kategorisi var: panelin kendi satırları artık ikinci bir `NEXT` önekine sarılmıyor (bu zaman damgasını ikiliyor ve ayrıntı satırlarını ayırıyordu) ve Next.js başlangıç afişi tek bir `STARTUP` satırına indirildi ("Next.js 16.4.6 ready in 312ms"). Next.js'in yazdırdığı diğer her şey yine kendi `NEXT` kategorisinde görünür.

### Upgrade Notes

- Discord kartı için `APP_URL` panelin herkese açık adresine ayarlanmış olmalı (giriş çalışıyorsa zaten ayarlıdır); olmadan Discord normal önizlemeyi gösterir. Discord bir önizlemeyi yaklaşık 30 dakika tutar, bu yüzden güncellemeden önce paylaşılan bir bağlantı o zamana kadar eski önizlemeyi gösterebilir.
- İsteğe bağlı: `/api/metrics` özelliğini açmak için `METRICS_TOKEN` ayarlayın (en az 32 rastgele karakter).
- Kurulacak bir şey yok. Botta olduğu gibi konsol yalnızca terminalde veya Pterodactyl kapsayıcısında temizlenir; çıktı yönlendirildiğinde veya `NO_COLOR` / `LOG_COLOR=never` ayarlandığında asla temizlenmez. Yeniden başlatmadan önce yazdırılan güncelleme satırları da onunla temizlenir.

## [2.0.6] - 2026-11-28

### New Features

- **Nerede oturum açtığınızı görün**: yeni **Oturum açılmış cihazlar** sayfası (Kişisel → Gizlilik ve hesap menüsünde) hesabınızda oturum açmış her tarayıcı ve uygulamayı "Firefox on Windows" gibi kaba bir adla, ne zaman giriş yaptığı ve en son ne zaman kullanıldığıyla listeler. **Çıkış yap** tanımadığınız tek bir cihazı kapatır, **Her yerden çıkış yap** (onaylamak için `SIGN OUT EVERYWHERE` yazın) bulunduğunuz dahil tüm oturumları bir kerede kapatır. Yalnızca o kaba cihaz adı ve zamanlar saklanır: IP adresi veya konum yok.
- **Kişisel verilerinizde ilerleme**: **Kişisel veriler** sayfası artık ilerleme planlayıcınızı (hedefler, araştırma ve tarif listeleri, yetenek yapıları, yolculuk işaretleri, kontrol listesi ve defter) ve gözlem günlüğünüzü içeriyor; bunları diğer verilerinizle dışa aktarabilir veya silebilirsiniz. İkisi de şu an bağlı karakterinize aittir; bağlı karakter yoksa veya bağlantı şu an doğrulanamıyorsa kullanılamıyor olarak görünür ve hiçbir şey okunmaz ya da değiştirilmez.

### Upgrade Notes

- Kurulacak bir şey yok. 2.0.6'dan önce yapılan girişler yeniden kullanıldığında cihaz listesinde görünür; **Her yerden çıkış yap** onları da sonlandırır.

## [2.0.5] - 2026-11-27

### New Features

- **Ödüllü haftalık Solaris sıralaması**: `/solaris` sayfasındaki yeni **Bu hafta** sekmesi karakterleri pazartesi 00:00 UTC'den beri kazandıkları Solaris'e göre sıralar, böylece her hafta herkesin yeni bir şansı olur. Kendi kendine çalışır: tablo birkaç dakikada bir kaydedilir, hafta otomatik kapanır ve geçen haftanın kazananları gösterilir. İlk sıralara ödül ödemek için `SOLARIS_WEEKLY_PRIZES` ayarlayın (örneğin `500000,250000,100000`); kazananlar oyundan çıkmışken sayfadaki **Ödülü al** ile alır, kumarhaneyle aynı denetimli Solaris ödemesi kullanılır (asla iki kez ödenmez, oyun onaylamadığında asla yeniden gönderilmez). Tutarları ayarlayana kadar ödüller kapalıdır.
- **Solaris sıralamasında bankadaki Solari**: bir karakterin toplamı artık bankadaki Solari Credit'i (Karakter sayfasındaki "Personal reserves") ile üzerinde taşıdığı Solaris paralarının toplamı ve tablo banka, para ve toplamı gösteriyor.

### Fixes

- **Yakınlık sohbeti oyunun gönderdiği şekilde alınıyor**: oyun yakınlık sohbetini `chat.proximity` adresine yönlendiriyor ve Sohbet Köprüsü artık aracının `chat.intercept` akışına, yalnızca `chat.proximity` hedefli kopyaları geçiren özel bir headers exchange üzerinden bağlanıyor; böylece fısıltılar, lonca ve parti sohbeti panele asla ulaşmıyor. Yakınlık sohbeti Canlı Sohbet'te yalnızca dinlenen yeni bir **Yakınlık (yakındakiler)** hedefi altında görünür, her mesaj bir kez saklanır ve konuşan kişi aracının doğruladığı kullanıcıdan gelir. `CHAT_PROXIMITY_ENABLED=true` ile açın.
- **Solaris sıralaması 0 karakter gösteriyordu**: Console'un oyuncu listesinde `player_id` arıyordu, oysa Console karakter kimliğine `actor_id` diyor; bu yüzden her karakter atlanıyor ve boş bir tablo önbelleğe alınıyordu. Artık doğru kimliği okuyor ve kullanılabilir kimliği olmayan bir oyuncu listesi boş tablo olarak önbelleğe alınmak yerine reddediliyor.
- **Bayat Solaris tablosu artık sayfayı açtığınızda yenileniyor** ve sayfa eski bir okumada beklemek yerine yeni sayılar gelene kadar her dakika tekrar bakıyor.

### Upgrade Notes

- **Yakınlık sohbeti yeni RabbitMQ izinleri gerektiriyor**: sohbet kullanıcısına `arrakis-chat-filter-.*` üzerinde yapılandırma, yazma ve okuma, `chat.intercept` üzerinde okuma izni gerekir. Komut `docs/features/live-chat.md` içindeki "Proximity chat" altındadır. İzin olmadan harita sohbeti çalışmaya devam eder ve köprü hangi adımın reddedildiğini kaydeder.
- İsteğe bağlı: haftalık ödülleri açmak için `SOLARIS_WEEKLY_PRIZES` ayarlayın. Ödül ödemek, sezon ödülü teslimatı gibi, Console API anahtarının oyunculara yazma izni olmasını ve HTTPS Console adresi gerektirir. İlk hafta 2.0.5 çalışır çalışmaz saymaya başlar.

## [2.0.4] - 2026-11-27

### New Features

- **Canlı Sohbet'te yakınlık sohbeti**: `CHAT_PROXIMITY_ENABLED=true` ayarlayın; sohbet sunucularınızda duyulan yakın oyun sohbeti Canlı Sohbet'te Yakınlık rozetiyle görünür. Salt okunurdur ve varsayılan olarak kapalıdır; fısıltılar, lonca ve parti sohbeti asla gösterilmez. Oyununuzun yakınlık sohbetini RabbitMQ üzerinden gönderip göndermediğinin hâlâ canlı olarak denetlenmesi gerekir (botun sohbet köprüsü gördüğü sohbet türlerini kaydeder).

### Fixes

- **Panelin 2.0.3 değişiklik günlüğü Discord'da hiç paylaşılmamıştı**: bot panel sürümlerini panelin yayınlanmış değişiklik günlüğünden (`docs/changelog/dashboard.md`) paylaşır ve 2.0.3 orada yoktu. Şimdi eklendi, böylece bu sürüm çalışır çalışmaz bot 2.0.3 notlarını paylaşır ve bir test her sürümün kendi notlarını taşıdığından emin olur.
- **Güncellemeler artık hazır satırını beklerken takılmıyor**: güncelleme denetleyicisi yeni sürümün hazır satırını sonsuza kadar bekliyordu. 2.0.1'den 2.0.2'ye geçen bir panel (bu satırı hiç yazmamıştı) çalışmaya devam ediyor ama güncelleme denetlemeyi bırakıyordu. `AUTO_UPDATE_HEALTH_SECONDS` süresinin iki katı sonra hazır satırını yazmayan sürüm artık geri alınıyor. Güncelleyici botla ortaktır.

### Upgrade Notes

- 2.0.1'den 2.0.2'ye güncellenen bir panel hâlâ o hazır satırını bekliyor ve güncellenmiyor olabilir. Panel sunucusunu bir kez yeniden başlatın: 2.0.1'e döner ve ardından en yeni sürümü kurar.

## [2.0.3] - 2026-11-27

### New Features

- **Solaris sıralaması** (`/solaris`, Topluluk altında zindan sıralamasının yanında): karakterler sahip oldukları Solaris'e göre sıralanır; manşet sayılar (sıralanan karakterler, eldeki Solaris, en zengin, medyan), ad araması ve kendi sıranız. Bakiyeler, izleyici başına değil, Redis önbelleği üzerinden paylaşılan her 10 dakikada bir yenilemeyle Console'un oyuncu rotalarından gelir ve tarayıcıya yalnızca karakter adları ve bakiyeler ulaşır. Okunamayan bakiyeler sıfır gösterilmek yerine dışarıda bırakılıp sayılır.
- **Unwrapped** (`/unwrapped`, Topluluk altında): kaydırılabilir kartlar halinde yıl özeti; bir set sunucu için (yayınlanan sürümler, en büyük sürüm, zindan turları ve en hızlı bitiriş, elde tutulan Solaris, yayınlanan yol haritası maddeleri) ve bir set sizin için (zindan rekorlarınız ve sunucu rekorlarınız, Solaris sıranız ve ilerleme günlüğünüz izliyorsa kazandığınız seviye ve deneyim). Yalnızca panelin zaten sakladığı verileri kullanır: arkasında veri olmayan kart sıfır gösterilmek yerine çıkarılır ve tüm zamanlar ya da şu anki rakamlar kartta bunu belirtir.

### Fixes

- **Güncellemeler artık `package-lock.json` yüzünden durmuyor**: npm kilit dosyasını kendisi yeniden yazar (örneğin egg yeniden kurulumunda), güncelleyici de buna yerel değişiklik deyip güncellemeyi reddediyordu. Botla ortak güncelleyici artık `package-lock.json` ve `npm-shrinkwrap.json` dosyalarını her zaman sürümdeki kopyayla değiştiriyor. Düzenlediğiniz dosyalar eskisi gibi korunur.
- **Başlangıç algılanıyor**: panel, güncelleme denetleyicisinin sağlık denetiminin ve Pterodactyl egg'inin beklediği `Arrakis Control Dashboard is listening` satırını hiç yazdırmıyordu, bu yüzden panel "Starting" durumunda kalabiliyor ve kurulan güncelleme asla sağlıklı olarak onaylanmıyordu. Başlatıcının hazır satırı artık tam olarak bunu söylüyor.
- **Her konsol satırı ortak düzeni koruyor**: Next.js'in kendi başlangıç satırları ve başlatıcının mesajları (`.env` taşıma notları dahil) aynı stilde `NEXT` ve `STARTUP` altında yazdırılır, konsoldan uzun bir mesaj (Pterodactyl içinde 120 sütun) zaman damgasının altına sarmak yerine kendi kapsamının altında girintili satırlarda devam eder ve 12 karakterlik sütundan uzun kapsamlar kısa bir ad yazdırır.

### Upgrade Notes

- `Conflict: package-lock.json` ile 2.0.1'de takılan sunucu hâlâ eski güncelleyiciyi çalıştırır. Panelin Dosya Yöneticisinde `package-lock.json` dosyasını silip bir kez yeniden başlatın; güncelleme ardından en yeni sürümü kurar.

## [2.0.2] - 2026-11-27

### New Features

- **Anında güncellemeler**: panel ve bot artık bir sonraki zamanlanmış denetimi beklemek yerine yeni bir sürümü yayınlandıktan yaklaşık 30 saniye içinde kurabiliyor. İki depoya da sürüm olayları için `/api/v2/updates/github` adresine yönelen ve `UPDATE_WEBHOOK_SECRET` ile imzalanan bir GitHub webhook'u ekleyin; panel imzayı denetleyip yeni sürümü not eder, panel ve botun güncelleme denetleyicileri (`AUTO_UPDATE_SIGNAL_URL`) her `AUTO_UPDATE_SIGNAL_SECONDS` saniyede buna bakar. Bu not yalnızca denetimi erken başlatır: sürüm yine GitHub'dan alınıp dosya dosya doğrulanır ve kanal, sabitleme, bakım penceresi, atlanan sürümler ve geri alma yine geçerlidir. Zamanlanmış denetim yedek olarak açık kalır.
- **Zindan sıralaması öne çıkanları**: bir sıra manşet sayı (rekoru olan zindanlar, sayılan turlar, en hızlı bitiriş, en çok yapılan) ve en çok sunucu rekoruna sahip karakterler.
- Rekorlar ve kişisel sekmelerde **parti boyutu filtresi**: tek, ikili veya grup (3+).
- **Sunucu rekoruna fark**: son turlar ve kişisel en iyiler "Sunucu rekoru" rozeti veya rekorun ne kadar gerisinde olduklarını gösterir; kişisel sekme sahip olduğunuz sunucu rekorlarını sayar.

### Fixes

- **2.0.0 sunucusunu otomatik güncellemelere taşıma**: 2.0.0 kurulumunda güncelleyici yok ve `package.json` dosyasında güncelleyicinin okuduğu sürüm ayarları eksik, bu yüzden kendini asla güncelleyemiyordu. Böyle bir sunucuyu panelden yeniden kurmak artık yalnızca doğrulanmış güncelleyici dosyalarını ve `.arrakis/bootstrap.json` dosyasını (sürüm ayarları) ekler, mevcut hiçbir dosyayı değiştirmez ve ayarlanacak başlangıç komutunu yazdırır. Güncelleyici ardından bir sonraki başlangıçta en yeni sürümü kurar; `.env`, sertifikalar ve kendi dosyalarınız korunur.

### Upgrade Notes

- Hâlâ 2.0.0 çalıştıran bir sunucuda: Redis'i yedekleyin, yeni egg'i içe aktarın, **Reinstall Server** seçin, ardından **Admin → Servers → Startup** altından başlangıç komutunu `cd /home/container && exec node scripts/deployment/updater/supervisor.mjs` yapıp yeniden başlatın. Egg içe aktarmak mevcut bir sunucunun başlangıç komutunu değiştirmez. Adımlar `docs/deployment/automatic-updates.md` içindedir.
- Güncelleyicili 2.0.1'de olan sunucular kendiliğinden güncellenir.
- Anında güncellemeleri açmak için panelde `UPDATE_WEBHOOK_SECRET` (32 karakter veya daha fazla) ayarlayın, iki GitHub deposuna da payload URL'si `https://<your dashboard>/api/v2/updates/github`, içerik türü `application/json`, aynı gizli anahtar ve yalnızca **Releases** olayı olan bir webhook ekleyin, ardından botta `AUTO_UPDATE_SIGNAL_URL=https://<your dashboard>/api/v2/updates/signal` ayarlayın. Bunlar olmadan güncellemeler olağan zamanlamasında kalır. Adımlar `docs/deployment/automatic-updates.md` içindedir.

## [2.0.1] - 2026-11-26

### New Features

- **Zindan sıralaması** (`/dungeons`, Topluluk altında): her zindan ve zorluk için en hızlı tur, zindan ve zorluk filtreli ve sayfalı son turlar ve bağlı karakterinizden kişisel en iyileriniz. Yalnızca Console'un belgelenmiş `/api/dungeons/leaderboard` ve `/api/dungeons/runs` uç noktalarını okur, verinin en son ne zaman güncellendiğini gösterir, sayfa görünürken otomatik yenilenir ve Console'a erişilemediğinde son iyi okumayı net bir "Cached" etiketiyle tutar. Karakterini silen parti üyeleri adsız kalır.
- **Herkese açık yol haritası** (`/roadmap`): iki Arrakis Control deposundan planlanan, devam eden, test edilen ve yayınlanan işler. Yalnızca `roadmap` etiketli sorun kayıtları görünür; security, private, internal, confidential veya embargoed etiketli hiçbir şey görünmez, çekme istekleri hariç tutulur ve hedef sürüm veya bitiş tarihi yalnızca bir bakımcı sorunun kilometre taşında ayarladıysa gösterilir.
- **Pterodactyl için otomatik güncellemeler**: egg artık başlangıçta ve zamanlamaya göre doğrulanmış sürümleri kuran bir güncelleme denetleyicisi başlatıyor (kararlı veya ön sürüm kanalı, sürüm sabitleme, aralık, isteğe bağlı UTC bakım penceresi, isteğe bağlı salt okunur token). Her dosya sürümün sağlama toplamına, GitHub özetine ve dosya bazlı yeni bir bildirime karşı denetlenir; panel durdurulmadan önce sürüm hazırlık klasöründe derlenir; değiştirdiğiniz veya eklediğiniz hiçbir dosyanın üzerine yazılmaz ve başlamayan sürüm geri alınıp atlanır.

### Improvements

- Merkezi bir Redis önbelleği artık her izleyicinin paylaştığı Console okumalarını (harita katmanları, çevrimiçi sayısı, oyuncu toplamları, yeniden başlatma geçmişi, eşya kataloğu, merkez ilgi noktaları, zindan rekorları ve yol haritası) destekliyor: kaç kişi izlerse izlesin yenileme başına tek üst hizmet isteği, bayat verinin arka planda yenilenmesi, kesintilerde son iyi okumalar, örnekler arasında dağıtık yenileme kilitleri, sürümlü ve doğrulanmış kayıtlar ve Redis Cluster desteği. Güvenlik açısından hassas işlemler asla önbellekteki veriyi kullanmaz. Bkz. `docs/architecture/caching.md`.
- Dune Console okumalarının artık yapılandırılabilir bir zaman aşımı (`DUNE_API_TIMEOUT_MS`, varsayılan 20 saniye; durum yoklaması en fazla 10 saniye kalır), `Retry-After` değerine uyan en fazla iki rastgele gecikmeli yeniden denemesi ve kesinti sırasında hızlı başarısız olan bir devre kesicisi var. Yazmalar asla yeniden denenmez.
- `Provider network failure … /api/server/status duration ms=5001` uyarısı kalktı: tek tek kurtarılabilir hatalar DEBUG düzeyinde kaydedilir, süren kesinti tek bir uyarı (ve en fazla on dakikada bir kısa özet), toparlanma ise tek bilgi satırı üretir. Başarısız yazmalar için yine uyarılır.
- Arka planda yenilenen sayfalar sekme gizliyken duraklıyor ve sunucunun zaten işlediği veriyi yeniden getirmiyor.
- Pterodactyl egg'i artık her uygulama ayarını (canlı sohbet, RabbitMQ TLS, kumarhane, Poker Activity, etkinlik inceleyicileri, Console zaman aşımı, zindan ve yol haritası ayarları) sunuyor ve RabbitMQ ile GitHub kimlik bilgilerini panel kullanıcılarından gizliyor. Testler egg'i, `.env.example` dosyasını ve ortam şemasını eşit tutuyor.

- Redis bağlantı sorunları artık nedeniyle birlikte kaydediliyor (`ECONNREFUSED`, `ETIMEDOUT` veya `WRONGPASS` gibi): sessizlik yerine bağlantı koptuğunda bir uyarı ve toparlandığında bir bilgi satırı. "Topluluk etkinliği duyuruları geçici olarak kullanılamıyor" ve "Nüfus örneği kullanılamıyor" gibi uyarılar da artık bu nedeni içeriyor. Bağlantı dizeleri bu mesajlardan temizleniyor.
- Üretim derlemesi yokken paneli başlatmak artık bir Next.js hatası yerine `npm run build` çalıştırmanızı (veya Pterodactyl sunucusunu yeniden derlemenizi) söyleyen açık bir mesajla duruyor.
- Bağımlılık güncellemeleri: Next.js 16.4.6, React 19.3.1, amqplib 2.4.2 ve Vitest, Playwright, Tailwind CSS, Prettier ile Next.js ESLint yapılandırmasının yama sürümleri.
- Davranışta değişiklik olmadan kod temizliği: kullanılmayan kod kaldırıldı (eski bir Discord giriş takası, kullanılmayan araç, pazar ve üs yardımcıları ve hiçbir şeyin çağırmadığı yalnızca teste özel kancalar), yalnızca kendi dosyasında kullanılan değerlerin dışa aktarımı durduruldu ve kullanılmayan iki paket, `@fontsource/jetbrains-mono` (yazı tipi yerel olarak paketli) ve `@types/amqplib` (amqplib kendi türleriyle gelir), bırakıldı.
- Arka plan zamanlayıcıları ve olay dinleyicileri artık onları yok sayan geri çağırmalara promise vermiyor ve sürüm iş akışı yalnızca `main` üzerindeki CI çalışmaları için başlıyor, böylece çekme isteklerine ve sürüm dallarına yapılan gönderimler artık atlanan bir sürüm çalışması oluşturmuyor.

### Fixes

- Otomatik sezonlar artık her üyenin üretilen hedeflerini oyunun izlediği kategoriye yerleştiriyor: XP ve seviye hedefleri Seviyeler, hikâye Hikâye, sözleşmeler Yan görevler, kodeks kayıtları Keşif, diğer yolculuk hedefleri Başarımlar altında. Önceden 100'ün tamamı Başarımlar altındaydı ve diğer kartlar "0/0 Hedef yapılandırılmadı" yazıyordu. Sezonun kullanmadığı kategoriler gizlenir; hizip itibarı doğrulanmış oyun kanıtı olmadığı için Hizip gizli kalır.
- Sezon ilerlemesi eşitlemesi, bir vekil sunucu veya yeniden başlayan sunucu web sayfası, zaman aşımı veya hız sınırı ile yanıt verdiğinde artık `Unexpected token '<'` JSON hatasıyla kalıcı olarak durmuyor. Ne olduğunu açıklar, HTTP durumunu gösterir ve 30 saniye, ardından 1, 2 ve en fazla 5 dakika sonra otomatik yeniden dener. Bağlı karakter olmaması gibi kesin retler yine nedenleriyle durur.
- Eksik veya yüklenemeyen lonca logoları, görsel sayfa yüklenmeden önce başarısız olsa bile, lonca sayfasında ve lonca dizininde bozuk görsel yerine loncanın baş harflerine dönüyor.

### Upgrade Notes

- Eski bir egg'den oluşturulan Pterodactyl sunucuları paneli doğrudan başlatmaya devam eder. Otomatik güncellemeler için `docs/deployment/automatic-updates.md` dosyasında anlatıldığı gibi yeni egg'i içe aktarın (veya başlangıç komutunu `node scripts/deployment/updater/supervisor.mjs` yapın). **Reinstall** artık mevcut kurulumun üzerine yazmıyor.
- Yeni isteğe bağlı ayarlar: `DUNE_API_TIMEOUT_MS`, `DUNGEON_LEADERBOARD_REFRESH_SECONDS`, `ROADMAP_REPOSITORIES`, `ROADMAP_LABEL`, `ROADMAP_REFRESH_SECONDS`, `ROADMAP_GITHUB_TOKEN` ve `AUTO_UPDATE_*` ayarları. Hepsinin güvenli varsayılanları var.

## [2.0.0] - 2026-11-25

### New Features

- Arrakis Hold'em: üyelerin Discord'dan veya botun `/poker` komutuyla başlatılan bir Discord Activity olarak açtığı isteğe bağlı oyun paralı Texas Hold'em. Lobi başına en fazla dört oyuncu; ikinci bir kişi bulamayanlar için isteğe bağlı yapay zekâ oyuncuları. Fişler asla Solaris değildir. `POKER_ACTIVITY_ENABLED=true` olmadıkça kapalıdır.
- Ayrı Arrakeen ve Harko Village sayfaları, yaklaşık bağlı karakter işaretçileriyle oyun haritası görsellerini gösteriyor.
- Arrakeen, klavyeyle erişilebilir bir listeyle filtrelenebilir, yaklaşık hizalanmış topluluk konumu, hizmet ve sözleşme işaretçileri içeriyor.
- Arrakeen, sağlanan atlastaki kategoriye özel harita işaretçisi simgelerini kullanıyor.
- Arrakeen ve Harko Village haritaları, Hagga Basin gibi sürüklenerek kaydırılabilir ve düğmelerle veya fare tekerleğiyle yakınlaştırılabilir.

- Harko Village artık Console'un ilgi noktalarını (satıcılar, CHOAM Exchange, Bank, Imperial Consulate, hane temsilcileri) harita işaretçisi olarak gösteriyor ve bağlı karakteri yerleştirebiliyor.
- Arrakeen topluluk işaretçileri oyun içi harita simgelerine ve ölçülen konumlara göre yeniden hizalandı; tipik sapma yaklaşık 8 m'den 4 m'ye indi.
- Canlı haritalar bağlı karakter için taze ve belirsiz olmayan, çıkarılmış bir ajan konumu kullanabiliyor; gerçek zamanlı veri yoksa Console konumlarına dönüyor.
- Portalın sunucu ritmi paneli, gözlenen toplam nüfusun yedi günlük değerlerini yerel gün ve saate göre, örnek sayıları ve eksik veri durumlarıyla gösterebiliyor.
- Hizmet durumu, etkin Console yeniden başlatma kuyruğunu sunucuya göre ayarlanmış geri sayımlarla ve açık bir kullanılamıyor durumuyla gösteriyor. Günlük ve IP değişikliği yeniden başlatma programları bu kuyruğa dahil değil.
- Hizmet durumu, varsa son Console yeniden başlatma kayıtlarını, yeniden başlatmaları doğrulanmış olay saymadan veya neden uydurmadan gösteriyor.
- Ayrıca yapılandırılmış bir yedek görüntüleyici rolü olan üyeler, temizlenmiş zamanlanmış sistem yedeği durumunu ve veritabanı/sistem envanterlerini görebiliyor. Arşivin varlığı başarının veya geri yükleme provasının kanıtı değildir; arşiv başına sonuçlar ve geri yükleme provası kanıtı henüz yok.
- Hizmet durumu, izin, desteklenmiyor, kesinti ve hız sınırı durumları ile sürece özel bayat son başarı zaman damgalarıyla 13 sunucu, yeniden başlatma, nüfus ve yedek yeteneğini kapsayan isteğe bağlı salt okunur bir rapor içeriyor.
- Topluluk takvimi, zamanlanmış yayınlanmış etkinlikleri, doğrulanmış kişisel lonca kayıtlarını ve kuyruktaki etkin yeniden başlatmaları yerel saatli ajanda, hafta ve ay görünümlerinde bir araya getiriyor; eksik kaynaklar görünür kalıyor.
- Hizmet durumu yedi günlük temizlenmiş sağlık gözlemi kaydediyor ve gözlenen bozulma, kesinti ve toparlanmayı doğrulanmış yeniden başlatma geçmişinden ayırıyor. Eyleme dönük gelen kutusu, hesap başına bildirim ayarlarıyla zamanlanmış etkinlik ve kuyruktaki yeniden başlatma kategorileri ekliyor.
- Topluluk etkinlikleri; sınırlı katılımcı koltukları ve bekleme listeleri, son koltuk için atomik koruma ve otomatik terfi ile gizli kayıt ve iptali, ayrıca kendi durumunuzu gösteren takvim ve gelen kutusu bağlamını destekliyor.
- Etkinlik galerileri, doğrulanmış görseller, izne duyarlı inceleme ve özel bir Discord etkinlik inceleyici rolü altında ayrıca onaylanan jüri sonuçlarıyla sahibinin yönettiği kanıt gönderimlerini kabul ediyor.
- Oyuncu yardımı; kategorili yardım istekleri, gönüllü uygunluğu ve atomik eşleştirme, tam görev yaşam döngüleri, gizli katılımcı sohbeti, kötüye kullanım bildirimi ve etkin görev gelen kutusu uyarıları ekliyor.
- En az yetkili bir moderatör çalışma alanı, doğrudan oyuncu raporlarını ve yardım kötüye kullanımı kanıt görüntülerini atama, filtreleme/arama, karar, kapatma, sınırlı geçmiş ve taze moderatör rolü doğrulamasıyla inceliyor.
- Gezinme yeniden düzenlendi: Daha fazla menüsü kaldırıldı. Her şey artık üst sırada kategoriler halinde (Varlıklar, Üsler, Loncalar, Kumarhane, Topluluk ve Kişisel) ve her açılır menü, giriş kartı ve başlıklı gruplarla aynı Üsler tarzı paneli kullanıyor. Daha dar masaüstü genişliklerinde hedefler gizlenmek yerine sıra ayrı bir satıra alınıyor.
- Araçlar sayfasında filo araçları: yakıt ve en zayıf parçaya göre sıralı bir bakım kutusu, gizli takma adlar ve etiketler, yan yana parça karşılaştırması, yolculuk kargo planlayıcısı ve son görülen araç konumlayıcısı; hepsi izin denetimli okumalardan, bilinmeyenler açıkça belirtilerek.
- Seferler sayfası: gizli harita yer imleri, düz çizgi planlama tahminli kayıtlı rotalar, keşif günlüğü, bildirilen Coriolis döngüsünü kullanan Deep Desert yola çıkış kontrol listesi ve listelenmeyen üye bağlantılarıyla paylaşılan, süresi dolan isteğe bağlı kurtarma isteği kartları.
- `/upkeep` adresinde üs bakım araçları: kendi su ve jeneratör uyarı düzeylerinizle üs bakım kutusu, boşlukları görünür gözlenen su kullanımı grafikleri, üs başına asgari stoklar, gizli konteyner takma adları ve bölgeleri, denetim kontrol listeleri, yinelenen bakım hatırlatmaları, karşılaştırmalı gizli plan sürüm kütüphanesi ve taşınma kontrol listeleri. Bilinmeyen okumalar bilinmeyen kalır ve hiçbir şey oyunda işlem yapmaz.
- Evrensel eşya bulucu yetkili olduğunuz sırt çantasını, üs konteynerlerini ve araç kargosunu izin denetimiyle arar; gizli sabitlenmiş eşya sayaçları önem verdiğiniz yığınları takip eder.
- Depo sayfasına gizli bir ekipman planlayıcısı eklendi: hazırlık denetimli ve ikmal kontrol listeli kayıtlı toplama, savaş, inşa ve keşif donanımları, yan yana ekipman karşılaştırması, kendi eşiklerinizle aşınma izleme listesi, yeniden kullanılabilir envanter filtreleri, konteyner etiketlerinizden ve doğrulanmış boş yuvalardan depolama önerileri ve kaydettiğiniz anlık görüntülerden gözlenen envanter değişiklik geçmişi.
- Gizli bir pazar planlayıcısı; fiyat uyarılı ve bekleme süreli kalite bazlı izleme listeleri, gözlenen fiyat grafikleri, listelenen maliyet ve eksik tahminli alışveriş sepeti, deponuzla karşılaştırılan proje alışveriş listeleri, salt okunur Solaris bakiyenize göre bütçe denetimi, kayıtlı filtreler ve son aramalar, oyuncu ve aracı fiyatları ve Console'un kaydettiği yerlerde tamamlanan sipariş etkinliği ile sahipliği doğrulanmış satışlar ekliyor.
- Kompakt kişisel görünümlü özelleştirilebilir portal bileşenleri, farklı etkinlikler için kayıtlı etkinlik görünümleri ve 66 ek temalı Console varsayılan teması ile özel renk stüdyosu.
- Varlık ihtiyaçları, ikmal takipleri ve operasyon brifingleri için birleşik, eyleme dönük gelen kutusu; özellik bazlı bildirim tercihleri, sessiz saatler, bekleme süreleri ve erteleme kontrolleriyle.
- Bağlı karakteriniz için gizli bir ilerleme planlayıcısı: portala sabitlenen hedefler, hizip ve Solari birikim hedefleri, doğrulanmış rütbelerle karşılaştırılan yetenek yapıları, araştırma ve tarif kontrol listeleri, sabitlenmiş yolculuk hedefleri, isteğe bağlı gözlem günlüğü, defter ve oyuna dönüş brifingi.
- Eşyalar, araçlar, üsler ve projelere bağlı gizli kişisel görevler ve hedefler; gönüllü profil, konum, üretim ve ikmal paylaşımı için iptal edilebilir bağlantılı bir gizlilik merkezi.
- Mobil saha hızlı işlemleri, yetkili bir klavye komut paleti (Ctrl veya Command + K) ve izleme panellerinde açık son başarı zaman damgalı tazelik ve kesinti göstergeleri.
- Panele ait notlar, planlar ve saklanan anlık görüntüler için kişisel veri dışa aktarma ve silme kontrolleri.
- Lonca projeleri ve üretim: kilometre taşlı ve sorumlu üyeli, liderin tanımladığı inşaat bütçeleri, yinelemesiz tek tıkla eksik kaynak istekleri, yalnızca planlama amaçlı rezervasyonlu isteğe bağlı ortak stoklar, tedarik görevleri, düzeltme geçmişli incelenen bir katkı günlüğü, gözlenen tahmin/elle/teslim edilen maliyet özetleri, isteğe bağlı bir üretim dizini ve isteyenin onayladığı teslim makbuzlu sipariş kuyruğu.
- Gizli lonca işbirliği araçları: ilan panosu, rol kayıtlı operasyon planlayıcısı, teslimat takipli kaynak istekleri, ortak üs dizini, yeni üye alıştırması ve doğrulanmış karakterle oylanan lonca anketleri.
- Lonca operasyonlarına açık koltuk davetli bekleme listeleri, kendi bildirilen hazırlık kartları, role özel brifingler, canlı haritaya bağlı gizli yol noktaları, konvoy planları ve ekran görüntülü ile incelenen takip görevli operasyon sonrası raporları eklendi. Yeni bir Lojistik sekmesi yinelenen operasyon şablonları, saat dilimine duyarlı uygunluk panosu, sahibinin yayınladığı araçlar için çakışma denetimli filo rezervasyonları ve sunucunun bildirdiği hedeflere bağlı Landsraad kampanya hedefleri ekliyor.
- Topluluk sezonları 100 seviyelik bir ödül yolu, sunucu doğrulamalı ilerleme ve kalıcı profil kozmetikleri sunuyor.
- Otomatik sezonlar artık değişmez bir kayıt temelinden oluşturulan belirlenimci kişisel planlar kullanıyor. Hedefler yalnızca doğrulanmış oyun verisine dayanır, asla tekrarlanmaz veya yeniden çekilmez, mevcut ilerlemeden anında tamamlanmaz ve imkânsız tamamlama vaat etmek yerine sınırlamaları bildirir. 200. seviye karakterler yalnızca yolculuk hedefleri alır.
- Sekiz dönüşümlü mevsim teması, bir döngü içinde tekrarlanmadan sezon adlarını, alt başlıklarını, açıklamalarını ve ödül odağını belirliyor.
- Katalog destekli ödül ekonomisi: 100 seviyenin her biri, Console eşya kataloğundan seviye başına, sezon başına ve para bütçeleri içinde üretilen eşya, Solaris ve House Credits ödül paketi taşır. Geliştirici, görev, yetki kontrollü ve sınıflandırılmamış eşyalar dışarıda bırakılır ve güvensiz planlar yayınlanmadan reddedilir.
- Elle **Ödülü Al** ve **Mevcutların Tümünü Al**, ödülleri yönetici onayı olmadan doğrudan teslim eder: sunucu tarafında seviye, sahiplik, karakter bağı ve çevrimdışı denetimleri, kalıcı bileşen düzeyinde talep kayıtları, her oyun çağrısından önce kaydedilen gönderim işareti, tam bakiye ve makbuz doğrulaması ve belirsiz veya kesilen teslimatların yeniden gönderilmemesi. Talepler sezon bittikten sonra da açık kalır.

- Basitleştirilmiş Console yapılandırması: `DUNE_API_URL` ve `DUNE_API_KEY`, `CONSOLE_URL`, `CONSOLE_API_KEY` ve `ADMIN_CONSOLE_API_KEY` yerine geçiyor; `ADAPTER_TOKEN`, Console'un yalnızca kendi token'ını kabul eden Discord adaptörü için `DUNE_ADAPTER_TOKEN` olarak yeniden adlandırıldı. Panel yetkilendirmesi, ayrıcalıklı HTTPS/loopback aktarımı ve kaldırılan ayar başlangıç hatası amaç olarak değişmedi. Sezon otomasyonu ve teslimat anahtarları kaldırıldı.

- Icehunter/dune-admin'den esinlenen resimli hedef kategorileri, tamamlanma özetleri ve filtreleme eklendi; MIT atfı korundu ve özgün vektör çizimleri kullanıldı.

- Gizli lonca anketleri: liderin yayınladığı tek seçimli sorular, yerel kapanış saatleri, mevcut karakterle oylama, oy değiştirme/geri çekme, toplu sonuçlar ve erken kapatma. Değişmez yayınlanmış seçenekler, atomik revizyonlar, işleme anında son tarihler, sınırlı saklama ve dağıtma temizliği, üye görünümlerinde oy verenlerin kimliğini açığa çıkarmadan oylamayı korur.

- Yeni üye alıştırması: gizli lonca karşılama rehberleri, kural onayları, faydalı konumlar, rehber atamaları ve karakter başına kontrol listesi ilerlemesi. Doğrulanmış liderler ilerlemeyi inceler; değişen kurallar/maddeler yeniden onay/tamamlama ister; sınırlı depolama, revizyon koruması, saklanan taslaklar ve dağıtma temizliği vardır.

- Ortak lonca üs dizini: üyeler gizli konumları arayıp harita, amaç ve arşiv durumuna göre filtreleyebilir; doğrulanmış liderler iletişim bilgilerini, erişim talimatlarını ve notları yönetir. Sınırlı depolama, revizyon çakışmaları, saklanan taslaklar ve dağıtma temizliği, oyun içi izinleri değiştirmeden veya plan yayınlamadan koordinasyonu korur.

- Lonca kaynak istekleri: üyeler malzeme isteyebilir, tam miktar taahhüt edebilir ve teslimatları bildirebilir; isteyenler veya liderler alındığını ayrıca onaylar. Gizli görünümler, kısmi teslimat takibi, kotalar, revizyon çakışmaları ve saklanan taslaklar, eşya veya para birimini otomatik taşımadan koordinasyonu korur.

- Lonca operasyon planlayıcısı: liderler buluşma noktaları ve rol kapasiteleriyle turlar planlayabilir, üyeler başlamadan önce katılabilir, rol değiştirebilir veya çekilebilir. Yerel saatli programlar, gizli takım listeleri, çakışma koruması, taslak saklama ve lider iptal/tamamlama kontrolleri lonca planlarını düzenli tutar.

- Lonca ilan panosu: mevcut üyeler Loncam sayfasında gizli günlük mesajı, öncelikleri ve sabitlenmiş duyuruları okuyabilir. Taze doğrulanmış liderler gönderi oluşturabilir, düzenleyebilir ve kaldırabilir; çakışma koruması ve başarısız kayıtlarda korunan taslaklar vardır.

- Yeni Hizmet durumu sayfası, HetrixTools barındırma erişilebilirlik raporunu otomatik boyutlandırma ve doğrudan rapor yedeğiyle gömüyor. Giriş gerektirir.
- Yeni Topluluk etkinlikleri sayfası yarışmaları, ödül havuzlarını, programları, katılım talimatlarını ve kuralları bir araya getiriyor. Üyeler yaklaşan, güncel ve geçmiş etkinlikleri filtreleyebilir; tarihler kendi saat dilimlerinde gösterilir.
- İlk Üs İnşa Yarışması 500.000 Solaris parası ve birkaç yeni oyun içi eşya sunuyor. Tarihler, belirli eşya ödülleri ve katılım veya jüri ayrıntıları ileride duyurulacak; ödül listeleri otomatik olarak para veya eşya vermez.
- Arrakis Control, yeni "Modern Dune" görünümüyle sıfırdan 2. sürüm olarak yeniden inşa edildi: derin obsidyen arka planlar, soluk çöl kumu panelleri, işlemler ve etkin durumlar için Spice Melange kehribarı, keskin köşeler ve düz, sert gölgeler.
- Özel kum tepesi kimliği, duyarlı bir ana bölüm, özellik çizimleri ve oyuncular, topluluklar ve sunucu işletmecileri için ayrı bölümlerle yeni açılış sayfası. Başlıkta yuvarlak bir V2 rozeti var; sadeleşen alt bilgi sürüm rozeti olmadan markayı ve Funcom feragatnamesini gösteriyor.
- Yeni Pazar ızgarası: sayfa başına 25 ilanlı, sıkı 5 × 5 bir tahta; arama, sıralama ve İlanlarım filtresi. Eski istihbarat ve geri alım modülleri kaldırıldı.
- Yeni Araçlar sayfası: Sahip olunan / Paylaşılan geçişi yalnızca ikisi de varsa görünür, erişiminiz yoksa tamamen kaybolur. Konteyner araçları (BP_ContainerVehicle) kargo kapasitesini gösterir ve artık yakıt çubuğu göstermez.
- Yeni Üs Pazarı: kendi üs düzenlerinizi (2 MiB'a kadar JSON) başlık, açıklama ve zorunlu bir ön görselle yükleyin, ardından topluluğun paylaştıklarını haritaya göre gezin, arayın ve filtreleyin. Her üssün parçalarını, düzen indirmesini ve Karakterime aktar seçeneğini içeren bir ayrıntı sayfası vardır. Sahipler ilanın sırasını değiştirmeden görseli değiştirebilir veya ilanlarını kaldırabilir.
- Sahip olunan ve paylaşılan her üs için çalışma süresi, su ve depolama göstergeleri, plan indirme ve tam ekran 3B önizleme içeren yeni Varlıklar sayfası.
- Yeni Depo sayfası: envanterinizde arayın, konteynere göre filtreleyin ve ızgara ile liste arasında geçiş yapın.
- Hagga Basin ve Deep Desert için canlı saha koşulları, Coriolis geri sayımı, borsa toplamları, 24 saatlik sunucu nüfusu grafiği ve Landsraad güç dengesiyle yeni Genel Bakış sayfası.
- Yaşamsal değerler, hizip durumu, uzmanlıklar, yolculuk ilerlemesi ve kuşanılan ekipmanla yeni Karakter sayfası.
- Loncalar ve Loncam yeniden inşa edildi: üye alan loncalara göz atın, loncanın kendi sorularıyla başvurun, inceleyicilerle gizli sohbet edin, üye listesini ve rütbeleri yönetin, katılım koşullarını düzenleyin, logo yükleyin ve başvuruları inceleyin. Başvuru soruları kısa metin, paragraf, açılır liste, saat dilimi, onay kutusu ve ondalık sayı yanıtlarını destekler.
- Canlı Harita artık Hagga Basin ve Deep Desert için kendi sayfasında; 2B ve 3B görünümler, aranabilir işaretçiler, üsler, araçlar ve çevrimiçi oyuncular ile dünya nesneleri için isteğe bağlı gerçek zamanlı katman. WebGL2 yoksa 2B yedek kullanılabilir.
- Dağıtılan her yeni sürümün isteğe bağlı otomatik duyurusu; birkaç sunucu birlikte başlasa bile bir kez gönderilir.
- Duyuru düğmelerinin bağlandığı yeni herkese açık Değişiklik günlüğü sayfası ile `/api/v2/changelog` ve son sürüm uç noktasında makine tarafından okunabilir sürüm görüntüleri. Panel duyuruları doğrudan bu yayınlanmış sürüm geçmişine bağlanır.
- Artık Discord'un yanı sıra e-posta ve parolayla da giriş yapabilirsiniz. İlk Discord girişinizden sonra bir parola belirleyin. Oturumlar 30 gün açık kalır.
- Saatler artık kendi saat diliminizde ve dilinizde gösteriliyor, örneğin `Nov 7, 2026, 11:19 PM EST`; yaz saati sizin için hesaplanır. Yerel ve UTC okumalarının tamamını görmek için bir saatin üzerine gelin. Buna Genel Bakış "Son okuma", üs yayın tarihleri, lonca sohbeti ve başvuru saatleri dahildir. Coriolis döngüsü ve Landsraad dönemi gibi geri sayımlar yine süre olarak sayar.
- Değişiklik günlüğü sayfası ve sürüm duyuruları gruplanmış Yama Notları biçimini (Yeni Özellikler, İyileştirmeler, Düzeltmeler vb.) anlıyor.
- İsteğe bağlı Canlı Sohbet, mevcut botla uyumlu oyun sohbeti protokolü üzerinden paneli Dune: Awakening'e bağlar. Yapılandırılmış bir hedef seçin, gelen oyuncu mesajlarını okuyun ve kimliği doğrulanmış panel hesabınızdan sayfayı yenilemeden mesaj gönderin.
- Canlı Sohbet oyun, panel ve doğrulanmış Discord aktarma mesajlarını tek bir kronolojik konuşmada birleştirir. Discord aktarmaları, aktarılan gönderenin adını ve Discord mavisi bir rozet gösterir; gerçek oyuncu mesajları, metinleri bir Discord önekini taklit etse bile Oyun rozetini korur.
- Sohbet geçmişi Redis Streams içinde saklanır; 50 mesajlık ilk sayfalar, eski mesaj sayfalaması ve varsayılan olarak hedef başına yedi gün ve 10.000 mesaj (yapılandırılabilir). Redis Pub/Sub ve kimlik doğrulamalı Server-Sent Events canlı güncellemeler ve kaçan mesajların kurtarılmasını sağlar.
- Standart Node.js/Pterodactyl başlatıcısı, sohbet açıkken Sohbet Köprüsü'nü otomatik başlatır ve denetler. Gelen oyun mesajları biri Canlı Sohbet'i açmadan önce tüketilir ve işçi yerel sağlık, hazırlık ve içerik barındırmayan ölçüm uç noktaları sunar.
- RabbitMQ TLS, çok satırlı değerler ve kaçışlı satır sonları dahil tam PEM sertifikalarını doğrudan `.env` içinde kabul ediyor. İsteğe bağlı istemci sertifikaları ve özel anahtarlar karşılıklı TLS'yi destekliyor; mevcut sertifika dosyası ayarları desteklenmeye devam ediyor.
- Discord profil resimleri artık Redis'te görsel baytları olarak saklanıyor ve gezinme, profiller ve sohbette kimlik doğrulamalı panel URL'leri üzerinden sunuluyor. Tarayıcılar artık Discord'un CDN'inden resim yüklemiyor; eksik resimler sunucu tarafından alınıp sunulmadan önce kaydediliyor.
- Solaris Borsası, Dune temalı bir kumarhane lobisi, cüzdan, tur geçmişi, adillik araçları ve kurallar ekliyor. Altı oyun modülü The Emperor's Hand (Blackjack), The Spice Wheel (Rulet), Fate of Arrakis (Zar), Spice Harvest (Mayınlar), Ornithopter Run (Crash) ve The Great Houses (Yazı Tura).
- Kumarhane bahisleri, tam tamsayı bakiyeli, ayrılmış bahisli, tekrarsız ödemeli, taahhütlü sunucu tohumlu ve yapılandırılabilir bahis ve ödeme tavanlı, Redis destekli bir cüzdan üzerinden gerçek oyun içi Solaris kullanır. Yatırma, çekme ve bahis varsayılan olarak kapalıdır; canlı para hareketi açılmadan önce kuruluma özel doğrulama gerektirir.

### Community Contributions

- Görünüm stüdyosu PR #298'den 66 tema seçeneği içeriyor; üst projenin MIT atfı ve ayrı renk örneği veri koşulları korunuyor.
- Resimli sezon hedefi kategorileri ve vektör çizimleri Icehunter/dune-admin'den esinlendi ve üst projenin MIT atfını koruyor.
- Yeniden başlatma, sağlık ve yedek entegrasyonları Red-Blink'in Dune Console API belgelerini ve yapılandırılmış yanıt sözleşmelerini kullanıyor; desteklenmeyen kanıtlar açıkça kullanılamıyor olarak kalıyor.

### Improvements

- Canlı haritaların ayrı gezinme hedefleri ve her okumada bulunan katmanları izleyen bir açıklaması var.
- `npm run env:migrate` mevcut `.env` dosyasını otomatik günceller: değiştirilen değişkenleri yeniden adlandırır, kaldırılanları siler, yenilerini yorumlanmış yer tutucular olarak ekler, zaman damgalı bir yedek tutar ve değerleri asla yazdırmaz. `npm run dev` ve `npm start` öncesinde de çalışır.
- Console yapılandırması `DUNE_API_URL`, `DUNE_API_KEY` ve `DUNE_ADAPTER_TOKEN` olarak basitleştirildi; `CONSOLE_URL`, `CONSOLE_API_KEY`, `ADMIN_CONSOLE_API_KEY` ve `ADAPTER_TOKEN` yerine geçiyor. Üretim ortamı, karşılıkları olmadan kaldırılan adlarla başlamayı reddeder. Pterodactyl egg'i yeni değişkenleri gizli sırlar olarak sunar.
- Sezonlar ve kişiselleştirmede ortak düğme, kart, menü ve kontrol yardımcılarıyla Console tarzı masaüstü ve mobil cilası.
- Redis entegrasyonu ve Cluster kurtarma kapsamı genişletildi; gerçek tekil ve altı düğümlü Cluster hedeflerinde temel, talep ve teslimat kayıtları dahil.
- Tüm kodlama ajanı yönergeleri artık tek bir `AGENTS.md` içinde; araç başına kural klasörleri ve eşlik eden dosyalar kaldırıldı.
- Bileşen, erişilebilirlik ve duyarlı tasarım kapsamı Chromium, Safari, iPhone ve Android projelerinde genişletildi.

- Redis Cluster doğrulaması V2 gönderimlerinde üç ana ve üç kopya ile çalışır, test kayıtlarını ve son topolojiyi saklar. Genişletilmiş gerçek Redis kapsamı aktarım eşzamanlılığını, belirsizlik/mutabakatı, çok sayfalı kurtarmayı ve yeniden bağlanmadan sonra kesilen tur ödemesini sınar. Cluster havuz bağlantıları artık tekil bir veritabanı seçimini devralmaz ve havuz kapanışı her bağlantıyı kapatır.

- Son sürüm denetimi kapsamı altı masaüstü/tablet/mobil genişliğinde 25 üye rotasını, WCAG 2.0/2.1/2.2 AA otomasyonunu, klavyeyle gezinmeyi ve azaltılmış hareketi denetliyor. Küçük ekranda üs yükleme ve adillik formları, okunaklı ikincil metin, yükleme duyuruları ve kullanılamayan gösterge anlamları iyileştirildi. Açılış sayfası, genel bakış, kumarhane, Blackjack, ses ayarları ve gezinme için temizlenmiş üretim derlemesi ekran görüntüleri eklendi.

- Giriş yapmış ziyaretçiler artık Discord giriş istemleri yerine Paneli aç eylemlerini görüyor. Çıkış yapılmış üst çubuklar, mobil dahil yalnızca markayı ve Giriş yap'ı gösteriyor.
- Discord sürüm ve ilerleme duyuruları artık webhook yerine ana bot token'ını ve Components V2 kapsayıcılarını kullanıyor. Yayınlanan topluluk etkinlikleri otomatik duyuruluyor, mevcut gönderilerini güncelliyor ve bekleyen veya belirsiz sonuçları doğru bildiriyor.
- Büyük değişiklik günlüğü duyuruları, sürümü sessizce kırpmak yerine tam notları ve kategorileri numaralı Discord mesajlarına bölüyor. Aşırı uzun tek notlar bölümler arasında devam ediyor; 50 mesaj sınırını aşan duyurular gönderilmeden reddediliyor.
- Etkinlik duyuruları bilinen hataları üst üste binmeyen bir arka plan taramasıyla kurtarır. Yayından kaldırma, gizli taslak değişikliklerini açığa çıkarmadan mevcut duyuruyu geri çekildi bildirimiyle değiştirir; etkinlik kayıtları Discord teslimat sonuçlarından ayrı kalır.
- Ortak Discord duyuru takibi Redis kiralamalarını ve kalıcı gönderim niyetini kullanır. Değişmeyen mesajlar yeniden paylaşılmaz, hız sınırlarında geri çekilinir ve belirsiz bir ilk oluşturma, zaman aşımı veya yeniden başlatma sonrası körlemesine yeniden denenmez.
- Konsol kayıtları artık satır içi JSON yerine hizalı önem ve hizmet sütunları, ayrı Redis ve Sohbet Köprüsü renkleri ve okunaklı üst veri satırları kullanıyor. Denetim konsol kayıtları aynı stili paylaşıyor; açık giriş/çıkış mesajları, renkli sonuçlar ve ilişkilendirme kimlikleriyle. Sır filtreleme ve yapılandırılmış Redis denetim kayıtları korunuyor; konsol kayıt aktarıcıları okunaklı biçime uyarlanmalı.
- Sohbet Köprüsü durumu artık tek ve kısa bir satır: boştaki bağlantılar mesaj beklediğini söyler; etkin özetler alınan ve kaydedilen toplamları, istisnai sayaçları yalnızca varsa gösterir. Aynı özetler sessiz kalır, kesintiler ve geri basınç uyarı üretir, tam tanılama DEBUG'da ve ölçüm uç noktasında kullanılabilir.
- Yinelenen Redis havuz bağlantı kurulumu artık yalnızca DEBUG'da; olağan başlangıç çıktısı kısaldı. `NO_COLOR` ayarlamak ANSI renklerini kapatır ve yönlendirilen başlangıç çıktısı artık etkileşimli terminal gibi temizlenmez.
- Herkese açık Değişiklik günlüğünde artık daha geniş bir sürüm günlüğü, kategori kartları, sayılar, tüm notlarda arama, kategori filtreleri ve genişletilebilir önizlemeler var. Satır içi kod ve vurgular yine güvenle metin tabanlı React öğeleri olarak işleniyor.
- Mevcut oturumlar eksik Discord sunucu takma adlarını artık çıkış yapmadan otomatik alıyor. Başarısız isteğe bağlı profil yenilemeleri beş dakika geri çekiliyor; olağan yetki denetimleri ve oturum iptali yürürlükte kalıyor.
- Açılış sayfası artık örnek telemetriyi canlı veri gibi sunmak yerine yerel panel, harita ve lonca çizimleri kullanıyor. Özellik açıklamaları panel sayfalarına bağlanıyor; ana bölüm ve kapanış eylemleri mevcut oturuma göre değişiyor.
- Sayfalar artık sunucuda işleniyor ve ortak veriler kısa süre önbelleğe alınıyor; böylece aynı sayfayı açan birçok üye oyun sunucusuna çok yerine tek istek maliyeti oluşturuyor.
- Okuma sınırları paneli koruyor: bağlantı başına dakikada 120, toplamda dakikada 2.400 okuma (`API_GLOBAL_READ_LIMIT` ile ayarlanabilir).
- Fiyatlar, stok ve diğer çok büyük sayılar tam tutuluyor ve yalnızca gösterilirken biçimlendiriliyor.
- Pazar, Üs Pazarı ve Depo sayfalarındaki arama, sıralama, filtreler ve sayfalama adres çubuğunda tutuluyor; böylece her görünüm yer imlerine eklenip paylaşılabiliyor.
- Daha iyi erişilebilirlik: içeriğe atla bağlantısı, klavye dostu gezinme, ekran okuyucular için okunabilir gösterge değerleri ve sisteminiz azaltılmış hareket istediğinde tüm animasyonların kapatılması.
- Redis artık ioredis kullanıyor ve `REDIS_CLUSTER_NODES` ayarlanarak bir Redis Cluster üzerinde çalışabiliyor. Tüm çok anahtarlı depolama işlemleri, cluster'da çalışsınlar diye hash etiketli anahtarlar kullanıyor.
- Panelin bağlantı önizlemeleri artık herkese açık `APP_URL` kullanılarak sayfa üst verisinden geliyor.
- Sürüm notları yeni Yama Notları biçimini kullanıyor ve sürüm iş akışı paket sürümüyle eşleşen bölümü yayınlıyor.
- Giriş yapılan sayfalar artık dar ortalanmış bir sütun yerine 1.600 piksele kadar genişlik kullanıyor ve Genel Bakış duyarlı bir ızgara: baharat koşulları ve karakteriniz, dört özet kartı, ardından sunucu nüfusu ve Landsraad. Özet sayılar sütunlarda hizalanıyor ve küçük etiketler okunabilirlik için büyütüldü.
- Baharat koşulları kartı artık Coriolis geri sayımını ve son okumayı iki net rakam olarak gösteriyor; Sunucu ritmi kartı da düz bir çizgi çizmek yerine kimsenin çevrimiçi olmadığını yazıyla söylüyor.
- Alt bilgi artık yalnızca Arrakis Control işareti ve bağlantısız "Hayran yapımı. Funcom ile bağlantılı değildir." ifadesinden ibaret.
- Kod artık özelliğe göre düzenlendi (`src/features/…`), ortak parçalar `src/components`, `src/server` ve `src/lib` içinde; otomatik testler düzeni, tarayıcı/sunucu sınırını ve kök dosya listesini zorunlu kılıyor. Bunun rehberleri `docs/architecture/` içindedir.
- Çok daha fazla otomatik test artık pazarı, araçları, girişi, istemci adreslerini, Redis Cluster davranışını ve oturum yeniden denetimlerini kapsıyor.
- Canlı Sohbet, mesajlarınız solda ve diğer gönderenler sağda olacak şekilde duyarlı bir mesaj düzeni kullanıyor. Panel hesap kimlikleri panel yazarlığını belirler. Oyun, Discord aktarma ve eski mesajlar, bağlı karakter adınız ile Discord kullanıcı adınız, görünen adınız veya sunucu takma adınız kullanılarak görsel olarak gruplanır; ad eşleşmeleri yalnızca sunumu etkiler ve asla hesap işlemlerine yetki vermez. Profil fotoğrafları, kaynak rozetleri, tarih ayırıcıları, zaman damgaları ve daha net bir yazma alanı, konuşmaları masaüstü ve mobilde takip etmeyi kolaylaştırıyor.
- Sohbet, eski geçmiş yüklendiğinde yerinizi koruyor, yukarı kaydırdığınızda yeni mesajlara atlama sunuyor ve uzun süre açık kalan tarayıcı sekmesinde tutulan mesajları sınırlıyor. Hedef değiştirmek, önceki hedefin bayat geçmişini, gönderimlerini ve aboneliklerini atıyor.
- Herkese açık sohbet yayın durumu artık `Sent`, `Sending`, `Not sent` veya `Unconfirmed` olarak okunuyor ve altyapı adları sayfada yer almıyor. Sent, gönderimin kabul edildiği anlamına gelir; oyunun mesajı gösterdiğini iddia etmez.
- Doğrulanmış sohbet yayın hataları, kısa gecikmelerle ve tek bir sabit mesaj kimliğiyle toplamda en fazla üç deneme alıyor. Son hatadan sonra mesaj ortak konuşmadan çıkar ve yalnızca gönderenine `Dismiss message` düğmeli gizli bir `Not sent` bildirimi olarak görünür.
- RabbitMQ yayıncı bağlantıları ve kanalları yeniden kullanılıyor. Aracı ve işçi kurtarması sınırlı geri çekilme kullanır, yeniden bağlandıktan sonra tüketici bağlamalarını geri yükler ve SIGINT veya SIGTERM ile panelle birlikte kapanır.
- Panel tüketicisi, aracının ürettiği kendi özel kuyruğunu kullanarak Discord botuyla yarışmadan ve adlandırılmış dead-letter exchange gerektirmeden mevcut oyun aracısının izinlerine uyuyor. Kuyruk sayısı, mesaj yaşı, prefetch ve işleme yeniden denemeleri sınırlıdır.
- Discord avatar depolaması, Cluster uyumlu, en fazla 512 görsellik sınırlı bir önbellek, en uzun süredir kullanılmayanı çıkarma ve 30 günlük hareketsizlik süresi kullanıyor. Saklanan görseller Discord kesintilerinde erişilebilir kalır ve avatar hash değişiklikleri, hesap yeniden doğrulandıktan sonra yeni görseli otomatik seçer.
- Pazar yeri sahipliği artık HMAC tabanlı sahip anahtarlarını destekliyor; eski ilanlar için bir taşıma aracı var. Yayınlama, silme, depolama hesabı ve kota denetimleri Redis'te atomiktir.
- Tam ekran üs önizlemeleri ve harita modelleri; malzeme katmanları ve pentashield kapsamı dahil yapı kataloğunu, araziyi ve yerel dönüşümleri paylaşıyor. İşleme yakındaki modellerle sınırlıdır ve görünüm ya da seçim değiştiğinde kaynaklar serbest bırakılır.
- Belgeler `docs/` altında toplandı; kurulum, yapılandırma, özellikler, API'ler, entegrasyonlar, güvenlik, işletim, taşıma ve sorun gidermeyi kapsıyor. Depo envanterleri, yerleştirme kuralları ve yapay zekâ aracı adaptörleri tek bir yetkili proje sözleşmesini paylaşıyor.
- GitHub Actions artık kaliteyi, belgeleri, asistan yapılandırmasını, iş akışı güvenliğini ve bağımlılıkları doğruluyor. Tarayıcı doğrulaması dört CI parçasında çalışır, üretim smoke testi yanında yürür ve ayrı tek kullanımlık Redis paketleri tekil ve Cluster davranışını kapsar.
- Sürüm otomasyonu, `main` üzerinde bulunan kararlı bir sürüm için başarılı CI gerektiriyor. Tam kaynak arşivini, SHA-256 sağlama toplamını ve bir Pterodactyl egg'i yayınlar; kurulum aracı arşivi doğrular ve bütünlük bilgisi eksik ya da geçersizse varsayılan olarak kapalı kalır.
- Solaris aktarımları taze bir bağlı karakter denetimi ve çevrimdışı bir karakter gerektiriyor. Bir Console ayarlaması, cüzdan ödemesinden önce tam para birimini, tutarı, çevrimdışı durumu ve beklenen son bakiyeyi doğrulamalıdır; belirsiz sonuçlar otomatik yeniden denenmek yerine karantinaya alınır. Kurtarma, yinelenen bakiye vermeden kesilen rezervasyonları ve tur ödemelerini işler.

### Fixes

- Sezon toplamlarındaki katılımcı sayıları artık takibin boş kayıt oluşturmasından değil, üyenin ilk kaydedilen etkinliğinden başlıyor.
- Mevcut karakter seviyeleri ve tamamlanmış yolculuklar artık yeni bir sezonu anında tamamlamıyor.
- Hesap bağlamı değiştiğinde envanter okumaları sıfırlanıyor, tablet işlemleri alt satıra geçiyor, görülen sohbet makbuzları doğrulanıyor ve komut gezinmesi masaüstü kırılım noktası sınırları içinde kalıyor.
- Üs yükleme ızgaraları ve etiketler artık dar ekranlarda taşmıyor, depo ızgarası da telefon ekranlarına sığıyor.
- Yedi sekmeli lonca gezinmesi genişliğine sığıyor ve sezon tarayıcı test verileri CI parçaları ve yeniden denemeler arasında yalıtılıyor.

- Değişiklik günlüğü sayaçları sürüm güncellemelerini tekil değişikliklerden ayırıyor, böylece 2. sürüm tek güncelleme olarak gösteriliyor. Seçili metin kopyalama için görünür mavi vurgu kullanıyor.
- Ortak Obsidian, Sand ve Spice CSS renk değişkenleri geri yüklendi; böylece birincil düğmeler, odak halkaları ve özellik stilleri amaçlanan renklerine tutarlı şekilde çözülüyor.
- Başlık kontrolleri ve marka artık kullanılabilir dokunma hedeflerini koruyarak dar ekranlara uyum sağlıyor. Gezinme yatay taşma olmadan dar ekranlara uyuyor.
- IPv6 adresleriyle yazılan Redis Cluster düğüm listelerinin yanlış sunucu ve port ile okunması düzeltildi.
- Parolalı girişin yeniden denetlenmesi sırasındaki Discord kesintisi veya hız sınırı artık iptal edilmiş Discord bağlantısı sayılmıyor.
- Pazar yükleme ızgarası artık tüm sayfayı ekrandan geniş itmek yerine mobil çalışma alanı içinde kayıyor.
- Sohbet teslimat güncellemeleri artık mevcut bir Redis Stream kimliğini eklemeye çalışmıyor. Süresi dolan ayrı teslimat durumu kayıtları geçmişin üzerine bindiriliyor; böylece bir durum değişikliği kayıtlı mesajla çakışamaz veya onu kalıcı olarak beklemede bırakamaz.
- Tarayıcı ağ hataları ve kaybolan yayın onayları artık kesin hata olarak bildirilmek yerine `Unconfirmed` kalıyor. Belirsiz gönderimler asla otomatik yeniden denenmez; bilinçli bir durum denetimi özgün tekrarsızlık anahtarını kullanır.
- Aynı sohbet mesajı için yeniden denenen veya eşzamanlı istekler artık ikinci bir yayın dizisi başlatmıyor. Yeniden teslim edilen gelen olaylar canlı bildirimden önce atomik olarak tekilleştiriliyor.
- SSE mutabakatı çözülmemiş teslimat durumlarını yeniliyor, bayat olayların yeni durumların üzerine yazmasını önlüyor, geçmişi yüklemeden önce abone oluyor ve istemciler ayrıldığında dinleyicileri temizliyor. Pub/Sub bildirimleri kaçtığında Streams kalıcı kurtarma kaynağı olmaya devam ediyor.
- Geçersiz, süresi dolmuş veya hedefler arası Stream kayıtları geçmiş ve mutabakat okumalarında reddediliyor, sayfalama imleçleri yine de onları geçiyor. Önceki bir hedeften gelen geç olaylar yeni seçilen konuşmaya sızamaz.
- Alım işçisi, mevcut oyun aracısının izin vermediği özel bir dead-letter exchange bildirmeye çalışırken artık başarısız olmuyor. Giden zarfı, büyük/küçük harfe duyarlı tam yönlendirme anahtarları ve AMQP özellikleri referans botla uyumlu kalıyor.
- Kimlik doğrulamalı profil görselleri, Redis depolaması veya görsel yüklemesi kullanılamadığında gezinme, profiller veya sohbette bozuk görsel bırakmak yerine tutarlı bir baş harf yedeği kullanıyor.

### Security

- Yalnızca poker Activity sayfası, o da yalnızca Discord tarafından çerçeveye alınabilir; diğer tüm sayfalar çerçevelenemez kalır. Activity girişi üye rolünü ve Activity örneğini Discord ile doğrular.
- Sezon ilerlemesi, talepler ve teslimatlar kanonik pawn ve controller kimliklerine bağlıdır, atomik CAS kayıtları kullanır ve istemcinin verdiği kanıt, tutar veya alıcıları asla kabul etmez.
- Discord adaptörü token'ı Console API anahtarından ayrıdır ve ayrıcalıklı Console aktarımı HTTPS veya loopback gerektirir.
- Moderatör, etkinlik inceleyicisi ve yedek görüntüleyici rolleri güncel Discord sunucu üyeliğine karşı bağımsız olarak doğrulanır ve hata halinde kapalı kalır. Vaka kanıtları, etkinlik jüriliği ve yedek kanıtları lonca lideri, yönetici veya birbirlerinin izinlerini asla devralmaz.

- Discord sunucusundan ayrılan veya gerekli rolü kaybeden üyelerin oturumu artık 30 dakika içinde kapatılıyor. Discord'a ulaşılamazsa oturum son başarılı denetiminden sonra en fazla 6 saat geçerli kalır.
- Parolalı giriş her seferinde Discord sunucusunu ve rolü yeniden denetliyor. Parolalar scrypt ile özetlenir, Discord yenileme token'ları saklanmadan önce şifrelenir ve hesaba yalnızca Discord'da doğrulanmış bir e-posta bağlanabilir.
- Parolalı giriş e-posta başına, bağlantı başına ve e-posta-bağlantı çifti başına sınırlanıyor.
- Hız sınırları artık yalnızca ters vekil sunucunuzun `X-Forwarded-For` başlığına eklediği adrese güveniyor; böylece sahte bir başlık farklı bir sınır kovası seçemiyor. `TRUSTED_PROXY_COUNT` ayarını panelin önündeki vekil sunucu sayısına yapın (varsayılan 1, doğrudan açıksa 0 kullanın).
- Yüklemeler akış sırasında sayılıyor, görseller dosya adına değil içeriğine göre tanınıyor ve her yeni değişiklik isteği panelin kendisinden geldiği denetleniyor.
- Discord duyuru istekleri otomatik etiketlemeleri kapatıyor, sabit bir HTTPS Discord API kaynağı kullanıyor, yönlendirmeleri reddediyor ve yapılandırılan kanalların panelin Discord sunucusuna ait olduğunu doğruluyor. Bot token'ları ve ham sağlayıcı hataları asla tarayıcıya veya duyuru önizlemelerine girmiyor.
- Lonca ayarları, üye listesi değişiklikleri ve başvuru kararları taze doğrulanmış bağlı karakter liderliği gerektiriyor. İnceleme kiralamaları, nesil denetimleri ve tekrarsızlık, eşzamanlı kararları ve yeniden başvuruları korur; gizli konuşmalar amaçlanan katılımcılarla sınırlı kalır.
- Sohbet geçmişi, gönderme ve SSE uç noktaları bağımsız olarak bir oturum ve yapılandırılmış bir hedef gerektiriyor. Gönderimler aynı kaynak denetimi, sınırlı metin ve üye başına ve hedef başına hız sınırları uygular; sohbet içeriği metin olarak işlenir.
- RabbitMQ sertifika zinciri ve ana bilgisayar adı doğrulaması açık kalıyor. Satır içi PEM dosya yollarına göre önceliklidir; bozuk sertifikalar, eksik istemci kimlikleri ve uyumsuz anahtarlar sertifika içeriğini, özel anahtarları, parolaları veya kimlik bilgisi taşıyan bağlantı URL'lerini kaydetmeden güvenle başarısız olur.
- Avatar indirmeleri yönlendirmesiz sabit bir HTTPS Discord uç noktası, iletilmeyen oturum kimlik bilgileri, beş saniyelik zaman aşımı, sıkı PNG denetimleri ve sınırlı görsel boyutları kullanıyor. Kimlik doğrulamalı önbellek ıskalamalarında üye başına ve kurulum genelinde sınırlar var ve eşzamanlı indirmeler sınırlanıyor.
- Tarayıcı İçerik Güvenliği Politikası artık Discord'un CDN'ine görsel kaynağı olarak izin vermiyor. Profil görseli yanıtları özel, saklanmaz, `nosniff` ile korunur ve aynı kaynakla sınırlıdır.
- Güvenlik denetim olayları karartılır ve sınırlanır; oturum dizinleri ham oturum token'larını açığa çıkarmadan iptali destekler. İş akışı izinleri, action sabitlemeleri ve sürüm kaynağı denetimleri ayrıcalıklı otomasyonu güvenilen sürüm yollarıyla sınırlar.
- Kumarhane rotaları cüzdan sahipliğini oturumdan çıkarır ve açıklanmamış oyun durumunu sunucuda tutar. Belirsiz para ayarlamaları asla otomatik tekrarlanmaz ve belirsiz aktarımlar karantinaya alınır.
- `DUNE_API_URL` herkese açık bir sunucuda düz HTTP kullanıyorsa başlangıçta uyarılır, çünkü Console API anahtarı şifrelenmeden gider. Poker Activity girişi adres başına olduğu gibi Activity başına da sınırlanır; böylece Discord vekil sunucusu arkasındaki oyuncular tek küçük bir bütçeyi paylaşmaz. 2026-11-26 lansman denetimi `docs/security/audit-2026-11-26.md` içindedir.

### Privacy

- Pazar yeri sahipliği, hesap kimliğini ilanın sahip anahtarı olarak açığa çıkarmak yerine opak bir yayıncı anahtarı kullanıyor.
- E-posta adresiniz sunucuda kalır ve tarayıcınıza asla gönderilmez.
- Profil resmi yüklemek artık üyenin tarayıcısını doğrudan Discord'un CDN'ine bağlamıyor. Panel sunucusu eksik görseli önbelleği için bir kez indirir ve saklandığı sürece sonraki istekleri Redis'ten sunar.
- Bekleyen, başarısız ve belirsiz panel sohbet yükleri ortak geçmişten ve SSE'den çıkarılıyor. Kesin hatalar gönderenin açık konuşmasında yerel kalır; bir bildirimi kapatmak silme veya yeniden deneme isteği göndermez. Tekrarsızlık ve mutabakat için sınırlı dahili kayıtlar kalır.
- Sohbet işletim kayıtları, sağlık denetimleri ve ölçümleri mesaj içeriklerini ve aracı kimlik bilgilerini içermiyor. Satır içi TLS özel anahtarları asla geçici sertifika dosyalarına yazılmıyor.
- Topluluk etkinliği taslakları üye sayfalarından ve okuma API'lerinden çıkarılıyor. Discord bot token'ı sunucu tarafında kalıyor.

### Removed

- Panel artık Discord'da değişiklik günlüğü paylaşmıyor; tek değişiklik günlüğü yayıncısı Arrakis Control botudur ve `/api/v2/changelog` adresini okur. `CHANGELOG_CHANNEL_ID` ve `CHANGELOG_AUTO_ANNOUNCE` kaldırıldı. Topluluk etkinliği duyuruları değişmedi.
- Overland harita sayfası, gezinme girdisi ve görseli: Console bunun için ne ilgi noktası ne de canlı konum bildiriyor.
- Yönetici çalışma alanı, yönetici API'leri, ilgili yapılandırma ve elle mutabakat arayüzleri. Kapsamı sınırlı sunucu tarafı işçiler kurtarmayı yürütür ve belirsiz sonuçları karantinaya alır.
- Araca özel proje rehberi ve doğrulaması; ortak kodlama ajanı talimatları `AGENTS.md` içinde.
- Daha fazla gezinme menüsü, araç başına ajan kural klasörleri (Cursor, Windsurf, Cline, Roo, Continue, Codex, Copilot), Codex, Kimi ve Gemini eşlik dosyaları ve kaldırılan `CONSOLE_*`, `ADMIN_CONSOLE_API_KEY` ve `ADAPTER_TOKEN` değişkenleri.

- Kök Docker derleme, Compose ve ignore dosyaları, kapsayıcı giriş betikleri ve özel uygulama imajı. Sürümler standart Pterodactyl Node.js çalışma zamanını kullanır ve isteğe bağlı sohbet, ek bir zorunlu süreç yöneticisi olmadan mevcut Node.js başlatıcısıyla başlar.
- Üst çubuğun altında duran ikinci gezinme sırası.
- Mevsimlik takvim temaları ve Announcify duyuru bileşeni.
- Discord bağlantı önizleme kartı modülü, yerini standart sayfa üst verisi aldı.
- `?view=` geçişli tek sayfalık portal, yerini kendi adresleri olan ayrı sayfalar aldı.
- Teknik aracı adları ve yönlendirme anahtarları herkese açık sohbet görünümünden kaldırıldı; başarısız gönderimler artık ortak konuşma kaydı olarak kalmıyor ve otomatik yeniden gönderme eylemi sunmuyor.
- Değişiklik günlüğü webhook teslimatı ve URL ayarının yerini ortak Discord bot token'ı ve yapılandırılmış kanal kimlikleri aldı. Mevcut webhook'a ait gönderiler bot tarafından sahiplenilmiyor veya düzenlenmiyor.
- Kumarhane demo kredileri ve yeniden doldurma akışları kaldırıldı; Borsa gerçek Solaris ve açık sunucu tarafı etkinleştirme kapısını kullanıyor.

### Upgrade Notes

- `MODERATOR_DISCORD_ROLE_IDS` ayarını yalnızca moderatör vaka çalışma alanı için, `EVENT_REVIEWER_DISCORD_ROLE_IDS` ayarını ise etkinlik gönderimi incelemesi ve jüriliği için ayrıca yapın. Her biri güncel Discord sunucu rolü doğrulaması gerektirir ve başka ayrıcalık vermez.
- `BACKUP_VIEWER_DISCORD_ROLE_IDS` ayarını yedek durumunu görmesine izin verilen ayrı Discord rollerine yapın ve Console anahtarına `backups:read` kapsamını verin. Yapılandırılan Discord botu sunucu üyelerini okuyabilmelidir.
- `AUTH_SECRET` ayarını en az 32 rastgele karakter yapın. Üretimde zorunludur.
- Discord geliştirici portalında OAuth2 yönlendirme URI'sini `<APP_URL>/api/auth/callback/discord` olarak değiştirin.
- Panel durdurulmuşken deneme çalışması için `npm run redis:rekey`, mevcut Redis anahtarlarını yeniden adlandırmak için `npm run redis:rekey -- --apply` çalıştırın, ardından 2. sürümü başlatın. Verileri bir cluster'a ancak sonrasında taşıyın.
- Yükseltmeden sonra herkesten bir kez yeniden giriş yapması istenir.
- Discord duyurularını açmak için yalnızca sunucuya ait `DISCORD_BOT_TOKEN`, `CHANGELOG_CHANNEL_ID` ve `COMMUNITY_EVENTS_CHANNEL_ID` ayarlarını yapın. Mevcut ana bot yeniden kullanılabilir; ek bir bot süreci veya Gateway oturumu gerekmez. Eskimiş `CHANGELOG_WEBHOOK_URL` ayarını kaldırın. İsteğe bağlı olarak `CHANGELOG_AUTO_ANNOUNCE=true` ayarlayın; ilk çalışması eski sürümleri tekrar oynatmak yerine mevcut sürümü temel olarak kaydeder.
- Bota yapılandırılan metin veya duyuru kanallarında Kanalı Görüntüle, Mesaj Gönder ve Mesaj Geçmişini Oku izinlerini verin. İki kanal da `DISCORD_GUILD_ID` sunucusuna ait olmalıdır; duyuru bağlantılarını herkese açık bir HTTPS `APP_URL` sağlar. Token'ı Git ve kayıtlardan uzak tutun ve Pterodactyl egg'ini kullanırken gizli sır ayarından girin.
- Her kararlı sürüm artık GitHub Release'ine hazır bir Pterodactyl egg (`egg-arrakis-control-dashboard.json`) ekliyor. Egg en son sürümü indirip `/home/container` içinde derler; `SERVER_PORT` değerini barındırıcı sağlar.
- Node.js 22 veya daha yenisini kullanın. `npm run build` ile derleyip `npm start` ile başlatın; `npm run dev` geliştirme başlatıcısını korur. Docker gerekmez.
- Yayınlanmış pazar yeri ilanlarını saklamadan önce `OWNER_KEY_SECRET` değerini sabit ve diğer kimlik bilgilerinden ayrı tutun. Mevcut sahip anahtarlarını değiştirmeden önce `npm run marketplace:rekey` komutunu ve taşıma rehberini inceleyin; eski anahtarlar taşınana kadar kabul edilir.
- Canlı Sohbet'i açmak için `CHAT_ENABLED=true`, `RABBITMQ_URL`, `CHAT_BRIDGE_FUNCOM_ID` ve büyük/küçük harfe duyarlı tam harita anahtarlarıyla `CHAT_SERVERS` ayarlarını yapın. Başlatıcı işçiyi otomatik başlatır; `npm run chat:bridge` bağımsız bir tanılama komutudur ve denetlenen işçinin yanında çalıştırılmamalıdır.
- Sohbet aracısı hesabının mevcut `chat.map` exchange'ine ve aracının ürettiği `amq.gen-*` kuyrukları, bağlamaları ve yayınları için izinlere ihtiyacı var. `CHAT_BRIDGE_QUEUE` yalnızca uyumluluk için tutulur ve yok sayılır; adlandırılmış panel dead-letter kaynakları oluşturulmasına gerek yoktur.
- RabbitMQ TLS için satır içi `RABBITMQ_TLS_CA`, isteğe bağlı eşli `RABBITMQ_TLS_CERT` ve `RABBITMQ_TLS_KEY` veya bunların `_PATH` alternatifleriyle `amqps://` kullanın. `RABBITMQ_CA_FILE` eski bir CA dosyası yedeği olarak kalır. Veren CA'ya veya açıkça güvenilen kendinden imzalı bir sunucu sertifikasına güvenin; sunucu sertifikası istemci kimliği değildir. Sertifikayla eşleşen bir ana bilgisayar adı kullanın ve doğrulamayı açık tutun.
- Discord atfını açmak için `CHAT_DISCORD_BOT_FUNCOM_ID` ayarını yalnızca güvenilen aktarma botunun tam Funcom kimliğine yapın. `#` içeren ortam değerlerini tırnak içine alın. Mevcut avatar önbelleğini Redis otomatik sağlar; görsel dizini veya yeni avatar ortam ayarı gerekmez.
- Mevcut Redis sohbet geçmişi saklandığı sürece panel yeniden başlatmalarından etkilenmez, ancak özel RabbitMQ alım kuyruğu çevrimdışı birikim toplamaz. Hiçbir panel tüketicisi bağlı değilken gönderilen mesajlar, önceden kalıcı hale getirilmedikçe Redis'ten kurtarılamaz. Yayıncı onayı oyun içi teslimatın kanıtı değildir.
- Topluluk etkinlikleri ilk yarışmayı Redis deposu başına bir kez oluşturur ve yeniden başlatmalar arasında düzenlemeleri korur. Yayınlanan etkinlikler başlangıçta ve kayıtlardan sonra otomatik Discord duyurusu için değerlendirilir; bu davranışı üretimde açmadan önce botu ve kanalı yapılandırın.
- Aktarım ve mutabakat iş akışı kurulumunuz için bağımsız olarak doğrulanana kadar `CASINO_SOLARIS_ENABLED=false` olarak tutun. Gerçek bahisleri açmadan önce `CASINO_MAX_WAGER` ve `CASINO_MAX_PAYOUT` değerlerini gözden geçirin; demo parası yedeği yoktur.
- Bu notlar uygulanan kodu anlatır; her entegrasyonun üretimde doğrulandığı iddiası değildir. Canlı oyun teslimatı, tek kullanımlık tekil/Cluster Redis betikleri, Discord kanal izinleri ve gerçek Solaris aktarımları kendi altyapı denetimlerini gerektirir. Kalan sınırlamalar için `docs/` altındaki özellik ve ilerleme rehberlerine bakın.
