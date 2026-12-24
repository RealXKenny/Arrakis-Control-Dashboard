# Arrakis Control Bot 更新说明（简体中文）

<!-- docs/changelog/bot.md 的译文。须与原文的章节和条目数量一致，否则不会使用此译文。 -->

## [3.0.5] - 2026-12-24

### 新增

- 加工冰回收：玩家在游戏内交易所上架 Processed Ice，由机器人收购，Solari 在交易所领取。设置 `ICE_BUYBACK_PRICE` 和 `GAME_DATABASE_URL` 之前处于关闭状态。
- 机器人连接到 Dune 游戏数据库时会记录日志。

### 变更

- 每个面板都有了专属图片。

## [3.0.4] - 2026-12-23

### 变更

- `/chat feedback` 会逐条显示评价者、问题、回答和消息链接。
- 公会身份组名称为 `・公会名`，除非设置了 `GUILD_ROLES_EMOJI`，否则不带盾牌表情。公会聊天频道保留表情。
- 在支持身份组图标的服务器上，公会身份组会获得专属图标（身份组颜色的徽章，带公会首字母）。管理人员设置的图标会保留。
- 机器人在消息、按钮和菜单中显示的每个表情，现在都是它自己的沙漠主题图标，首次启动时上传到应用。

### 修复

- 无人应答的 `/duel` 挑战现在会在时间到后立即更新面板。
- 3.0.3 之后，Solari、地下城和 PvP 排行榜以及交易汇率面板停止更新，并报错“not a recognized panel owned by this bot”。机器人现在能识别使用自有表情的帖子。
- 欢迎面板显示了两个翻译按钮；现在只保留面板下方的那个。
- 启动时当多个功能同时向 Discord 请求成员列表时出现的“Unable to verify existing members”。

## [3.0.3] - 2026-12-23

### Added

- 从仪表板发送的公告最多可附带 4 张图片、GIF 或视频。
- 欢迎面板：设置 `WELCOME_PANEL_CHANNEL_ID`，机器人会自动保持其内容最新，并带有翻译按钮。
- 机器人拥有一套专属的沙漠主题表情，并在面板和按钮中使用。启动时会自动上传缺失的表情。
- 实时悬赏榜：设置 `BOUNTY_BOARD_CHANNEL_ID`，即可用一条消息列出所有进行中的悬赏及其目标、奖励和发布者。需要仪表板 3.0.3。

### Changed

- 重启后不再编辑内容已经正确的面板。
- 当 Pterodactyl egg 的描述中没有版本号或版本号较旧时，更新现在会刷新该 egg。
- 当机器人语言设置为英语时，翻译按钮会使用你的 Discord 语言，而不是提示该帖子已经是英语。
- **更新前请注意：** RabbitMQ 证书不再随机器人一起提供。如果 `RABBITMQ_CA_FILE` 指向 `certificates/` 内，请先上传你自己的副本（例如 `rabbitmq-ca.pem`），并让该设置指向它。
- 控制台更安静：正常状态的 `METRICS` 行每 6 小时输出一次，单次速率限制不再发出警告，重复的聊天桥接和 Console 警告只打印一次。
- 机器人发送的文本消息，包括命令回复、通知和私信，现在统一使用同一种面板样式。
- Twitch 直播提醒现在是带预览和观看按钮的面板。`TWITCH_CHANNELS=all` 或空列表会通报所有 Dune: Awakening 直播；指定列表则只在这些频道播放该游戏时通报。
- 面板插图已重新绘制为沙漠场景，有沙丘、月亮和飘扬的香料。
- 常见问题的第一步现在指向欢迎频道。

### Fixed

- “Players online” 频道不再同时被统计计数器和实时玩家人数改名，此前这会导致其图标来回切换并刷满审计日志。
- 在 `/duel` 挑战上点击接受和拒绝可能会因 “Unknown interaction” 而失败，其他按钮也可能被响应两次。
- 机器人启动时未发布公会名册帖子。
- 无法发送绑定提醒。
- Discord 已经丢弃的按钮点击曾被记录为错误。
- Discord 邀请链接已替换为当前链接。
- 仪表板更新日志同步现在包含翻译文件，因此其拉取请求可以通过检查。

## [3.0.2] - 2026-12-23

### Changed

**绑定提醒**（默认关闭）：启用 `LINK_REMINDER=true` 后，尚未绑定角色的新成员会收到一条私信。

- **双人审批封禁**（默认关闭）：启用 `BAN_SECOND_APPROVAL=true` 后，`/moderation ban` 会等到第二名管理人员批准后才执行。
- 聊天机器人对游戏的了解大大增加：AI 模型现在会阅读完整的 wiki 文章，而不只是开头几行。在启用 AI 的新 Pterodactyl 服务器上，安装程序会在安装过程中下载模型。
- 聊天机器人的 `large` AI 模型现在是 Qwen 3.5 9B（此前为 Qwen 2.5 7B）。启用 `CHATBOT_AI_MODEL=large` 时只需下载一次，约 5.7 GB。较新的模型不再把整个回复都花在“思考”上。
- 聊天机器人回答反馈：启用 `CHATBOT_FEEDBACK=true` 后，成员可以用 👍 或 👎 给回答评分，管理人员可通过 `/chat feedback` 查看评价较差的回答。

### Added

- `npm run i18n:coverage` 会报告每种语言中缺失的机器人文本（b202）。
- 可在 `/notify` 中将某一类私信暂停一周，并用同样的方式提前恢复（b227）。
- `/gifts`：节日秘密礼物交换活动。成员提交愿望单参加，管理人员抽签，每位成员会收到自己要送礼的对象（b238）。
- **任务板**：使用 `/job` 发布和承接合同与制作订单，与仪表板新的 Jobs 页面共享。
- **公会名册帖子**：设置 `GUILD_ROSTER_CHANNEL_ID`，机器人会在该频道持续发布各公会的成员列表。
- **资源报告**：设置 `RESOURCE_REPORT_FILE`，记录 30 天内的内存、处理器和磁盘使用情况，便于规划托管。
- **`/unwrapped`**：在 Discord 中查看你自己的年度回顾。
- **图片卡片更快**：头像只下载一次并重复使用。
- **游戏成就**：`/achievements` 现在还会显示你在游戏中的地下城挑战和专精等级。
- **配装、借贷、锦标赛和剪辑**：`/build`、`/loan`、`/tournament` 和 `/clip`，与仪表板共享。
- **奖项与导师**：使用 `/award` 在与仪表板共享的社区奖项中投票，`/mentor` 会开启一个求助子区并提及你的导师身份组（`MENTOR_ROLE_ID`）。
- **节日抽奖系列**：`/giveaway series` 可安排每天一场抽奖，最多十二场。
- **游戏新闻**：设置 `GAME_NEWS_CHANNEL_ID`，即可在一个频道中接收来自 Steam 的 Dune: Awakening 官方公告。
- **任务提醒**：在仪表板上选择接收的成员会通过私信收到到期任务及其目标进度。
- **周年纪念**：设置 `ANNIVERSARY_DATE` 后，每个周年都会在名人堂频道中庆祝。
- 工单台：管理人员可以从仪表板回复、认领、关闭和重新打开工单（3.0.2）。设置 `TICKET_DESK=false` 可将其关闭。
- 聊天机器人的回答（#231）末尾会附上涵盖该问题的仪表板页面链接。
- `/server queue`（#136）：登录前查看在线玩家数与服务器名额的对比。
- 聊天机器人补丁说明（#201）：聊天机器人可以回答有关 Funcom 近期补丁说明的问题。
- PvP 击杀动态（#176）：设置 `PVP_FEED_CHANNEL_ID`，在 Discord 中发布新的 PvP 击杀。
- 新年倒计时（#240）：设置 `NEW_YEAR_CHANNEL_ID`，从 12 月 26 日起每天发布一条帖子。
- 音效预设（#216）：`/music sound` 提供低音增强、清晰高音、nightcore、慢速和 8D。
- AutoMod 每周摘要（#199）：设置 `AUTOMOD_SUMMARY_CHANNEL_ID`，管理人员每周一都会收到本周统计。
- 带条件的身份组菜单（#198）：`/roles add` 支持 `min-level`，低于该等级的成员无法选择该身份组。
- 性能警报（#232）：当机器人本身运行缓慢或占用内存过多时，服务器健康警报现在也会提示（`HEALTH_ALERT_REPLY_P95_MS`、`HEALTH_ALERT_BOT_MEMORY_MB`）。
- 管理报告（#332）：按管理员统计案件，并可查看最近 7 天或 30 天。
- Twitch 通告（#193）：当列表中的 Twitch 频道开播时发布消息。
- `/leaderboard rival`（#177）：将你的角色与另一名玩家比较，看看谁领先。
- `/leaderboard friends`（#226）：只包含你关注玩家的私密 Solari 排名。
- 指南中新增管理人员手册（#97）。
- 每周公会战报告（#119）：设置 `GUILD_WARS_REPORT_CHANNEL_ID`，每周一发布上周的顶尖公会和最激烈的对抗。需要仪表板 3.0.2。

## [3.0.1] - 2026-12-21

### Added

