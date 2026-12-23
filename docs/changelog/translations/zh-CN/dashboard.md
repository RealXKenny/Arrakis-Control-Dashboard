# Arrakis Control Dashboard 更新说明（简体中文）

<!-- docs/changelog/dashboard.md 的译文。须与原文的章节和条目数量一致，否则不会使用此译文。 -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **雪花**：飘落的雪花现在是真正的六角雪花形状。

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
- **在 Discord 查看银行记录**：`/bank history` 列出你过去的存入和取出记录，每页十条。需要机器人 3.0.1。
- **在 Discord 查看你的悬赏**：`/bounty mine` 显示你发布的悬赏以及已结束悬赏的结果。需要机器人 3.0.1。
- **Discord 对决**：`/duel` 让两名成员用玩家银行中的等额赌注掷硬币或掷骰子，不抽成。需要机器人 3.0.1、银行和索拉里游戏。
- **每日市场报告**：机器人可以每天发布一次价格涨跌最大的物品。需要机器人 3.0.1。
- **网站圣诞装饰更丰富**：角落里亮灯的松树、偶尔飞过的圣诞老人雪橇、侧边栏名称上的圣诞帽，以及门户页的倒计时。

### 修复

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **翻译版 3.0.0 说明已标注正确的机器人版本**：此前要求一个从未发布的版本，现在标注为机器人 3.0.0。
- **领取奖励会说明游戏服务器无响应**：不再显示“Internal server error”，而是等待更久并说明没有发送任何内容。
- **赛季页面更准确**：已领取数量与可领取奖励一致，说明文字正确，日期易读，历史记录不再列出未开始的赛季。
- **按纽约时间重置**：每日和每周上限、竞赛、连续记录和截止日期现在于纽约时间凌晨 0 点切换，而不是 00:00 UTC。
- **按你的时区显示时间**：原先显示 UTC 的页面现在使用你的本地时间，服务器写入的内容则使用纽约时间。
- **“支持项目”按钮**：顶部栏的紫色按钮可打开 Ko-fi 页面。

## [3.0.0] - 2026-12-21

### 新功能

- **在 Discord 中向成员付款**：`/bank pay` 将你银行中的 Solaris 发送给另一位已绑定成员，可附留言；大额付款需确认。需要机器人 3.0.0。
- **地图上的科里奥利风暴**：风暴形成或达到顶峰时，Deep Desert 实时地图显示阶段和清除倒计时。
- **经验加成和等级身份组**：管理员可在 Discord 机器人页面安排双倍经验并设置等级身份组。需要机器人 3.0.0。

## [2.1.1] - 2026-12-16

### 新功能

- **公会权限与银行控制**：公会领袖可将银行、项目、招募和活动管理权限委派给军官或成员，设置每日取款上限并要求其他管理员批准超限申请，还可设定共享 Solaris 储蓄目标。
- **实时地图工具**：查找并跟踪在线玩家，可选择与公会分享位置，使用键盘操作地图，测量路线和距离并分享路线链接。
- **更多实时地图图层**：工作人员可添加命名地点；资源热力图显示资源出现位置；**Spice by sector** 可查看当前及此前八个重置周期的资源田。
- **无障碍与移动导航**：新增高对比度主题、适用于屏幕阅读器的排行榜排序说明、手机底部标签栏，以及支持 12 种语言的 15 步首次访问导览。
- **赌场控制与社区奖池**：每日下注限额、限额延迟提升和休息功能帮助管理游戏；可选的每周奖池按可配置比例从每轮投入。
- **扩展社区活动**：公会行动可显示在社区日历中，成员可通过 Discord 签到；还支持投票、结果页面、日历链接和每周或每月重复活动。
- **更多银行、市场和悬赏记录**：将个人及公会银行活动导出为 CSV，查看 30 天价格及 7 天均价，比较制造成本，并查看已结束悬赏和退款。
- **加强账户保护**：从新浏览器登录会在收件箱生成提醒；启用两步验证的工作人员可使用通行密钥进行加强验证。
- **通知控制**：静默时段会暂缓非紧急设备通知和可选 Discord 私信，直到本地静默时段结束。新增 iPhone 推送设置说明和应用图标。
- **更清晰的管理信息**：成员历史记录显示 Discord 警告及撤销；版主可查看举报趋势，管理员可在 Health 查看分组后的 CSP 报告。
- **在 Discord 中使用更多控制面板功能**：机器人命令可使用控制面板的交易、悬赏付款、连续登录、公会摘要、市场关注、本人位置、账户语言和赛季通行证进度。已关闭工单的记录可在控制面板安全查看。
- **更多语言与成员参与**：工作人员页面采用所选语言；成员可提交翻译建议供管理员审核。
- **银行物品拍卖**：将银行物品上架限时拍卖，与其他成员竞价,结束时最高出价将自动结算。
- **公会排行榜**：公会现在会根据成员合计的 Solaris、游戏时长、PvP 击杀数和地下城通关次数进行排名，新的公会排行榜标签页提供每周榜和总榜。
- **个人日历订阅源**：在任意日历应用中订阅一个私密链接，仅包含你本人已加入和等待中的活动。
- **服务状态事件**：工作人员可以发布和更新进行中的服务事件，在解决之前会显示在状态卡片上方。
- **已保存的实时地图图层组合**：将地图图层组合保存为一个名称，可一键恢复。
- **审计日志筛选和 CSV 导出**：管理员可按日期、操作者和结果筛选审计日志，并将筛选结果下载为 CSV。
- **预定的 Discord 公告**：工作人员可以预定机器人公告在未来某个时间自动发布,而不必立即发送。
- **经济概览**：管理员可查看 30 天内新增、移除和净流通的 Solaris，并按来源细分。
- **可撤销的机器人设置历史**：机器人模块暂停及频道/身份组设置的更改现在会连同旧值一起记录，可在“设置”标签页中撤销。

### 改进

- **加快首次加载**：Portal 延后加载非必需代码，初始 JavaScript 减少约 44%。
- **地图更轻，数据读取更平稳**：支持的浏览器会收到更小的 AVIF/WebP 地图，排行榜抓取会将 Console 请求分散到一段时间内。
- **Discord 机器人状态指标**：管理员可以查看近 30 天命令使用量和最近一小时的命令响应时间。
- **扩大浏览器测试**：Playwright 主测试套件在 Chromium、Firefox 和 WebKit 上运行；安装超时可避免 CI 分片卡住。
- **加强 Console 和机器人 API 测试**：每个 Console 路由都有示例响应和覆盖检查；机器人 API 合约测试可验证匹配的机器人 PR，而无需检出其代码。
- **实时聊天说明 Discord 消息为何缺失**：当 Discord 机器人和控制面板共用一个聊天角色，而 `CHAT_DISCORD_BOT_FUNCOM_ID` 未设置或指向另一个 ID 时，Discord 消息能到达游戏，但从未出现在实时聊天中。Chat Bridge 日志过去会像计算面板自己的消息一样将它们计为“回显”。现在它们会被计为**未验证的 Discord 转发**，并且 Chat Bridge 会根据显示它们的设置警告一次。与之前一样，只显示已配置机器人身份的转发。
- **实时聊天故障排查**：实时聊天指南现在说明，即使没有玩家收到消息，**Sent** 也仅表示 RabbitMQ 已接受该消息，并指向机器人指南中游戏服务器清档后恢复聊天角色的步骤。
- **Redis 内存警报**：当任意 Redis 节点的内存使用超过限制的 80% 时，服务状态页面现在会发出警告，数据库查看器会显示增长最快的键组。

### 修复

- **Console 存储示例**：记录的 Console 响应帮助发现并修复了错误显示为 0/0 的存储容量指示器。
- **Discord 日历链接遵守按钮限制**：活动描述较长时，日历链接也不会超过 Discord 按钮 URL 的 512 字符限制而导致活动无法发布。

### 升级说明

- 控制面板现在在 `package.json` 中声明需要 Node.js 22 或更高版本，与 Pterodactyl egg 和 CI 一致。自动更新器不会在较旧的 Node.js 上安装该版本；egg 的标准 Node.js 22 镜像不受影响。
- 部分 Discord 集成功能需要 Arrakis Control Bot 2.1.1 或更新版本。旧版机器人仍可运行，但不提供这些命令或报告。
- 每周赌场奖池默认关闭。赌场、银行、悬赏和扑克开关由管理员控制；关闭功能不会中断已开始的结算。

## [2.1.0] - 2026-12-15

### 改进

- **实时聊天会说明 Discord 消息为何缺失**：当 Discord 机器人与面板共用一个聊天角色，且未设置 `CHAT_DISCORD_BOT_FUNCOM_ID`（或它指向其他 ID）时，来自 Discord 的消息虽然到达了游戏，却从未出现在实时聊天中，Chat Bridge 日志还把它们当作“回显”计数，与面板自己的消息相同。现在它们按 **unverified Discord relays** 计数，Chat Bridge 会提示一次能显示它们的设置。与以前一样，只显示来自已配置机器人身份的转发。
- **实时聊天故障排查**：实时聊天指南现在说明，**Sent** 表示 RabbitMQ 已接受该消息，即使没有玩家收到，并指向机器人指南中在游戏服务器清档后恢复聊天角色的步骤。

### 升级说明

- 面板现在在 `package.json` 中声明需要 Node.js 22 或更高版本，与 Pterodactyl egg 和 CI 保持一致。自动更新程序不会在较旧的 Node.js 上安装新版本；egg 的标准 Node.js 22 镜像不受影响。

## [2.0.40] - 2026-12-14

### 新功能

- **在门户中管理 Discord 机器人**：管理员在 Admin 下新增 **Discord bot** 页面。它显示机器人是否在线、版本、Discord 连接、数据库、游戏聊天桥接、音乐播放器和内存，并为每个模块（聊天机器人、工单助手、社区 XP、建议助手、点歌频道和蜜罐）提供开关。暂停模块后它会在 15 秒内停止，无需重启，设置和数据都会保留，即使仪表板宕机机器人也会保持该状态。每次更改都需要管理员二次验证，并写入审计日志。
- **Discord 机器人的面板、公告和频道设置**：**Discord bot** 页面现在有 **Panels**、**Announcements** 和 **Settings** 选项卡。可以刷新任意一个过时或被删除的机器人面板（或全部刷新），撰写公告并选择频道和可选的提及身份组，还可以从服务器的频道和身份组列表中选择机器人发帖的位置和使用的身份组，不必再复制 ID。机器人会在 15 秒内领取每个任务并只执行一次，**Recent jobs** 列表会显示结果。频道和身份组的选择在机器人下次启动时生效；需要重启时页面会提示，所有者还会看到 **Restart the bot** 按钮。**Default** 会恢复为机器人自身设置中的值。员工身份组只能在机器人的设置中更改，任何身份组设置都不能指向拥有管理或审核权限的身份组。需要 Discord 机器人 2.0.31。
- **在 Discord 中感谢 Ko-fi 支持者**：仪表板现在会接收 Ko-fi 的付款 webhook。Ko-fi 上的每笔打赏、会员、委托或商店订单都会转交给 Discord 机器人，机器人会在大约一分钟内在频道中感谢支持者；如果付款是公开的，还会附上对方的名字和留言。私密付款会以匿名方式致谢，支持者的电子邮件和地址从不保存。
- **服务条款和隐私政策**：两个新的公开页面，`/terms` 上的 **Terms of Service** 和 `/privacy-policy` 上的 **Privacy Policy**，同时涵盖仪表板和 Discord 机器人。它们说明使用 Arrakis Control 的规则、仪表板和机器人保存了什么以及原因、还有谁会收到数据、保存多久，以及你可以使用的控制方式（个人数据导出和删除、隐私中心、在所有设备上退出登录，以及机器人的 `/chat optout`）。如有疑问，请发送至 support@crimson-skies.org 或提交 Discord 支持工单；条款受西弗吉尼亚州法律管辖。两个页面都无需登录即可打开，因此机器人的 Discord 应用介绍页可以链接它们，现在每个页面的页脚也都有链接。

