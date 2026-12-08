# Arrakis Control Bot 更新說明（繁體中文）

<!-- docs/changelog/bot.md 的譯文。必須與原文的章節和項目數量一致，否則不會使用此譯文。 -->

## [2.0.23] - 2026-12-08

### 新增

- 可選的快速建造。伺服器資訊面板新增「Optional • Fast build」區塊,其中的三行設定能讓建造和填充快很多(`m_DefaultBuildAndFillTimeInSeconds`、`m_BuildAndFillStartThresholdTimerInSeconds`、`m_BuildableBuildAndFillHoldTimes`)。一鍵指令碼 `crimson-skies-config.ps1` 現在會詢問「Do you want fast build? (y/n)」,只有你回答「是」時才會新增它們。
- 玩家會收到新設定的通知。每當伺服器資訊面板中的玩家設定發生變化,機器人都會在伺服器資訊頻道發布一條「Player settings updated」通知,準確列出改動內容(新增、修改和刪除的行,例如 `Vehicle.MaxVehiclesPerPlayer`:`50` → `100`)以及更新方法:在面板中編輯 `Game.ini`/`Engine.ini`,或重新執行 `crimson-skies-config.ps1`。只保留最新的一條通知;發布新通知時會刪除舊的。2.0.23 首次啟動時會為本版本的改動發布一條通知。
- 向服務狀態報到。設定了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後,機器人每分鐘向儀表板報到一次,這樣儀表板新的 Service status 頁面就能顯示機器人是否已連線 Discord(及其延遲)、它的資料庫是否有回應、Discord 聊天橋是否已連線遊戲的 RabbitMQ,以及音樂播放器是否有音樂伺服器。只傳送狀態標誌和數字。報到失敗只會記錄一次記錄,直到恢復正常。
- 科里奧利風暴階段。風暴面板和 `/storm` 現在按遊戲的實際流程顯示風暴:6 小時的 Communinet 預警、約 9 小時的形成期、約 1 小時的高峰,然後是深漠的清除與重置,每個階段都有自己的時間,並標出當前階段。面板還會說明風暴會清除什麼(深漠中的建築、載具、容器和戰利品;香料田、資源點和興趣點會移動)以及什麼是安全的(角色、技能、哈加盆地的基地以及存放在深漠以外的一切),並在清除後的幾個小時內顯示「Deep Desert reset: new layout」。
- 沒有控制台時的風暴時間。當控制台沒有報告科里奧利週期或無法連線時,風暴面板、`/storm`、提醒、倒計時頻道和 AI 回答會改用每週重置時間表(新增 `STORM_FALLBACK_SCHEDULE`,預設 `tue 10:00` UTC,適用於官方北美伺服器;歐洲為 `tue 05:00`;`off` 表示關閉)。

### 變更

- 風暴以深漠清除時間為準計算。控制台的科里奧利時間是深漠重置的時間;風暴現在會在此之前約 10 小時開始形成,而不再顯示為一個 24 小時的時間窗。風暴提醒會在形成期之前發出,並說明深漠何時被清除;風暴期間倒計時頻道顯示「Storm now, wipe in 5h」;AI 關於風暴的回答和科里奧利資料(`/dune`)涵蓋各個階段、官方重置時間以及會被清除的內容。
- AI 會自己回答遊戲問題,不再讓玩家去查 wiki。在遊戲聊天中被問到「when was Chapter 2 for Dune: Awakening released?」時,它現在會回答 2025 年 9 月 11 日(隨 1.2 更新一起推出)。以前遊戲 wiki 搜尋會傳送整個問題(「Chapter 2 Dune Awakening released」),wiki 什麼也找不到;現在會去掉遊戲名和「released」並用帶編號的名稱(「Chapter 2」)重試,並且 AI 被告知絕不要讓人去看 wiki 或讓人自己搜尋。
- 可用於回答的內容多得多。機器人現在內建整個 Dune: Awakening wiki 的快照(awakening.wiki 上每篇文章的開頭部分,遠超 1,500 頁:地點、物品、武器、載具、NPC、合約、旅程和更新),即使線上 wiki 很慢或無法使用也能使用;對於修補和更新相關的問題,它會讀取遊戲在 Steam 上的官方新聞(修補說明、緊急修正、更新公告);它內建的遊戲資料現在也知道遊戲和每次更新的發布時間:發售(Head Start 2025 年 6 月 5 日,正式發售 2025 年 6 月 10 日)、第 1 至 3 章、1.4 更新(自建伺服器)、1.5 更新(主機版發售和單人模式)、1.6 更新 Blood and Ice(Polar Sink,2026 年 12 月 1 日)、角色轉移以及每個 DLC 包。快照頁面只在有人詢問機器人時才會用到,絕不會主動回答。
- 伺服器資訊面板中的新客戶端設定。`Game.ini` 現在還包括 Base Backup Tool 的地圖限制(含 Polar Sink,`PolarCap_1`)以及 DuneGameMode 部分(耐久損耗減半、用水減半、風暴中用水加倍),與領地、揹包和 Landsraad 設定並列。
- `Engine.ini` 步驟回來了:`[ConsoleVariables]` 加上 `Vehicle.MaxVehiclesPerPlayer=100`,玩家最多可擁有 100 輛載具。一鍵指令碼會設定它(替換任何舊值)而不是刪除它,「Server settings at a glance」會列出載具上限、生存設定和可選的快速建造。

