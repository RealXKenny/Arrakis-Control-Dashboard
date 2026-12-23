# Arrakis Control Dashboard 更新說明（繁體中文）

<!-- docs/changelog/dashboard.md 的譯文。必須與原文的章節和項目數量一致，否則不會使用此譯文。 -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **雪花**：飄落的雪花現在是真正的六角雪花形狀。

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

### 新功能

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
- **在 Discord 查看銀行紀錄**：`/bank history` 列出你過去的存入和取出紀錄，每頁十筆。需要機器人 3.0.1。
- **在 Discord 查看你的懸賞**：`/bounty mine` 顯示你發布的懸賞以及已結束懸賞的結果。需要機器人 3.0.1。
- **Discord 對決**：`/duel` 讓兩名成員以玩家銀行中的等額賭注擲硬幣或擲骰子，不抽成。需要機器人 3.0.1、銀行和索拉里遊戲。
- **每日市場報告**：機器人可以每天發布一次價格漲跌最大的物品。需要機器人 3.0.1。
- **網站聖誕裝飾更豐富**：角落亮燈的松樹、偶爾飛過的聖誕老人雪橇、側邊欄名稱上的聖誕帽，以及入口頁的倒數。

### 修正

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **翻譯版 3.0.0 說明已標示正確的機器人版本**：先前要求一個從未發布的版本，現在標示為機器人 3.0.0。
- **領取獎勵會說明遊戲伺服器無回應**：不再顯示「Internal server error」，而是等待更久並說明沒有送出任何內容。
- **賽季頁面更準確**：已領取數量與可領取獎勵一致，說明文字正確，日期易讀，歷史記錄不再列出尚未開始的賽季。
- **依紐約時間重置**：每日與每週上限、競賽、連續紀錄和期限現在於紐約時間凌晨 0 點切換，而不是 00:00 UTC。
- **依你的時區顯示時間**：原先顯示 UTC 的頁面現在使用你的本地時間，伺服器寫入的內容則使用紐約時間。
- **「支持專案」按鈕**：頂端列的紫色按鈕可開啟 Ko-fi 頁面。

## [3.0.0] - 2026-12-21

### 新功能

- **在 Discord 中向成員付款**：`/bank pay` 將你銀行中的 Solaris 傳送給另一位已綁定成員，可附留言；大額付款需確認。需要機器人 3.0.0。
- **地圖上的科氏風暴**：風暴形成或達到高峰時，Deep Desert 即時地圖顯示階段和清除倒數。
- **經驗加成和等級身分組**：管理員可在 Discord 機器人頁面安排雙倍經驗並設定等級身分組。需要機器人 3.0.0。

## [2.1.1] - 2026-12-16

### 新功能

- **公會權限與銀行控制**：公會領袖可將銀行、專案、招募和活動管理權限委派給軍官或成員，設定每日提款上限並要求其他管理員核准超額申請，也可設定共用 Solaris 儲蓄目標。
- **即時地圖工具**：尋找並追蹤線上玩家，可選擇與公會分享位置，使用鍵盤操作地圖、測量路線和距離，並分享路線連結。
- **更多即時地圖圖層**：工作人員可新增命名地點；資源熱力圖顯示資源出現位置；**Spice by sector** 可查看目前及先前八個重置週期的資源田。
- **無障礙與行動版導覽**：新增高對比主題、適用螢幕閱讀器的排行榜排序說明、手機底部分頁列，以及支援 12 種語言的 15 步首次造訪導覽。
- **賭場控制與社群獎池**：每日下注上限、提高上限的延遲機制及休息功能可協助管理遊戲；選用的每週獎池會按設定比例從每回合提撥。
- **擴充社群活動**：公會行動可顯示在社群行事曆，成員也可透過 Discord 簽到；另支援投票、結果頁面、行事曆連結及每週或每月重複活動。
- **更多銀行、市場與懸賞紀錄**：將個人及公會銀行活動匯出為 CSV，查看 30 天價格及 7 天平均，估算製作成本，並查閱已結束懸賞及退款。
- **加強帳戶保護**：從新瀏覽器登入會在收件匣產生提醒；啟用兩步驟驗證的工作人員可使用通行金鑰進行加強驗證。
- **通知控制**：靜音時段會暫緩非緊急裝置通知及選用的 Discord 私訊，直到本地靜音時段結束。新增 iPhone 推播設定說明和 App 圖示。
- **更清楚的管理資訊**：成員歷史會顯示 Discord 警告與撤銷；版主可查看檢舉趨勢，管理員可在 Health 檢視分組的 CSP 報告。
- **在 Discord 使用更多控制面板功能**：機器人指令可使用控制面板的交易、懸賞付款、連續登入、公會摘要、市場追蹤、本人位置、帳戶語言及賽季通行證進度。已關閉工單的逐字稿可在控制面板安全檢視。
- **更多語言及成員參與**：工作人員頁面會使用所選語言；成員可提交翻譯建議供管理員審核。
- **銀行物品拍賣**：將銀行物品上架為限時拍賣，與其他成員競標，結束時最高出價會自動結算。
- **公會排行榜**：公會現在依成員合計的 Solaris、遊戲時數、PvP 擊殺數與地城通關次數排名，新的公會排行榜分頁提供每週榜與總榜。
- **個人行事曆訂閱**：在任何行事曆應用程式中訂閱一個私人連結，僅包含你本人已加入與候補中的活動。
- **服務狀態事件**：工作人員可以發布並更新進行中的服務事件，在解決之前會顯示在狀態卡片上方。
- **已儲存的即時地圖圖層組合**：將地圖圖層組合儲存為一個名稱，可一鍵還原。
- **稽核紀錄篩選與 CSV 匯出**：管理員可依日期、操作者與結果篩選稽核紀錄，並將篩選結果下載為 CSV。
- **排程 Discord 公告**：工作人員可以排程機器人公告在未來某個時間自動發布，而不必立即傳送。
- **經濟概覽**：管理員可查看 30 天內新增、移除與淨流通的 Solaris，並依來源細分。
- **可復原的機器人設定歷史**：機器人模組暫停與頻道／身分組設定的變更現在會連同舊值一併記錄，可在「設定」分頁中復原。

### 改進

- **加快首次載入**：Portal 延後載入非必要程式碼，初始 JavaScript 約減少 44%。
- **地圖更輕、資料讀取更平均**：支援的瀏覽器會取得較小的 AVIF/WebP 地圖，排行榜讀取會將 Console 要求分散至一段時間內。
- **Discord 機器人狀態指標**：管理員可查看最近 30 天指令使用量和最近一小時的回應時間。
- **擴大瀏覽器測試**：Playwright 主要測試套件會在 Chromium、Firefox 和 WebKit 執行；安裝逾時可避免 CI 分片卡住。
- **強化 Console 和機器人 API 測試**：每個 Console 路由都有範例回覆和涵蓋檢查；機器人 API 合約測試可驗證相符的機器人 PR，而不必檢出其程式碼。
- **即時聊天說明 Discord 訊息為何缺失**：當 Discord 機器人與控制面板共用同一個聊天角色，而 `CHAT_DISCORD_BOT_FUNCOM_ID` 未設定或指定了另一個 ID 時，Discord 訊息確實會送到遊戲，但不會出現在即時聊天中。Chat Bridge 日誌過去會像面板自己的訊息一樣將它們計為「回聲」。現在它們會被計為**未驗證的 Discord 轉發**，Chat Bridge 會依照顯示它們的設定警告一次。與先前相同，只顯示已設定機器人身份的轉發。
- **即時聊天疑難排解**：即時聊天指南現在說明，即使沒有玩家收到訊息，**Sent** 也只代表 RabbitMQ 已接受該訊息，並指向機器人指南中遊戲伺服器清檔後恢復聊天角色的步驩。
- **Redis 記憶體警示**：當任何 Redis 節點的記憶體使用超過限制的 80% 時，服務狀態頁面現在會發出警示，資料庫檢視器會顯示成長最快的鍵群組。

### 修正

- **Console 儲存資料範例**：記錄的 Console 回覆協助找出並修正儲存指示器錯誤顯示為 0/0 的問題。
- **Discord 行事曆連結符合按鈕限制**：活動說明較長時，行事曆連結也不會超過 Discord 按鈕 URL 的 512 字元限制而導致活動無法發佈。

### 升級說明

- 部分 Discord 整合功能需要 Arrakis Control Bot 2.1.1 或更新版本。舊版機器人仍可運作，但不提供這些指令或報告。
- 每週賭場獎池預設為關閉。賭場、銀行、懸賞和撲克開關由管理員控制；關閉功能不會中斷已開始的結算。
- 控制面板現在在 `package.json` 中宣告需要 Node.js 22 或更新版本，與 Pterodactyl egg 和 CI 相符。自動更新器不會在較舊的 Node.js 上安裝此版本；egg 的標準 Node.js 22 映像不受影響。

## [2.1.0] - 2026-12-15

### 改進

- **即時聊天會說明 Discord 訊息為何缺少**：當 Discord 機器人與面板共用一個聊天角色，且未設定 `CHAT_DISCORD_BOT_FUNCOM_ID`（或它指向其他 ID）時，來自 Discord 的訊息雖然送達遊戲，卻從未出現在即時聊天中，Chat Bridge 紀錄還把它們當成「回音」計算，與面板自己的訊息相同。現在它們會以 **unverified Discord relays** 計算，Chat Bridge 會提示一次能顯示它們的設定。與以往相同，只顯示來自已設定機器人身分的轉送。
- **即時聊天疑難排解**：即時聊天指南現在說明，**Sent** 表示 RabbitMQ 已接受該訊息，即使沒有玩家收到，並指向機器人指南中在遊戲伺服器清檔後還原聊天角色的步驟。

### 升級說明

- 面板現在在 `package.json` 中宣告需要 Node.js 22 或更新版本，與 Pterodactyl egg 和 CI 一致。自動更新程式不會在較舊的 Node.js 上安裝新版本；egg 的標準 Node.js 22 映像檔不受影響。

## [2.0.40] - 2026-12-14

### 新功能

- **在入口中管理 Discord 機器人**：管理員在 Admin 下新增 **Discord bot** 頁面。它顯示機器人是否線上、版本、Discord 連線、資料庫、遊戲聊天橋接、音樂播放器和記憶體，併為每個模組（聊天機器人、工單助手、社群 XP、建議助手、點歌頻道和蜜罐）提供開關。暫停模組後它會在 15 秒內停止，無需重啟，設定和資料都會保留，即使儀表板宕機機器人也會保持該狀態。每次更改都需要管理員二次驗證，並寫入審計日誌。
- **Discord 機器人的面板、公告和頻道設定**：**Discord bot** 頁面現在有 **Panels**、**Announcements** 和 **Settings** 選項卡。可以重新整理任意一個過時或被刪除的機器人面板（或全部重新整理），撰寫公告並選擇頻道和可選的提及身分組，還可以從伺服器的頻道和身分組列表中選擇機器人發帖的位置和使用的身分組，不必再複製 ID。機器人會在 15 秒內領取每個任務並只執行一次，**Recent jobs** 列表會顯示結果。頻道和身分組的選擇在機器人下次啟動時生效；需要重啟時頁面會提示，所有者還會看到 **Restart the bot** 按鈕。**Default** 會恢復為機器人自身設定中的值。員工身分組只能在機器人的設定中更改，任何身分組設定都不能指向擁有管理或稽核許可權的身分組。需要 Discord 機器人 2.0.31。
- **在 Discord 中感謝 Ko-fi 支持者**：儀表板現在會接收 Ko-fi 的付款 webhook。Ko-fi 上的每筆打賞、會員、委託或商店訂單都會轉交給 Discord 機器人，機器人會在大約一分鐘內在頻道中感謝支持者；如果付款是公開的，還會附上對方的名字和留言。私密付款會以匿名方式致謝，支持者的電子郵件和地址從不儲存。
- **服務條款和隱私政策**：兩個新的公開頁面，`/terms` 上的 **Terms of Service** 和 `/privacy-policy` 上的 **Privacy Policy**，同時涵蓋儀表板和 Discord 機器人。它們說明使用 Arrakis Control 的規則、儀表板和機器人儲存了什麼以及原因、還有誰會收到資料、儲存多久，以及你可以使用的控制方式（個人資料匯出和刪除、隱私中心、在所有裝置上退出登入，以及機器人的 `/chat optout`）。如有疑問，請傳送至 support@crimson-skies.org 或提交 Discord 支援工單；條款受西弗吉尼亞州法律管轄。兩個頁面都無需登入即可開啟，因此機器人的 Discord 應用介紹頁可以連結它們，現在每個頁面的頁尾也都有連結。