### 修复

- **Ko-fi 按钮不再遮挡侧边栏底部**：悬浮的 **Support me** 按钮曾压在侧边栏最后几个链接上，例如员工的 **Owner**。现在侧边栏会留出底部角落，你始终可以把最后一个链接滚动到按钮上方；在没有侧边栏的页面上，页脚也会留出同样的空间。

### 升级说明

- 模块开关需要机器人 2.0.31 或更新版本。旧版机器人会继续运行所有模块，页面会提示它还不读取这些开关。
- 新设置 `KOFI_VERIFICATION_TOKEN`（留空则关闭 webhook）。在 Ko-fi 上打开 **More > API > Webhooks**，将 Webhook URL 设置为 `https://<your dashboard>/api/v2/support/kofi`，并把验证令牌复制到此设置中。感谢帖由机器人 2.0.31 起发布（`DONATION_ANNOUNCE_CHANNEL_ID`）。在 Pterodactyl 上重新导入 2.0.40 egg，即可在 Startup 选项卡中看到此设置。参见 `docs/features/kofi-donations.md`。
- 若要在机器人的 Discord 应用介绍页上显示这些链接，请打开 Discord Developer Portal，选择机器人的应用，在 **General Information** 下将 **Terms of Service URL** 设置为 `<APP_URL>/terms`，将 **Privacy Policy URL** 设置为 `<APP_URL>/privacy-policy`。

## [2.0.39] - 2026-12-13

### 新功能

- **在 Ko-fi 上支持社区**：每个页面的底部角落现在都有一个悬浮的 **Support me** 按钮。它会打开一个小型 Ko-fi 面板，你无需离开仪表板就能打赏。它不会出现在 Discord 的扑克 Activity 中。
- **从 Discord 导入基地**：机器人新的 **Import Base** 面板会把基地下载或基地备份直接发送到你绑定的角色，方式与 **Base Backups** 页面相同。仪表板使用相同的已学习部件和规则进行转换，储物箱以空的状态返回，网站和 Discord 共用你每天三次的导入次数。

### 升级说明

- 新设置 `KOFI_WIDGET`（默认 `realxkenny`）：按钮打开的 Ko-fi 页面，设为 `off` 则移除按钮。开启时，网站的安全策略还会允许 Ko-fi 的脚本、图片和捐赠面板（`storage.ko-fi.com`、`ko-fi.com`）；设为 `off` 时则完全不允许。在 Pterodactyl 上重新导入 2.0.39 egg，即可在 Startup 选项卡中看到此设置；不导入则使用默认值。

## [2.0.38] - 2026-12-13

### 改进

- **基地备份转换器会下载所有基地**：自动学习以前每 30 分钟只导出三个基地，因此在繁忙的服务器上大多数基地从未被读取。现在它会下载服务器上的所有基地并学习其部件，每隔几分钟继续，直到没有剩余，并在上次读取 6 小时后重新下载所有基地，因此改动过的基地和游戏更新也会被纳入。刚放置的基地会在几分钟内被发现，而不必等到下一次运行。每个基地在下载到达后立即学习，所以长时间的运行也不会丢失已经学到的内容。

### 修复

- **转换基地时不再对已学习的部件提示"稍后再试"**：当基地下载中有转换器尚未加载的部件时，它会去服务器读取你的基地，但只有在这次读取学到新东西时才会重试转换。如果你的基地刚刚被读取过（由之前的尝试或计划任务），它就会跳过读取并拒绝转换，即使它已经认识所有部件。现在它总是用最新的已学习部件重试。当确实缺少部件时，消息会说明是读取了你的基地但其中没有这些部件（下载来自另一个基地，或基地之后有改动），还是暂时无法读取你的基地。

## [2.0.37] - 2026-12-12

### 改进

- **无需更新仪表板即可显示机器人更新日志**：发布新的机器人版本后，其更新日志会在添加到仪表板仓库后约五分钟内显示在 **Changelog** 页面上，机器人也会在 Discord 中发布公告，而不必等待下一个仪表板版本。从机器人 2.0.29 起，仪表板的检查通过后更新日志会自动添加。仪表板只从 GitHub 读取机器人的更新日志文件，绝不显示比随版本附带的副本更旧的内容，并在 GitHub 缓慢或无法访问时回退到自己的副本。

### 升级说明

- 新设置 `BOT_CHANGELOG_LIVE`（默认 `true`）。设为 `false` 则只显示每个仪表板版本附带的机器人更新日志。仪表板最多每五分钟从 api.github.com 读取一次本仓库 `main` 上的公开文件 `docs/changelog/bot.md`，如果设置了 `ROADMAP_GITHUB_TOKEN` 则会使用它。在 Pterodactyl 上重新导入 2.0.37 egg，即可在 Startup 选项卡中看到此设置；不导入则使用默认值。

## [2.0.36] - 2026-12-12

### 新功能

- **圣诞节飘雪**：圣诞灯亮着期间（美国东部时间 12 月 1 日至 30 日），仪表板的每个页面上都会轻轻飘雪，分两层并在落下时轻微飘动。它从不碍事：点击会穿透它，它位于菜单和弹窗下方，并在 12 月 31 日新年外观接替时与彩灯一起停止。如果你的设备设置了减少动态效果，或在打印页面时，都不会下雪。
- **实时地图上的沙虫轨迹**：每条沙虫现在都会留下过去五分钟经过的轨迹，越旧越淡，让你看出它的前进方向。潜入地下的沙虫会留下虚线轨迹，直到消失。点击沙虫可查看其当前速度和已追踪的距离。轨迹从你打开地图的那一刻开始绘制，在同一标签页中离开地图再回来时仍会保留。
- **沙虫平滑移动而不是瞬移**：沙虫现在在两次更新之间平滑地穿过地图，而不是每两秒跳一次。开启减少动态效果时，它们仍按步进方式移动。
- **Deep Desert 地图上的分区香料**：Deep Desert 实时地图的图层旁新增 **Spice by sector** 列表。它显示当前所有有活跃香料田的分区，以及每个分区的 Large、Medium 和 Small 香料田数量，最丰富的分区排在最前，并随地图一起更新。香料田位置来自 Console 解码的香料田 ID，并不总是精确，因此列表按分区统计。新的 Large 香料田出现时，机器人可以提及一个身份组（机器人 2.0.28，`SPICE_ALERT_ROLE_ID`）；它读取新的 `GET /api/v1/bot/spice` 数据源（只有活跃香料田 ID、分区和大小，来自与门户相同的 30 秒世界读数）。
- **页面自动更新**：PvP、Playtime、Processed Ice、Top base builders 和 Hall of fame 排行榜，以及 Bases、Vehicles、Character、Storage、Landsraad history 和 Expeditions，在打开期间每分钟重新读取数据，Community calendar 和 Community events 每两分钟读取一次，就像门户一直以来那样。新数字无需刷新页面就会出现，你正在输入或已打开的内容保持不变。后台标签页不会发出请求，回到该页时会立即补上。
- **玩家银行**：**Assets** 下新增 **Bank** 页面，你可以存放角色的 Solaris 和物品，随时取回。存入 Solaris 或背包中的物品（一部分或整组），之后再取出；装备会保留其品级、耐久和增幅。使用时角色必须处于离线状态，否则游戏会覆盖改动，取出的物品会在你下次进入游戏时出现。每次转移都会经过游戏服务器核对，绝不会重复发送，游戏没有确认的内容会在 **Solaris transfers** 中等待管理员处理，而不是靠猜测。在管理员开启之前，银行处于关闭状态。
- **Discord 中的银行**：机器人的 `/bank balance` 显示你存放的 Solaris、物品和最近的转移，`/bank withdraw` 会在你离线时把 Solaris 或物品转到你的角色，检查与 Bank 页面相同。需要机器人 2.0.28。
- **从 Discord 举报玩家**：成员可以在 Discord 中（机器人 2.0.28）通过工单面板或右键点击成员，向员工举报作弊者和恶意玩家。员工在那里结合被举报角色的 PvP 记录审核举报，记录的裁定（已处理、警告、未违规、证据不足或重复）会以 **Player report** 写入审计日志。如果举报指明了某个 Discord 成员，结果、员工备注和审核人也会显示在 Members 页面上该成员的历史中。记录裁定不会惩罚任何人；封禁和禁言仍是单独的操作。
- **与其他玩家交易**：**Bank** 页面新增 **Trade with another player** 面板。从银行中选择 Solaris 和物品创建交易，然后把一次性代码分享给对方。对方输入代码，准确看到你提供的内容并选择回赠什么，只有在你接受对方的部分后交易才会完成。提供的所有内容都会在各自的银行中冻结，直到交易完成、被取消或 24 小时后过期，因此无法被取出或重复提供；在你接受之前，双方都可以退出。交易在两个银行之间转移，不涉及游戏，因此无人需要下线，也不会重复发送或中途丢失。交易跟随银行的开关。
- **公会银行**：**My Guild** 下新增 **Bank** 选项卡，为每个公会提供一个存放 Solaris 和物品的共享金库。任何成员都可以从自己的银行存入 Solaris 或物品，公会的 Leader 和 Officer 可以将其取到自己的银行。成员通过申请索要所需物品，由 Leader 或 Officer 批准（立即进入该成员的银行）或附理由拒绝。每笔存入、取出和已批准的申请都会记录在日志中，写明谁在何时因何移动了什么，整个公会都能看到金库的去向。在公会银行中装备同样保留品级、耐久和增幅。银行中仍有物品时公会无法解散。它与玩家银行一起开启和关闭。

### 改进

- **周二重启清图倒计时**：Deep Desert 每周清图两次，因此门户的 **Field conditions** 卡片现在除了每周的 Deep Desert 清图外，还会倒计时到美国东部时间周二凌晨 4:00 的服务器重启，即第二次清图。
- **地图上的重启倒计时**：实时地图的数据行现在在 Hagga Basin 和 Deep Desert 上都显示到下一次每日美国东部时间凌晨 4:00 服务器重启的实时倒计时。周二重启时会注明重启同时会清空 Deep Desert。机器人也可以在每次重启前提及一个身份组（机器人 2.0.28）。
- **声音设置**：声音面板更宽、更易读。开关的开启或关闭一目了然，滑块随调高而填充，音量混合器和荷官设置分两列排列，荷官语音选择器与仪表板其余部分保持一致。
- **谁在 Landsraad 中领先**：Landsraad 卡片显示一条横幅，写明本届赢得最多家族的阵营以及领先多少。另一方反超时会自动切换，平局时也会注明。
- **Save current settings as activity** 现在与其他布局按钮一起位于 **Your portal** 一行，而不是单独放在上方。
- **Vehicles**：载具图片在打光的展台上变大，卡片即使载具数量为奇数也会填满整行而不留空位，燃料以百分比显示并附上油箱容量，使用默认名称的载具不再在下方重复名称，所有者位于 **Plan a task** 旁边。页面标题汇总整个车队：载具数量、平均状况以及燃料不足的数量。
- **命令面板**：Ctrl+K 面板在屏幕靠上的位置打开，只有一个大搜索框，并按菜单分区（Assets、World、Community 等）对目的地分组，附带图标、一行说明以及所在的子菜单。Navigation 和 Asset lookup 位于标题旁的小切换中，移动、打开和关闭的按键显示在底部，取代原来的一段帮助文字。
- **通知和账户菜单**：每一行现在都以相同的图标块开头并以相同方式对齐，**Character profile** 也像其他行一样有说明，账户菜单顶部显示当前登录者，**Sign out** 与上面的行保持一致。
- **Appearance studio**：主题以带完整色带的卡片显示，宽屏上每行五个，主题库和自定义颜色的切换改为分段控件，已应用的主题带有勾号，面板使用仪表板通用的柔和圆角。
- **Server config**：每个设置组都是独立的卡片，卡片以两列（超宽屏三列）铺满页面。每个设置的值紧挨着名称，已更改的设置会高亮并在下方显示默认值，搜索栏显示列出了多少设置以及有多少与默认值不同。
- **新的登录场景**：登录页面有了新背景，这是为 Arrakis Control 绘制的原创画面：双月高悬的沙漠黄昏、映着落日的岩石尖塔，以及余晖中的扑翼机。它能铺满超宽屏，在手机上也能看到两轮月亮。
- **共享的机器人 API 示例每天检查**：Updater Sync 工作流现在除共享更新器外，还会将 `tests/fixtures/bot-api/` 中的机器人 API 契约示例与机器人仓库的副本逐文件比较。它每天运行，也会在修改任一文件夹的 `main` 推送和涉及它们的拉取请求上运行，副本不同时失败，因此仪表板和机器人不会再各自针对不同的契约通过契约测试。只要有一个打开的机器人拉取请求带有相同副本，拉取请求就会通过。`npm run updater:sync:check` 可在本地运行相同的检查（添加 `-- <bot-checkout>` 与检出副本比较）。
- **过时数据闪烁黄色**：当排行榜在获取新读数期间显示旧读数时，状态标签现在会变成黄色并闪烁（**Refreshing**、**Refresh delayed** 或 **Cached**），而不是安静地保持灰色，这样旧数字就不会被当成当前数字。新读数一到，它就恢复为稳定的绿色 **Current**。开启减少动态效果时，标签保持黄色但不闪烁。PvP、Playtime、Processed Ice 和 Top base builders 排行榜在读数过时期间也会显示 **Refreshing**，而不是 **Current**。
- **以小时和天显示时长**："Updated 768 minutes ago" 现在显示为 "Updated 12 hours 48 minutes ago"。
- **地下城记录更快复查**：在新的地下城读数到来之前，页面每分钟检查一次而不是每五分钟，因此新记录到达后很快就会出现。

