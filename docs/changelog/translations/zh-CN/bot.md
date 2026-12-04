# Arrakis Control Bot 更新说明（简体中文）

<!-- docs/changelog/bot.md 的译文。须与原文的章节和条目数量一致，否则不会使用此译文。 -->

## [2.0.15] - 2026-12-04

### 新增

- 在游戏里直接向 AI 提问。在地图聊天中以 **Arrakis** 加上问题开头发送消息，例如"Arrakis 下一场风暴什么时候来？"，机器人的聊天机器人会在片刻后于同一地图聊天中回复你，并带有 **[Arrakis AI]** 标记。它知道 Discord 聊天机器人知道的一切：常见问题、工作人员教过的和学到的回答、命令列表、风暴、服务器状态、Solari 排行榜、网络搜索，以及在 `CHATBOT_AI` 开启时机器人自己的 AI 模型。问题和回答也会显示在该地图的 Discord 桥接频道中。它在 `CHAT_BRIDGE_ROUTES` 中的地图上工作，只要聊天桥接和聊天机器人开启就会开启；设置 `GAME_CHAT_AI=off` 可关闭。每位玩家每 15 秒可提问一次（`GAME_CHAT_AI_COOLDOWN_SECONDS`），每张地图每分钟最多 6 条回答（`GAME_CHAT_AI_PER_MAP_PER_MINUTE`）。`GAME_CHAT_AI_TRIGGER`、`GAME_CHAT_AI_TAG` 和 `GAME_CHAT_AI_MAX_LENGTH`（400 字符）可更改唤醒词、标记和回答长度。设置 `GAME_CHAT_AI_GUILD_CHAT=on` 后，它也会在公会聊天中回答（游戏中公会聊天和队伍聊天是同一个），只在该公会的聊天中回答，且绝不会把公会聊天发到 Discord；这需要 `chat.guild.*` 的写入权限和 `chat.intercept` 的读取权限。附近聊天和私聊永远不会回答。
- 每个更新日志帖子都有 **Translate · Übersetzen · Traduire** 按钮。更新日志论坛中的版本帖子、其说明的每个部分以及 `/changelog` 现在都带有该按钮，按下后会以你的 Discord 语言单独显示整个版本的副本。说明来自控制面板的已翻译版本说明；控制面板尚未翻译的版本，会在 `CHATBOT_AI` 开启时由机器人自己的 AI 模型翻译（每个版本第一次按下可能在 CPU 上需要几分钟，之后即时显示），否则以英语显示并附一行说明。现有版本帖子会在机器人下次启动时通过原地编辑获得按钮，因此不会重新发布任何内容。
- 机器人的 README 现在附上了我们的社区 Discord 链接：[discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU)。

### 修复

- 自动帖子上的 **翻译** 按钮现在会以你自己的语言在私人副本末尾附上说明。以前，使用西班牙语、日语等新语言的成员看到的这条说明是法语。

## [2.0.14] - 2026-12-03

### 新增