## [2.0.22] - 2026-12-07

### 新增

- `/profile` 從遊戲伺服器顯示更多角色資訊：每條專精路線的等級與你擁有的基石數量、與其他生命狀態並列的凍傷層數，以及新的 **Collection** 區段，顯示你的研究進度、已解鎖的外觀數量，以及有多少載具處於載具備份或已存放待取回。需要 2026 年 12 月以後的 RedBlink 控制台（v1.4.75 或更新）；舊版控制台未提供的內容不會顯示。

### 修正

- 翻譯後的回覆不再把一行的後半段留成英文：以「 · 」連接多個部分的行（例如 `/profile` 的活動行）現在會逐段翻譯。

## [2.0.21] - 2026-12-07

### 變更

- 指南偵察員發布的每篇指南現在都是完整撰寫的指南，和機器人自己的指南一樣：使用 `##` 小節、編號步驟、清單以及**粗體**的名稱和數字，而不是頁面標題清單加一個「閱讀完整指南」連結。AI 模型（`CHATBOT_AI`）每次寫幾個小節，因此長頁面也能完整涵蓋，而且只有每個部分都寫成功時才會發布指南（失敗三次的頁面會被略過）。沒有 AI 模型或設定了 `GUIDE_SCOUT_AI=off` 時，偵察員不再發布只有連結的摘要；新指南會等到 AI 能寫時再發布。CPU 使用量與 2.0.20 相同：每次檢查寫一篇，首次檢查在啟動 20 分鐘後。
- 17 篇新撰寫的指南涵蓋了偵察員找到的每篇 Method 指南，遊戲指南總數達到 74 篇：Testing Stations 136（火焰）、195（毒素）、24（黑暗）、89（輻射）、152（電擊）和 The Old Quarry 的最佳配裝，全部五個職業的職業指南，主線第 2 幕（A Sign From Above、Water Fat、The Jackal、Searching for Answers）以及將謎題答案作為劇透的 The Great Convention 第 3、4、5 幕，Lost Harvest DLC 的每個任務，Arrakeen 和 Harko Village 社交中心的合約，每個 Landsraad 擊殺任務的刷取地點，Gun Parts、Blade Parts 和 Sinkcharts 交付任務，The Old Quarry 武器和護甲排名，以及最佳獨特載具零件。角色創建、快速旅行（現附世界地圖）和 Trials of Aql 指南也得到了擴充。
- 偵察員在 2.0.19 和 2.0.20 中發布的僅含連結的貼文會在下次啟動時被取代。頁面現已被撰寫指南涵蓋的貼文會原地變成該指南（同一討論串、同一論壇），如果該指南在另一個論壇則會被刪除；已結束活動的貼文（Scourge 活動、CHOAM 打撈權）會被刪除；其他所有僅含連結的貼文會進入佇列，由 AI 原地重寫。刪除需要指南論壇中的「管理討論串」權限；沒有該權限時，機器人會記錄日誌並在下次啟動時重試。

## [2.0.20] - 2026-12-06

### 新增