### 修复

- **Show all 保持在底部**：在 Character 页面上，展开 Customizations 下的 **Show all** 后，现在会把整个列表合为一体显示，并在下方放置 **Show less**，而不是把按钮夹在前十二项和其余项之间。
- **Hagga Basin 不再显示分区提示**：门户的 **Field conditions** 卡片不再对没有分区的 Hagga Basin 显示 "Sector coordinates were not reported"。Deep Desert 缺少分区时仍会显示该提示。
- **带冒号的 Discord 名称**：在实时聊天中，显示名称包含冒号和空格的人（例如 `Shai: Hulud`）从 Discord 转发的消息，只把冒号前的部分显示为名称，其余部分出现在消息开头。使用机器人 2.0.28 或更高版本时会显示完整名称（`Shai:Hulud`），消息也按原样显示。旧版机器人转发的消息仍会在第一个冒号处拆分，因为这一行本身无法区分名称和消息。
- **Solaris 排行榜卡在 "A refresh is on the way"**：完整的 Solaris 爬取会为每个角色读取三个或更多 Console 路由，因此在繁忙的服务器上可能远远超出三分钟的时段，排行榜可能连续数小时显示刷新即将到来。现在爬取会在两分钟后停止并保存已读取的内容；未读到的角色保留上次的余额，直到之后的爬取读到它们（每次顺序都会打乱，所以几次爬取内就能覆盖所有人）。在游戏中的角色仍每 30 秒重新读取一次。等待时间远超平常的刷新现在会显示 **Refresh delayed**，而不是承诺刷新即将到来。
- **永远完不成的刷新会被放弃**：任何共享读数（排行榜、路线图、Landsraad history 等）的后台刷新如果超过其时限的四倍仍在运行，就会被放弃，下一个请求会重新开始，而不是永远等待它。

### 升级说明

- **玩家银行默认关闭**：在测试服务器上试用后，设置 `BANK_ENABLED=true`（Pterodactyl：**Player Bank Enabled**）即可开启。请先阅读 `docs/features/bank.md`。库存行未报告增幅的装备无法存入。

## [2.0.35] - 2026-12-12

### 改进

- **地址栏只显示站点名称**：仪表板的每个页面现在在浏览器地址栏中只显示站点地址（`/`），而不是 `/vehicles` 或 `/guild?tab=operations` 这样的页面地址。刷新会重新打开你所在的页面，浏览器的后退和前进按钮仍可在访问过的页面间切换。指向某个页面的旧链接和书签仍会打开该页面。由于不再显示页面自身的地址，你无法从地址栏复制并分享它；页面上的分享按钮（例如玩家卡片和救援卡片）仍会提供完整链接。
- **更整洁的 Character 页面**：面板现在平均分布在两列中（超宽屏三列），不会再有一列比另一列长出很多。Customizations 显示前十二项，其余通过 **Show all** 查看，Journey 标签首字母大写（**Story**、**Codex**）。
- **头像展台**：Character 页面为你的角色新增了肖像展台，为将来的更新做好准备，届时会显示穿着已装备服装的游戏内角色 3D 模型。在此之前，它会显示带有你的名字、等级和公会的剪影。
- **更干净的数据网格**：**Vitals & progression**、**Survival** 和 **Combat & activity** 等数据块现在放在与卡片同样描边的圆角托盘中，右侧那条看起来像多余阴影的浅色条已经去掉。
- **Progression、Personal tasks 和 Activity 视图**：Progression 简报的三张卡片在宽屏上排成一行，任务筛选器集中在一个托盘中，活动视图编辑器把小组件列表放在收件箱和任务筛选器旁边。**All**、**Open** 和 **Task** 等菜单选项首字母大写。
- **Landsraad history**：每届的摘要填满整行，不再有灰色填充块，显示已决出家族的进度条，家族列表放在清晰的 **Houses** 切换后面。法令池显示完整的法令名称和彩色状态徽章，没有图片的法令显示卷轴标记而不是空框，并在你滚动浏览各届时保持可见。
- **玩家互助**：志愿者和求助卡片对齐，求助请求使用全宽，分类首字母大写（**Getting started**），请求状态使用彩色徽章（开放中为琥珀色，处理中或已解决为绿色，已取消为红色）。
- **语言选择器**：页脚的语言选择器空间稍大，标签更简洁。

### 修复

- **发布求助请求**：发布后，**Request help** 表单现在会清空，而不是保留你的文字并在卡片上方显示错误消息。
- **导航音效**：自 2.0.34 起，声音设置的点击监听器可能在仪表板导航链接上停止，导致导航音效不播放。

### 升级说明

- 希望这是今晚最后一次推送 ❤️

## [2.0.34] - 2026-12-12

### 改进

- **导航留在仪表板内**：侧边栏、顶栏、菜单、分区选项卡（例如公会和门户选项卡）以及命令面板结果不再提供浏览器的 **Open link in new tab** 选项，中键点击或拖动它们也不会有任何反应。像以前一样点击或按 Enter 在页面之间切换。页面内的链接，例如 Discord 邀请或路线图的 GitHub 链接，仍是普通链接。
- **Bot releases 页面加入机器人 2.0.27**：仪表板中机器人更新日志的副本现在包含机器人 2.0.27，因此其更新日志会显示在 **Bot releases** 和机器人的发布公告中。

## [2.0.33] - 2026-12-12

### 改进

- **实时和在线圆点闪烁绿色**：门户 **Live** 标记上的圆点、角色卡片上的 **Online** 徽章、实时地图的 **Online** 玩家标签以及其他所有绿色状态徽章（例如 **Paid**、**Ready** 或 **All clear**）现在会轻柔地脉动，让你一眼看出它们是最新的。红色和琥珀色徽章保持静止，如果你的设备要求减少动态效果，则一切都不会动。
- **更清晰的空状态和不可用状态**：当排行榜或列表还没有内容，或者无法连接游戏控制台时，消息现在居中显示在卡片中，上方有一个小标记（不可用时为红色），而不是在空框里只有一行文字。这适用于 Solaris、PvP、Playtime、Processed Ice、Base builders 和 Hall of fame 排行榜，以及使用相同消息的其他列表。
- **门户成为首页地址**：门户现在在站点根路径（`/`）打开，而不是 `/portal`。旧的 `/portal` 链接、书签和 Discord 帖子仍然有效，并会跳转到根路径。未登录的访客会被要求登录后回到门户，没有返回页面时登录会直接打开门户，而不再经过旧地址。
- **链接在同一标签页中打开**：仪表板中的链接，包括 Discord 邀请、日历链接、玩家卡片链接和路线图的 GitHub 链接，现在在同一标签页中打开，而不是新标签页。
- **更整洁的 Service status 页面**：每个服务都有独立的卡片，没有检查的日子显示为短而淡的标记，让真正有记录的日子更突出。空的游戏历史和日历视图使用与排行榜相同的居中空状态。
- **更多页面边加载边填充**：**My guild**、**Community events**、**Progression** 和 **Solaris Exchange** 会立即显示标题，并在内容位置显示轮廓，随后在每个读数到达时逐步填充。在 Solaris Exchange 上，表格会立即出现，你的钱包和最近的回合会各自加载。

### 修复

- **缓慢的 Console API 不再显示为 Degraded**：有些 Console API 查询通常需要 5 到 6 秒，**Service status** 页面会将其算作降级并标为琥珀色。现在成功的响应会显示为 **Operational** 并附上耗时，检查最多等待 20 秒才判定 Console 无法访问。之前的日子保留记录时的颜色。
- **Live 标记的圆点恢复绿色**：自 2.0.32 起，门户 **Live** 标记上的圆点显示为灰色而不是绿色。

## [2.0.32] - 2026-12-12

### 改进

- **在线和离线一目了然**：门户的角色卡片以徽章显示你的状态，在线为绿色，离线为红色。**At a glance** 下的 **Character** 磁贴也以同样方式为状态着色。

## [2.0.31] - 2026-12-12

### 改进

- **更简洁的 Field conditions 面板**：由于 **Live** 标记已经说明了读数的新鲜程度，门户的 **Field conditions** 面板不再单独显示 **Last reading** 时间。**Deep Desert wipe in** 倒计时及其日期现在居中放在独立的框中，倒计时也更大。

## [2.0.30] - 2026-12-12

### 改进

- **页面在宽屏和超宽屏显示器上使用整个屏幕**：顶栏、分区选项卡和页面内容现在在任何宽度下都以相同的左右边距铺满侧边栏旁的整个空间，不再提前截止并在右侧留下空白带。
- **大屏幕上实时地图填满边框**：地图边框占满页面全宽，地图从边缘到边缘铺满。在超宽屏上，边框高度被限制为窗口高度，不再超出底部；拖动即可查看其余部分。全屏模式仍显示整张地图。
- **新的门户横幅**：**Your world at a glance** 后面的横条现在是专门绘制的宽幅黄昏沙漠场景，因此在 2560 和 3440 像素的屏幕上依然清晰，而不是拉伸登录图片。
- **更整洁的基地上传表单**：基地上传表单的标签和文件按钮使用与仪表板其余部分相同的样式。
- **Bot releases 页面加入机器人 2.0.26**：仪表板中机器人更新日志的副本现在包含机器人 2.0.26，因此其更新日志会显示在 **Bot releases** 和机器人的发布公告中。

## [2.0.29] - 2026-12-11

### 新功能

- **机器人可以将员工身份组与仪表板核对**：新的机器人专用数据源 `GET /api/v1/bot/staff-roles` 共享所有者、管理员和版主等级对应的 Discord 身份组 ID（从不共享所有者用户 ID 或仪表板授权）。机器人 2.0.26 在启动时读取它，并在某个员工身份组无法访问仪表板时发出警告。

### 改进

- **机器人和仪表板共用一份员工身份组指南**：**Administration › Staff roles** 说明机器人的六个员工身份组如何对应仪表板的三个等级，并附有两边的 `.env` 示例。

### 升级说明

- 要对应你的员工，请将机器人的 `OWNER_ROLE_ID` 添加到 `OWNER_DISCORD_ROLE_IDS`，将其首席管理员和管理员身份组添加到 `ADMINISTRATOR_DISCORD_ROLE_IDS`，将其高级版主和版主身份组添加到 `MODERATOR_DISCORD_ROLE_IDS`。试用员工除非你添加，否则不会进入仪表板。参见 `docs/administration/staff-roles.md`。