- `/advent` 在 Discord 中显示控制面板的圣诞降临日历：今天的小门及其免费游戏礼物、下一扇门何时打开（12 月 1 日至 25 日，每天美国东部时间午夜 12 点）、仍可领取的往日礼物，以及一个去控制面板领取的按钮。礼物会在退出游戏后一两分钟内送达游戏。与 `/roadmap` 一样需要 `DASHBOARD_URL`。
- 机器人新增 10 种语言。除英语、德语和法语外，现在还能用中文（简体和繁体）、意大利语、日语、韩语、波兰语、葡萄牙语（巴西）、俄语、西班牙语（西班牙和拉丁美洲）和土耳其语回复。Discord 的更多语言将在后续版本中加入。每位成员都会以其 Discord 设置的语言收到命令回复、按钮、菜单、表单和自动补全建议，斜杠命令的说明也会在 Discord 的命令选择器中以该语言显示。自动帖子上的 **翻译** 按钮同样支持所有这些语言。Discord 语言不在列表中的成员会收到服务器的语言，其次是英语。设置 `BOT_TRANSLATIONS=false` 仍会让所有回复保持英语。
- 更快的自动更新。更新监督程序现在每 2 分钟检查一次 GitHub（`AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`；在新设置未设定时，旧设置仍然有效）。没有 `AUTO_UPDATE_GITHUB_TOKEN` 时最多每 5 分钟检查一次，因为 GitHub 每台服务器每小时只允许 60 次匿名请求；有令牌时，未变化的响应不计成本。达到 GitHub 速率限制时，它会等到 GitHub 的重置时间，而不是再次请求。控制面板的版本信号改为每 10 秒读取一次，而不是 30 秒。
- 机器人可以自己接收 GitHub 的版本发布 Webhook。在面板中为机器人服务器分配第二个端口，设置 `AUTO_UPDATE_WEBHOOK_PORT` 和 `UPDATE_WEBHOOK_SECRET`，并将机器人仓库的发布 Webhook 指向它：机器人会在发布后几秒内更新，无需经过控制面板。只有来自机器人自身仓库的已签名发布推送才会触发检查，发布内容仍会照常验证。
- 更新支持 Pterodactyl 面板。有了 `PTERODACTYL_URL` 和应用 API 密钥（`PTERODACTYL_APPLICATION_KEY`，Servers 读写权限），监督程序会让服务器的启动命令和 Docker 镜像与所安装的每个版本的 egg 保持一致，其他设置一概不动。有了客户端 API 密钥（`PTERODACTYL_CLIENT_KEY`），它还会重启服务器一次让更改生效。由于 Pterodactyl 无法通过 API 编辑 egg，新版 egg 增加的变量会在控制台中列出。机器人本身永远看不到这些密钥。

### 修复

- 工单评价表单现在接受成员自己语言的"是"和"否"（"Ja"、"Nein"、"Oui"、"Sí"、"はい"等）。之前只接受英语单词，德语的"Nein"还放不进输入框。

### 升级

- 导入新的机器人 egg 以启用每 2 分钟的更新检查（它用 `AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`），并设置 `AUTO_UPDATE_GITHUB_TOKEN`。新的监督程序会在本次更新后的下一次重启时开始运行。

## [2.0.13] - 2026-12-02

### 新增

- 机器人支持德语和法语。它会以每位成员 Discord 设置的语言回复：命令回复、按钮、菜单、表单和自动补全建议以英语、德语或法语显示。使用其他 Discord 语言的成员，若服务器语言是德语或法语则收到该语言，否则收到英语。斜杠命令的说明在 Discord 的命令选择器中也有德语和法语版本，而命令名称对所有人保持不变。机器人自行发布的帖子保持英语（见下方的翻译按钮），版本发布帖和图片卡片也一样。设置 `BOT_TRANSLATIONS=false` 可让所有回复保持英语。
- 机器人的自动帖子新增 **翻译** 按钮。面板（规则、常见问题、身份组、工单、音乐、语音等）、风暴警报和欢迎消息现在都有 **Translate · Übersetzen · Traduire** 按钮，会以你的 Discord 语言向你单独显示该帖子的副本。现有面板会在机器人下次启动时获得该按钮。
- `/leaderboard dungeons` 和 `/leaderboard solaris` 在顶部显示本周竞赛：本周地下城通关次数最多（或赚取 Solaris 最多）的三个角色、每个名次的奖品，以及上周的获胜者、他们赢得的 Solaris 和是否已发放。与 Discord 提醒一样需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- AI **工单助手** 会在支持工单中率先回复成员。它会读取工单表单，并立即根据常见问题、工作人员教过的回答、命令列表和网络搜索作答，在 `CHATBOT_AI` 开启时使用聊天机器人自己的 AI 模型。每条回答都有 **联系工作人员** 按钮和 **已解决，关闭工单** 按钮。当它帮不上忙、成员要求真人（英语、德语或法语）、给出最后一条回答后（`TICKET_ASSISTANT_MAX_REPLIES`，默认 4），或工作人员一回复或认领工单时，它就会把工单交给工作人员：提及一次工作人员身份组，把工单卡片标记为 **等待工作人员**，之后即使重启也不会再在该工单中回复。玩家举报会直接交给工作人员（`TICKET_ASSISTANT_SKIP_CATEGORIES`）。默认关闭：设置 `TICKET_ASSISTANT=true`。助手开启期间，聊天机器人不再回复工单频道中的提及。

### 变更

- `/leaderboard solaris` 会计入玩家所拥有基地中存放的 Solaris 硬币，在银行和随身 Solaris 旁显示为"基地中"。共同拥有的基地只计入其所有者，因此不会重复计算。
