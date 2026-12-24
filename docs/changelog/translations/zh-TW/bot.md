# Arrakis Control Bot 更新說明（繁體中文）

<!-- docs/changelog/bot.md 的譯文。必須與原文的章節和項目數量一致，否則不會使用此譯文。 -->

## [3.0.5] - 2026-12-24

### 新增

- 加工冰收購：玩家在遊戲內交易所上架 Processed Ice，由機器人收購，Solari 在交易所領取。設定 `ICE_BUYBACK_PRICE` 和 `GAME_DATABASE_URL` 之前為關閉狀態。
- 機器人連線到 Dune 遊戲資料庫時會記錄日誌。

### 變更

- 每個面板都有了專屬圖片。

## [3.0.4] - 2026-12-23

### 變更

- `/chat feedback` 會逐則顯示評價者、問題、回答和訊息連結。
- 公會身分組名稱為 `・公會名`，除非設定了 `GUILD_ROLES_EMOJI`，否則不帶盾牌表情。公會聊天頻道保留表情。
- 在支援身分組圖示的伺服器上，公會身分組會獲得專屬圖示（身分組顏色的徽章，附公會字首）。管理人員設定的圖示會保留。
- 機器人在訊息、按鈕和選單中顯示的每個表情，現在都是它自己的沙漠主題圖示，首次啟動時上傳到應用程式。

### 修正

- 無人回應的 `/duel` 挑戰現在會在時間到後立即更新面板。
- 3.0.3 之後，Solari、地城和 PvP 排行榜以及交易匯率面板停止更新，並出現「not a recognized panel owned by this bot」。機器人現在能辨識使用自有表情的貼文。
- 歡迎面板顯示了兩個翻譯按鈕；現在只保留面板下方的那個。
- 啟動時多項功能同時向 Discord 要求成員清單時出現的「Unable to verify existing members」。

## [3.0.3] - 2026-12-23

### Added

- 從儀表板發送的公告最多可附上 4 張圖片、GIF 或影片。
- 歡迎面板：設定 `WELCOME_PANEL_CHANNEL_ID`，機器人就會持續更新它，並附有翻譯按鈕。
- 機器人擁有自己的一套沙漠表情符號，並用在面板和按鈕上。啟動時會自動上傳缺少的項目。
- 即時懸賞看板：設定 `BOUNTY_BOARD_CHANNEL_ID`，即可用一則訊息列出所有進行中的懸賞，包含目標、報酬與發布者。需要儀表板 3.0.3。

### Changed

- 重新啟動時不再編輯已顯示正確資訊的面板。
- 當 Pterodactyl egg 的說明沒有版本號碼或版本較舊時，更新現在會一併重新整理該 egg。
- 當機器人語言設為英文時，翻譯按鈕會使用你的 Discord 語言，而不是回覆該貼文已經是英文。
- **更新前請注意：**RabbitMQ 憑證不再隨機器人一起提供。如果 `RABBITMQ_CA_FILE` 指向 `certificates/` 內的檔案，請先上傳你自己的副本（例如 `rabbitmq-ca.pem`），並將設定指向它。
- 主控台更安靜：正常狀態的 `METRICS` 行每 6 小時一次，單次速率限制不再發出警告，重複的聊天橋接與主控台警告只印出一次。
- 機器人的文字訊息（包括指令回覆、通知和私訊）現在統一以同一種面板樣式顯示。
- Twitch 直播通知改為附預覽與觀看按鈕的面板。`TWITCH_CHANNELS=all` 或空白清單會公告所有 Dune: Awakening 直播；若填寫清單，則只在清單中的頻道遊玩該遊戲時公告。
- 面板美術重新繪製為沙漠場景，包含沙丘、月亮與飄揚的香料。
- 常見問題的第一步現在會指向歡迎頻道。

### Fixed

- 「在線玩家」頻道不再同時被統計計數器和即時玩家數改名，先前這會造成圖示反覆切換並塞滿稽核紀錄。
- `/duel` 挑戰上的接受與拒絕按鈕可能出現「Unknown interaction」錯誤，其他按鈕也可能被回應兩次。
- 機器人啟動時未發布公會名冊貼文。
- 無法發送連結提醒。
- Discord 已經丟棄的按鈕點擊會被記錄為錯誤。
- 已將 Discord 邀請連結換成目前的連結。
- 儀表板更新日誌同步現在包含翻譯檔案，因此其 pull request 可以通過檢查。

## [3.0.2] - 2026-12-23

### Changed

**連結提醒**（預設關閉）：設定 `LINK_REMINDER=true` 後，尚未連結角色的新成員會收到一則私訊。

- **雙人審核封鎖**（預設關閉）：設定 `BAN_SECOND_APPROVAL=true` 後，`/moderation ban` 會等到第二位工作人員核准才執行。
- 聊天機器人對遊戲的了解大幅提升：AI 模型現在會閱讀完整的 wiki 條目，而不只是開頭幾行。在啟用 AI 的新 Pterodactyl 伺服器上，安裝程式會在安裝期間下載模型。
- 聊天機器人的 `large` AI 模型現在是 Qwen 3.5 9B（原為 Qwen 2.5 7B）。設定 `CHATBOT_AI_MODEL=large` 時只需下載一次，約 5.7 GB。較新的模型不再把整段回覆花在「思考」上。
- 聊天機器人回答評分：設定 `CHATBOT_FEEDBACK=true` 後，成員可用 👍 或 👎 為回答評分，工作人員可用 `/chat feedback` 查看表現不佳的回答。

### Added