## [2.0.28] - 2026-12-11

### 新功能

- **在管理页面检查 Console API 密钥**：**管理 › 基地备份转换器** 新增 **Console API key** 面板，列出基地备份需要的三项权限，并提供 **Check the key** 按钮。它会向 Console 询问每项权限，不导出也不导入任何内容，并显示哪些已授予、哪些缺失，以及 Console 是否旧到没有该路由。

### 改进

- **更整洁的门户首页**：**Hagga Basin** / **Deep Desert** 切换现在是清晰的双按钮控件，**概览** 卡片在宽屏上排成整齐的一行。**Landsraad** 进度条为每个家族显示一个格子，因此没有家族决出的任期会显示为空格；**快捷操作** 上方现在留有间距，三列也已对齐。
- **更清晰的基地维护页面**：**基地信息 › 基地维护** 焕然一新。每个基地的水量图表顶部现在显示当前水位、用量趋势和预计警报时间，并带有时间轴和带标签的警报线；悬停、点按或使用方向键时会显示每个读数的时间和水位。未知读数显示为一条低调的色带，不再是一排问号；空缺时段用斜线标出；没有可用读数的基地会直接说明，而不是画一张空图表。基地维护收件箱按优先级统计警告，**刷新读数** 放在 Discord 私信设置旁边。

### 修复

- **拒绝时会写明具体缺少的权限**：当 Console 以 HTTP 403 拒绝基地列表、基地导出或导入时，管理页面和日志现在会写明缺少的权限（例如 `HTTP 403 (missing bases:export-backup)`）并说明如何设置密钥。成员仍然只会看到导入尚未被允许。
- **旧版 Console 不再被报告为缺少权限**：不认识基地备份导出路由的 Console 也会返回 403。现在这种回复会提示“请更新 Console”，而不是让你修改密钥。
- **Pterodactyl 2.0 上的 egg 更新**：更新程序不再在 Pterodactyl 2.0 面板上尝试 Pelican 的 egg 导入（面板会返回 `405`）。现在，当 `PTERODACTYL_CLIENT_KEY` 属于 root 管理员时（或设置了 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD` 时），它会通过 Pterodactyl 2.0 的 Admin API 更新 egg；否则每个版本提示一次如何手动导入 egg。

### 升级说明

- 除了 `bases:export-backup` 和 `bases:import-backup`，密钥还需要 `bases:read`。**Bases** 的 **Custom** 列表不会自动加入 `bases:read`，请确认它仍处于勾选状态（从 Read+write 切换时会保持勾选）。仅有 **Read+write** 永远不够。然后在 **管理 › 基地备份转换器** 中按 **Check the key** 确认。

## [2.0.27] - 2026-12-09

### 修复

- **基地备份转换器会说明为什么无法从某个基地学习**：自动学习过去会把尝试过的每个基地都算作已学习，即使 Console 拒绝导出，因此 **管理 › 基地备份转换器** 可能在什么都没学到的情况下显示“已学习 37 个基地中的 3 个”。现在只计算真正送达转换器的基地，无法导出的基地会附上原因列出（Console API 密钥缺少权限、基地没有所有者、导出耗时过长或过大、无法连接 Console）。失败的基地会在 6 小时后重试（没有所有者时为 1 天后），不会挡住其他基地，**从现存基地学习** 也会说明原因。
- **可以从大型基地学习**：储物已满的大型基地导出过去在 16 MiB 处被截断，且只等待 1 分钟。现在最大可达 256 MiB，最长可用 5 分钟。
- **管理页面显示 Console 的回复**：**管理 › 基地备份转换器** 新增 **Console 的回复**，列出最近失败导出的 Console HTTP 状态、代码和消息（也写入日志），即使密钥已有正确权限，也能追查拒绝原因。

### 升级说明

- Console 从不允许 **Bases** 的 Read 或 Write 级别导出或导入基地备份。请在 Console 的 **Settings › API keys** 中编辑仪表板的密钥，把 **Bases** 设为 **Custom**（保留已有权限），并勾选 `bases:export-backup` 和 `bases:import-backup`。下次运行时会以新的计数重新开始学习。

## [2.0.26] - 2026-12-09

### 修复

- **深漠地图上的资源点重新可见**：在深漠实时地图上，资源点和其他标记被绘制在地形后面，因此既看不到也点不了。现在在每张实时地图上，标记始终位于地形、区块网格、PvP 区域、危险区域和区域轮廓之上，打开的标记弹窗也会显示在周围标记之上。

## [2.0.25] - 2026-12-09

### 新功能

- **基地备份转换器会自己学习**：不再需要手动教转换器认识新的建筑部件。仪表板每 30 分钟从 Console 导出几个基地（先导出从未学习过的基地，再导出最久之前学习过的基地），学习新的部件和放置物类型以及当前的游戏版本。当你转换的基地含有它还不认识的部件时，它会立即从你自己的基地学习并重试；当游戏更新后服务器因旧版本拒绝导入时，它会从一个现存基地学习新版本，并再发送一次导入。**管理 › 基地备份转换器** 会显示它已从多少个基地学习以及最近新增的类型；在那里仍可手动从某个基地学习。
- **上传真实的基地备份并保留储物箱**：**基地备份** 现在除了基地下载外，也接受基地备份文件（`…_base-backup_….json`）。基地会按照备份中的部件和位置重建，储物箱、蓄水箱和所有其他容器都会重新放置，但为空，因此绝不会复制任何物品。由于备份记录了这些信息，图腾朝向正确，领地范围也保持原来的中心。只有布局会发送到仪表板，所以即使是装满物品的备份也能很快上传。
- **更大的基地**：现在接受最大 64 MiB 的基地下载和备份（之前为 8 MiB），一个基地最多可有 50,000 个建筑部件和 10,000 个放置物。超过服务器 32 MiB 导入上限的重建备份仍可下载。

### 升级说明

- `BASE_BACKUP_AUTO_LEARN_MINUTES`（默认 `30`，`0` 关闭定时学习）设置转换器学习的频率。与手动学习一样，学习需要 Console API 密钥具有 `bases:export-backup` 权限。

## [2.0.24] - 2026-12-08

### 新功能

- **阿拉基恩和哈可村与其他实时地图外观一致**：社交中心地图现在使用与哈加盆地、深漠和 Polar Sink 相同的布局。打开时显示 **Live map** 标题行、**Auto-refresh** 开关和 **Refresh**、每张地图的 **Map view** 按钮，以及显示可见标记数量、中心兴趣点数量、缩放级别和你的角色是否在中心内的 **Overview** 行。地图旁边，**Search map** 可按名称查找商人、训练师、地点和合约，**Layers** 列出你的角色以及中心的 **Locations**、**Services and trainers** 和 **Contracts**，每项都有数量、图标和复选框（你的选择按地图保存）。为保持中心清晰，合约默认隐藏；在 **Layers** 中勾选即可显示。地图上方有 **Zoom in**、**Zoom out** 和 **Fit map** 按钮以及缩放滑块；拖动平移，用鼠标滚轮缩放。商人、公会银行、宇联交易所、帝国领事馆、邓肯的道场、出租车和家族代表现在使用 RedBlink Console 自己的地图图标，你的角色使用与其他地图相同的玩家图标，悬停或点击标记会打开与实时地图相同的弹窗。
- **来自最新 RedBlink Console 的更轻量物品图片**：所有物品图片（共 2,504 张）都已从 RedBlink Console v1.4.76 更新，该版本以 256 色图片提供。它们看起来一样，但总大小从 112 MB 降到约 32 MB，因此仓库、市场和角色页面加载图片更快，仪表板下载也小了约 80 MB。
- **版主、管理员和所有者后台**：员工现在分为三级：所有者、管理员和版主，高一级拥有下级的全部工具。员工会在侧边栏底部（以及手机菜单中）看到新的 **Staff** 区域，包含 **Moderation**、**Administration** 和 **Owner**，各自的页面以标签页显示。每个页面和操作仍会通过 Discord 校验权限，任何更改他人权限的操作都会先要求你确认身份（最近登录或身份验证器应用的验证码）。每个员工操作都会写入审计日志。
- **管理后台（版主）**：版主获得一个仪表板，显示被禁言或被封禁的成员、近期员工活动和两步验证设置，位于 Moderator cases 和 Marketplace moderation 旁边。新的 **Members** 页面按 Discord 用户 ID 查找成员，显示其服务器内名称、员工级别、是否有仪表板账号及其权限。版主可以为成员记录私密员工备注，附带原因将其**从仪表板禁言** 1 小时到 7 天，解除禁言，或**让其在所有设备上退出登录**。禁言会立即让成员退出登录并在结束前禁止登录；它绝不会影响 Discord 或游戏。员工只能对低于自己级别的成员操作。
- **更完整的管理员后台**：管理员拥有版主的全部功能，外加 **Site controls**：每个页面顶部的公告横幅（信息或警告，显示到移除为止或 1 小时到 1 周）以及**维护模式**，在员工继续工作时向成员显示你的消息而不是登录后的页面。可搜索的 **Audit log** 页面按事件、成员和结果筛选登录、拒绝和员工操作，管理员还可以无限期地从仪表板**封禁**成员。Health、Solaris 转账、每周奖励、基地备份转换器和 Redis 备份现在都是同一区域中的标签页。
- **所有者后台**：所有者拥有管理员的全部功能，外加一个显示员工名单和安全评分的仪表板、一个 **Staff** 页面（为没有 Discord 角色的成员授予或收回仪表板版主和管理员权限），以及一个 **Security** 页面，可要求每个员工操作都使用身份验证器应用、将员工工具置于**紧急锁定**（解锁前只有所有者保留权限）、让所有由仪表板授予的员工退出登录，并下载审计日志。
- **员工仪表板**：Moderation、Administration 和 Owner 页面打开时是完整的 Console 风格仪表板。**版主仪表板**显示未结、未分配和最早的案件、本周新案件、受限成员、隐藏的挂单、案件队列（最早的在前）、按类型的未结案件、14 天新案件和员工活动图表以及近期员工操作。**管理员仪表板**增加当前在线玩家及今日和本周峰值和 24 小时图表、每项服务状态检查及其 30 天可用率、近期状态变化、机器人是否在报到、每小时登录和拒绝次数、审计事件构成、仪表板内存、事件循环延迟、上游错误和后台任务、流通中的 Solaris 及最富有的角色，以及有多少转账和每周奖励在等待管理员。**所有者仪表板**增加满分 100 的安全评分及待修复清单、员工名单（以及每人是否仍在 Discord 服务器中）、各级员工角色、按天和按人的员工活动、被拒绝的员工操作，以及哪些可选功能已开启（从不显示其值）。每个仪表板末尾都有通往你级别所有工具的快捷入口，其侧边栏标签现在叫 **Dashboard**。缓慢或不可用的数据源会显示提示，而不会拖慢页面。
- **员工仪表板上的机器人数据**：配合机器人 2.0.24，**版主仪表板**显示未关闭和未认领的 Discord 工单、每天及按类别的工单、关闭工单的中位时间、蜜罐捕获数和等待处理的员工申请。**管理员仪表板**显示 Discord 成员数及在线人数、每天归档的消息、未关闭的工单、建议、进行中的抽奖、有等级的成员、待发送的提醒和私人语音房间。机器人只发送数字，每 5 分钟一次，发送到新的机器人 API 路由 `POST /api/v1/bot/stats`（与其报到使用相同的 `BOT_API_TOKEN`）。机器人尚未发送或停止发送时，会有面板提示。
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **基地照料自动检查**：你不再需要打开 **Base upkeep** 来保持它最新。仪表板每隔约 30 分钟自动检查每位已登录成员基地的水量和发电机剩余时间，因此照料收件箱一打开就已就绪（按 **Refresh readings** 立即读取），用水历史图表在你访问之间也会补全。如果某个基地的水量或发电机剩余时间降到你的提醒线（10% 水量和 24 小时发电机时间，或你在 **Base plans** 中设置的数值），Discord 机器人会发一条私信，说明哪个基地需要水或燃料以及发电机预计何时耗尽，变得危急时再发一条。在基地补充之前不会重复。在照料收件箱中取消勾选 **Send me a Discord DM when water or generator runtime gets low** 即可关闭这些私信。
- **通过 Discord 私信接收市场价格提醒**：**Market planner** 关注列表上的价格提醒不再等你查看挂单。仪表板每隔约 10 分钟检查每个关注物品的最低挂单价，当价格跌到你的低价提醒或涨到你的高价提醒时，Discord 机器人会发一条私信，包含物品、价格和你的提醒。每次越过发送一条私信（下次之前价格必须先回到你的区间内），关注的冷却时间依然适用。在关注列表中取消勾选 **Send me a Discord DM when a watched price crosses my alert** 即可关闭。
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **用 `/base` 在 Discord 查看你的基地**：机器人新的 `/base` 命令根据与 **Base upkeep** 相同的读数，显示你每个基地的水量、预计何时用完以及发电机燃料何时耗尽。
- **更整洁的顶栏**：在桌面端，每个页面上方的栏现在是一个独立的 Console 面板，与下方页面面板有相同的边框、圆角和填充，顶边还有一小段琥珀色点缀。它在图块中显示页面的侧边栏图标，标明侧边栏分区和当前页面（例如 **World / Base Marketplace**）以及该页面自己的一行说明，而不是每页都一样的那行字，下方的页面面板也不再重复分区名称。节日彩灯挂在栏的下边缘。声音、颜色、⌘K、通知和账号按钮现在是一排风格统一的按钮，带有侧边栏的边框和紫色悬停光晕。在门户页面，Quick actions 链接变成了简洁的 Console 按钮而不是带下划线的链接，小标签使用与页面其他部分相同的标题样式，**Save current settings as activity** 在布局栏上方也有了更多空间。在长页面上，侧边栏的背景和边框现在也会一直延伸到页面底部。
- **新年装饰**：圣诞彩灯撤下后，仪表板会在 12 月 31 日至 1 月 2 日（美国东部时间）自动换上新年装饰：沿顶栏的金色花环配金色和香槟色彩球、其下的银色、金色和紫色闪光彩屑、栏内温暖的金色光晕，以及侧边栏中的金色版本标签。与彩灯一样，它是纯 CSS，只有在你的设备允许动画时才会闪烁。
- **为 Discord 机器人提供服务器设置**：Discord 机器人的服务器信息面板现在可以跟随服务器的真实设置。新的机器人数据源 `GET /api/v1/bot/server-config`（机器人令牌，每分钟 30 次）向机器人提供与 **Server config** 页面相同的读数：服务器的设置以及玩家需要的 `Game.ini` / `Engine.ini` 行，并去除了密码、令牌、地址和端口。仪表板本身没有任何变化。
- **Discord 和你的日历中的社区活动**：已发布活动的 Discord 帖子现在有 **Join**、**Leave** 和 **My status** 按钮，成员可以直接在 Discord 报名。点击 Join 占用的名额与仪表板上的 **Register for event** 相同（同样的 100 个名额和候补名单），帖子会显示参加和候补人数，并在一分钟内更新。活动开始后按钮会消失。帖子和 **Community events** 中的每个活动还有 **Google Calendar** 和 **Apple / Outlook (.ics)** 链接，**Community events** 和 **Community calendar** 有一行 **Subscribe**：在 Google 日历、Apple 日历或 Outlook 中添加一次日历订阅，所有已发布的活动都会出现在那里并保持最新。订阅只列出有日期的已发布活动，绝不包含报名者。已报名的成员在开始前仍会收到机器人的提醒私信（`EVENT_REMINDER_MINUTES`），机器人现在还可以在频道中提及他们。
- **按名称或角色查找成员，只看一份历史**：Moderation 下的 **Members** 页面现在可按 Discord 名称、游戏内角色名或 Discord 用户 ID 搜索，并列出每个匹配项及其角色和仪表板最后一次看到他们的时间。打开成员后会显示一份按时间倒序的历史，汇总 Discord 管理记录（封禁、解封、踢出、禁言和 AutoMod 拦截，由机器人 2.0.24 发送，无论是谁执行的）、仪表板员工对其的操作、员工备注以及账号创建时间，并可按来源筛选。版主看到的条目与他们在审计日志中已能看到的相同。Discord 管理记录通过新的机器人 API 路由 `POST /api/v1/bot/moderation-events`（与其他机器人路由相同的 `BOT_API_TOKEN`）送达仪表板，保留一年，每位成员最多 100 条。
- **公开玩家卡片**：在 **Privacy** 中，你现在可以为绑定的角色开启一张公开卡片，展示你在 Solaris、PvP、游戏时长、Processed Ice 和基地建造上的排名，以及你在 Hall of fame 的冠军和领奖台次数。你可以选择显示哪些部分（Processed Ice 和基地建造默认隐藏），并获得一个难以猜到的链接，可随时复制、换成新链接（旧链接随即失效）或关闭。粘贴到 Discord 或其他地方时，链接会显示卡片的预览图。卡片绝不显示你的 Discord 名称、你的基地或你的位置，对搜索引擎隐藏，并且只显示排行榜已读取过的数据，因此打开它绝不会拖慢游戏服务器。
- **用你的语言发送机器人私信**：机器人的提醒、维护和市场提醒私信现在使用你在仪表板上选择的语言，因此即使 Discord 在私信中不告诉机器人你的语言，它们也会以你的语言送达。
- **显示最后的数据而不是空框**：当游戏服务器缓慢或无响应时，门户、角色、仓库、Base Info、进度、公会、市场和舰队页面现在会继续显示仪表板最后看到的数据，并带有 **Showing the last data we saw · as of** 和时间，而不是一个空的"不可用"框。仍无法加载的页面会显示出了什么问题，并提供一个只重新加载该页面的 **Retry** 按钮。
- **手机上更好用**：标签行（Base Info、排行榜、Map view 等）现在排成一行，可左右滑动，当前标签会滚动到可见位置，还有更多隐藏标签的一侧会柔和淡出。手机菜单现在先列出页面，**Search** 和 **Themes** 在其下方。
- **带价格趋势的市场表格**：市场现在是一个真正的表格，包含每个物品的图片、名称和品级、最低挂单价、带百分比变化的 7 天价格趋势线、数量和订单数，以及 **Plan** 按钮。仪表板每 10 分钟记录一次价格，因此趋势会在最初几天逐渐填满；在此之前该行显示 **Not enough readings yet**。
- **门户先显示重要内容**：门户现在以 **At a glance** 行开头：你的角色和等级、你的 Solari、水或发电机最先耗尽的基地、距离下一次科里奥利风暴的倒计时以及当前在线玩家数。置顶目标、你的小组件和 Quick actions 在下方。
- **处处都有顶栏标题**：**Actionable inbox**、**Landsraad history**、赌场游戏以及每个 Moderation、Administration 和 Owner 页面现在都像仪表板其他部分一样，在顶栏显示所属分区、页面名称和一行说明（例如 **Moderation / Cases**）。
- **更短的工具页面和弹窗表单**：在 **Expeditions**（书签、路线、日志和救援卡片）和 **Market planner**（关注物品、购物篮、项目和已保存的筛选器）中，添加表单现在通过一个按钮在弹窗中打开，保存后关闭，让列表排在前面。**Storage**、**Privacy** 和 **Personal data** 的简介更短，Personal data 的说明可以折叠。从市场点击 **Plan** 链接仍会直接打开关注表单。
- **清晰的深漠地形提示**：深漠的阴影地形加载时，地图现在显示 **Loading Deep Desert terrain…**，如果浏览器无法绘制（没有 WebGL2），则显示 **Showing the flat map: terrain unavailable**，而不是默默显示平面的沙地图片。

### 升级说明

- 要使用所有者后台，请将 `OWNER_DISCORD_USER_IDS` 设为你的 Discord 用户 ID（多个所有者用逗号分隔）和/或将 `OWNER_DISCORD_ROLE_IDS` 设为一个所有者角色。`MODERATOR_DISCORD_ROLE_IDS` 和 `ADMINISTRATOR_DISCORD_ROLE_IDS` 照常有效；管理员现在也拥有版主工具。在 Pterodactyl 上重新导入 2.0.24 egg 即可看到两个新的所有者变量。在至少设置其中一个之前，一切保持关闭。
- `HOLIDAY_THEME` 现在可在两种装饰间选择：`auto`（默认）在 12 月 1 日至 30 日显示圣诞彩灯，在 12 月 31 日至 1 月 2 日显示新年装饰，以美国东部时间为准。`christmas` 或 `new-year` 全年固定一种装饰，`on` 显示当季的装饰（非节日季为圣诞），`off` 关闭两者。在 Pterodactyl 上重新导入 2.0.24 egg 即可从列表中选择新值。
- 在 Discord 报名活动需要机器人 2.0.24、仪表板上的 `DISCORD_BOT_TOKEN` 和 `COMMUNITY_EVENTS_CHANNEL_ID`（帖子使用机器人的令牌发送，以便由机器人响应按钮），以及仪表板上的 `BOT_API_TOKEN` 和机器人上对应的 `DASHBOARD_API_TOKEN`。若还要在活动前于频道中提及已报名的成员，请将 `EVENT_REMINDER_CHANNEL_ID` 设为该频道（在 Pterodactyl 上重新导入 2.0.24 egg 即可看到）。日历订阅地址为 `https://<your dashboard>/api/v2/events/calendar.ics`，无需登录。
- 要在成员历史中显示 Discord 管理记录，请运行机器人 2.0.24 并给机器人 **View Audit Log** 权限。没有该权限时，成员历史只显示仪表板操作和备注。