- 給成員的使用指南。將 `HOW_TO_CHANNEL_ID` 設為一個論壇頻道，機器人就會發布 19 篇介紹如何使用機器人和儀表板的指南，附上 **How-to** 標籤，並像遊戲指南一樣保持更新：從這裡開始（機器人有管理討論串權限時置頂）、用 Link Account 按鈕連結遊戲角色、登入儀表板、你的個人資料、排行榜和每週獎勵、轉移 Solaris 與賭場、即時地圖、即時聊天與遊戲內 AI、和機器人對話、提醒與風暴警報、抽獎、降臨節日曆與賽季、撲克、等級、語音房間與音樂、客服單、建議與路線圖、語言與翻譯、儀表板導覽，以及所有成員指令速查表。指向儀表板頁面的連結使用 `DASHBOARD_URL`，連結、客服單、身分組等頻道透過你已有的頻道設定來提及，因此指南會指向你自己的伺服器；未設定的內容會顯示為一般文字。指南偵察員絕不會在這個論壇發文。
- 每次更新都會讓機器人的 Pterodactyl egg 保持最新。設定 `PTERODACTYL_URL` 和應用程式 API 金鑰（`PTERODACTYL_APPLICATION_KEY`）後，每個新版本不只會更新伺服器的啟動指令和 Docker 映像，也會更新 egg 本身：新設定會帶著預設值出現在 Startup 分頁，改過的說明、預設值和規則會重新整理，已不存在的設定會被移除，安裝腳本和映像也會跟著版本更新。egg 的說明會顯示它對應的版本，你已經設定的值絕不會被改動。在 Pelican 面板上由 API 直接完成（給金鑰 Eggs 讀寫權限）。Pterodactyl 的 API 無法編輯 egg，所以在那裡更新會以 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD` 登入面板管理後台（如果帳號啟用了雙重驗證，還需要驗證器密鑰 `PTERODACTYL_ADMIN_TOTP_SECRET`），在 Nests 中匯入新 egg，檢查結果後登出。為此面板的 reCAPTCHA 必須關閉。沒有管理員登入時，新 egg 會儲存為 `.arrakis/pterodactyl-egg.json`，主控台每個版本提示一次有哪些不同。只會改動機器人自己的 egg，登入失敗最早 6 小時後才會重試，`PTERODACTYL_EGG_SYNC=false` 則完全不動 egg。在 Pterodactyl 上，請手動匯入一次 2.0.20 的 egg，讓新的管理員設定出現；之後每次更新都會自動完成（從下次伺服器重新啟動開始）。
- 加工冰排行榜。`/leaderboard ice` 依加工冰（隨身攜帶加上所擁有基地中儲存的）為玩家排名，並在每列顯示明細。設定 `LEADERBOARD_ICE_CHANNEL_ID` 後，機器人也會在該頻道維護一則即時貼文。遊戲版本沒有加工冰的伺服器會看到一則簡短提示，而不是空的排行榜。
- 頂級基地建造者排行榜。`/leaderboard builders` 依所擁有基地中的建築構件數、其次依已放置物件（機器、儲存、家具）為玩家排名，並顯示每人擁有的基地數量。基地只計入其擁有者，從不計入共同擁有者。設定 `LEADERBOARD_BUILDERS_CHANNEL_ID` 可取得即時貼文。
- `/factions` 用一條橫條顯示有多少玩家屬於 Atreides、Harkonnen 或中立：左邊綠色是 Atreides，中間白色是中立，右邊紅色是 Harkonnen，並顯示各自的人數與比例。資料來自儀表板（需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`），每個角色依陣營聲望較高的家族計算；沒有聲望或兩邊相同則算中立。`private:true` 只對你顯示。

### 變更

- 遊戲聊天頻道會被清理。每個橋接頻道執行一次，機器人會刪除自己在 2.0.19 之前發出的舊式轉發訊息（`**[Hagga Basin] Keane:** text`），讓頻道只顯示帶玩家名稱和頭像的新樣式。成員的訊息、新的 Webhook 訊息和機器人的其他貼文都不會動。需要 PostgreSQL 來記住某個頻道已經清理完畢；清理在啟動後於背景進行，並在日誌中記錄刪除了多少行。在該頻道給機器人「管理訊息」權限會快很多。`CHAT_BRIDGE_CLEANUP=off` 可略過。
- 誘捕頻道現在的運作方式和知名的 honeypot 機器人一樣。預設會**踢出**在誘捕頻道發文的人（軟封鎖：封鎖後立即解除），讓 Discord 一併刪除此人最近一小時在所有頻道發的內容，等帳號安全後還能重新加入。`HONEYPOT_ACTION` 現在可選 `softban`（預設，也可寫 `kick`）、`ban`、`timeout` 或 `log`；`HONEYPOT_DELETE_MINUTES` 設定刪除多久以內的訊息（預設 60，最多 7 天，0 表示保留）。動手前，機器人會私訊告訴成員他被抓到了，以及如何保護被盜的帳號（`HONEYPOT_DM`，預設開啟；`HONEYPOT_REINVITE_URL` 會在踢出私訊中加入重新加入的連結）。`HONEYPOT_TIMEOUT_FIRST=true` 會先禁言一小時，重新加入後仍然有效；`HONEYPOT_FORWARD_MESSAGE=true` 會把他發的內容轉發到紀錄頻道。在誘捕頻道使用其他機器人斜線指令的成員也會被抓到。
- 誘捕頻道的警告更簡短了：一行說明在這裡發文的後果，以及一個計數按鈕（**Kicks: 12**、**Bans: 3**…），每抓到一次就更新，仍可開啟完整狀態。紀錄會列出成員（不會提及對方）、帳號建立時間和加入時間，以及哪些操作失敗。封鎖會附上 **Unban** 按鈕，一天內有效，供擁有「封鎖成員」權限的管理團隊使用。管理團隊和伺服器擁有者在誘捕頻道發文會被記錄而不是忽略，並收到成員私訊的預覽。
- egg 的每個設定現在都可以在伺服器的 Startup 分頁中檢視和編輯，包括以前只有面板管理員看得到的權杖、密碼和金鑰，讓你能在面板裡管理機器人的全部設定。任何有該伺服器 Startup 權限的人都能讀取它們，所以只把這個權限給你願意託付機器人憑證的人。
- 每個 Discord 排行榜都顯示所有人。即時排行榜貼文在超過十名玩家時會有「上一頁」「下一頁」「最後一頁」按鈕；點擊會在該頁開啟完整排行榜的個人私密副本，因此翻頁不會讓其他人看到的共享貼文變動。在 `/leaderboard` 回覆上，現在任何人都可以按頁碼按鈕：執行指令的成員會在原處翻頁，其他人會收到私密副本，即使回覆的控制項已過期。