- 管理人员工单工具（#200、#230、#131）：`/tickets queue`、`/tickets priority` 和 `/tickets similar`。
- 跨频道刷屏（#168）：设置 `CROSS_CHANNEL_SPAM_CHANNELS` 后，在达到该数量的频道中发送的相同消息会被删除，发送者会被禁言。
- `/trivia` (#207), `/maintenance` (#197) and `/spotlight` (#192).
- `/roadmap` 现在会列出仪表板路线图文件中的条目，这些条目没有 GitHub 链接。
- 时间现在采用纽约时间（ET）：提醒、游戏聊天、图表、消息日志日期、每日清理和命令计数。未设置时区时，慢速模式计划、时间计数器和每日提示默认使用 America/New_York。
- 屏蔽词和刷屏内容不会进入游戏聊天（#185、#218）：`AUTOMOD_BLOCKED_WORDS` 中的词语不会被转发，每名成员每十秒最多可从一个频道发送五条消息。
- `/friends online`（#217）列出你关注的玩家中有哪些正在游戏中。
- 管理证据与年度总计（#167、#243）：`/moderation evidence` 为案件附加备注或链接，`/moderation report` 按类型统计一年的案件。
- `/duty on` 和 `/duty off`（#166）为管理人员授予或移除 `DUTY_ROLE_ID` 中设置的身份组。
- `/answer`（#215）：管理人员可以保存回复，并按名称发布。
- `/temprole`（#212）：管理人员授予一个到期自动收回的身份组。拥有管理权限的身份组会被拒绝。
- `/report-scam`（#213）：成员可将诈骗私信私下转交给管理人员，其中的链接会被禁用。
- `/lyrics`（#186）显示当前播放歌曲的歌词。
- 每周名人堂帖子（#181）：设置 `HALL_OF_FAME_CHANNEL_ID`。
- `BOT_TEXT_ONLY`（#132）使回复中不再包含生成的横幅图片。
- 慢速数据库查询会被记录，但不记录其中的值（#189）；阈值由 `DATABASE_SLOW_QUERY_MS` 设置。
- `/bank history`（#121）：查看你过去的存款和取款记录，每页十条。需要仪表板 3.0.1。
- `/bounty mine`（#123）：查看你发布的悬赏，进行中的排在前面，然后是已结束悬赏的结果。需要仪表板 3.0.1。
- 机器人现在以 MIT 许可证发布。
- 每日市场报告（#124）：设置 `MARKET_REPORT_CHANNEL_ID`，每天发布价格变动最大的项目。需要仪表板 3.0.1。
- 自定义等级卡片（#126）：`/level card` 可为你的 `/level rank` 卡片从五种颜色中选择一种。
- 隐藏成就（#127）：`/achievements` 面板上有四个隐藏成就，在解锁前显示为 `???`。
- 语音经验值（#125）：被静音的成员不再获得语音经验值，也不再算作他人的陪伴者。
- 决斗（#122）：`/duel` 向某位成员发起抛硬币或掷骰子挑战，双方从各自的玩家银行押上相同赌注，没有抽成。需要仪表板 3.0.1。
- 管理案件编号（#128）：管理人员的每次警告、撤销警告、禁言、踢出、封禁和解封都会获得编号。`/moderation case` 可查询单个案件，`/moderation cases` 列出某位成员的案件。需要数据库。

### Fixed

- 每月排行榜回顾现在在纽约时间凌晨 12:00 切换，每日市场报告从纽约时间上午 8:00 起发布。
- 当仪表板版本过旧、无法支持 `/bank pay` 时，现在会如实提示，而不是显示 “The bank did not answer”。

## [3.0.0] - 2026-12-21

### Added

- `/bank pay`（#120）：从你的玩家银行向另一位已绑定的成员发送 Solaris，可附带备注。大额付款会要求你确认，双方都会通过私信收到收据。需要仪表板 3.0.0。
- 为管理、机器人、成员加入、成员离开、地图、消息、语音、AutoMod 和系统日志分别设置日志频道。每项均为可选，留空则沿用之前的频道；地图和语音日志为新增项，设置前处于关闭状态。参见 [guides/logging.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/logging.md)。
- `/bot restore-member-posts`（所有者）会重新发布缺失的欢迎和告别卡片，且不提及任何人。
- 来自仪表板的经验值加成和等级身份组（#88）。管理员可在仪表板的 **Discord bot** 页面安排双倍经验值并为社区等级选择身份组；机器人会在 `LEVEL_ANNOUNCEMENT_CHANNEL_ID` 中公告每次加成的开始和结束，并授予和移除等级身份组。带有管理或管理员权限的身份组永远不会被发放。启动时会创建新表 `community_level_boosts` 和 `community_level_custom_roles`。需要仪表板 3.0.0。

### Changed

- 日志、欢迎和告别卡片重新设计：每种类型有专属颜色和图标，显示成员头像、可点击的提及，以及小号字体的 ID。大型欢迎和告别横幅图片已移除，命令自动补全不再记录到日志。

## [2.1.2] - 2026-12-19

### Fixed

- 当公会或阵营身份组同步无法读取 Discord 玩家绑定时，避免重复的 Console 请求和警告日志。
- 从 MediaWiki 摘要中去除内联 HTML 标签，避免标签名泄漏到回答中。

## [2.1.1] - 2026-12-16

### Added

- 每月排行榜回顾（#59）。设置 `MONTHLY_RECAP_CHANNEL_ID`（也可在仪表板的 Discord bot 页面设置），机器人会在每月第一天发布上月 Solaris、PvP 和游戏时长榜单的前三名和上升最快者，以及本月的地下城挑战和新的地下城纪录，并附上仪表板上完整榜单的链接。机器人每月在新的 `bot_monthly_leaderboards` 表（启动时创建）中保存一份榜单快照，因此首次回顾会在启用一个月后发布。需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#monthly-leaderboard-recap)。
- 升级未解决的健康警报（#66）。服务器健康警报在 `HEALTH_ALERT_ESCALATE_MINUTES`（默认 15；0 表示关闭）之后仍未解除时，会通过私信向服务器所有者或 `HEALTH_ALERT_ESCALATE_USER_IDS` 发送一次通知，并附上警报链接；频道中会收到一条说明已通知谁的提示。警报解除时他们也会收到私信，**Server health recovered** 帖子现在会将每个问题链接到对应的警报。重启既不会重复发送私信，也不会遗忘。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-health-alerts)。
- 选择聊天机器人频道（#57）。管理人员可在仪表板的 **Discord bot** 页面（**Chatbot channels**，最多 25 个）或通过 `CHATBOT_CHANNEL_IDS` 选择聊天机器人响应提及的频道。在其他频道提及它时，只会收到一条简短回复，列出该成员可见的聊天机器人频道，最多每 10 分钟一次。仪表板的 Bot 页面现在支持列表类设置；对于低于 2.1.1 的仪表板，机器人会略过这些设置，它们仍只能通过环境变量配置。参见 [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#choosing-the-chatbot-channels)。
- 活动语音频道（#52）。设置 `EVENT_VOICE_CHANNELS=on` 后，Discord Events 标签页中的每个社区活动（仪表板会将已发布的活动放在那里）都会获得一个以其命名的语音频道，在开始前 10 分钟于 `EVENT_VOICE_CATEGORY_ID` 中开启。活动结束后，频道会在最后一人离开 15 分钟后删除；活动改名时频道也会改名。启动时创建新表 `bot_event_voice_channels`。默认关闭；需要 `DATABASE_URL` 和管理频道权限。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-voice-channels)。
- 封禁申诉（#54）。设置 `BAN_APPEAL_CHANNEL_ID` 后，被 `/moderation ban` 封禁的成员会在封禁前收到一条私信，其中包含原因和 **Appeal** 按钮。申诉会以卡片形式发送到该管理频道，包含封禁信息、警告点数和以往申诉，并附带一个讨论子区。**Accept and unban** 或 **Decline**（需要封禁成员权限，点击时检查）会关闭卡片并将决定私信告知成员。同一时间只处理一条待审申诉，被拒绝的成员可在 `BAN_APPEAL_COOLDOWN_DAYS`（默认 30；0 表示决定为最终结果）之后再次申诉。启动时创建新表 `bot_appealable_bans` 和 `bot_ban_appeals`。默认关闭；需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ban-appeals)。
- 聊天机器人会记住对话（#56）。10 分钟内的追问会结合你之前的问题：在问过“深沙漠夜里有多冷？”之后，“那极地低洼呢？”会被当作关于极地低洼的问题来回答，适用于频道、子区、私信和游戏聊天。引用了之前消息的回答带有 **Start fresh** 按钮（仅限提问的成员使用），输入 “start over” 效果相同。服务器成员现在也可以在相同的访问规则下通过私信与机器人聊天（`CHATBOT_DMS`，默认开启；这会添加 Discord 的非特权 Direct Messages 网关意图）。参见 [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#it-remembers-the-conversation)。
- 私信风暴提醒（#58）。风暴面板和 `/storm` 带有 **DM reminders** 按钮：选择一个或两个提前时间（10 分钟到 24 小时），机器人会在每场科里奥利风暴前按此时间私信你，使用你的 Discord 语言说明风暴何时到来以及深沙漠何时被重置。每场风暴中每条提醒只发送一次，重启也不例外，`/notify` 中的 Storm 开关可将其静音。启动时创建新表 `bot_storm_reminders` 和 `bot_storm_reminder_claims`；需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#storm-reminders-by-dm)。
- 免打扰时段私信（仪表板 #131）。成员的免打扰时段结束后，仪表板会将期间暂存的私信合并为一条发送，机器人会用成员的语言在单独的标题 “Alerts from your quiet hours” 下写出，并附上修改免打扰时段的链接。
- 使用你语言的图片（#63）。`/level` 等级卡片和排行榜按执行命令成员的语言绘制，香料警报地图按服务器语言绘制，使用与机器人文本相同的翻译。机器人现在自带 Noto 字体（约 10 MB，位于 `data/fonts/`），因此即使主机没有这些字体，日文、韩文、中文、西里尔字母和带重音符号的文本也能在机器人绘制的所有图片中正确显示。
- 切换绑定角色（#65）。开始使用新角色的成员在绑定面板上点击 **Switch Character**，输入角色名并输入游戏发送给该角色的验证码：绑定一步完成转移，旧绑定保留到验证码被接受为止，身份组和玩家银行仍归该成员所有。管理人员可在 `/userinfo` 的 **Link history** 下查看每位成员最近的绑定变更（绑定、从一个角色切换到另一个、解绑），记录保存在新的 `bot_player_link_history` 表中（启动时创建，每位成员最多 25 条）。
- 更清晰的 `/help`（#147）。命令现在分为 21 个更清晰的类别（庞大的 Community & World 列表拆分为 Your Character、Leaderboards、Market、Bank & Trading、Friends、Groups & Alerts、Voice & Music、Chatbot & Suggestions 和 Community Tools），列出了所有子命令（此前缺少排行榜、音乐和语音子命令以及右键 Apps 命令），每个命令都带有简短示例，`/help search:` 或 **Search** 按钮可按名称和描述查找命令。旧的 `community` 类别选项已移除；`/help` 现在直接打开 General。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 游戏聊天中显示来自 Discord 的图片（#138）。带图片的消息现在会以一行形式进入游戏聊天，显示发布者和一条简短说明：多张图片会计数（`[Discord] Kenny: our base [3 images]`），GIF 显示为 `[GIF]`，带剧透遮挡的显示为 `[spoiler image]`，Tenor、Giphy 或直接图片链接会变为 `[GIF]` 或 `[image]`，而不是缩短链接。不会向游戏发送任何图片数据、附件链接或文件名。参见 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#bot-and-discord-configuration)。
- 仪表板上的命令使用统计（#142）。机器人统计每个斜杠命令和上下文菜单命令每天的使用次数（启动时创建新表 `bot_command_usage`），并随每五分钟一次的管理数据发送最近 30 天的记录：每个用过的命令及其次数，以及无人使用的命令。仪表板的 **Discord bot** 页面在新的 **Command usage** 卡片中显示这些数据。仅统计次数，不含成员、频道或选项数据。需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 仪表板上的命令回复时间（#146）。机器人测量每个斜杠命令和上下文菜单命令从开始运行到结束所用的时间，并随每分钟一次的仪表板签到发送最近一小时的数据（总体以及使用最多的 15 个命令，包含中位数、第 95 百分位数和一秒内完成的数量）。仪表板的 **Discord bot** 页面在新的 **Reply times** 卡片中将其与“95% 在一秒内完成”的目标对比显示。仅包含命令名称和数字。请先更新仪表板：旧版仪表板会拒绝新字段，之后机器人签到时将不带该字段，直到重启。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 面向管理人员的崩溃报告（#143）。设置 `CRASH_REPORT_CHANNEL_ID`（也可在仪表板的 Discord bot 页面设置）后，当命令、按钮、菜单、表单或监听器发生意外错误时，会在该频道发布一份简短报告：发生位置、时间、错误内容以及机器人自身的堆栈行。成员数据会被排除（ID、名称、选项值和消息文本），同一错误重复出现时只在首份报告上更新计数而不再重新发布，每 10 分钟最多发出五份新报告。留空时关闭。参见 [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#crash-reports-for-staff)。
- 使用 `/crowd-alerts` 的服务器繁忙和空闲提醒（#137）。当在线玩家数降到你设定的“空闲”数值（适合加入）或达到“繁忙”数值（通常有活动）时，可请求私信通知。只有当人数越过你的数值时才会通知，每天最多一次；`/crowd-alerts show` 和 `/crowd-alerts off` 可查看和移除你的提醒。启动时创建新表 `bot_crowd_alerts`；需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-busy-and-quiet-alerts-crowd-alerts)。
- 使用 `/friends` 的好友上线提醒（#67）。用 `/friends add` 最多关注 20 名玩家，当其中有人登录游戏时会收到私信，并附有按钮可静音该好友或暂停所有好友提醒。`/friends list` 显示你关注的人，`/friends alerts` 暂停或恢复提醒。不想被关注的玩家可使用 `/friends hide`（其绑定角色将无法再被关注，现有关注会被移除）；`/friends show` 可撤销。仪表板的好友私信开关同样生效。需要 `DATABASE_URL`。
- 一条命令完成 AutoMod 设置（#55）。`/moderation automod` 会立即创建或更新机器人的 Discord AutoMod 规则，无需重启，且不受 `AUTOMOD_RULES` 设置影响，并可查看或删除这些规则。其 `alert-channel` 选项会将 Discord 针对每条被拦截消息的警报（含成员和消息内容）发送到管理频道，之后启动时只要 `AUTOMOD_ALERT_CHANNEL_ID` 为空，就保留该频道。需要管理服务器权限。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#discord-automod-rules)。
- 已知诈骗链接规则（#55）。新的 AutoMod 规则会拦截冒充 Discord 或 Steam 的链接（虚假 Nitro 礼物、仿冒登录页面、“免费 Nitro” 诱饵），同时绝不会匹配真实网址。默认开启（`AUTOMOD_SCAM_LINKS`）；可用 `AUTOMOD_SCAM_LINK_WORDS` 添加你自己的条目。
- 警告点数（#53）。`/moderation warn` 给予 1 到 10 点；在 `WARN_WINDOW_DAYS`（超过 30 天的期限）内达到 `WARN_TIMEOUT_STEPS` 中的某一档（默认 3 点：一小时，5 点：一天，8 点：一周）时，成员会被自动禁言，且绝不会缩短已有的更长禁言。成员会收到私信。`/moderation warnings` 显示成员的历史记录，`/moderation unwarn` 撤销一次警告。警告和撤销会显示在仪表板的成员历史中（仪表板 2.1.1）。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#warning-points)。
- 突袭模式（#79）。`/moderation raid` 一条命令即可开启突袭模式：文字频道启用慢速模式（默认 30 秒），暂停邀请，新成员暂扣待审。被暂扣的成员不会获得已验证身份组，若服务器没有该身份组则会被禁言。管理人员用 `/moderation raid action:admit` 逐一放行。`/moderation raid action:off` 将一切恢复原状。被暂扣的成员会被放行（或按管理人员选择踢出），突袭期间管理人员手动所做的更改会保留。突袭模式在重启后依然有效。可选的审核频道会显示一张实时卡片，列出被暂扣的成员。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#raid-mode)。
- 公会身份组和频道与服务器风格一致。公会身份组命名为 `🛡️・Sand Walkers`，每个都根据公会名称获得专属的双色渐变（低于加成等级 2 的服务器为纯色），位于 `───・🛡️ GUILDS・───` 分隔身份组下方，并按 A–Z 紧随其后排列：将分隔身份组拖到该区域应在的位置，公会身份组会跟随。公会聊天频道命名为 `🛡️・sand-walkers`，按 A–Z 排列在机器人创建的 `༺・🛡️ GUILDS・༻` 类别中（或你自己的 `GUILD_CHAT_CATEGORY_ID`）；不在任何类别中的旧频道会移入其中。机器人绝不会重命名或移动分隔身份组、该类别或任何非它创建的内容，并保留管理人员手动选择的颜色。新增设置 `GUILD_ROLES_EMOJI`、`GUILD_ROLES_DIVIDER` 和 `GUILD_CHAT_CATEGORY_NAME`（设为 `none` 可分别关闭），并在启动时创建新表 `bot_guild_layout`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#how-the-guild-roles-look)。
- 公会聊天频道（#81）。设置 `GUILD_CHAT_CHANNELS=on`（并设置 `GUILD_ROLES=on`），游戏内每个公会都会获得一个私密的 Discord 频道，仅其已绑定成员可通过公会身份组看到。公会的游戏聊天会发布到该频道，成员在频道中的消息也会发回公会的游戏聊天。频道每 5 分钟随公会身份组一起创建、改名和删除，可选放在 `GUILD_CHAT_CATEGORY_ID` 中；`GUILD_CHAT_CHANNELS=remove` 会全部删除。参见 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#guild-chat-channels)。
- 仪表板上的工单记录（#78）。工单关闭时，其记录会发送到仪表板，归档帖子带有 **View transcript** 按钮，而不是附加文本文件。只有开启工单的成员和管理人员能在仪表板打开它，仪表板会按其数据保留设置（`TICKET_TRANSCRIPT_RETENTION_DAYS`，默认 365 天）删除记录。没有仪表板（或版本低于 2.1.1）时，仍照旧附加文件。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.1.1。启动时新增 `tickets.transcript_url` 列。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#transcripts-on-the-dashboard)。
- 工单类别管理身份组和回复计时器（#77）。每种工单类型（Account & Linking、Technical Support、Report a Player 等）可通过 `TICKET_<TYPE>_ROLE_ID` 设置专属管理身份组，否则使用 `TICKET_STAFF_ROLE_ID`：该身份组可查看此类型的工单，并且在工单开启或 AI 工单助手转交时只提及它。设置 `TICKET_WAIT_ALERT_MINUTES` 和 `TICKET_WAIT_ALERT_CHANNEL_ID` 后，超过该时间仍无管理人员回复或认领的工单会在该频道中提示一次，并显示已等待时长。启动时创建新表 `bot_ticket_waits`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ticket-category-staff-roles-and-answer-timers)。
- 保存音乐播放列表（#75）。`/music playlist save` 将正在播放的歌曲和队列以某个名称保存，`/music playlist play` 之后可重新加入队列，`/music playlist list` 和 `delete` 用于管理；每位成员最多 10 个。每个播放列表都有一个简短的分享码，服务器中任何人都可以播放。播放播放列表遵循常规队列规则（音乐频道、队列上限）。启动时创建新表 `bot_music_playlists`。参见 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#saved-playlists)。
- DJ 身份组和投票跳过（#76）。设置 `MUSIC_DJ_ROLE_ID` 后，拥有该身份组的成员可以跳过、暂停、继续任意歌曲并调节音量，还能像 Owner 身份组一样清空队列或停止播放。音乐频道中的其他人可以用 `/music skip` 或 **Skip** 按钮投票跳过不是自己点的歌曲；当半数听众同意时即跳过。只计算音乐频道中未被关闭收听的成员，每首歌重新投票。参见 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#dj-role-and-vote-skip)。
- 新账号审核（#80）。设置 `NEW_ACCOUNT_MIN_AGE_DAYS` 后，Discord 账号注册时间短于该值的成员在加入时会被暂扣：他们获得受限身份组 `NEW_ACCOUNT_HOLD_ROLE_ID` 而不是已验证身份组，收到用其语言说明等待原因的私信，并向 `NEW_ACCOUNT_REVIEW_CHANNEL_ID` 发送一张带 **Approve** 和 **Kick** 按钮的卡片。Approve 将受限身份组换为已验证身份组（管理成员权限）；Kick 将其移出（踢出成员权限）。卡片会显示由谁做出决定，或成员已离开。暂扣状态在重启后保留（启动时创建新表 `bot_new_account_holds`）。默认关闭；需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#new-account-review)。
- 用 `/notify` 选择私信类型（#85）。一个私密面板，为每类机器人私信提供开关：基地维护费、市场和悬赏、提醒、风暴、活动和公会行动、好友以及每周摘要。这些开关与仪表板通知设置中新的 Discord 私信卡片相同（仪表板 2.1.1），任一处的更改都会同步显示。仪表板发出的每条私信现在都带有打开该面板的 **Notification settings** 按钮。开启某一类别绝不会启动你尚未设置的提醒（维护费私信仍需 `/base alerts on`，市场私信需设置价格提醒）。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#choose-your-dms-notify)。
- 阵营身份组（#71）。已绑定成员会根据声望更高的家族获得 Atreides 或 Harkonnen 身份组，规则与阵营条相同，声望倾向改变时身份组随之改变。成员可用 `/factions role:Hide my faction role` 隐藏自己的身份组，管理人员用 `/roles factions` 开启或关闭该功能。默认关闭（`FACTION_ROLES`）；需要 `DATABASE_URL`、Discord Adapter、游戏服务器 API 和管理身份组权限。
- 公会身份组（#70）。绑定角色属于游戏内公会的成员会获得该公会的 Discord 身份组，身份组会随公会和成员资格变化在 10 分钟内自动创建、改名和移除。只有成员数至少达到 `GUILD_ROLES_MIN_MEMBERS`（默认 3）的公会才有身份组。默认关闭：设置 `GUILD_ROLES=on` 启用。管理人员可用 `/roles guilds` 为服务器关闭该功能（并删除身份组）、更改最小人数或立即更新。只会改动机器人创建的身份组，游戏服务器宕机不会造成任何变化。启动时创建新表 `bot_guild_roles` 和 `bot_guild_role_settings`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#guild-roles)。
- 使用 `/market-watch` 的市场价格提醒（#74）。在 Discord 中添加、查看和移除价格提醒：`/market-watch add` 关注某件物品（输入时自动补全名称），当其最低要价低于或等于、或者高于或等于你的价格时私信你。这些提醒就是你在仪表板 Market planner 中的关注列表，因此两边同步显示。仅你可见，使用你的语言。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.1.1。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#market-price-alerts-market-watch)。
- 用 `/guild` 一览你的公会（#69）。查看哪些公会成员在线、公会银行余额、本周公会战排名以及接下来的公会行动，数据全部来自仪表板，因此与公会页面一致。仅你可见，使用你的语言。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.1.1。
- 用 `/daily` 查看每日连续登录（#72）。查看你的每日连续登录天数（与仪表板 Daily streak 标签页一致），并一次性将其 Solaris 奖励领取到你的玩家银行。只有在游戏中游玩的日子才计入连续天数；每天只发放一次，无论你在 Discord 还是网站领取。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.1.1。
- 使用 `/trade` 的玩家交易（#68）。通过玩家银行与其他成员交换 Solaris 和物品：`/trade offer` 暂扣你这一方并给你一个代码（如果指定了 `partner`，还会私信发给对方），`/trade answer code:` 显示双方内容，并在你按下 **Confirm** 后暂扣你的物品，然后第一位成员通过私信或 `/trade list` 接受或取消。双方都同意之前不会有任何东西转手，取消或过期的交易会全部退回。这些就是仪表板自身的交易（仪表板 2.1.1），因此可在任一端完成。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#player-trades-trade)。
- 悬赏领取帖子（#73）。设置 `BOUNTY_CLAIMS_CHANNEL_ID`，机器人会在该频道发布每一笔被领取的悬赏：谁领取了、目标是谁以及奖励，并附悬赏榜链接。仅显示角色名；绝不公开发布者，也不提及任何人。留空或设为 `off` 即关闭，该频道也可在仪表板的 Discord bot 页面设置。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、`DATABASE_URL` 和仪表板 2.1.1。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bounty-claimed-posts)。
- 定时慢速模式（#107）。`/moderation slowmode-schedule` 可在选定日期的设定时间（例如周五和周六 19:00 到 23:00）为频道开启慢速模式，并在结束时间恢复频道之前的设置。时间段可跨越午夜，每个计划有自己的时区（默认 `SLOWMODE_SCHEDULE_TIME_ZONE` 或 UTC），每个服务器最多 20 个。已经同样慢的频道不做改动，时间段内管理人员所做的更改会保留，突袭模式开启期间计划暂停。需要管理频道权限和 `DATABASE_URL`（启动时创建新表 `bot_slowmode_schedules`）。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#scheduled-slow-mode)。
- 在 `/userinfo` 中为管理人员显示绑定状态（#112）。运行 `/userinfo` 的管理人员会收到一张私密卡片，还会显示该成员是否已绑定、绑定到哪个角色（以及是否在线）、何时绑定，以及 Console 最后一次确认绑定的时间。其他人看到的是通常的公开卡片，不含角色名。绑定时间在通过机器人接受验证码时记录，因此更早的绑定和仪表板绑定显示为 “Not recorded”。启动时创建新表 `bot_player_link_records`（仅含 Discord 用户 ID 和两个时间）；需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#link-status-for-staff-userinfo)。
- 私信关闭提示（#116）。设置 `DM_FALLBACK_CHANNEL_ID` 后，当提醒、基地维护费警报、仪表板通知或已关闭工单记录因成员关闭私信而无法发送时，机器人会在该频道发布一条静默（`@silent`）提及，说明私信无法送达以及如何开启私信。它绝不重复私信内容，每位成员每小时最多一次，成员可通过通知下方的 **Stop these notices** 或 `/notify` 中新的 **Channel notices** 开关关闭。需要 `DATABASE_URL`（启动时创建新表 `bot_dm_fallbacks`）。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#notice-when-dms-are-closed)。
- 每日游戏提示（#110）。设置 `DAILY_TIP_CHANNEL_ID`，机器人每天从其编写的游戏指南（game-tips 和 resources）中发布一条提示；如果已设置指南论坛，还会附上该指南论坛帖子的链接。60 天内提示不重复。发布时间由 `DAILY_TIP_TIME`（默认 12:00）和 `DAILY_TIP_TIME_ZONE`（默认 UTC）设定。需要 `DATABASE_URL`（启动时创建新表 `bot_daily_tips`）。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#daily-game-tip)。
- 按频道设置允许的链接（#108）。`/moderation allowed-links`（需要管理频道权限）设置某频道及其子区中可发布链接的网站。链接到其他网站的消息和编辑会被删除，并显示一条会自动消失的简短提示，同时将原文记录给管理人员。管理人员、拥有管理消息权限的成员和 `ALLOWED_LINKS_EXEMPT_ROLE_IDS` 不受限制；Discord 自身的链接始终允许。需要 `DATABASE_URL`（启动时创建新表 `bot_link_rules`）。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#allowed-links-per-channel)。
- 删除和编辑消息日志（#106）。管理人员使用 `/moderation message-log` 按类型（已删除、已编辑或两者）、成员、频道或子区以及 UTC 日期范围搜索消息存档，每页五条结果，最新的排在前面。每条结果显示作者、频道、时间、附件数量以及被删除的文本，或编辑前后的文本及消息链接；提及永远不会通知。回复仅自己可见，且只有管理身份组可以使用。不列出机器人和 Webhook 消息。消息保留时间由 `MESSAGE_ARCHIVE_RETENTION_DAYS` 决定（默认值不变：永久保留）。读取现有存档表；需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#deleted-and-edited-message-log)。
- `/lfg` 模板（#103）。`/lfg template:` 会自动补全现成的组队（Dungeon run、Deep Desert trip、PvP squad、Spice run），填入活动、名额、标题、备注和开放时间；成员自行填写的内容会替换模板值。选择模板后，`activity` 和 `spots` 现在为可选项。管理人员用 `/server lfg-templates` 添加、修改、查看和移除服务器模板，每个服务器最多 25 个；移除现成模板即将其隐藏。需要 `DATABASE_URL`（启动时创建新表 `bot_lfg_templates`）。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#group-templates)。
- 活动签到（#105）。设置 `EVENT_CHECK_IN_CHANNEL_ID` 后，当仪表板社区活动开始时，机器人会在该频道发布 **Check in** 按钮。已报名的成员在 30 分钟内点击即可标记为出席；仪表板的出席名单将其显示为 **Checked in**，并在管理员发放时与其他出席者一起获得报酬。未报名的成员会收到相应提示且不计入。签到结束后按钮停用。需要 `DATABASE_URL`（启动时创建新表 `bot_event_check_ins`）、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.1.1（新增 `GET /api/v1/bot/events/check-ins` 和 `POST /api/v1/bot/events/check-in`）。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-check-in)。
- 选择要转发的游戏聊天（#114）。`/server chat-relay` 让拥有管理频道权限的管理人员按聊天桥接频道选择：是否显示游戏的地图聊天、是否显示附近聊天，以及在该频道发送的消息是否进入游戏，这样频道可以只显示游戏聊天而不发送，或只承载附近聊天。更改立即生效，无需重启；未被修改过的频道仍照旧转发全部内容。需要 `DATABASE_URL`（启动时创建新表 `bot_chat_relay_settings`）。参见 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#choosing-which-chats-each-channel-relays)。
- 向所有游戏聊天发送管理广播（#139）。`/server broadcast` 将一条管理人员消息（显示为 `[Staff] <text>`）一次性发送到所有已桥接地图的游戏聊天，用于重启和活动。消息会先预览，只有同一位管理人员按下 **Send to game chat** 后才发送；每条广播都会记录在新表 `bot_game_broadcasts`（启动时创建）和审计频道中，`/server broadcast action:history` 列出最新记录。需要管理身份组、聊天桥接和 `DATABASE_URL`。参见 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#staff-broadcasts-to-every-game-chat)。
- 自动清理旧数据（#144）。机器人每天在一个空闲时段执行一次（`DATA_CLEANUP_HOUR`，默认 4:00 UTC，或设为 `off`），删除结束超过 90 天的抽奖和已关闭投票、关闭超过 30 天的 `/lfg` 帖子以及超过 365 天的管理广播日志，让数据库保持精简。每个保留期限都是一项设置（`DATA_CLEANUP_GIVEAWAYS_DAYS`、`DATA_CLEANUP_POLLS_DAYS`、`DATA_CLEANUP_LFG_DAYS`、`DATA_CLEANUP_BROADCASTS_DAYS`；0 表示永久保留）。仍在进行中的内容不会受影响。启动时创建新表 `bot_data_cleanup_runs`；需要 `DATABASE_URL`。参见 [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#automatic-cleanup-of-old-data)。
- 在 Discord 中查看赛季通行证（#134）。`/season` 以仅自己可见的方式，用你的语言显示赛季通行证等级、点数和下一个奖励，以及所有已解锁奖励（标记为已领取或可领取），并带有打开仪表板完整奖励轨道的按钮。它读取仪表板的赛季通行证（需要仪表板 2.1.1，`POST /api/v1/bot/season`），绝不会领取任何东西；奖励仍需在仪表板领取。
- Discord 中的活动结果（#135）。管理人员在仪表板发布已结束活动的结果后，机器人会在活动频道（或 `EVENT_RESULTS_CHANNEL_ID`；`off` 表示关闭）发布：带奖牌的名次、每项 Solaris 奖金标记为已支付或未支付、出席情况和管理备注、前三名的领奖台图片，以及通往带照片的仪表板结果页面的 **See the results** 按钮。结果变更或奖金支付时会编辑帖子，若帖子被删除会重新发布。不会提及任何人。需要 `DATABASE_URL` 和仪表板 2.1.1（`GET /api/v1/bot/events/results`）。
- 社区投票（#104）。管理人员用 `/poll create` 发起投票：2 到 10 个选项、最长 30 天后的结束时间，以及可选的投票所需身份组。每位成员一票，投票结束前可以改投。帖子实时显示结果，投票结束时机器人公布胜出项。结果也会显示在仪表板的 Community events 页面（需要仪表板 2.1.1，`POST /api/v1/bot/polls`）。需要 `DATABASE_URL`。
- 选择你的语言（#115）。`/language` 设置 Arrakis Control 回复你所用的语言，与你的 Discord 设置无关，或选择 **Automatic** 重新跟随 Discord。该选择与仪表板的 **Language** 菜单共享，任一处更改都会同时生效，并用于回复、翻译和私信。需要仪表板 2.1.1（`POST /api/v1/bot/language`、`GET /api/v1/bot/languages`）。
- 我在哪里（#113）。`/whereami` 以仅自己可见的方式显示你自己角色的位置：最近的命名地点（Hagga Basin 或 Polar Sink 区域、带 PvP 或 PvE 的 Deep Desert 扇区，或社交中心）、地图、坐标以及仪表板实时地图链接。仅在你在线时或下线后 15 分钟内有效，且仅适用于你自己绑定的角色。需要仪表板 2.1.1（`GET /api/v1/bot/whereami`）。
- 导入播放列表（#111）。`/music playlist import link:` 一次性将整个 Spotify、Apple Music、Deezer、SoundCloud、Bandcamp 或 YouTube 播放列表或专辑（最多 200 首）作为你的点歌加入队列。加入队列前会检查每首 Spotify 和 Apple Music 歌曲是否有可播放版本，找不到的歌曲会列出而不添加；超出队列上限的歌曲会计数提示。参见 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#importing-a-playlist)。
- 组队查找（#51）。`/lfg` 发布地下城、PvP、Deep Desert 之行或香料采集的组队帖，包含名额数、可选的身份组提及以及 Join、Leave 和 Close 按钮。帖子显示已加入者，满员（提及队伍一次）或时间到期时关闭。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#find-a-group-lfg)。
- 抽奖参与条件和单个中奖者重抽（#89）。`/giveaway start` 支持 `require_linked`、`min_level` 和 `required_role`，在帖子上以 **Who can enter** 显示；不符合条件的成员会私下收到未满足的规则，暂时无法查验等级或绑定的成员会被要求稍后重试，而不是直接放行。`/giveaway reroll id: winner:@member` 只替换该中奖者，保留其他人；每次重抽都记录在新表 `bot_giveaway_rerolls` 中，包含管理人员、被替换的中奖者和新中奖者，被替换者不会再次被抽中。启动时创建新列和该表。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#giveaway-entry-rules-and-rerolls)。
- 小队语音房间模板（#102）。拥有管理服务器权限的管理人员选择一个语音频道并运行 `/voice templates action:Add or change channel: name: players:`，即可将其设为模板，例如 Duo (2)、Squad (4) 或 Raid (10)。加入该频道的成员会获得一个以模板命名、人数上限已设好的临时房间；与其他房间一样，无人时关闭，Reset Settings 会恢复为模板的名称和上限。每个服务器最多 10 个，列在语音面板的 **Or pick a squad size** 下。需先运行 `/voice setup`。参见 [guides/voice-rooms.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/voice-rooms.md#squad-room-templates)。
- 带快速入门按钮的欢迎私信（#101）。新成员会收到一条用其语言撰写的私信（仪表板语言，否则为其最近使用的 Discord 语言，再否则为服务器语言），带有 **Link your character**、**Pick your roles** 和 **Start here** 按钮。**Don't send welcome DMs to this account again** 可对该账号永久关闭（重新加入的小号也不再收到），并可在同一条私信中撤销。不会发送给机器人、被突袭模式暂扣的成员，一天内也不会发送两次。需要 `DATABASE_URL`（启动时创建新表 `bot_welcome_dms`）；`WELCOME_DM=off` 可关闭。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#welcome-dm)。
- 用于监控的机器人指标（#95）。每分钟一次的仪表板签到现在还包含机器人启动以来执行的命令数和命令错误数（仅总数）。仪表板 2.1.1 在 Service status 页面显示最近 24 小时的命令数、错误数、网关延迟和内存，并通过其 `/api/metrics`（受 `METRICS_TOKEN` 保护）提供给 Prometheus；机器人仍不开放任何端口。低于 2.1.1 的仪表板会拒绝这些总数，机器人会记录一次日志，之后签到时不带它们：请先更新仪表板。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bot-metrics-for-monitoring)。
- `/server status` 中的玩家图表（#90）。状态卡片现在以图表显示最近七天每小时在线玩家数、本周峰值和平均值，以及按每位成员自己时区显示的三个最繁忙时段。数据来自仪表板的玩家采样，因此需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.1.1；否则卡片照旧显示。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-status-player-chart)。
- 游戏聊天中的风暴、Deep Desert 重置和重启警告（#92）。开启游戏聊天桥接后，每次风暴和重启提及也会在每个已桥接地图的游戏聊天中播报，与 Discord 提及同时且绝不重复。`GAME_CHAT_WARNINGS` 可分别开启或关闭每种类型（`storm`、`wipe`、`reboot`）；留空发送全部三种，`off` 则都不发送。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#game-chat-warnings)。
- 轮换蜜罐频道名称。陷阱频道每 8 小时改为一个随机名称，例如 `🍯・spice-lounge`，让刷屏工具无法按名称识别。改名在固定时间进行（默认 UTC 午夜、08:00 和 16:00），重启后无需存储即可延续。仅改名称；频道主题、权限和位置绝不改动。设置 `HONEYPOT_RENAME_HOURS`（0 到 168，默认 8；0 表示保留名称）。需要陷阱频道的管理频道权限。参见 [guides/honeypot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/honeypot.md#options)。

## [2.1.0] - 2026-12-15

### 变更

- 聊天机器人优先根据服务器规则回答 (#83)。关于本服务器规则、设置和倍率的问题，会先根据服务器自己的规则手册（控制面板中的规则或内置规则）及其实时设置作答，然后才使用通用游戏知识。规则会连同编号逐字引用，设置会显示当前值和官方默认值，在控制面板上保存的更改无需发布新版本即可在五分钟内生效。参见 [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#server-rules-and-settings-first)。
- 机器人的每张图片都有了描述 (#84)。机器人发布的每张图片现在都带有供屏幕阅读器使用的替代文本，图表和地图还包含其展示的数字：在线玩家图表包含峰值、平均值和最新人数，香料地图包含香料田数量、大小和区域，`/server usage` 包含每项资源的最新值和峰值。原先没有描述的版本横幅和链接预览中的图片，现在也有了。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#image-descriptions)。
- 游戏聊天中的 Discord 消息更易读 (#82)。从 Discord 转发到游戏的消息不再显示原始 ID 和标记：自定义表情显示为 `:name:`，提及显示昵称、频道名或身份组名，链接缩短为网站名，Discord 时间戳转换为 UTC 时间，格式符号会被去除。不带文字发布的图片、文件或贴纸现在会以 `[image]`、`[file]` 或 `[sticker: name]` 的形式到达游戏，而不再被跳过。参见 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md)。
- 服务器清档后让 Discord 聊天重新进入游戏。当游戏服务器清档或重装将桥接的聊天角色从游戏数据库中删除时，游戏聊天仍能到达 Discord，但 Discord 消息不再出现在游戏中，而 RabbitMQ 仍会确认每次发送，因此机器人这边看起来一切正常。RabbitMQ 指南现在新增了 **Persona missing after a server wipe** 一节，说明如何确认该问题以及如何找到服务器的新 ID。同时新增了 `guides/sql/restore-chat-persona.sql`，它会以原有 ID 恢复该角色，因此 RabbitMQ 用户和机器人设置保持不变。该脚本要么全部更改，要么完全不更改；如果最后游戏自身的查询找不到该角色，脚本会自动撤销。机器人的代码和设置均未改动。参见 [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe)。
- 每个命令和按钮在发布前都会经过测试 (#62)。一项新测试会借助 Discord 替身，把每个斜杠命令（包括每个子命令）、两个 Apps 命令以及所有按钮和菜单发送给真实的机器人，只要其中任何一个始终无响应、抛出错误或被拒绝，测试就会失败。测试用例来自每个命令自身的注册信息，因此新命令会自动纳入。可用 `npm run build && npm run smoke:interactions` 单独运行。
- 未设置玩家绑定或工单时给出明确提示。当未配置 Discord Adapter 时，绑定面板的 **Link**、**Unlink** 和 **切换角色** 按钮（以及绑定、验证码和蓝图表单）过去会以通用错误卡片失败，并在控制面板上计为机器人错误；现在它们会提示角色绑定不可用，请告知管理团队。当缺少工单存储（`DATABASE_URL`）时，工单的 **Close** 按钮也同样如此。此问题由新的交互测试发现。
- 启动时占用内存更少 (#61)。西班牙语、意大利语、日语、韩语、波兰语、葡萄牙语、俄语、土耳其语和中文的翻译现在在首次有人使用该语言时才读取，内置的管理员游戏目录（物品、技能、载具、旅程等，约 2 MB）则在管理员命令或名称查询首次需要时才读取。在加载全部命令的测试启动中，机器人的 JavaScript 堆从 42.1 MB 降至 36.1 MB（减少约 14%），常驻内存从约 154 MB 降至 145 MB（各运行六次取平均值）；只使用英语、德语或法语的服务器永远不会加载其他目录。回复内容不变：全部 19,520 条测试语句在每种语言中的翻译完全一致。Wiki 快照和论坛指南原本就只在首次需要时加载。
- 重启后的音乐播放 (#60)。更新或重启后，音乐播放器原本就会重新加入频道，并从保存的位置继续播放保存的歌曲及队列中的其余歌曲。现在它会先检查音乐频道中有谁：机器人离线期间离开的成员点的歌会被移除（与运行时离开的规则相同）；如果保存歌曲的点歌人都不在，则不会恢复播放，并清空保存的队列。参见 [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md)。

## [2.0.34] - 2026-12-15

### Added

- 重新上线提醒。发出离线提醒后，当该账号回来时机器人现在会发送第二条私信，说明离线了多久，例如 “**name** (@name) is back online after 1h 5m offline (since 9:12 PM).”。闲置和请勿打扰视为在线。仅当该时段已发出过离线私信时才发送，因此短暂掉线仍不会发送任何内容。默认开启；设置新的 `PRESENCE_ALERT_BACK_ONLINE=false` 可只保留离线私信。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)。

## [2.0.33] - 2026-12-15

### Added

- 离线提醒。将 `PRESENCE_ALERT_USER_IDS` 设为一个或多个 Discord 用户 ID，当该账号离线时机器人会发送私信，例如 “**name** (@name) went offline 2 minutes ago.”。账号需先持续离线 `PRESENCE_ALERT_OFFLINE_MINUTES`（默认 2），因此快速重连不会发送任何内容，每次离线只发一条私信。`PRESENCE_ALERT_DM_USER_IDS` 指定接收者；留空则发给被监视账号本人。需要 `DISCORD_PRESENCE_INTENT=true`（否则机器人启动时发出警告并保持静默）。Discord 将隐身成员显示为离线，因此隐身也会触发私信。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)。

### Fixed

- egg 更新无法登录 Pterodactyl 时给出明确原因。此前通过面板管理区进行的 egg 自动更新，无论出了什么问题都记录 “the panel refused the admin sign-in (500); check the admin user and password”。500 表示面板出错，而非密码错误：当 reCAPTCHA 开启时（默认开启），Pterodactyl 1.x 就会这样响应。更新程序现在会读取登录页面，当 reCAPTCHA 开启时会在发送密码前停止，并提示在 Admin → Settings → Advanced 中将其关闭。其他故障按实际情况命名：用户名或密码错误、会话被拒绝、速率限制，或面板服务器错误（附面板的错误类型），后者与密码无关。参见 [guides/automatic-updates.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/automatic-updates.md)。

## [2.0.32] - 2026-12-14

### Added

- 与仪表板共享请求 ID。机器人对仪表板的每次调用现在都带有自己的请求 ID（`X-Request-ID`，例如 `bot-3f2a9c1e-…`），仪表板本就会保留并记录它，因此一次故障可在两边控制台中找到。调用失败时，机器人的日志行会给出该 ID（生产环境也是如此），`/server event-attendance`、`/bank`、`/bounty`、活动报名按钮和基地导入的私密错误回复末尾带有一行 “Request id”，方便管理人员搜索。由仪表板自行解释的拒绝保持不变。无新设置；适用于所有仪表板版本（旧版本忽略该请求头）。参见 [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#tracing-a-dashboard-call)。
- 来自仪表板规则手册的规则。规则频道帖子现在由管理员在仪表板新的 **Admin → Rule book** 页面（仪表板 2.0.43）编辑的规则手册生成：前言、每个编号章节和规则、执行步骤、直接永久封禁的违规行为以及结束语。在仪表板保存后约 15 秒内同步到 Discord，机器人还会每 5 分钟检查一次。仅编辑文本发生变化的部分，规则手册缩短后不再需要的部分会被删除。在规则手册首次保存之前，或使用旧版仪表板时，机器人继续发布内置规则。
- 规则变更通知。当管理员以 **Post a change notice** 保存规则手册时，机器人会在规则下方发布一条 “Rules updated” 消息，附摘要和变更的规则编号（例如 “Changed rule 3.2”），不提及任何人，并删除上一条通知。

- 仪表板公告上的链接按钮。在仪表板 **Discord bot** 页面编写的公告现在最多可带五个链接按钮（各有自己的文字和 `https://` 链接），机器人会在公告文本下方以一行可点击按钮发布，而不是在文中放原始链接。无按钮的公告外观不变。需要仪表板 2.0.43；无新设置。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。

- 仪表板公告上的翻译按钮。从仪表板 **Discord bot** 页面发送的公告现在以 **Translate** 按钮结尾。任何成员点击后都会收到一份用其 Discord 语言翻译的私密副本，由机器人自身的 AI 模型（`CHATBOT_AI`）翻译。每种语言的译文都会保留，因此无论多少成员点击，模型每种语言只运行一次。没有模型时，成员会得到 Google Translate 链接。管理人员可在仪表板用新的复选框关闭该按钮（仪表板 2.0.43）；旧版仪表板发出的公告会带有该按钮。无新设置。

- 定时抽奖。`/giveaway start` 新增 `starts:` 选项，管理人员可提前安排抽奖，例如 12 月 18 日至 24 日每天一场的圣诞抽奖周。它接受 `2d` 之类的延迟，或东部时间的日期如 `12-18 6pm`，最多提前 60 天。机器人在开始时间后 30 秒内发布每场抽奖，从那时起按其 `duration:` 运行，并照常在抽奖频道公布中奖者。`/giveaway list` 显示已安排抽奖及其开始时间，`/giveaway end` 取消尚未发布的抽奖。启动时添加两个新列；无新设置。

- 降临节最后一扇门提醒。12 月 24 日，机器人向至少打开过一扇降临节之门的每位成员发送私信：最后一扇门在东部时间午夜开启，以他们自己的时间和语言显示，并附日历链接。由仪表板决定接收者（成员可在日历下方关闭），机器人对每人只发送一次。需要仪表板 2.0.43；无新设置。

- `/moderation unban`。解封现在与封禁方式相同：管理人员选择成员（或粘贴其用户 ID），机器人同时解除 Discord 封禁和绑定角色的游戏封禁。先解除游戏封禁，因此 Discord 审计日志中的解封原因末尾会注明游戏内发生的情况（例如 “game ban lifted (player 42)”），仪表板像其他解封一样在成员历史中显示。没有绑定角色的成员仅在 Discord 解封；如果 Console 拒绝，Discord 解封仍会执行，并提示管理人员运行 `/player actions unban`。无新设置。

- 风暴倒计时统计计数器。将 `storm` 添加到 `STAT_COUNTERS`，即可得到一个锁定的语音频道，倒计时下一场科里奥利风暴，例如 “🌪️ Storm in 2d 5h”（Communinet 警告发出后显示 ⚠️）。风暴形成后，倒计时到 Deep Desert 重置（“🔴 Deep Desert wipe in 3h 20m”），之后六小时显示 “🟢 Deep Desert reset”。时间安排与 `/storm` 相同：采用游戏 Console 的周期，否则使用 `STORM_FALLBACK_SCHEDULE`。超过一天时按整小时更新，一天内按 10 分钟更新，因此不超过 Discord 的改名限制。

- 交易价格面板上的价格变动。挂单最多的十种物品现在各显示 ▲ 或 ▼，以及其最低要价相比昨天（前一天最后一次读数，东部时间）变动的 Solari 数额。没有昨日价格或价格相同的物品不显示箭头。机器人在启动时创建的新表 `bot_trade_prices` 中保留八天的每日价格；没有 `DATABASE_URL` 时仅在运行期间记住。无新设置。

- 香料警报免打扰时段。设置 `SPICE_ALERT_QUIET_HOURS`（东部时间，例如 `23:00-07:00`），香料田提及会在夜间停止。免打扰时段结束时，机器人发布一条不提及任何人的摘要，列出夜间出现的香料田及其扇区、规模和地图。留空则任何时间都照常提及。

- 会过期的置顶便签。`/sticky set` 新增可选的 `ends:` 选项（`3d` 之类的延迟，或东部时间日期如 `12-31 6pm`，最长一年后）。到时机器人移除便签并删除其最后一份副本；在机器人关闭期间到期的便签会在下次启动时移除。`ends:never` 取消结束日期，`/sticky list` 显示每条便签的结束时间。启动时添加新列 `ends_at`；无新设置。

- 补丁说明子区的标签。在论坛更新频道中，补丁说明子区现在除了 **Patch notes** 或 **Test client** 外，还会根据更新标题添加 **Hotfix**、**Update** 或 **Chapter** 标签，方便成员筛选。机器人会创建这些标签（需管理频道权限），并在下次启动时为之前发布的子区添加标签，同时保留管理人员添加的标签。无新设置。

- 每次启动后检查重复子区。机器人启动约 10 分钟后会自行查找重复子区，方式与控制面板的 **Duplicate Threads** 按钮相同。发现副本时，会在机器人控制频道发布一条带 **Review duplicates** 按钮的摘要；在管理人员按下 **Remove N duplicates** 之前不会删除任何内容。未发现时不发布任何内容。需要 `BOT_CONTROL_CHANNEL_ID`；无新设置。

- Ko-fi 支持者身份组。设置 `KOFI_SUPPORTER_ROLE_ID` 后，已连接 Discord 账号且付款为公开、在 Ko-fi 上支持服务器的成员会获得该身份组，并收到感谢私信。私信带有 **Remove supporter role** 按钮：点击后移除该身份组，机器人不会再授予。私密付款和测试付款永远不会授予。启动时添加新表 `bot_supporter_role_optouts`。需要高于该身份组的管理身份组权限。

- 每周回顾中的银行和悬赏。每周结果频道（`WEEKLY_RECAP_CHANNEL_ID`）还会收到 **Weekly bank and bounties** 帖子：上周的存款和取款及大致流动的 Solari 数额、最大单笔存款和取款，以及被领取和支付的悬赏。金额会取整（例如 1.5M），不点名任何人。仅在仪表板银行开启时发布（仪表板 2.0.43）；无新设置。

### Changed

- 每个拉取请求都检查机器人 API 契约。新的 Bot API Contract 工作流会在每个拉取请求和推送到 `main` 时，针对 `tests/fixtures/bot-api/` 中的共享示例运行机器人的仪表板 API 契约测试和仪表板自身的契约测试。仪表板在其 `main` 分支上测试，或在携带相同示例的开放仪表板拉取请求头部测试，因此仪表板无法响应的机器人路由请求或响应变更，现在在机器人和仪表板两边都会失败。两项测试约一分钟完成，该检查不属于必需检查，因此仪表板仓库中等待中的变更绝不会阻塞无关的机器人拉取请求。无设置变更。

### Fixed

- 游戏指南头部重新成为普通 YAML。带冒号的标题（如 “Early and midgame build (Hagga Basin): melee and ranged setups”）已加引号，有多个来源的指南以列表列出，编辑器和文档站点无需修复即可读取头部。机器人可读取新旧两种格式，不会重新发布任何内容，现在有测试检查每个指南头部。
- 操作指南不再让成员点击 **Verify** 并解验证码（该功能自 2.0.31 起已移除）。_Start here_ 现在说明加入时（或接受 Discord 规则页面时）自动获得访问权限，_Sign in to the dashboard_ 解释身份组缺失时该怎么做，速查表移除了 Verify 按钮。机器人会在下次启动时编辑这三篇指南帖子。

## [2.0.31] - 2026-12-14

### 新增

- 帖子和消息链接预览。有人发布本服务器中某个帖子的链接时，机器人会回复一张介绍该帖子的卡片：名称、频道、发起人、标签、带第一张图片的首帖、消息数和成员数，以及 **Open thread** 按钮。员工发布本服务器中某条消息的链接时，机器人会把这条消息作为面板重新发布，附带作者、时间、正文、图片和 **Jump to message** 按钮。只有当所有能看到该频道的人都已经能阅读被链接的帖子或消息时才会显示预览，因此员工专用内容绝不会泄露到公开频道，回复也从不提及任何人。`LINK_PREVIEW_THREADS`（默认 `everyone`）和 `LINK_PREVIEW_MESSAGES`（默认 `staff`）分别选择谁可以触发（`everyone`、`staff`、`owner` 或 `off`）；Pterodactyl egg 包含这两个设置。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 清理重复帖子。机器人控制中心新增 **Duplicate Threads** 按钮，它会找出机器人在同一频道中发布了两次的帖子（例如补丁说明帖或指南帖），并在不做任何更改的情况下私下列出。原帖以及被某个功能保存为自己帖子的帖子始终保留。随后 **Remove N duplicates** 按钮只删除除机器人外无人发言或回应过的副本；成员用过的副本会列出，由员工手动处理。仅限所有者和 Owner 身份组，每次按下都会记录到活动日志。
- 从仪表板浏览数据库。仪表板的所有者现在可以在仪表板新的 **Owner > Database** 页面上查看机器人的 PostgreSQL 表：每个表的大小和列，以及按页显示的行，可按任意列排序并按文本筛选。机器人从仪表板获取每个请求，并在几秒内以只读方式从自己的数据库作答，因此仪表板从不连接 PostgreSQL，机器人也仍然不开放任何端口。密码、令牌和其他机密列从不发送。需要 `DATABASE_URL`、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.40；没有新设置。参见 [guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md)。
- 从仪表板暂停模块。管理员现在可以在仪表板新的 **Discord bot** 页面上暂停或恢复聊天机器人、工单助手、社区 XP、建议助手、点歌频道和蜜罐，无需重启机器人。机器人每 15 秒检查一次更改，因此开关会在这段时间内生效；它还会把最近的开关状态记在数据库中，所以在仪表板宕机时重启也会保留它们。暂停的模块会保留设置和数据；斜杠命令照常工作。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.40；使用旧版仪表板时，所有模块照常运行。
- 从仪表板管理面板、公告和频道设置。仪表板的 **Discord bot** 页面现在可以刷新机器人的任意面板（或全部），在文字频道或公告频道中以面板形式发布公告并可选提及一个身份组，重启机器人（仅所有者），以及通过频道和身份组选择器更改机器人发帖的位置和使用的身份组。第一个分片会在 15 秒内领取每个任务，只执行一次并报告结果；公告只提及员工选择的身份组。频道和身份组的选择保存在机器人的数据库中，并在机器人下次启动时取代环境变量的值，因此环境变量仍是默认值，页面上的 **Default** 会恢复到它。员工身份组、机器人控制频道和审计频道只能在环境变量中更改，任何身份组设置都不能指向拥有审核或管理权限的身份组。机器人会在启动一分钟后以及每五分钟把频道、身份组和面板列表（仅名称和 ID）发送给仪表板。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、用于设置的 `DATABASE_URL` 和仪表板 2.0.40。
- 服务条款和隐私政策。机器人的条款和隐私政策现在位于仪表板（仪表板 2.0.40）的 `/terms` 和 `/privacy-policy`，依据机器人和仪表板实际保存的内容编写：消息日志、聊天机器人学习的内容和 `/chat optout`、等级、工单、申请、举报及其他功能。设置了 `DASHBOARD_URL` 时，`/info` 会在新的 **Legal** 部分显示这两个链接。若要在机器人的 Discord 应用介绍页上显示它们，请在 Discord Developer Portal 的 **General Information** 下设置这两个地址；参见 [guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md)。
- 服务器设置面板。设置 `SERVER_SETTINGS_CHANNEL_ID` 后，机器人会在那里保留一个帖子，介绍如何连接、PvP 规则、服务器倍率以及一行关于模组的说明。PvP 模式、服务器浏览器中的名称和倍率（每个属于倍数、速率或产量的实时设置，旁边附游戏默认值）来自仪表板的实时服务器设置，其他设置来自服务器信息面板，重启和 Deep Desert 清图时间来自 `REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY`，因此无需重复输入。`SERVER_SETTINGS_SERVER_NAME`、`SERVER_SETTINGS_CONNECT_NOTE`（例如密码提示）和 `SERVER_SETTINGS_MODS_NOTE` 可加入所有者自己的话。它与服务器信息面板一起每 5 分钟刷新一次，只有内容变化时才会编辑。Pterodactyl egg 包含新设置；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 交易行情面板。设置 `TRADE_RATES_CHANNEL_ID` 后，机器人会在那里保留一个实时帖子：CHOAM Exchange 的有效挂单、在售物品和回购率，挂单最多的十件物品及其最低要价、库存和回购价，以及如何用 `/market` 和 `/market-history` 查询其他物品的价格。它每 `TRADE_RATES_REFRESH_MINUTES` 分钟（默认 15）使用与 `/market` 相同的只读 Console 调用读取市场，只有价格变化时才编辑帖子。Pterodactyl egg 包含新设置。
- Ko-fi 感谢帖。由于仪表板 2.0.40 会接收 Ko-fi 的 webhook，机器人会在大约一分钟内在 Discord 中感谢每一位 Ko-fi 支持者：名字（如果对方在 Ko-fi 上绑定了 Discord，则为不会通知的提及）、金额、所做的事（打赏、带等级的新会员或续费会员、委托或商店订单）、留言，以及附捐赠链接的本月总额。私密付款会以匿名方式致谢且不显示留言，Ko-fi 的测试付款会标记为测试。帖子发到 `DONATION_ANNOUNCE_CHANNEL_ID`，为空时发到捐赠面板所在频道（`off` 关闭）；每笔付款只发布一次，即使经过重启也是如此。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和 `DATABASE_URL`；Pterodactyl egg 包含此设置。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 置底便签。员工可以用新的 `/sticky` 命令（管理消息）在任意文字频道底部保留一条简短便签：成员在那里发言后，机器人会把便签重新发到底部并删除旧副本。`/sticky set` 可使用常见频道（general、introductions、in-game chat、off-topic、bot commands、Deep Desert、PvP、PvE、faction talk、guild politics、alliances、war room、community events）的现成文本，也可使用你自己的文本，`{#channel-name}` 会按名称链接频道。为避免刷屏和 Discord 的速率限制，便签只会在一定数量的成员消息之后（默认 4 条，可用 `after` 更改）、频道安静下来时移动，且每个频道每分钟最多一次；机器人和转发的游戏聊天从不计入。`/sticky setup` 会一次性把现成便签放进每个名称相符的频道（例如 `💬・general` 或 `🏜️・deep-desert`），`/sticky remove`、`/sticky list` 和 `/sticky refresh` 用于管理。需要 `DATABASE_URL`。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 封禁同步到游戏服务器。`/moderation ban` 现在会按照社区规则，同时在游戏服务器上封禁该成员绑定的 Dune: Awakening 角色。它在 Discord 封禁之前通过玩家绑定查找角色，在 Discord 上封禁，然后发送一次游戏服务器的账号封禁。结果卡片会说明封禁了哪个角色、该成员没有绑定角色，或者在无法发送游戏封禁时，员工可以运行哪个 `/ban-player` 命令来完成封禁。无论哪种情况，Discord 封禁都有效。解封仍需分别进行（Discord 自带的解封和 `/unban-player`）。

### 变更

- 成员自动通过验证。"Verify Your Membership" 验证码面板已移除：每个人一加入，或者在服务器使用 Discord 规则界面时一接受规则，就会获得已验证身份组（`VERIFIED_MEMBER_ROLE_ID`）。启动时，机器人还会把该身份组授予从未按过按钮的现有成员，并从 `VERIFY_CHANNEL_ID` 删除旧的验证码面板。机器人需要 **管理身份组** 权限，以及一个高于已验证身份组的身份组。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 带地图的香料提醒。新香料田提醒现在是一张附有 Deep Desert 图片的卡片：每个出现新香料田的分区都会在整张地图上高亮，旁边是最丰富分区及其相邻分区的特写。卡片会写明分区、香料田大小、位于 PvP 还是 PvE 区域、发现时间，多处同时出现时列出所有新香料田，并在设置了 `DASHBOARD_URL` 时添加通往仪表板 Deep Desert 地图的 **Live map** 按钮。机器人现在需要在香料提醒频道拥有附加文件权限。
- 更丰富的风暴和重启警告。Coriolis 风暴和服务器重启提醒现在是卡片，包含横幅、带倒计时的完整日期和时间、Deep Desert 清图时间、到来前需要做的事以及提醒按钮。周二的清图重启使用风暴插画和红色卡片。
- 旧警告停止倒计时。风暴到来或重启完成后，机器人会把警告改成带固定时间的过去时（"The Coriolis storm arrived Sunday, December 6, 11:00 PM"），因此一周前的警告不会再显示成"7 天前到来"。旧版本留下的纯文本警告也会在下次启动时以同样方式修正。
- 统计计数器不计入机器人。`members`、`goal` 和 `online` 计数器现在只统计真人：机器人在启动后读取一次服务器成员列表，并通过加入和离开事件保持更新。
- 成员目标进度条。`goal` 计数器现在显示服务器离目标还有多远，例如 "📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50"。进度条有 10 格，只有达到目标时才会填满，因此几乎不会增加改名次数。
- 在线、闲置、请勿打扰和离线。启用新的 `DISCORD_PRESENCE_INTENT=true` 后，`online` 计数器会显示 "🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30"，而不是一个总数。设置前请先在 Discord Developer Portal 中开启 **Presence Intent**，否则 Discord 会拒绝机器人登录；它默认关闭，Pterodactyl egg 包含此设置。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 更大、更新的常见问题。常见问题现在涵盖机器人和网站在最近几个版本中新增的内容：重启和 Deep Desert 清图时间及提醒按钮、为什么要绑定账号、玩家设置及其变更通知、玩家银行和悬赏、`/market` 和 `/market-history`、排行榜和每周竞赛、等级和成就、活动奖励、玩家举报、Translate、`/chat` 以及其他实用命令。它会链接新的服务器设置和交易行情频道。由于一条 Discord 消息已放不下，它现在分为三个帖子；现有帖子会就地编辑，另外两个会在下次启动或面板刷新时添加在其下方。聊天机器人也会根据新内容作答。
- 更清晰的服务器信息面板。原来占满屏幕、约 3,000 个字符的一行 Landsraad 设置，现在作为可复制的 `crimson-skies-landsraad.ini` 文件，放在一键脚本（仍会自动为你添加）旁边。两条消息之间出现的通用 "Arrakis Control / Response" 横幅已移除。
- 彩色标注的设置变更。**Player settings updated** 帖子现在用按文件和分节分组的 `diff` 代码块显示变更内容，而不是图标列表：要添加的行为绿色 `+`，要删除的行为红色 `-`（更改的值先显示旧行，再显示新行）。
- 更简洁的捐赠面板。"Support the server" 帖子使用自己的暖色横幅，不再借用欢迎图片；只保留一个标题，不再用大字重复横幅标题；可选说明以小字显示；Ko-fi 链接和 **Donate on Ko-fi** 按钮并排放在一行。感谢语移到小号页脚。已发布的面板会在下次启动或面板刷新时就地编辑。
- 更多面板图片。审核（封禁、踢出、禁言、批量删除）、`/help`、工单和工单存档、员工申请审核、备份和系统还原、服务器、玩家和更新操作、玩家绑定、`/userinfo`、`/services`、`/reload`、`/storm`、`/advent`、`/roadmap`、`/changelog`、`/achievements` 和 Hall of Fame 现在显示为该功能制作的横幅，而不是通用的 "Arrakis Control / Response" 图片，`/advent`、`/roadmap`、`/changelog` 和 `/achievements` 现在每次回复都会显示横幅。`data/images/` 中新增了八张背景图（achievements、advent、giveaway、help、moderation、roadmap、support、updates）。
- 详细的社区规则。规则频道的帖子被改写为完整的 Crimson Skies 规则手册，分三条消息：引言和简要版，然后是十个编号章节（尊重与行为、聊天与内容、语音与活动、交易与市场、公会与 Landsraad、PvE 区域、Deep Desert PvP、作弊与漏洞、账号与安全、员工、举报与申诉），其中的规则都有编号，员工可以引用（"rule 8.2"），还有从提醒到永久封禁的处罚阶梯、直接永久封禁的违规列表以及申诉期限。设置了 `DASHBOARD_URL` 时，还会链接服务条款和隐私政策。旧的规则帖子会被编辑为第一条消息，另外两条会在下次启动或面板刷新时发在其后；之后的启动只在文本变化时编辑消息。措辞、处罚和申诉期限位于 `src/modules/community/rules/rulesCatalog.ts`。
- 横幅放进卡片内部。以前在卡片上方单独框中显示横幅的回复，现在把横幅放在卡片本身的顶部，使用卡片的颜色，每个横幅上的标题文字也垂直居中。
- Sapphire Framework 6。机器人现在运行在 Sapphire Framework 6.0.0 上，它只以 ES 模块形式发布并需要 Node.js 24，因此机器人本身现在也是 ES 模块（`package.json` 中的 `"type": "module"`）。对服务器所有者来说没有任何变化：启动命令（`node dist/src/index.js`）、设置和 Pterodactyl egg 保持不变，而 Node.js 24 本来就是必需的。运行分支版本的人请注意，本地导入现在以 `.js` 结尾，`__dirname` 已替换为 `import.meta.dirname`。

### 修复

- `/moderation purge` 在批量删除后不再报错。它的回复以前是一条普通频道消息，因此批量删除会把它和其他消息一起删掉，机器人随后在尝试显示结果时因 "Unknown Message" 而失败。现在回复只对执行命令的员工可见，因此不会被删除，摘要会如期显示。无法显示摘要时也不再被记录为批量删除失败。

## [2.0.30] - 2026-12-13

### 新增

- 身份组面板自行搭建。拥有管理身份组权限的员工现在可以用 `/roles add role:<role> group:<name>`（可选表情符号和说明）把任意身份组放到面板上，用 `/roles remove` 移除，用 `/roles list` 查看面板内容，用 `/roles refresh` 重建，全程无需编辑设置或重启。面板为每个分组显示一个菜单（内置的 `ROLE_*_ID` 身份组保留 Playstyle、Factions 和 Notifications 分组），因此在一个分组中选择身份组不会再影响其他分组，另外还有 **My roles** 和 **Clear all roles** 按钮。菜单显示每个身份组当前的 Discord 名称，面板身份组被改名或删除后几秒内面板会自动更新。拥有审核或管理权限的身份组、员工身份组、由机器人管理的身份组以及高于机器人自身身份组的身份组永远不会出现。从 Discord 更改面板需要 `DATABASE_URL`；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 大幅扩展的机器人控制面板。控制中心（`BOT_CONTROL_CHANNEL_ID`）现在显示实时统计：机器人版本、运行时间、延迟、分片、成员、内存、事件循环延迟、数据库状态，以及游戏服务器的状态、人数、CPU、内存、磁盘和健康问题。分片 0 每 5 分钟更新一次而无需重新上传横幅，**Refresh Stats** 可立即更新。新按钮：**Diagnostics**、**Community Stats**（工单、申请、建议、抽奖、等级、消息、语音房间、提醒、蜜罐）、**Server Status**、**Services**、**Health Check**（立即运行员工健康警报检查）、**Backups**、**Create Backup**，以及带确认步骤的 **Start Server**、**Restart Server** 和 **Stop Server**，另有 **Refresh one panel** 菜单。它仍仅限服务器所有者和 Owner 身份组，每次按下都会检查；回复是私密的，并记录到活动日志。游戏服务器按钮仅在配置了 Console 时出现。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 捐赠面板。设置 `DONATION_PANEL_CHANNEL_ID` 后，机器人会在该频道保留一个 "Support the Server!" 帖子：一段简短的感谢说明，解释捐赠是自愿的并帮助服务器持续运行，外加 Ko-fi 链接和 **Donate on Ko-fi** 按钮。和其他面板一样，它会在重启和所有者刷新面板时就地编辑，绝不会重复发布，并需要 `DATABASE_URL`。`DONATION_URL` 可更改链接的页面（仅限 https，默认 https://ko-fi.com/realxkenny）。Pterodactyl egg 包含这两个设置；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Import Base 面板。设置 `BASE_IMPORT_PANEL_CHANNEL_ID` 后，成员会看到 **Import Base** 按钮：上传基地下载或基地备份（.json），它会在其绑定的角色中重建为基地备份，可直接用游戏内的基地备份工具放置。这项工作由仪表板完成，方式与其 **Base Backups** 页面完全相同（相同的已学习部件，储物箱以空的状态放置，不复制物品），Discord 和网站共用每位成员每天三次的导入次数。所有回复都是私密的。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.39 或更高版本；Pterodactyl egg 包含此设置。

## [2.0.29] - 2026-12-12

### 变更

- 机器人更新日志无需任何人合并即可在仪表板上线。Dashboard Changelog Sync 工作流仍会在每次发布后打开包含新更新日志的仪表板拉取请求，现在还会等待仪表板的检查，并在所有检查通过且只更改了更新日志及其两个测试时进行 squash 合并。检查失败时拉取请求会保持打开，留给人处理，重新运行工作流会再次接手。在仪表板 2.0.37 下，仪表板会在大约五分钟内提供合并后的更新日志，因此机器人无需等待仪表板发布即可在 Discord 中发布公告。如需改回手动合并，请将仓库变量 `DASHBOARD_CHANGELOG_AUTO_MERGE` 设为 `false`；参见 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。

## [2.0.28] - 2026-12-12

### 新增

- 公会战记分板。设置了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，`/leaderboard pvp` 和实时 PvP 帖子现在还会显示来自仪表板的本周公会对战排名：按 PvP 击杀数排名前五的公会及其死亡数、K/D 和各公会的头号战士，三组最大的宿敌（两个公会之间双向的击杀数），以及上周的顶尖公会。每周结果频道（`WEEKLY_RECAP_CHANNEL_ID`）每周会收到一条公会战结果帖。需要仪表板 2.0.36；旧版仪表板只是不显示公会部分。
- Discord 中的玩家银行。`/bank balance` 显示你在仪表板玩家银行中存放的 Solaris、物品和最近的转移，`/bank withdraw solaris` 和 `/bank withdraw item` 会在你离线时把 Solaris 或物品转到你的角色，下次登录即可领取。转移由仪表板按与银行页面相同的规则完成，因此绝不会重复发送。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 以及开启了银行的仪表板（仪表板 2.0.36）。回复是私密的。
- 机器人更新日志自动送达仪表板。每次机器人发布后，新的 Dashboard Changelog Sync 工作流会打开一个仪表板拉取请求：把更新日志复制到仪表板的 `docs/changelog/bot.md`（发布公告读取的文件），用仪表板的 Prettier 格式化，并用新的 `scripts/update-dashboard-changelog-tests.mjs` 把仪表板的两个机器人更新日志测试移到新版本。它用仪表板自己的机器人更新日志检查来验证结果，从不合并，并跳过已有同步拉取请求的版本。它需要一个 `DASHBOARD_CHANGELOG_TOKEN` 仓库密钥（为仪表板仓库创建的细粒度令牌，Contents 和 Pull requests 设为读写）；参见 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。
- 共享的游戏聊天示例。`tests/fixtures/chat-map/` 与仪表板的副本逐字节相同，包含精确的 `chat.map` 消息正文、桥接必须接受或拒绝的消息，以及 Discord 转发行和仪表板从中读回的内容。机器人的编解码器和转发行都以它们为准进行测试；用 `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts` 比较两个副本。
- Deep Desert 香料提醒。设置 `SPICE_ALERT_ROLE_ID` 后，当 Deep Desert 出现新的 Large 香料田时，机器人会在 `SPICE_ALERT_CHANNEL_ID` 或风暴频道中提及该身份组。它每两分钟检查一次仪表板新的香料数据源（仪表板 2.0.36），每次检查发送一条提醒，从最丰富的分区开始列出每块新香料田的分区，例如 "New Large spice field in the Deep Desert: **D5** (1 Large)"。`SPICE_ALERT_SIZES` 可加入 Medium 或 Small 香料田（默认 `large`）。每条提醒都有用于订阅或退订的 **Spice alerts** 按钮。机器人启动时已存在的香料田从不提醒，从读数中消失不到 30 分钟的香料田也不会再次公告。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；旧版仪表板会在控制台留下一条警告，提醒保持静默。Pterodactyl egg 包含新设置。
- 服务器重启提醒。设置 `REBOOT_ALERT_ROLE_ID` 后，机器人会在每次每日服务器重启前，在 `REBOOT_ALERT_CHANNEL_ID` 或风暴频道中提及该身份组（默认在美国东部时间凌晨 4:00 前 30 分钟和 5 分钟，遵循夏令时）。周二重启的提醒会说明同时会清空 Deep Desert，好让成员把载具和战利品带出来；每周的 Coriolis 清图保留其风暴提醒。每条提醒都有用于订阅或退订的 **Reboot alerts** 按钮。`REBOOT_ALERT_MINUTES`、`REBOOT_SCHEDULE` 和 `REBOOT_WIPE_DAY` 可更改时间。Pterodactyl egg 包含新设置。
- 从 Discord 还原系统备份。所有者可以运行 `/backup restore-system backup:<archive>`，用 Console 的先预览后应用式还原来还原加密的系统备份。机器人会在私密表单中询问存档的口令，并显示 Console 的预览，预览不会更改任何内容。随后 **Apply restore** 会要求所有者在替换任何内容之前输入存档名称。只有运行预览的所有者可以在 14 分钟内应用，机器人在每一步都会重新检查 Owner 身份组。可选的 `identity` 和 `audit-log` 选项用于回答 Console 关于 Battlegroup 身份和审计日志的问题。口令只在预览打开期间保存在内存中，从不写入日志。每次预览、应用、失败和取消都会发到审计日志频道。还原后游戏服务保持停止状态，请用 `/server start` 启动。机器人的 Console API 密钥需要 `backups:restore-system` 权限；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- 无需仪表板的维护私信。`/base alerts:Turn on` 会为你订阅基地水量或发电机燃料不足时机器人发送的私信，`/base alerts:Turn off` 则停止。以前只有在过去 30 天内打开过仪表板的玩家才会收到这些私信。仪表板会先检查你的角色是否已绑定，订阅会一直有效，直到你关闭或解除角色绑定。每条维护私信现在都有 **Turn off upkeep DMs** 按钮。单独的 `/base` 仍会显示你的基地。需要仪表板 2.0.36；旧版仪表板会回复此更改暂不可用。
- 面向员工的服务器健康警报。设置 `HEALTH_ALERT_CHANNEL_ID`（以及可选的 `HEALTH_ALERT_ROLE_ID` 用于提及）后，机器人每分钟检查一次 Dune Console，并在服务器未就绪、某个服务宕机、Console 停止响应、CPU 或内存持续偏高、磁盘快满或太久没有备份（错过计划备份）时发帖。默认值：宕机 4 分钟、CPU 或内存 90% 持续 10 分钟、磁盘 90%、26 小时没有备份；每项都是环境设置。每个问题只提及一次，恢复时发送一行 "recovered"，重启绝不会提及两次，每日凌晨 4 点重启后的 20 分钟内暂停检查。Pterodactyl egg 包含新设置；参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的每周 PvP 和游戏时长竞赛。在仪表板 2.0.36 下，`/leaderboard pvp` 和 `/leaderboard playtime` 及其实时排行榜帖子会在总榜上方显示仪表板新的每周竞赛：本周 PvP 击杀最多或游戏时长最长的前三名、每个名次的奖品以及上周的获胜者。这些奖品会发到获胜者在仪表板上的玩家银行，因此状态显示为 "in their bank" 或 "not collected yet"。每周结果帖子（`WEEKLY_RECAP_CHANNEL_ID`）也会公布两项竞赛的获胜者，并提醒他们领取奖品。旧版仪表板只是不显示这些部分。
- Discord 中的市场价格历史。`/market-history item:<name>` 显示某物品在市场上的最低要价在过去五天的变化：当前价格和库存量、五天内的最低价、最高价和涨跌，以及每小时最低价的小图表，并附上在仪表板上规划该物品和设置价格提醒的链接。加上 `grade` 只查看一个品级，加上 `public:true` 则在频道中公开显示回复。价格来自仪表板，它现在每 10 分钟记录一次所有挂单物品，因此即使无人查看的物品也会积累历史。需要 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN` 和仪表板 2.0.36；旧版仪表板会回复价格不可用。
- Discord 中的玩家举报。成员可以通过工单面板中的 **Report a Player**，或右键点击成员 → **Apps** → **Report player**，使用举报表单（谁、发生了什么、时间和地点、证据）举报玩家。员工会在举报上看到两个按钮：**Combat log** 私下显示被举报角色在 Console 中记录的 PvP 击杀、死亡和最近击杀，**Record verdict** 记录一个结果并可附员工备注。举报人在工单中看到结果，完整裁定发送到审计日志频道，在仪表板 2.0.36 下还会写入仪表板的审计日志和被举报成员的历史。记录裁定不会惩罚任何人；处罚仍通过 `/moderation` 进行。新的 `bot_player_reports` 表在启动时创建，无需编号迁移，因此回滚到 2.0.27 仍然可行。参见 [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)。
- Discord 中的悬赏板。在仪表板 2.0.36 下，`/bounty board` 显示开放的悬赏，`/bounty post` 用你玩家银行中的 Solaris 悬赏另一名玩家（在有人于 PvP 中击杀对方之前一直冻结在你的银行中，7 天后退还），`/bounty cancel` 撤下你的一个悬赏，`/bounty collect` 把你凭 PvP 击杀记录赢得的所有悬赏支付到你的银行。规则由仪表板维护：你不能领取自己的悬赏，目标所在公会的任何人都不能领取针对他的悬赏，每位猎人每天对同一名玩家只能领取一次击杀。悬赏发布者会在悬赏被领取、过期或被撤下时收到用其语言写的私信。回复是私密的。
- 从语音频道记录活动出勤。在仪表板 2.0.36 下，员工可以在所有人都在活动语音频道时运行 `/server event-attendance`（或选择频道，并可选填活动 ID）。机器人把频道中的人员发送给仪表板，仪表板会再次确认该员工是仪表板员工，并把每位已报名的成员标记为出席，这样管理员就可以在 **Admin → Events** 中把活动的出勤奖励发到他们的玩家银行。回复是私密的，只显示人数。奖励已发放的成员会收到用其语言写的相关私信。
- 成就奖励 Solaris。成员解锁 King of Spam、Voice of the Sietch 或 Path of the Kwisatz 成就时，机器人现在会通知仪表板（2.0.36 或更高版本），由仪表板把奖励一次性发到成员的玩家银行，成就公告也会显示金额。铜、银、金分别发放仪表板的奖励等级 1 至 3（默认 10,000、50,000 和 250,000 Solaris，可在仪表板的 **Achievement Rewards** 中设置）。如果银行关闭，奖励会在仪表板新的 Achievements 页面上等待。在此更新之前解锁的成就会在成员下次解锁其他成就时上报并发放。旧版仪表板会被静默跳过。

### 变更

- 转发的游戏聊天中的玩家头像会被重复使用。以前 120 个头像中的每一个都永久属于一名玩家，因此当 120 名玩家发言后，每个新玩家都只能得到普通的默认头像。机器人现在会记住每位玩家最后一次在游戏聊天中发言的时间。空闲头像仍会优先分配；全部用完后，新玩家会得到沉默最久的那位玩家的头像，前提是对方已 30 天没有发言。如果那位玩家回来，会以同样方式获得新头像。两名玩家仍然不会共用一个头像，活跃玩家会保留自己的头像。现有的头像持有者在更新时被视为刚出现过，因此前 30 天内没有人会失去头像。新列在启动时添加，无需编号迁移，因此回滚到 2.0.27 仍然可行。
- 共享的机器人 API 示例与仪表板的副本核对。Updater Sync 工作流现在除共享更新器外，还会把 `tests/fixtures/bot-api/` 与仪表板的 `tests/fixtures/bot-api/` 逐文件比较：每天运行，也会在修改任一文件夹的 `main` 推送和涉及它们的拉取请求上运行，副本不同时失败。以前只有在设置 `ARRAKIS_DASHBOARD_DIR` 并手动运行契约测试时才会比较两个副本。只要有一个打开的仪表板拉取请求带有相同副本，拉取请求就会通过。`npm run updater:sync:check` 可在本地运行相同的检查（添加 `-- <dashboard-checkout>` 与检出副本比较）。

### 修复

- 带冒号的 Discord 名称会作为一个整体转发到游戏聊天。显示名称包含 `: ` 的成员（例如 `Shai: Hulud`）发送的 Discord 消息以前会写成 `[Discord] Shai: Hulud: message`，因此玩家和仪表板的实时聊天会把名称读作 `Shai`，其余部分当作消息的一部分。现在冒号后面不再写空格（`[Discord] Shai:Hulud: message`），名称中的换行或其他控制字符会变成空格。不含冒号的名称和消息正文保持不变。

## [2.0.27] - 2026-12-12

### 新增

- 共享更新器与仪表板的副本核对。新的 Updater Sync 工作流会把 `scripts/updater/` 与仪表板的 `scripts/deployment/updater/` 逐文件比较：每天运行，也会在修改它的 `main` 推送和涉及它的拉取请求上运行，两者不同时失败。只要有一个打开的仪表板拉取请求带有相同副本，拉取请求就会通过，因此可以在两个仓库中同时进行更改。在本地用 `npm run updater:sync:check` 运行（或用 `npm run updater:sync:check -- <dashboard-worktree>` 与检出副本比较）。

### 变更

- 仪表板指南链接在仪表板首页地址打开门户。操作指南论坛中的 _Your profile and character_ 和 _Dashboard tour_ 指南现在链接到仪表板根路径上的门户，而不是 `/portal`，因为仪表板 2.0.33 只会把 `/portal` 重定向到根路径。指南帖子会在下次启动时就地编辑。旧版仪表板仍会响应根地址。

## [2.0.26] - 2026-12-11

### 新增

- 与仪表板核对员工身份组。设置了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，机器人会在启动时读取一次仪表板的员工等级，并为每个无法访问仪表板的员工身份组记录一条警告，指出应把它添加到哪个仪表板设置（`OWNER_DISCORD_ROLE_IDS`、`ADMINISTRATOR_DISCORD_ROLE_IDS` 或 `MODERATOR_DISCORD_ROLE_IDS`）。它从不阻止启动，也不更改身份组。试用员工不在检查范围内。需要仪表板 2.0.29；旧版仪表板会静默跳过检查。
- 员工身份组指南。`guides/staff-roles.md` 说明机器人的六个员工身份组如何对应仪表板的三个等级，并附有两个 `.env` 文件的示例。

### 变更

- Dune 补丁说明现在会发布所有过往更新。每次启动一分钟后，机器人会读取 Funcom 的全部补丁说明历史，并从最旧的开始，每五秒一个帖子，发布频道中尚未有的每个更新，包括 2.0.25 首次启动时标记为已读的旧更新。机器人之前发布的较新帖子会在旧帖之后重新发布（并删除原帖），使频道按从旧到新的顺序阅读，除非成员在其中发言或回应过。不会重复发布，被版主删除的帖子也不会再次发布。`PATCH_NOTES_BACKFILL=off` 保留旧行为（首次启动只发最新的，之后发新更新）。
- 更清晰的实时玩家列表。摘要现在把在线玩家、离线玩家和服务器的玩家名额分别显示为独立数字，因此 "47 offline" 旁边的 "3 of 60 online" 不会再看起来像总数出错。在 Offline 下，最近下线的 10 个角色带着实时的"最后在线"时间排在前面，然后是按名称排序的其他所有人。时间在 Console 报告下线时间时取自 Console，否则取自机器人看到角色离开的时间（保存在内存中，因此重启后从空开始）。现有帖子会在更新后重绘一次。
- 活动日志显示人们做了什么。由本机器人（面板更新、风暴倒计时改名、它开的帖子）或任何其他机器人账号产生的 Discord 审计日志条目不再转发到活动日志频道；以前只跳过机器人的风暴倒计时改名。机器人和 webhook 消息的编辑和删除仍会存档，但不再发布，批量删除日志只列出成员消息。
- 更好的 egg 变量。机器人按真或假读取的开关现在在面板中是 true/false 开关（Pelican 显示为切换按钮），整数设置只接受机器人可接受范围内的整数，大多数原本只写着 "see .env.example" 的设置现在附有那里写在旁边的说明。机器人已接受的所有小写值（例如在机器人读取的地方的 on、off、yes、no、1 和 0）仍然有效，因此现有值照常工作；像 TRUE 这样的大写值现在必须写成小写。

### 修复

- 更新 egg 不再失败。`AUTO_UPDATE_WINDOW_UTC` 的规则在其正则表达式中包含一个 `|`，面板会把它拆分成一条损坏的规则，导致 egg 导入（以及保存服务器的启动变量）出错。该规则现在无需 `|` 即可接受相同的 HH:MM-HH:MM 时间窗口。
- 实时玩家列表不再把机器人自己的角色列为玩家。`PLAYER_LIST_HIDDEN_PLAYERS`（可选，以逗号分隔的角色名称或 ID）可以从列表和计数中隐藏其他角色，例如测试账号。
- 当 Console 对验证码的回复不明确（例如空回复或非 JSON 回复）时，玩家绑定不再显示 "Your Dune character has been linked."。现在只有 Console 明确返回成功时才会绑定角色、授予 `LINKED_PLAYER_ROLE_ID` 身份组并写入审计条目；其他情况都会告诉成员代码未被接受。超过 Discord 32 字符昵称上限的角色名称不再导致昵称更新失败，`LINKED_PLAYER_ROLE_ID` 现在也会像其他身份组设置一样被检查。

## [2.0.25] - 2026-12-11

### 新增

- 实时玩家列表。设置 `PLAYER_LIST_CHANNEL_ID` 后，机器人会在那里保留一个帖子，按角色名显示服务器名额中有多少玩家在线，以及当前谁在线、谁离线。它每 2 分钟检查一次游戏服务器（`PLAYER_LIST_REFRESH_MINUTES`），只有在有人上线或下线时才编辑帖子；帖子会注明最后一次变化的时间。在线和离线信息来自 Console 的玩家目录，因此"离线"指服务器知道的其他所有角色。该帖子带有 Translate 按钮，并像其他实时帖子一样需要 `DATABASE_URL`。
- 频道名称中的在线人数。设置 `PLAYER_COUNT_CHANNEL_ID`（锁定的语音频道很合适）后，机器人会用服务器的语言把它改名为服务器名额中的在线玩家数，例如 "🟢 Players online: 12/60"。`SERVER_MAX_PLAYERS` 设置名额（默认 60），`PLAYER_COUNT_CHANNEL_NAME` 可用 `{online}` 和 `{max}` 设置你自己的名称。Discord 只允许机器人每 10 分钟给一个频道改名两次，因此名称只在人数变化时更改，且最多每 5 分钟一次。**请在该频道上给机器人管理频道权限。**
- 统计计数器频道。设置 `STAT_COUNTERS`（例如 `time,status,players,members,goal,online,messages`）后，机器人会在服务器顶部创建一个 "📊 Server stats" 分类，每个计数器对应一个锁定的语音频道，频道名称显示实时数字：UTC 时间（或 `STAT_COUNTERS_TIME_ZONE`）、游戏服务器是否在线、服务器名额中的在线玩家、Discord 成员数、距目标还差多少成员（`STAT_COUNTERS_MEMBER_GOAL`，或下一个整数）、在线的 Discord 成员、过去 7 天的成员消息数以及服务器助力数。成员可以看到但无法加入。名称跟随服务器的语言，每 5 分钟检查一次（`STAT_COUNTERS_REFRESH_MINUTES`）；每个频道只在数字变化时改名，且最多每 5 分钟一次，符合 Discord 每 10 分钟两次改名的限制。用 `STAT_COUNTERS_CATEGORY_ID` 可放到你自己的分类中。需要 `DATABASE_URL`。**请给机器人管理频道权限。**
- Discord 中的 Dune 补丁说明。设置 `DUNE_UPDATES_CHANNEL_ID` 后，机器人会从 Dune: Awakening 官方网站读取 Funcom 的补丁说明，并把每个新更新的完整说明发布到以该更新命名的独立帖子中：在论坛频道中是论坛帖（与指南论坛一样，带 **Patch notes** 或 **Test client** 标签），在文字或公告频道中是下方带帖子的消息。它每 30 分钟检查一次（`PATCH_NOTES_CHECK_MINUTES`），每个更新只发布一次（即使经过重启），一开始只发布最新的说明以免刷屏，并在 Funcom 为说明追加热修复时就地编辑帖子，附一行简短说明指出新增了什么。除非设置 `PATCH_NOTES_TEST_CLIENT=off`，否则也包含 Public Test Client 的说明。需要 `DATABASE_URL`。

### 修复

- 在 Pterodactyl 2.0 上更新 egg。更新器不再在 Pterodactyl 2.0 面板上尝试 Pelican 的 egg 导入，那会返回 `405` 并在每次启动时记录 "Panel: the egg update failed"。现在当 `PTERODACTYL_CLIENT_KEY` 属于根管理员时（或使用 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD`），它会通过 Pterodactyl 2.0 的 Admin API 更新 egg，否则每个版本提示一次如何手动导入 egg。

## [2.0.24] - 2026-12-08

### 新增

- 维护不足私信。仪表板现在会每隔约 30 分钟自动检查每位成员的基地，当某个基地的水量或发电机剩余运行时间降到成员的提醒线（10% 水量和 24 小时发电机时间，除非在仪表板的 Upkeep 页面改过）时，机器人会发一条私信，说明哪个基地需要水或燃料，发电机的话还会说明预计何时耗尽。情况变得危急时（水已用完或发电机只剩约 2 小时）会再发一条；在基地补充之前不会重复。成员可以在 Upkeep 页面关闭这些私信。私信使用成员的语言，与仪表板的其他提醒一样需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 服务器信息面板跟随服务器的真实设置。设置 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，机器人会在启动时以及每 5 分钟从仪表板读取服务器的实时设置（与仪表板 Server config 页面相同的读数，来自 RedBlink Console）。服务器报告的每项客户端设置（如领地分段、耐久度、用水量、背包大小或 `Vehicle.MaxVehiclesPerPlayer`）会替换面板 `Game.ini` 和 `Engine.ini` 步骤以及 `crimson-skies-config.ps1` 中的对应行，服务器未报告的设置（兰兹拉德表格、Base Backup Tool 地图列表、可选的快速建造）保持不变。"Server settings at a glance" 现在根据这些设置和服务器的 PvP 模式生成，而不是手写，并列出最多 15 项与游戏默认值不同的其他服务器设置（沙虫、采集、制作等），其余的用一行指向仪表板的 Server config 页面。只有当面板显示的内容变化时才会编辑它（会注明上次更新时间），玩家设置变化时仍会发布 "Player settings updated" 通知。如果无法连接仪表板，信息面板保持原样；没有仪表板设置时，它会像以前一样显示写在机器人里的设置。
- 员工仪表板上的机器人数据。设置 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后，机器人每 5 分钟向仪表板发送一些数字：Discord 成员数（及在线人数）、未关闭和未认领的工单、每天及按类别新开的工单、关闭工单的中位时间、建议、进行中的抽奖及其参与数、蜜罐捕获数、等待处理的员工申请、待发送的提醒、有等级的成员、每天归档和删除的消息数以及私人语音房间。只发送数字，绝不发送名字、ID、频道或消息内容。版主在版主仪表板上看到工单和安全数据，管理员在管理仪表板上看到社区数据。早于 2.0.24 的仪表板在记录一行日志后不再发送。
- `/base` 一眼看清你的基地：每个基地的水位、预计何时用完水（在仪表板看到足够的用水数据后）以及发电机燃料何时耗尽，需要照料的基地排在前面并标记 ⚠️。它对你绑定的角色使用与仪表板 Upkeep 页面相同的读数，除非设置 `public`，否则私下回复。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 市场价格提醒私信。仪表板 Market planner 关注列表上的价格提醒现在以 Discord 私信发给你：仪表板每隔约 10 分钟检查每个关注物品的最低挂单价，当价格跌到你的低价提醒或涨到你的高价提醒时，机器人会私信你物品、价格和你的提醒。每次越过只发一条私信（下次之前价格必须先回到你的区间内），关注的冷却时间依然有效。可在 Market planner 中关闭。私信使用成员的语言，与仪表板的其他提醒一样需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`。
- 在 Discord 报名社区活动。仪表板社区活动的帖子现在有 **Join**、**Leave** 和 **My status** 按钮，机器人会用成员的 Discord 语言私下回复每次点击：是否参加或在候补名单上（以及排第几），何时开始，有多少人参加，以及用于加入日历的 **Google Calendar** 和 **Apple / Outlook (.ics)** 按钮。点击 Join 占用的名额与在仪表板上报名相同，帖子里的参加人数会在一分钟内更新。开始前的提醒私信现在有一个 **I can't make it** 按钮，可将名额让给候补名单上的下一位成员。需要仪表板 2.0.24 和 `DASHBOARD_URL` + `DASHBOARD_API_TOKEN`。
- 用每位成员的语言发私信。提醒、维护不足和市场提醒私信、工单关闭说明、员工申请回复、蜜罐通知和音乐私信现在都使用成员的语言：在仪表板上选择的语言，否则是上次与机器人互动时使用的 Discord 语言，再否则是服务器语言。机器人在新表 `bot_member_locales` 中记住每位成员的语言，该表在启动时自动创建。`BOT_TRANSLATIONS=false` 仍会让一切保持英文。公开面板保持英文并带有 Translate 按钮。
- 仪表板成员历史中的 Discord 管理记录。机器人现在会把 Discord 审核日志中的每次封禁、解封、踢出、禁言、解除禁言和 AutoMod 拦截发送到仪表板，无论是谁执行的（机器人命令、Discord 自带菜单或 AutoMod），这样员工可以在仪表板 Members 页面的成员历史中看到它们。只发送操作、成员、执行者、原因和时间。需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`；早于 2.0.24 的仪表板在记录一行日志后不再发送。**请给机器人 View Audit Log 权限**（缺少时启动会记录警告）；机器人现在还会向 Discord 请求 Guild Moderation 网关 intent，无需在 Developer Portal 中打开任何开关。

### 修复

- 在抽奖上按 **Enter** 可能还会触发 "This control is no longer available" 回复；抽奖按钮现在会被识别为当前有效的控件。

## [2.0.23] - 2026-12-08

### 新增

- 可选的快速建造。服务器信息面板新增“Optional • Fast build”区块,其中的三行设置能让建造和填充快很多(`m_DefaultBuildAndFillTimeInSeconds`、`m_BuildAndFillStartThresholdTimerInSeconds`、`m_BuildableBuildAndFillHoldTimes`)。一键脚本 `crimson-skies-config.ps1` 现在会询问“Do you want fast build? (y/n)”,只有你回答是时才会添加它们。
- 玩家会收到新设置的通知。每当服务器信息面板中的玩家设置发生变化,机器人都会在服务器信息频道发布一条“Player settings updated”通知,准确列出改动内容(新增、修改和删除的行,例如 `Vehicle.MaxVehiclesPerPlayer`:`50` → `100`)以及更新方法:在面板中编辑 `Game.ini`/`Engine.ini`,或重新运行 `crimson-skies-config.ps1`。只保留最新的一条通知;发布新通知时会删除旧的。2.0.23 首次启动时会为本版本的改动发布一条通知。
- 向服务状态报到。设置了 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN` 后,机器人每分钟向仪表板报到一次,这样仪表板新的 Service status 页面就能显示机器人是否已连接 Discord(及其延迟)、它的数据库是否有响应、Discord 聊天桥是否已连接游戏的 RabbitMQ,以及音乐播放器是否有音乐服务器。只发送状态标志和数字。报到失败只会记录一次日志,直到恢复正常。
- 科里奥利风暴阶段。风暴面板和 `/storm` 现在按游戏的实际流程显示风暴:6 小时的 Communinet 预警、约 9 小时的形成期、约 1 小时的高峰,然后是深漠的清除与重置,每个阶段都有自己的时间,并标出当前阶段。面板还会说明风暴会清除什么(深漠中的建筑、载具、容器和战利品;香料田、资源点和兴趣点会移动)以及什么是安全的(角色、技能、哈加盆地的基地以及存放在深漠以外的一切),并在清除后的几个小时内显示“Deep Desert reset: new layout”。
- 没有控制台时的风暴时间。当控制台没有报告科里奥利周期或无法连接时,风暴面板、`/storm`、提醒、倒计时频道和 AI 回答会改用每周重置时间表(新增 `STORM_FALLBACK_SCHEDULE`,默认 `tue 10:00` UTC,适用于官方北美服务器;欧洲为 `tue 05:00`;`off` 表示关闭)。

### 变更

- 风暴以深漠清除时间为准计算。控制台的科里奥利时间是深漠重置的时间;风暴现在会在此之前约 10 小时开始形成,而不再显示为一个 24 小时的时间窗。风暴提醒会在形成期之前发出,并说明深漠何时被清除;风暴期间倒计时频道显示“Storm now, wipe in 5h”;AI 关于风暴的回答和科里奥利资料(`/dune`)涵盖各个阶段、官方重置时间以及会被清除的内容。
- AI 会自己回答游戏问题,不再让玩家去查 wiki。在游戏聊天中被问到“when was Chapter 2 for Dune: Awakening released?”时,它现在会回答 2025 年 9 月 11 日(随 1.2 更新一起推出)。以前游戏 wiki 搜索会发送整个问题(“Chapter 2 Dune Awakening released”),wiki 什么也找不到;现在会去掉游戏名和“released”并用带编号的名称(“Chapter 2”)重试,并且 AI 被告知绝不要让人去看 wiki 或让人自己搜索。
- 可用于回答的内容多得多。机器人现在内置整个 Dune: Awakening wiki 的快照(awakening.wiki 上每篇文章的开头部分,远超 1,500 页:地点、物品、武器、载具、NPC、合同、旅程和更新),即使在线 wiki 很慢或宕机也能使用;对于补丁和更新相关的问题,它会读取游戏在 Steam 上的官方新闻(补丁说明、热修复、更新公告);它内置的游戏资料现在也知道游戏和每次更新的发布时间:发售(Head Start 2025 年 6 月 5 日,正式发售 2025 年 6 月 10 日)、第 1 至 3 章、1.4 更新(自建服务器)、1.5 更新(主机版发售和单人模式)、1.6 更新 Blood and Ice(Polar Sink,2026 年 12 月 1 日)、角色转移以及每个 DLC 包。快照页面只在有人询问机器人时才会用到,绝不会主动回答。
- 服务器信息面板中的新客户端设置。`Game.ini` 现在还包括 Base Backup Tool 的地图限制(含 Polar Sink,`PolarCap_1`)以及 DuneGameMode 部分(耐久损耗减半、用水减半、风暴中用水加倍),与领地、背包和 Landsraad 设置并列。
- `Engine.ini` 步骤回来了:`[ConsoleVariables]` 加上 `Vehicle.MaxVehiclesPerPlayer=100`,玩家最多可拥有 100 辆载具。一键脚本会设置它(替换任何旧值)而不是删除它,“Server settings at a glance”会列出载具上限、生存设置和可选的快速建造。

## [2.0.22] - 2026-12-07

### 新增

- `/profile` 从游戏服务器显示更多角色信息：每条专精路线的等级和你拥有的基石数量、与其他生命状态并列的冻伤层数，以及新的 **Collection** 部分，显示你的研究进度、已解锁的外观数量，以及有多少载具处于载具备份或已存放待取回。需要 2026 年 12 月及以后的 RedBlink 控制台（v1.4.75 或更新）；旧版控制台不提供的内容不会显示。

### 修复

- 翻译后的回复不再把一行的后半部分留成英文：用“ · ”连接多个部分的行（例如 `/profile` 的活动行）现在会逐部分翻译。

## [2.0.21] - 2026-12-07

### 变更

- 指南侦察员发布的每篇指南现在都是完整撰写的指南，和机器人自己的指南一样：使用 `##` 小节、编号步骤、列表以及**加粗**的名称和数字，而不是页面标题列表加一个“阅读完整指南”链接。AI 模型（`CHATBOT_AI`）每次写几个小节，因此长页面也能完整覆盖，并且只有每个部分都写成功时才会发布指南（失败三次的页面会被跳过）。没有 AI 模型或设置了 `GUIDE_SCOUT_AI=off` 时，侦察员不再发布只有链接的摘要；新指南会等到 AI 能写时再发布。CPU 占用与 2.0.20 相同：每次检查写一篇，首次检查在启动 20 分钟后。
- 17 篇新撰写的指南覆盖了侦察员找到的每篇 Method 指南，游戏指南总数达到 74 篇：Testing Stations 136（火焰）、195（毒素）、24（黑暗）、89（辐射）、152（电击）和 The Old Quarry 的最佳配装，全部五个职业的职业指南，主线第 2 幕（A Sign From Above、Water Fat、The Jackal、Searching for Answers）以及将谜题答案作为剧透的 The Great Convention 第 3、4、5 幕，Lost Harvest DLC 的每个任务，Arrakeen 和 Harko Village 社交中心的合约，每个 Landsraad 击杀任务的刷取地点，Gun Parts、Blade Parts 和 Sinkcharts 交付任务，The Old Quarry 武器和护甲排名，以及最佳独特载具部件。角色创建、快速旅行（现附世界地图）和 Trials of Aql 指南也得到了扩充。
- 侦察员在 2.0.19 和 2.0.20 中发布的仅含链接的帖子会在下次启动时被替换。页面现已被撰写指南覆盖的帖子会原地变成该指南（同一帖子、同一论坛），如果该指南在另一个论坛则会被删除；已结束活动的帖子（Scourge 活动、CHOAM 打捞权）会被删除；其他所有仅含链接的帖子会进入队列，由 AI 原地重写。删除需要指南论坛中的“管理子区”权限；没有该权限时，机器人会记录日志并在下次启动时重试。

## [2.0.20] - 2026-12-06

### 新增

- 面向成员的使用指南。将 `HOW_TO_CHANNEL_ID` 设置为一个论坛频道，机器人就会发布 19 篇介绍如何使用机器人和仪表板的指南，带有 **How-to** 标签，并像游戏指南一样保持更新：从这里开始（机器人拥有管理子区权限时置顶）、用 Link Account 按钮绑定游戏角色、登录仪表板、你的资料、排行榜和每周奖励、转移 Solaris 与赌场、实时地图、实时聊天与游戏内 AI、和机器人对话、提醒与风暴警报、抽奖、降临节日历与赛季、扑克、等级、语音房间与音乐、工单、建议与路线图、语言与翻译、仪表板导览，以及所有成员命令速查表。指向仪表板页面的链接使用 `DASHBOARD_URL`，绑定、工单、身份组等频道通过你已有的频道设置来提及，因此指南会指向你自己的服务器；未设置的内容显示为普通文字。指南侦察员从不在这个论坛发帖。
- 每次更新都会让机器人的 Pterodactyl egg 保持最新。设置 `PTERODACTYL_URL` 和应用 API 密钥（`PTERODACTYL_APPLICATION_KEY`）后，每个新版本不仅会更新服务器的启动命令和 Docker 镜像，也会更新 egg 本身：新设置会带着默认值出现在 Startup 标签页，改动过的说明、默认值和规则会刷新，已不存在的设置会被移除，安装脚本和镜像也随版本更新。egg 的说明会显示它对应的版本，你已经设置的值永远不会被改动。在 Pelican 面板上由 API 直接完成（给密钥 Eggs 读写权限）。Pterodactyl 的 API 无法编辑 egg，所以在那里更新会以 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD` 登录面板管理后台（如果账号开启了双重验证，还需要验证器密钥 `PTERODACTYL_ADMIN_TOTP_SECRET`），在 Nests 中导入新 egg，检查结果后退出登录。为此面板的 reCAPTCHA 必须关闭。没有管理员登录时，新 egg 会保存为 `.arrakis/pterodactyl-egg.json`，控制台每个版本提示一次有哪些不同。只会改动机器人自己的 egg，登录失败最早 6 小时后才会重试，`PTERODACTYL_EGG_SYNC=false` 则完全不动 egg。在 Pterodactyl 上，请手动导入一次 2.0.20 的 egg，让新的管理员设置出现；之后每次更新都会自动完成（从下次服务器重启开始）。
- 加工冰排行榜。`/leaderboard ice` 按加工冰（随身携带加上所拥有基地中储存的）为玩家排名，并在每行显示明细。设置 `LEADERBOARD_ICE_CHANNEL_ID` 后，机器人还会在该频道维护一条实时帖子。游戏版本没有加工冰的服务器会看到一条简短提示，而不是空的排行榜。
- 顶级基地建造者排行榜。`/leaderboard builders` 按所拥有基地中的建筑构件数、其次按已放置物件（机器、储存、家具）为玩家排名，并显示每人拥有的基地数量。基地只计入其所有者，从不计入共同所有者。设置 `LEADERBOARD_BUILDERS_CHANNEL_ID` 可获得实时帖子。
- `/factions` 用一条横条显示有多少玩家属于 Atreides、Harkonnen 或中立：左边绿色是 Atreides，中间白色是中立，右边红色是 Harkonnen，并显示各自的人数和占比。数据来自仪表盘（需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`），每个角色按阵营声望更高的家族计数；没有声望或两边相同则算中立。`private:true` 只对你显示。

### 变更

- 游戏聊天频道会被清理。每个桥接频道执行一次，机器人会删除自己在 2.0.19 之前发出的旧式转发消息（`**[Hagga Basin] Keane:** text`），让频道只显示带玩家名字和头像的新样式。成员的消息、新的 Webhook 消息和机器人的其他帖子都不会动。需要 PostgreSQL 来记住某个频道已经清理完毕；清理在启动后于后台进行，并在日志中记录删除了多少行。在该频道给机器人“管理消息”权限会快很多。`CHAT_BRIDGE_CLEANUP=off` 可跳过。
- 蜜罐现在的工作方式和知名的蜜罐机器人一样。默认会**踢出**在陷阱频道发言的人（软封禁：封禁后立即解封），这样 Discord 也会删除此人最近一小时在所有频道发的内容，等账号安全后还能重新加入。`HONEYPOT_ACTION` 现在可选 `softban`（默认，也可写 `kick`）、`ban`、`timeout` 或 `log`；`HONEYPOT_DELETE_MINUTES` 设置删除多久以内的消息（默认 60，最多 7 天，0 表示保留）。动手前，机器人会私信告诉成员他被抓到了，以及如何保护被盗的账号（`HONEYPOT_DM`，默认开启；`HONEYPOT_REINVITE_URL` 会在踢出私信中加入重新加入的链接）。`HONEYPOT_TIMEOUT_FIRST=true` 会先禁言一小时，重新加入后依然有效；`HONEYPOT_FORWARD_MESSAGE=true` 会把他发的内容转发到日志频道。在陷阱里使用其他机器人斜杠命令的成员也会被抓到。
- 蜜罐警告更简短了：一行说明在这里发言的后果，以及一个计数按钮（**Kicks: 12**、**Bans: 3**…），每抓到一次就更新，仍可打开完整状态。日志条目会列出成员（不会提醒对方）、账号创建时间和加入时间，以及哪些操作失败。封禁会附带一个 **Unban** 按钮，一天内有效，供拥有“封禁成员”权限的管理团队使用。管理团队和服主在陷阱中发言会被记录而不是忽略，并收到成员私信的预览。
- egg 的每个设置现在都可以在服务器的 Startup 标签页中查看和编辑，包括以前只有面板管理员能看到的令牌、密码和密钥，这样你就能在面板里管理机器人的全部配置。任何有该服务器 Startup 权限的人都能读取它们，所以只把这个权限给你愿意托付机器人凭据的人。
- 每个 Discord 排行榜都显示所有人。实时排行榜帖子在超过十名玩家时会有“上一页”“下一页”“最后一页”按钮；点击会在该页打开完整排行榜的个人私密副本，因此翻页不会让其他人看到的共享帖子变动。在 `/leaderboard` 回复上，现在任何人都可以点页码按钮：执行命令的成员会在原处翻页，其他人会收到私密副本，即使回复的控件已过期。

### 修复

- 转发的游戏聊天中的玩家头像不再悄无声息地失效。启动时，机器人会检查控制面板是否提供头像（`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`），并在日志中写出“Player icons are on”或无法加载的确切原因：404（控制面板早于 2.0.19 或 `DASHBOARD_URL` 错误）、重定向、被控制面板前面的服务（如 Cloudflare）拦截，或无法连接。它也会说明因缺少 `DASHBOARD_URL`、PostgreSQL 或 Webhook 而关闭头像的情况，并在 PostgreSQL 无法保存玩家头像时发出警告。
- 机器人不再一直卡在 CPU 上限。2.0.19 的指南侦察会在每次启动后和每次检查时让 AI 模型（`CHATBOT_AI`）写最多 3 篇长指南，每篇最多占满 CPU 10 分钟；而且即使服务器只限 2 个核心（Pterodactyl 的“CPU 上限 200%”），模型也会使用 8 个 CPU 线程，多出的线程只会互相等待，让 CPU 一直顶在上限。现在模型的线程数跟随服务器的 CPU 上限（`CHATBOT_AI_THREADS=auto`，新的默认值：比服务器可用核心数少一个，最多 8 个；更大的数字会降到上限），AI 每次检查只写一篇指南，任务也更短（最多 5 分钟），第一次检查在启动 20 分钟后进行，已写好但未能发布的指南会在下次发布，而不是重新写。`GUIDE_SCOUT_AI=off` 保留侦察，但发布带链接的摘要，而不是 AI 写的内容。

## [2.0.19] - 2026-12-06

### 新增

- 满是 Dune: Awakening 攻略的攻略论坛。将 `GUIDES_CHANNEL_ID`、`GAME_TIPS_CHANNEL_ID`、`BUILDS_CHANNEL_ID`、`CRAFTING_CHANNEL_ID` 和 `RESOURCES_CHANNEL_ID` 设为你的论坛频道，机器人就会发布 57 篇完整攻略，适用于游戏 1.6.0 版本，每篇一个论坛帖子：guides 中有阿克尔试炼、Polar Sink 剧情、测试站、每位职业导师的任务线、深沙漠生存与路线、兰兹拉德议会和 Lasgun；game-tips 中有生存、沙虫、风暴、阵营、税收、PvP 和寒冷；builds 中有角色构筑、专精和基地建造；crafting 中有增强、最好的武器、护甲和工具以及每种载具；resources 中有水、香料、每种矿石、Polar Sink 材料和每种制作部件的获取地点。帖子包含步骤、地点和数据，带有标签，攻略更新时会原地编辑。被删除的帖子不会再次发布。
- 机器人会持续寻找新攻略。每 6 小时（`GUIDE_SCOUT_HOURS`）它会在网上查找尚未发布的 Dune: Awakening 攻略，并在合适的论坛发布最多 3 篇（`GUIDE_SCOUT_POSTS_PER_RUN`），带 **New** 标签。开启机器人的 AI（`CHATBOT_AI`）时，每篇都是机器人用自己的话写成的完整攻略；未开启时，则是攻略内容摘要加链接。`GUIDE_SCOUT=off` 可关闭此功能。攻略帖会在末尾用一小行注明参考的网站；`GUIDE_SOURCES=off` 可隐藏这一行。
- 翻译任意消息。右键（或长按）一条消息 → **应用** → **Translate**，即可看到它以你的 Discord 语言显示的私密副本。该选项也以你的语言命名（Übersetzen、Traduire、Traducir…）。机器人自己的帖子会立即从其目录翻译；成员的消息使用机器人的 AI 模型（`CHATBOT_AI`）。当 AI 关闭或繁忙时，你会收到一条简短说明和 **Open in Google Translate** 链接。翻译不会提及任何人。
- Discord AutoMod 规则。设置 `AUTOMOD_RULES=on`，机器人会在你的服务器中创建并维护 AutoMod 规则：Discord 的辱骂和色情内容词表、垃圾信息检测、带防突袭保护的提及刷屏（`AUTOMOD_MENTION_LIMIT`，默认 6）、指向其他服务器的邀请链接（`AUTOMOD_BLOCK_INVITES`，你自己的邀请仍然允许，`AUTOMOD_INVITE_ALLOW` 可添加更多）以及你自己的 `AUTOMOD_BLOCKED_WORDS`。`AUTOMOD_ALERT_CHANNEL_ID` 会把 Discord 的警报发送到管理频道，管理员身份组（或 `AUTOMOD_EXEMPT_ROLE_IDS`）不受限制。管理员手动创建的规则永远不会被改动；`AUTOMOD_RULES=remove` 会删除机器人的规则。需要“管理服务器”权限。
- 一键应用服务器设置。服务器信息面板中有一个 `crimson-skies-config.ps1` 文件：关闭游戏，右键点击它并选择 **使用 PowerShell 运行**。它会备份 `Game.ini` 和 `Engine.ini`（在旁边保存为 `.bak` 文件），把服务器的各个部分写入 `Game.ini`（替换旧副本），删除旧版面板要求添加的行，并从 `Engine.ini` 中删除 `Vehicle.MaxVehiclesPerPlayer`。它与面板显示的设置来自同一来源，因此两者始终一致。

### 变更

- 游戏内聊天在 Discord 中看起来就像真正的对话。现在每一行都显示在玩家自己的名字和发言地点下，例如 **Keane · Hagga Basin** 或 **Keane · Proximity**，并带有玩家专属的 Dune 图标，而不是机器人在每行前加上的粗体 `[Hagga Basin] Keane:` 前缀。同一玩家连续发送的行会像普通 Discord 消息一样分组。机器人为每个桥接频道使用一个 Webhook，因此请在那里授予它 **管理 Webhook** 权限；没有该权限或设置了 `CHAT_BRIDGE_WEBHOOKS=off` 时，机器人会以 ``**Keane** `Hagga Basin` text`` 的形式发布。每位玩家在第一次于游戏聊天中发言时，会随机获得 120 个原创 Dune 图标之一（沙虫、晶牙匕、扑翼机、双月、重击器、香料喷发等，共六种配色）。机器人会记住它，所以图标不会改变，也不会有两名玩家共用同一个。图标由仪表板（`DASHBOARD_URL`）提供，并记录在 PostgreSQL 中；缺少任一项时，玩家会使用普通的默认头像。
- 来自 Polar Sink 地图（`PolarCap_1.0`）的聊天现在标注为 **Polar Cap**，而不是原始地图名。
- Crimson Skies 现在在深沙漠开启了 PvP。FAQ 面板写明了这一点（“PvE + Deep Desert PvP”），“Crimson Skies 是 PvP 还是 PvE？”的回答说明在深沙漠中其他玩家可以攻击你，聊天机器人也会据此回答“这个服务器是 PvP 吗？”。
- 服务器信息面板显示新的玩家设置：`Game.ini` 现在只包含 BuildingSettings（9 个领地段、Base Backup Tool 30 分钟限制、建造限制上限关闭）、InventorySystemSettings（80 格、500 容量）和 LandsraadSettings 部分。`Engine.ini` 步骤已移除，旧的 50 辆载具那一行也随之移除，因此适用游戏默认的载具上限。新的“服务器设置一览”部分用简单的话总结了这些设置，包括兰兹拉德议会（7 天周期、3 项法令、玩家投票和领地控制开启、每周期 2 个控制点、前 5 名公会、最多 3 个进行中的合同，每日奖励 70，任务目标 56,000）。

### 修复

- 风暴倒计时频道不再刷屏活动日志。以前机器人每次重命名 `STORM_COUNTDOWN_CHANNEL_ID` 频道时，都会有一条来自 Discord 审核日志的“ChannelUpdate”记录被转发到活动日志频道。现在机器人会跳过自己对该频道的重命名；其他人对该频道的更改以及所有其他频道更新仍会被记录。

## [2.0.18] - 2026-12-05

### 新增

- PvP 排行榜。`/leaderboard pvp` 根据游戏控制台记录的战斗历史（与 `/profile` 显示的数字相同），按 PvP 击杀数为玩家排名，并显示他们的死亡数和 K/D 比。只计算玩家之间的战斗：死于风暴、沙虫或自身失误都不算，从未参加过 PvP 战斗的玩家不会列出。设置 `LEADERBOARD_PVP_CHANNEL_ID` 后，机器人还会在该频道维护一条实时 PvP 帖子，和其他实时排行榜一样，排名一变化就原地编辑。和机器人的其他部分一样会被翻译。
- 机器人开箱即懂 Dune: Awakening。内置回答涵盖载具（Sandbike、Treadwheel、Buggy、Sandcrawler 以及 Scout、Assault 和 Carrier 扑翼机）、地区（Hagga Basin、深漠、Polar Sink、Arrakeen、Harko Village）、科里奥利风暴、沙虫、香料、水和蒸馏服、高温、护盾、Solari、阵营、兰兹拉德和五大专精，在 Discord 和游戏聊天中都适用。
- 网络查询会先搜索 Dune: Awakening wiki（awakening.wiki），再搜索沙丘世界观 wiki 和维基百科，因此游戏问题会得到游戏里的答案。`CHATBOT_GAME_WIKI_URL` 可以更改它，设为 `none` 则关闭。
- `/dune` 是 Dune: Awakening 速查命令。开始输入主题（载具、地区、科里奥利风暴、沙虫、香料、水、护盾、阵营、职业等），机器人会用其 AI 所用的相同内置资料回答。加上 `private` 则只有你能看到回答。
- 抽奖。工作人员用 `/giveaway start` 开始抽奖，填写奖品、持续时间（最长 60 天）和获奖人数。成员点击 **参加** 即可参与，再点一次即退出。时间到后，机器人随机抽出获奖者，将帖子标为已结束并提及他们。`/giveaway end` 提前结束，`/giveaway reroll` 再抽一名获奖者，`/giveaway list` 显示进行中的抽奖。
- 频道列表中的风暴倒计时。设置 `STORM_COUNTDOWN_CHANNEL_ID` 后，机器人每 10 分钟会用服务器语言把该频道改名为距下次科里奥利风暴的剩余时间，例如“🌪️ 风暴还有 2d 4h”。机器人需要该频道的管理频道权限。
- 每周竞赛结果。设置 `WEEKLY_RECAP_CHANNEL_ID` 后，每当 Solaris 竞赛或地下城竞赛的一周结束，机器人会在那里发布一次该周的获奖者和奖品。`WEEKLY_RECAP_ROLE_ID` 可以在每次发布时提及一个身份组。
- 在排行榜上找到自己。`/leaderboard solaris`、`playtime` 和 `pvp` 可填写 `player` 名字，打开该角色所在的页面，并显示一行说明其排名。输入部分名字即可。
- `/leaderboard halloffame` 从仪表板新的名人堂中显示每周夺冠次数最多的角色以及最近四周的获奖者。

### 修复

- AI 不再从其他游戏和电影中编造答案。在游戏聊天中被问到"侦察扑翼机是什么？"时，它曾说那是星球大战的飞行摩托。聊天机器人、游戏内的 **Arrakis** AI 和工单助手现在会把每个问题都当作关于 Dune: Awakening 的问题，除非明显是在问别的东西；当没有依据时，它们会说不知道，而不是乱猜。
- 斜杠命令在 2.0.17 中停止了更新：由于 `/player` 加上翻译后的描述超过了 Discord 每条命令 8000 字符的上限，Discord 以 "Command exceeds maximum size (8000)" 拒绝了整个命令列表。它的几条重复选项描述现在更短了（"Dune player ID."、"Confirm this action."、"Console confirmation phrase."），使其回到上限以内，并且现在有测试会检查每条命令在每种语言下的大小，确保这种问题不会再发布出去。

## [2.0.17] - 2026-12-04

### 新增

- Discord 实时排行榜帖子，每个排行榜都有自己的频道。设置 `LEADERBOARD_SOLARIS_CHANNEL_ID`、`LEADERBOARD_DUNGEONS_CHANNEL_ID` 和 `LEADERBOARD_PLAYTIME_CHANNEL_ID` 后，机器人会把每个排行榜发到对应频道，并通过编辑同一条帖子保持更新，成员无需使用命令就能看到谁排在前面。Solari 帖子显示本周竞赛（奖品和上周获胜者）以及带有银行、随身和基地存放明细的历史前 10 名；地下城帖子显示每周通关竞赛和最快通关记录；游戏时长帖子显示游戏时间最长的十个角色。机器人每 2 分钟检查一次（`LEADERBOARD_REFRESH_MINUTES`，1 到 60），只有排名变化时才编辑帖子。未设置频道的排行榜处于关闭状态。帖子带有 Translate 按钮，被删除的帖子会在下次检查时重新发布。
- `/leaderboard playtime` 按总游戏时长为所有角色排名，每页十个，和机器人的其他部分一样会被翻译。

### 变更

- AI 回答不再显示来源。聊天机器人、游戏内的 **Arrakis** AI 和工单助手仍会上网查找最新信息，但回答末尾不再附带"来源"一行或原网站的链接。天气、词典、Steam 和汇率回答也去掉了来源行，机器人从聊天中学到的回答也不再链接回原始消息。新闻标题仍然链接到对应文章。
- 由于游戏聊天无法提及任何人，游戏内 AI 回答不再在玩家名字前加 **@**。现在回答在游戏内和地图的 Discord 桥接频道中都显示为"[Arrakis AI] 玩家名 …"。

### 修复

- 当机器人无法连接游戏时，绑定游戏角色不再卡住。无论是适配器令牌错误、适配器关闭还是服务器宕机，**绑定**、**验证**和**解除绑定**现在都会回复一条简短消息，说明游戏服务器的绑定服务暂时不可用，而不是通用的"此交互失败"错误。`ADAPTER_TOKEN` 在发送前也会被清理（去掉空格、多余的引号和误粘贴的 `Bearer ` 前缀），机器人启动时会检查一次令牌，如果 Console 拒绝，会记录一条指明 `DUNE_DISCORD_ADAPTER_TOKEN` 的清晰警告。新消息和机器人的其他部分一样会被翻译。

## [2.0.16] - 2026-12-04

### 新增

- `/profile` 显示更多角色信息。新的**战斗与活动**部分会根据 Console 记录的战斗历史列出你的 PvP 击杀数、PvP 死亡数和 K/D 比，以及你的地下城通关次数和总游戏时长。**货币**新增你携带的加工冰（游戏更新 1.6.0），**生命体征**新增带**中暑**标记的热衰竭，以及在游戏开始保存后显示的寒冷条和冻伤阶段。新增的内容和机器人的其他部分一样会被翻译。
- `/leaderboard solaris` 中的每周 Solaris 竞赛现在会说明银行、随身携带和基地存放的 Solaris 都计入，并且游戏中的玩家每 30 秒检查一次。仪表板现在每 30 秒重新读取所有在线玩家，因此每周排名能跟上玩家在两次完整更新之间赚到的钱。

### 修复

- 更新监督程序不再每隔几分钟就在控制台刷出 "Up to date"。它只在机器人启动时显示一次 "Up to date"，之后只在版本变化时再显示；没有发现新内容的检查保持安静。发现的更新、安装和失败的检查仍像以前一样记录。

## [2.0.15] - 2026-12-04

### 新增

- 在游戏里直接向 AI 提问。在地图聊天中以 **Arrakis** 加上问题开头发送消息，例如"Arrakis 下一场风暴什么时候来？"，机器人的聊天机器人会在片刻后于同一地图聊天中回复你，并带有 **[Arrakis AI]** 标记。它知道 Discord 聊天机器人知道的一切：常见问题、工作人员教过的和学到的回答、命令列表、风暴、服务器状态、Solari 排行榜、网络搜索，以及在 `CHATBOT_AI` 开启时机器人自己的 AI 模型。问题和回答也会显示在该地图的 Discord 桥接频道中。它在 `CHAT_BRIDGE_ROUTES` 中的地图上工作，只要聊天桥接和聊天机器人开启就会开启；设置 `GAME_CHAT_AI=off` 可关闭。每位玩家每 15 秒可提问一次（`GAME_CHAT_AI_COOLDOWN_SECONDS`），每张地图每分钟最多 6 条回答（`GAME_CHAT_AI_PER_MAP_PER_MINUTE`）。`GAME_CHAT_AI_TRIGGER`、`GAME_CHAT_AI_TAG` 和 `GAME_CHAT_AI_MAX_LENGTH`（400 字符）可更改唤醒词、标记和回答长度。设置 `GAME_CHAT_AI_GUILD_CHAT=on` 后，它也会在公会聊天中回答（游戏中公会聊天和队伍聊天是同一个），只在该公会的聊天中回答，且绝不会把公会聊天发到 Discord；这需要 `chat.guild.*` 的写入权限和 `chat.intercept` 的读取权限。附近聊天和私聊永远不会回答。
- 每个更新日志帖子都有 **Translate · Übersetzen · Traduire** 按钮。更新日志论坛中的版本帖子、其说明的每个部分以及 `/changelog` 现在都带有该按钮，按下后会以你的 Discord 语言单独显示整个版本的副本。说明来自控制面板的已翻译版本说明；控制面板尚未翻译的版本，会在 `CHATBOT_AI` 开启时由机器人自己的 AI 模型翻译（每个版本第一次按下可能在 CPU 上需要几分钟，之后即时显示），否则以英语显示并附一行说明。现有版本帖子会在机器人下次启动时通过原地编辑获得按钮，因此不会重新发布任何内容。
- 机器人的 README 现在附上了我们的社区 Discord 链接：[discord.gg/crimsonskies](https://discord.gg/crimsonskies)。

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

## [2.0.10] - 2026-12-02

### Added

- `/changelog` 直接在 Discord 中显示机器人或仪表板的版本说明。除非你选择版本，否则显示最新发布，输入时会建议版本，并附完整说明和 GitHub 发布的链接。在 `product` 中选择 **Dashboard** 查看仪表板的说明。
- `/roadmap` 显示机器人和仪表板正在开发、测试和计划中的内容，最新变更在前，每条附链接。选择 `status` 可查看某一阶段，包括已发布内容。两个命令都读取仪表板，需要 `DASHBOARD_URL`。

### Fixed

- 提醒现在理解用文字表达的延迟：“remind me in an hour to check the spice”、`/remind me in:half an hour`，以及 “a day” 或 “one week” 现在都有效，不再被拒绝。

## [2.0.9] - 2026-12-01

### Added

- 来自仪表板的 Discord 提醒。设置 `DASHBOARD_URL`、`DASHBOARD_API_TOKEN`（仪表板的 `BOT_API_TOKEN`）和 `DATABASE_URL` 后，机器人发送公会领袖在仪表板 **Guild → Operations → Discord reminders** 中开启的提醒：公会行动前的提醒（私信给所有报名者，或在选定频道中提及他们）、行动时间或集合点变更或取消时的通知、公会投票开启和结束，以及成员报名的社区活动前的私信。每条只发送一次，即使重启也一样，离线过的机器人恢复后不会发送过时提醒。
- 安装前检查发布版本。安装程序和自动更新程序现在除校验和检查外，还会依据 GitHub 签名的构建来源记录，确认发布归档由本仓库在 `main` 上的发布工作流构建，然后才安装。2.0.9 及之后的版本带有该签名记录。仅当服务器无法访问 GitHub API 时才设置 `AUTO_UPDATE_ATTESTATION=off`。

## [2.0.7] - 2026-11-28

### Added

- 提醒上的稍后提醒按钮。发布在频道中的提醒现在带有 **Snooze 10 min** 和 **Snooze 1 h** 按钮，无需重新输入即可推后。只有提醒对象本人可以使用，稍后提醒后按钮会移除。
- `/remind clear` 一次取消你所有等待中的提醒。
- 通过私信发送的提醒现在也有稍后提醒按钮，稍后的提醒会以私信再次送达。
- 向聊天机器人要一个提醒。提及机器人（或使用 `/chat ask`）并说 “remind me in 10m to check the harvester” 或 “remind me to refuel in 2 hours”，它会设置真正的提醒，与 `/remind me` 相同，并告诉你编号。
- 风暴警报可多次提醒。将 `STORM_ALERT_MINUTES` 设为最多三个以逗号分隔的时间，例如 `60,10`，身份组会在风暴前一小时被提及，并在前 10 分钟再次提及。每次提醒只发出一次，即使重启也一样；启动晚的机器人只发送最新到期的提醒，每条新提醒会替换频道中的上一条。单个数字的行为与以前相同。

### Changed

- `/remind cancel` 现在在你输入时列出等待中的提醒及各自的时间和内容，无需先用 `/remind list` 查编号。

## [2.0.6] - 2026-11-28

### Added

- 风暴警报。将 `STORM_ALERT_ROLE_ID` 设为某个身份组，机器人会在每场科里奥利风暴开始前在风暴频道提及它一次，默认提前 60 分钟（`STORM_ALERT_MINUTES`，5 到 720）。风暴面板和 `/storm` 新增 **Storm alerts** 按钮用于获取或移除该身份组，成员可自行选择是否被提及。每场风暴只提及一次，即使重启也一样，下一条警报发出时删除上一条。机器人需要管理身份组权限且其身份组高于警报身份组。任一设置值错误只会关闭警报并在控制台给出警告；风暴面板继续工作。
- `/remind`：个人提醒。`/remind me in:2h30m what:Refuel the ornithopter` 到时间后在同一频道提及你，或设置 `private:true` 时发送私信。时间可写作 `10m`、`2h30m`、`1d 4h`、`1 week` 或分钟数，范围 1 分钟到 365 天。`/remind list` 显示等待中的提醒，`/remind cancel` 删除一个。提醒保存在 PostgreSQL 中，重启后仍在；机器人离线期间到期的提醒会在恢复后发送并标注为迟到。每位成员最多可有 25 个等待中的提醒，提醒只会提及设置它的成员。

### Fixed

- 机器人启动后音乐有时无法加入语音频道。Discord 可能仍显示机器人处于重启前的频道中，在此基础上加入可能超时；机器人现在会先退出残留连接再加入。半途的加入不再阻塞之后的尝试，如果机器人启动时服务器尚未加载，会在 30 秒后再检查，而不是等 Lavalink 重连。控制台现在会说明音乐为何无法加入（一次，之后持续失败时每 5 分钟一次）以及何时加入成功，机器人会自行持续重试。

## [2.0.5] - 2026-11-27

### Added

- `/leaderboard dungeons`：每个地下城和难度的最快记录，含队伍和统计次数，数据来源与仪表板地下城排行榜相同的 Console 记录。Solari 排名现在是 `/leaderboard solaris`。
- 已完成的建议会被锁定。当建议标记为 Added 时，子区中的更新会说明帖子已锁定，然后机器人锁定并关闭帖子。无论管理人员使用按钮、命令还是手动添加 Added 标签，或由 GitHub autopilot 移动，效果相同。启动时机器人对早先已是 Added 的帖子执行一次。管理人员自行锁定的帖子保持原样，将帖子从 Added 移回会重新打开。用 `SUGGESTIONS_LOCK_ADDED=false` 关闭。
- 建议的管理面板频道。将 `SUGGESTIONS_STAFF_CHANNEL_ID` 设为私密频道，每条建议都会在那里有一个面板，包含标题、作者、状态、帖子开头和状态按钮，管理人员无需打开即可更改建议。从该面板做出的更改会像帖内按钮一样在子区中发布。面板还会跟随子区中或 autopilot 做出的每次更改。旧建议在启动时获得面板，已删除帖子的面板会被移除。

### Changed

- 更新日志帖子现在按版本依次发布，使每个版本的机器人和仪表板帖子并排：Bot 2.0.0、Dashboard 2.0.0、Bot 2.0.1、Dashboard 2.0.1，依此类推。如果某条发布失败，机器人会停下并从该处重试，因此较新的版本绝不会排在较旧版本之上。更新日志论坛按创建日期排序以保持该顺序。
- 更新日志帖子更简洁：标题带版本主题，卡片在一行显示发布类型和日期，主题作为引用，并有简短的 “In this release” 概览（例如 `✨ Added 3 · 🐛 Fixed 2`），以及完整更新日志和 GitHub 发布链接。说明章节带图标，单部分说明不再显示 “part 1 of 1”。
- 首次启动时，2.0.5 会删除它此前在更新日志频道中发布的版本帖子，并按新顺序和布局重新发布每个版本。它只删除自己的版本帖子；成员帖子和它的其他帖子绝不改动。为此需要管理子区（论坛）或管理消息（文字频道）权限；在能删除旧帖之前不会发布新内容，并记录缺少的权限。
- 聊天机器人的 AI 模型现在在机器人启动时即下载（如尚未下载）并加载，而不是在第一条消息时，因此在有人提问前就已就绪。下载期间机器人在线并按规则回答。

### Fixed

- 现在按游戏实际发送方式接收附近聊天。游戏将附近聊天重定向到 `chat.proximity`，桥接现在通过一个私有 headers 交换机监听 broker 的 `chat.intercept` 数据流，仅放行发往 `chat.proximity` 的副本，因此私聊、公会和队伍聊天绝不会到达机器人。发言者来自经 broker 认证的用户，副本会合并使每条消息只发布一次，一旦 `CHAT_BRIDGE_PROXIMITY=on`，该监听器默认开启。**机器人的 RabbitMQ 用户需要新权限**，用于 `arrakis-chat-filter-*` 交换机和 `chat.intercept`；命令见 `guides/rabbitmq-discord.md` 中的 “Proximity chat”。
- 聊天机器人的 AI 模型在机器人运行期间完全保留在内存中（不再按需从磁盘读取，因此系统无法在机器人空闲时将其换出）。模型仍在加载时到达的消息会等待（最多 45 秒，显示“正在输入…”），而不是跳过 AI。加载前，机器人现在会结合已占用的内存检查实际可用内存，因此加载模型不会导致服务器内存耗尽并重启。
- `/leaderboard` 不显示任何人：它在 Console 玩家列表中查找 `player_id`，而该列表中角色 ID 名为 `actor_id`，导致所有玩家被跳过。现在读取正确的 ID，没有可用 ID 的玩家列表会报告错误，而不是显示空排名。
- `/leaderboard solaris`（以及聊天机器人的“谁最有钱？”）现在计入银行中的 Solari。玩家总额为其银行 Solari Credit 加上携带的 Solaris 硬币，每行同时显示两者。
- 聊天机器人的 AI 模型凭过时记忆回答（“I'm not aware of a release date for Dune Part 3”）。现在对任何非闲聊消息（不只是带问号的问题）先搜索：读取最佳几篇 Wikipedia 文章的开头和游戏 wiki 的最佳结果，并要求优先信任这些内容而非记忆，在回复下方列出来源。仅当来源中没有答案时才说不知道。

- 当 `CHATBOT_AI` 开启且 `CHATBOT_AI_MODEL` 为无法识别的值（例如带引号的 `"small"`）时，2.0.4 可能启动失败（更新程序回退到 2.0.3）。现在任何聊天机器人 AI 设置出错只会关闭 AI 模型，控制台给出指明该设置的警告；机器人和聊天机器人其余部分正常启动。
- AI 设置现在按面板和 `.env` 文件的写法读取：忽略首尾引号和行尾 `# comment`，`CHATBOT_AI` 也接受 `1`/`0`、`yes`/`no` 和 `on`/`off`，`CHATBOT_AI_MODEL` 也接受 `3b`/`8b`、`hf:owner/repo:quant` 和 huggingface.co 文件链接。

## [2.0.4] - 2026-11-27

### Added

- Discord 聊天桥接中的附近聊天。用 `CHAT_BRIDGE_PROXIMITY=on` 开启后，游戏中的附近聊天会以 `[Hagga Basin · Proximity]` 标签显示在 Discord，位于各地图的桥接频道，或用 `CHAT_BRIDGE_PROXIMITY_ROUTES` 指定的独立频道。仅接收，默认关闭。桥接从 `chat.map` 获取，也可通过 `CHAT_BRIDGE_PROXIMITY_INTERCEPT=on` 从 broker 的 `chat.intercept` 数据流获取。私聊、公会和队伍聊天绝不转发。
- 聊天桥接在首次看到每种游戏聊天类型时记录日志（绝不记录文本），让你可以检查游戏是否通过 RabbitMQ 发送附近聊天。参见 `guides/rabbitmq-discord.md` 中的 “Proximity chat”。
- 聊天机器人可运行自己的 AI 模型。设置 `CHATBOT_AI=true` 后，机器人从 Hugging Face 下载一次模型，用 SHA-256 校验，并用 llama.cpp 在 CPU 上自行运行。没有外部 AI 服务，也无需 API 密钥。模型会获得机器人已知的内容（常见问题、教授和学到的答案、网络结果）、它的心情以及最近几条消息，因此能进行真正的对话。常见问题和管理人员教授的答案仍逐字给出，实时信息（等级、风暴、服务器状态、天气）仍来自真实来源。如果模型无法加载、内存不足或超过 `CHATBOT_AI_TIMEOUT_SECONDS`，聊天机器人改用规则回答。`CHATBOT_AI_MODEL` 为 `small`（Llama 3.2 3B：服务器需约 8 GB 内存，回复约 4 到 10 秒）或 `large`（Qwen 2.5 7B：约 12 GB，约 12 到 30 秒）。其他设置：`CHATBOT_AI_MODEL_SHA256`、`CHATBOT_AI_MODEL_DIR`、`CHATBOT_AI_THREADS`、`CHATBOT_AI_CONTEXT`、`CHATBOT_AI_MAX_TOKENS`。
- 可以向聊天机器人问更多内容，全部免费且无需 API 密钥：词语释义（`define melange`，来自 Wiktionary）、任意地点天气（`weather in London`，来自 Open-Meteo）、新闻标题（`tech news`，来自 BBC News）、Steam 游戏价格和在玩人数（`steam Dune Awakening`）、货币换算（`100 usd to eur`，欧洲央行汇率）和新笑话。

### Fixed

- 聊天机器人现在会先弄清你真正在问什么再搜索。“Who is IShowSpeed from youtube google it” 会查找 IShowSpeed，而不是返回订阅最多的 YouTube 频道列表，“google”、“search for”、“who is” 和 “the youtuber” 等短语不再进入搜索内容。
- 仅当页面确实与你的问题相关时才给出网络答案；否则聊天机器人会说找不到明确内容。答案更短，读起来更像聊天回复。
- 聊天机器人绝不会对同一消息回答两次。
- 一次已启动但从未打印就绪行的更新会让更新监督程序永远等待，导致该服务器在重启前停止检查更新。监督程序现在会在两倍 `AUTO_UPDATE_HEALTH_SECONDS` 后回退该版本。正是这个问题使从 2.0.1 升到 2.0.2 的仪表板无法再次更新（2.0.2 从未打印 egg 等待的就绪行）；该更新程序与仪表板共享。

## [2.0.3] - 2026-11-27

### Added

- 一个自制的、拥有记忆和情绪的聊天机器人。它完全在机器人内部运行，没有外部 AI 或 API 密钥。提及机器人、回复它的回答或使用 `/chat ask` 与它对话；提及总会得到回复。它根据常见问题面板回答服务器问题，解释各命令的作用，查询你的等级、等级和 Solari 排行榜、下一场科里奥利风暴、游戏服务器状态以及最新版本的新内容。它还能做快速计算、掷骰子、抛硬币和闲聊，不知道时会直说。
- 聊天机器人从聊天中学习。当成员在公开频道回答他人问题（以回复形式或 3 分钟内）时，它会在 PostgreSQL 中记住问题和答案，重启后仍保留。之后有人问到它知道的内容时，它会在给成员 15 秒优先时间后自行回答，若有人先回答或它没有把握则保持沉默。学到的答案链接回原消息。删除消息会使它忘记从中学到的内容，`/chat optout` 让它停止向你学习并忘记从你那里学到的内容，管理人员可用 `/chat learned`、`/chat unlearn` 和 `/chat purge` 查看和删除所学内容。管理人员也可用 `/chat teach` 直接教它答案。
- 聊天机器人有情绪。善意让它开心，粗鲁让它低落（它会受伤，但绝不回以粗鲁，并继续帮忙），心情会在几小时内恢复平静。它根据感受回答“你好吗？”，更热情地问候它喜欢的成员，`/chat mood` 显示其心情。心情和好感度会保存，重启后仍在。
- 聊天机器人可以上网查询。当它不知道答案或你说 “search for …” 时，它会查游戏 wiki、DuckDuckGo 即时答案（严格安全搜索）和 Wikipedia，回复简短摘要和来源链接。这些服务免费且无需密钥。它只向这些固定网站发送搜索短语，绝不打开成员发布的链接，拒绝露骨或有害搜索，缓存结果，且每分钟限 20 次查询。设置：`CHATBOT_WEB`、`CHATBOT_WEB_WIKI_URL`、`CHATBOT_WEB_PER_MINUTE`、`CHATBOT_WEB_AUTO`（关闭，因此未经提问的回答保持离线）。
- 聊天机器人设置：`CHATBOT_ACCESS`（默认所有人）、`CHATBOT_CHANNEL_IDS`、`CHATBOT_LEARN`、`CHATBOT_LEARN_CHANNEL_IDS`、`CHATBOT_LEARN_LIMIT`、`CHATBOT_AUTO_REPLY`、`CHATBOT_AUTO_CHANNEL_IDS`、`CHATBOT_AUTO_CONFIDENCE`、`CHATBOT_AUTO_DELAY_SECONDS` 和 `CHATBOT_AUTO_COOLDOWN_SECONDS`。参见 `guides/chatbot.md`。

### Fixed

- 自动更新可能以 `Conflict: package-lock.json (modified locally since it was installed)` 停止。npm 会自行重写该文件（例如重新安装 egg 时），因此这并非你做的更改。更新程序现在总是用发布版本替换 `package-lock.json` 和 `npm-shrinkwrap.json`，而不是停止。你自己编辑的文件仍像以前一样受保护。

- 现在每行控制台输出都保持统一布局。超过控制台宽度（Pterodactyl 内为 120 列，它不报告宽度）的消息会在自身作用域下缩进续行，而不是折到时间戳下方，使指标行保持可读；超过 12 字符列宽的作用域显示短名称（`SHARD MANAGER` 现为 `SHARDS`）。那条朴素的 `[updater] Update to 2.0.2 is healthy.` 来自安装 2.0.2 的 2.0.1 更新监督程序；从 2.0.2 起，监督程序按统一样式输出。

### Upgrading

- 因该冲突卡在 2.0.1 的服务器运行的是 2.0.1 更新程序，它还没有这个修复。在面板的 File Manager 中删除 `package-lock.json` 并重启服务器一次；更新随后会安装最新发布及其锁文件。

## [2.0.2] - 2026-11-27

### Added

- 即时更新：更新监督程序可在新版本发布后约 30 秒内安装。将 `AUTO_UPDATE_SIGNAL_URL` 设为仪表板的 `https://<your dashboard>/api/v2/updates/signal`（仪表板通过签名的 GitHub webhook 得知发布），它会每 `AUTO_UPDATE_SIGNAL_SECONDS`（默认 30）检查一次。该信号只是让检查提前开始：版本仍从 GitHub 获取并验证，频道、固定版本、维护窗口、跳过版本和回退仍然适用。不设置时，定时检查照旧工作。
- 建议助手现在自行运行。它每 15 分钟读取机器人和仪表板的 GitHub 仓库（只读，使用遵守 GitHub 速率限制的缓存请求），并推进匹配的建议：开放的 issue 使其变为 Planned，拉取请求或提交使其变为 In Progress，发布使其变为 Implemented。每次移动都会发布一条带工作链接的回复，并在面板中列出。管理按钮仍可覆盖：autopilot 绝不更改 Back burner、Not doing 或 Added，也绝不将帖子往回移。设置：`SUGGESTIONS_AUTOPILOT`、`SUGGESTIONS_GITHUB_REPOS`、`SUGGESTIONS_GITHUB_TOKEN`、`SUGGESTIONS_GITHUB_INTERVAL_MINUTES`、`SUGGESTIONS_AUTOPILOT_THRESHOLD`。
- 你可以与建议助手对话。在建议帖中提及它，用你自己的话索要进展、类似帖子、摘要或它的看法；它根据帖子状态、关联的 GitHub 工作和讨论回答，绝不编造日期，且只提及提问者。新帖回复现在会引用帖子的关键细节、指出非常相似的早期帖子，并在帖子较短时追问。摘要以一句通俗的回顾开头。
- 旧建议在启动时补处理一次：没有助手面板的帖子会获得类别和 Under Review 标签及面板，不提及任何人（`SUGGESTIONS_CATCHUP`）。

### Changed

- 机器人、仪表板和更新监督程序现在共享同一控制台样式：相同的 `date time ● LEVEL SCOPE │ message · key = value` 行、作用域颜色和横幅（含版本号）。在终端或 Pterodactyl 中启动时清屏，更新监督程序的行（`UPDATES`）与其他行外观一致，而不是 `[updater] ...`。更多类型字段中的机密会被隐藏，重复对象不再破坏日志行。

### Fixed

- Pterodactyl 上的控制台颜色回来了。自 2.0.1 起更新监督程序转发机器人输出，因此机器人不再检测到终端而关闭了颜色。现在在 Pterodactyl 容器内保持彩色；`LOG_COLOR=never` 或 `NO_COLOR` 可关闭。

- 用 2.0.0 安装的服务器无法转到自动更新：其文件中没有更新程序，且 `package.json` 缺少更新程序读取的发布设置。现在从面板重新安装此类服务器只添加经验证的更新程序文件和 `.arrakis/bootstrap.json`（发布设置），不更改任何现有文件，并告知应设置的启动命令。更新程序随后在下次启动时安装最新版本，保留 `.env`、证书和你自己的文件。

### Upgrading

- 对于仍运行 2.0.0 的服务器：备份 PostgreSQL，导入新的 egg，选择 **Reinstall Server**，然后在 **Admin → Servers → Startup** 下将启动命令设为 `cd /home/container && exec node scripts/updater/supervisor.mjs` 并重启。导入 egg 不会更改现有服务器的启动命令。步骤见 `guides/automatic-updates.md`。
- 已在 2.0.1 且带更新程序的服务器会自行更新。

## [2.0.1] - 2026-11-26

### Added

- Pterodactyl 的自动更新。egg 现在启动一个更新监督程序，在启动时和定时安装经验证的版本：stable 或 prerelease 频道、通过 `RELEASE_TAG` 固定版本、检查间隔、可选的 UTC 维护窗口和可选的只读 GitHub 令牌（`AUTO_UPDATE_*`）。每个版本都会对照校验和、GitHub 摘要和新的逐文件清单进行检查，在停止机器人之前于暂存文件夹中构建（包括原生 `canvas` 检查），若无法启动则回退。你更改或添加的文件（如 `.env`、证书和自定义文件夹）绝不覆盖；有冲突的更新会被跳过并记录每个路径。
- `CONSOLE_TIMEOUT_MS` 设置 Dune Console 请求超时（默认 30 秒）。
- 论坛频道中的更新日志。将 `ANNOUNCEMENT_CHANNEL_ID` 指向论坛，每个版本都会有自己的帖子，标题如 `Bot v2.0.1 release notes`：一张含版本、日期、摘要和链接的简短卡片，随后按顺序将完整说明分成所需数量的消息。帖子按产品（`Bot`、`Dashboard`）和发布类型（`Major`、`Minor`、`Patch`）打标签；机器人启动时创建缺失标签且不重复现有标签。文字或公告频道仍可用：它会收到简短卡片，完整说明放在其子区中。机器人版本仍先于仪表板版本发布。
- 建议论坛助手：为新建议帖打标签，用多样的措辞回复建议者，列出类似帖子，总结长讨论，并为每个帖子添加仅管理人员可用的状态面板（Planned、Working on it、Back burner、Not doing、Added）。本地运行，无付费 AI 服务。
- `/suggestions` 命令：`similar`、`summary`、`status`、`panel`，以及 `feature start`、`link`、`done` 和 `list`，用于将某项工作涵盖的所有建议移至 In Progress 然后 Implemented。
- 新的可选设置 `SUGGESTIONS_FORUM_CHANNEL_ID`、`SUGGESTIONS_AUTO_TAG`、`SUGGESTIONS_STATUS_PANEL`、`SUGGESTIONS_NOTIFY_AUTHOR`、`SUGGESTIONS_CREATE_TAGS`、`SUGGESTIONS_DUPLICATE_THRESHOLD`、`SUGGESTIONS_AUTO_SUMMARY_MESSAGES` 和 `SUGGESTIONS_BACKFILL_LIMIT`。参见 `guides/suggestions.md`。

### Fixed

- 启用 Discord Activities 后斜杠命令重新可以注册。Discord 会为 Activity 添加一个 Entry Point 命令，缺少它时拒绝机器人的全局命令同步（错误 50240），导致 `/poker` 及新增或更改的命令未同步。机器人现在同步时保留 Entry Point 命令。
- 长更新日志不再被截断。每次启动时机器人检查已发布的版本，将仍存放说明的旧卡片（如 Dashboard v2.0.0）中的说明移入该版本的子区或帖子，添加缺失部分并修正已更改部分。正确的帖子保持不变，同一版本绝不会公告两次。
- 发布工作流的 publish 任务为 `gh release create` 指定了仓库。它没有检出代码，因此 2.0.0 发布在构建成功后以 “not a git repository” 失败。

### Changed

- 更易读的日志。错误以单行 `Name: message` 打印，而不是带堆栈的 JSON 块；设置 `LOG_LEVEL=DEBUG` 查看堆栈跟踪。生产环境中仍显示 Discord API 错误消息。
- `METRICS` 行每 30 分钟打印一次而非每分钟（`LOG_LEVEL=DEBUG` 时仍显示每个样本）。当网关或 PostgreSQL 宕机、查询在等待连接、事件循环缓慢、Discord 对请求限速或熔断器打开，以及健康状态变化时，仍立即打印并给出警告。`HEALTH_FILE` 仍按每个间隔更新。
- RabbitMQ 聊天对每个不同的连接问题只警告一次而非每次重试，每第十次尝试重复简短摘要，并说明恢复用了多少次尝试。
- 启动日志在 ID 旁给出服务器、蜜罐频道和工单面板频道的名称，dotenv 不再打印自己的横幅。
- 依赖更新：discord.js 14.28.1、amqplib 2.4.1、pg 8.23.1、dotenv 18、ESLint 10、Vitest 5.1 以及当前的 GitHub Actions 版本。
- Dune Console 故障更安静、更清晰：单次失败或重试的读取以 DEBUG 记录，持续故障记录一条警告（并最多每十分钟一条摘要），恢复记录一行。失败的写入仍会警告且绝不重试。记录的路由不再包含玩家或账号 ID。
- Console 读取以带抖动的指数退避重试，并遵循较短的 `Retry-After`。
- Pterodactyl egg 对服务器所有者和子用户隐藏凭据变量（`TOKEN`、`CONSOLE_API_KEY`、`ADAPTER_TOKEN`、`API_KEY`、`DATABASE_URL`、`RABBITMQ_URL`、`LAVALINK_PASSWORD`、`AUTO_UPDATE_GITHUB_TOKEN`）；由面板管理员填写。在现有安装上重新安装不再更改任何文件。
- README 采用与仪表板一致的布局；详细功能文档移至 `guides/features.md`，`guides/README.md` 列出所有指南。
- 不改变行为的代码清理：移除未使用的导出和未使用的请求记录器，共享重复的 canvas、记录检查和工单文本转义辅助函数，删除多余的 `@types/amqplib`（amqplib 自带类型），并声明机器人已在导入的 `@sapphire/utilities`。
- 更严格处理不可信数据：游戏内聊天消息、`CHAT_BRIDGE_ROUTES` 和玩家目录行现在逐字段检查，而不是作为无类型 JSON 读取。以 JSON 数字书写的路由 ID 现在会被拒绝；请写成字符串，因为 18 位数字在 JSON 中会丢失精度。审计日志轮询器的定时器不再向 Discord.js 期望普通回调处传入 promise，面板共享一个强调色辅助函数。
- 发布工作流仅针对 `main` 上的 CI 运行启动，因此推送到拉取请求和发布分支不再产生被跳过的发布运行。
- 发布历史从 2.0.0 开始：数据库迁移 2 删除存储的 1.x 及更早版本的更新日志公告记录。不触及其他数据。

### Upgrading from 2.0.0

- 将 `RELEASE_TAG` 设为 `v2.0.1` 或 `latest` 后重新安装。新设置均为可选。
- 数据库迁移 2 在首次启动时运行，删除 1.x 版本的更新日志公告记录。运行后，2.0.0 将拒绝使用该数据库启动，因此若可能需要回退请先备份。
- 首次启动后，检查日志是否显示 `Global application commands synchronized` 且无 `50240` 错误，并确认 `/poker` 出现在 Discord 中。
- 要获得自动更新，导入新的 egg（或将启动命令改为 `node scripts/updater/supervisor.mjs`）并按照 `guides/automatic-updates.md` 操作。请先备份数据库：带数据库迁移的版本无法仅靠更新程序回退。
- 对于更新日志论坛，创建一个论坛频道，将 `ANNOUNCEMENT_CHANNEL_ID` 设为它，并给机器人查看频道、发送消息（创建帖子）、在子区中发送消息、读取消息历史、附加文件、嵌入链接和管理频道（用于标签）权限。新频道会收到两个应用每个 2.0.x 版本各一条帖子，机器人在先；旧频道中的帖子保持原样。
- 重新导入 egg 后凭据变量变为隐藏；面板管理员必须在 **Admin → Servers → Startup** 下检查它们。

## [2.0.0] - 2026-11-25

### Highlights

- 专为在一个繁忙服务器中稳定运行而构建：独立的数据库连接池、批量归档写入、有界缓存、针对慢速服务的熔断器和冷却时间，以及在 PostgreSQL 宕机时仍持续运行的机器人。
- 全面审计后的安全加固：机器人只服务其允许的服务器，不开放网络端口，对带凭据的请求拒绝重定向，限制上游响应大小，默认绝不提及。
- 新的 `/poker` 启动 Arrakis Hold'em，这是由仪表板托管的虚拟货币 Texas Hold'em Discord Activity；新的 `/leaderboard` 按 Solari 对玩家排名。
- 机器人和仪表板的发布公告现在来自仪表板的更新日志 API，按产品标注，机器人是唯一的 Discord 发布者。
- 每个面板都焕然一新、风格一致，已发布的面板原地更新。
- 版本以带校验和的源码归档附 Node.js 24 Pterodactyl egg 形式发布，而非容器镜像。

### Upgrading from 1.11.7

- 请先备份 PostgreSQL 数据库和服务器的 `.env`（[guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md)）。
- 导入新的 Pterodactyl egg，将 `RELEASE_TAG` 设为 `v2.0.0` 或 `latest`，然后重新安装。不再发布 GHCR 镜像，因此基于镜像的服务器必须将配置迁移到新 egg。
- 将 `DASHBOARD_URL` 设为提供 `/api/v2/changelog` 的仪表板的 HTTPS 源。发布公告仍需要 PostgreSQL。
- 可选设置：`ALLOWED_GUILD_IDS`（默认为 `GUILD_ID`）、`DATABASE_POOL_MAX`、`DATABASE_BACKGROUND_POOL_MAX`、`DATABASE_STATEMENT_TIMEOUT_MS`、`RUNTIME_METRICS_INTERVAL_SECONDS`、`HEALTH_FILE` 和 `MESSAGE_ARCHIVE_RETENTION_DAYS`（默认关闭；删除是永久性的）。参见 `.env.example`。
- 对于 `/poker`，在机器人的 Discord 应用上启用 Activities，将根 URL 映射到仪表板主机，并在仪表板上设置 `POKER_ACTIVITY_ENABLED=true`（[guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)）。
- 首次启动时，迁移在咨询锁下运行一次，机器人拒绝在更新版本的数据库结构上启动。检查 `METRICS` 日志行是否报告 `ready=yes`。要回退，请按运维手册操作并恢复升级前的备份。

### Added

- 运行时指标：每 `RUNTIME_METRICS_INTERVAL_SECONDS`（默认 60）输出一行健康摘要，包含事件循环延迟、内存、网关延迟、数据库可达性和连接池压力、归档缓冲深度、Discord 速率限制和打开的上游熔断器，以及警告。设置 `HEALTH_FILE` 可同时以 JSON 写入供容器健康检查使用。机器人仍不开放端口。
- 版本化数据库迁移：`schema_migrations` 表、在咨询锁下按顺序执行一次的迁移，以及拒绝在更新版本的数据库结构上启动。
- 带延迟预算的负载和浸泡测试（`npm run test:load`，CI 中也运行）、每周分组的 Dependabot 更新，以及包含备份、恢复演练、健康信号和回退步骤的[运维手册](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md)。
- 新增 `/poker`，打开 Arrakis Hold'em，这是由 Arrakis Control Dashboard 托管的虚拟货币 Texas Hold'em Discord Activity，最多四名玩家，可选 AI 对手。筹码绝不是 Solari。机器人仅启动该 Activity；如果 Discord 拒绝，成员会收到私密通知。需要在机器人应用上启用 Activities 和 URL 映射，并在仪表板上设置 `POKER_ACTIVITY_ENABLED=true`。参见 [guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)。
- 新增为仪表板确定性导出带日期的机器人发布历史（`scripts/sync-dashboard-changelog.mjs`），带格式校验并防止覆盖无关文件。按设计为手动操作，以便由人审核公开说明；参见 [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)。
- 新增 `/leaderboard`，一个公开、分页的 Solari 排行榜。它根据 Dune Console 玩家目录和每位玩家的 `solaris-coin` 总额排名，以十进制字符串保存余额，排名缓存五分钟，并将 First/Previous/Next/Last 控件绑定给请求者 15 分钟。在 `/help` 中列于 Community & World 下。

### Changed

- 默认以单分片运行（`TOTAL_SHARDS=1`）；仍接受 `auto`。一个服务器总是由一个分片服务。
- 在执行慢速工作前先确认交互。分组命令的身份组检查读取 Discord 随交互发送的身份组，而不是 REST 请求；`/bot reload` 先延迟响应；必须在表单打开前执行的查询（工单、工单评价、玩家绑定、语音改名和上限）限时 2 秒。
- Dune Console 和托管面板调用对每个 API 区域使用熔断器（5 次失败后断开 30 秒）、带有界队列的并发限制，以及相同进行中读取的共享。`/server status` 和风暴地图读取缓存 10 到 15 秒。
- 对调用慢速服务的命令设置每用户冷却时间：`/server status`、`/server vps`、`/player list`、`/player profile` 和 `/backup list` 为 10 秒；更新检查 30 秒；备份创建、导入和下载 60 秒。
- 等级、排行榜、成就和成员卡片在工作线程上编码 PNG，静态面板横幅会缓存，因此图像处理不再阻塞网关。
- PostgreSQL 宕机不再使机器人停止。启动时会等待并以退避方式重试，运行中断开的连接会记录日志并在下次查询时替换。
- 发布公告总是先发布每个新的机器人版本再发布仪表板版本，每个产品从旧到新，因此最新版本位于频道底部，每次运行顺序一致。超过单条 Discord 消息长度的说明会在最多四条后续消息中继续（“part 2 of 3”）而不被截断；一条回执仍覆盖整个版本，因此不会重复发布。
- 针对一个繁忙公会的稳定性：独立的交互式和后台 PostgreSQL 连接池，大小和语句超时可配置（`DATABASE_POOL_MAX`、`DATABASE_BACKGROUND_POOL_MAX`、`DATABASE_STATEMENT_TIMEOUT_MS`）；用有界缓冲批量插入消息归档，在编辑、删除和关闭前刷新；在每成员冷却期内跳过经验值数据库操作；用清理器限制 Discord 消息缓存；并新增可选的归档保留期（`MESSAGE_ARCHIVE_RETENTION_DAYS`，默认关闭）。
- 使 CI 和发布安全与仪表板保持一致：固定 actions 版本，校验合并队列和 V2 推送，并在给独立的发布任务授予写权限前验证带校验和的源码产物。
- 用带校验和的源码归档和 Node.js 24 Pterodactyl 安装程序替换机器人专用的 GHCR 镜像发布和 egg。现有基于镜像的安装必须导入新 egg 并重新安装或迁移配置。
- 从仪表板的公开更新日志 API 而非 GitHub 读取发布公告。配置 `DASHBOARD_URL` 并部署带该 API 的仪表板；数据过时、不完整或不可用时暂停发布和重放。现有 PostgreSQL 回执继续使用。
- 将所有更新日志处理移入 `modules/changelog/`，使用一个产品注册表。每条 Discord 帖子现在在标题下注明其产品（Discord bot 或 Web dashboard）并使用产品专属强调色，机器人是两个产品唯一的 Discord 发布者。现有标题、回执和历史导入不变，因此不会重复发布。发布卡片在下次面板刷新时更新为新布局。
- 校验并限制仪表板发布响应，应用 HTTP 超时和有界缓存，将最后一次正常数据标记为过时。保留频道锁、持久公告回执、已删除消息记录和重放保护；没有 GitHub 更新日志后备来源。
- 发布自动化检查软件包和锁文件版本，并在主分支 CI 成功后为每个新版本附加带版本号的源码归档及 SHA-256 校验和。
- 以现代外观重新设计每个 Discord 面板：共享的靛蓝色调色板和语义状态颜色（`panelStyle.ts`）、句首大写的横幅文字、用中性措辞取代 Dune 主题文案和表情，并为 `data/images/` 中全部 31 张图片生成新的渐变插图（可用 `node scripts/generate-panel-artwork.mjs` 重现）。图片文件名、面板键、自定义 ID、命令名称和游戏内桥接名称不变，因此已发布面板原地刷新。身份组、规则和机器人控制的标题已更改；导入历史时仍识别其旧标题。等级卡片、排行榜卡片和公告卡片使用相同调色板。`createDuneBanner` 现为 `createPanelBanner`。
- 等级身份组阶层和成就名称保持不变，因为它们对应现有服务器身份组。

### Fixed

- 安全：机器人现在会退出 `ALLOWED_GUILD_IDS`（默认 `GUILD_ID`）之外的任何服务器，但如果没有任何允许的服务器存在则绝不退出任何服务器。斜杠命令仅为服务器安装和服务器上下文注册。
- 安全：拒绝 Dune Console 路由参数中的 `.` 和 `..`，对带凭据和附件请求拒绝重定向，限制 Dune Console、Discord Adapter 和 Convoy 响应大小，将蓝图审计下载限定为 Discord CDN，在服务器之外使 `StaffOnly` 前置条件默认拒绝，客户端默认 `allowedMentions: { parse: [] }`。参见 [guides/security-audit.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/security-audit.md)。
- 当管理器启动过程中后续分片失败时，停止已在运行的分片进程。
- 将一次性的发布公告历史导入限制为 10,000 条消息。达到上限时停止，不将导入标记为完成，也不发布公告，以免因扫描不完整而产生重复。

### Removed

- 上线前移除机器人内置的管理仪表板工作（OAuth、会话、速率限制、框架桥接和网关）以减少攻击面。机器人不再监听任何 HTTP 端口，也不再依赖 Discord-Dashboard 测试版。代码保留在 git 历史中，留待将来单独审查后发布。发布公告仍通过 `DASHBOARD_URL` 读取仪表板的公开更新日志 API。

### Verification

- 构建、lint、类型检查、完整测试套件、负载和浸泡测试以及生产依赖审计均在 Node.js 24 上通过 CI。
- 实际 Discord（包括拆分的发布帖子）、PostgreSQL、Dune Console、Node.js 24 上的 Pterodactyl 安装、扑克 Activity 启动和版本发布在发布前未经验证。