## [2.0.23] - 2026-12-08

### 新功能

- **与 RedBlink 控制台一致的新外观**:每个页面现在都采用与 RedBlink 服务器控制台相同的沉稳扁平风格。卡片和面板是带细边框和小圆角的扁平样式,页面标题和章节标题更清爽,按钮是纯色香料橙配浅色文字,背景顶部角落有一抹柔和的暖光。你选择的颜色、自定义配色主题和节日灯饰依然有效。
- **侧边栏导航**:在桌面屏幕上(宽度 1280 像素及以上),仪表板的布局与控制台相同。左侧全高的侧边栏顶部是 Arrakis Control 名称和版本,下面按类别的大写标题(Assets、World、Community、Leaderboards、Casino 和 Personal)列出每个页面的带边框按钮,并高亮当前页面。页面上方的栏显示当前页面名称,并保留通知和账户菜单,每个页面都放在一个大面板中。手机和较小屏幕仍使用菜单抽屉。
- **与控制台一致的实时地图布局**:哈加盆地、深漠和 Polar Sink 地图现在以控制台的 **Live map** 标题行和 **Auto-refresh** 开关打开(默认开启;关闭后地图保持不动,直到你按下 **Refresh**)。**Map view** 框中有在三张地图间切换的按钮、实时数据有多个实例时的 **Partition** 选择器,以及一行 **Overview**,显示可见标记数、地图内标记数、缩放级别、实时是否开启、深漠布局和科里奥利倒计时。地图旁的 **Search map** 框可按名称或所有者查找玩家、基地和载具,**Layers** 列表把图层分为 **Spice & Resources** 和 **World** 两组,每项都有数量、地图图标、复选框和用于显示子类型的 **+**。勾选组的复选框可一次显示或隐藏整组。地图上方有 **Zoom in**、**Zoom out** 和 **Fit map** 按钮、缩放滑块,以及“拖动平移、用鼠标滚轮缩放”的提示。你的图层选择按地图分别保存。
- **与控制台一致的地图标记和弹窗**:实时地图上的每个标记现在都使用控制台自己的图标和标识:相同的香料田徽章、资源和兴趣点图标、商人和家族代表图标、玩家圆点,以及实时标记的 LIVE 标签。将鼠标悬停在标记上可预览弹窗,点击可让弹窗保持打开。弹窗显示名称和类型、**Found here** 列表(为洞穴、沉船和贸易站等地点附上每件物品的图片)、基地和载具的所有者、地图和实例、区块和位置;对于你自己的基地和载具,还有指向 Holdings 或 Vehicles 的链接。点击地图或 **×** 即可关闭。
- **哈加盆地的区域和危险地带**:**Regions** 图层现在会用控制台的虚线边界和标签绘制哈加盆地的命名区域(与 Polar Sink 上一样),游戏中的危险地带(低辐射和高辐射、鼓沙和流沙)会绘制成可在 **Layers** 中开关的阴影区域,取代单个危险图钉。
- **新的哈加盆地地图图片**:哈加盆地使用 RedBlink 控制台所用的更新、更清晰的地图图片,放大后细节完整。
- **只有一个 Live map 入口,不再有主页**:侧边栏只有一个 **Live map** 入口,取代原来的五个地图链接;在地图上用 **Map view** 按钮在哈加盆地、深漠、Polar Sink、厄拉奇恩和 Harko Village 之间切换。**Base Marketplace** 和 **Share a base** 现在也合并为一个入口,页面顶部有 **Browse bases** 和 **Share a base** 两个标签。主页已移除:打开仪表板时,如果尚未登录会先要求登录,然后直接进入门户。侧边栏和顶部栏中的 Arrakis Control 名称也会跳转到门户。
- **我们自己的服务状态页面**:HetrixTools 托管报告已移除。**Service status** 现在显示一个由仪表板每分钟自行检查的实时面板:游戏服务器、每个地图服务器、游戏数据库、RabbitMQ、游戏聊天路由器、Director、服务器网关、Funcom 服务器列表、控制台 API 和实时地图数据源,以及仪表板、Redis、Discord 机器人、机器人的数据库、Discord 聊天桥和音乐播放器。每一行都会说明其状态是正常、降级、故障还是未设置,并附简短原因,还有最近 90 天(手机上为 30 天)每天一格的状态条和可用率。顶部横幅汇总整体情况,**Recent status changes** 列表显示什么时候出了故障或恢复。页面打开期间每分钟自动刷新。
- **Dune Docker 更新自动安装**:将 RedBlink 控制台的 **Generic JSON** webhook(Updates:Game update available 和 Console update available)指向仪表板,当控制台发现新的游戏版本或新的 Dune Docker 版本时,仪表板会立即让控制台安装,而不必等人按下 Update。每条消息都必须带有控制台的签名,过期或重复的消息会被忽略,每个版本只安装一次。游戏更新遵循控制台的重启队列,因此队列开启时,在线玩家会收到它的倒计时。
- **Server config 页面**:侧边栏新增的 **Server** 部分有一个 **Server config** 页面,每隔几分钟从服务器实时读取并显示服务器的配置:沙虫、风暴、每名玩家的载具数和采集倍率等服务器设置,以及耐久、建造和存储等玩法设置,每项都显示默认值,服务器不同时标有 **Changed**。你可以搜索设置,或只显示已更改的项。下方的 **Your game files** 会显示你自己的 Game.ini 和 Engine.ini 需要的确切行,并附 **Copy** 按钮。密码、端口和其他私密值绝不会显示。Changelog、Roadmap 和 Service status 也移到了这个部分。
- **更短的带标签侧边栏**:相关页面现在合并为侧边栏中的一个入口,页面以标签形式显示在顶部:**Base Info**(Holdings、Base upkeep、Base Storage)、**Fleet**(Vehicles、Expeditions)、**Rankings**(所有排行榜)、**Guilds**、**Chat & help**、**Events & seasons**、**News & status**、**Profile** 和 **Privacy**。
- **深漠 PvP 区域**:深漠新增的 **PvP zones** 图层将 PvP 行(C 到 I)标为浅红色,PvE 行(A 和 B)标为浅绿色,每行都有标签,可在 **Layers** 中关闭。
- **新外观的登录页面**:登录页面现在与仪表板的其他部分一致,在变暗的哈加盆地背景上有一个居中的面板、Sign in 和 Sign up 标签,以及与其他页面相同的输入框和按钮。
- **从基地下载生成基地备份**:**Base Info** 下新增的 **Base backups** 标签可以把基地下载(控制台 Download base 得到的 `…_base_<number>.json` 文件)转换成真正的基地备份。上传文件,查看其中有多少建筑部件和可放置物,然后按 **Send to my base backups** 把它添加到你绑定的角色,或下载备份文件。在游戏中,打开基地备份工具,像放置你收起的基地一样放置它,而不是使用 Solido 工具。基地下载不包含储物内容、容器名称、损坏、水和燃料,因此基地恢复时是空的。每天最多导入 3 次。管理员可以在 **Administration → Base backup converter** 中用任意实时基地教转换器认识新的部件类型,每次游戏更新后应执行一次。
- **科里奥利风暴阶段**:门户的 Field conditions 面板现在会倒计时到深漠清除,并显示风暴的各个阶段(6 小时的 Communinet 预警、约 9 小时的形成期、约 1 小时的高峰,然后是清除与重置),每个时间都按你自己的时区显示并标出当前阶段,同时说明风暴会清除什么、什么是安全的。实时地图的科里奥利卡片会显示当前阶段,远征出发检查现在会把风暴形成期计算在内,并要求你在清除前至少 1–2 小时出发。时间来自服务器的控制台;当它没有报告周期时,改用每周重置时间(周二 10:00 UTC,官方北美),面板会注明这一点。