### 修正

- 轉發的遊戲聊天中的玩家頭像不再悄無聲息地失效。啟動時，機器人會檢查控制面板是否提供頭像（`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`），並在日誌中寫出「Player icons are on」或無法載入的確切原因：404（控制面板早於 2.0.19 或 `DASHBOARD_URL` 錯誤）、重新導向、被控制面板前方的服務（如 Cloudflare）攔截，或無法連線。它也會說明因缺少 `DASHBOARD_URL`、PostgreSQL 或 Webhook 而關閉頭像的情況，並在 PostgreSQL 無法儲存玩家頭像時發出警告。
- 機器人不再一直卡在 CPU 上限。2.0.19 的指南偵察會在每次啟動後和每次檢查時讓 AI 模型（`CHATBOT_AI`）寫最多 3 篇長指南，每篇最多佔滿 CPU 10 分鐘；而且即使伺服器只限 2 個核心（Pterodactyl 的「CPU 上限 200%」），模型也會使用 8 個 CPU 執行緒，多出的執行緒只會互相等待，讓 CPU 一直頂在上限。現在模型的執行緒數會跟隨伺服器的 CPU 上限（`CHATBOT_AI_THREADS=auto`，新的預設值：比伺服器可用核心數少一個，最多 8 個；更大的數字會降到上限），AI 每次檢查只寫一篇指南，工作也更短（最多 5 分鐘），第一次檢查在啟動 20 分鐘後進行，已寫好但未能發布的指南會在下次發布，而不是重新寫。`GUIDE_SCOUT_AI=off` 保留偵察，但發布附連結的摘要，而不是 AI 寫的內容。

## [2.0.19] - 2026-12-06

### 新增

- 滿是 Dune: Awakening 攻略的攻略論壇。將 `GUIDES_CHANNEL_ID`、`GAME_TIPS_CHANNEL_ID`、`BUILDS_CHANNEL_ID`、`CRAFTING_CHANNEL_ID` 和 `RESOURCES_CHANNEL_ID` 設為你的論壇頻道，機器人就會發布 57 篇完整攻略，適用於遊戲 1.6.0 版，每篇一則論壇貼文：guides 中有阿克爾試煉、Polar Sink 劇情、測試站、每位職業導師的任務線、深沙漠生存與路線、蘭茲拉德議會和 Lasgun；game-tips 中有生存、沙蟲、風暴、陣營、稅收、PvP 和寒冷；builds 中有角色配裝、專精和基地建造；crafting 中有強化、最好的武器、護甲和工具以及每種載具；resources 中有水、香料、每種礦石、Polar Sink 材料和每種製作零件的取得地點。貼文包含步驟、地點和數據，附有標籤，攻略更新時會就地編輯。被刪除的貼文不會再次發布。
- 機器人會持續尋找新攻略。每 6 小時（`GUIDE_SCOUT_HOURS`）它會在網路上搜尋尚未發布的 Dune: Awakening 攻略，並在合適的論壇發布最多 3 篇（`GUIDE_SCOUT_POSTS_PER_RUN`），附 **New** 標籤。開啟機器人的 AI（`CHATBOT_AI`）時，每篇都是機器人用自己的話寫成的完整攻略；未開啟時，則是攻略內容摘要加上連結。`GUIDE_SCOUT=off` 可關閉此功能。攻略貼文會在結尾以一小行註明參考的網站；`GUIDE_SOURCES=off` 可隱藏這一行。
- 翻譯任何訊息。在訊息上按右鍵（或長按）→ **應用程式** → **Translate**，即可看到以你的 Discord 語言顯示的私人副本。該選項也以你的語言命名（Übersetzen、Traduire、Traducir…）。機器人自己的貼文會立即從其目錄翻譯；成員的訊息使用機器人的 AI 模型（`CHATBOT_AI`）。當 AI 關閉或忙碌時，你會改為收到一則簡短說明和 **Open in Google Translate** 連結。翻譯不會提及任何人。
- Discord AutoMod 規則。設定 `AUTOMOD_RULES=on`，機器人會在你的伺服器中建立並維護 AutoMod 規則：Discord 的辱罵與色情內容清單、垃圾訊息偵測、具防突襲保護的提及洗版（`AUTOMOD_MENTION_LIMIT`，預設 6）、通往其他伺服器的邀請連結（`AUTOMOD_BLOCK_INVITES`，你自己的邀請仍然允許，`AUTOMOD_INVITE_ALLOW` 可再加入更多）以及你自己的 `AUTOMOD_BLOCKED_WORDS`。`AUTOMOD_ALERT_CHANNEL_ID` 會把 Discord 的警示傳到管理頻道，管理員身分組（或 `AUTOMOD_EXEMPT_ROLE_IDS`）不受限制。管理員手動建立的規則永遠不會被更動；`AUTOMOD_RULES=remove` 會刪除機器人的規則。需要「管理伺服器」權限。
- 一鍵套用伺服器設定。伺服器資訊面板中有一個 `crimson-skies-config.ps1` 檔案：關閉遊戲，在檔案上按右鍵並選擇 **用 PowerShell 執行**。它會備份 `Game.ini` 和 `Engine.ini`（在旁邊存成 `.bak` 檔），把伺服器的各個區段寫入 `Game.ini`（取代舊副本），移除舊版面板要求加入的行，並從 `Engine.ini` 移除 `Vehicle.MaxVehiclesPerPlayer`。它與面板顯示的設定來自同一來源，因此兩者始終一致。