### 修復

- **Ko-fi 按鈕不再遮擋側邊欄底部**：懸浮的 **Support me** 按鈕曾壓在側邊欄最後幾個連結上，例如員工的 **Owner**。現在側邊欄會留出底部角落，你始終可以把最後一個連結滾動到按鈕上方；在沒有側邊欄的頁面上，頁尾也會留出同樣的空間。

### 升級說明

- 模組開關需要機器人 2.0.31 或更新版本。舊版機器人會繼續執行所有模組，頁面會提示它還不讀取這些開關。
- 新設定 `KOFI_VERIFICATION_TOKEN`（留空則關閉 webhook）。在 Ko-fi 上開啟 **More > API > Webhooks**，將 Webhook URL 設定為 `https://<your dashboard>/api/v2/support/kofi`，並把驗證權杖複製到此設定中。感謝帖由機器人 2.0.31 起發布（`DONATION_ANNOUNCE_CHANNEL_ID`）。在 Pterodactyl 上重新匯入 2.0.40 egg，即可在 Startup 選項卡中看到此設定。參見 `docs/features/kofi-donations.md`。
- 若要在機器人的 Discord 應用介紹頁上顯示這些連結，請開啟 Discord Developer Portal，選擇機器人的應用，在 **General Information** 下將 **Terms of Service URL** 設定為 `<APP_URL>/terms`，將 **Privacy Policy URL** 設定為 `<APP_URL>/privacy-policy`。

## [2.0.39] - 2026-12-13

### 新功能

- **在 Ko-fi 上支援社群**：每個頁面的底部角落現在都有一個懸浮的 **Support me** 按鈕。它會開啟一個小型 Ko-fi 面板，你無需離開儀表板就能打賞。它不會出現在 Discord 的撲克 Activity 中。
- **從 Discord 匯入基地**：機器人新的 **Import Base** 面板會把基地下載或基地備份直接傳送到你繫結的角色，方式與 **Base Backups** 頁面相同。儀表板使用相同的已學習部件和規則進行轉換，儲物箱以空的狀態返回，網站和 Discord 共用你每天三次的匯入次數。

### 升級說明

- 新設定 `KOFI_WIDGET`（預設 `realxkenny`）：按鈕開啟的 Ko-fi 頁面，設為 `off` 則移除按鈕。開啟時，網站的安全策略還會允許 Ko-fi 的指令碼、圖片和捐贈面板（`storage.ko-fi.com`、`ko-fi.com`）；設為 `off` 時則完全不允許。在 Pterodactyl 上重新匯入 2.0.39 egg，即可在 Startup 選項卡中看到此設定；不匯入則使用預設值。

## [2.0.38] - 2026-12-13

### 改進

- **基地備份轉換器會下載所有基地**：自動學習以前每 30 分鐘只匯出三個基地，因此在繁忙的伺服器上大多數基地從未被讀取。現在它會下載伺服器上的所有基地並學習其部件，每隔幾分鐘繼續，直到沒有剩餘，並在上次讀取 6 小時後重新下載所有基地，因此改動過的基地和遊戲更新也會被納入。剛放置的基地會在幾分鐘內被發現，而不必等到下一次執行。每個基地在下載到達後立即學習，所以長時間的執行也不會丟失已經學到的內容。

### 修復

- **轉換基地時不再對已學習的部件提示"稍後再試"**：當基地下載中有轉換器尚未載入的部件時，它會去伺服器讀取你的基地，但只有在這次讀取學到新東西時才會重試轉換。如果你的基地剛剛被讀取過（由之前的嘗試或計劃任務），它就會跳過讀取並拒絕轉換，即使它已經認識所有部件。現在它總是用最新的已學習部件重試。當確實缺少部件時，訊息會說明是讀取了你的基地但其中沒有這些部件（下載來自另一個基地，或基地之後有改動），還是暫時無法讀取你的基地。

## [2.0.37] - 2026-12-12

### 改進

- **無需更新儀表板即可顯示機器人更新日誌**：發布新的機器人版本後，其更新日誌會在新增到儀表板倉庫後約五分鐘內顯示在 **Changelog** 頁面上，機器人也會在 Discord 中發布公告，而不必等待下一個儀表板版本。從機器人 2.0.29 起，儀表板的檢查透過後更新日誌會自動新增。儀表板只從 GitHub 讀取機器人的更新日誌檔案，絕不顯示比隨版本附帶的副本更舊的內容，並在 GitHub 緩慢或無法訪問時回退到自己的副本。

### 升級說明

- 新設定 `BOT_CHANGELOG_LIVE`（預設 `true`）。設為 `false` 則只顯示每個儀表板版本附帶的機器人更新日誌。儀表板最多每五分鐘從 api.github.com 讀取一次本倉庫 `main` 上的公開檔案 `docs/changelog/bot.md`，如果設定了 `ROADMAP_GITHUB_TOKEN` 則會使用它。在 Pterodactyl 上重新匯入 2.0.37 egg，即可在 Startup 選項卡中看到此設定；不匯入則使用預設值。

## [2.0.36] - 2026-12-12

### 新功能

- **聖誕節飄雪**：聖誕燈亮著期間（美國東部時間 12 月 1 日至 30 日），儀表板的每個頁面上都會輕輕飄雪，分兩層並在落下時輕微飄動。它從不礙事：點選會穿透它，它位於選單和彈窗下方，並在 12 月 31 日新年外觀接替時與彩燈一起停止。如果你的裝置設定了減少動態效果，或在列印頁面時，都不會下雪。
- **實時地圖上的沙蟲軌跡**：每條沙蟲現在都會留下過去五分鐘經過的軌跡，越舊越淡，讓你看出它的前進方向。潛入地下的沙蟲會留下虛線軌跡，直到消失。點選沙蟲可檢視其當前速度和已追蹤的距離。軌跡從你開啟地圖的那一刻開始繪製，在同一標籤頁中離開地圖再回來時仍會保留。
- **沙蟲平滑移動而不是瞬移**：沙蟲現在在兩次更新之間平滑地穿過地圖，而不是每兩秒跳一次。開啟減少動態效果時，它們仍按步進方式移動。
- **Deep Desert 地圖上的分割槽香料**：Deep Desert 實時地圖的圖層旁新增 **Spice by sector** 列表。它顯示當前所有有活躍香料田的分割槽，以及每個分割槽的 Large、Medium 和 Small 香料田數量，最豐富的分割槽排在最前，並隨地圖一起更新。香料田位置來自 Console 解碼的香料田 ID，並不總是精確，因此列表按分割槽統計。新的 Large 香料田出現時，機器人可以提及一個身分組（機器人 2.0.28，`SPICE_ALERT_ROLE_ID`）；它讀取新的 `GET /api/v1/bot/spice` 資料來源（只有活躍香料田 ID、分割槽和大小，來自與入口相同的 30 秒世界讀數）。
- **頁面自動更新**：PvP、Playtime、Processed Ice、Top base builders 和 Hall of fame 排行榜，以及 Bases、Vehicles、Character、Storage、Landsraad history 和 Expeditions，在開啟期間每分鐘重新讀取資料，Community calendar 和 Community events 每兩分鐘讀取一次，就像入口一直以來那樣。新數字無需重新整理頁面就會出現，你正在輸入或已開啟的內容保持不變。後臺標籤頁不會發出請求，回到該頁時會立即補上。
- **玩家銀行**：**Assets** 下新增 **Bank** 頁面，你可以存放角色的 Solaris 和物品，隨時取回。存入 Solaris 或揹包中的物品（一部分或整組），之後再取出；裝備會保留其品級、耐久和增幅。使用時角色必須處於離線狀態，否則遊戲會覆蓋改動，取出的物品會在你下次進入遊戲時出現。每次轉移都會經過遊戲伺服器核對，絕不會重複傳送，遊戲沒有確認的內容會在 **Solaris transfers** 中等待管理員處理，而不是靠猜測。在管理員開啟之前，銀行處於關閉狀態。
- **Discord 中的銀行**：機器人的 `/bank balance` 顯示你存放的 Solaris、物品和最近的轉移，`/bank withdraw` 會在你離線時把 Solaris 或物品轉到你的角色，檢查與 Bank 頁面相同。需要機器人 2.0.28。
- **從 Discord 舉報玩家**：成員可以在 Discord 中（機器人 2.0.28）透過工單面板或右鍵點選成員，向員工舉報作弊者和惡意玩家。員工在那裡結合被舉報角色的 PvP 記錄稽核舉報，記錄的裁定（已處理、警告、未違規、證據不足或重複）會以 **Player report** 寫入審計日誌。如果舉報指明瞭某個 Discord 成員，結果、員工備註和稽核人也會顯示在 Members 頁面上該成員的歷史中。記錄裁定不會懲罰任何人；封禁和禁言仍是單獨的操作。
- **與其他玩家交易**：**Bank** 頁面新增 **Trade with another player** 面板。從銀行中選擇 Solaris 和物品建立交易，然後把一次性代碼分享給對方。對方輸入代碼，準確看到你提供的內容並選擇回贈什麼，只有在你接受對方的部分後交易才會完成。提供的所有內容都會在各自的銀行中凍結，直到交易完成、被取消或 24 小時後過期，因此無法被取出或重複提供；在你接受之前，雙方都可以退出。交易在兩個銀行之間轉移，不涉及遊戲，因此無人需要下線，也不會重複傳送或中途丟失。交易跟隨銀行的開關。
- **公會銀行**：**My Guild** 下新增 **Bank** 選項卡，為每個公會提供一個存放 Solaris 和物品的共享金庫。任何成員都可以從自己的銀行存入 Solaris 或物品，公會的 Leader 和 Officer 可以將其取到自己的銀行。成員透過申請索要所需物品，由 Leader 或 Officer 批准（立即進入該成員的銀行）或附理由拒絕。每筆存入、取出和已批准的申請都會記錄在日誌中，寫明誰在何時因何移動了什麼，整個公會都能看到金庫的去向。在公會銀行中裝備同樣保留品級、耐久和增幅。銀行中仍有物品時公會無法解散。它與玩家銀行一起開啟和關閉。

### 改進

- **週二重啟清圖倒計時**：Deep Desert 每週清圖兩次，因此入口的 **Field conditions** 卡片現在除了每週的 Deep Desert 清圖外，還會倒計時到美國東部時間週二凌晨 4:00 的伺服器重啟，即第二次清圖。
- **地圖上的重啟倒計時**：實時地圖的資料行現在在 Hagga Basin 和 Deep Desert 上都顯示到下一次每日美國東部時間凌晨 4:00 伺服器重啟的實時倒計時。週二重啟時會註明重啟同時會清空 Deep Desert。機器人也可以在每次重啟前提及一個身分組（機器人 2.0.28）。
- **聲音設定**：聲音面板更寬、更易讀。開關的開啟或關閉一目瞭然，滑塊隨調高而填充，音量混合器和荷官設定分兩列排列，荷官語音選擇器與儀表板其餘部分保持一致。
- **誰在 Landsraad 中領先**：Landsraad 卡片顯示一條橫幅，寫明本屆贏得最多家族的陣營以及領先多少。另一方反超時會自動切換，平局時也會註明。
- **Save current settings as activity** 現在與其他佈局按鈕一起位於 **Your portal** 一行，而不是單獨放在上方。
- **Vehicles**：載具圖片在打光的展臺上變大，卡片即使載具數量為奇數也會填滿整行而不留空位，燃料以百分比顯示並附上油箱容量，使用預設名稱的載具不再在下方重複名稱，所有者位於 **Plan a task** 旁邊。頁面標題彙總整個車隊：載具數量、平均狀況以及燃料不足的數量。
- **命令面板**：Ctrl+K 面板在螢幕靠上的位置開啟，只有一個大搜尋框，並按選單分割槽（Assets、World、Community 等）對目的地分組，附帶圖示、一行說明以及所在的子選單。Navigation 和 Asset lookup 位於標題旁的小切換中，移動、開啟和關閉的按鍵顯示在底部，取代原來的一段幫助文字。
- **通知和賬戶選單**：每一行現在都以相同的圖示塊開頭並以相同方式對齊，**Character profile** 也像其他行一樣有說明，賬戶選單頂部顯示當前登入者，**Sign out** 與上面的行保持一致。
- **Appearance studio**：主題以帶完整色帶的卡片顯示，寬屏上每行五個，主題庫和自定義顏色的切換改為分段控制元件，已應用的主題帶有勾號，面板使用儀表板通用的柔和圓角。
- **Server config**：每個設定組都是獨立的卡片，卡片以兩列（超寬屏三列）鋪滿頁面。每個設定的值緊挨著名稱，已更改的設定會高亮並在下方顯示預設值，搜尋欄顯示列出了多少設定以及有多少與預設值不同。
- **新的登入場景**：登入頁面有了新背景，這是為 Arrakis Control 繪製的原創畫面：雙月高懸的沙漠黃昏、映著落日的岩石尖塔，以及餘暉中的撲翼機。它能鋪滿超寬屏，在手機上也能看到兩輪月亮。
- **共享的機器人 API 示例每天檢查**：Updater Sync 工作流程現在除共享更新器外，還會將 `tests/fixtures/bot-api/` 中的機器人 API 契約示例與機器人倉庫的副本逐檔案比較。它每天執行，也會在修改任一資料夾的 `main` 推送和涉及它們的拉取請求上執行，副本不同時失敗，因此儀表板和機器人不會再各自針對不同的契約透過契約測試。只要有一個開啟的機器人拉取請求帶有相同副本，拉取請求就會透過。`npm run updater:sync:check` 可在本地執行相同的檢查（新增 `-- <bot-checkout>` 與檢出副本比較）。
- **過時資料閃爍黃色**：當排行榜在獲取新讀數期間顯示舊讀數時，狀態標籤現在會變成黃色並閃爍（**Refreshing**、**Refresh delayed** 或 **Cached**），而不是安靜地保持灰色，這樣舊數字就不會被當成當前數字。新讀數一到，它就恢復為穩定的綠色 **Current**。開啟減少動態效果時，標籤保持黃色但不閃爍。PvP、Playtime、Processed Ice 和 Top base builders 排行榜在讀數過時期間也會顯示 **Refreshing**，而不是 **Current**。
- **以小時和天顯示時長**："Updated 768 minutes ago" 現在顯示為 "Updated 12 hours 48 minutes ago"。
- **地下城記錄更快複查**：在新的地下城讀數到來之前，頁面每分鐘檢查一次而不是每五分鐘，因此新記錄到達後很快就會出現。

