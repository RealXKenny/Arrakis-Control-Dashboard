# Arrakis Control Bot 更新说明（简体中文）

<!-- docs/changelog/bot.md 的译文。须与原文的章节和条目数量一致，否则不会使用此译文。 -->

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