### 修复

- **门户页面重新快速打开**:点击门户页面(Holdings、Upkeep、Storage、Character、Progression 等)时,仪表板会从控制台重新读取你的整个角色,可能需要 30 秒到 1 分钟。现在点击后页面会立即显示加载轮廓,你的角色会被保留并在后台刷新(只有第一次访问需要等待),你的公会从一份共享的公会列表中查找,而不是为每个成员检查每个公会,并且控制台的单个慢响应再也无法让页面卡住超过约 10 秒。
- **3D 地图视图已移除**:3D 地形视图看起来很别扭,而且 RedBlink 控制台也没有,因此现在每张地图都以更清晰、加载更快的 2D 视图打开。
- **基地 3D 预览已移除**:你的基地的 3D 预览已移除,连同其页面、Bases 页面上的按钮以及它使用的所有 3D 模型文件,旧的哈加盆地 3D 地形文件也一并移除。仪表板的下载体积减少了约 200 MB。Bases 页面的蓝图下载仍然可用。

### 升级说明

- 服务器上无需任何更改。你在地图上保存的图层选择会保留。
- 要在 Service status 中看到机器人,机器人需要 `DASHBOARD_URL` 和 `DASHBOARD_API_TOKEN`(即仪表板的 `BOT_API_TOKEN`),它已经在提醒和排行榜中使用这两项。历史记录从更新后的第一分钟开始积累。
- 让 Dune Docker 自动更新:在仪表板上设置 `DUNE_WEBHOOK_SECRET`(16 个字符以上)和 `DUNE_ADMIN_PASSWORD`(控制台的管理员密码;控制台 API 密钥无法启动更新),然后在控制台中添加一个 **Generic JSON** webhook,URL 为 `https://<your dashboard>/api/v2/updates/dune-docker`,使用相同的签名密钥,并勾选两个 **Updates** 事件。`DUNE_AUTO_UPDATE` 决定安装哪些内容:`game,console`(默认)、`game`、`console` 或 `off`。`DUNE_API_URL` 必须是 HTTPS(或私有地址)才会发送密码。
- 基地备份:仪表板使用的控制台 API 密钥需要 **bases: import-backup** 权限才能把转换后的基地发送给玩家,需要 **bases: export-backup** 权限才能使用管理页面上的 **Learn from live base**。
- 如果页面仍然很慢,请检查仪表板使用的控制台 API 密钥(`DUNE_API_KEY`):除非创建时选择了更高的值,控制台只允许每个密钥每分钟 60 次请求,而仪表板需要的远不止这些。在控制台的 **Settings → API keys** 中创建一个 **Requests per Minute** 至少为 3000 的新密钥,然后填入 `DUNE_API_KEY`。

## [2.0.22] - 2026-12-07

### 新功能

- **更多游戏美术**：来自最新游戏更新的 19 张新物品图片和 457 张更新的图片；游戏用共用图标绘制的物品（套装变体、色板、合约）现在显示该图标，而不是空白框。图片来自 RedBlink 的控制台。
- **专精基石**：角色页面显示每条专精路线的游戏图标和等级，并提供可展开的基石列表，你拥有的基石会打勾。
- **角色页面的外观、研究和冻伤**：新面板列出你的角色已解锁的外观（附图片）以及研究进度，其中水之戒律标签页按游戏自己的卡片样式绘制。生存部分现在也显示冻伤层数。
- **存放的载具**：由于游戏会清空其名单，处于载具备份或已存放待取回的自有载具以前不显示。现在它们会出现在舰队页面，并带有说明属于哪种状态的徽章；在角色页面上还会显示存放时间。我们没有图片的载具（例如 Battle Tank）会使用游戏自带的图标。
- **发电机燃料容量**：资产卡片显示基地发电机燃料与发电机可容纳量的对比，例如“250 / 998 cells”。“+”表示存在容量未知的发电机类型（例如同位素发电机），因此实际容量更高。
- **兰兹拉德历史**：新的 **Landsraad history** 页面（链接位于门户的兰兹拉德面板下方）列出最近 12 个任期的获胜方、席位持有者、生效中和当选的法令，以及每个家族的结果和家徽；法令池会显示哪项法令生效中、已当选、轮换中或已禁用。门户的兰兹拉德面板也会显示家徽和法令图片。
- **真正能打开的降临节日历门**：每扇门现在都像一扇小木门，数字周围有花环，还有一个黄铜门把手；今天的门会一直发光，直到你打开它。点击一扇门，它会绕着门铰链打开，并伴随一阵金色光点露出礼物，所以门后是什么在打开之前都是惊喜。还没开放的门覆盖着霜，并显示开放日期；倒计时显示在翻页钟式的卡片上；拐杖糖进度条显示你已领取多少礼物。偏好减少动态效果的用户会看到柔和的淡出，而不是开门动画。

### 修复

- **已到账的降临节礼物不再显示“正在核查”**：已经进入背包的礼物仍可能显示“正在核查”，因为游戏服务器的回复没有完全按照面板期望的格式证明发放。现在，当你在游戏中时游戏服务器交付物品，面板也会接受游戏服务器自己的核验；如果回复仍无法证明，面板会重新清点你背包里的该物品，若礼物已在其中就标记为已送达。仍无法确认的礼物会显示 **尚未确认** 和 **我已收到** 按钮，你可以自己标记已到账的礼物（任何情况下都不会重复发送）。此外，礼物会等到游戏显示你已完全离线才发送，而不只是在下线或切换地图时从在线列表中消失。

### 升级说明

- 新数据需要 2026 年 12 月及以后的 RedBlink 控制台（v1.4.75 或更新）。使用旧版控制台时，这些面板会显示数据不可用，其余功能照常运行。兰兹拉德历史使用控制台 API 密钥已有的 `landsraad:read` 权限范围。

## [2.0.21] - 2026-12-07

### 新功能

- **每个页面都更清新、更现代**：整个仪表板经过了一轮设计打磨，让每个页面都像同一个应用。卡片和面板的圆角更柔和、边框更轻、层次感更强，页面标题更大，下方有一条渐隐的琥珀色线条，按钮、文本框、下拉菜单和标签页使用统一的圆角形状，点击时会有柔和的光晕。排行榜和其他表格的列标题更低调，数字列整齐对齐，鼠标指针所在的行会高亮；进度条变为圆角，状态徽章带有色调，提示框用细长的彩色条代替厚重的边框。顶部栏的菜单按钮和下拉菜单也相应改为圆角。在手机上，页面会多利用一些屏幕宽度，卡片保持同样的圆角风格。Arrakis 温暖的沙色与深色调以及节日灯饰保持不变。

