# Arrakis Control Bot 更新說明（繁體中文）

<!-- docs/changelog/bot.md 的譯文。必須與原文的章節和項目數量一致，否則不會使用此譯文。 -->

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
