# Arrakis Control Bot – Sürüm notları (Türkçe)

<!-- docs/changelog/bot.md çevirisi. Orijinalle aynı bölümler ve aynı sayıda madde olmalı; yoksa çeviri kullanılmaz. -->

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