### 修复

- **门户显示今天的世界，而不是上次访问时的**：在一段安静期之后，门户首次加载会显示上次有人打开它时的数据，有时已经过去好几个小时，因此活动热力图显示“（过时）”，倒计时不准，**玩家阵营**条在切换地图前一直显示不可用。现在超过两分钟的数据绝不会显示：页面会等待几秒获取新数据。阵营统计在页面提供时读取，因此第一次统计一到达，条就会出现，Coriolis 和 Landsraad 倒计时在页面打开期间会持续走动。如果第一次阵营统计失败，会在五分钟后重试，而不是每次访问都重试，仪表板日志会说明原因。
- **更整洁的 Landsraad 面板**：门户中的 Landsraad 面板已重新设计，与门户其余部分保持一致，在手机上也更易阅读。它在标题旁显示任期倒计时，每方赢得的家族以及表示已赢得和未定家族的细条，哪个家族占据席位，现行法令和下一项法令，任期在你当地时间何时结束，以及一个可展开的列表，列出棋盘上每个家族的胜者或胜负差距。Atreides、中立和 Harkonnen 的颜色已调柔和，与门户的沙色和香料色相配，每方的人数、名称和占比各占一行，不会出现难看的换行，条上还会说明统计了多少角色以及统计时间。门户其他地方的小修复：显示“1 个基地”和“1 辆载具”而不是“1 bases”，Exchange 卡片在未报告物品数量时不再显示短横线。
- **每周奖励不再卡在“等待管理员”**：当游戏服务器没有确认每周 Solaris 或地下城通关奖励的支付时，奖励会显示为等待管理员，但没有任何页面能让管理员处理，因此一直卡住。管理员现在可以在“管理”下使用**每周奖励支付**（`/admin/prizes`），其中列出每个未确认的奖励，包括获奖者、所在周、支付前的 Solaris 余额和当前余额，并说明余额是否增加了奖励金额。在 Console 中核实后，将奖励标记为**已支付**（不会再次发送，奖励仍不计入获奖者的每周 Solaris 增长）或**未支付**（获奖者下次离线时会自动重新支付）。每个决定都需要常规的管理员确认和理由，并会记录在审计日志中。从本版本起的支付会记住发送前的余额；更早的支付显示“未记录”。
- **已支付的奖励会被识别为已支付**：当游戏服务器对 Solaris 支付的回复无法读取或不包含新余额（或根本没有回复）时，仪表板现在会在放弃前重新读取获奖者的余额。如果正好等于支付后预期的余额，则视为支付完成，因此真正到账的奖励会自动标记为已支付，而不必等待管理员。这同样适用于赌场存款和取款。任何东西都不会发送两次，游戏报告为在线的玩家仍交由管理员处理，控制台日志现在会说明哪里不匹配。
- **奖励会等到获奖者真正离线**：游戏服务器有三种状态：Offline、Logging out 和 Online，而在线玩家列表只显示 Online。正在登出或在地图之间穿行的获奖者不在列表中，会在那一刻被支付，随后游戏服务器的回复说其不是离线状态，因此即使奖励已到账，也会被交给管理员。现在仪表板在支付前会直接向游戏服务器查询获奖者状态，只有在 Offline 时才支付。

## [2.0.20] - 2026-12-06

### 新功能

- **Pterodactyl egg 自动更新**：设置 `PTERODACTYL_URL` 和应用 API 密钥（`PTERODACTYL_APPLICATION_KEY`）后，每个新版本不仅会更新服务器的启动命令和 Docker 镜像，也会更新面板的 egg。新设置会带着默认值出现在 Startup 标签页，改动过的说明、默认值和规则会刷新，已不存在的设置会被移除，安装脚本和镜像也随版本更新；egg 的说明会显示对应的版本，已设置的值永远不会被改动。在 Pelican 面板上由 API 直接完成（给密钥 Eggs 读写权限）。Pterodactyl 的 API 无法编辑 egg，所以在那里更新会以 `PTERODACTYL_ADMIN_USER` 和 `PTERODACTYL_ADMIN_PASSWORD` 登录管理后台（开启双重验证时还需 `PTERODACTYL_ADMIN_TOTP_SECRET`），导入新 egg、检查后退出登录；面板的 reCAPTCHA 必须关闭。没有管理员登录时，新 egg 会保存为 `.arrakis/pterodactyl-egg.json`，控制台每个版本提示一次有哪些不同。只会改动面板自己的 egg，登录失败最早 6 小时后才会重试，`PTERODACTYL_EGG_SYNC=false` 则完全不动 egg。
- **所有设置都在面板里**：egg 的每个变量现在都可以在服务器的 Startup 标签页中查看和编辑，包括以前只有面板管理员能看到的密钥，egg 还新增了 `PTERODACTYL_SYNC`、`AUTO_UPDATE_SIGNAL_URL`、`AUTO_UPDATE_WEBHOOK_PORT`、`OWNER_KEY_PREVIOUS_SECRET` 和 `ARRAKIS_ENV_MIGRATE`。任何有该服务器 Startup 权限的人都能读取这些密钥，所以只把这个权限给值得信任的人。
- **加工冰排行榜**：排行榜下新增 **加工冰** 页面，按加工冰（随身携带加上所拥有基地中储存的）为角色排名，每行显示明细并带搜索框。共同拥有的基地只计入其所有者，游戏控制台最多每十分钟为所有人读取一次。
- **顶级基地建造者**：排行榜下新增 **基地建造者** 页面，按所拥有基地中的建筑构件数、其次按已放置物件为角色排名，显示每人拥有的基地数量并带搜索框。它与加工冰页面共用同一次游戏控制台读取。
- **Atreides 对 Harkonnen 横条**：门户的 Landsraad 面板现在用一条横条显示服务器玩家在各家族之间的分布，左边绿色是 Atreides，中间白色是中立，右边红色是 Harkonnen，并显示各自的人数和占比。Console 的玩家列表不会说明玩家加入了哪个家族，所以每个角色按阵营声望更高的家族计数；没有声望或两边相同则为中立。所有人共用一次统计，最多每 15 分钟刷新一次。机器人新的 `/factions` 从 `GET /api/v1/bot/factions` 读取相同的数字。

### 升级说明

- 在 Pterodactyl 上，请手动导入一次 2.0.20 的 egg（Admin → Nests → egg → Update Egg），让新的管理员登录设置出现，然后填写它们。之后从更新后的下次服务器重启开始，egg 会自动跟随每个版本。

## [2.0.19] - 2026-12-06

### 新功能

- **更简洁的导航栏**：顶部栏从 11 个入口减少到 8 个：**首页**、**门户**、**资产**、**世界**、**社区**、**排行榜**、**赌场**和**个人**。**资产**包含你的基地（领地、维护、储存、3D 预览）和车队；**世界**包含所有实时地图（包括 Polar Sink），以及市场和基地市场；**社区**分为公会、聊天与帮助、活动与赛季、新闻与状态；Solaris、地下城、PvP 和游戏时长排行榜以及名人堂有了自己的**排行榜**菜单；**个人**现在以你的角色和进度开头。每个页面仍然只需从导航栏点击一次，每个菜单的宽度只取决于它的分组，页面也有了各自的图标，更容易区分。在手机上，菜单把每个分区折叠成一行，点一下即可展开，你当前所在页面的分区会默认展开。已翻译成仪表板支持的所有语言。

## [2.0.18] - 2026-12-05

### 新功能

- **PvP 排行榜**：社区下新增 **PvP** 页面，根据游戏控制台记录的战斗历史（与角色页面数字相同），先按 PvP 击杀数、再按死亡数最少为玩家排名，并显示每位玩家的死亡数和 K/D 比。只计算玩家之间的战斗，因此死于风暴、沙虫或坠落从不计入，从未参加过 PvP 战斗的玩家不会列出。页面还会显示最近的玩家击杀，以及控制台从何时开始记录。每分钟一次的共享读取服务所有访客。机器人新的 `/leaderboard pvp` 和实时 PvP 帖子使用同一排名。已翻译为仪表板的所有语言。
- **名人堂**：社区下新增 **名人堂** 页面，展示最近八周每周 Solaris 竞赛和地下城竞赛的领奖台，以及每周夺冠次数最多的角色。它读取已保存的每周结果，不会给游戏服务器增加负担。机器人新的 `/leaderboard halloffame` 使用相同的结果。
- **在排行榜中查找玩家**：**PvP** 和 **游戏时长** 页面新增了搜索框。输入角色名的一部分即可只显示匹配的行，并保留真实排名；不区分大小写和重音，结果是可以分享的链接。
- **通过 RSS 获取发布说明**：更新日志现在有 **RSS 订阅** 链接，仪表板和机器人各有一个订阅（`/changelog/feed.xml` 和 `/changelog/feed.xml?project=bot`），方便订阅阅读器和 Discord 订阅机器人关注新版本。
- **为赌场存入 Solaris 更简单**：钱包的 **存入与取出** 区域现在会在开始前检查一切。它显示你的游戏角色是否已绑定、你是否已退出游戏（带有 **再次检查** 按钮），以及你的角色和赌场钱包各有多少 Solaris。存入和取出变成了两个大按钮，快捷金额（1,000、10,000、100,000 和 **全部**）一点即填，超过你所拥有的金额会在确认前被提示。赌场大厅有一个 **存入 Solaris** 按钮，可直接前往。

## [2.0.17] - 2026-12-04

### 新功能

- **游戏时长排行榜**：社区下新增**游戏时长**页面，按总游戏时长（与角色页面显示的数值相同）为所有角色排名，每页五十个，与 Solaris 和地下城排行榜并列。它每五分钟从 Console 刷新一次，所有访客共享同一份数据，因此打开它不会给游戏服务器带来额外负担。机器人新的 `/leaderboard playtime` 和实时游戏时长帖子使用同一排名。已翻译为仪表板的所有语言。

## [2.0.16] - 2026-12-04

### 新功能

- **每周 Solaris 竞赛每 30 秒检查一次玩家**：所有在游戏中的人，其 Solaris 会在每 10 分钟一次的完整更新之间每 30 秒重新读取一次，因此**本周**排名和 Solaris 排行榜能跟上在线玩家赚到的钱。银行中的 Solaris 与随身携带或存放在基地的硬币完全一样计入，每周表格现在还会在增长额旁边显示每个角色在银行、身上和基地仓库中各有多少。一时读取不到的角色现在会保留名次，而不是从本周中消失。`SOLARIS_LIVE_SECONDS` 用于调整频率（至少 30），设为 `0` 则关闭；只读取在线角色，因此开销取决于有多少人在玩。
- **更多角色数据**：角色页面新增**生存**面板，显示生命值、水分、香料成瘾、热衰竭（带**中暑**标记），以及在游戏开始保存后显示的游戏更新 1.6.0 寒冷条及其冻伤阶段。新的**战斗与活动**面板会根据 Console 记录的战斗历史显示你的 PvP 击杀数、PvP 死亡数和 K/D 比、地下城通关次数、总游戏时长以及你携带的加工冰。
- **深漠以 2D 打开并记住地形**：深漠地图现在默认打开平面地图，它比 3D 场景出现得快得多（**3D 地图**按钮仍然一键可达）。地形绘制过一次后，浏览器会为当前的 Coriolis 布局保存一张地形图片，下次访问时立即显示，同时在下面加载实时地形。地形文件本身现在也会保存在浏览器中，直到某个版本更改它们为止，而不是每小时重新下载。
- **手机上的深漠地形**：在图形芯片不支持桌面纹理格式的手机和平板上，深漠平面地形现在可以正常绘制，不再因 "EXT_texture_compression_bptc is not available" 而失败。这些设备会下载未压缩的相同纹理（仅一次，多约 3 MB）。

### 修复