### 變更

- 遊戲內聊天在 Discord 中看起來就像真正的對話。現在每一行都顯示在玩家自己的名字和發言地點下，例如 **Keane · Hagga Basin** 或 **Keane · Proximity**，並帶有玩家專屬的 Dune 圖示，而不是機器人在每行前加上的粗體 `[Hagga Basin] Keane:` 前綴。同一位玩家連續發送的行會像一般 Discord 訊息一樣分組。機器人為每個橋接頻道使用一個 Webhook，因此請在那裡給它 **管理 Webhook** 權限；沒有該權限或設定 `CHAT_BRIDGE_WEBHOOKS=off` 時，機器人會以 ``**Keane** `Hagga Basin` text`` 的形式發布。每位玩家第一次在遊戲聊天中發言時，會隨機獲得 120 個原創 Dune 圖示之一（沙蟲、晶牙匕、撲翼機、雙月、重擊器、香料噴發等，共六種配色）。機器人會記住它，所以圖示不會改變，也不會有兩位玩家共用同一個。圖示由儀表板（`DASHBOARD_URL`）提供，並記錄在 PostgreSQL 中；缺少任一項時，玩家會使用一般的預設頭像。
- 來自 Polar Sink 地圖（`PolarCap_1.0`）的聊天現在標示為 **Polar Cap**，而不是原始地圖名稱。
- Crimson Skies 現在在深沙漠開放 PvP。FAQ 面板寫明了這一點（「PvE + Deep Desert PvP」），「Crimson Skies 是 PvP 還是 PvE？」的回答說明在深沙漠中其他玩家可以攻擊你，聊天機器人也會據此回答「這個伺服器是 PvP 嗎？」。
- 伺服器資訊面板顯示新的玩家設定：`Game.ini` 現在只包含 BuildingSettings（9 個領地區段、Base Backup Tool 30 分鐘限制、建造限制上限關閉）、InventorySystemSettings（80 格、500 容量）和 LandsraadSettings 區段。`Engine.ini` 步驟已移除，舊的 50 輛載具那一行也一併移除，因此適用遊戲預設的載具上限。新的「伺服器設定一覽」區段以淺白的文字總結這些設定，包括蘭茲拉德議會（7 天週期、3 項法令、玩家投票與領地控制開啟、每週期 2 個控制點、前 5 名公會、最多 3 個進行中的合約，每日獎勵 70，任務目標 56,000）。

### 修正

- 風暴倒數頻道不再洗版活動紀錄。以前機器人每次重新命名 `STORM_COUNTDOWN_CHANNEL_ID` 頻道時，都會有一筆來自 Discord 稽核紀錄的「ChannelUpdate」項目被轉送到活動紀錄頻道。現在機器人會略過自己對該頻道的重新命名；其他人對該頻道的變更以及所有其他頻道更新仍會被記錄。

## [2.0.18] - 2026-12-05

### 新增