### 修復

- **Show all 保持在底部**：在 Character 頁面上，展開 Customizations 下的 **Show all** 後，現在會把整個列表合為一體顯示，並在下方放置 **Show less**，而不是把按鈕夾在前十二項和其餘項之間。
- **Hagga Basin 不再顯示分割槽提示**：入口的 **Field conditions** 卡片不再對沒有分割槽的 Hagga Basin 顯示 "Sector coordinates were not reported"。Deep Desert 缺少分割槽時仍會顯示該提示。
- **帶冒號的 Discord 名稱**：在實時聊天中，顯示名稱包含冒號和空格的人（例如 `Shai: Hulud`）從 Discord 轉發的訊息，只把冒號前的部分顯示為名稱，其餘部分出現在訊息開頭。使用機器人 2.0.28 或更高版本時會顯示完整名稱（`Shai:Hulud`），訊息也按原樣顯示。舊版機器人轉發的訊息仍會在第一個冒號處拆分，因為這一行本身無法區分名稱和訊息。
- **Solaris 排行榜卡在 "A refresh is on the way"**：完整的 Solaris 爬取會為每個角色讀取三個或更多 Console 路由，因此在繁忙的伺服器上可能遠遠超出三分鐘的時段，排行榜可能連續數小時顯示重新整理即將到來。現在爬取會在兩分鐘後停止並儲存已讀取的內容；未讀到的角色保留上次的餘額，直到之後的爬取讀到它們（每次順序都會打亂，所以幾次爬取內就能覆蓋所有人）。在遊戲中的角色仍每 30 秒重新讀取一次。等待時間遠超平常的重新整理現在會顯示 **Refresh delayed**，而不是承諾重新整理即將到來。
- **永遠完不成的重新整理會被放棄**：任何共享讀數（排行榜、路線圖、Landsraad history 等）的後臺重新整理如果超過其時限的四倍仍在執行，就會被放棄，下一個請求會重新開始，而不是永遠等待它。

### 升級說明

- **玩家銀行預設關閉**：在測試伺服器上試用後，設定 `BANK_ENABLED=true`（Pterodactyl：**Player Bank Enabled**）即可開啟。請先閱讀 `docs/features/bank.md`。庫存行未報告增幅的裝備無法存入。

## [2.0.35] - 2026-12-12

### 改進

- **位址列只顯示站點名稱**：儀表板的每個頁面現在在瀏覽器位址列中只顯示站點地址（`/`），而不是 `/vehicles` 或 `/guild?tab=operations` 這樣的頁面地址。重新整理會重新開啟你所在的頁面，瀏覽器的後退和前進按鈕仍可在訪問過的頁面間切換。指向某個頁面的舊連結和書籤仍會開啟該頁面。由於不再顯示頁面自身的地址，你無法從位址列複製並分享它；頁面上的分享按鈕（例如玩家卡片和救援卡片）仍會提供完整連結。
- **更整潔的 Character 頁面**：面板現在平均分佈在兩列中（超寬屏三列），不會再有一列比另一列長出很多。Customizations 顯示前十二項，其餘透過 **Show all** 檢視，Journey 標籤首字母大寫（**Story**、**Codex**）。
- **頭像展臺**：Character 頁面為你的角色新增了肖像展臺，為將來的更新做好準備，屆時會顯示穿著已裝備服裝的遊戲內角色 3D 模型。在此之前，它會顯示帶有你的名字、等級和公會的剪影。
- **更乾淨的資料網格**：**Vitals & progression**、**Survival** 和 **Combat & activity** 等資料塊現在放在與卡片同樣描邊的圓角托盤中，右側那條看起來像多餘陰影的淺色條已經去掉。
- **Progression、Personal tasks 和 Activity 檢視**：Progression 簡報的三張卡片在寬屏上排成一行，任務篩選器集中在一個托盤中，活動檢視編輯器把小元件列表放在收件箱和任務篩選器旁邊。**All**、**Open** 和 **Task** 等選單選項首字母大寫。
- **Landsraad history**：每屆的摘要填滿整行，不再有灰色填充塊，顯示已決出家族的進度條，家族列表放在清晰的 **Houses** 切換後面。法令池顯示完整的法令名稱和彩色狀態徽章，沒有圖片的法令顯示卷軸標記而不是空框，並在你滾動瀏覽各屆時保持可見。
- **玩家互助**：志願者和求助卡片對齊，求助請求使用全寬，分類首字母大寫（**Getting started**），請求狀態使用彩色徽章（開放中為琥珀色，處理中或已解決為綠色，已取消為紅色）。
- **語言選擇器**：頁尾的語言選擇器空間稍大，標籤更簡潔。

### 修復

- **發布求助請求**：發布後，**Request help** 表單現在會清空，而不是保留你的文字並在卡片上方顯示錯誤訊息。
- **導航音效**：自 2.0.34 起，聲音設定的點選監聽器可能在儀表板導航連結上停止，導致導航音效不播放。

### 升級說明

- 希望這是今晚最後一次推送 ❤️

## [2.0.34] - 2026-12-12

### 改進

- **導航留在儀表板內**：側邊欄、頂欄、選單、分割槽選項卡（例如公會和入口選項卡）以及命令面板結果不再提供瀏覽器的 **Open link in new tab** 選項，中鍵點選或拖動它們也不會有任何反應。像以前一樣點選或按 Enter 在頁面之間切換。頁面內的連結，例如 Discord 邀請或路線圖的 GitHub 連結，仍是普通連結。
- **Bot releases 頁面加入機器人 2.0.27**：儀表板中機器人更新日誌的副本現在包含機器人 2.0.27，因此其更新日誌會顯示在 **Bot releases** 和機器人的發布公告中。

## [2.0.33] - 2026-12-12

### 改進

- **實時和線上圓點閃爍綠色**：入口 **Live** 標記上的圓點、角色卡片上的 **Online** 徽章、實時地圖的 **Online** 玩家標籤以及其他所有綠色狀態徽章（例如 **Paid**、**Ready** 或 **All clear**）現在會輕柔地脈動，讓你一眼看出它們是最新的。紅色和琥珀色徽章保持靜止，如果你的裝置要求減少動態效果，則一切都不會動。
- **更清晰的空狀態和不可用狀態**：當排行榜或列表還沒有內容，或者無法連線遊戲控制檯時，訊息現在居中顯示在卡片中，上方有一個小標記（不可用時為紅色），而不是在空框裡只有一行文字。這適用於 Solaris、PvP、Playtime、Processed Ice、Base builders 和 Hall of fame 排行榜，以及使用相同訊息的其他列表。
- **入口成為首頁地址**：入口現在在站點根路徑（`/`）開啟，而不是 `/portal`。舊的 `/portal` 連結、書籤和 Discord 貼文仍然有效，並會跳轉到根路徑。未登入的訪客會被要求登入後回到入口，沒有返回頁面時登入會直接開啟入口，而不再經過舊地址。
- **連結在同一標籤頁中開啟**：儀表板中的連結，包括 Discord 邀請、日曆連結、玩家卡片連結和路線圖的 GitHub 連結，現在在同一標籤頁中開啟，而不是新標籤頁。
- **更整潔的 Service status 頁面**：每個服務都有獨立的卡片，沒有檢查的日子顯示為短而淡的標記，讓真正有記錄的日子更突出。空的遊戲歷史和日曆檢視使用與排行榜相同的居中空狀態。
- **更多頁面邊載入邊填充**：**My guild**、**Community events**、**Progression** 和 **Solaris Exchange** 會立即顯示標題，並在內容位置顯示輪廓，隨後在每個讀數到達時逐步填充。在 Solaris Exchange 上，表格會立即出現，你的錢包和最近的回合會各自載入。

### 修復

- **緩慢的 Console API 不再顯示為 Degraded**：有些 Console API 查詢通常需要 5 到 6 秒，**Service status** 頁面會將其算作降級並標為琥珀色。現在成功的響應會顯示為 **Operational** 並附上耗時，檢查最多等待 20 秒才判定 Console 無法訪問。之前的日子保留記錄時的顏色。
- **Live 標記的圓點恢復綠色**：自 2.0.32 起，入口 **Live** 標記上的圓點顯示為灰色而不是綠色。

## [2.0.32] - 2026-12-12

### 改進

- **線上和離線一目瞭然**：入口的角色卡片以徽章顯示你的狀態，線上為綠色，離線為紅色。**At a glance** 下的 **Character** 磁貼也以同樣方式為狀態著色。

## [2.0.31] - 2026-12-12

### 改進

- **更簡潔的 Field conditions 面板**：由於 **Live** 標記已經說明了讀數的新鮮程度，入口的 **Field conditions** 面板不再單獨顯示 **Last reading** 時間。**Deep Desert wipe in** 倒計時及其日期現在居中放在獨立的框中，倒計時也更大。

## [2.0.30] - 2026-12-12

### 改進

- **頁面在寬屏和超寬屏顯示器上使用整個螢幕**：頂欄、分割槽選項卡和頁面內容現在在任何寬度下都以相同的左右邊距鋪滿側邊欄旁的整個空間，不再提前截止並在右側留下空白帶。
- **大螢幕上實時地圖填滿邊框**：地圖邊框佔滿頁面全寬，地圖從邊緣到邊緣鋪滿。在超寬屏上，邊框高度被限制為視窗高度，不再超出底部；拖動即可檢視其餘部分。全屏模式仍顯示整張地圖。
- **新的入口橫幅**：**Your world at a glance** 後面的橫條現在是專門繪製的寬幅黃昏沙漠場景，因此在 2560 和 3440 畫素的螢幕上依然清晰，而不是拉伸登入圖片。
- **更整潔的基地上傳表單**：基地上傳表單的標籤和檔案按鈕使用與儀表板其餘部分相同的樣式。
- **Bot releases 頁面加入機器人 2.0.26**：儀表板中機器人更新日誌的副本現在包含機器人 2.0.26，因此其更新日誌會顯示在 **Bot releases** 和機器人的發布公告中。

## [2.0.29] - 2026-12-11

### 新功能

- **機器人可以將員工身分組與儀表板核對**：新的機器人專用資料來源 `GET /api/v1/bot/staff-roles` 共享所有者、管理員和版主等級對應的 Discord 身分組 ID（從不共享所有者使用者 ID 或儀表板授權）。機器人 2.0.26 在啟動時讀取它，並在某個員工身分組無法訪問儀表板時發出警告。

### 改進

- **機器人和儀表板共用一份員工身分組指南**：**Administration › Staff roles** 說明機器人的六個員工身分組如何對應儀表板的三個等級，並附有兩邊的 `.env` 示例。

### 升級說明