- **更清楚的公会聊天错误**：当消息代理拒绝一条公会聊天消息时（通常是因为仪表板的代理用户还没有 `chat.guild.*` 的写入权限），日志现在会直接说明并指出公会频道，例如 `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`。以前它会归咎于毫不相关的 "checking chat.map"。消息也会立即显示为**失败**而不是"未知"，并且不会再连续三次发送给已经拒绝的代理。
- **公会聊天会说明消息为何没有送达任何人**：当公会中没有任何成员在游戏中在线时，因为没有人在监听该公会的频道，RabbitMQ 会退回公会聊天消息。仪表板现在会提示"公会中没有人在游戏中在线，无法接收"，而不是简单的"无法发送"，并记录到日志；重启后的第一条公会消息会稍等连接，而不是直接失败。
- **更安静的控制台**：更新监督程序不再在每次检查时记录 "Up to date"。它只在仪表板启动时说一次，之后只在版本变化后再说；发现的更新、安装和失败的检查仍会显示。机器人每分钟读取一次的提醒源也不再每五分钟打印一行 `GET /api/v1/bot/reminders → 200`；该行在 `LOG_LEVEL=DEBUG` 下显示，失败的请求仍会记录警告。
- **所有页面都更快**：打开实时地图时，仪表板服务器会把每张地图图片和每个地形文件都转换成文本来计算缓存标签，每个文件会让整个服务器卡住约四分之一秒。一个人打开深漠，其他所有页面都要被拖慢好几秒。现在文件按原样发送，已经有该文件的浏览器会收到快速的"未修改"响应，而不是整个文件。
- **地图小了很多**：适配窗口的 Hagga Basin 或深漠地图现在只加载一张 0.5 MB 的图片，而不是总计 23 MB 的四张地图图块；全分辨率图块只在放大到需要时才加载，并且绝不会在已绘制的深漠地形后面加载。3D 场景也使用这张小图片。首次访问深漠从约 33 MB 降到约 10 MB，之后的访问直接来自浏览器缓存。
- **更轻的字体**：网站的两种字体现在以压缩格式（WOFF2）发送，首次访问时为 260 KB，而不是 830 KB。
- **不再等待 Discord**：每 30 分钟会向 Discord 重新验证一次你的登录。只要你的会话仍远在宽限期内，页面现在最多等待 1.5 秒，然后继续加载，而不是 Discord 要多久就等多久。门户的世界概况也会在加载新数据时先显示上一次的读数，而不是每 30 秒让访客等待一次。

## [2.0.15] - 2026-12-04

### 新功能

- **实时聊天中的公会聊天**：关联了角色的成员现在可以在实时聊天选择器中看到自己公会的聊天，名为 **公会聊天 · <公会名称>**。你可以像地图聊天一样带着历史、搜索和静音查看公会在游戏中的发言，也可以回复：你的消息会发送给游戏中的全体公会成员。游戏中公会聊天和队伍聊天是同一个频道，所以两者都涵盖。只有公会成员才能看到其聊天：控制面板会在 Console 的公会名单中核对你的角色，聊天打开期间每分钟重新核对，无法核对时不显示任何内容。默认关闭：设置 `CHAT_GUILD_ENABLED=true`。代理用户需要 `chat.intercept` 的读取权限和 `chat.guild.*` 的写入权限（见实时聊天指南）。至此路线图第 #27 项完成。
- **页眉中的版本号**：Arrakis Control 标志旁的小徽章现在显示你正在运行的控制面板版本，例如 **v2.0.15**，而不只是"V2"，让你一眼看出更新是否已到。将指针悬停其上可看到"控制面板版本"和版本号。
- **面向 Discord 的已翻译版本说明**：更新日志 API 接受 `?lang=`（任意控制面板语言），并在英文说明旁返回每个版本的已翻译说明，让机器人在更新日志帖子上的 **翻译** 按钮能以成员自己的语言显示说明。译文位于 `docs/changelog/translations/<language>/bot.md` 和 `dashboard.md`，格式与英文说明相同。与英文说明不再逐条对应的译文会被略过，直到更新为止；不带 `?lang=` 时，API 的回应与以前完全相同。
- **加入我们的 Discord**：首页和登录页现在附有社区 Discord 链接 [discord.gg/crimsonskies](https://discord.gg/crimsonskies)，当你因尚未加入服务器而被拒绝登录时，提示消息会直接链接到邀请。`DISCORD_INVITE_URL` 可更改链接（`discord.gg` 或 `discord.com/invite` 地址），设为 `off` 则隐藏。

## [2.0.14] - 2026-12-03

### 新功能

- **圣诞降临日历**：社区下新增 **降临日历** 页面，共有 25 扇小门，从 12 月 1 日到圣诞节每天一扇，每扇门后都有一件免费游戏物品，从开头的水杯和治疗包，到塑钢锭、平安夜的香料酒，以及圣诞节当天的 **The Emperor's Wings Mk6**。每天美国东部时间午夜 12 点开启一扇新门，并显示下一扇门的倒计时，错过的门会一直开放到 12 月底。随时都可以点 **领取礼物**，游戏中也可以：物品会在你退出游戏后一两分钟内加到你关联的角色上。每位玩家每扇门一份礼物。
- **圣诞装饰**：从 12 月 1 日到元旦，顶部栏会挂上一串闪烁的彩灯，并带上一些红色和绿色。当设备要求减少动态效果时，彩灯保持静止。
- **新增 10 种语言**：除英语、德语和法语外，现在还可以在页脚的语言菜单中选择中文（简体或繁体）、意大利语、日语、韩语、波兰语、葡萄牙语（巴西）、俄语、西班牙语或土耳其语。所有页面、菜单和登录页都已翻译，日期和数字也会按你的语言显示。首次访问时，如果浏览器语言在其中，控制面板会自动选用。Discord 的更多语言将在后续版本中加入。
- **Polar Sink 地图**：游戏更新 1.6.0 的冰封南方在"地图"下有了自己的实时地图，包含该关卡的地图图像、**冰架** 图层（关闭后可看到冰下内容），以及 **区域** 冰盖、极地苔原和沙卡德的租界。极地洞穴、Facility 地下城、热源以及新资源冰川冰、回收塑料和辐射零件都以游戏图标显示。这是平面地图；3D 视图仍只用于 Hagga Basin 和深漠。
- **1.6.0 物品图片**：新增游戏更新 1.6.0 的 408 张物品图片，并更新了 49 张美术有变化的现有图片，让仓库、载具和市场都能显示新装备。
- **更清晰的深漠地形**：深漠平面地图改用更新的渲染器绘制。岩石使用游戏自己的纹理上色、用游戏自己的法线打光，悬崖裂缝已闭合，护盾墙和地图边缘外的沙地也会绘制，小块区域加载更快。新的 **等高线** 图层标出高度变化，这些仅靠阴影从正上方是看不出来的。
- **更快的自动更新**：更新监督程序现在每 2 分钟检查一次 GitHub（`AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`；在新设置未设定时，旧设置仍然有效）。没有 `AUTO_UPDATE_GITHUB_TOKEN` 时最多每 5 分钟检查一次，因为 GitHub 每台服务器每小时只允许 60 次匿名请求；有令牌时，未变化的响应不计成本。达到 GitHub 速率限制时，它会等到 GitHub 的重置时间，而不是再次请求。使用 `/api/v2/updates/github` 上的发布 Webhook 时，新版本现在约 10 秒即可安装，而不是 30 秒。
- **更新支持 Pterodactyl 面板**：有了 `PTERODACTYL_URL` 和应用 API 密钥（`PTERODACTYL_APPLICATION_KEY`，Servers 读写权限），监督程序会让服务器的启动命令和 Docker 镜像与所安装的每个版本的 egg 保持一致，其他设置一概不动。有了客户端 API 密钥（`PTERODACTYL_CLIENT_KEY`），它还会重启服务器一次让更改生效。由于 Pterodactyl 无法通过 API 编辑 egg，新版 egg 增加的变量会在控制台中列出。控制面板本身永远看不到这些密钥。

### 修复

- **深漠分区正确了**：分区网格和每个分区标签现在使用游戏自身绘制的格子（约 269,650 × 269,217 单位）。旧的 250,000 单位正方形会把离中心稍远的东西放进错误的分区，地图、远征和路点链接中都是如此。
- **载具只显示在自己的地图上**：每张地图现在只显示记录中注明该地图的载具，深漠里的载具不会再出现在 Hagga Basin 上。
- **新的标记类型有自己的图例行**：地图图例会列出当前读取中的每种标记，包括游戏日后新增的类型，而不只是已知的类型。

### 升级说明

- 降临日历与赛季奖励一样通过 Console 发放物品，因此需要拥有玩家写入权限的 `DUNE_API_KEY`。没有它时，领取记录会保留，配置好发放后物品就会送达。`ADVENT_CALENDAR=false` 可关闭日历，`HOLIDAY_THEME`（`auto`、`on` 或 `off`）控制圣诞装饰。
- Polar Sink 需要支持游戏更新 1.6.0 的 Console。较旧的 Console 会在该页面显示"Polar Sink needs a Console updated for game update 1.6.0"，其他一切不变。位置数据来自 1.6.0 测试客户端，仍需在真正的 1.6.0 服务器上确认。
- 新地形与以前一样需要支持 WebGL2 和 BC7 纹理的浏览器，否则会显示平面地图图像。它首次下载约 12 MB 并缓存，科里奥利重置时只需重新下载约 0.25 MB。
- 控制面板的 egg 现在使用 `ghcr.io/ptero-eggs/yolks:nodejs_22` 镜像（Node.js 22，来自持续维护的 Pterodactyl eggs 项目），取代 `ghcr.io/pterodactyl/yolks:nodejs_22`。请导入新的 egg；使用旧镜像的服务器仍可运行，配置了面板集成时，监督程序会将其切换并重启一次。否则请在服务器的 Startup 标签页中更改镜像。
- 要启用每 2 分钟的更新检查，请导入两个应用的新 egg（它用 `AUTO_UPDATE_INTERVAL_MINUTES` 取代 `AUTO_UPDATE_INTERVAL_HOURS`），并设置 `AUTO_UPDATE_GITHUB_TOKEN`（不带任何权限的 fine-grained 令牌即可）。新的监督程序会在本次更新后的下一次重启时开始运行。

## [2.0.13] - 2026-12-02

### 新功能

- **带奖品的每周地下城竞赛**：地下城排行榜新增 **本周** 标签页。本周内（周一到下周一，UTC）你通关的每个地下城，不论难度，都会为队伍中的每个角色计一次通关。次数最多者获胜，次数相同时先达到者排名更高。上周获胜者会连同奖品一起显示，奖品以 Solaris 发放。用 `DUNGEON_WEEKLY_PRIZES` 设置金额，例如 `500000,250000,100000`。
- **基地里的硬币也计入**：Solaris 排行榜现在会把你所拥有基地中存放的 Solaris 硬币加入总额，显示在新的 **基地中** 一栏。在口袋和基地之间转移硬币不再算作每周的收益或损失。共同拥有的基地只计入其所有者，因此不会重复计算。

### 修复

- **每周奖品自动发放**：获胜者不必再找 **领取奖品** 按钮。每周结束后，每位获胜者的全部奖品会在其下次退出游戏时存入银行，通常在一两分钟内。上周获胜者现在会显示每份奖品是 **已发放**、**离线时发放** 还是 **核对中**。获胜者旁边的数字（例如 +1,624）是其当周赚取的金额，而不是发放给他们的金额。

### 升级说明

- 以往各周从未领取的奖品（最多追溯八周）会在更新后、每位获胜者离线时自动发放。发放仍需拥有玩家写入权限的 `DUNE_API_KEY`。
- `DUNGEON_WEEKLY_PRIZES` 是新设置，默认为空（仅排名）。更新后的第一次地下城读取只标记计数的起点，因此更新前的通关不计入。
- Solaris 排行榜现在会读取每个角色拥有的基地，因此更新后的第一次刷新会稍慢一些。基地存储开始计入不会改变任何人的每周收益。