- PvP 排行榜。`/leaderboard pvp` 依據遊戲主控台記錄的戰鬥歷史（與 `/profile` 顯示的數字相同），按 PvP 擊殺數為玩家排名，並顯示他們的死亡數和 K/D 比。只計算玩家之間的戰鬥：死於風暴、沙蟲或自身失誤都不算，從未參加過 PvP 戰鬥的玩家不會列出。設定 `LEADERBOARD_PVP_CHANNEL_ID` 後，機器人也會在該頻道維護一則即時 PvP 貼文，和其他即時排行榜一樣，排名一變動就原地編輯。和機器人的其他部分一樣會被翻譯。
- 機器人一開始就懂 Dune: Awakening。內建回答涵蓋載具（Sandbike、Treadwheel、Buggy、Sandcrawler 以及 Scout、Assault 和 Carrier 撲翼機）、地區（Hagga Basin、深漠、Polar Sink、Arrakeen、Harko Village）、科里奧利風暴、沙蟲、香料、水和蒸餾服、高溫、護盾、Solari、陣營、蘭茲拉德和五大專精，在 Discord 和遊戲聊天中都適用。
- 網路查詢會先搜尋 Dune: Awakening wiki（awakening.wiki），再搜尋沙丘世界觀 wiki 和維基百科，因此遊戲問題會得到遊戲裡的答案。`CHATBOT_GAME_WIKI_URL` 可以變更它，設為 `none` 則關閉。
- `/dune` 是 Dune: Awakening 速查指令。開始輸入主題（載具、地區、科里奧利風暴、沙蟲、香料、水、護盾、陣營、職業等），機器人會用其 AI 所用的相同內建資料回答。加上 `private` 則只有你能看到回答。
- 抽獎。工作人員用 `/giveaway start` 開始抽獎，填寫獎品、持續時間（最長 60 天）和得獎人數。成員按下 **參加** 即可參與，再按一次即退出。時間到後，機器人隨機抽出得獎者，將貼文標為已結束並提及他們。`/giveaway end` 提前結束，`/giveaway reroll` 再抽一名得獎者，`/giveaway list` 顯示進行中的抽獎。
- 頻道列表中的風暴倒數。設定 `STORM_COUNTDOWN_CHANNEL_ID` 後，機器人每 10 分鐘會用伺服器語言把該頻道改名為距下次科里奧利風暴的剩餘時間，例如「🌪️ 風暴還有 2d 4h」。機器人需要該頻道的管理頻道權限。
- 每週競賽結果。設定 `WEEKLY_RECAP_CHANNEL_ID` 後，每當 Solaris 競賽或地城競賽的一週結束，機器人會在那裡發布一次該週的得獎者和獎品。`WEEKLY_RECAP_ROLE_ID` 可以在每次發布時提及一個身分組。
- 在排行榜上找到自己。`/leaderboard solaris`、`playtime` 和 `pvp` 可填寫 `player` 名字，開啟該角色所在的頁面，並顯示一行說明其排名。輸入部分名字即可。
- `/leaderboard halloffame` 從儀表板新的名人堂中顯示每週奪冠次數最多的角色以及最近四週的得獎者。

### 修正

- AI 不再從其他遊戲和電影中編造答案。在遊戲聊天中被問到「偵察撲翼機是什麼？」時，它曾說那是星際大戰的飛行機車。聊天機器人、遊戲內的 **Arrakis** AI 和工單助手現在會把每個問題都當作關於 Dune: Awakening 的問題，除非明顯是在問別的東西；當沒有依據時，它們會說不知道，而不是亂猜。
- 斜線指令在 2.0.17 中停止更新：由於 `/player` 加上翻譯後的描述超過了 Discord 每個指令 8000 字元的上限，Discord 以 "Command exceeds maximum size (8000)" 拒絕了整個指令清單。它的幾則重複選項描述現在更短了（"Dune player ID."、"Confirm this action."、"Console confirmation phrase."），使其回到上限以內，並且現在有測試會檢查每個指令在每種語言下的大小，確保這種問題不會再發布出去。

## [2.0.17] - 2026-12-04

### 新增

- Discord 即時排行榜貼文，每個排行榜都有自己的頻道。設定 `LEADERBOARD_SOLARIS_CHANNEL_ID`、`LEADERBOARD_DUNGEONS_CHANNEL_ID` 和 `LEADERBOARD_PLAYTIME_CHANNEL_ID` 後，機器人會把每個排行榜發到對應頻道，並透過編輯同一則貼文保持更新，成員不必使用指令就能看到誰排在前面。Solari 貼文顯示本週競賽（獎品和上週得主）以及含銀行、隨身和基地存放明細的歷史前 10 名；地城貼文顯示每週通關競賽和最快通關紀錄；遊戲時數貼文顯示遊戲時間最長的十個角色。機器人每 2 分鐘檢查一次（`LEADERBOARD_REFRESH_MINUTES`，1 到 60），只有排名變動時才編輯貼文。未設定頻道的排行榜為關閉。貼文帶有 Translate 按鈕，被刪除的貼文會在下次檢查時重新發布。
- `/leaderboard playtime` 依總遊戲時數為所有角色排名，每頁十個，和機器人的其他部分一樣會被翻譯。

### 變更

- AI 回答不再顯示來源。聊天機器人、遊戲內的 **Arrakis** AI 和工單助手仍會上網查找最新資訊，但回答結尾不再附上「來源」一行或原網站的連結。天氣、字典、Steam 和匯率回答也拿掉了來源行，機器人從聊天中學到的回答也不再連回原始訊息。新聞標題仍然連結到對應文章。
- 由於遊戲聊天無法提及任何人，遊戲內 AI 回答不再在玩家名稱前加 **@**。現在回答在遊戲內和地圖的 Discord 橋接頻道中都顯示為「[Arrakis AI] 玩家名稱 …」。

### 修正

- 當機器人無法連線到遊戲時，綁定遊戲角色不再卡住。無論是轉接器權杖錯誤、轉接器關閉還是伺服器當機，**綁定**、**驗證**和**解除綁定**現在都會回覆一則簡短訊息，說明遊戲伺服器的綁定服務目前無法使用，而不是通用的「此互動失敗」錯誤。`ADAPTER_TOKEN` 在送出前也會被整理（移除空白、多餘的引號和誤貼的 `Bearer ` 前綴），機器人啟動時會檢查一次權杖，若 Console 拒絕，會記錄一則指明 `DUNE_DISCORD_ADAPTER_TOKEN` 的清楚警告。新訊息和機器人的其他部分一樣會被翻譯。