- 要對應你的員工，請將機器人的 `OWNER_ROLE_ID` 新增到 `OWNER_DISCORD_ROLE_IDS`，將其首席管理員和管理員身分組新增到 `ADMINISTRATOR_DISCORD_ROLE_IDS`，將其高階版主和版主身分組新增到 `MODERATOR_DISCORD_ROLE_IDS`。試用員工除非你新增，否則不會進入儀表板。參見 `docs/administration/staff-roles.md`。

## [2.0.28] - 2026-12-11

### 新功能

- **在管理頁面檢查 Console API 金鑰**：**管理 › 基地備份轉換器** 新增 **Console API key** 面板，列出基地備份需要的三項權限，並提供 **Check the key** 按鈕。它會向 Console 詢問每項權限，不匯出也不匯入任何內容，並顯示哪些已授予、哪些缺少，以及 Console 是否舊到沒有該路由。

### 改進

- **更整齊的入口首頁**：**Hagga Basin** / **Deep Desert** 切換現在是清楚的雙按鈕控制項，**概覽** 卡片在寬螢幕上排成整齊的一列。**Landsraad** 進度條為每個家族顯示一格，因此沒有家族勝出的任期會顯示為空格；**快速操作** 上方現在留有間距，三欄也已對齊。
- **更清楚的基地維護頁面**：**基地資訊 › 基地維護** 煥然一新。每個基地的水量圖表上方現在會顯示目前水位、用量趨勢和預計警示時間，並有時間軸和加上標籤的警示線；滑過、點按或使用方向鍵時會顯示每個讀數的時間和水位。未知讀數以低調的色帶呈現，不再是一排問號；空缺時段以斜線標示；沒有可用讀數的基地會直接說明，而不是畫出空白圖表。基地照護收件匣依優先順序統計警告，**重新整理讀數** 就在 Discord 私訊設定旁邊。

### 修正

- **拒絕時會寫明確切缺少的權限**：當 Console 以 HTTP 403 拒絕基地清單、基地匯出或匯入時，管理頁面和記錄現在會寫明缺少的權限（例如 `HTTP 403 (missing bases:export-backup)`）並說明如何設定金鑰。成員仍然只會看到匯入尚未被允許。
- **舊版 Console 不再被回報為缺少權限**：不認識基地備份匯出路由的 Console 也會回傳 403。現在這種回覆會提示「請更新 Console」，而不是要你修改金鑰。
- **Pterodactyl 2.0 上的 egg 更新**：更新程式不再於 Pterodactyl 2.0 面板上嘗試 Pelican 的 egg 匯入（面板會回應 `405`）。現在，當 `PTERODACTYL_CLIENT_KEY` 屬於 root 管理員時（或設定了 `PTERODACTYL_ADMIN_USER` 與 `PTERODACTYL_ADMIN_PASSWORD` 時），它會透過 Pterodactyl 2.0 的 Admin API 更新 egg；否則每個版本提示一次如何手動匯入 egg。

### 升級說明

- 除了 `bases:export-backup` 和 `bases:import-backup`，金鑰還需要 `bases:read`。**Bases** 的 **Custom** 清單不會自動加入 `bases:read`，請確認它仍處於勾選狀態（從 Read+write 切換時會保持勾選）。只有 **Read+write** 永遠不夠。接著在 **管理 › 基地備份轉換器** 中按 **Check the key** 確認。

## [2.0.27] - 2026-12-09

### 修正

- **基地備份轉換器會說明為什麼無法從某個基地學習**：自動學習過去會把嘗試過的每個基地都算作已學習，即使 Console 拒絕匯出，因此 **管理 › 基地備份轉換器** 可能在什麼都沒學到的情況下顯示「已學習 37 個基地中的 3 個」。現在只計算真正送達轉換器的基地，無法匯出的基地會附上原因列出（Console API 金鑰缺少權限、基地沒有擁有者、匯出耗時過長或過大、無法連線 Console）。失敗的基地會在 6 小時後重試（沒有擁有者時為 1 天後），不會擋住其他基地，**從現存基地學習** 也會說明原因。
- **可以從大型基地學習**：儲物已滿的大型基地匯出過去在 16 MiB 處被截斷，且只等待 1 分鐘。現在最大可達 256 MiB，最長可用 5 分鐘。
- **管理頁面顯示 Console 的回覆**：**管理 › 基地備份轉換器** 新增 **Console 的回覆**，列出最近失敗匯出的 Console HTTP 狀態、代碼和訊息（也寫入日誌），即使金鑰已有正確權限，也能追查拒絕原因。

### 升級說明

- Console 從不允許 **Bases** 的 Read 或 Write 等級匯出或匯入基地備份。請在 Console 的 **Settings › API keys** 中編輯儀表板的金鑰，把 **Bases** 設為 **Custom**（保留既有權限），並勾選 `bases:export-backup` 和 `bases:import-backup`。下次執行時會以新的計數重新開始學習。

## [2.0.26] - 2026-12-09

### 修正

- **深漠地圖上的資源點重新可見**：在深漠即時地圖上，資源點和其他標記被繪製在地形後面，因此既看不到也點不了。現在在每張即時地圖上，標記始終位於地形、區塊網格、PvP 區域、危險區域和區域輪廓之上，開啟的標記彈出視窗也會顯示在周圍標記之上。

## [2.0.25] - 2026-12-09

### 新功能

- **基地備份轉換器會自己學習**：不再需要手動教轉換器認識新的建築部件。儀表板每 30 分鐘從 Console 匯出幾個基地（先匯出從未學習過的基地，再匯出最久之前學習過的基地），學習新的部件和放置物類型以及目前的遊戲版本。當你轉換的基地含有它還不認識的部件時，它會立即從你自己的基地學習並重試；當遊戲更新後伺服器因舊版本拒絕匯入時，它會從一個現存基地學習新版本，並再傳送一次匯入。**管理 › 基地備份轉換器** 會顯示它已從多少個基地學習以及最近新增的類型；在那裡仍可手動從某個基地學習。
- **上傳真實的基地備份並保留儲物箱**：**基地備份** 現在除了基地下載外，也接受基地備份檔案（`…_base-backup_….json`）。基地會依照備份中的部件和位置重建，儲物箱、蓄水箱和所有其他容器都會重新放置，但為空，因此絕不會複製任何物品。由於備份記錄了這些資訊，圖騰朝向正確，領地範圍也保持原來的中心。只有配置會傳送到儀表板，所以即使是裝滿物品的備份也能很快上傳。
- **更大的基地**：現在接受最大 64 MiB 的基地下載和備份（之前為 8 MiB），一個基地最多可有 50,000 個建築部件和 10,000 個放置物。超過伺服器 32 MiB 匯入上限的重建備份仍可下載。

### 升級說明

- `BASE_BACKUP_AUTO_LEARN_MINUTES`（預設 `30`，`0` 關閉定時學習）設定轉換器學習的頻率。與手動學習一樣，學習需要 Console API 金鑰具有 `bases:export-backup` 權限。

## [2.0.24] - 2026-12-08

### 新功能