- `npm run i18n:coverage` 會回報各語言缺少哪些機器人文字 (b202)。
- 可從 `/notify` 將某一類私訊暫停一週，也能用同樣方式提早恢復 (b227)。
- `/gifts`：秘密節日禮物交換。成員附上願望清單加入，工作人員抽籤配對，每位成員會收到自己要送禮的對象 (b238)。
- **工作看板**：`/job` 可發布與承接合約及製作訂單，並與儀表板的新「Jobs」頁面共用。
- **公會名冊貼文**：設定 `GUILD_ROSTER_CHANNEL_ID`，機器人就會在該頻道持續發布並更新各公會的成員名單。
- **資源報告**：設定 `RESOURCE_REPORT_FILE`，即可保留 30 天的記憶體、處理器與磁碟使用紀錄，方便規劃主機。
- **`/unwrapped`**：在 Discord 上查看你個人的年度回顧。
- **更快的圖片卡片**：頭像只下載一次並重複使用。
- **遊戲成就**：`/achievements` 現在也會顯示你在遊戲中的副本挑戰次數與專精等級。
- **配裝、借貸、錦標賽與精彩片段**：`/build`、`/loan`、`/tournament` 和 `/clip`，與儀表板共用。
- **獎項與導師**：`/award` 可在與儀表板共用的社群獎項中投票，`/mentor` 會開啟求助討論串並提及你的導師身分組（`MENTOR_ROLE_ID`）。
- **節日抽獎系列**：`/giveaway series` 可排定每天一場抽獎，最多十二場。
- **遊戲新聞**：設定 `GAME_NEWS_CHANNEL_ID`，即可在單一頻道接收來自 Steam 的 Dune: Awakening 官方公告。
- **任務提醒**：在儀表板選擇啟用的成員，會透過私訊收到到期任務與目標進度。
- **週年紀念**：設定 `ANNIVERSARY_DATE` 後，每年都會在名人堂頻道慶祝。
- 客服單櫃台：工作人員可從儀表板回覆、認領、關閉和重新開啟客服單 (3.0.2)。設定 `TICKET_DESK=false` 可關閉此功能。
- 聊天機器人的回答 (#231) 結尾會附上涵蓋該問題的儀表板頁面連結。
- `/server queue` (#136)：登入前先查看在線人數與伺服器名額。
- 聊天機器人更新說明 (#201)：聊天機器人可回答有關 Funcom 近期更新說明的問題。
- PvP 擊殺動態 (#176)：設定 `PVP_FEED_CHANNEL_ID`，即可將新的 PvP 擊殺發布到 Discord。
- 新年倒數 (#240)：設定 `NEW_YEAR_CHANNEL_ID`，從 12 月 26 日起每天發布一則貼文。
- 音效預設 (#216)：`/music sound` 提供重低音增強、清晰高音、nightcore、慢速與 8D。
- 每週 AutoMod 摘要 (#199)：設定 `AUTOMOD_SUMMARY_CHANNEL_ID`，工作人員每週一會收到當週的統計次數。
- 有條件限制的身分組選單 (#198)：`/roles add` 可指定 `min-level`，低於該等級的成員無法選取該身分組。
- 效能警示 (#232)：伺服器健康警示現在也會在機器人本身變慢或使用過多記憶體時通知（`HEALTH_ALERT_REPLY_P95_MS`、`HEALTH_ALERT_BOT_MEMORY_MB`）。
- 管理報告 (#332)：依管理員分類的案件，以及最近 7 天或 30 天的統計。
- Twitch 公告 (#193)：清單中的 Twitch 頻道開播時發布貼文。
- `/leaderboard rival` (#177)：將你的角色與另一位玩家比較，看看誰領先。
- `/leaderboard friends` (#226)：只包含你追蹤玩家的私人 Solari 排行榜。
- 指南中新增工作人員手冊 (#97)。
- 每週公會戰爭報告 (#119)：設定 `GUILD_WARS_REPORT_CHANNEL_ID`，每週一發布上週的頂尖公會與最激烈的對手關係。需要儀表板 3.0.2。

## [3.0.1] - 2026-12-21

### Added

- 工作人員客服單工具 (#200, #230, #131)：`/tickets queue`、`/tickets priority` 和 `/tickets similar`。
- 跨頻道洗版 (#168)：設定 `CROSS_CHANNEL_SPAM_CHANNELS` 後，若同一則訊息出現在該數量的頻道中，訊息會被移除，發送者會被禁言。
- `/trivia` (#207), `/maintenance` (#197) and `/spotlight` (#192).
- `/roadmap` 現在會列出儀表板開發藍圖檔案中的項目，這些項目沒有 GitHub 連結。
- 時間現在採用紐約時間 (ET)：提醒、遊戲聊天、圖表、訊息紀錄日期、每日清理與指令次數統計皆是如此。未設定時區時，慢速模式排程、時間計數器與每日小提示預設使用 America/New_York。
- 封鎖詞彙與洗版訊息不會進入遊戲聊天 (#185, #218)：`AUTOMOD_BLOCKED_WORDS` 中的詞彙不會被轉送，且每位成員每十秒最多可從頻道發送五則訊息。
- `/friends online` (#217) 列出你追蹤的玩家中有誰在遊戲內。
- 管理證據與年度統計 (#167, #243)：`/moderation evidence` 可將備註或連結附加到案件，`/moderation report` 可依類型統計一整年的案件。
- `/duty on` 和 `/duty off` (#166) 會給予工作人員 `DUTY_ROLE_ID` 中設定的身分組。
- `/answer` (#215)：工作人員可儲存回覆，並依名稱發布。
- `/temprole` (#212)：工作人員可給予到期自動收回的身分組。具有工作人員權限的身分組會被拒絕。
- `/report-scam` (#213)：成員可將詐騙私訊私下轉給工作人員，其中的連結會被解除作用。
- `/lyrics` (#186) 顯示目前播放歌曲的歌詞。
- 每週名人堂貼文 (#181)：設定 `HALL_OF_FAME_CHANNEL_ID`。
- `BOT_TEXT_ONLY` (#132) 會讓回覆中不含產生的橫幅圖片。
- 緩慢的資料庫查詢會在不記錄其數值的情況下寫入紀錄 (#189)；`DATABASE_SLOW_QUERY_MS` 用於設定門檻。
- `/bank history` (#121)：你過去的存款與提款紀錄，每頁十筆。需要儀表板 3.0.1。
- `/bounty mine` (#123)：你發布的懸賞，進行中的排在前面，接著是已結束懸賞的結果。需要儀表板 3.0.1。
- 機器人現在以 MIT 授權條款發布。
- 每日市場報告 (#124)：設定 `MARKET_REPORT_CHANNEL_ID`，每天發布價格變動最大的項目。需要儀表板 3.0.1。
- 自訂等級卡片 (#126)：`/level card` 可為你的 `/level rank` 卡片從五種顏色中挑選一種。
- 隱藏成就 (#127)：`/achievements` 看板上有四個隱藏成就，在發現之前顯示為 `???`。
- 語音 XP (#125)：靜音的成員不再獲得語音 XP，也不再算作他人的陪伴。
- 決鬥 (#122)：`/duel` 可向成員發起擲硬幣或擲骰子挑戰，雙方從玩家銀行下等額賭注，莊家不抽成。需要儀表板 3.0.1。
- 管理案件編號 (#128)：工作人員的每次警告、撤銷警告、禁言、踢出、封鎖和解除封鎖都會取得編號。`/moderation case` 可查詢單一案件，`/moderation cases` 可列出某位成員的案件。需要資料庫。

### Fixed

- 每月排行榜回顧現在於紐約時間凌晨 12:00 換月，每日市場報告於紐約時間上午 8:00 起發布。
- 若儀表板版本太舊而不支援 `/bank pay`，現在會直接說明，而不是顯示「The bank did not answer」。

## [3.0.0] - 2026-12-21

### Added

- `/bank pay` (#120)：從你的玩家銀行將 Solaris 轉給另一位已連結的成員，可附上備註。大額付款會要求你確認，雙方都會收到私訊收據。需要儀表板 3.0.0。
- 管理、機器人、成員加入、成員離開、地圖、訊息、語音、AutoMod 與系統紀錄各有獨立的紀錄頻道。每個都是選填，留空則沿用原本的頻道；地圖與語音紀錄為新功能，設定前為關閉。請參閱 [guides/logging.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/logging.md)。
- `/bot restore-member-posts`（擁有者）可重新發布遺漏的歡迎與道別卡片，且不會提及任何人。
- 來自儀表板的 XP 加成與等級身分組 (#88)。管理員可在儀表板的 **Discord bot** 頁面排定雙倍 XP 並挑選社群等級的身分組；機器人會在 `LEVEL_ANNOUNCEMENT_CHANNEL_ID` 公告每次加成的開始與結束，並授予及移除等級身分組。具有管理或管理員權限的身分組永遠不會被發放。啟動時會建立新資料表 `community_level_boosts` 和 `community_level_custom_roles`。需要儀表板 3.0.0。

### Changed

- 重新設計紀錄、歡迎與道別卡片：每種類型有專屬顏色與圖示、成員頭像、可點擊的提及，以及小字顯示的 ID。大型歡迎與道別橫幅圖片已移除，指令自動完成也不再記錄。

## [2.1.2] - 2026-12-19

### Fixed

- 當公會或派系身分組同步無法讀取 Discord 玩家連結時，避免重複的主控台請求與警告紀錄。
- 移除 MediaWiki 摘要中的行內 HTML 標籤，避免標籤名稱外洩到回答中。

## [2.1.1] - 2026-12-16

### Added

- 每月排行榜回顧 (#59)。設定 `MONTHLY_RECAP_CHANNEL_ID`（也可在儀表板的 Discord bot 頁面設定），機器人會在每月一日發布上個月 Solaris、PvP 與遊玩時間排行榜的前三名和進步最多者，以及該月的副本挑戰次數與新的副本紀錄，並附上儀表板完整排行榜的連結。機器人每月在新的 `bot_monthly_leaderboards` 資料表（啟動時建立）中保存一份排行榜快照，因此第一次回顧會在開啟功能一個月後出現。需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#monthly-leaderboard-recap)。
- 升級未解決的健康警示 (#66)。伺服器健康警示若超過 `HEALTH_ALERT_ESCALATE_MINUTES`（預設 15；0 為關閉）仍未解除，會透過私訊向伺服器擁有者或 `HEALTH_ALERT_ESCALATE_USER_IDS` 發送一次，並附上警示連結；頻道中會留下說明通知了誰的訊息。警示解除時他們也會收到私訊，**Server health recovered** 貼文現在會將每個問題連結到其警示。重新啟動不會重複發送私訊，也不會遺忘此事。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-health-alerts)。
- 選擇聊天機器人頻道 (#57)。工作人員可在儀表板的 **Discord bot** 頁面（**Chatbot channels**，最多 25 個）或透過 `CHATBOT_CHANNEL_IDS` 選擇聊天機器人回應提及的頻道。在其他頻道提及機器人只會收到一則簡短回覆，列出該成員看得到的聊天機器人頻道，每 10 分鐘最多一次。儀表板的 Bot 頁面現在支援清單設定；若儀表板版本早於 2.1.1，機器人會略過這些設定，仍只能以環境變數設定。請參閱 [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#choosing-the-chatbot-channels)。
- 活動語音頻道 (#52)。設定 `EVENT_VOICE_CHANNELS=on` 後，Discord 活動分頁中的每個社群活動（儀表板會將已發布的活動放在那裡）都會取得以活動命名的語音頻道，於開始前 10 分鐘在 `EVENT_VOICE_CATEGORY_ID` 中開啟。活動結束後，最後一人離開 15 分鐘後頻道即移除；活動改名時頻道也會改名。啟動時會建立新資料表 `bot_event_voice_channels`。預設關閉；需要 `DATABASE_URL` 與管理頻道權限。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-voice-channels)。
- 封鎖申訴 (#54)。設定 `BAN_APPEAL_CHANNEL_ID` 後，以 `/moderation ban` 封鎖的成員會在封鎖前收到私訊，內含原因與 **Appeal** 按鈕。申訴會以卡片形式送到該工作人員頻道，內含封鎖資訊、警告點數與先前的申訴，並附一個討論串供討論。按下 **Accept and unban** 或 **Decline**（需要封鎖成員權限，按下時檢查）即結案，並以私訊告知成員結果。同一時間只能有一件待處理的申訴，被拒絕的成員可在 `BAN_APPEAL_COOLDOWN_DAYS` 天後（預設 30；0 表示決定為最終結果）再次申訴。啟動時會建立新資料表 `bot_appealable_bans` 和 `bot_ban_appeals`。預設關閉；需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ban-appeals)。
- 聊天機器人會記住對話 (#56)。10 分鐘內的後續問題會參考你先前的提問：問完「深層沙漠晚上有多冷？」後，再問「那極地低窪呢？」，會被當成關於極地低窪的問題回答，適用於頻道、討論串、私訊與遊戲聊天。使用過先前訊息的回答會附有 **Start fresh** 按鈕（僅限提問成員），輸入「start over」效果相同。伺服器成員現在也可依相同的存取規則透過私訊與機器人聊天（`CHATBOT_DMS`，預設開啟；這會加入 Discord 的非特權 Direct Messages gateway intent）。請參閱 [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#it-remembers-the-conversation)。
- 風暴私訊提醒 (#58)。風暴面板和 `/storm` 有 **DM reminders** 按鈕：選擇一或兩個時間（10 分鐘到 24 小時），機器人會在每次科里奧利風暴前依該時間私訊你，以你的 Discord 語言告知風暴抵達時間與深層沙漠清除時間。每場風暴的每個提醒只發送一次，即使重新啟動也一樣，`/notify` 的 Storm 開關可將其靜音。啟動時會建立新資料表 `bot_storm_reminders` 和 `bot_storm_reminder_claims`；需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#storm-reminders-by-dm)。
- 勿擾時段私訊（儀表板 #131）。成員的勿擾時段結束時，儀表板會將期間暫存的私訊合併成一則訊息發送，機器人會以成員的語言在專屬標題「Alerts from your quiet hours」下寫出，並附上變更勿擾時段的連結。
- 以你的語言呈現圖片 (#63)。`/level` 等級卡片與排行榜以執行指令成員的語言繪製，香料爆發警示地圖則使用伺服器語言，翻譯來源與機器人文字相同。機器人現在自帶 Noto 字型（`data/fonts/` 中約 10 MB），因此即使主機沒有這些字型，日文、韓文、中文、西里爾字母與帶重音符號的文字在機器人繪製的所有圖片中都能正確顯示。
- 切換已連結的角色 (#65)。開始使用新角色的成員可在連結面板按 **Switch Character**，輸入角色名稱並填入遊戲傳送給該角色的驗證碼：連結一步完成轉移，舊連結在驗證碼被接受前保持有效，身分組與玩家銀行仍屬於該成員。工作人員可在 `/userinfo` 的 **Link history** 中查看每位成員最新的連結變更（已連結、從一個角色切換到另一個、已解除連結），資料保存在新的 `bot_player_link_history` 資料表（啟動時建立，每位成員最多 25 筆）。
- 更清楚的 `/help` (#147)。指令現在分為 21 個更清楚的類別（原本龐大的 Community & World 清單拆分為 Your Character、Leaderboards、Market、Bank & Trading、Friends, Groups & Alerts、Voice & Music、Chatbot & Suggestions 和 Community Tools），列出所有子指令（先前缺少排行榜、音樂和語音子指令以及右鍵「應用程式」指令），每個指令都附簡短範例，`/help search:` 或 **Search** 按鈕可依名稱與說明搜尋指令。舊的 `community` 類別選項已移除；`/help` 改為開啟 General。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 圖片顯示於遊戲聊天 (#138)。附有圖片的訊息現在會以一行送達遊戲聊天，包含發布者與簡短註記：多張圖片會計數（`[Discord] Kenny: our base [3 images]`），GIF 顯示為 `[GIF]`，劇透圖片顯示為 `[spoiler image]`，Tenor、Giphy 或直接圖片連結則顯示為 `[GIF]` 或 `[image]`，而非縮短的連結。不會將任何圖片資料、附件連結或檔案名稱傳送到遊戲。請參閱 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#bot-and-discord-configuration)。
- 儀表板上的指令使用量 (#142)。機器人會統計每個斜線指令與右鍵選單指令每天的使用次數（新資料表 `bot_command_usage`，啟動時建立），並隨每五分鐘一次的工作人員統計傳送最近 30 天的資料：每個使用過的指令及其次數，以及沒有人使用的指令。儀表板的 **Discord bot** 頁面會在新的 **Command usage** 卡片中顯示。僅有次數，不含成員、頻道或選項資料。需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 儀表板上的指令回覆時間 (#146)。機器人會測量每個斜線指令與右鍵選單指令從開始執行到完成所花的時間，並隨每分鐘一次的儀表板回報傳送最近一小時的資料（整體與最常用的 15 個指令，含中位數、第 95 百分位數，以及一秒內完成的數量）。儀表板的 **Discord bot** 頁面會在新的 **Reply times** 卡片中顯示，並對照「95% 於一秒內回覆」的目標。僅有指令名稱與數字。請先更新儀表板：舊版儀表板會拒絕新欄位，機器人之後回報時會略過該欄位，直到重新啟動。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 給工作人員的當機報告 (#143)。設定 `CRASH_REPORT_CHANNEL_ID`（也可在儀表板的 Discord bot 頁面設定），當指令、按鈕、選單、表單或監聽器發生非預期錯誤時，會在該頻道發布簡短報告：發生位置、時間、錯誤內容與機器人本身的堆疊行。會排除成員資料（ID、名稱、選項值與訊息文字），重複的相同錯誤只會在第一則報告上更新次數而不另外發文，且每 10 分鐘最多送出五則新報告。留空即關閉。請參閱 [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#crash-reports-for-staff)。
- 以 `/crowd-alerts` 設定伺服器熱鬧與冷清提醒 (#137)。當在線玩家數降到你的「冷清」數字（適合加入）或達到「熱鬧」數字（通常代表有活動）時，可要求私訊通知。只有當人數跨越你的數字時才會通知，每天最多一次，`/crowd-alerts show` 與 `/crowd-alerts off` 可列出和移除你的提醒。啟動時會建立新資料表 `bot_crowd_alerts`；需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-busy-and-quiet-alerts-crowd-alerts)。
- 以 `/friends` 設定好友上線提醒 (#67)。用 `/friends add` 追蹤最多 20 位玩家，當其中有人登入遊戲時收到私訊，並附按鈕可將該好友靜音或暫停所有好友提醒。`/friends list` 顯示你追蹤的對象，`/friends alerts` 可暫停或恢復提醒。不想被追蹤的玩家可使用 `/friends hide`（其已連結角色將無法再被追蹤，現有追蹤會移除）；`/friends show` 可復原。儀表板的好友私訊開關會被遵循。需要 `DATABASE_URL`。
- 一個指令完成 AutoMod 設定 (#55)。`/moderation automod` 可立即建立或更新機器人的 Discord AutoMod 規則，不需重新啟動且不受 `AUTOMOD_RULES` 設定影響，也能顯示或刪除規則。其 `alert-channel` 選項會將 Discord 對每則遭封鎖訊息的警示（含成員與訊息內容）送到工作人員頻道，之後啟動時若 `AUTOMOD_ALERT_CHANNEL_ID` 為空，會保留該頻道。需要管理伺服器權限。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#discord-automod-rules)。
- 已知詐騙連結規則 (#55)。新的 AutoMod 規則會封鎖假冒 Discord 或 Steam 的連結（假 Nitro 禮物、仿冒登入頁面、「免費 Nitro」誘餌），且絕不會比對到真正的網址。預設開啟（`AUTOMOD_SCAM_LINKS`）；可用 `AUTOMOD_SCAM_LINK_WORDS` 新增自己的項目。
- 警告點數 (#53)。`/moderation warn` 給予 1 到 10 點；在 `WARN_WINDOW_DAYS` 內達到 `WARN_TIMEOUT_STEPS` 的某一級距（預設 3 點：一小時，5 點：一天，8 點：一週，以 30 天計）會自動禁言該成員，且絕不縮短較長的禁言。成員會收到私訊。`/moderation warnings` 顯示成員的紀錄，`/moderation unwarn` 撤銷警告。警告與撤銷會顯示在儀表板的成員紀錄中（儀表板 2.1.1）。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#warning-points)。
- 突襲模式 (#79)。`/moderation raid` 用一個指令開啟突襲模式：文字頻道啟用慢速模式（預設 30 秒）、暫停邀請，新成員暫時扣留待審。被扣留的成員不會取得已驗證身分組，若伺服器沒有該身分組則會被禁言。工作人員以 `/moderation raid action:admit` 逐一放行。`/moderation raid action:off` 可將一切復原。被扣留的成員會被放行（或由工作人員選擇踢出），突襲期間工作人員手動變更的內容會保留。重新啟動後突襲模式依然有效。可選的審核頻道會顯示扣留成員的即時卡片。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#raid-mode)。
- 公會身分組與頻道符合伺服器風格。公會身分組命名為 `🛡️・Sand Walkers`，並依公會名稱各自取得雙色漸層（低於加成等級 2 的伺服器為單色），置於 `───・🛡️ GUILDS・───` 分隔身分組下方並依 A–Z 排列：將分隔身分組拖到該區段應在的位置，身分組會跟著移動。公會聊天頻道命名為 `🛡️・sand-walkers`，依 A–Z 排列於機器人建立的 `༺・🛡️ GUILDS・༻` 類別（或你自己的 `GUILD_CHAT_CATEGORY_ID`）；不屬於任何類別的舊頻道會移入其中。機器人絕不重新命名或移動分隔身分組、類別或任何非它建立的項目，並保留工作人員手動挑選的顏色。新設定 `GUILD_ROLES_EMOJI`、`GUILD_ROLES_DIVIDER` 和 `GUILD_CHAT_CATEGORY_NAME`（設為 `none` 可各自關閉），以及啟動時建立的新資料表 `bot_guild_layout`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#how-the-guild-roles-look)。
- 公會聊天頻道 (#81)。設定 `GUILD_CHAT_CHANNELS=on`（搭配 `GUILD_ROLES=on`），每個遊戲內公會都會取得一個私人 Discord 頻道，透過公會身分組，只有其已連結成員看得到。公會的遊戲聊天會發布到該頻道，成員在其中的訊息也會傳回公會的遊戲聊天。頻道每 5 分鐘隨公會身分組一起建立、改名與移除，可選擇放在 `GUILD_CHAT_CATEGORY_ID`；`GUILD_CHAT_CHANNELS=remove` 會全部刪除。請參閱 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#guild-chat-channels)。
- 儀表板上的客服單對話紀錄 (#78)。客服單關閉時，對話紀錄會送到儀表板，封存貼文會附 **View transcript** 按鈕，而非附加文字檔。只有開單成員與工作人員能在那裡開啟，儀表板會依資料保留設定（`TICKET_TRANSCRIPT_RETENTION_DAYS`，預設 365 天）移除。若沒有儀表板（或版本早於 2.1.1），仍照舊附加檔案。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.1.1。啟動時新增 `tickets.transcript_url` 欄位。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#transcripts-on-the-dashboard)。
- 客服單類別工作人員身分組與回應計時器 (#77)。每種客服單類型（Account & Linking、Technical Support、Report a Player 等）可用 `TICKET_<TYPE>_ROLE_ID` 設定專屬工作人員身分組，否則使用 `TICKET_STAFF_ROLE_ID`：該身分組可看到此類型的客服單，且開單或 AI 客服單助手轉交時只會提及它。設定 `TICKET_WAIT_ALERT_MINUTES` 與 `TICKET_WAIT_ALERT_CHANNEL_ID` 後，等待超過該時間仍無工作人員回覆或認領的客服單，會在該頻道標示一次並顯示等待多久。啟動時建立新資料表 `bot_ticket_waits`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ticket-category-staff-roles-and-answer-timers)。
- 儲存音樂播放清單 (#75)。`/music playlist save` 以名稱儲存正在播放的歌曲與佇列，`/music playlist play` 之後可再次加入佇列，`/music playlist list` 和 `delete` 用於管理；每位成員最多 10 個。每個播放清單都有簡短分享碼，伺服器中任何人都能播放。播放清單遵循一般佇列規則（音樂頻道、佇列上限）。啟動時建立新資料表 `bot_music_playlists`。請參閱 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#saved-playlists)。
- DJ 身分組與投票跳過 (#76)。設定 `MUSIC_DJ_ROLE_ID`，擁有該身分組的成員可跳過、暫停、繼續播放任何歌曲並調整音量，也能像 Owner 身分組一樣清除佇列或停止播放。音樂頻道中的其他人可用 `/music skip` 或 **Skip** 按鈕投票跳過非自己點播的歌曲；半數聽眾同意即跳過。只計算音樂頻道中未關閉聲音的成員，每首歌重新投票。請參閱 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#dj-role-and-vote-skip)。
- 新帳號審核 (#80)。設定 `NEW_ACCOUNT_MIN_AGE_DAYS`，Discord 帳號年資低於該值的成員加入時會被扣留：取得受限身分組 `NEW_ACCOUNT_HOLD_ROLE_ID` 而非已驗證身分組，以其語言收到說明等待原因的私訊，並有一張附 **Approve** 與 **Kick** 按鈕的卡片送到 `NEW_ACCOUNT_REVIEW_CHANNEL_ID`。Approve 將受限身分組換成已驗證身分組（需要管理成員權限）；Kick 將其移出（需要踢出成員權限）。卡片會顯示由誰決定，或該成員已離開。扣留狀態在重新啟動後保留（啟動時建立新資料表 `bot_new_account_holds`）。預設關閉；需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#new-account-review)。
- 以 `/notify` 選擇私訊 (#85)。一個私人面板，每一種機器人私訊都有開關：基地維護費、市場與懸賞、提醒、風暴、活動與公會行動、好友與每週摘要。這些開關與儀表板通知設定中新的 Discord 私訊卡片相同（儀表板 2.1.1），任一處的變更兩邊都會顯示。儀表板發出的每則私訊現在都附 **Notification settings** 按鈕可開啟此面板。開啟某類型不會啟動你尚未設定的提醒（維護費私訊仍需 `/base alerts on`，市場私訊需設定價格提醒）。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#choose-your-dms-notify)。
- 派系身分組 (#71)。已連結的成員會依聲望較高的家族取得亞崔迪或哈肯能身分組，規則與派系進度條相同，聲望傾向反轉時會跟著變更。成員可用 `/factions role:Hide my faction role` 隱藏自己的身分組，工作人員用 `/roles factions` 開關此功能。預設關閉（`FACTION_ROLES`）；需要 `DATABASE_URL`、Discord Adapter、遊戲伺服器 API 和管理身分組權限。
- 公會身分組 (#70)。已連結角色加入遊戲內公會的成員會取得該公會的 Discord 身分組，隨公會與成員變動在 10 分鐘內自動建立、改名與移除。只有成員數至少達 `GUILD_ROLES_MIN_MEMBERS`（預設 3）的公會才有身分組。預設關閉：設定 `GUILD_ROLES=on`。工作人員可用 `/roles guilds` 為伺服器關閉此功能（刪除身分組）、變更最低人數或立即更新。只會處理機器人建立的身分組，遊戲伺服器中斷不會造成任何變更。啟動時建立新資料表 `bot_guild_roles` 和 `bot_guild_role_settings`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#guild-roles)。
- 以 `/market-watch` 設定市場價格提醒 (#74)。從 Discord 新增、列出和移除價格提醒：`/market-watch add` 監看某項物品（輸入時自動完成名稱），當其最低要價低於或等於、或高於或等於你的價格時私訊你。這些提醒就是你儀表板 Market planner 的監看清單，因此兩邊同步顯示。僅本人可見，並使用你的語言。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.1.1。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#market-price-alerts-market-watch)。
- 以 `/guild` 一覽你的公會 (#69)。查看哪些公會夥伴在線、公會銀行餘額、本週公會戰爭排名與接下來的公會行動，全部來自儀表板，因此與 Guild 頁面一致。僅本人可見，並使用你的語言。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.1.1。
- 以 `/daily` 查看每日連續登入 (#72)。查看你的每日連續登入紀錄（與儀表板 Daily streak 分頁相同），並一次將 Solaris 獎勵領入玩家銀行。在遊戲中遊玩的日子才算入連續天數；每天只發放一次，無論在 Discord 或網站領取。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.1.1。
- 以 `/trade` 進行玩家交易 (#68)。透過玩家銀行與另一位成員交換 Solaris 與物品：`/trade offer` 暫扣你這一方的內容並給你一組代碼（若指定 `partner` 會私訊給對方），`/trade answer code:` 顯示雙方內容，按下 **Confirm** 後暫扣你的部分，發起成員再透過私訊或 `/trade list` 接受或取消。雙方同意前不會有任何交換，取消或過期的交易會全數退回。這些就是儀表板本身的交易（儀表板 2.1.1），因此可在任一端完成。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#player-trades-trade)。
- 懸賞領取貼文 (#73)。設定 `BOUNTY_CLAIMS_CHANNEL_ID`，機器人會將每個已領取的懸賞發布到該頻道：由誰領取、目標是誰與報酬，並附懸賞看板連結。僅顯示角色名稱；絕不公開發布者，也不提及任何人。留空或設為 `off` 即關閉，頻道可從儀表板的 Discord bot 頁面設定。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、`DATABASE_URL` 和儀表板 2.1.1。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bounty-claimed-posts)。
- 排程慢速模式 (#107)。`/moderation slowmode-schedule` 可在指定日期的固定時段（例如週五和週六 19:00 到 23:00）為頻道開啟慢速模式，結束時恢復頻道原本的設定。時段可跨越午夜，每個排程有自己的時區（預設為 `SLOWMODE_SCHEDULE_TIME_ZONE` 或 UTC），每個伺服器最多 20 個。已經同樣慢速的頻道不予變更，工作人員在時段內的變更會保留，突襲模式開啟時排程暫停。需要管理頻道權限與 `DATABASE_URL`（啟動時建立新資料表 `bot_slowmode_schedules`）。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#scheduled-slow-mode)。
- `/userinfo` 中供工作人員查看的連結狀態 (#112)。執行 `/userinfo` 的工作人員會收到一張私人卡片，另外顯示該成員是否已連結、連結哪個角色（及其是否在線）、自何時起，以及 Console 最後一次確認連結的時間。其他人看到一般的公開卡片，不含角色名稱。連結時間在透過機器人接受驗證碼時記錄，因此較早的連結與儀表板連結顯示「Not recorded」。啟動時建立新資料表 `bot_player_link_records`（僅含 Discord 使用者 ID 與兩個時間）；需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#link-status-for-staff-userinfo)。
- 私訊關閉通知 (#116)。設定 `DM_FALLBACK_CHANNEL_ID`，當提醒、基地維護費警示、儀表板通知或已結案客服單紀錄因成員關閉私訊而無法送達時，機器人會在該頻道發一則安靜（`@silent`）提及，說明私訊無法送達以及如何開啟私訊。絕不重複私訊內容，每位成員每小時限一次，成員可用通知下方的 **Stop these notices** 或 `/notify` 中新的 **Channel notices** 開關關閉。需要 `DATABASE_URL`（啟動時建立新資料表 `bot_dm_fallbacks`）。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#notice-when-dms-are-closed)。
- 每日遊戲小提示 (#110)。設定 `DAILY_TIP_CHANNEL_ID`，機器人每天從自撰的遊戲指南（game-tips 和 resources）發布一則提示，若已設定指南論壇，會附上指南論壇貼文連結。60 天內不重複。`DAILY_TIP_TIME`（預設 12:00）與 `DAILY_TIP_TIME_ZONE`（預設 UTC）設定發布時間。需要 `DATABASE_URL`（啟動時建立新資料表 `bot_daily_tips`）。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#daily-game-tip)。
- 各頻道允許的連結 (#108)。`/moderation allowed-links`（需要管理頻道權限）設定某頻道及其討論串中可連結的網站。連往其他網站的訊息與編輯會被移除，附一則自動刪除的簡短通知，並連同原文記錄給工作人員。工作人員、擁有管理訊息權限的成員與 `ALLOWED_LINKS_EXEMPT_ROLE_IDS` 不受限；Discord 本身的連結一律允許。需要 `DATABASE_URL`（啟動時建立新資料表 `bot_link_rules`）。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#allowed-links-per-channel)。
- 已刪除與已編輯訊息紀錄 (#106)。工作人員可用 `/moderation message-log` 依類型（刪除、編輯或兩者）、成員、頻道或討論串，以及 UTC 日期範圍搜尋訊息封存，每頁五筆，最新在前。每筆結果顯示作者、頻道、時間、附件數量與被移除的文字，或編輯前後的文字及訊息連結；提及絕不發出通知。回覆僅本人可見，且只有工作人員身分組可使用。不列出機器人與 webhook 訊息。訊息保留期限依 `MESSAGE_ARCHIVE_RETENTION_DAYS`（預設不變：保留）。讀取現有封存資料表；需要 `DATABASE_URL`。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#deleted-and-edited-message-log)。
- `/lfg` 範本 (#103)。`/lfg template:` 會自動完成現成的組隊範本（Dungeon run、Deep Desert trip、PvP squad、Spice run），填入活動、名額、標題、備註與開放時間；成員另外填寫的內容會取代範本值。選擇範本時 `activity` 和 `spots` 現在為選填。工作人員以 `/server lfg-templates` 新增、變更、列出與移除伺服器範本，每個伺服器最多 25 個；移除現成範本會將其隱藏。需要 `DATABASE_URL`（啟動時建立新資料表 `bot_lfg_templates`）。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#group-templates)。
- 活動簽到 (#105)。設定 `EVENT_CHECK_IN_CHANNEL_ID`，當儀表板社群活動開始時，機器人會在該頻道發布 **Check in** 按鈕。已報名的成員在 30 分鐘內按下即標記為出席；儀表板出席清單顯示為 **Checked in**，管理員發放獎勵時會與其他出席者一起領取。未報名的成員會被告知且不計入。簽到結束後按鈕停用。需要 `DATABASE_URL`（啟動時建立新資料表 `bot_event_check_ins`）、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.1.1（新的 `GET /api/v1/bot/events/check-ins` 與 `POST /api/v1/bot/events/check-in`）。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-check-in)。
- 選擇要轉送的遊戲聊天 (#114)。`/server chat-relay` 讓擁有管理頻道權限的工作人員，依每個聊天橋接頻道選擇是否顯示遊戲的地圖聊天、是否顯示近距離聊天，以及在該頻道寫的訊息是否送入遊戲，因此頻道可以只顯示遊戲聊天而不發送，或只傳輸近距離聊天。變更立即生效，不需重新啟動；沒有人更改的頻道照舊轉送全部內容。需要 `DATABASE_URL`（啟動時建立新資料表 `bot_chat_relay_settings`）。請參閱 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#choosing-which-chats-each-channel-relays)。
- 向所有遊戲聊天發送工作人員廣播 (#139)。`/server broadcast` 可一次將一則工作人員訊息（顯示為 `[Staff] <text>`）送到每個已橋接地圖的遊戲聊天，用於重新啟動與活動。訊息會先預覽，同一位工作人員按下 **Send to game chat** 後才送出；每次廣播都記錄在新的 `bot_game_broadcasts` 資料表（啟動時建立）與稽核頻道，`/server broadcast action:history` 列出最新的紀錄。需要工作人員身分組、聊天橋接與 `DATABASE_URL`。請參閱 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#staff-broadcasts-to-every-game-chat)。
- 自動清理舊資料 (#144)。每天一次在離峰時段（`DATA_CLEANUP_HOUR`，預設 UTC 4:00，或 `off`），機器人會移除已結束超過 90 天的抽獎與已關閉的投票、超過 30 天的已關閉 `/lfg` 貼文，以及超過 365 天的工作人員廣播紀錄，讓資料庫保持精簡。每個保留期限都是一項設定（`DATA_CLEANUP_GIVEAWAYS_DAYS`、`DATA_CLEANUP_POLLS_DAYS`、`DATA_CLEANUP_LFG_DAYS`、`DATA_CLEANUP_BROADCASTS_DAYS`；0 表示永久保留）。仍在進行中的項目一律不動。啟動時建立新資料表 `bot_data_cleanup_runs`；需要 `DATABASE_URL`。請參閱 [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#automatic-cleanup-of-old-data)。
- 在 Discord 上查看你的賽季通行證 (#134)。`/season` 以你的語言私下顯示賽季通行證等級、點數與下一個獎勵，以及每個已解鎖獎勵（標示為已領取或可領取），並附按鈕在儀表板開啟完整進度。它讀取儀表板的賽季通行證（需要儀表板 2.1.1，`POST /api/v1/bot/season`），絕不代為領取；獎勵仍在儀表板領取。
- Discord 上的活動結果 (#135)。當工作人員在儀表板發布已結束活動的結果時，機器人會發布到活動頻道（或 `EVENT_RESULTS_CHANNEL_ID`；`off` 關閉）：附獎牌的名次、每筆 Solaris 獎金標示已支付或尚未支付、出席情況與工作人員備註、前三名頒獎台圖片，以及連往含照片的儀表板結果頁面的 **See the results** 按鈕。結果變更或獎金支付時會編輯貼文，若被刪除會重新發布。不提及任何人。需要 `DATABASE_URL` 和儀表板 2.1.1（`GET /api/v1/bot/events/results`）。
- 社群投票 (#104)。工作人員以 `/poll create` 舉行投票：2 到 10 個選項、最長 30 天後的截止時間，以及可選的投票資格身分組。每位成員一票，截止前可改投。貼文顯示即時結果，投票結束時機器人公布勝出者。結果也顯示在儀表板的 Community events 頁面（需要儀表板 2.1.1，`POST /api/v1/bot/polls`）。需要 `DATABASE_URL`。
- 選擇你的語言 (#115)。`/language` 設定 Arrakis Control 回覆你所用的語言，不受 Discord 語言設定影響，選 **Automatic** 則恢復跟隨 Discord。此選擇與儀表板的 **Language** 選單共用，任一處選擇兩邊都會變更，並用於回覆、翻譯與私訊。需要儀表板 2.1.1（`POST /api/v1/bot/language`、`GET /api/v1/bot/languages`）。
- 我在哪裡 (#113)。`/whereami` 私下顯示你自己角色的位置：最近的命名地點（哈迦盆地或極地低窪區域、含 PvP 或 PvE 的深層沙漠分區，或社交樞紐）、地圖、座標以及儀表板即時地圖連結。僅在你在線時或登出後 15 分鐘內可用，且僅限你自己的已連結角色。需要儀表板 2.1.1（`GET /api/v1/bot/whereami`）。
- 匯入播放清單 (#111)。`/music playlist import link:` 一次將整個 Spotify、Apple Music、Deezer、SoundCloud、Bandcamp 或 YouTube 播放清單或專輯（最多 200 首）以你自己的點播加入佇列。加入前會檢查每首 Spotify 與 Apple Music 歌曲是否有可播放的版本，找不到的歌曲會列出而不加入；超過佇列上限的歌曲會計數。請參閱 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#importing-a-playlist)。
- 尋找隊伍 (#51)。`/lfg` 發布副本、PvP、深層沙漠行程或採香料的組隊貼文，含名額、可選的身分組提及，以及加入、離開和關閉按鈕。貼文顯示已加入的人，額滿（提及隊伍一次）或時間到時關閉。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#find-a-group-lfg)。
- 抽獎參加條件與單一得獎者重抽 (#89)。`/giveaway start` 支援 `require_linked`、`min_level` 和 `required_role`，在貼文上顯示為 **Who can enter**；不符合資格的成員會私下得知缺少哪些條件，暫時無法查驗等級或連結的成員會被要求稍後再試，而不會直接放行。`/giveaway reroll id: winner:@member` 只替換該得獎者，保留其他人；每次重抽都記錄在新的 `bot_giveaway_rerolls` 資料表（含工作人員、被替換的得獎者與新得獎者），被替換的得獎者不會再被抽中。啟動時建立新欄位與資料表。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#giveaway-entry-rules-and-rerolls)。
- 小隊語音房範本 (#102)。擁有管理伺服器權限的工作人員挑選一個語音頻道，執行 `/voice templates action:Add or change channel: name: players:` 將其設為範本，例如 Duo (2)、Squad (4) 或 Raid (10)。加入的成員會取得以範本命名、已設好人數上限的臨時房間；與其他房間一樣空了就關閉，Reset Settings 會還原為範本的名稱與上限。每個伺服器最多 10 個，列在語音面板的 **Or pick a squad size** 下。需要先執行 `/voice setup`。請參閱 [guides/voice-rooms.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/voice-rooms.md#squad-room-templates)。
- 附快速入門按鈕的歡迎私訊 (#101)。新成員以其語言（儀表板語言，否則最後使用的 Discord 語言，再否則伺服器語言）收到私訊，附 **Link your character**、**Pick your roles** 和 **Start here** 按鈕。**Don't send welcome DMs to this account again** 會永久對該帳號關閉（重新加入的分身帳號不再打擾），可從同一則私訊復原。不會發給機器人、突襲模式扣留的成員，一天內也不會發兩次。需要 `DATABASE_URL`（啟動時建立新資料表 `bot_welcome_dms`）；`WELCOME_DM=off` 可關閉。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#welcome-dm)。
- 供監控的機器人指標 (#95)。每分鐘一次的儀表板回報現在也包含機器人啟動以來執行的指令數與指令錯誤數（僅總數）。儀表板 2.1.1 在其 Service status 頁面顯示最近 24 小時的指令、錯誤、gateway ping 與記憶體，並從 `/api/metrics`（受 `METRICS_TOKEN` 保護）提供給 Prometheus；機器人仍不開放任何連接埠。版本早於 2.1.1 的儀表板會拒絕這些總數，機器人會記錄一次並在回報時略過：請先更新儀表板。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bot-metrics-for-monitoring)。
- `/server status` 中的玩家圖表 (#90)。狀態卡片現在以圖表顯示過去七天每小時在線玩家數、當週尖峰與平均，以及以每位成員自己時區表示的三個最熱鬧時段。數據來自儀表板的玩家取樣，因此需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.1.1；沒有這些時卡片照舊顯示。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-status-player-chart)。
- 遊戲聊天中的風暴、深層沙漠清除與重新開機警告 (#92)。開啟遊戲聊天橋接後，每次風暴與重新開機提及也會同時在每個橋接地圖的遊戲聊天中發出，且絕不重複。`GAME_CHAT_WARNINGS` 可開關各類型（`storm`、`wipe`、`reboot`）；留空傳送全部三種，`off` 則不傳送。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#game-chat-warnings)。
- 輪換蜜罐頻道名稱。陷阱頻道每 8 小時改成隨機名稱（例如 `🍯・spice-lounge`），讓垃圾訊息工具無法靠名稱認出它。改名在固定時間進行（預設 UTC 午夜、08:00 和 16:00），重新啟動後仍照常，不需儲存資料。只變更名稱；頻道主題、權限與位置絕不更動。設定 `HONEYPOT_RENAME_HOURS`（0 到 168，預設 8；0 表示保留名稱）。需要陷阱頻道的管理頻道權限。請參閱 [guides/honeypot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/honeypot.md#options)。

## [2.1.0] - 2026-12-15

### 變更

- 聊天機器人優先依據伺服器規則回答 (#83)。關於本伺服器規則、設定與倍率的問題，會先依據伺服器自己的規則手冊（控制面板中的規則或內建規則）及其即時設定回答，之後才使用一般遊戲知識。規則會連同編號逐字引用，設定會顯示目前值與官方預設值，在控制面板上儲存的變更無須發布新版本即可在五分鐘內生效。請參閱 [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#server-rules-and-settings-first)。
- 機器人的每張圖片都有了描述 (#84)。機器人發布的每張圖片現在都附有供螢幕閱讀器使用的替代文字，圖表與地圖也包含其呈現的數字：線上玩家圖表包含峰值、平均值與最新人數，香料地圖包含香料田數量、大小與區域，`/server usage` 包含每項資源的最新值與峰值。原本沒有描述的版本橫幅與連結預覽中的圖片，現在也有了。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#image-descriptions)。
- 遊戲聊天中的 Discord 訊息更易讀 (#82)。從 Discord 轉發到遊戲的訊息不再顯示原始 ID 與標記：自訂表情符號顯示為 `:name:`，提及顯示暱稱、頻道名稱或身分組名稱，連結縮短為網站名稱，Discord 時間戳記轉換為 UTC 時間，格式符號會被移除。未附文字發布的圖片、檔案或貼圖現在會以 `[image]`、`[file]` 或 `[sticker: name]` 的形式傳到遊戲中，而不再被略過。請參閱 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md)。
- 伺服器清檔後讓 Discord 聊天重新進入遊戲。當遊戲伺服器清檔或重新安裝將橋接的聊天角色從遊戲資料庫中刪除時，遊戲聊天仍能傳到 Discord，但 Discord 訊息不再出現在遊戲中，而 RabbitMQ 仍會確認每次傳送，因此機器人這邊看起來一切正常。RabbitMQ 指南現在新增了 **Persona missing after a server wipe** 章節，說明如何確認此問題以及如何找到伺服器的新 ID。同時新增了 `guides/sql/restore-chat-persona.sql`，它會以原有的 ID 還原該角色，因此 RabbitMQ 使用者與機器人設定維持不變。該指令碼要麼全部變更，要麼完全不變更；如果最後遊戲本身的查詢找不到該角色，指令碼會自動復原。機器人的程式碼與設定皆未變動。請參閱 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe)。
- 每個指令與按鈕在發布前都會經過測試 (#62)。一項新測試會透過 Discord 替身，將每個斜線指令（包括每個子指令）、兩個 Apps 指令以及所有按鈕與選單傳送給真正的機器人，只要其中任何一個始終沒有回應、擲出錯誤或遭到拒絕，測試就會失敗。測試案例來自每個指令本身的註冊資訊，因此新指令會自動納入。可用 `npm run build && npm run smoke:interactions` 單獨執行。
- 未設定玩家綁定或工單時顯示明確訊息。當未設定 Discord Adapter 時，綁定面板的 **Link**、**Unlink** 與 **切換角色** 按鈕（以及綁定、驗證碼與藍圖表單）過去會以通用錯誤卡片失敗，並在控制面板上計為機器人錯誤；現在它們會說明角色綁定無法使用，請告知管理團隊。當缺少工單儲存空間（`DATABASE_URL`）時，工單的 **Close** 按鈕也是如此。此問題由新的互動測試發現。
- 啟動時占用的記憶體更少 (#61)。西班牙文、義大利文、日文、韓文、波蘭文、葡萄牙文、俄文、土耳其文與中文的翻譯現在於首次有人使用該語言時才讀取，內建的管理員遊戲目錄（物品、技能、載具、旅程等，約 2 MB）則在管理員指令或名稱查詢首次需要時才讀取。在載入全部指令的測試啟動中，機器人的 JavaScript 堆積從 42.1 MB 降至 36.1 MB（減少約 14%），常駐記憶體從約 154 MB 降至 145 MB（各執行六次取平均）；只使用英文、德文或法文的伺服器永遠不會載入其他目錄。回覆內容不變：全部 19,520 則測試語句在每種語言中的翻譯完全一致。Wiki 快照與論壇指南原本就只在首次需要時載入。
- 重新啟動後的音樂播放 (#60)。更新或重新啟動後，音樂播放器原本就會重新加入頻道，並從儲存的位置繼續播放儲存的歌曲及佇列中的其餘歌曲。現在它會先檢查音樂頻道中有誰：機器人離線期間離開的成員所點的歌曲會被移除（與運作時離開的規則相同）；如果儲存歌曲的點歌者都不在，就不會恢復播放，並清空儲存的佇列。請參閱 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md)。

## [2.0.34] - 2026-12-15

### Added

- 重新上線提醒。離線提醒之後，當帳號回來時機器人現在會再發一則私訊，說明離線多久，例如「**name** (@name) is back online after 1h 5m offline (since 9:12 PM).」。閒置與請勿打擾視為在線。只在該段離線期間已發出離線私訊後才發送，因此短暫掉線仍不會發任何訊息。預設開啟；設定新的 `PRESENCE_ALERT_BACK_ONLINE=false` 可只保留離線私訊。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)。

## [2.0.33] - 2026-12-15

### Added

- 離線提醒。將 `PRESENCE_ALERT_USER_IDS` 設為一個或多個 Discord 使用者 ID，當該帳號離線時機器人會發私訊，例如「**name** (@name) went offline 2 minutes ago.」。帳號須先持續離線 `PRESENCE_ALERT_OFFLINE_MINUTES`（預設 2）分鐘，因此快速重新連線不會發送任何訊息，且每段離線期間只發一則。`PRESENCE_ALERT_DM_USER_IDS` 指定收件者；留空則發給被監看的帳號本身。需要 `DISCORD_PRESENCE_INTENT=true`（沒有時機器人會在啟動時警告並保持靜默）。Discord 會將隱形成員顯示為離線，因此切換為隱形也會發送私訊。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)。

### Fixed

- egg 更新無法登入 Pterodactyl 時顯示明確原因。以往透過面板管理區的自動 egg 更新，無論出什麼問題都記錄「the panel refused the admin sign-in (500); check the admin user and password」。500 代表面板故障，而非密碼錯誤：Pterodactyl 1.x 在 reCAPTCHA 開啟（預設即開啟）時就會這樣回應。更新程式現在會讀取登入頁面，若 reCAPTCHA 開啟，會在送出密碼前停止，並提示到 Admin → Settings → Advanced 關閉它。其他失敗也會依實際情況命名：使用者名稱或密碼錯誤、工作階段遭拒、速率限制，或面板的伺服器錯誤（附面板的錯誤類型，與密碼無關）。請參閱 [guides/automatic-updates.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/automatic-updates.md)。

## [2.0.32] - 2026-12-14

### Added

- 與儀表板共用的請求 ID。機器人對儀表板的每次呼叫現在都帶有自己的請求 ID（`X-Request-ID`，例如 `bot-3f2a9c1e-…`），儀表板本來就會保留並記錄，因此可在兩邊主控台找到同一個失敗。呼叫失敗時，機器人的紀錄行會列出該 ID（正式環境亦同），`/server event-attendance`、`/bank`、`/bounty`、活動報名按鈕與基地匯入的私人錯誤回覆結尾會附一行小字「Request id」供工作人員搜尋。儀表板自行說明原因的拒絕維持不變。無新設定；適用所有儀表板版本（舊版會忽略該標頭）。請參閱 [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#tracing-a-dashboard-call)。
- 來自儀表板規則手冊的規則。規則頻道貼文現在依管理員在儀表板新的 **Admin → Rule book** 頁面（儀表板 2.0.43）編輯的規則手冊產生：前言、每個編號章節與規則、執行步驟、直接永久封鎖的違規行為以及結語。在儀表板儲存後約 15 秒內傳到 Discord，機器人也每 5 分鐘檢查一次。只編輯文字有變更的貼文部分，較短的規則手冊不再需要的部分會刪除。在規則手冊第一次儲存前，或使用舊版儀表板時，機器人仍發布內建規則。
- 規則變更通知。當管理員儲存規則手冊並勾選 **Post a change notice** 時，機器人會在規則下方發一則「Rules updated」訊息，含管理員的摘要與變更的規則編號（例如「Changed rule 3.2」），不提及任何人，並移除先前的通知。

- 儀表板公告上的連結按鈕。在儀表板 **Discord bot** 頁面撰寫的公告現在最多可帶五個連結按鈕（各有自己的文字與 `https://` 連結），機器人會在公告文字下方排成一列可點擊按鈕，而非直接貼出原始連結。沒有按鈕的公告外觀不變。需要儀表板 2.0.43；無新設定。請參閱 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。

- 儀表板公告的翻譯按鈕。從儀表板 **Discord bot** 頁面發送的公告結尾現在附有 **Translate** 按鈕。任何按下的成員都會收到以其 Discord 語言翻譯的私人公告副本，由機器人自己的 AI 模型（`CHATBOT_AI`）翻譯。每種語言的譯文會保留，因此無論多少成員按下，模型每種語言只需處理一次。沒有模型時，成員會改收到 Google 翻譯連結。工作人員可用儀表板上的新核取方塊不附按鈕（儀表板 2.0.43）；舊版儀表板發出的公告會附按鈕。無新設定。

- 排程抽獎。`/giveaway start` 新增 `starts:` 選項，工作人員可預先設定抽獎，例如 12 月 18 到 24 日每天一場的聖誕抽獎週。可填延遲時間如 `2d`，或東部時間日期如 `12-18 6pm`，最長 60 天後。機器人會在開始時間的 30 秒內發布各抽獎，之後依其 `duration:` 進行，並照常在抽獎頻道公布得獎者。`/giveaway list` 顯示排程中抽獎及開始時間，`/giveaway end` 可取消尚未發布的抽獎。啟動時新增兩個欄位；無新設定。

- 倒數日曆最後一道門提醒。12 月 24 日機器人會私訊每位至少開過一道倒數日曆門的成員：最後一道門於東部時間午夜開啟（以成員自己的時間與語言顯示），並附日曆連結。由儀表板決定收件者（成員可在日曆下方關閉），機器人每人只發一次。需要儀表板 2.0.43；無新設定。

- `/moderation unban`。解除封鎖現在與封鎖的運作方式相同：工作人員挑選成員（或貼上使用者 ID），機器人同時解除 Discord 封鎖與已連結角色的遊戲封鎖。先解除遊戲封鎖，因此 Discord 稽核紀錄中的解封原因結尾會註明遊戲內結果（例如「game ban lifted (player 42)」），儀表板也像其他解封一樣顯示在成員紀錄上。沒有已連結角色的成員只解除 Discord 封鎖；若 Console 拒絕，Discord 解封仍會完成，並提示工作人員執行 `/player actions unban`。無新設定。

- 風暴倒數統計計數器。在 `STAT_COUNTERS` 中加入 `storm`，即可建立一個鎖定的語音頻道倒數下一場科里奧利風暴，例如「🌪️ Storm in 2d 5h」（Communinet 警告發出後顯示 ⚠️）。風暴形成時改為倒數深層沙漠清除（「🔴 Deep Desert wipe in 3h 20m」），之後六小時顯示「🟢 Deep Desert reset」。時間依據與 `/storm` 相同：遊戲主控台的週期，否則為 `STORM_FALLBACK_SCHEDULE`。超過一天以整點、一天內以 10 分鐘為單位，因此不超出 Discord 的改名限制。

- 交易價格面板顯示價格變動。十個上架最多的物品現在各顯示 ▲ 或 ▼，以及其最低要價自昨天（東部時間前一天最後一次讀數）以來變動的 Solari。沒有昨日價格或價格相同的物品不顯示箭頭。機器人在啟動時建立的新資料表 `bot_trade_prices` 中保留八天的每日價格；沒有 `DATABASE_URL` 時只在執行期間記住。無新設定。

- 香料提醒勿擾時段。設定 `SPICE_ALERT_QUIET_HOURS`（東部時間，例如 `23:00-07:00`），夜間停止香料田提及。勿擾時段結束時，機器人發一則不提及任何人的摘要，列出夜間爆發的香料田及其分區、大小與地圖。留空則任何時段照常提及。

- 會到期的置頂備忘。`/sticky set` 新增可選的 `ends:` 選項（延遲時間如 `3d`，或東部時間日期如 `12-31 6pm`，最長一年後）。到期時機器人移除備忘並刪除其最後一份副本；機器人關閉期間到期的備忘會在下次啟動時移除。`ends:never` 取消結束日期，`/sticky list` 顯示各備忘的結束時間。啟動時新增 `ends_at` 欄位；無新設定。

- 更新說明討論串的標籤。在論壇更新頻道中，更新說明討論串現在也會依更新標題加上 **Hotfix**、**Update** 或 **Chapter** 標籤（與 **Patch notes** 或 **Test client** 並列），方便成員篩選。機器人會建立標籤（需要管理頻道權限），並在下次啟動時為先前發布的討論串加標籤，保留工作人員自行新增的標籤。無新設定。

- 每次啟動後檢查重複討論串。機器人啟動約 10 分鐘後會自行尋找重複的討論串，方式與控制面板的 **Duplicate Threads** 按鈕相同。找到重複時，在機器人控制頻道發一則摘要並附 **Review duplicates** 按鈕；工作人員按下 **Remove N duplicates** 之前不會刪除任何東西。沒找到則不發文。需要 `BOT_CONTROL_CHANNEL_ID`；無新設定。

- Ko-fi 贊助者身分組。設定 `KOFI_SUPPORTER_ROLE_ID`，在 Ko-fi 支持伺服器、已連結 Discord 帳號且公開付款的成員會取得該身分組，並收到感謝私訊。私訊附 **Remove supporter role** 按鈕：按下會移除身分組，機器人不再重新給予。私人付款與測試付款一律不給。啟動時新增資料表 `bot_supporter_role_optouts`。需要位階高於該身分組的管理身分組權限。

- 每週回顧中的銀行與懸賞。每週結果頻道（`WEEKLY_RECAP_CHANNEL_ID`）另外發布 **Weekly bank and bounties** 貼文：上週的存款與提款及約略的 Solari 流動量、最大單筆存款與提款，以及已領取與支付的懸賞。金額經四捨五入（例如 1.5M），不公開任何人名。僅在儀表板銀行開啟時（儀表板 2.0.43）；無新設定。

### Changed

- 每個 pull request 都檢查機器人 API 契約。新的 Bot API Contract 工作流程會在每個 pull request 及推送到 `main` 時，針對 `tests/fixtures/bot-api/` 中的共用範例執行機器人的儀表板 API 契約測試與儀表板本身的契約測試。儀表板以其 `main` 分支測試，或以帶有相同範例的開啟中儀表板 pull request 的最新提交測試，因此若機器人路由請求或回應的變更是儀表板無法處理的，現在機器人與儀表板兩邊都會失敗。兩項測試約一分鐘完成，此檢查不列為必要檢查，因此儀表板儲存庫中等待中的變更絕不會擋住無關的機器人 pull request。無設定變更。

### Fixed

- 遊戲指南標頭重新改為純 YAML。含冒號的標題（例如「Early and midgame build (Hagga Basin): melee and ranged setups」）會加上引號，有多個來源的指南會以清單列出，讓編輯器與文件網站無需修正即可讀取標頭。機器人可讀取新舊兩種格式，不會重新發文，且現在有測試檢查每個指南標頭。
- 操作指南不再要求成員按 **Verify** 並解驗證碼，該步驟自 2.0.31 起已移除。_Start here_ 現在說明加入時（或在 Discord 規則畫面接受時）即自動取得存取權，_Sign in to the dashboard_ 說明身分組缺少時該怎麼做，速查表移除 Verify 按鈕。機器人會在下次啟動時編輯這三篇指南貼文。

## [2.0.31] - 2026-12-14

### 新增

- 貼文和訊息連結預覽。有人發布本伺服器中某個貼文的連結時，機器人會回覆一張介紹該貼文的卡片：名稱、頻道、發起人、標籤、帶第一張圖片的首帖、訊息數和成員數，以及 **Open thread** 按鈕。員工發布本伺服器中某條訊息的連結時，機器人會把這條訊息作為面板重新發布，附帶作者、時間、正文、圖片和 **Jump to message** 按鈕。只有當所有能看到該頻道的人都已經能閱讀被連結的貼文或訊息時才會顯示預覽，因此員工專用內容絕不會洩露到公開頻道，回覆也從不提及任何人。`LINK_PREVIEW_THREADS`（預設 `everyone`）和 `LINK_PREVIEW_MESSAGES`（預設 `staff`）分別選擇誰可以觸發（`everyone`、`staff`、`owner` 或 `off`）；Pterodactyl egg 包含這兩個設定。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 清理重複貼文。機器人控制中心新增 **Duplicate Threads** 按鈕，它會找出機器人在同一頻道中發布了兩次的貼文（例如補丁說明帖或指南帖），並在不做任何更改的情況下私下列出。原帖以及被某個功能儲存為自己貼文的貼文始終保留。隨後 **Remove N duplicates** 按鈕只刪除除機器人外無人發言或回應過的副本；成員用過的副本會列出，由員工手動處理。僅限所有者和 Owner 身分組，每次按下都會記錄到活動日誌。
- 從儀表板瀏覽資料庫。儀表板的所有者現在可以在儀表板新的 **Owner > Database** 頁面上檢視機器人的 PostgreSQL 表：每個表的大小和列，以及按頁顯示的行，可按任意列排序並按文字篩選。機器人從儀表板獲取每個請求，並在幾秒內以只讀方式從自己的資料庫作答，因此儀表板從不連線 PostgreSQL，機器人也仍然不開放任何埠。密碼、權杖和其他機密列從不傳送。需要 `DATABASE_URL`、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.40；沒有新設定。參見 [guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md)。
- 從儀表板暫停模組。管理員現在可以在儀表板新的 **Discord bot** 頁面上暫停或恢復聊天機器人、工單助手、社群 XP、建議助手、點歌頻道和蜜罐，無需重啟機器人。機器人每 15 秒檢查一次更改，因此開關會在這段時間內生效；它還會把最近的開關狀態記在資料庫中，所以在儀表板宕機時重啟也會保留它們。暫停的模組會保留設定和資料；斜槓命令照常工作。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.40；使用舊版儀表板時，所有模組照常執行。
- 從儀表板管理面板、公告和頻道設定。儀表板的 **Discord bot** 頁面現在可以重新整理機器人的任意麵板（或全部），在文字頻道或公告頻道中以面板形式發布公告並可選提及一個身分組，重啟機器人（僅所有者），以及透過頻道和身分組選擇器更改機器人發帖的位置和使用的身分組。第一個分片會在 15 秒內領取每個任務，只執行一次並報告結果；公告只提及員工選擇的身分組。頻道和身分組的選擇儲存在機器人的資料庫中，並在機器人下次啟動時取代環境變數的值，因此環境變數仍是預設值，頁面上的 **Default** 會恢復到它。員工身分組、機器人控制頻道和審計頻道只能在環境變數中更改，任何身分組設定都不能指向擁有稽核或管理許可權的身分組。機器人會在啟動一分鐘後以及每五分鐘把頻道、身分組和麵板列表（僅名稱和 ID）傳送給儀表板。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、用於設定的 `DATABASE_URL` 和儀表板 2.0.40。
- 服務條款和隱私政策。機器人的條款和隱私政策現在位於儀表板（儀表板 2.0.40）的 `/terms` 和 `/privacy-policy`，依據機器人和儀表板實際儲存的內容編寫：訊息日誌、聊天機器人學習的內容和 `/chat optout`、等級、工單、申請、舉報及其他功能。設定了 `DASHBOARD_URL` 時，`/info` 會在新的 **Legal** 部分顯示這兩個連結。若要在機器人的 Discord 應用介紹頁上顯示它們，請在 Discord Developer Portal 的 **General Information** 下設定這兩個地址；參見 [guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md)。
- 伺服器設定面板。設定 `SERVER_SETTINGS_CHANNEL_ID` 後，機器人會在那裡保留一個貼文，介紹如何連線、PvP 規則、伺服器倍率以及一行關於模組的說明。PvP 模式、伺服器瀏覽器中的名稱和倍率（每個屬於倍數、速率或產量的實時設定，旁邊附遊戲預設值）來自儀表板的實時伺服器設定，其他設定來自伺服器資訊面板，重啟和 Deep Desert 清圖時間來自 `REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY`，因此無需重複輸入。`SERVER_SETTINGS_SERVER_NAME`、`SERVER_SETTINGS_CONNECT_NOTE`（例如密碼提示）和 `SERVER_SETTINGS_MODS_NOTE` 可加入所有者自己的話。它與伺服器資訊面板一起每 5 分鐘重新整理一次，只有內容變化時才會編輯。Pterodactyl egg 包含新設定；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 交易行情面板。設定 `TRADE_RATES_CHANNEL_ID` 後，機器人會在那裡保留一個實時貼文：CHOAM Exchange 的有效掛單、在售物品和回購率，掛單最多的十件物品及其最低要價、庫存和回購價，以及如何用 `/market` 和 `/market-history` 查詢其他物品的價格。它每 `TRADE_RATES_REFRESH_MINUTES` 分鐘（預設 15）使用與 `/market` 相同的只讀 Console 呼叫讀取市場，只有價格變化時才編輯貼文。Pterodactyl egg 包含新設定。
- Ko-fi 感謝帖。由於儀表板 2.0.40 會接收 Ko-fi 的 webhook，機器人會在大約一分鐘內在 Discord 中感謝每一位 Ko-fi 支持者：名字（如果對方在 Ko-fi 上繫結了 Discord，則為不會通知的提及）、金額、所做的事（打賞、帶等級的新會員或續費會員、委託或商店訂單）、留言，以及附捐贈連結的本月總額。私密付款會以匿名方式致謝且不顯示留言，Ko-fi 的測試付款會標記為測試。貼文發到 `DONATION_ANNOUNCE_CHANNEL_ID`，為空時發到捐贈面板所在頻道（`off` 關閉）；每筆付款只發布一次，即使經過重啟也是如此。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和 `DATABASE_URL`；Pterodactyl egg 包含此設定。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 置底便籤。員工可以用新的 `/sticky` 命令（管理訊息）在任意文字頻道底部保留一條簡短便籤：成員在那裡發言後，機器人會把便籤重新發到底部並刪除舊副本。`/sticky set` 可使用常見頻道（general、introductions、in-game chat、off-topic、bot commands、Deep Desert、PvP、PvE、faction talk、guild politics、alliances、war room、community events）的現成文字，也可使用你自己的文字，`{#channel-name}` 會按名稱連結頻道。為避免刷屏和 Discord 的速率限制，便籤只會在一定數量的成員訊息之後（預設 4 條，可用 `after` 更改）、頻道安靜下來時移動，且每個頻道每分鐘最多一次；機器人和轉發的遊戲聊天從不計入。`/sticky setup` 會一次性把現成便籤放進每個名稱相符的頻道（例如 `💬・general` 或 `🏜️・deep-desert`），`/sticky remove`、`/sticky list` 和 `/sticky refresh` 用於管理。需要 `DATABASE_URL`。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 封禁同步到遊戲伺服器。`/moderation ban` 現在會按照社群規則，同時在遊戲伺服器上封禁該成員繫結的 Dune: Awakening 角色。它在 Discord 封禁之前透過玩家繫結查詢角色，在 Discord 上封禁，然後傳送一次遊戲伺服器的帳號封禁。結果卡片會說明封禁了哪個角色、該成員沒有繫結角色，或者在無法傳送遊戲封禁時，員工可以執行哪個 `/ban-player` 命令來完成封禁。無論哪種情況，Discord 封禁都有效。解封仍需分別進行（Discord 自帶的解封和 `/unban-player`）。

### 變更

- 成員自動透過驗證。"Verify Your Membership" 驗證碼面板已移除：每個人一加入，或者在伺服器使用 Discord 規則介面時一接受規則，就會獲得已驗證身分組（`VERIFIED_MEMBER_ROLE_ID`）。啟動時，機器人還會把該身分組授予從未按過按鈕的現有成員，並從 `VERIFY_CHANNEL_ID` 刪除舊的驗證碼面板。機器人需要 **管理身分組** 許可權，以及一個高於已驗證身分組的身分組。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 帶地圖的香料提醒。新香料田提醒現在是一張附有 Deep Desert 圖片的卡片：每個出現新香料田的分割槽都會在整張地圖上高亮，旁邊是最豐富分割槽及其相鄰分割槽的特寫。卡片會寫明分割槽、香料田大小、位於 PvP 還是 PvE 區域、發現時間，多處同時出現時列出所有新香料田，並在設定了 `DASHBOARD_URL` 時新增通往儀表板 Deep Desert 地圖的 **Live map** 按鈕。機器人現在需要在香料提醒頻道擁有附加檔案許可權。
- 更豐富的風暴和重啟警告。Coriolis 風暴和伺服器重啟提醒現在是卡片，包含橫幅、帶倒計時的完整日期和時間、Deep Desert 清圖時間、到來前需要做的事以及提醒按鈕。週二的清圖重啟使用風暴插畫和紅色卡片。
- 舊警告停止倒計時。風暴到來或重啟完成後，機器人會把警告改成帶固定時間的過去時（"The Coriolis storm arrived Sunday, December 6, 11:00 PM"），因此一週前的警告不會再顯示成"7 天前到來"。舊版本留下的純文字警告也會在下次啟動時以同樣方式修正。
- 統計計數器不計入機器人。`members`、`goal` 和 `online` 計數器現在只統計真人：機器人在啟動後讀取一次伺服器成員列表，並透過加入和離開事件保持更新。
- 成員目標進度條。`goal` 計數器現在顯示伺服器離目標還有多遠，例如 "📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50"。進度條有 10 格，只有達到目標時才會填滿，因此幾乎不會增加改名次數。
- 線上、閒置、請勿打擾和離線。啟用新的 `DISCORD_PRESENCE_INTENT=true` 後，`online` 計數器會顯示 "🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30"，而不是一個總數。設定前請先在 Discord Developer Portal 中開啟 **Presence Intent**，否則 Discord 會拒絕機器人登入；它預設關閉，Pterodactyl egg 包含此設定。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 更大、更新的常見問題。常見問題現在涵蓋機器人和網站在最近幾個版本中新增的內容：重啟和 Deep Desert 清圖時間及提醒按鈕、為什麼要繫結帳號、玩家設定及其變更通知、玩家銀行和懸賞、`/market` 和 `/market-history`、排行榜和每週競賽、等級和成就、活動獎勵、玩家舉報、Translate、`/chat` 以及其他實用命令。它會連結新的伺服器設定和交易行情頻道。由於一條 Discord 訊息已放不下，它現在分為三個貼文；現有貼文會就地編輯，另外兩個會在下次啟動或面板重新整理時新增在其下方。聊天機器人也會根據新內容作答。
- 更清晰的伺服器資訊面板。原來佔滿螢幕、約 3,000 個字元的一行 Landsraad 設定，現在作為可複製的 `crimson-skies-landsraad.ini` 檔案，放在一鍵指令碼（仍會自動為你新增）旁邊。兩條訊息之間出現的通用 "Arrakis Control / Response" 橫幅已移除。
- 彩色標註的設定變更。**Player settings updated** 貼文現在用按檔案和分節分組的 `diff` 程式碼區塊顯示變更內容，而不是圖示列表：要新增的行為綠色 `+`，要刪除的行為紅色 `-`（更改的值先顯示舊行，再顯示新行）。
- 更簡潔的捐贈面板。"Support the server" 貼文使用自己的暖色橫幅，不再借用歡迎圖片；只保留一個標題，不再用大字重複橫幅標題；可選說明以小字顯示；Ko-fi 連結和 **Donate on Ko-fi** 按鈕並排放在一行。感謝語移到小號頁尾。已發布的面板會在下次啟動或面板重新整理時就地編輯。
- 更多面板圖片。稽核（封禁、踢出、禁言、批次刪除）、`/help`、工單和工單存檔、員工申請稽核、備份和系統還原、伺服器、玩家和更新操作、玩家繫結、`/userinfo`、`/services`、`/reload`、`/storm`、`/advent`、`/roadmap`、`/changelog`、`/achievements` 和 Hall of Fame 現在顯示為該功能製作的橫幅，而不是通用的 "Arrakis Control / Response" 圖片，`/advent`、`/roadmap`、`/changelog` 和 `/achievements` 現在每次回覆都會顯示橫幅。`data/images/` 中新增了八張背景圖（achievements、advent、giveaway、help、moderation、roadmap、support、updates）。
- 詳細的社群規則。規則頻道的貼文被改寫為完整的 Crimson Skies 規則手冊，分三條訊息：引言和簡要版，然後是十個編號章節（尊重與行為、聊天與內容、語音與活動、交易與市場、公會與 Landsraad、PvE 區域、Deep Desert PvP、作弊與漏洞、帳號與安全、員工、舉報與申訴），其中的規則都有編號，員工可以引用（"rule 8.2"），還有從提醒到永久封禁的處罰階梯、直接永久封禁的違規列表以及申訴期限。設定了 `DASHBOARD_URL` 時，還會連結服務條款和隱私政策。舊的規則貼文會被編輯為第一條訊息，另外兩條會在下次啟動或面板重新整理時發在其後；之後的啟動只在文字變化時編輯訊息。措辭、處罰和申訴期限位於 `src/modules/community/rules/rulesCatalog.ts`。
- 橫幅放進卡片內部。以前在卡片上方單獨框中顯示橫幅的回覆，現在把橫幅放在卡片本身的頂部，使用卡片的顏色，每個橫幅上的標題文字也垂直居中。
- Sapphire Framework 6。機器人現在執行在 Sapphire Framework 6.0.0 上，它只以 ES 模組形式發布並需要 Node.js 24，因此機器人本身現在也是 ES 模組（`package.json` 中的 `"type": "module"`）。對伺服器所有者來說沒有任何變化：啟動命令（`node dist/src/index.js`）、設定和 Pterodactyl egg 保持不變，而 Node.js 24 本來就是必需的。執行分支版本的人請注意，本地匯入現在以 `.js` 結尾，`__dirname` 已替換為 `import.meta.dirname`。

### 修復

- `/moderation purge` 在批次刪除後不再報錯。它的回覆以前是一條普通頻道訊息，因此批次刪除會把它和其他訊息一起刪掉，機器人隨後在嘗試顯示結果時因 "Unknown Message" 而失敗。現在回覆只對執行命令的員工可見，因此不會被刪除，摘要會如期顯示。無法顯示摘要時也不再被記錄為批次刪除失敗。

## [2.0.30] - 2026-12-13

### 新增

- 身分組面板自行搭建。擁有管理身分組許可權的員工現在可以用 `/roles add role:<role> group:<name>`（可選表情符號和說明）把任意身分組放到面板上，用 `/roles remove` 移除，用 `/roles list` 檢視面板內容，用 `/roles refresh` 重建，全程無需編輯設定或重啟。面板為每個分組顯示一個選單（內建的 `ROLE_*_ID` 身分組保留 Playstyle、Factions 和 Notifications 分組），因此在一個分組中選擇身分組不會再影響其他分組，另外還有 **My roles** 和 **Clear all roles** 按鈕。選單顯示每個身分組當前的 Discord 名稱，面板身分組被改名或刪除後幾秒內面板會自動更新。擁有稽核或管理許可權的身分組、員工身分組、由機器人管理的身分組以及高於機器人自身身分組的身分組永遠不會出現。從 Discord 更改面板需要 `DATABASE_URL`；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 大幅擴充套件的機器人控制面板。控制中心（`BOT_CONTROL_CHANNEL_ID`）現在顯示實時統計：機器人版本、執行時間、延遲、分片、成員、記憶體、事件迴圈延遲、資料庫狀態，以及遊戲伺服器的狀態、人數、CPU、記憶體、磁碟和健康問題。分片 0 每 5 分鐘更新一次而無需重新上傳橫幅，**Refresh Stats** 可立即更新。新按鈕：**Diagnostics**、**Community Stats**（工單、申請、建議、抽獎、等級、訊息、語音房間、提醒、蜜罐）、**Server Status**、**Services**、**Health Check**（立即執行員工健康警報檢查）、**Backups**、**Create Backup**，以及帶確認步驟的 **Start Server**、**Restart Server** 和 **Stop Server**，另有 **Refresh one panel** 選單。它仍僅限伺服器所有者和 Owner 身分組，每次按下都會檢查；回覆是私密的，並記錄到活動日誌。遊戲伺服器按鈕僅在配置了 Console 時出現。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 捐贈面板。設定 `DONATION_PANEL_CHANNEL_ID` 後，機器人會在該頻道保留一個 "Support the Server!" 貼文：一段簡短的感謝說明，解釋捐贈是自願的並幫助伺服器持續執行，外加 Ko-fi 連結和 **Donate on Ko-fi** 按鈕。和其他面板一樣，它會在重啟和所有者重新整理面板時就地編輯，絕不會重複發布，並需要 `DATABASE_URL`。`DONATION_URL` 可更改連結的頁面（僅限 https，預設 https://ko-fi.com/realxkenny）。Pterodactyl egg 包含這兩個設定；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Import Base 面板。設定 `BASE_IMPORT_PANEL_CHANNEL_ID` 後，成員會看到 **Import Base** 按鈕：上傳基地下載或基地備份（.json），它會在其繫結的角色中重建為基地備份，可直接用遊戲內的基地備份工具放置。這項工作由儀表板完成，方式與其 **Base Backups** 頁面完全相同（相同的已學習部件，儲物箱以空的狀態放置，不復制物品），Discord 和網站共用每位成員每天三次的匯入次數。所有回覆都是私密的。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.39 或更高版本；Pterodactyl egg 包含此設定。

## [2.0.29] - 2026-12-12

### 變更

- 機器人更新日誌無需任何人合併即可在儀表板上線。Dashboard Changelog Sync 工作流程仍會在每次發布後開啟包含新更新日誌的儀表板拉取請求，現在還會等待儀表板的檢查，並在所有檢查透過且只更改了更新日誌及其兩個測試時進行 squash 合併。檢查失敗時拉取請求會保持開啟，留給人處理，重新執行工作流程會再次接手。在儀表板 2.0.37 下，儀表板會在大約五分鐘內提供合併後的更新日誌，因此機器人無需等待儀表板發布即可在 Discord 中發布公告。如需改回手動合併，請將倉庫變數 `DASHBOARD_CHANGELOG_AUTO_MERGE` 設為 `false`；參見 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。

## [2.0.28] - 2026-12-12

### 新增

- 公會戰記分板。設定了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，`/leaderboard pvp` 和實時 PvP 貼文現在還會顯示來自儀表板的本週公會對戰排名：按 PvP 擊殺數排名前五的公會及其死亡數、K/D 和各公會的頭號戰士，三組最大的宿敵（兩個公會之間雙向的擊殺數），以及上週的頂尖公會。每週結果頻道（`WEEKLY_RECAP_CHANNEL_ID`）每週會收到一條公會戰結果帖。需要儀表板 2.0.36；舊版儀表板只是不顯示公會部分。
- Discord 中的玩家銀行。`/bank balance` 顯示你在儀表板玩家銀行中存放的 Solaris、物品和最近的轉移，`/bank withdraw solaris` 和 `/bank withdraw item` 會在你離線時把 Solaris 或物品轉到你的角色，下次登入即可領取。轉移由儀表板按與銀行頁面相同的規則完成，因此絕不會重複傳送。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 以及開啟了銀行的儀表板（儀表板 2.0.36）。回覆是私密的。
- 機器人更新日誌自動送達儀表板。每次機器人發布後，新的 Dashboard Changelog Sync 工作流程會開啟一個儀表板拉取請求：把更新日誌複製到儀表板的 `docs/changelog/bot.md`（發布公告讀取的檔案），用儀表板的 Prettier 格式化，並用新的 `scripts/update-dashboard-changelog-tests.mjs` 把儀表板的兩個機器人更新日誌測試移到新版本。它用儀表板自己的機器人更新日誌檢查來驗證結果，從不合並，並跳過已有同步拉取請求的版本。它需要一個 `DASHBOARD_CHANGELOG_TOKEN` 倉庫金鑰（為儀表板倉庫建立的細粒度權杖，Contents 和 Pull requests 設為讀寫）；參見 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。
- 共享的遊戲聊天示例。`tests/fixtures/chat-map/` 與儀表板的副本逐位元組相同，包含精確的 `chat.map` 訊息正文、橋接必須接受或拒絕的訊息，以及 Discord 轉發行和儀表板從中讀回的內容。機器人的編解碼器和轉發行都以它們為準進行測試；用 `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts` 比較兩個副本。
- Deep Desert 香料提醒。設定 `SPICE_ALERT_ROLE_ID` 後，當 Deep Desert 出現新的 Large 香料田時，機器人會在 `SPICE_ALERT_CHANNEL_ID` 或風暴頻道中提及該身分組。它每兩分鐘檢查一次儀表板新的香料資料來源（儀表板 2.0.36），每次檢查傳送一條提醒，從最豐富的分割槽開始列出每塊新香料田的分割槽，例如 "New Large spice field in the Deep Desert: **D5** (1 Large)"。`SPICE_ALERT_SIZES` 可加入 Medium 或 Small 香料田（預設 `large`）。每條提醒都有用於訂閱或退訂的 **Spice alerts** 按鈕。機器人啟動時已存在的香料田從不提醒，從讀數中消失不到 30 分鐘的香料田也不會再次公告。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；舊版儀表板會在控制檯留下一條警告，提醒保持靜默。Pterodactyl egg 包含新設定。
- 伺服器重啟提醒。設定 `REBOOT_ALERT_ROLE_ID` 後，機器人會在每次每日伺服器重啟前，在 `REBOOT_ALERT_CHANNEL_ID` 或風暴頻道中提及該身分組（預設在美國東部時間凌晨 4:00 前 30 分鐘和 5 分鐘，遵循夏令時）。週二重啟的提醒會說明同時會清空 Deep Desert，好讓成員把載具和戰利品帶出來；每週的 Coriolis 清圖保留其風暴提醒。每條提醒都有用於訂閱或退訂的 **Reboot alerts** 按鈕。`REBOOT_ALERT_MINUTES`、`REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY` 可更改時間。Pterodactyl egg 包含新設定。
- 從 Discord 還原系統備份。所有者可以執行 `/backup restore-system backup:<archive>`，用 Console 的先預覽後應用式還原來還原加密的系統備份。機器人會在私密表單中詢問存檔的口令，並顯示 Console 的預覽，預覽不會更改任何內容。隨後 **Apply restore** 會要求所有者在替換任何內容之前輸入存檔名稱。只有執行預覽的所有者可以在 14 分鐘內應用，機器人在每一步都會重新檢查 Owner 身分組。可選的 `identity` 和 `audit-log` 選項用於回答 Console 關於 Battlegroup 身份和審計日誌的問題。口令只在預覽開啟期間儲存在記憶體中，從不寫入日誌。每次預覽、應用、失敗和取消都會發到審計日誌頻道。還原後遊戲服務保持停止狀態，請用 `/server start` 啟動。機器人的 Console API 金鑰需要 `backups:restore-system` 許可權；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 無需儀表板的維護私訊。`/base alerts:Turn on` 會為你訂閱基地水量或發電機燃料不足時機器人傳送的私訊，`/base alerts:Turn off` 則停止。以前只有在過去 30 天內開啟過儀表板的玩家才會收到這些私訊。儀表板會先檢查你的角色是否已繫結，訂閱會一直有效，直到你關閉或解除角色繫結。每條維護私訊現在都有 **Turn off upkeep DMs** 按鈕。單獨的 `/base` 仍會顯示你的基地。需要儀表板 2.0.36；舊版儀表板會回覆此更改暫不可用。
- 面向員工的伺服器健康警報。設定 `HEALTH_ALERT_CHANNEL_ID`（以及可選的 `HEALTH_ALERT_ROLE_ID` 用於提及）後，機器人每分鐘檢查一次 Dune Console，並在伺服器未就緒、某個服務宕機、Console 停止響應、CPU 或記憶體持續偏高、磁碟快滿或太久沒有備份（錯過計劃備份）時發帖。預設值：宕機 4 分鐘、CPU 或記憶體 90% 持續 10 分鐘、磁碟 90%、26 小時沒有備份；每項都是環境設定。每個問題只提及一次，恢復時傳送一行 "recovered"，重啟絕不會提及兩次，每日凌晨 4 點重啟後的 20 分鐘內暫停檢查。Pterodactyl egg 包含新設定；參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的每週 PvP 和遊戲時長競賽。在儀表板 2.0.36 下，`/leaderboard pvp` 和 `/leaderboard playtime` 及其實時排行榜貼文會在總榜上方顯示儀表板新的每週競賽：本週 PvP 擊殺最多或遊戲時長最長的前三名、每個名次的獎品以及上週的獲勝者。這些獎品會發到獲勝者在儀表板上的玩家銀行，因此狀態顯示為 "in their bank" 或 "not collected yet"。每週結果貼文（`WEEKLY_RECAP_CHANNEL_ID`）也會公佈兩項競賽的獲勝者，並提醒他們領取獎品。舊版儀表板只是不顯示這些部分。
- Discord 中的市場價格歷史。`/market-history item:<name>` 顯示某物品在市場上的最低要價在過去五天的變化：當前價格和庫存量、五天內的最低價、最高價和漲跌，以及每小時最低價的小圖表，並附上在儀表板上規劃該物品和設定價格提醒的連結。加上 `grade` 只檢視一個品級，加上 `public:true` 則在頻道中公開顯示回覆。價格來自儀表板，它現在每 10 分鐘記錄一次所有掛單物品，因此即使無人檢視的物品也會積累歷史。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和儀表板 2.0.36；舊版儀表板會回覆價格不可用。
- Discord 中的玩家舉報。成員可以透過工單面板中的 **Report a Player**，或右鍵點選成員 → **Apps** → **Report player**，使用舉報表單（誰、發生了什麼、時間和地點、證據）舉報玩家。員工會在舉報上看到兩個按鈕：**Combat log** 私下顯示被舉報角色在 Console 中記錄的 PvP 擊殺、死亡和最近擊殺，**Record verdict** 記錄一個結果並可附員工備註。舉報人在工單中看到結果，完整裁定傳送到審計日誌頻道，在儀表板 2.0.36 下還會寫入儀表板的審計日誌和被舉報成員的歷史。記錄裁定不會懲罰任何人；處罰仍透過 `/moderation` 進行。新的 `bot_player_reports` 表在啟動時建立，無需編號遷移，因此回滾到 2.0.27 仍然可行。參見 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的懸賞板。在儀表板 2.0.36 下，`/bounty board` 顯示開放的懸賞，`/bounty post` 用你玩家銀行中的 Solaris 懸賞另一名玩家（在有人於 PvP 中擊殺對方之前一直凍結在你的銀行中，7 天后退還），`/bounty cancel` 撤下你的一個懸賞，`/bounty collect` 把你憑 PvP 擊殺記錄贏得的所有懸賞支付到你的銀行。規則由儀表板維護：你不能領取自己的懸賞，目標所在公會的任何人都不能領取針對他的懸賞，每位獵人每天對同一名玩家只能領取一次擊殺。懸賞發布者會在懸賞被領取、過期或被撤下時收到用其語言寫的私訊。回覆是私密的。
- 從語音訊道記錄活動出勤。在儀表板 2.0.36 下，員工可以在所有人都在活動語音訊道時執行 `/server event-attendance`（或選擇頻道，並可選填活動 ID）。機器人把頻道中的人員傳送給儀表板，儀表板會再次確認該員工是儀表板員工，並把每位已報名的成員標記為出席，這樣管理員就可以在 **Admin → Events** 中把活動的出勤獎勵發到他們的玩家銀行。回覆是私密的，只顯示人數。獎勵已發放的成員會收到用其語言寫的相關私訊。
- 成就獎勵 Solaris。成員解鎖 King of Spam、Voice of the Sietch 或 Path of the Kwisatz 成就時，機器人現在會通知儀表板（2.0.36 或更高版本），由儀表板把獎勵一次性發到成員的玩家銀行，成就公告也會顯示金額。銅、銀、金分別發放儀表板的獎勵等級 1 至 3（預設 10,000、50,000 和 250,000 Solaris，可在儀表板的 **Achievement Rewards** 中設定）。如果銀行關閉，獎勵會在儀表板新的 Achievements 頁面上等待。在此更新之前解鎖的成就會在成員下次解鎖其他成就時上報併發放。舊版儀表板會被靜默跳過。

### 變更

- 轉發的遊戲聊天中的玩家頭像會被重複使用。以前 120 個頭像中的每一個都永久屬於一名玩家，因此當 120 名玩家發言後，每個新玩家都只能得到普通的預設頭像。機器人現在會記住每位玩家最後一次在遊戲聊天中發言的時間。空閒頭像仍會優先分配；全部用完後，新玩家會得到沉默最久的那位玩家的頭像，前提是對方已 30 天沒有發言。如果那位玩家回來，會以同樣方式獲得新頭像。兩名玩家仍然不會共用一個頭像，活躍玩家會保留自己的頭像。現有的頭像持有者在更新時被視為剛出現過，因此前 30 天內沒有人會失去頭像。新列在啟動時新增，無需編號遷移，因此回滾到 2.0.27 仍然可行。
- 共享的機器人 API 示例與儀表板的副本核對。Updater Sync 工作流程現在除共享更新器外，還會把 `tests/fixtures/bot-api/` 與儀表板的 `tests/fixtures/bot-api/` 逐檔案比較：每天執行，也會在修改任一資料夾的 `main` 推送和涉及它們的拉取請求上執行，副本不同時失敗。以前只有在設定 `ARRAKIS_DASHBOARD_DIR` 並手動執行契約測試時才會比較兩個副本。只要有一個開啟的儀表板拉取請求帶有相同副本，拉取請求就會透過。`npm run updater:sync:check` 可在本地執行相同的檢查（新增 `-- <dashboard-checkout>` 與檢出副本比較）。

### 修復

- 帶冒號的 Discord 名稱會作為一個整體轉發到遊戲聊天。顯示名稱包含 `: ` 的成員（例如 `Shai: Hulud`）傳送的 Discord 訊息以前會寫成 `[Discord] Shai: Hulud: message`，因此玩家和儀表板的實時聊天會把名稱讀作 `Shai`，其餘部分當作訊息的一部分。現在冒號後面不再寫空格（`[Discord] Shai:Hulud: message`），名稱中的換行或其他控制字元會變成空格。不含冒號的名稱和訊息正文保持不變。

## [2.0.27] - 2026-12-12

### 新增

- 共享更新器與儀表板的副本核對。新的 Updater Sync 工作流程會把 `scripts/updater/` 與儀表板的 `scripts/deployment/updater/` 逐檔案比較：每天執行，也會在修改它的 `main` 推送和涉及它的拉取請求上執行，兩者不同時失敗。只要有一個開啟的儀表板拉取請求帶有相同副本，拉取請求就會透過，因此可以在兩個倉庫中同時進行更改。在本地用 `npm run updater:sync:check` 執行（或用 `npm run updater:sync:check -- <dashboard-worktree>` 與檢出副本比較）。

### 變更

- 儀表板指南連結在儀表板首頁地址開啟入口。操作指南論壇中的 _Your profile and character_ 和 _Dashboard tour_ 指南現在連結到儀表板根路徑上的入口，而不是 `/portal`，因為儀表板 2.0.33 只會把 `/portal` 重定向到根路徑。指南貼文會在下次啟動時就地編輯。舊版儀表板仍會響應根地址。

## [2.0.26] - 2026-12-11

### 新增

- 與儀表板核對員工身分組。設定了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，機器人會在啟動時讀取一次儀表板的員工等級，併為每個無法訪問儀表板的員工身分組記錄一條警告，指出應把它新增到哪個儀表板設定（`OWNER_DISCORD_ROLE_IDS`、`ADMINISTRATOR_DISCORD_ROLE_IDS` 或 `MODERATOR_DISCORD_ROLE_IDS`）。它從不阻止啟動，也不更改身分組。試用員工不在檢查範圍內。需要儀表板 2.0.29；舊版儀表板會靜默跳過檢查。
- 員工身分組指南。`guides/staff-roles.md` 說明機器人的六個員工身分組如何對應儀表板的三個等級，並附有兩個 `.env` 檔案的示例。

### 變更

- Dune 補丁說明現在會發布所有過往更新。每次啟動一分鐘後，機器人會讀取 Funcom 的全部補丁說明歷史，並從最舊的開始，每五秒一個貼文，發布頻道中尚未有的每個更新，包括 2.0.25 首次啟動時標記為已讀的舊更新。機器人之前發布的較新貼文會在舊帖之後重新發布（並刪除原帖），使頻道按從舊到新的順序閱讀，除非成員在其中發言或回應過。不會重複發布，被版主刪除的貼文也不會再次發布。`PATCH_NOTES_BACKFILL=off` 保留舊行為（首次啟動只發最新的，之後發新更新）。
- 更清晰的實時玩家列表。摘要現在把線上玩家、離線玩家和伺服器的玩家名額分別顯示為獨立數字，因此 "47 offline" 旁邊的 "3 of 60 online" 不會再看起來像總數出錯。在 Offline 下，最近下線的 10 個角色帶著實時的"最後線上"時間排在前面，然後是按名稱排序的其他所有人。時間在 Console 報告下線時間時取自 Console，否則取自機器人看到角色離開的時間（儲存在記憶體中，因此重啟後從空開始）。現有貼文會在更新後重繪一次。
- 活動日誌顯示人們做了什麼。由本機器人（面板更新、風暴倒計時改名、它開的貼文）或任何其他機器人帳號產生的 Discord 審計日誌條目不再轉發到活動日誌頻道；以前只跳過機器人的風暴倒計時改名。機器人和 webhook 訊息的編輯和刪除仍會存檔，但不再發布，批次刪除日誌只列出成員訊息。
- 更好的 egg 變數。機器人按真或假讀取的開關現在在面板中是 true/false 開關（Pelican 顯示為切換按鈕），整數設定只接受機器人可接受範圍內的整數，大多數原本只寫著 "see .env.example" 的設定現在附有那裡寫在旁邊的說明。機器人已接受的所有小寫值（例如在機器人讀取的地方的 on、off、yes、no、1 和 0）仍然有效，因此現有值照常工作；像 TRUE 這樣的大寫值現在必須寫成小寫。

### 修復

- 更新 egg 不再失敗。`AUTO_UPDATE_WINDOW_UTC` 的規則在其正規表示式中包含一個 `|`，面板會把它拆分成一條損壞的規則，導致 egg 匯入（以及儲存伺服器的啟動變數）出錯。該規則現在無需 `|` 即可接受相同的 HH:MM-HH:MM 時間視窗。
- 實時玩家列表不再把機器人自己的角色列為玩家。`PLAYER_LIST_HIDDEN_PLAYERS`（可選，以逗號分隔的角色名稱或 ID）可以從列表和計數中隱藏其他角色，例如測試帳號。
- 當 Console 對驗證碼的回覆不明確（例如空回覆或非 JSON 回覆）時，玩家繫結不再顯示 "Your Dune character has been linked."。現在只有 Console 明確返回成功時才會繫結角色、授予 `LINKED_PLAYER_ROLE_ID` 身分組並寫入審計條目；其他情況都會告訴成員代碼未被接受。超過 Discord 32 字元暱稱上限的角色名稱不再導致暱稱更新失敗，`LINKED_PLAYER_ROLE_ID` 現在也會像其他身分組設定一樣被檢查。

## [2.0.25] - 2026-12-11

### 新增

- 實時玩家列表。設定 `PLAYER_LIST_CHANNEL_ID` 後，機器人會在那裡保留一個貼文，按角色名顯示伺服器名額中有多少玩家線上，以及當前誰線上、誰離線。它每 2 分鐘檢查一次遊戲伺服器（`PLAYER_LIST_REFRESH_MINUTES`），只有在有人上線或下線時才編輯貼文；貼文會註明最後一次變化的時間。線上和離線資訊來自 Console 的玩家目錄，因此"離線"指伺服器知道的其他所有角色。該貼文帶有 Translate 按鈕，並像其他實時貼文一樣需要 `DATABASE_URL`。
- 頻道名稱中的線上人數。設定 `PLAYER_COUNT_CHANNEL_ID`（鎖定的語音訊道很合適）後，機器人會用伺服器的語言把它改名為伺服器名額中的線上玩家數，例如 "🟢 Players online: 12/60"。`SERVER_MAX_PLAYERS` 設定名額（預設 60），`PLAYER_COUNT_CHANNEL_NAME` 可用 `{online}` 和 `{max}` 設定你自己的名稱。Discord 只允許機器人每 10 分鐘給一個頻道改名兩次，因此名稱只在人數變化時更改，且最多每 5 分鐘一次。**請在該頻道上給機器人管理頻道許可權。**
- 統計計數器頻道。設定 `STAT_COUNTERS`（例如 `time,status,players,members,goal,online,messages`）後，機器人會在伺服器頂部建立一個 "📊 Server stats" 分類，每個計數器對應一個鎖定的語音訊道，頻道名稱顯示實時數字：UTC 時間（或 `STAT_COUNTERS_TIME_ZONE`）、遊戲伺服器是否線上、伺服器名額中的線上玩家、Discord 成員數、距目標還差多少成員（`STAT_COUNTERS_MEMBER_GOAL`，或下一個整數）、線上的 Discord 成員、過去 7 天的成員訊息數以及伺服器助力數。成員可以看到但無法加入。名稱跟隨伺服器的語言，每 5 分鐘檢查一次（`STAT_COUNTERS_REFRESH_MINUTES`）；每個頻道只在數字變化時改名，且最多每 5 分鐘一次，符合 Discord 每 10 分鐘兩次改名的限制。用 `STAT_COUNTERS_CATEGORY_ID` 可放到你自己的分類中。需要 `DATABASE_URL`。**請給機器人管理頻道許可權。**
- Discord 中的 Dune 補丁說明。設定 `DUNE_UPDATES_CHANNEL_ID` 後，機器人會從 Dune: Awakening 官方網站讀取 Funcom 的補丁說明，並把每個新更新的完整說明發布到以該更新命名的獨立貼文中：在論壇頻道中是論壇帖（與指南論壇一樣，帶 **Patch notes** 或 **Test client** 標籤），在文字或公告頻道中是下方帶貼文的訊息。它每 30 分鐘檢查一次（`PATCH_NOTES_CHECK_MINUTES`），每個更新只發布一次（即使經過重啟），一開始只發布最新的說明以免刷屏，並在 Funcom 為說明追加熱修復時就地編輯貼文，附一行簡短說明指出新增了什麼。除非設定 `PATCH_NOTES_TEST_CLIENT=off`，否則也包含 Public Test Client 的說明。需要 `DATABASE_URL`。

### 修復

- 在 Pterodactyl 2.0 上更新 egg。更新器不再在 Pterodactyl 2.0 面板上嘗試 Pelican 的 egg 匯入，那會返回 `405` 並在每次啟動時記錄 "Panel: the egg update failed"。現在當 `PTERODACTYL_CLIENT_KEY` 屬於根管理員時（或使用 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD`），它會透過 Pterodactyl 2.0 的 Admin API 更新 egg，否則每個版本提示一次如何手動匯入 egg。

## [2.0.24] - 2026-12-08

### 新增

- 維護不足私信。儀表板現在會每隔約 30 分鐘自動檢查每位成員的基地，當某個基地的水量或發電機剩餘執行時間降到成員的提醒線（10% 水量和 24 小時發電機時間，除非在儀表板的 Upkeep 頁面改過）時，機器人會發一條私信，說明哪個基地需要水或燃料，發電機的話還會說明預計何時耗盡。情況變得危急時（水已用完或發電機只剩約 2 小時）會再發一條；在基地補充之前不會重複。成員可以在 Upkeep 頁面關閉這些私信。私信使用成員的語言，與儀表板的其他提醒一樣需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 伺服器資訊面板跟隨伺服器的真實設定。設定 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，機器人會在啟動時以及每 5 分鐘從儀表板讀取伺服器的實時設定（與儀表板 Server config 頁面相同的讀數，來自 RedBlink Console）。伺服器報告的每項客戶端設定（如領地分段、耐久度、用水量、揹包大小或 `Vehicle.MaxVehiclesPerPlayer`）會替換面板 `Game.ini` 和 `Engine.ini` 步驟以及 `crimson-skies-config.ps1` 中的對應行，伺服器未報告的設定（蘭茲拉德表格、Base Backup Tool 地圖列表、可選的快速建造）保持不變。"Server settings at a glance" 現在根據這些設定和伺服器的 PvP 模式生成，而不是手寫，並列出最多 15 項與遊戲預設值不同的其他伺服器設定（沙蟲、採集、製作等），其餘的用一行指向儀表板的 Server config 頁面。只有當面板顯示的內容變化時才會編輯它（會註明上次更新時間），玩家設定變化時仍會發布 "Player settings updated" 通知。如果無法連線儀表板，資訊面板保持原樣；沒有儀表板設定時，它會像以前一樣顯示寫在機器人裡的設定。
- 員工儀表板上的機器人資料。設定 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 後，機器人每 5 分鐘向儀表板傳送一些數字：Discord 成員數（及線上人數）、未關閉和未認領的工單、每天及按類別新開的工單、關閉工單的中位時間、建議、進行中的抽獎及其參與數、蜜罐捕獲數、等待處理的員工申請、待傳送的提醒、有等級的成員、每天歸檔和刪除的訊息數以及私人語音房間。只傳送數字，絕不傳送名字、ID、頻道或訊息內容。版主在版主儀表板上看到工單和安全資料，管理員在管理儀表板上看到社群資料。早於 2.0.24 的儀表板在記錄一行日誌後不再傳送。
- `/base` 一眼看清你的基地：每個基地的水位、預計何時用完水（在儀表板看到足夠的用水資料後）以及發電機燃料何時耗盡，需要照料的基地排在前面並標記 ⚠️。它對你繫結的角色使用與儀表板 Upkeep 頁面相同的讀數，除非設定 `public`，否則私下回復。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 市場價格提醒私信。儀表板 Market planner 關注列表上的價格提醒現在以 Discord 私信發給你：儀表板每隔約 10 分鐘檢查每個關注物品的最低掛單價，當價格跌到你的低價提醒或漲到你的高價提醒時，機器人會私信你物品、價格和你的提醒。每次越過只發一條私信（下次之前價格必須先回到你的區間內），關注的冷卻時間依然有效。可在 Market planner 中關閉。私信使用成員的語言，與儀表板的其他提醒一樣需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 在 Discord 報名社群活動。儀表板社群活動的帖子現在有 **Join**、**Leave** 和 **My status** 按鈕，機器人會用成員的 Discord 語言私下回復每次點選：是否參加或在候補名單上（以及排第幾），何時開始，有多少人參加，以及用於加入日曆的 **Google Calendar** 和 **Apple / Outlook (.ics)** 按鈕。點選 Join 佔用的名額與在儀表板上報名相同，帖子裡的參加人數會在一分鐘內更新。開始前的提醒私信現在有一個 **I can't make it** 按鈕，可將名額讓給候補名單上的下一位成員。需要儀表板 2.0.24 和 `DASHBOARD_URL` + `DASHBOARD_API_TOKEN`。
- 用每位成員的語言發私信。提醒、維護不足和市場提醒私信、工單關閉說明、員工申請回復、蜜罐通知和音樂私信現在都使用成員的語言：在儀表板上選擇的語言，否則是上次與機器人互動時使用的 Discord 語言，再否則是伺服器語言。機器人在新表 `bot_member_locales` 中記住每位成員的語言，該表在啟動時自動建立。`BOT_TRANSLATIONS=false` 仍會讓一切保持英文。公開面板保持英文並帶有 Translate 按鈕。
- 儀表板成員歷史中的 Discord 管理記錄。機器人現在會把 Discord 稽核日誌中的每次封禁、解封、踢出、禁言、解除禁言和 AutoMod 攔截髮送到儀表板，無論是誰執行的（機器人命令、Discord 自帶選單或 AutoMod），這樣員工可以在儀表板 Members 頁面的成員歷史中看到它們。只傳送操作、成員、執行者、原因和時間。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；早於 2.0.24 的儀表板在記錄一行日誌後不再傳送。**請給機器人 View Audit Log 許可權**（缺少時啟動會記錄警告）；機器人現在還會向 Discord 請求 Guild Moderation 閘道器 intent，無需在 Developer Portal 中開啟任何開關。

### 修正

- 在抽獎上按 **Enter** 可能還會觸發 "This control is no longer available" 回覆；抽獎按鈕現在會被識別為當前有效的控制元件。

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
- 機器人的 README 現在附上了我們的社群 Discord 連結：[discord.gg/crimsonskies](https://discord.gg/crimsonskies)。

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

## [2.0.10] - 2026-12-02

### Added

- `/changelog` 直接在 Discord 顯示機器人或儀表板的版本說明。未挑選版本時顯示最新版，輸入時建議版本，並附完整說明與 GitHub release 的連結。在 `product` 選 **Dashboard** 可查看儀表板的說明。
- `/roadmap` 顯示機器人與儀表板正在開發、測試與規劃中的項目，最新變更在前，每個項目附連結。選擇 `status` 可查看單一階段，包括已發布的內容。兩個指令都讀取儀表板，需要 `DASHBOARD_URL`。

### Fixed

- 提醒功能看得懂用文字寫的延遲時間：「remind me in an hour to check the spice」、`/remind me in:half an hour`，以及「a day」或「one week」現在都能使用，不會被拒絕。

## [2.0.9] - 2026-12-01

### Added

- 來自儀表板的 Discord 提醒。設定 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`（儀表板的 `BOT_API_TOKEN`）與 `DATABASE_URL` 後，機器人會發送公會會長在儀表板 **Guild → Operations → Discord reminders** 開啟的提醒：公會行動前的提醒（私訊給所有報名者，或在指定頻道提及他們）、行動時間或集合點變更或取消的通知、公會投票開始與結束，以及成員報名的社群活動前私訊。每則只發一次（重新啟動後亦同），離線的機器人回來後不會發送過時提醒。
- 安裝前先檢查版本。安裝程式與自動更新程式現在除了檢查總和檢查碼外，還會在安裝前以 GitHub 簽署的建置來源紀錄確認版本封存檔是由本儲存庫 `main` 上的發布工作流程建置。2.0.9 起的版本都帶有該簽署紀錄。只有當伺服器無法連到 GitHub API 時，才設定 `AUTO_UPDATE_ATTESTATION=off`。

## [2.0.7] - 2026-11-28

### Added

- 提醒上的延後按鈕。發布在頻道中的提醒現在附 **Snooze 10 min** 與 **Snooze 1 h** 按鈕，可直接延後而不必重打。只有提醒對象能使用，延後後按鈕即移除。
- `/remind clear` 一次取消你所有等待中的提醒。
- 以私訊發送的提醒現在也有延後按鈕，延後的提醒會以私訊回來。
- 向聊天機器人要求提醒。提及機器人（或使用 `/chat ask`）並說「remind me in 10m to check the harvester」或「remind me to refuel in 2 hours」，它就會設定真正的提醒（與 `/remind me` 相同），並告訴你編號。
- 風暴警報可以多次警告。`STORM_ALERT_MINUTES` 可設定最多三個以逗號分隔的時間，例如 `60,10`，即在風暴前一小時與 10 分鐘前各提及一次身分組。每個警告只發一次（重新啟動後亦同）；啟動較晚的機器人只發送最新一則到期的警告，每則新警告會取代頻道中前一則。單一數字照舊運作。

### Changed

- `/remind cancel` 現在會在輸入時列出等待中的提醒及各自的時間與內容，因此不必先用 `/remind list` 查編號。

## [2.0.6] - 2026-11-28

### Added

- 風暴警報。將 `STORM_ALERT_ROLE_ID` 設為某個身分組，機器人會在每次科里奧利風暴開始前於風暴頻道提及一次，預設提前 60 分鐘（`STORM_ALERT_MINUTES`，5 到 720）。風暴面板和 `/storm` 新增 **Storm alerts** 按鈕可給予或移除身分組，讓成員自行選擇是否被提及。每場風暴只提及一次（重新啟動後亦同），下一則警報發出時移除前一則。機器人需要管理身分組權限，且其身分組須高於警報身分組。任一設定值錯誤只會關閉警報並在主控台顯示警告；風暴面板照常運作。
- `/remind`：個人提醒。`/remind me in:2h30m what:Refuel the ornithopter` 時間到時在同一頻道提及你，或用 `private:true` 改以私訊。時間可寫成 `10m`、`2h30m`、`1d 4h`、`1 week` 或分鐘數，範圍 1 分鐘到 365 天。`/remind list` 顯示等待中的提醒，`/remind cancel` 移除其中一個。提醒保存在 PostgreSQL，重新啟動後仍在；機器人離線期間到期的提醒會在恢復後發送並標示遲到。每位成員最多 25 個等待中提醒，且提醒只會提及設定者本人。

### Fixed

- 機器人啟動後有時無法加入音樂語音頻道。Discord 可能仍顯示機器人停留在重啟前的頻道中，在此之上加入可能逾時；機器人現在會先離開殘留的連線再加入。未完成的加入不再阻擋後續嘗試，若啟動時伺服器尚未載入，會在 30 秒後再檢查，而不是等 Lavalink 重新連線。主控台現在會說明無法加入音樂的原因（先一次，持續失敗時每 5 分鐘一次）以及成功加入的時間，機器人會自行持續重試。

## [2.0.5] - 2026-11-27

### Added

- `/leaderboard dungeons`：每個副本與難度的最快通關紀錄，含隊伍與統計次數，資料來自與儀表板副本排行榜相同的 Console 紀錄。Solari 排名現在是 `/leaderboard solaris`。
- 已完成的建議會被鎖定。建議標記為 Added 時，討論串中的更新會說明貼文現已鎖定，機器人隨後鎖定並關閉貼文。無論工作人員使用按鈕、指令、手動加上 Added 標籤，或由 GitHub autopilot 移動，效果相同。啟動時機器人會對先前已是 Added 的舊貼文處理一次。工作人員自行鎖定的貼文不予更動，將貼文從 Added 移回會重新開啟。用 `SUGGESTIONS_LOCK_ADDED=false` 關閉。
- 建議用的工作人員面板頻道。將 `SUGGESTIONS_STAFF_CHANNEL_ID` 設為私人頻道，每則建議都會在該處有一個面板，含標題、作者、狀態、貼文開頭與狀態按鈕，工作人員不必開啟貼文即可變更。從面板做的變更與貼文內按鈕一樣會發布到討論串。面板也會同步討論串或 autopilot 的每次變更。舊建議在啟動時取得面板，已刪除貼文的面板會移除。

### Changed

- 更新日誌貼文現在逐版本發布，讓每個版本的機器人與儀表板貼文並列：Bot 2.0.0、Dashboard 2.0.0、Bot 2.0.1、Dashboard 2.0.1，依此類推。若某則發布失敗，機器人會停下並從該處重試，因此較新版本絕不會貼在較舊版本上方。更新日誌論壇依建立日期排序以維持此順序。
- 更新日誌貼文更簡潔：標題帶有版本重點，卡片以一行顯示版本類型與日期、引用重點，並附簡短的「In this release」概覽（例如 `✨ Added 3 · 🐛 Fixed 2`），以及完整更新日誌與 GitHub release 的連結。說明章節有圖示，單一部分的說明不再顯示「part 1 of 1」。
- 首次啟動時，2.0.5 會刪除先前在更新日誌頻道發布的版本貼文，並以新順序與版面重新發布所有版本。只會移除它自己的版本貼文；成員貼文與它的其他貼文絕不觸碰。需要管理討論串（論壇）或管理訊息（文字頻道）權限；在能刪除舊貼文之前不會發布任何新內容，並記錄缺少什麼。
- 聊天機器人的 AI 模型現在會在機器人啟動時立即下載（若尚未存在）並載入，而非在第一則訊息時，因此在有人提問前就已就緒。下載期間機器人在線並以規則回答。

### Fixed

- 近距離聊天現在依遊戲實際的傳送方式擷取。遊戲會將近距離聊天重新導向到 `chat.proximity`，橋接現在透過私有 headers exchange 監聽 broker 的 `chat.intercept` 資料流，只放行送往 `chat.proximity` 的副本，因此悄悄話、公會與隊伍聊天絕不會到達機器人。發話者取自 broker 驗證過的使用者，副本會合併讓每則訊息只發布一次，`CHAT_BRIDGE_PROXIMITY=on` 後監聽器預設開啟。**機器人的 RabbitMQ 使用者需要新權限**（`arrakis-chat-filter-*` exchange 與 `chat.intercept`）；指令見 `guides/rabbitmq-discord.md` 的「Proximity chat」。
- 機器人執行期間，聊天機器人的 AI 模型完整保留在記憶體中（不再視需要從磁碟讀取，因此機器人閒置時系統無法將其換出）。模型仍在載入時到達的訊息會等待它（最多 45 秒，顯示「typing…」），而非略過 AI。載入前機器人現在會檢查扣除自身已用量後實際可用的記憶體，避免載入模型使伺服器記憶體不足而重啟。
- `/leaderboard` 顯示沒有任何人：它在 Console 的玩家清單中尋找 `player_id`，但該清單以 `actor_id` 命名角色 ID，因此所有玩家都被略過。現在讀取正確的 ID，沒有可用 ID 的玩家清單會回報為錯誤而非空排名。
- `/leaderboard solaris`（以及聊天機器人的「who's the richest?」）現在會計入銀行中的 Solari。玩家總額為銀行的 Solari Credit 加上身上的 Solaris 硬幣，每列同時顯示兩者。
- 聊天機器人的 AI 模型以過時的自身記憶回答（「I'm not aware of a release date for Dune Part 3」）。現在只要不是閒聊的訊息（不只帶問號的問題）都會先搜尋：閱讀最相關幾篇 Wikipedia 條目的開頭與遊戲 wiki 的最佳結果，被指示優先相信這些內容而非記憶，並在回覆下方列出來源。只有來源中沒有答案時才說不知道。

- 當 `CHATBOT_AI` 開啟且 `CHATBOT_AI_MODEL` 是無法辨識的值（例如加引號的 `"small"`）時，2.0.4 可能無法啟動（更新程式回復到 2.0.3）。現在任何聊天機器人 AI 設定錯誤只會關閉 AI 模型，並在主控台顯示指出該設定的警告；機器人與聊天機器人其餘部分正常啟動。
- AI 設定現在按照面板與 `.env` 檔案的寫法讀取：忽略前後引號與結尾的 `# comment`，`CHATBOT_AI` 也接受 `1`/`0`、`yes`/`no` 和 `on`/`off`，`CHATBOT_AI_MODEL` 也接受 `3b`/`8b`、`hf:owner/repo:quant` 以及 huggingface.co 檔案連結。

## [2.0.4] - 2026-11-27

### Added

- Discord 聊天橋接中的近距離聊天。以 `CHAT_BRIDGE_PROXIMITY=on` 開啟後，遊戲中附近的聊天會以 `[Hagga Basin · Proximity]` 標示顯示在 Discord，位於各地圖的橋接頻道，或以 `CHAT_BRIDGE_PROXIMITY_ROUTES` 指定的專屬頻道。僅接收且預設關閉。橋接從 `chat.map` 擷取，也可選擇以 `CHAT_BRIDGE_PROXIMITY_INTERCEPT=on` 從 broker 的 `chat.intercept` 資料流擷取。悄悄話、公會與隊伍聊天絕不轉送。
- 聊天橋接在首次看到每種遊戲聊天類型時記錄一次（絕不記錄文字），讓你確認你的遊戲是否有透過 RabbitMQ 傳送近距離聊天。見 `guides/rabbitmq-discord.md` 的「Proximity chat」。
- 聊天機器人可以執行自己的 AI 模型。設定 `CHATBOT_AI=true`，機器人會從 Hugging Face 下載一次模型、以 SHA-256 驗證，並用 llama.cpp 在 CPU 上自行執行。沒有外部 AI 服務，也不需要 API 金鑰。模型取得機器人已知的資訊（常見問題、教導與學到的答案、網路結果）、其心情與最近幾則訊息，因此能進行真正的對話。常見問題與工作人員教導的答案仍逐字給出，即時資訊（等級、風暴、伺服器狀態、天氣）仍來自真實來源。若模型無法載入、記憶體不足或超過 `CHATBOT_AI_TIMEOUT_SECONDS`，聊天機器人改用規則回答。`CHATBOT_AI_MODEL` 為 `small`（Llama 3.2 3B：伺服器需約 8 GB 記憶體，回覆約 4 到 10 秒）或 `large`（Qwen 2.5 7B：約 12 GB，約 12 到 30 秒）。其他設定：`CHATBOT_AI_MODEL_SHA256`、`CHATBOT_AI_MODEL_DIR`、`CHATBOT_AI_THREADS`、`CHATBOT_AI_CONTEXT`、`CHATBOT_AI_MAX_TOKENS`。
- 可以問聊天機器人更多事情，全部免費且不需 API 金鑰：單字定義（`define melange`，來自 Wiktionary）、任何地方的天氣（`weather in London`，來自 Open-Meteo）、新聞標題（`tech news`，來自 BBC News）、Steam 遊戲的價格與遊玩人數（`steam Dune Awakening`）、貨幣換算（`100 usd to eur`，歐洲中央銀行匯率）以及新笑話。

### Fixed

- 聊天機器人現在會先弄清楚你實際在問什麼再搜尋。「Who is IShowSpeed from youtube google it」會查詢 IShowSpeed，而非回傳訂閱最多的 YouTube 頻道清單，「google」、「search for」、「who is」和「the youtuber」等詞語不再進入搜尋內容。
- 只有當頁面確實與你的問題相關時才給出網路答案；否則聊天機器人會說找不到明確資訊。回答更短，讀起來更像聊天中的回覆。
- 聊天機器人絕不重複回答同一則訊息。
- 已啟動但從未印出就緒行的更新會讓更新監督程式永遠等待，導致該伺服器在重新啟動前不再檢查更新。監督程式現在會在 `AUTO_UPDATE_HEALTH_SECONDS` 的兩倍時間後回復該版本。這正是從 2.0.1 升到 2.0.2 的儀表板無法再次更新的原因（2.0.2 從未印出 egg 等待的就緒行）；更新程式與儀表板共用。

## [2.0.3] - 2026-11-27

### Added

- 擁有自己記憶與情感的自製聊天機器人。它完全在機器人內部執行，沒有外部 AI 或 API 金鑰。提及機器人、回覆它的回答，或使用 `/chat ask` 與它交談；提及一定會得到回覆。它從常見問題面板回答伺服器問題、說明哪個指令做什麼，並查詢你的等級、等級與 Solari 排行榜、下一場科里奧利風暴、遊戲伺服器狀態與最新版本的新內容。也會簡單運算、擲骰、擲硬幣和閒聊，不知道時會直說。
- 聊天機器人從聊天中學習。當成員在公開頻道回答他人的問題（用回覆功能，或在 3 分鐘內）時，它會將問題與答案記在 PostgreSQL，重新啟動後仍保留。之後有人問到它知道的事時，它會在讓成員先回答的 15 秒後自行回答，若其他人先回答或它沒有把握則保持安靜。學到的答案會連回原始訊息。刪除訊息會讓它忘記從中學到的內容，`/chat optout` 讓它停止向你學習並忘記從你學到的內容，工作人員可用 `/chat learned`、`/chat unlearn` 和 `/chat purge` 檢視與移除學到的內容。工作人員也可用 `/chat teach` 直接教它答案。
- 聊天機器人有情感。善意讓它開心，無禮讓它低落（它會受傷，但絕不回嗆，並持續提供協助），心情在數小時內恢復平靜。它會依感受回答「how are you?」，更熱情地招呼喜歡的成員，`/chat mood` 顯示其心情。心情與好感度會儲存，重新啟動後仍在。
- 聊天機器人可以上網查資料。當它不知道答案，或你說「search for …」時，它會查詢遊戲 wiki、DuckDuckGo 即時答案（嚴格安全搜尋）和 Wikipedia，回覆簡短摘要與來源連結。這些免費且不需金鑰。它只向這些固定網站傳送搜尋詞，絕不開啟成員貼出的連結，拒絕露骨或有害的搜尋，快取結果，且每分鐘限 20 次查詢。設定：`CHATBOT_WEB`、`CHATBOT_WEB_WIKI_URL`、`CHATBOT_WEB_PER_MINUTE`、`CHATBOT_WEB_AUTO`（關閉，使未被詢問時的回答不連網）。
- 聊天機器人設定：`CHATBOT_ACCESS`（預設所有人）、`CHATBOT_CHANNEL_IDS`、`CHATBOT_LEARN`、`CHATBOT_LEARN_CHANNEL_IDS`、`CHATBOT_LEARN_LIMIT`、`CHATBOT_AUTO_REPLY`、`CHATBOT_AUTO_CHANNEL_IDS`、`CHATBOT_AUTO_CONFIDENCE`、`CHATBOT_AUTO_DELAY_SECONDS` 與 `CHATBOT_AUTO_COOLDOWN_SECONDS`。見 `guides/chatbot.md`。

### Fixed

- 自動更新可能因 `Conflict: package-lock.json (modified locally since it was installed)` 而停止。npm 會自行改寫該檔案（例如在 egg 重新安裝期間），因此那不是你做的變更。更新程式現在一律以版本中的副本取代 `package-lock.json` 和 `npm-shrinkwrap.json`，不再停止。你自己編輯過的檔案仍照舊受保護。

- 現在每一行主控台輸出都維持共用版面。比主控台寬（Pterodactyl 內為 120 欄，它不回報寬度）的訊息會在自身範圍下以縮排行續寫，而非換到時間戳下方，因此指標行保持可讀；超過 12 字元欄寬的範圍名稱顯示簡稱（`SHARD MANAGER` 現在是 `SHARDS`）。單純的 `[updater] Update to 2.0.2 is healthy.` 行來自安裝 2.0.2 的 2.0.1 更新監督程式；2.0.2 起監督程式以共用樣式輸出。

### Upgrading

- 因此衝突卡在 2.0.1 的伺服器執行的是 2.0.1 更新程式，尚無此修正。在面板的 File Manager 中刪除 `package-lock.json` 並重新啟動伺服器一次；更新就會安裝最新版本及其 lockfile。

## [2.0.2] - 2026-11-27

### Added

- 即時更新：更新監督程式可在新版本發布後約 30 秒內安裝。將 `AUTO_UPDATE_SIGNAL_URL` 設為儀表板的 `https://<your dashboard>/api/v2/updates/signal`（儀表板透過簽署的 GitHub webhook 得知版本），它每隔 `AUTO_UPDATE_SIGNAL_SECONDS`（預設 30）檢查一次。訊號只是提早啟動檢查：版本仍從 GitHub 取得並驗證，頻道、版本鎖定、維護時段、略過版本與回復機制依然適用。未設定時排程檢查照舊運作。
- 建議助手現在自行運作。它每 15 分鐘讀取機器人與儀表板的 GitHub 儲存庫（唯讀，使用快取請求並遵守 GitHub 速率限制），推進相符的建議：開啟的 issue 使其成為 Planned，pull request 或 commit 使其成為 In Progress，release 使其成為 Implemented。每次移動都會發布附成果連結的回覆並列在面板中。工作人員按鈕保留為覆寫手段：autopilot 絕不變更 Back burner、Not doing 或 Added，也絕不將貼文往回移。設定：`SUGGESTIONS_AUTOPILOT`、`SUGGESTIONS_GITHUB_REPOS`、`SUGGESTIONS_GITHUB_TOKEN`、`SUGGESTIONS_GITHUB_INTERVAL_MINUTES`、`SUGGESTIONS_AUTOPILOT_THRESHOLD`。
- 你可以和建議助手對話。在建議貼文中提及它，用自己的話詢問進度、類似貼文、摘要或它的看法；它依據貼文狀態、連結的 GitHub 成果與討論回答，絕不捏造日期，且只提及提問者。新貼文回覆現在會引用貼文的關鍵細節、指出非常相似的早期貼文，貼文過短時追問一個問題。摘要以白話句子回顧開頭。
- 舊建議在啟動時補處理一次：沒有助手面板的貼文會取得分類與 Under Review 標籤及面板，不提及任何人（`SUGGESTIONS_CATCHUP`）。

### Changed

- 機器人、儀表板與更新監督程式現在共用一種主控台樣式：相同的 `date time ● LEVEL SCOPE │ message · key = value` 行、範圍顏色與橫幅（含版本）。在終端機或 Pterodactyl 中啟動時清空主控台，更新監督程式的行（`UPDATES`）外觀與其他一致，而非 `[updater] ...`。更多種欄位中的機密會隱藏，重複物件不再破壞紀錄行。

### Fixed

- Pterodactyl 上的主控台顏色回來了。自 2.0.1 起更新監督程式轉送機器人輸出，機器人因此看不到終端機而關閉顏色。現在在 Pterodactyl 容器內保持顏色；`LOG_COLOR=never` 或 `NO_COLOR` 可關閉。

- 以 2.0.0 安裝的伺服器無法改用自動更新：其檔案沒有更新程式，`package.json` 也缺少更新程式讀取的發布設定。從面板重新安裝此類伺服器現在只會新增經驗證的更新程式檔案與 `.arrakis/bootstrap.json`（發布設定），不變更任何既有檔案，並告訴你要設定的啟動指令。更新程式接著在下次啟動時安裝最新版本，保留 `.env`、憑證和你自己的檔案。

### Upgrading

- 仍在執行 2.0.0 的伺服器：備份 PostgreSQL、匯入新 egg、選擇 **Reinstall Server**，然後在 **Admin → Servers → Startup** 將啟動指令設為 `cd /home/container && exec node scripts/updater/supervisor.mjs` 並重新啟動。匯入 egg 不會變更既有伺服器的啟動指令。步驟見 `guides/automatic-updates.md`。
- 已在 2.0.1 且有更新程式的伺服器會自行更新。

## [2.0.1] - 2026-11-26

### Added

- Pterodactyl 自動更新。egg 現在啟動更新監督程式，在啟動時及依排程安裝經驗證的版本：穩定版或預覽版頻道、透過 `RELEASE_TAG` 鎖定版本、檢查間隔、可選的 UTC 維護時段與可選的唯讀 GitHub token（`AUTO_UPDATE_*`）。每個版本都會以總和檢查碼、GitHub 摘要與新的逐檔清單檢查，在停止機器人之前於暫存資料夾建置（含原生 `canvas` 檢查），無法啟動則回復。你變更或新增的檔案（例如 `.env`、憑證與自訂資料夾）絕不覆寫；衝突的更新會略過並記錄每個路徑。
- `CONSOLE_TIMEOUT_MS` 設定 Dune Console 請求逾時（預設 30 秒）。
- 論壇頻道中的更新日誌。將 `ANNOUNCEMENT_CHANNEL_ID` 指向論壇，每個版本都有自己的貼文，標題如 `Bot v2.0.1 release notes`：先是含版本、日期、摘要與連結的簡短卡片，接著依序以所需數量的訊息分段附上完整說明。貼文依產品（`Bot`、`Dashboard`）與版本類型（`Major`、`Minor`、`Patch`）加標籤；機器人啟動時建立缺少的標籤且不重複既有標籤。文字或公告頻道仍可使用：取得簡短卡片，完整說明放在其討論串。機器人版本仍先於儀表板版本發布。
- 建議論壇助手：為新建議貼文加標籤、以多樣措辭回覆建議者、列出類似貼文、摘要長討論，並為每則貼文加上僅限工作人員的狀態面板（Planned、Working on it、Back burner、Not doing、Added）。本機執行，沒有付費 AI 服務。
- `/suggestions` 指令：`similar`、`summary`、`status`、`panel`，以及 `feature start`、`link`、`done` 和 `list`，可將某項工作涵蓋的所有建議移至 In Progress，再到 Implemented。
- 新的可選設定 `SUGGESTIONS_FORUM_CHANNEL_ID`、`SUGGESTIONS_AUTO_TAG`、`SUGGESTIONS_STATUS_PANEL`、`SUGGESTIONS_NOTIFY_AUTHOR`、`SUGGESTIONS_CREATE_TAGS`、`SUGGESTIONS_DUPLICATE_THRESHOLD`、`SUGGESTIONS_AUTO_SUMMARY_MESSAGES` 與 `SUGGESTIONS_BACKFILL_LIMIT`。見 `guides/suggestions.md`。

### Fixed

- 啟用 Discord Activities 後斜線指令重新註冊。Discord 會為 Activity 新增 Entry Point 指令，並拒絕不含它的機器人全域指令同步（錯誤 50240），因此 `/poker` 與新增或變更的指令未同步。機器人同步時現在會保留 Entry Point 指令。
- 長更新日誌不再被截斷。每次啟動時機器人檢查已發布的版本，將含有說明的舊卡片（例如 Dashboard v2.0.0）中的說明移到該版本的討論串或貼文，補上缺少的部分並修正變更過的部分。正確的貼文不予更動，版本絕不重複公告。
- 發布工作流程的 publish 作業為 `gh release create` 指定儲存庫名稱。它沒有 checkout，因此 2.0.0 版本在建置成功後以「not a git repository」失敗。

### Changed

- 更易讀的紀錄。錯誤以一行 `Name: message` 印出，而非含堆疊的 JSON 區塊；設定 `LOG_LEVEL=DEBUG` 可查看堆疊追蹤。Discord API 錯誤訊息在正式環境仍可見。
- `METRICS` 行改為每 30 分鐘印一次而非每分鐘（`LOG_LEVEL=DEBUG` 時仍顯示每個取樣）。當 gateway 或 PostgreSQL 中斷、查詢等待連線、事件迴圈變慢、Discord 對請求限速或熔斷開啟，以及健康狀態改變時，仍會立即附警告印出。`HEALTH_FILE` 仍每個間隔更新。
- RabbitMQ 聊天對每種不同的連線問題只警告一次，而非每次重試，每第十次嘗試重複簡短摘要，並說明復原花了幾次嘗試。
- 啟動紀錄將伺服器、蜜罐頻道與客服單面板頻道的名稱與 ID 一併列出，dotenv 不再印出自己的橫幅。
- 相依套件更新：discord.js 14.28.1、amqplib 2.4.1、pg 8.23.1、dotenv 18、ESLint 10、Vitest 5.1，以及目前版本的 GitHub Actions。
- Dune Console 中斷時更安靜且更清楚：個別失敗或重試的讀取以 DEBUG 記錄，持續中斷記錄一次警告（最多每十分鐘一則摘要），復原時記錄一行。失敗的寫入仍會警告且絕不重試。記錄的路由不再包含玩家或帳號 ID。
- Console 讀取以帶抖動的指數退避重試，並遵守較短的 `Retry-After`。
- Pterodactyl egg 對伺服器擁有者與子使用者隱藏憑證變數（`TOKEN`、`CONSOLE_API_KEY`、`ADAPTER_TOKEN`、`API_KEY`、`DATABASE_URL`、`RABBITMQ_URL`、`LAVALINK_PASSWORD`、`AUTO_UPDATE_GITHUB_TOKEN`）；由面板管理員輸入。覆蓋既有安裝的重新安裝不再變更任何檔案。
- README 依照儀表板的版面；詳細功能文件移至 `guides/features.md`，`guides/README.md` 列出所有指南。
- 程式碼整理，行為不變：移除未使用的匯出與未使用的請求記錄器、共用重複的 canvas、記錄檢查與客服單文字跳脫輔助函式、移除多餘的 `@types/amqplib`（amqplib 自帶型別），並宣告機器人原本就匯入的 `@sapphire/utilities`。
- 更嚴格處理不受信任的資料：遊戲內聊天訊息、`CHAT_BRIDGE_ROUTES` 與玩家名錄列逐欄檢查，而非當作無型別 JSON 讀取。以 JSON 數字寫的路由 ID 現在會被拒絕；請寫成字串，因為 18 位數字在 JSON 中會失去精度。稽核紀錄輪詢器的計時器不再在 Discord.js 預期一般回呼處傳入 promise，面板共用一個強調色輔助函式。
- 發布工作流程只在 `main` 上的 CI 執行時啟動，因此推送到 pull request 與發布分支不再產生被略過的發布執行。
- 版本歷史從 2.0.0 開始：資料庫遷移 2 刪除已儲存的 1.x 及更早版本的更新日誌公告紀錄。不觸碰其他資料。

### Upgrading from 2.0.0

- 將 `RELEASE_TAG` 設為 `v2.0.1` 或 `latest` 後重新安裝。新設定為選填。
- 資料庫遷移 2 在首次啟動時執行，移除 1.x 版本的更新日誌公告紀錄。執行後 2.0.0 會拒絕以該資料庫啟動，若可能回復請先備份。
- 首次啟動後，確認紀錄顯示 `Global application commands synchronized` 且沒有 `50240` 錯誤，並確認 `/poker` 出現在 Discord。
- 要取得自動更新，匯入新 egg（或將啟動指令改為 `node scripts/updater/supervisor.mjs`）並依照 `guides/automatic-updates.md`。請先備份資料庫：含資料庫遷移的版本無法僅靠更新程式回復。
- 更新日誌論壇：建立論壇頻道，將 `ANNOUNCEMENT_CHANNEL_ID` 設為它，並給機器人檢視頻道、傳送訊息（建立貼文）、在討論串中傳送訊息、讀取訊息歷史、附加檔案、嵌入連結與管理頻道（用於標籤）權限。新頻道會為兩個應用的每個 2.0.x 版本取得一則貼文，機器人在前；舊頻道中的貼文保持原狀。
- 重新匯入 egg 後憑證變數會變為隱藏；面板管理員必須在 **Admin → Servers → Startup** 下檢查它們。

## [2.0.0] - 2026-11-25

### Highlights

- 專為在單一忙碌伺服器中穩定運作而設計：分離的資料庫連線池、批次寫入封存、有上限的快取、針對慢速服務的熔斷器與冷卻，以及在 PostgreSQL 中斷時仍持續運作的機器人。
- 全面稽核後的安全強化：機器人只服務允許的伺服器、不開放任何網路連接埠、拒絕帶憑證請求的重新導向、限制上游回應大小，且預設絕不提及任何人。
- 新的 `/poker` 啟動 Arrakis Hold'em，一個由儀表板代管、使用虛擬籌碼的德州撲克 Discord Activity；新的 `/leaderboard` 依 Solari 排名玩家。
- 機器人與儀表板的版本公告現在來自儀表板的更新日誌 API，依產品標示，且由機器人作為唯一的 Discord 發布者。
- 所有面板煥然一新且外觀一致，已發布的面板原地更新。
- 版本以附總和檢查碼的原始碼封存檔搭配 Node.js 24 Pterodactyl egg 發布，取代容器映像。

### Upgrading from 1.11.7

- 請先備份 PostgreSQL 資料庫與伺服器的 `.env`（[guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md)）。
- 匯入新的 Pterodactyl egg，將 `RELEASE_TAG` 設為 `v2.0.0` 或 `latest`，然後重新安裝。GHCR 映像不再發布，因此使用映像的伺服器必須將設定移轉到新 egg。
- 將 `DASHBOARD_URL` 設為提供 `/api/v2/changelog` 的儀表板 HTTPS 來源。版本公告仍需要 PostgreSQL。
- 可選設定：`ALLOWED_GUILD_IDS`（預設為 `GUILD_ID`）、`DATABASE_POOL_MAX`、`DATABASE_BACKGROUND_POOL_MAX`、`DATABASE_STATEMENT_TIMEOUT_MS`、`RUNTIME_METRICS_INTERVAL_SECONDS`、`HEALTH_FILE` 與 `MESSAGE_ARCHIVE_RETENTION_DAYS`（預設關閉；刪除為永久性）。見 `.env.example`。
- 要使用 `/poker`，請在機器人的 Discord 應用程式啟用 Activities，將根 URL 對應到儀表板主機，並在儀表板設定 `POKER_ACTIVITY_ENABLED=true`（[guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)）。
- 首次啟動時，遷移在 advisory lock 下執行一次，機器人拒絕以較新的結構描述啟動。確認 `METRICS` 紀錄行回報 `ready=yes`。若要回復，依照操作手冊並還原升級前的備份。

### Added

- 執行階段指標：每 `RUNTIME_METRICS_INTERVAL_SECONDS`（預設 60）一行健康摘要，含事件迴圈延遲、記憶體、gateway ping、資料庫可連線性與連線池壓力、封存緩衝深度、Discord 速率限制與開啟的上游熔斷，外加警告。設定 `HEALTH_FILE` 可另寫成 JSON 供容器健康檢查。機器人仍不開放任何連接埠。
- 版本化資料庫遷移：`schema_migrations` 資料表、依序在 advisory lock 下套用一次的遷移，以及拒絕以較新版本的結構描述啟動。
- 帶延遲預算的負載與浸泡測試（`npm run test:load`，CI 中也執行）、每週分組的 Dependabot 更新，以及含備份、還原演練、健康訊號與回復步驟的[操作手冊](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md)。
- 新增 `/poker`，開啟 Arrakis Hold'em，一個由 Arrakis Control 儀表板代管、使用虛擬籌碼的德州撲克 Discord Activity，最多四名玩家，可選 AI 對手。籌碼絕非 Solari。機器人只負責啟動 Activity；若 Discord 拒絕，成員會收到私人通知。需要在機器人的應用程式上啟用 Activities 與 URL 對應，並在儀表板設定 `POKER_ACTIVITY_ENABLED=true`。見 [guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)。
- 新增為儀表板確定性匯出附日期的機器人版本歷史（`scripts/sync-dashboard-changelog.mjs`），含格式驗證與防止覆寫無關檔案的保護。刻意設計為手動執行，讓人審閱公開說明；見 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。
- 新增 `/leaderboard`，公開的分頁 Solari 排行榜。它依 Dune Console 玩家名錄與各玩家 `solaris-coin` 總額排名玩家，以十進位字串保存餘額，排名快取五分鐘，並將 First/Previous/Next/Last 控制項綁定給請求者 15 分鐘。列於 `/help` 的 Community & World 下。

### Changed

- 預設以單一分片執行（`TOTAL_SHARDS=1`）；仍接受 `auto`。一個伺服器一律由一個分片服務。
- 互動在慢速作業前先確認回應。群組指令的身分組檢查讀取 Discord 隨互動傳來的身分組而非 REST 查詢，`/bot reload` 先延後回應，表單開啟前必須執行的查詢（客服單、客服單評價、玩家連結、語音改名與上限）有 2 秒限制。
- Dune Console 與主機面板呼叫依 API 區域使用熔斷器（5 次失敗開啟 30 秒）、有界佇列的並行上限，以及共用相同的進行中讀取。`/server status` 與風暴地圖讀取快取 10 到 15 秒。
- 呼叫慢速服務的指令設有每使用者冷卻：`/server status`、`/server vps`、`/player list`、`/player profile` 和 `/backup list` 為 10 秒；更新檢查 30 秒；備份建立、匯入與下載 60 秒。
- 等級、排行榜、成就與成員卡片在工作執行緒上編碼 PNG，靜態面板橫幅予以快取，圖片作業不再阻塞 gateway。
- PostgreSQL 中斷不再使機器人停止。啟動時等待並以退避重試，執行中斷線會記錄並在下一次查詢時替換。
- 版本公告一律先發布所有新的機器人版本再發儀表板，各產品由舊到新，因此最新版本位於頻道底部，每次執行都以相同順序發布。超過單一 Discord 訊息的說明會接續在最多四則後續訊息（「part 2 of 3」）中而非截斷；一張回執仍涵蓋整個版本，因此不會重複發布。
- 單一忙碌公會的穩定性：分離的互動與背景 PostgreSQL 連線池，可設定大小與陳述式逾時（`DATABASE_POOL_MAX`、`DATABASE_BACKGROUND_POOL_MAX`、`DATABASE_STATEMENT_TIMEOUT_MS`）；以有界緩衝批次插入訊息封存，在編輯、刪除與關閉前清空；在成員冷卻期間略過 XP 資料庫作業；以清掃器限制 Discord 訊息快取；並新增可選的封存保留期限（`MESSAGE_ARCHIVE_RETENTION_DAYS`，預設關閉）。
- CI 與發布安全性與儀表板一致：固定 action 版本、驗證合併佇列與 V2 推送，並在授予獨立 publish 作業寫入權限前驗證附總和檢查碼的原始碼成品。
- 以附總和檢查碼的原始碼封存檔與 Node.js 24 Pterodactyl 安裝程式取代機器人專屬的 GHCR 映像版本與 egg。既有的映像式安裝必須匯入新 egg 並重新安裝或移轉設定。
- 從儀表板的公開更新日誌 API 讀取版本公告，而非 GitHub。請設定 `DASHBOARD_URL` 並部署具備該 API 的儀表板；資料過時、不完整或無法取得時暫停發布與重播。沿用既有 PostgreSQL 回執。
- 將所有更新日誌處理移入 `modules/changelog/`，使用單一產品登錄表。每則 Discord 貼文現在在標題下標明產品（Discord 機器人或網頁儀表板）並使用產品專屬強調色，機器人是兩項產品唯一的 Discord 發布者。既有標題、回執與歷史匯入不變，因此不會重新發布。版本卡片於下次面板重新整理時換成新版面。
- 驗證並限制儀表板版本回應、套用 HTTP 逾時與有界快取，並將最後已知的正常資料標示為過時。保留頻道鎖、持久的公告回執、已刪除訊息紀錄與重播保護；沒有 GitHub 更新日誌備援。
- 發布自動化會檢查套件與 lockfile 版本，並在 main 分支 CI 成功後為每個新版本附上帶版本號、含 SHA-256 總和檢查碼的原始碼封存檔。
- 以現代外觀重新設計所有 Discord 面板：共用的靛藍色盤與語意狀態色（`panelStyle.ts`）、句首大寫的橫幅文字、以中性用語取代 Dune 主題文案與表情符號，並為 `data/images/` 中全部 31 張圖片重新產生漸層美術（可用 `node scripts/generate-panel-artwork.mjs` 重現）。圖片檔名、面板鍵值、自訂 ID、指令名稱與遊戲內橋接名稱不變，已發布的面板原地更新。身分組、規則與機器人控制的標題已變更；匯入歷史時仍可辨識舊標題。等級卡片、排行榜卡片與公告卡片使用相同色盤。`createDuneBanner` 現在是 `createPanelBanner`。
- 等級身分組階級與成就名稱不變，因為它們對應既有伺服器身分組。

### Fixed

- 安全性：機器人現在會離開 `ALLOWED_GUILD_IDS`（預設 `GUILD_ID`）以外的任何伺服器，但若允許的伺服器一個都不存在，絕不離開任何伺服器。斜線指令僅註冊為伺服器安裝與伺服器情境。
- 安全性：拒絕 `.` 與 `..` 的 Dune Console 路由參數、拒絕帶憑證與附件請求的重新導向、限制 Dune Console、Discord Adapter 與 Convoy 回應大小、藍圖稽核下載僅限 Discord 的 CDN、伺服器以外時 `StaffOnly` 前置條件採拒絕，並將客戶端預設為 `allowedMentions: { parse: [] }`。見 [guides/security-audit.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/security-audit.md)。
- 當管理器啟動期間較後的分片失敗時，停止已在執行的分片程序。
- 一次性的版本公告歷史匯入限制為 10,000 則訊息。若達到上限，即停止且不將匯入標記為完成、也不發布公告，而非冒著因掃描不完整而重複的風險。

### Removed

- 上線前移除機器人內建的管理儀表板工作（OAuth、工作階段、速率限制、框架橋接與 gateway）以縮小攻擊面。機器人不再監聽任何 HTTP 連接埠，也不再依賴 Discord-Dashboard beta。程式碼保留在 git 歷史中，供未來另行審查的版本使用。版本公告仍透過 `DASHBOARD_URL` 讀取儀表板的公開更新日誌 API。

### Verification

- 建置、lint、型別檢查、完整測試套件、負載與浸泡測試，以及正式環境相依套件稽核，均在 Node.js 24 的 CI 上通過。
- 發布前未驗證：實際 Discord（包括分段版本貼文）、PostgreSQL、Dune Console、Node.js 24 上的 Pterodactyl 安裝、撲克 Activity 啟動，以及版本發布。