## [2.0.16] - 2026-12-04

### 新增

- `/profile` 顯示更多角色資訊。新的**戰鬥與活動**區塊會依據 Console 記錄的戰鬥歷史列出你的 PvP 擊殺數、PvP 死亡數和 K/D 比，以及你的地城通關次數和總遊戲時數。**貨幣**新增你攜帶的加工冰（遊戲更新 1.6.0），**生命徵象**新增帶有**中暑**標記的熱衰竭，以及在遊戲開始儲存後顯示的寒冷條和凍傷階段。新增的內容和機器人的其他部分一樣會被翻譯。
- `/leaderboard solaris` 中的每週 Solaris 競賽現在會說明銀行、隨身攜帶和基地存放的 Solaris 都會計入，並且遊戲中的玩家每 30 秒檢查一次。儀表板現在每 30 秒重新讀取所有線上玩家，因此每週排名能跟上玩家在兩次完整更新之間賺到的錢。

### 修正

- 更新監督程式不再每隔幾分鐘就在主控台刷出 "Up to date"。它只在機器人啟動時顯示一次 "Up to date"，之後只在版本變更時再顯示；沒有發現新內容的檢查保持安靜。發現的更新、安裝和失敗的檢查仍會像以前一樣記錄。

## [2.0.15] - 2026-12-04

### 新增

- 在遊戲裡直接問 AI。在地圖聊天中以 **Arrakis** 加上問題開頭傳送訊息，例如「Arrakis 下一場風暴什麼時候來？」，機器人的聊天機器人會在片刻後於同一個地圖聊天中回覆你，並帶有 **[Arrakis AI]** 標記。它知道 Discord 聊天機器人知道的一切：常見問題、工作人員教過的與學到的回答、指令清單、風暴、伺服器狀態、Solari 排行榜、網路搜尋，以及在 `CHATBOT_AI` 開啟時機器人自己的 AI 模型。問題和回答也會顯示在該地圖的 Discord 橋接頻道中。它在 `CHAT_BRIDGE_ROUTES` 中的地圖上運作，只要聊天橋接和聊天機器人開啟就會開啟；設定 `GAME_CHAT_AI=off` 可關閉。每位玩家每 15 秒可提問一次（`GAME_CHAT_AI_COOLDOWN_SECONDS`），每張地圖每分鐘最多 6 則回答（`GAME_CHAT_AI_PER_MAP_PER_MINUTE`）。`GAME_CHAT_AI_TRIGGER`、`GAME_CHAT_AI_TAG` 和 `GAME_CHAT_AI_MAX_LENGTH`（400 字元）可變更喚醒詞、標記和回答長度。設定 `GAME_CHAT_AI_GUILD_CHAT=on` 後，它也會在公會聊天中回答（遊戲中公會聊天和隊伍聊天是同一個），只在該公會的聊天中回答，且絕不會把公會聊天貼到 Discord；這需要 `chat.guild.*` 的寫入權限和 `chat.intercept` 的讀取權限。附近聊天和密語永遠不會回答。
- 每則更新紀錄貼文都有 **Translate · Übersetzen · Traduire** 按鈕。更新紀錄論壇中的版本貼文、其說明的每個部分以及 `/changelog` 現在都有這個按鈕，按下後會以你的 Discord 語言私下顯示整個版本的副本。說明來自控制台的已翻譯版本說明；控制台尚未翻譯的版本，會在 `CHATBOT_AI` 開啟時由機器人自己的 AI 模型翻譯（每個版本第一次按下可能在 CPU 上需要幾分鐘，之後立即顯示），否則以英文顯示並附一行說明。現有版本貼文會在機器人下次啟動時透過原地編輯加上按鈕，因此不會重新發布任何內容。
- 機器人的 README 現在附上了我們的社群 Discord 連結：[discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU)。

### 修正

- 自動貼文上的 **翻譯** 按鈕現在會以你自己的語言在私人副本結尾附上說明。以前，使用西班牙文、日文等新語言的成員看到的這則說明是法文。

## [2.0.14] - 2026-12-03

### 新增