- **阿拉基恩和哈可村與其他實時地圖外觀一致**：社交中心地圖現在使用與哈加盆地、深漠和 Polar Sink 相同的佈局。開啟時顯示 **Live map** 標題行、**Auto-refresh** 開關和 **Refresh**、每張地圖的 **Map view** 按鈕，以及顯示可見標記數量、中心興趣點數量、縮放級別和你的角色是否在中心內的 **Overview** 行。地圖旁邊，**Search map** 可按名稱查詢商人、訓練師、地點和合約，**Layers** 列出你的角色以及中心的 **Locations**、**Services and trainers** 和 **Contracts**，每項都有數量、圖示和核取方塊（你的選擇按地圖儲存）。為保持中心清晰，合約預設隱藏；在 **Layers** 中勾選即可顯示。地圖上方有 **Zoom in**、**Zoom out** 和 **Fit map** 按鈕以及縮放滑塊；拖動平移，用滑鼠滾輪縮放。商人、公會銀行、宇聯交易所、帝國領事館、鄧肯的道場、計程車和家族代表現在使用 RedBlink Console 自己的地圖圖示，你的角色使用與其他地圖相同的玩家圖示，懸停或點選標記會開啟與實時地圖相同的彈窗。
- **來自最新 RedBlink Console 的更輕量物品圖片**：所有物品圖片（共 2,504 張）都已從 RedBlink Console v1.4.76 更新，該版本以 256 色圖片提供。它們看起來一樣，但總大小從 112 MB 降到約 32 MB，因此倉庫、市場和角色頁面載入圖片更快，儀表板下載也小了約 80 MB。
- **版主、管理員和所有者後臺**：員工現在分為三級：所有者、管理員和版主，高一級擁有下級的全部工具。員工會在側邊欄底部（以及手機選單中）看到新的 **Staff** 區域，包含 **Moderation**、**Administration** 和 **Owner**，各自的頁面以標籤頁顯示。每個頁面和操作仍會透過 Discord 校驗許可權，任何更改他人許可權的操作都會先要求你確認身份（最近登入或身份驗證器應用的驗證碼）。每個員工操作都會寫入審計日誌。
- **管理後臺（版主）**：版主獲得一個儀表板，顯示被禁言或被封禁的成員、近期員工活動和兩步驗證設定，位於 Moderator cases 和 Marketplace moderation 旁邊。新的 **Members** 頁面按 Discord 使用者 ID 查詢成員，顯示其伺服器內名稱、員工級別、是否有儀表板賬號及其許可權。版主可以為成員記錄私密員工備註，附帶原因將其**從儀表板禁言** 1 小時到 7 天，解除禁言，或**讓其在所有裝置上退出登入**。禁言會立即讓成員退出登入並在結束前禁止登入；它絕不會影響 Discord 或遊戲。員工只能對低於自己級別的成員操作。
- **更完整的管理員後臺**：管理員擁有版主的全部功能，外加 **Site controls**：每個頁面頂部的公告橫幅（資訊或警告，顯示到移除為止或 1 小時到 1 周）以及**維護模式**，在員工繼續工作時向成員顯示你的訊息而不是登入後的頁面。可搜尋的 **Audit log** 頁面按事件、成員和結果篩選登入、拒絕和員工操作，管理員還可以無限期地從儀表板**封禁**成員。Health、Solaris 轉賬、每週獎勵、基地備份轉換器和 Redis 備份現在都是同一區域中的標籤頁。
- **所有者後臺**：所有者擁有管理員的全部功能，外加一個顯示員工名單和安全評分的儀表板、一個 **Staff** 頁面（為沒有 Discord 角色的成員授予或收回儀表板版主和管理員許可權），以及一個 **Security** 頁面，可要求每個員工操作都使用身份驗證器應用、將員工工具置於**緊急鎖定**（解鎖前只有所有者保留許可權）、讓所有由儀表板授予的員工退出登入，並下載審計日誌。
- **員工儀表板**：Moderation、Administration 和 Owner 頁面開啟時是完整的 Console 風格儀表板。**版主儀表板**顯示未結、未分配和最早的案件、本週新案件、受限成員、隱藏的掛單、案件佇列（最早的在前）、按型別的未結案件、14 天新案件和員工活動圖表以及近期員工操作。**管理員儀表板**增加當前線上玩家及今日和本週峰值和 24 小時圖表、每項服務狀態檢查及其 30 天可用率、近期狀態變化、機器人是否在報到、每小時登入和拒絕次數、審計事件構成、儀表板記憶體、事件迴圈延遲、上游錯誤和後臺任務、流通中的 Solaris 及最富有的角色，以及有多少轉賬和每週獎勵在等待管理員。**所有者儀表板**增加滿分 100 的安全評分及待修復清單、員工名單（以及每人是否仍在 Discord 伺服器中）、各級員工角色、按天和按人的員工活動、被拒絕的員工操作，以及哪些可選功能已開啟（從不顯示其值）。每個儀表板末尾都有通往你級別所有工具的快捷入口，其側邊欄標籤現在叫 **Dashboard**。緩慢或不可用的資料來源會顯示提示，而不會拖慢頁面。
- **員工儀表板上的機器人資料**：配合機器人 2.0.24，**版主儀表板**顯示未關閉和未認領的 Discord 工單、每天及按類別的工單、關閉工單的中位時間、蜜罐捕獲數和等待處理的員工申請。**管理員儀表板**顯示 Discord 成員數及線上人數、每天歸檔的訊息、未關閉的工單、建議、進行中的抽獎、有等級的成員、待傳送的提醒和私人語音房間。機器人只傳送數字，每 5 分鐘一次，傳送到新的機器人 API 路由 `POST /api/v1/bot/stats`（與其報到使用相同的 `BOT_API_TOKEN`）。機器人尚未傳送或停止傳送時，會有面板提示。
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **基地照料自動檢查**：你不再需要開啟 **Base upkeep** 來保持它最新。儀表板每隔約 30 分鐘自動檢查每位已登入成員基地的水量和發電機剩餘時間，因此照料收件箱一開啟就已就緒（按 **Refresh readings** 立即讀取），用水歷史圖表在你訪問之間也會補全。如果某個基地的水量或發電機剩餘時間降到你的提醒線（10% 水量和 24 小時發電機時間，或你在 **Base plans** 中設定的數值），Discord 機器人會發一條私信，說明哪個基地需要水或燃料以及發電機預計何時耗盡，變得危急時再發一條。在基地補充之前不會重複。在照料收件箱中取消勾選 **Send me a Discord DM when water or generator runtime gets low** 即可關閉這些私信。
- **透過 Discord 私信接收市場價格提醒**：**Market planner** 關注列表上的價格提醒不再等你檢視掛單。儀表板每隔約 10 分鐘檢查每個關注物品的最低掛單價，當價格跌到你的低價提醒或漲到你的高價提醒時，Discord 機器人會發一條私信，包含物品、價格和你的提醒。每次越過傳送一條私信（下次之前價格必須先回到你的區間內），關注的冷卻時間依然適用。在關注列表中取消勾選 **Send me a Discord DM when a watched price crosses my alert** 即可關閉。
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **用 `/base` 在 Discord 檢視你的基地**：機器人新的 `/base` 命令根據與 **Base upkeep** 相同的讀數，顯示你每個基地的水量、預計何時用完以及發電機燃料何時耗盡。
- **更整潔的頂欄**：在桌面端，每個頁面上方的欄現在是一個獨立的 Console 面板，與下方頁面面板有相同的邊框、圓角和填充，頂邊還有一小段琥珀色點綴。它在圖塊中顯示頁面的側邊欄圖示，標明側邊欄分割槽和當前頁面（例如 **World / Base Marketplace**）以及該頁面自己的一行說明，而不是每頁都一樣的那行字，下方的頁面面板也不再重複分割槽名稱。節日彩燈掛在欄的下邊緣。聲音、顏色、⌘K、通知和賬號按鈕現在是一排風格統一的按鈕，帶有側邊欄的邊框和紫色懸停光暈。在門戶頁面，Quick actions 連結變成了簡潔的 Console 按鈕而不是帶下劃線的連結，小標籤使用與頁面其他部分相同的標題樣式，**Save current settings as activity** 在佈局欄上方也有了更多空間。在長頁面上，側邊欄的背景和邊框現在也會一直延伸到頁面底部。
- **新年裝飾**：聖誕彩燈撤下後，儀表板會在 12 月 31 日至 1 月 2 日（美國東部時間）自動換上新年裝飾：沿頂欄的金色花環配金色和香檳色彩球、其下的銀色、金色和紫色閃光彩屑、欄內溫暖的金色光暈，以及側邊欄中的金色版本標籤。與彩燈一樣，它是純 CSS，只有在你的裝置允許動畫時才會閃爍。
- **為 Discord 機器人提供伺服器設定**：Discord 機器人的伺服器資訊面板現在可以跟隨伺服器的真實設定。新的機器人資料來源 `GET /api/v1/bot/server-config`（機器人令牌，每分鐘 30 次）向機器人提供與 **Server config** 頁面相同的讀數：伺服器的設定以及玩家需要的 `Game.ini` / `Engine.ini` 行，並去除了密碼、令牌、地址和埠。儀表板本身沒有任何變化。
- **Discord 和你的日曆中的社群活動**：已釋出活動的 Discord 帖子現在有 **Join**、**Leave** 和 **My status** 按鈕，成員可以直接在 Discord 報名。點選 Join 佔用的名額與儀表板上的 **Register for event** 相同（同樣的 100 個名額和候補名單），帖子會顯示參加和候補人數，並在一分鐘內更新。活動開始後按鈕會消失。帖子和 **Community events** 中的每個活動還有 **Google Calendar** 和 **Apple / Outlook (.ics)** 連結，**Community events** 和 **Community calendar** 有一行 **Subscribe**：在 Google 日曆、Apple 日曆或 Outlook 中新增一次日曆訂閱，所有已釋出的活動都會出現在那裡並保持最新。訂閱只列出有日期的已釋出活動，絕不包含報名者。已報名的成員在開始前仍會收到機器人的提醒私信（`EVENT_REMINDER_MINUTES`），機器人現在還可以在頻道中提及他們。
- **按名稱或角色查詢成員，只看一份歷史**：Moderation 下的 **Members** 頁面現在可按 Discord 名稱、遊戲內角色名或 Discord 使用者 ID 搜尋，並列出每個匹配項及其角色和儀表板最後一次看到他們的時間。開啟成員後會顯示一份按時間倒序的歷史，彙總 Discord 管理記錄（封禁、解封、踢出、禁言和 AutoMod 攔截，由機器人 2.0.24 傳送，無論是誰執行的）、儀表板員工對其的操作、員工備註以及賬號建立時間，並可按來源篩選。版主看到的條目與他們在審計日誌中已能看到的相同。Discord 管理記錄透過新的機器人 API 路由 `POST /api/v1/bot/moderation-events`（與其他機器人路由相同的 `BOT_API_TOKEN`）送達儀表板，保留一年，每位成員最多 100 條。
- **公開玩家卡片**：在 **Privacy** 中，你現在可以為繫結的角色開啟一張公開卡片，展示你在 Solaris、PvP、遊戲時長、Processed Ice 和基地建造上的排名，以及你在 Hall of fame 的冠軍和領獎臺次數。你可以選擇顯示哪些部分（Processed Ice 和基地建造預設隱藏），並獲得一個難以猜到的連結，可隨時複製、換成新連結（舊連結隨即失效）或關閉。貼上到 Discord 或其他地方時，連結會顯示卡片的預覽圖。卡片絕不顯示你的 Discord 名稱、你的基地或你的位置，對搜尋引擎隱藏，並且只顯示排行榜已讀取過的資料，因此開啟它絕不會拖慢遊戲伺服器。
- **用你的語言傳送機器人私信**：機器人的提醒、維護和市場提醒私信現在使用你在儀表板上選擇的語言，因此即使 Discord 在私信中不告訴機器人你的語言，它們也會以你的語言送達。
- **顯示最後的資料而不是空框**：當遊戲伺服器緩慢或無響應時，門戶、角色、倉庫、Base Info、進度、公會、市場和艦隊頁面現在會繼續顯示儀表板最後看到的資料，並帶有 **Showing the last data we saw · as of** 和時間，而不是一個空的"不可用"框。仍無法載入的頁面會顯示出了什麼問題，並提供一個只重新載入該頁面的 **Retry** 按鈕。
- **手機上更好用**：標籤行（Base Info、排行榜、Map view 等）現在排成一行，可左右滑動，當前標籤會滾動到可見位置，還有更多隱藏標籤的一側會柔和淡出。手機選單現在先列出頁面，**Search** 和 **Themes** 在其下方。
- **帶價格趨勢的市場表格**：市場現在是一個真正的表格，包含每個物品的圖片、名稱和品級、最低掛單價、帶百分比變化的 7 天價格趨勢線、數量和訂單數，以及 **Plan** 按鈕。儀表板每 10 分鐘記錄一次價格，因此趨勢會在最初幾天逐漸填滿；在此之前該行顯示 **Not enough readings yet**。
- **門戶先顯示重要內容**：門戶現在以 **At a glance** 行開頭：你的角色和等級、你的 Solari、水或發電機最先耗盡的基地、距離下一次科里奧利風暴的倒計時以及當前線上玩家數。置頂目標、你的小元件和 Quick actions 在下方。
- **處處都有頂欄標題**：**Actionable inbox**、**Landsraad history**、賭場遊戲以及每個 Moderation、Administration 和 Owner 頁面現在都像儀表板其他部分一樣，在頂欄顯示所屬分割槽、頁面名稱和一行說明（例如 **Moderation / Cases**）。
- **更短的工具頁面和彈窗表單**：在 **Expeditions**（書籤、路線、日誌和救援卡片）和 **Market planner**（關注物品、購物籃、專案和已儲存的篩選器）中，新增表單現在透過一個按鈕在彈窗中開啟，儲存後關閉，讓列表排在前面。**Storage**、**Privacy** 和 **Personal data** 的簡介更短，Personal data 的說明可以摺疊。從市場點選 **Plan** 連結仍會直接開啟關注表單。
- **清晰的深漠地形提示**：深漠的陰影地形載入時，地圖現在顯示 **Loading Deep Desert terrain…**，如果瀏覽器無法繪製（沒有 WebGL2），則顯示 **Showing the flat map: terrain unavailable**，而不是默默顯示平面的沙地圖片。

### 升級說明

- 要使用所有者後臺，請將 `OWNER_DISCORD_USER_IDS` 設為你的 Discord 使用者 ID（多個所有者用逗號分隔）和/或將 `OWNER_DISCORD_ROLE_IDS` 設為一個所有者角色。`MODERATOR_DISCORD_ROLE_IDS` 和 `ADMINISTRATOR_DISCORD_ROLE_IDS` 照常有效；管理員現在也擁有版主工具。在 Pterodactyl 上重新匯入 2.0.24 egg 即可看到兩個新的所有者變數。在至少設定其中一個之前，一切保持關閉。
- `HOLIDAY_THEME` 現在可在兩種裝飾間選擇：`auto`（預設）在 12 月 1 日至 30 日顯示聖誕彩燈，在 12 月 31 日至 1 月 2 日顯示新年裝飾，以美國東部時間為準。`christmas` 或 `new-year` 全年固定一種裝飾，`on` 顯示當季的裝飾（非節日季為聖誕），`off` 關閉兩者。在 Pterodactyl 上重新匯入 2.0.24 egg 即可從列表中選擇新值。
- 在 Discord 報名活動需要機器人 2.0.24、儀表板上的 `DISCORD_BOT_TOKEN` 和 `COMMUNITY_EVENTS_CHANNEL_ID`（帖子使用機器人的令牌傳送，以便由機器人響應按鈕），以及儀表板上的 `BOT_API_TOKEN` 和機器人上對應的 `DASHBOARD_API_TOKEN`。若還要在活動前於頻道中提及已報名的成員，請將 `EVENT_REMINDER_CHANNEL_ID` 設為該頻道（在 Pterodactyl 上重新匯入 2.0.24 egg 即可看到）。日曆訂閱地址為 `https://<your dashboard>/api/v2/events/calendar.ics`，無需登入。
- 要在成員歷史中顯示 Discord 管理記錄，請執行機器人 2.0.24 並給機器人 **View Audit Log** 許可權。沒有該許可權時，成員歷史只顯示儀表板操作和備註。

## [2.0.23] - 2026-12-08

### 新功能