- `/advent` 在 Discord 中顯示控制台的聖誕降臨曆：今天的小門與免費遊戲禮物、下一扇門何時開啟（12 月 1 日至 25 日，每天美國東部時間午夜 12 點）、仍可領取的先前禮物，以及到控制台領取的按鈕。禮物會在登出遊戲後一兩分鐘內送達遊戲。與 `/roadmap` 一樣需要 `DASHBOARD_URL`。
- 機器人新增 10 種語言。除了英文、德文和法文，現在還能以中文（簡體與繁體）、義大利文、日文、韓文、波蘭文、葡萄牙文（巴西）、俄文、西班牙文（西班牙與拉丁美洲）和土耳其文回覆。Discord 的更多語言將在之後的版本加入。每位成員都會以自己 Discord 設定的語言收到指令回覆、按鈕、選單、表單和自動完成建議，斜線指令的說明也會在 Discord 的指令選擇器中以該語言顯示。自動貼文上的 **翻譯** 按鈕同樣支援這些語言。Discord 語言不在清單中的成員會收到伺服器的語言，其次是英文。設定 `BOT_TRANSLATIONS=false` 仍會讓所有回覆維持英文。
- 更快的自動更新。更新監督程式現在每 2 分鐘檢查一次 GitHub（`AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`；新設定未設時，舊設定仍然有效）。沒有 `AUTO_UPDATE_GITHUB_TOKEN` 時最多每 5 分鐘檢查一次，因為 GitHub 每台伺服器每小時只允許 60 次匿名請求；有權杖時，沒有變化的回應不計成本。達到 GitHub 速率限制時，它會等到 GitHub 的重設時間，而不是再次詢問。控制台的版本訊號改為每 10 秒讀取一次，而非 30 秒。
- 機器人可以自己接收 GitHub 的版本發布 Webhook。在面板中替機器人伺服器分配第二個連接埠，設定 `AUTO_UPDATE_WEBHOOK_PORT` 和 `UPDATE_WEBHOOK_SECRET`，並將機器人儲存庫的發布 Webhook 指向它：機器人會在發布後幾秒內更新，不必經過控制台。只有來自機器人自身儲存庫的已簽署發布傳送才會觸發檢查，發布內容仍會照常驗證。
- 更新支援 Pterodactyl 面板。有了 `PTERODACTYL_URL` 和應用程式 API 金鑰（`PTERODACTYL_APPLICATION_KEY`，Servers 讀寫權限），監督程式會讓伺服器的啟動指令和 Docker 映像檔與所安裝的每個版本的 egg 保持一致，其他設定一律不動。有了用戶端 API 金鑰（`PTERODACTYL_CLIENT_KEY`），它還會重新啟動伺服器一次讓變更生效。由於 Pterodactyl 無法透過 API 編輯 egg，新版 egg 增加的變數會在主控台中列出。機器人本身永遠看不到這些金鑰。

### 修正

- 客服單評價表單現在接受成員自己語言的「是」和「否」（「Ja」、「Nein」、「Oui」、「Sí」、「はい」等）。以前只接受英文單字，德文的「Nein」還塞不進欄位。

### 升級

- 匯入新的機器人 egg 以啟用每 2 分鐘的更新檢查（它以 `AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`），並設定 `AUTO_UPDATE_GITHUB_TOKEN`。新的監督程式會在本次更新後的下一次重新啟動時開始運作。

## [2.0.13] - 2026-12-02

### 新增

- 機器人支援德文和法文。它會以每位成員 Discord 設定的語言回覆：指令回覆、按鈕、選單、表單和自動完成建議會以英文、德文或法文顯示。使用其他 Discord 語言的成員，若伺服器語言是德文或法文就收到該語言，否則收到英文。斜線指令的說明在 Discord 的指令選擇器中也有德文和法文，而指令名稱對所有人都相同。機器人自行發的貼文維持英文（見下方的翻譯按鈕），版本發布貼文和圖片卡片也一樣。設定 `BOT_TRANSLATIONS=false` 可讓所有回覆維持英文。
- 機器人的自動貼文新增 **翻譯** 按鈕。面板（規則、常見問題、身分組、客服單、音樂、語音等）、風暴警報和歡迎訊息現在都有 **Translate · Übersetzen · Traduire** 按鈕，會以你的 Discord 語言私下顯示該貼文的副本。現有面板會在機器人下次啟動時加上按鈕。
- `/leaderboard dungeons` 和 `/leaderboard solaris` 在頂端顯示本週競賽：本週地城通關次數最多（或賺取 Solaris 最多）的三個角色、每個名次的獎品，以及上週的優勝者、他們贏得的 Solaris 和是否已發放。與 Discord 提醒一樣需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- AI **客服單助手** 會在支援客服單中搶先回覆成員。它會讀取客服單表單，並立即根據常見問題、工作人員教過的回答、指令清單和網路搜尋作答，在 `CHATBOT_AI` 開啟時使用聊天機器人自己的 AI 模型。每則回答都有 **聯絡工作人員** 按鈕和 **已解決，關閉客服單** 按鈕。當它幫不上忙、成員要求真人（英文、德文或法文）、給出最後一則回答後（`TICKET_ASSISTANT_MAX_REPLIES`，預設 4），或工作人員一回覆或認領客服單時，它就會把客服單交給工作人員：提及一次工作人員身分組，把客服單卡片標記為 **等待工作人員**，之後即使重新啟動也不會再於該客服單回覆。玩家檢舉會直接交給工作人員（`TICKET_ASSISTANT_SKIP_CATEGORIES`）。預設關閉：設定 `TICKET_ASSISTANT=true`。助手開啟期間，聊天機器人不再回覆客服單頻道中的提及。

### 變更

- `/leaderboard solaris` 會計入玩家擁有的基地中存放的 Solaris 硬幣，在銀行與隨身 Solaris 旁顯示為「基地中」。共同擁有的基地只計入擁有者，因此不會重複計算。