- **與 RedBlink 控制台一致的新外觀**:每個頁面現在都採用與 RedBlink 伺服器控制台相同的沉穩扁平風格。卡片和面板是帶細邊框和小圓角的扁平樣式,頁面標題和章節標題更清爽,按鈕是純色香料橙配淺色文字,背景頂部角落有一抹柔和的暖光。你選擇的顏色、自定義配色主題和節日燈飾依然有效。
- **側邊欄導覽**:在桌面螢幕上(寬度 1280 像素及以上),儀表板的佈局與控制台相同。左側全高的側邊欄頂部是 Arrakis Control 名稱和版本,下面按類別的大寫標題(Assets、World、Community、Leaderboards、Casino 和 Personal)列出每個頁面的帶邊框按鈕,並高亮當前頁面。頁面上方的欄顯示當前頁面名稱,並保留通知和賬戶選單,每個頁面都放在一個大面板中。手機和較小螢幕仍使用選單抽屜。
- **與控制台一致的即時地圖佈局**:哈加盆地、深漠和 Polar Sink 地圖現在以控制台的 **Live map** 標題行和 **Auto-refresh** 開關開啟(預設開啟;關閉後地圖保持不動,直到你按下 **Refresh**)。**Map view** 框中有在三張地圖間切換的按鈕、即時資料有多個例項時的 **Partition** 選擇器,以及一行 **Overview**,顯示可見標記數、地圖內標記數、縮放級別、即時是否開啟、深漠佈局和科里奧利倒計時。地圖旁的 **Search map** 框可按名稱或所有者查詢玩家、基地和載具,**Layers** 列表把圖層分為 **Spice & Resources** 和 **World** 兩組,每項都有數量、地圖圖示、核取方塊和用於顯示子型別的 **+**。勾選組的核取方塊可一次顯示或隱藏整組。地圖上方有 **Zoom in**、**Zoom out** 和 **Fit map** 按鈕、縮放滑塊,以及「拖動平移、用滑鼠滾輪縮放」的提示。你的圖層選擇按地圖分別儲存。
- **與控制台一致的地圖標記和彈窗**:即時地圖上的每個標記現在都使用控制台自己的圖示和標識:相同的香料田徽章、資源和興趣點圖示、商人和家族代表圖示、玩家圓點,以及即時標記的 LIVE 標籤。將滑鼠懸停在標記上可預覽彈窗,點擊可讓彈窗保持開啟。彈窗顯示名稱和型別、**Found here** 列表(為洞穴、沉船和貿易站等地點附上每件物品的圖片)、基地和載具的所有者、地圖和例項、區塊和位置;對於你自己的基地和載具,還有指向 Holdings 或 Vehicles 的連結。點擊地圖或 **×** 即可關閉。
- **哈加盆地的區域和危險地帶**:**Regions** 圖層現在會用控制台的虛線邊界和標籤繪製哈加盆地的命名區域(與 Polar Sink 上一樣),遊戲中的危險地帶(低輻射和高輻射、鼓沙和流沙)會繪製成可在 **Layers** 中開關的陰影區域,取代單個危險圖釘。
- **新的哈加盆地地圖圖片**:哈加盆地使用 RedBlink 控制台所用的更新、更清晰的地圖圖片,放大後細節完整。
- **只有一個 Live map 入口,不再有主頁**:側邊欄只有一個 **Live map** 入口,取代原來的五個地圖連結;在地圖上用 **Map view** 按鈕在哈加盆地、深漠、Polar Sink、厄拉奇恩和 Harko Village 之間切換。**Base Marketplace** 和 **Share a base** 現在也合併為一個入口,頁面頂部有 **Browse bases** 和 **Share a base** 兩個標籤。主頁已移除:開啟儀表板時,如果尚未登入會先要求登入,然後直接進入入口網站。側邊欄和頂部欄中的 Arrakis Control 名稱也會跳轉到入口網站。
- **我們自己的服務狀態頁面**:HetrixTools 代管報告已移除。**Service status** 現在顯示一個由儀表板每分鐘自行檢查的即時面板:遊戲伺服器、每個地圖伺服器、遊戲資料庫、RabbitMQ、遊戲聊天路由器、Director、伺服器閘道器、Funcom 伺服器列表、控制台 API 和即時地圖資料來源,以及儀表板、Redis、Discord 機器人、機器人的資料庫、Discord 聊天橋和音樂播放器。每一行都會說明其狀態是正常、降級、故障還是未設定,並附簡短原因,還有最近 90 天(手機上為 30 天)每天一格的狀態條和可用率。頂部橫幅彙總整體情況,**Recent status changes** 列表顯示什麼時候出了故障或恢復。頁面開啟期間每分鐘自動重新整理。
- **Dune Docker 更新自動安裝**:將 RedBlink 控制台的 **Generic JSON** webhook(Updates:Game update available 和 Console update available)指向儀表板,當控制台發現新的遊戲版本或新的 Dune Docker 版本時,儀表板會立即讓控制台安裝,而不必等人按下 Update。每條訊息都必須帶有控制台的簽名,過期或重複的訊息會被忽略,每個版本只安裝一次。遊戲更新遵循控制台的重啟佇列,因此佇列開啟時,線上玩家會收到它的倒計時。
- **Server config 頁面**:側邊欄新增的 **Server** 部分有一個 **Server config** 頁面,每隔幾分鐘從伺服器即時讀取並顯示伺服器的配置:沙蟲、風暴、每名玩家的載具數和採集倍率等伺服器設定,以及耐久、建造和儲存等玩法設定,每項都顯示預設值,伺服器不同時標有 **Changed**。你可以搜尋設定,或只顯示已更改的項。下方的 **Your game files** 會顯示你自己的 Game.ini 和 Engine.ini 需要的確切行,並附 **Copy** 按鈕。密碼、埠和其他私密值絕不會顯示。Changelog、Roadmap 和 Service status 也移到了這個部分。
- **更短的帶標籤側邊欄**:相關頁面現在合併為側邊欄中的一個入口,頁面以標籤形式顯示在頂部:**Base Info**(Holdings、Base upkeep、Base Storage)、**Fleet**(Vehicles、Expeditions)、**Rankings**(所有排行榜)、**Guilds**、**Chat & help**、**Events & seasons**、**News & status**、**Profile** 和 **Privacy**。
- **深漠 PvP 區域**:深漠新增的 **PvP zones** 圖層將 PvP 行(C 到 I)標為淺紅色,PvE 行(A 和 B)標為淺綠色,每行都有標籤,可在 **Layers** 中關閉。
- **新外觀的登入頁面**:登入頁面現在與儀表板的其他部分一致,在變暗的哈加盆地背景上有一個居中的面板、Sign in 和 Sign up 標籤,以及與其他頁面相同的輸入框和按鈕。
- **從基地下載生成基地備份**:**Base Info** 下新增的 **Base backups** 標籤可以把基地下載(控制台 Download base 得到的 `…_base_<number>.json` 檔案)轉換成真正的基地備份。上傳檔案,檢視其中有多少建築部件和可放置物,然後按 **Send to my base backups** 把它新增到你繫結的角色,或下載備份檔案。在遊戲中,開啟基地備份工具,像放置你收起的基地一樣放置它,而不是使用 Solido 工具。基地下載不包含儲物內容、容器名稱、損壞、水和燃料,因此基地恢復時是空的。每天最多匯入 3 次。管理員可以在 **Administration → Base backup converter** 中用任意即時基地教轉換器認識新的部件型別,每次遊戲更新後應執行一次。
- **科里奧利風暴階段**:入口網站的 Field conditions 面板現在會倒計時到深漠清除,並顯示風暴的各個階段(6 小時的 Communinet 預警、約 9 小時的形成期、約 1 小時的高峰,然後是清除與重置),每個時間都按你自己的時區顯示並標出當前階段,同時說明風暴會清除什麼、什麼是安全的。即時地圖的科里奧利卡片會顯示當前階段,遠征出發檢查現在會把風暴形成期計算在內,並要求你在清除前至少 1–2 小時出發。時間來自伺服器的控制台;當它沒有報告週期時,改用每週重置時間(週二 10:00 UTC,官方北美),面板會註明這一點。

### 修正

- **入口網站頁面重新快速開啟**:點擊入口網站頁面(Holdings、Upkeep、Storage、Character、Progression 等)時,儀表板會從控制台重新讀取你的整個角色,可能需要 30 秒到 1 分鐘。現在點擊後頁面會立即顯示載入輪廓,你的角色會被保留並在背景重新整理(只有第一次訪問需要等待),你的公會從一份共享的公會列表中查詢,而不是為每個成員檢查每個公會,並且控制台的單個慢回應再也無法讓頁面卡住超過約 10 秒。
- **3D 地圖檢視已移除**:3D 地形檢視看起來很彆扭,而且 RedBlink 控制台也沒有,因此現在每張地圖都以更清晰、載入更快的 2D 檢視開啟。
- **基地 3D 預覽已移除**:你的基地的 3D 預覽已移除,連同其頁面、Bases 頁面上的按鈕以及它使用的所有 3D 模型檔案,舊的哈加盆地 3D 地形檔案也一併移除。儀表板的下載體積減少了約 200 MB。Bases 頁面的藍圖下載仍然可用。

### 升級說明

- 伺服器上無需任何更改。你在地圖上儲存的圖層選擇會保留。
- 要在 Service status 中看到機器人,機器人需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`(即儀表板的 `BOT_API_TOKEN`),它已經在提醒和排行榜中使用這兩項。歷史記錄從更新後的第一分鐘開始積累。
- 讓 Dune Docker 自動更新:在儀表板上設定 `DUNE_WEBHOOK_SECRET`(16 個字元以上)和 `DUNE_ADMIN_PASSWORD`(控制台的管理員密碼;控制台 API 金鑰無法啟動更新),然後在控制台中新增一個 **Generic JSON** webhook,URL 為 `https://<your dashboard>/api/v2/updates/dune-docker`,使用相同的簽名金鑰,並勾選兩個 **Updates** 事件。`DUNE_AUTO_UPDATE` 決定安裝哪些內容:`game,console`(預設)、`game`、`console` 或 `off`。`DUNE_API_URL` 必須是 HTTPS(或私有地址)才會傳送密碼。
- 基地備份:儀表板使用的控制台 API 金鑰需要 **bases: import-backup** 許可權才能把轉換後的基地傳送給玩家,需要 **bases: export-backup** 許可權才能使用管理頁面上的 **Learn from live base**。
- 如果頁面仍然很慢,請檢查儀表板使用的控制台 API 金鑰(`DUNE_API_KEY`):除非建立時選擇了更高的值,控制台只允許每個金鑰每分鐘 60 次請求,而儀表板需要的遠不止這些。在控制台的 **Settings → API keys** 中建立一個 **Requests per Minute** 至少為 3000 的新金鑰,然後填入 `DUNE_API_KEY`。

## [2.0.22] - 2026-12-07

### 新功能

- **更多遊戲美術**：來自最新遊戲更新的 19 張新物品圖片與 457 張更新圖片；遊戲以共用圖示繪製的物品（套裝變體、色票、合約）現在會顯示該圖示，而不是空白框。圖片來自 RedBlink 的控制台。
- **專精基石**：角色頁面顯示每條專精路線的遊戲圖示與等級，並提供可展開的基石清單，你擁有的基石會打勾。
- **角色頁面的外觀、研究與凍傷**：新面板列出你的角色已解鎖的外觀（附圖片）以及研究進度，其中水之戒律分頁以遊戲本身的卡片樣式繪製。生存區段現在也會顯示凍傷層數。
- **存放的載具**：由於遊戲會清空其名單，處於載具備份或已存放待取回的自有載具以前不會顯示。現在它們會出現在艦隊頁面，並附有說明屬於哪種狀態的徽章；角色頁面上也會顯示存放時間。我們沒有圖片的載具（例如 Battle Tank）會使用遊戲本身的圖示。
- **發電機燃料容量**：資產卡片顯示基地發電機燃料與發電機可容納量的對比，例如「250 / 998 cells」。「+」表示存在容量未知的發電機類型（例如同位素發電機），因此實際容量更高。
- **蘭茲拉德歷史**：新的 **Landsraad history** 頁面（連結位於入口網站的蘭茲拉德面板下方）列出最近 12 個任期的獲勝方、席位持有者、生效中與當選的法令，以及每個家族的結果與家徽；法令池會顯示哪項法令生效中、已當選、輪換中或已停用。入口網站的蘭茲拉德面板也會顯示家徽與法令圖片。
- **真正能打開的降臨節日曆門**：每扇門現在都像一扇小木門，數字周圍有花圈，還有一個黃銅門把；今天的門會一直發光，直到你打開它。點擊一扇門，它會繞著門鉸鏈打開，並伴隨一陣金色光點露出禮物，所以門後是什麼在打開之前都是驚喜。還沒開放的門覆蓋著霜，並顯示開放日期；倒數顯示在翻頁鐘式的卡片上；拐杖糖進度條顯示你已領取多少禮物。偏好減少動態效果的使用者會看到柔和的淡出，而不是開門動畫。

### 修正

- **已送達的降臨節禮物不再顯示「確認中」**：已經進入背包的禮物仍可能顯示「確認中」，因為遊戲伺服器的回覆沒有完全依照面板預期的格式證明發放。現在，當你在遊戲中時遊戲伺服器交付物品，面板也會接受遊戲伺服器自己的核驗；如果回覆仍無法證明，面板會重新清點你背包裡的該物品，若禮物已在其中就標記為已送達。仍無法確認的禮物會顯示 **尚未確認** 和 **我已收到** 按鈕，你可以自己標記已送達的禮物（任何情況下都不會重複發送）。此外，禮物會等到遊戲顯示你已完全離線才發送，而不只是在登出或切換地圖時從線上列表中消失。

### 升級說明

- 新資料需要 2026 年 12 月以後的 RedBlink 控制台（v1.4.75 或更新）。使用舊版控制台時，這些面板會顯示資料無法使用，其餘功能照常運作。蘭茲拉德歷史使用控制台 API 金鑰已有的 `landsraad:read` 權限範圍。

## [2.0.21] - 2026-12-07

### 新功能

- **每個頁面都更清新、更現代**：整個儀表板經過了一輪設計打磨，讓每個頁面都像同一個應用程式。卡片和面板的圓角更柔和、邊框更輕、層次感更強，頁面標題更大，下方有一條漸隱的琥珀色線條，按鈕、文字方塊、下拉選單和分頁使用統一的圓角形狀，點擊時會有柔和的光暈。排行榜和其他表格的欄位標題更低調，數字欄整齊對齊，滑鼠指標所在的列會醒目提示；進度條變為圓角，狀態徽章帶有色調，提示框用細長的彩色條取代厚重的邊框。頂部列的選單按鈕和下拉選單也相應改為圓角。在手機上，頁面會多利用一些螢幕寬度，卡片保持同樣的圓角風格。Arrakis 溫暖的沙色與深色調以及節日燈飾保持不變。

### 修正

- **入口網站顯示今天的世界，而不是上次造訪時的**：在一段安靜期之後，入口網站首次載入會顯示上次有人開啟它時的資料，有時已經過了好幾個小時，因此活動熱度圖顯示「（過時）」，倒數計時不準，**玩家陣營**條在切換地圖前一直顯示無法使用。現在超過兩分鐘的資料絕不會顯示：頁面會等待幾秒取得新資料。陣營統計在提供頁面時讀取，因此第一次統計一到，條就會出現，Coriolis 和 Landsraad 倒數計時在頁面開啟期間會持續走動。如果第一次陣營統計失敗，會在五分鐘後重試，而不是每次造訪都重試，儀表板日誌會說明原因。
- **更整潔的 Landsraad 面板**：入口網站中的 Landsraad 面板已重新設計，與入口網站其他部分保持一致，在手機上也更容易閱讀。它在標題旁顯示任期倒數，每方贏得的家族以及表示已贏得和未定家族的細條，哪個家族佔有席位，現行法令和下一項法令，任期在你當地時間何時結束，以及一個可展開的清單，列出棋盤上每個家族的勝者或勝負差距。Atreides、中立和 Harkonnen 的顏色已調柔和，與入口網站的沙色和香料色相配，每方的人數、名稱和佔比各佔一行，不會出現難看的換行，條上也會說明統計了多少角色以及統計時間。入口網站其他地方的小修正：顯示「1 個基地」和「1 輛載具」而不是「1 bases」，Exchange 卡片在未回報物品數量時不再顯示短橫線。
- **每週獎勵不再卡在「等待管理員」**：當遊戲伺服器沒有確認每週 Solaris 或地城通關獎勵的支付時，獎勵會顯示為等待管理員，但沒有任何畫面能讓管理員處理，因此一直卡住。管理員現在可以在「管理」下使用**每週獎勵支付**（`/admin/prizes`），其中列出每個未確認的獎勵，包括得獎者、所在週、支付前的 Solaris 餘額和目前餘額，並說明餘額是否增加了獎勵金額。在 Console 中核實後，將獎勵標記為**已支付**（不會再次發送，獎勵仍不計入得獎者的每週 Solaris 增長）或**未支付**（得獎者下次離線時會自動重新支付）。每個決定都需要一般的管理員確認和理由，並會記錄在稽核日誌中。從本版本起的支付會記住發送前的餘額；更早的支付顯示「未記錄」。
- **已支付的獎勵會被識別為已支付**：當遊戲伺服器對 Solaris 支付的回覆無法讀取或不包含新餘額（或根本沒有回覆）時，儀表板現在會在放棄前重新讀取得獎者的餘額。如果正好等於支付後預期的餘額，則視為支付完成，因此真正到帳的獎勵會自動標記為已支付，而不必等待管理員。這同樣適用於賭場存款和提款。任何東西都不會發送兩次，遊戲回報為線上的玩家仍交由管理員處理，主控台日誌現在會說明哪裡不相符。
- **獎勵會等到得獎者真正離線**：遊戲伺服器有三種狀態：Offline、Logging out 和 Online，而線上玩家清單只顯示 Online。正在登出或在地圖之間移動的得獎者不在清單中，會在那一刻被支付，隨後遊戲伺服器的回覆說其不是離線狀態，因此即使獎勵已到帳，也會被交給管理員。現在儀表板在支付前會直接向遊戲伺服器查詢得獎者狀態，只有在 Offline 時才支付。

## [2.0.20] - 2026-12-06

### 新功能

- **Pterodactyl egg 自動更新**：設定 `PTERODACTYL_URL` 和應用程式 API 金鑰（`PTERODACTYL_APPLICATION_KEY`）後，每個新版本不只會更新伺服器的啟動指令和 Docker 映像，也會更新面板的 egg。新設定會帶著預設值出現在 Startup 分頁，改過的說明、預設值和規則會重新整理，已不存在的設定會被移除，安裝腳本和映像也會跟著版本更新；egg 的說明會顯示對應的版本，已設定的值絕不會被改動。在 Pelican 面板上由 API 直接完成（給金鑰 Eggs 讀寫權限）。Pterodactyl 的 API 無法編輯 egg，所以在那裡更新會以 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD` 登入管理後台（啟用雙重驗證時還需 `PTERODACTYL_ADMIN_TOTP_SECRET`），匯入新 egg、檢查後登出；面板的 reCAPTCHA 必須關閉。沒有管理員登入時，新 egg 會儲存為 `.arrakis/pterodactyl-egg.json`，主控台每個版本提示一次有哪些不同。只會改動面板自己的 egg，登入失敗最早 6 小時後才會重試，`PTERODACTYL_EGG_SYNC=false` 則完全不動 egg。
- **所有設定都在面板裡**：egg 的每個變數現在都可以在伺服器的 Startup 分頁中檢視和編輯，包括以前只有面板管理員看得到的密鑰，egg 也新增了 `PTERODACTYL_SYNC`、`AUTO_UPDATE_SIGNAL_URL`、`AUTO_UPDATE_WEBHOOK_PORT`、`OWNER_KEY_PREVIOUS_SECRET` 和 `ARRAKIS_ENV_MIGRATE`。任何有該伺服器 Startup 權限的人都能讀取這些密鑰，所以只把這個權限給值得信任的人。
- **加工冰排行榜**：排行榜下新增 **加工冰** 頁面，依加工冰（隨身攜帶加上所擁有基地中儲存的）為角色排名，每列顯示明細並附搜尋框。共同擁有的基地只計入其擁有者，遊戲主控台最多每十分鐘為所有人讀取一次。
- **頂級基地建造者**：排行榜下新增 **基地建造者** 頁面，依所擁有基地中的建築構件數、其次依已放置物件為角色排名，顯示每人擁有的基地數量並附搜尋框。它與加工冰頁面共用同一次遊戲主控台讀取。
- **Atreides 對 Harkonnen 橫條**：入口網站的 Landsraad 面板現在用一條橫條顯示伺服器玩家在各家族之間的分布，左邊綠色是 Atreides，中間白色是中立，右邊紅色是 Harkonnen，並顯示各自的人數與比例。Console 的玩家清單不會說明玩家加入了哪個家族，所以每個角色依陣營聲望較高的家族計算；沒有聲望或兩邊相同則為中立。所有人共用一次統計，最多每 15 分鐘更新一次。機器人新的 `/factions` 從 `GET /api/v1/bot/factions` 讀取相同的數字。

### 升級說明

- 在 Pterodactyl 上，請手動匯入一次 2.0.20 的 egg（Admin → Nests → egg → Update Egg），讓新的管理員登入設定出現，然後填寫它們。之後從更新後的下次伺服器重新啟動開始，egg 會自動跟隨每個版本。

## [2.0.19] - 2026-12-06

### 新功能

- **更簡潔的導覽列**：頂部列從 11 個項目減少為 8 個：**首頁**、**入口**、**資產**、**世界**、**社群**、**排行榜**、**賭場**和**個人**。**資產**包含你的基地（領地、維護、倉儲、3D 預覽）與車隊；**世界**包含所有即時地圖（包括 Polar Sink），以及市場和基地市場；**社群**分為公會、聊天與協助、活動與賽季、最新消息與狀態；Solaris、地城、PvP 與遊戲時數排行榜以及名人堂有了自己的**排行榜**選單；**個人**現在以你的角色和進度開頭。每個頁面仍然只要從導覽列點一下就能開啟，每個選單的寬度只取決於它的分組，頁面也有各自的圖示，更容易分辨。在手機上，選單會把每個區塊收合成一列，點一下即可展開，你目前所在頁面的區塊會預設展開。已翻譯成儀表板支援的所有語言。

## [2.0.18] - 2026-12-05

### 新功能

- **PvP 排行榜**：社群下新增 **PvP** 頁面，依據遊戲主控台記錄的戰鬥歷史（與角色頁面數字相同），先按 PvP 擊殺數、再按死亡數最少為玩家排名，並顯示每位玩家的死亡數和 K/D 比。只計算玩家之間的戰鬥，因此死於風暴、沙蟲或墜落從不計入，從未參加過 PvP 戰鬥的玩家不會列出。頁面也會顯示最近的玩家擊殺，以及主控台從何時開始記錄。每分鐘一次的共用讀取服務所有訪客。機器人新的 `/leaderboard pvp` 和即時 PvP 貼文使用同一排名。已翻譯為儀表板的所有語言。
- **名人堂**：社群下新增 **名人堂** 頁面，顯示最近八週每週 Solaris 競賽和地城競賽的頒獎台，以及每週奪冠次數最多的角色。它讀取已儲存的每週結果，不會增加遊戲伺服器的負擔。機器人新的 `/leaderboard halloffame` 使用相同的結果。
- **在排行榜中尋找玩家**：**PvP** 和 **遊戲時間** 頁面新增了搜尋框。輸入角色名稱的一部分即可只顯示相符的列，並保留真實排名；不分大小寫和重音，結果是可以分享的連結。
- **透過 RSS 取得發佈說明**：更新日誌現在有 **RSS 訂閱** 連結，儀表板和機器人各有一個訂閱（`/changelog/feed.xml` 和 `/changelog/feed.xml?project=bot`），方便訂閱閱讀器和 Discord 訂閱機器人追蹤新版本。
- **為賭場存入 Solaris 更簡單**：錢包的 **存入與提領** 區塊現在會在開始前檢查一切。它顯示你的遊戲角色是否已連結、你是否已登出遊戲（附 **再次檢查** 按鈕），以及你的角色和賭場錢包各有多少 Solaris。存入和提領變成了兩個大按鈕，快速金額（1,000、10,000、100,000 和 **全部**）一按即填，超過你所擁有的金額會在確認前提示。賭場大廳有一個 **存入 Solaris** 按鈕，可直接前往。

## [2.0.17] - 2026-12-04

### 新功能

- **遊戲時數排行榜**：社群下新增**遊戲時數**頁面，依總遊戲時數（與角色頁面顯示的數值相同）為所有角色排名，每頁五十個，與 Solaris 和地城排行榜並列。它每五分鐘從 Console 重新整理一次，所有訪客共用同一份資料，因此開啟它不會為遊戲伺服器帶來額外負擔。機器人新的 `/leaderboard playtime` 和即時遊戲時數貼文使用同一排名。已翻譯為儀表板的所有語言。

## [2.0.16] - 2026-12-04

### 新功能

- **每週 Solaris 競賽每 30 秒檢查一次玩家**：所有在遊戲中的人，其 Solaris 會在每 10 分鐘一次的完整更新之間每 30 秒重新讀取一次，因此**本週**排名和 Solaris 排行榜能跟上線上玩家賺到的錢。銀行中的 Solaris 與隨身攜帶或存放在基地的硬幣完全一樣計入，每週表格現在也會在增加額旁邊顯示每個角色在銀行、身上和基地倉庫中各有多少。一時讀取不到的角色現在會保留名次，而不是從本週中消失。`SOLARIS_LIVE_SECONDS` 用來調整頻率（至少 30），設為 `0` 則關閉；只讀取線上角色，因此負擔取決於有多少人在玩。
- **更多角色數據**：角色頁面新增**生存**面板，顯示生命值、水分、香料成癮、熱衰竭（帶有**中暑**標記），以及在遊戲開始儲存後顯示的遊戲更新 1.6.0 寒冷條及其凍傷階段。新的**戰鬥與活動**面板會依據 Console 記錄的戰鬥歷史顯示你的 PvP 擊殺數、PvP 死亡數和 K/D 比、地城通關次數、總遊戲時數以及你攜帶的加工冰。
- **深漠以 2D 開啟並記住地形**：深漠地圖現在預設開啟平面地圖，它比 3D 場景出現得快得多（**3D 地圖**按鈕仍然一鍵可達）。地形繪製過一次後，瀏覽器會為目前的 Coriolis 配置儲存一張地形圖片，下次造訪時立即顯示，同時在下方載入即時地形。地形檔案本身現在也會保存在瀏覽器中，直到某個版本變更它們為止，而不是每小時重新下載。
- **手機上的深漠地形**：在圖形晶片不支援桌面材質格式的手機和平板上，深漠平面地形現在可以正常繪製，不再因 "EXT_texture_compression_bptc is not available" 而失敗。這些裝置會下載未壓縮的相同材質（僅一次，多約 3 MB）。

### 修正

- **更清楚的公會聊天錯誤**：當訊息代理拒絕一則公會聊天訊息時（通常是因為儀表板的代理使用者還沒有 `chat.guild.*` 的寫入權限），記錄現在會直接說明並指出公會頻道，例如 `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`。以前它會歸咎於毫不相干的 "checking chat.map"。訊息也會立即顯示為**失敗**而不是「未知」，並且不會再連續三次傳送給已經拒絕的代理。
- **公會聊天會說明訊息為何沒有送達任何人**：當公會中沒有任何成員在遊戲中上線時，因為沒有人在監聽該公會的頻道，RabbitMQ 會退回公會聊天訊息。儀表板現在會提示「公會中沒有人在遊戲中上線，無法接收」，而不是單純的「無法傳送」，並寫入記錄；重新啟動後的第一則公會訊息會稍等連線，而不是直接失敗。
- **更安靜的主控台**：更新監督程式不再在每次檢查時記錄 "Up to date"。它只在儀表板啟動時說一次，之後只在版本變更後再說；發現的更新、安裝和失敗的檢查仍會顯示。機器人每分鐘讀取一次的提醒來源也不再每五分鐘印出一行 `GET /api/v1/bot/reminders → 200`；該行在 `LOG_LEVEL=DEBUG` 下顯示，失敗的請求仍會記錄警告。
- **所有頁面都更快**：開啟即時地圖時，儀表板伺服器會把每張地圖圖片和每個地形檔案都轉成文字來計算快取標籤，每個檔案會讓整個伺服器卡住約四分之一秒。一個人開啟深漠，其他所有頁面都要被拖慢好幾秒。現在檔案按原樣傳送，已經有該檔案的瀏覽器會收到快速的「未修改」回應，而不是整個檔案。
- **地圖小了很多**：符合視窗大小的 Hagga Basin 或深漠地圖現在只載入一張 0.5 MB 的圖片，而不是總計 23 MB 的四張地圖圖塊；全解析度圖塊只在放大到需要時才載入，而且絕不會在已繪製的深漠地形後面載入。3D 場景也使用這張小圖片。首次造訪深漠從約 33 MB 降到約 10 MB，之後的造訪直接來自瀏覽器快取。
- **更輕的字型**：網站的兩種字型現在以壓縮格式（WOFF2）傳送，首次造訪時為 260 KB，而不是 830 KB。
- **不再等待 Discord**：每 30 分鐘會向 Discord 重新驗證一次你的登入。只要你的工作階段仍遠在寬限期內，頁面現在最多等待 1.5 秒，然後繼續載入，而不是 Discord 要多久就等多久。入口網站的世界概況也會在載入新資料時先顯示上一次的讀數，而不是每 30 秒讓訪客等待一次。

## [2.0.15] - 2026-12-04

### 新功能

- **即時聊天中的公會聊天**：連結了角色的成員現在可以在即時聊天選擇器中看到自己公會的聊天，名稱為 **公會聊天 · <公會名稱>**。你可以像地圖聊天一樣帶著歷史紀錄、搜尋和靜音查看公會在遊戲中的發言，也可以回覆：你的訊息會傳給遊戲中的全體公會成員。遊戲中公會聊天和隊伍聊天是同一個頻道，所以兩者都涵蓋。只有公會成員才能看到其聊天：控制台會在 Console 的公會名單中核對你的角色，聊天開啟期間每分鐘重新核對，無法核對時不顯示任何內容。預設關閉：設定 `CHAT_GUILD_ENABLED=true`。代理使用者需要 `chat.intercept` 的讀取權限和 `chat.guild.*` 的寫入權限（見即時聊天指南）。至此路線圖第 #27 項完成。
- **頁首的版本號**：Arrakis Control 標誌旁的小徽章現在顯示你正在執行的控制台版本，例如 **v2.0.15**，而不只是「V2」，讓你一眼看出更新是否已到。將游標停在上面可看到「控制台版本」和版本號。
- **給 Discord 的已翻譯版本說明**：更新紀錄 API 接受 `?lang=`（任何控制台語言），並在英文說明旁傳回每個版本的已翻譯說明，讓機器人在更新紀錄貼文上的 **翻譯** 按鈕能以成員自己的語言顯示說明。譯文位於 `docs/changelog/translations/<language>/bot.md` 和 `dashboard.md`，格式與英文說明相同。與英文說明不再逐項對應的譯文會被略過，直到更新為止；不帶 `?lang=` 時，API 的回應與以前完全相同。
- **加入我們的 Discord**：首頁和登入頁現在附有社群 Discord 連結 [discord.gg/crimsonskies](https://discord.gg/crimsonskies)，當你因尚未加入伺服器而被拒絕登入時，提示訊息會直接連到邀請。`DISCORD_INVITE_URL` 可變更連結（`discord.gg` 或 `discord.com/invite` 網址），設為 `off` 則隱藏。

## [2.0.14] - 2026-12-03

### 新功能

- **聖誕降臨曆**：社群下新增 **降臨曆** 頁面，共有 25 扇小門，從 12 月 1 日到聖誕節每天一扇，每扇門後都有一件免費遊戲物品，從一開始的水杯和治療包，到塑鋼錠、平安夜的香料酒，以及聖誕節當天的 **The Emperor's Wings Mk6**。每天美國東部時間午夜 12 點開啟一扇新門，並顯示下一扇門的倒數，錯過的門會一直開放到 12 月底。隨時都能按 **領取禮物**，遊戲中也可以：物品會在你登出遊戲後一兩分鐘內加到你連結的角色上。每位玩家每扇門一份禮物。
- **聖誕裝飾**：從 12 月 1 日到元旦，頂端列會掛上一串閃爍的燈飾，並帶點紅色和綠色。當裝置要求減少動態效果時，燈飾會保持靜止。
- **新增 10 種語言**：除了英文、德文和法文，現在還可以在頁尾的語言選單中選擇中文（簡體或繁體）、義大利文、日文、韓文、波蘭文、葡萄牙文（巴西）、俄文、西班牙文或土耳其文。所有頁面、選單和登入頁都已翻譯，日期和數字也會依你的語言顯示。第一次造訪時，若瀏覽器語言在其中，控制台會自動選用。Discord 的更多語言將在之後的版本加入。
- **Polar Sink 地圖**：遊戲更新 1.6.0 的冰封南方在「地圖」下有了自己的即時地圖，包含該關卡的地圖圖片、**冰棚** 圖層（關閉後可看到冰層下方），以及 **區域** 冰帽、極地凍原和沙卡德的租界。極地洞穴、Facility 地城、熱源，以及新資源冰河冰、回收塑膠和輻射零件都以遊戲圖示顯示。這是平面地圖；3D 檢視仍只用於 Hagga Basin 和深漠。
- **1.6.0 物品圖片**：新增遊戲更新 1.6.0 的 408 張物品圖片，並更新 49 張美術有變動的既有圖片，讓倉庫、載具和市場都能顯示新裝備。
- **更清晰的深漠地形**：深漠平面地圖改用較新的算繪器繪製。岩石使用遊戲本身的材質上色、以遊戲的法線打光，懸崖裂縫已補上，護盾牆和地圖邊緣外的沙地也會繪出，小區塊載入更快。新的 **等高線** 圖層標出高度變化，這些光靠陰影從正上方是看不出來的。
- **更快的自動更新**：更新監督程式現在每 2 分鐘檢查一次 GitHub（`AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`；新設定未設時，舊設定仍然有效）。沒有 `AUTO_UPDATE_GITHUB_TOKEN` 時最多每 5 分鐘檢查一次，因為 GitHub 每台伺服器每小時只允許 60 次匿名請求；有權杖時，沒有變化的回應不計成本。達到 GitHub 速率限制時，它會等到 GitHub 的重設時間，而不是再次詢問。使用 `/api/v2/updates/github` 上的發布 Webhook 時，新版本現在約 10 秒就會安裝，而非 30 秒。
- **更新支援 Pterodactyl 面板**：有了 `PTERODACTYL_URL` 和應用程式 API 金鑰（`PTERODACTYL_APPLICATION_KEY`，Servers 讀寫權限），監督程式會讓伺服器的啟動指令和 Docker 映像檔與所安裝的每個版本的 egg 保持一致，其他設定一律不動。有了用戶端 API 金鑰（`PTERODACTYL_CLIENT_KEY`），它還會重新啟動伺服器一次讓變更生效。由於 Pterodactyl 無法透過 API 編輯 egg，新版 egg 增加的變數會在主控台中列出。控制台本身永遠看不到這些金鑰。

### 修正

- **深漠分區正確了**：分區格線和每個分區標籤現在使用遊戲本身繪製的格子（約 269,650 × 269,217 單位）。舊的 250,000 單位正方形會把離中心稍遠的東西放進錯誤的分區，在地圖、遠征和路徑點連結中都是如此。
- **載具只顯示在自己的地圖上**：每張地圖現在只顯示記錄中註明該地圖的載具，深漠裡的載具不會再出現在 Hagga Basin 上。
- **新的標記類型有自己的圖例列**：地圖圖例會列出目前讀取中的每種標記，包括遊戲日後新增的類型，而不只是已知的類型。

### 升級說明

- 降臨曆與賽季獎勵一樣透過 Console 發放物品，因此需要擁有玩家寫入權限的 `DUNE_API_KEY`。沒有它時，領取紀錄會保留，設定好發放後物品就會送達。`ADVENT_CALENDAR=false` 可關閉降臨曆，`HOLIDAY_THEME`（`auto`、`on` 或 `off`）控制聖誕裝飾。
- Polar Sink 需要支援遊戲更新 1.6.0 的 Console。較舊的 Console 會在該頁面顯示「Polar Sink needs a Console updated for game update 1.6.0」，其他一切不變。位置資料來自 1.6.0 測試用戶端，仍需在真正的 1.6.0 伺服器上確認。
- 新地形與以前一樣需要支援 WebGL2 和 BC7 材質的瀏覽器，否則會顯示平面地圖圖片。它第一次下載約 12 MB 並快取，科里奧利重設時只需重新下載約 0.25 MB。
- 控制台的 egg 現在使用 `ghcr.io/ptero-eggs/yolks:nodejs_22` 映像檔（Node.js 22，來自持續維護的 Pterodactyl eggs 專案），取代 `ghcr.io/pterodactyl/yolks:nodejs_22`。請匯入新的 egg；使用舊映像檔的伺服器仍可運作，設定好面板整合時，監督程式會將其切換並重新啟動一次。否則請在伺服器的 Startup 分頁更改映像檔。
- 若要每 2 分鐘檢查更新，請匯入兩個應用程式的新 egg（它以 `AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`），並設定 `AUTO_UPDATE_GITHUB_TOKEN`（不具任何權限的 fine-grained 權杖即可）。新的監督程式會在本次更新後的下一次重新啟動時開始運作。

## [2.0.13] - 2026-12-02

### 新功能

- **有獎品的每週地城競賽**：地城排行榜新增 **本週** 分頁。本週內（週一到下週一，UTC）你通關的每個地城，不論難度，都會為隊伍中每個角色計一次通關。次數最多者獲勝，次數相同時先達成者排名較高。上週優勝者會連同獎品一起顯示，獎品以 Solaris 發放。用 `DUNGEON_WEEKLY_PRIZES` 設定金額，例如 `500000,250000,100000`。
- **基地裡的硬幣也計入**：Solaris 排行榜現在會把你擁有的基地中存放的 Solaris 硬幣加入總額，顯示在新的 **基地中** 欄位。在口袋和基地之間移動硬幣不再算作每週的收益或損失。共同擁有的基地只計入擁有者，因此不會重複計算。

### 修正

- **每週獎品自動發放**：優勝者不必再找 **領取獎品** 按鈕。每週結束後，每位優勝者的全部獎品會在其下次登出遊戲時存入銀行，通常在一兩分鐘內。上週優勝者現在會顯示每份獎品是 **已發放**、**離線時發放** 還是 **核對中**。優勝者旁的數字（例如 +1,624）是其當週賺取的金額，而不是發放給他們的金額。

### 升級說明

- 以往各週從未領取的獎品（最多追溯八週）會在更新後、每位優勝者離線時自動發放。發放仍需擁有玩家寫入權限的 `DUNE_API_KEY`。
- `DUNGEON_WEEKLY_PRIZES` 是新設定，預設為空（僅排名）。更新後的第一次地城讀取只標記計數的起點，因此更新前的通關不計入。
- Solaris 排行榜現在會讀取每個角色擁有的基地，因此更新後的第一次重新整理會稍慢一些。基地儲存開始計入不會改變任何人的每週收益。
