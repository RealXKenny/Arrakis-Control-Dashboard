# Arrakis Control Dashboard 릴리스 노트 (한국어)

<!-- docs/changelog/dashboard.md 번역입니다. 원문과 같은 섹션, 같은 항목 수여야 하며, 다르면 이 번역은 쓰이지 않습니다. -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **눈**: 눈송이가 이제 여섯 갈래의 진짜 눈 결정처럼 보입니다.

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

### 새 기능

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
- **Discord에서 은행 내역**: `/bank history`로 지난 입금과 출금을 한 페이지에 10건씩 봅니다. 봇 3.0.1이 필요합니다.
- **Discord에서 내 현상금**: `/bounty mine`으로 내가 건 현상금과 종료된 현상금의 결과를 봅니다. 봇 3.0.1이 필요합니다.
- **Discord 결투**: `/duel`은 두 멤버가 플레이어 은행에서 같은 금액을 걸고 동전 던지기나 주사위로 승부합니다. 수수료는 없습니다. 봇 3.0.1, 은행, 솔라리 플레이가 필요합니다.
- **일일 시장 보고서**: 봇이 하루에 한 번 가격이 가장 많이 오르고 내린 품목을 게시할 수 있습니다. 봇 3.0.1이 필요합니다.
- **사이트의 크리스마스 꾸밈 추가**: 구석의 불 켜진 전나무, 가끔 지나가는 산타의 썰매, 사이드바 이름의 모자, 포털의 카운트다운.

### 수정 사항

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **번역된 3.0.0 노트의 봇 버전 수정**: 출시된 적 없는 버전을 요구했으며, 이제 봇 3.0.0으로 표시합니다.
- **보상 받기가 게임 서버 무응답을 알려줌**: "Internal server error" 대신 더 오래 기다린 뒤 아무것도 보내지 않았다고 알려줘요.
- **정확한 시즌 페이지**: 받은 보상 수가 받을 수 있는 보상과 일치하고, 안내 문구와 날짜가 바르게 보이며, 기록에서 시작 전 시즌을 빼요.
- **초기화가 뉴욕 시간 기준으로**: 일일·주간 한도, 레이스, 연속 기록, 마감이 00:00 UTC 대신 뉴욕 시간 자정에 바뀌어요.
- **내 시간대로 표시**: UTC를 보여 주던 페이지가 이제 현지 시간을, 서버가 쓰는 곳은 뉴욕 시간을 사용해요.
- **'프로젝트 후원' 버튼**: 상단 바의 보라색 버튼이 Ko-fi 페이지를 열어요.

## [3.0.0] - 2026-12-21

### 새 기능

- **Discord에서 회원에게 송금**: `/bank pay`로 내 은행의 Solaris를 연동된 다른 회원에게 보냅니다. 메모는 선택이며 큰 금액은 확인을 요청합니다. 봇 3.0.0이 필요합니다.
- **코리올리 폭풍 지도 표시**: 폭풍이 형성 중이거나 절정일 때 Deep Desert 실시간 지도에 단계와 초기화까지의 카운트다운이 표시됩니다.
- **XP 부스트 및 레벨 역할**: 관리자는 Discord 봇 페이지에서 XP 2배를 예약하고 레벨별 역할을 지정합니다. 봇 3.0.0이 필요합니다.

## [2.1.1] - 2026-12-16

### 새 기능

- **길드 권한 및 은행 관리**: 길드장은 Officer 또는 Member에게 은행, 프로젝트, 모집, 이벤트 관리 권한을 위임할 수 있습니다. 일일 출금 한도와 초과 시 다른 관리자의 승인, 공동 Solaris 저축 목표도 설정할 수 있습니다.
- **실시간 지도 도구**: 온라인 플레이어를 찾고 따라가며, 선택적으로 길드와 위치를 공유하고, 키보드로 지도를 조작하고, 경로와 거리를 측정해 링크로 공유할 수 있습니다.
- **실시간 지도 레이어 확장**: 스태프가 이름 있는 장소를 추가하고, 자원 히트맵에서 자원이 발견된 곳을 확인할 수 있습니다. **Spice by sector**는 현재 및 이전 8회의 초기화 주기 데이터를 보여줍니다.
- **접근성과 모바일 탐색**: 고대비 테마, 스크린 리더용 순위표 정렬 안내, 휴대폰 탭 바, 12개 언어로 번역된 15단계 첫 방문 안내를 추가했습니다.
- **카지노 제어 및 커뮤니티 잭팟**: 일일 베팅 한도, 한도 상향 대기 시간, 휴식 기능을 제공합니다. 선택형 주간 잭팟에는 라운드별 설정 비율이 적립됩니다.
- **커뮤니티 이벤트 확장**: 길드 작전을 커뮤니티 캘린더에 표시할 수 있고 Discord에서 출석 확인이 가능합니다. 투표, 결과 페이지, 캘린더 링크, 주간·월간 반복 이벤트도 지원합니다.
- **은행·시장·현상금 기록 확장**: 개인 및 길드 은행 활동을 CSV로 내보내고, 30일 가격과 7일 평균을 확인하고, 제작 비용을 비교할 수 있습니다. 종료된 현상금과 환불도 확인 가능합니다.
- **계정 보호 강화**: 새 브라우저에서 로그인하면 받은 편지함에 알림을 보냅니다. 2단계 인증을 사용하는 스태프는 추가 확인에 패스키를 사용할 수 있습니다.
- **알림 제어**: 조용한 시간에는 긴급하지 않은 기기 알림과 선택적 Discord DM을 보류했다가 현지 시간이 끝나면 전달합니다. iPhone 푸시 설정 안내와 앱 아이콘도 추가했습니다.
- **모더레이션 현황 개선**: 멤버 기록에 Discord 경고와 해제가 표시됩니다. 모더레이터는 신고 추이를 확인하고 관리자는 Health에서 CSP 보고서 그룹을 볼 수 있습니다.
- **Discord에서 더 많은 대시보드 기능 사용**: 봇 명령에서 거래, 현상금 지급, 로그인 연속 기록, 길드 요약, 시장 감시, 본인 위치, 계정 언어, 시즌 패스 진행 상황을 사용할 수 있습니다. 종료된 티켓 기록은 대시보드에서 안전하게 확인합니다.
- **언어 및 번역 참여 확대**: 스태프 페이지가 선택한 언어로 표시되고, 멤버는 번역을 제안해 관리자의 검토를 받을 수 있습니다.
- **은행 아이템 경매**: 은행 아이템을 기간제 경매에 올려 다른 멤버와 입찰로 경쟁하고, 종료 시 최고가 입찰이 자동으로 정산됩니다.
- **길드 순위표**: 이제 길드는 멤버들의 합산 Solaris, 플레이 시간, PvP 처치, 던전 클리어 횟수로 순위가 매겨지며, 새 길드 순위표 탭에서 주간 및 전체 기간 순위를 볼 수 있습니다.
- **개인 캘린더 피드**: 본인이 참가하거나 대기 중인 이벤트만 모은 비공개 링크를 원하는 캘린더 앱에서 구독할 수 있습니다.
- **서비스 상태 인시던트**: 스태프는 진행 중인 서비스 장애를 게시하고 업데이트할 수 있으며, 해결될 때까지 상태 카드 위에 표시됩니다.
- **저장된 실시간 지도 레이어 세트**: 지도 레이어 조합을 이름으로 저장하고 클릭 한 번으로 복원할 수 있습니다.
- **감사 로그 필터 및 CSV 내보내기**: 관리자는 감사 로그를 날짜, 작업자, 결과로 필터링하고 필터링된 결과를 CSV로 다운로드할 수 있습니다.
- **Discord 공지 예약**: 스태프는 봇 공지를 즉시 보내는 대신 미래 시점에 자동으로 게시되도록 예약할 수 있습니다.
- **경제 개요**: 관리자는 30일간 추가·제거된 Solaris와 순 유통량을 출처별로 확인할 수 있습니다.
- **실행 취소 가능한 봇 설정 기록**: 봇 모듈 일시정지와 채널/역할 설정 변경이 이전 값과 함께 기록되며, 설정 탭에서 실행을 취소할 수 있습니다.

### 개선 사항

- **초기 로딩 속도 향상**: Portal은 당장 필요하지 않은 코드를 나중에 불러와 초기 JavaScript를 약 44% 줄입니다.
- **더 가벼운 지도와 분산된 읽기**: 지원 브라우저에 더 작은 AVIF/WebP 지도를 제공하고 순위표 Console 요청을 시간에 분산합니다.
- **Discord 봇 상태 지표**: 관리자는 최근 30일의 명령 사용량과 최근 한 시간의 응답 시간을 확인할 수 있습니다.
- **브라우저 테스트 확대**: Playwright 주요 테스트를 Chromium, Firefox, WebKit에서 실행하며 설치 제한 시간으로 CI 정체를 방지합니다.
- **Console 및 봇 API 테스트 강화**: Console 각 경로의 예제 응답과 커버리지 검사를 추가했습니다. 봇 API 계약 테스트는 코드를 체크아웃하지 않고 대응하는 봇 PR을 검증합니다.
- **라이브 채팅에 Discord 메시지가 없는 이유 표시**: Discord 봇과 대시보드가 같은 채팅 페르소나를 공유하고 `CHAT_DISCORD_BOT_FUNCOM_ID`가 설정되지 않았거나 다른 ID를 지정하면, Discord 메시지는 게임에는 도착했지만 라이브 채팅에는 나타나지 않았습니다. Chat Bridge는 대시보드의 자체 메시지와 동일하게 이를 “에코”로 집계했습니다. 이제 **확인되지 않은 Discord 릴레이**로 집계되며 Chat Bridge가 이를 표시하는 설정과 함께 한 번 경고합니다. 이전과 같이 설정된 봇 ID의 릴레이만 표시됩니다.
- **라이브 채팅 문제 해결 안내**: 라이브 채팅 안내는 이제 플레이어가 메시지를 받았는지와 관계없이 **Sent**가 RabbitMQ가 메시지를 승인했음을 의미한다고 설명합니다. 게임 서버 초기화 후 채팅 페르소나를 복구하는 봇 안내 단계도 안내합니다.
- **Redis 메모리 경고**: 서비스 상태 페이지는 Redis 노드가 메모리 한도의 80%를 넘으면 경고를 표시하며, 데이터베이스 뷰어는 가장 빠르게 증가하는 키 그룹을 보여줍니다.

### 수정 사항

- **Console 저장소 예제**: 기록된 Console 응답에서 저장량이 잘못 0/0으로 표시되는 문제를 찾아 수정했습니다.
- **Discord 이벤트 캘린더 링크 제한**: 긴 이벤트 설명이 캘린더 링크를 Discord 버튼 URL 제한인 512자를 넘겨 게시를 막지 않습니다.

### 업그레이드 안내

- 대시보드는 Pterodactyl egg 및 CI와 맞춰 `package.json`에서 Node.js 22 이상을 명시합니다. 자동 업데이터는 이전 Node.js에 릴리스가 설치되지 않도록 합니다. egg의 표준 Node.js 22 이미지는 영향을 받지 않습니다.
- 일부 Discord 연동 기능에는 Arrakis Control Bot 2.1.1 이상이 필요합니다. 이전 봇도 계속 작동하지만 해당 명령과 보고 기능은 제공하지 않습니다.
- 주간 카지노 잭팟은 기본적으로 꺼져 있습니다. 카지노, 은행, 현상금, 포커 스위치는 관리자가 제어하며, 기능을 꺼도 이미 진행 중인 정산은 중단되지 않습니다.

## [2.1.0] - 2026-12-15

### 개선

- **라이브 채팅이 Discord 메시지가 보이지 않는 이유를 알려 줍니다**: Discord 봇과 대시보드가 하나의 채팅 페르소나를 공유하고 `CHAT_DISCORD_BOT_FUNCOM_ID`가 설정되지 않았거나 다른 ID를 가리키면, Discord에서 온 메시지가 게임에는 도착해도 라이브 채팅에는 나타나지 않았고 Chat Bridge 로그는 대시보드 자체 메시지와 똑같이 "에코"로 집계했습니다. 이제 이런 메시지는 **unverified Discord relays**로 집계되며, Chat Bridge가 이를 표시하는 설정을 알려 주는 경고를 한 번 보냅니다. 이전과 같이 설정된 봇 ID의 릴레이만 표시됩니다.
- **라이브 채팅 문제 해결**: 라이브 채팅 가이드에서 **Sent**는 플레이어가 받지 못했더라도 RabbitMQ가 메시지를 받아들였다는 뜻임을 설명하고, 게임 서버 초기화 후 채팅 페르소나를 복구하는 봇 가이드의 단계를 안내합니다.

### 업그레이드 참고

- 대시보드는 이제 `package.json`에 Node.js 22 이상을 명시하여 Pterodactyl egg 및 CI와 맞춥니다. 자동 업데이터는 이전 Node.js에는 릴리스를 설치하지 않으며, egg의 표준 Node.js 22 이미지는 영향을 받지 않습니다.

## [2.0.40] - 2026-12-14

### 새 기능

- **포털에서 Discord 봇 운영**: 관리자에게 Admin 아래 새 **Discord bot** 페이지가 생겼습니다. 봇의 온라인 여부, 버전, Discord 연결, 데이터베이스, 게임 채팅 브리지, 음악 플레이어, 메모리를 보여 주고, 모듈마다(챗봇, 티켓 도우미, 커뮤니티 XP, 제안 도우미, 음악 요청 채널, 허니팟) 스위치가 있습니다. 모듈을 일시 중지하면 재시작 없이 15초 안에 멈추고, 설정과 데이터는 그대로 남으며, 대시보드가 내려가도 봇이 그 상태를 유지합니다. 모든 변경에는 관리자 추가 인증이 필요하고 감사 로그에 기록됩니다.
- **Discord 봇의 패널, 공지, 채널 설정**: **Discord bot** 페이지에 **Panels**, **Announcements**, **Settings** 탭이 생겼습니다. 오래되었거나 삭제된 봇 패널을 하나씩(또는 전부) 새로 고치고, 공지를 작성해 채널과 선택적으로 멘션할 역할을 고르고, 봇이 글을 올릴 곳과 사용할 역할을 ID를 복사하는 대신 서버의 채널과 역할 목록에서 고를 수 있습니다. 봇은 각 작업을 15초 안에 받아 한 번 실행하고, **Recent jobs** 목록에 결과가 표시됩니다. 채널과 역할 선택은 봇이 다음에 시작할 때 적용되며, 재시작이 필요하면 페이지에 표시되고 소유자에게는 **Restart the bot** 버튼이 있습니다. **Default**는 봇 자체 설정의 값으로 되돌립니다. 스태프 역할은 봇 설정에서만 바꿀 수 있고, 역할 설정이 관리자나 모더레이션 권한이 있는 역할을 가리킬 수는 없습니다. Discord 봇 2.0.31이 필요합니다.
- **Discord에서 Ko-fi 후원자에게 감사 인사**: 이제 대시보드가 Ko-fi의 결제 webhook을 받습니다. Ko-fi의 모든 팁, 멤버십, 커미션, 상점 주문이 Discord 봇에 전달되고, 봇은 약 1분 안에 채널에서 후원자에게 감사 인사를 올립니다. 결제를 공개로 한 경우 이름과 메시지도 함께 올립니다. 비공개 결제에는 익명으로 감사 인사를 하며, 후원자의 이메일과 주소는 저장하지 않습니다.
- **서비스 약관과 개인정보 처리방침**: 새 공개 페이지 두 개, `/terms`의 **Terms of Service**와 `/privacy-policy`의 **Privacy Policy**가 대시보드와 Discord 봇을 모두 다룹니다. Arrakis Control 이용 규칙, 대시보드와 봇이 무엇을 왜 저장하는지, 그 밖에 누가 데이터를 받는지, 얼마나 보관하는지, 그리고 사용할 수 있는 관리 수단(개인 데이터 내보내기와 삭제, 개인정보 센터, 모든 기기에서 로그아웃, 봇의 `/chat optout`)을 설명합니다. 문의는 support@crimson-skies.org 또는 Discord 지원 티켓으로 하며, 약관은 웨스트버지니아주 법을 따릅니다. 두 페이지 모두 로그인 없이 열리므로 봇의 Discord 앱 소개 페이지에서 링크할 수 있고, 이제 모든 페이지 하단에 링크가 있습니다.

### 수정

- **Ko-fi 버튼이 더 이상 사이드바 아래쪽을 가리지 않습니다**: 떠 있는 **Support me** 버튼이 스태프용 **Owner** 같은 사이드바의 마지막 링크 위에 놓여 있었습니다. 이제 사이드바가 아래 모서리를 비워 두므로 마지막 링크를 언제든 버튼 위로 스크롤할 수 있고, 사이드바가 없는 페이지에서는 하단이 같은 만큼 공간을 남깁니다.

### 업그레이드 참고

- 모듈 스위치에는 봇 2.0.31 이상이 필요합니다. 이전 봇은 모든 모듈을 계속 실행하고, 페이지에는 아직 스위치를 읽지 않는다고 표시됩니다.
- 새 설정 `KOFI_VERIFICATION_TOKEN`(비워 두면 webhook이 꺼집니다). Ko-fi에서 **More > API > Webhooks**를 열고 Webhook URL을 `https://<your dashboard>/api/v2/support/kofi`로 설정한 뒤 검증 토큰을 이 설정에 복사하세요. 감사 글은 봇 2.0.31부터 봇이 올립니다(`DONATION_ANNOUNCE_CHANNEL_ID`). Startup 탭에서 설정을 보려면 Pterodactyl에서 2.0.40 egg를 다시 가져오세요. `docs/features/kofi-donations.md`를 참고하세요.
- 봇의 Discord 앱 소개 페이지에 링크를 표시하려면 Discord Developer Portal에서 봇의 애플리케이션을 고르고 **General Information**에서 **Terms of Service URL**을 `<APP_URL>/terms`로, **Privacy Policy URL**을 `<APP_URL>/privacy-policy`로 설정하세요.

## [2.0.39] - 2026-12-13

### 새 기능

- **Ko-fi로 커뮤니티 후원**: 이제 모든 페이지의 아래 모서리에 떠 있는 **Support me** 버튼이 있습니다. 작은 Ko-fi 패널이 열려 대시보드를 떠나지 않고 팁을 남길 수 있습니다. Discord의 포커 Activity 안에는 나타나지 않습니다.
- **Discord에서 기지 가져오기**: 봇의 새 **Import Base** 패널은 기지 다운로드나 기지 백업을 **Base Backups** 페이지와 같은 방식으로 연결된 캐릭터에 바로 보냅니다. 대시보드가 같은 학습된 조각과 규칙으로 변환하고, 보관함은 빈 채로 돌아오며, 웹사이트와 Discord가 하루 세 번의 가져오기를 함께 씁니다.

### 업그레이드 참고

- 새 설정 `KOFI_WIDGET`(기본값 `realxkenny`): 버튼이 여는 Ko-fi 페이지이며, `off`로 버튼을 없앱니다. 켜져 있는 동안 사이트의 보안 정책은 Ko-fi의 스크립트, 이미지, 후원 패널(`storage.ko-fi.com`, `ko-fi.com`)도 허용하고, `off`이면 전혀 허용하지 않습니다. Startup 탭에서 설정을 보려면 Pterodactyl에서 2.0.39 egg를 다시 가져오세요. 그러지 않아도 기본값이 적용됩니다.

## [2.0.38] - 2026-12-13

### 개선

- **기지 백업 변환기가 모든 기지를 다운로드합니다**: 자동 학습은 그동안 30분마다 기지 세 개만 내보냈기 때문에 붐비는 서버에서는 대부분의 기지를 한 번도 읽지 못했습니다. 이제 서버의 모든 기지를 다운로드해 조각을 학습하고, 남은 기지가 없을 때까지 몇 분마다 이어 가며, 마지막으로 읽은 지 6시간 뒤에 모든 기지를 다시 다운로드하므로 바뀐 기지와 게임 업데이트도 반영됩니다. 방금 설치한 기지도 다음 실행을 기다리지 않고 몇 분 안에 인식됩니다. 각 기지는 다운로드가 도착하는 즉시 학습되므로 긴 실행 중에도 이미 학습한 내용을 잃지 않습니다.

### 수정

- **이미 학습한 조각인데 "나중에 다시 시도하세요"라고 하지 않습니다**: 기지 다운로드에 변환기가 아직 불러오지 않은 조각이 있으면 서버에서 기지를 읽으러 갔지만, 그 읽기로 새로운 것을 배웠을 때만 변환을 다시 시도했습니다. 직전에(이전 시도나 일정에 의해) 기지를 읽었다면 읽기를 건너뛰고, 모든 조각을 이미 알고 있는데도 변환을 거부했습니다. 이제는 항상 최신 학습 조각으로 다시 시도합니다. 정말 조각이 없을 때는 기지를 읽었는데 그 조각이 없는지(다른 기지의 다운로드이거나 그 뒤로 기지가 바뀜), 아니면 지금 기지를 읽을 수 없었는지 알려 줍니다.

## [2.0.37] - 2026-12-12

### 개선

- **대시보드 업데이트 없이 봇 릴리스 노트 표시**: 새 봇 버전이 출시되면 이제 다음 대시보드 릴리스를 기다리지 않고, 대시보드 저장소에 추가된 지 약 5분 안에 노트가 **Changelog** 페이지에 표시되고 봇이 Discord에서 알립니다. 봇 2.0.29부터는 대시보드의 검사가 통과하면 노트가 자동으로 추가됩니다. 대시보드는 GitHub에서 봇 노트 파일만 읽고, 함께 배포된 것보다 오래된 사본은 보여 주지 않으며, GitHub가 느리거나 닿지 않으면 자체 사본을 씁니다.

### 업그레이드 참고

- 새 설정 `BOT_CHANGELOG_LIVE`(기본값 `true`). 각 대시보드 릴리스에 포함된 봇 노트만 보여 주려면 `false`로 설정하세요. 대시보드는 이 저장소 `main`의 공개 파일 `docs/changelog/bot.md`를 api.github.com에서 최대 5분에 한 번 읽으며, `ROADMAP_GITHUB_TOKEN`이 설정되어 있으면 그것을 씁니다. Startup 탭에서 설정을 보려면 Pterodactyl에서 2.0.37 egg를 다시 가져오세요. 그러지 않아도 기본값이 적용됩니다.

## [2.0.36] - 2026-12-12

### 새 기능

- **크리스마스에 내리는 눈**: 크리스마스 조명이 켜져 있는 동안(동부 시간 12월 1일부터 30일까지) 대시보드의 모든 페이지에 눈이 부드럽게 내립니다. 두 겹으로 살짝 흔들리며 떨어집니다. 방해가 되지 않도록 클릭은 눈을 통과하고, 메뉴와 팝업 아래에 놓이며, 12월 31일 새해 테마로 바뀔 때 조명과 함께 멈춥니다. 기기에서 동작 줄이기를 설정했거나 페이지를 인쇄할 때는 눈이 내리지 않습니다.
- **실시간 지도의 샌드웜 자취**: 이제 샌드웜마다 지난 5분 동안 지나간 자취를 남기고 오래될수록 흐려지므로 어느 쪽으로 가는지 알 수 있습니다. 잠수한 웜은 사라질 때까지 점선 자취를 남깁니다. 웜을 클릭하면 현재 속도와 추적한 거리가 보입니다. 자취는 지도를 연 순간부터 그려지고, 같은 탭에서 지도를 떠났다가 돌아와도 남아 있습니다.
- **샌드웜이 순간이동하지 않고 미끄러지듯 움직입니다**: 웜이 2초마다 뛰는 대신 업데이트 사이에 지도 위를 부드럽게 움직입니다. 동작 줄이기가 켜져 있으면 여전히 단계적으로 움직입니다.
- **Deep Desert 지도의 섹터별 스파이스**: Deep Desert 실시간 지도의 레이어 옆에 새 **Spice by sector** 목록이 생겼습니다. 지금 활성 스파이스 필드가 있는 모든 섹터와 각 섹터의 Large, Medium, Small 필드 수를 가장 풍부한 섹터부터 보여 주며, 지도와 함께 갱신됩니다. 필드 위치는 Console이 해독한 필드 ID에서 나오며 항상 정확하지는 않으므로 목록은 섹터 단위입니다. 봇은 새 Large 필드가 생기면 역할을 멘션할 수 있습니다(봇 2.0.28, `SPICE_ALERT_ROLE_ID`). 봇은 새 `GET /api/v1/bot/spice` 피드(활성 필드 ID, 섹터, 크기만. 포털과 같은 30초 월드 읽기에서)를 읽습니다.
- **페이지가 스스로 갱신됩니다**: PvP, Playtime, Processed Ice, Top base builders, Hall of fame 순위표와 Bases, Vehicles, Character, Storage, Landsraad history, Expeditions는 열려 있는 동안 1분마다, Community calendar와 Community events는 2분마다 데이터를 다시 읽습니다. 포털이 이미 그랬던 것과 같습니다. 페이지를 새로 고치지 않아도 새 숫자가 나타나고, 입력 중이던 내용이나 열어 둔 것은 그대로 남습니다. 백그라운드 탭은 요청을 보내지 않고, 돌아오면 바로 따라잡습니다.
- **플레이어 은행**: **Assets** 아래 새 **Bank** 페이지에서 캐릭터의 Solaris와 아이템을 보관하고 언제든 다시 꺼낼 수 있습니다. Solaris나 배낭의 아이템(스택 일부 또는 전체)을 맡기고 나중에 찾으세요. 장비는 등급, 내구도, 증강을 유지합니다. 그렇지 않으면 게임이 변경을 덮어쓰므로 사용하는 동안 캐릭터는 로그아웃해 있어야 하며, 찾은 아이템은 다음 접속 때 나타납니다. 모든 이동은 게임 서버로 확인되고 두 번 보내지지 않으며, 게임이 확인하지 않은 것은 추측하지 않고 **Solaris transfers**에서 관리자를 기다립니다. 관리자가 켜기 전까지 은행은 꺼져 있습니다.
- **Discord의 은행**: 봇의 `/bank balance`는 보관한 Solaris, 아이템, 최근 이체를 보여 주고, `/bank withdraw`는 로그아웃해 있는 동안 Solaris나 아이템을 캐릭터로 옮깁니다. 검사는 Bank 페이지와 같습니다. 봇 2.0.28이 필요합니다.
- **Discord에서 플레이어 신고**: 멤버는 Discord(봇 2.0.28)에서 티켓 패널이나 멤버 우클릭으로 핵 사용자와 괴롭히는 플레이어를 스태프에게 신고할 수 있습니다. 스태프는 신고된 캐릭터의 기록된 PvP와 함께 그 자리에서 신고를 검토하고, 기록한 판정(조치함, 경고, 규칙 위반 없음, 증거 부족, 중복)은 감사 로그에 **Player report**로 남습니다. 신고에 Discord 멤버가 지정되었다면 Members 페이지의 해당 멤버 기록에도 결과, 스태프 메모, 검토자가 표시됩니다. 판정을 기록해도 누구도 처벌되지 않으며, 차단과 타임아웃은 여전히 별도의 작업입니다.
- **다른 플레이어와 거래**: **Bank** 페이지에 새 **Trade with another player** 패널이 생겼습니다. 은행에서 Solaris와 아이템을 골라 거래를 만들고, 일회용 코드를 상대 플레이어에게 알려 주세요. 상대는 코드를 입력해 제안 내용을 정확히 확인하고 대신 줄 것을 고르며, 내가 상대 쪽을 수락할 때만 거래가 완료됩니다. 제안한 모든 것은 거래가 완료되거나, 취소되거나, 24시간 뒤 만료될 때까지 각 은행에 묶여 있으므로 찾거나 두 번 제안할 수 없고, 수락하기 전까지는 둘 다 물러날 수 있습니다. 거래는 게임을 건드리지 않고 두 은행 사이에서 옮기므로 아무도 로그아웃할 필요가 없고, 두 번 보내지거나 중간에 사라질 일도 없습니다. 거래는 은행 스위치를 따릅니다.
- **길드 은행**: **My Guild** 아래 새 **Bank** 탭이 모든 길드에 Solaris와 아이템을 위한 공동 금고를 줍니다. 멤버는 누구나 자기 은행에서 Solaris나 아이템을 넣을 수 있고, 길드의 Leader와 Officer는 자기 은행으로 꺼낼 수 있습니다. 멤버는 필요한 것을 요청하고, Leader나 Officer가 승인(즉시 멤버의 은행으로 들어갑니다)하거나 이유를 달아 거절합니다. 모든 입금, 출금, 승인된 요청은 누가 무엇을 언제 왜 옮겼는지 적힌 기록에 남으므로 길드 전체가 금고의 행방을 볼 수 있습니다. 길드 은행에서도 장비는 등급, 내구도, 증강을 유지합니다. 은행에 무언가 남아 있는 동안에는 길드를 해산할 수 없습니다. 플레이어 은행과 함께 열리고 닫힙니다.

### 개선

- **화요일 재시작 초기화 카운트다운**: Deep Desert는 일주일에 두 번 초기화되므로 이제 포털의 **Field conditions** 카드는 주간 Deep Desert 초기화 옆에, 두 번째 초기화가 되는 동부 시간 화요일 오전 4:00 서버 재시작까지의 카운트다운도 보여 줍니다.
- **지도의 재시작 카운트다운**: 실시간 지도의 통계 줄에 매일 동부 시간 오전 4:00 다음 서버 재시작까지 흐르는 카운트다운이 Hagga Basin과 Deep Desert 모두에 표시됩니다. 화요일 재시작에서는 Deep Desert도 초기화된다고 알려 줍니다. 봇도 각 재시작 전에 역할을 멘션할 수 있습니다(봇 2.0.28).
- **사운드 설정**: 사운드 패널이 더 넓고 읽기 쉬워졌습니다. 스위치는 켜짐과 꺼짐이 분명히 보이고, 슬라이더는 올릴수록 채워지며, 볼륨 믹서와 딜러 설정은 두 열로 놓이고, 딜러 음성 선택은 대시보드의 나머지 부분과 맞춰졌습니다.
- **Landsraad에서 누가 이기고 있나**: Landsraad 카드에 이번 임기 동안 가장 많은 가문을 얻은 진영과 그 차이를 알려 주는 배너가 보입니다. 다른 진영이 앞서면 저절로 바뀌고, 동률일 때는 동률이라고 표시합니다.
- **Save current settings as activity**가 이제 그 위에 따로 있지 않고 다른 레이아웃 버튼과 함께 **Your portal** 줄에 있습니다.
- **Vehicles**: 차량 사진이 조명된 무대 위에서 커지고, 카드는 차량 수가 홀수여도 빈칸 없이 줄 전체를 채우며, 연료는 탱크 양과 함께 백분율로 표시되고, 기본 이름 그대로인 차량은 아래에 이름을 반복하지 않으며, 소유자는 **Plan a task** 옆에 놓입니다. 페이지 머리글은 차량 수, 평균 상태, 연료가 부족한 차량 수로 전체를 요약합니다.
- **명령 팔레트**: Ctrl+K 팔레트가 화면 위쪽에 큰 검색 칸 하나로 열리고, 목적지를 메뉴 섹션(Assets, World, Community 등)별로 아이콘, 한 줄 설명, 속한 하위 메뉴와 함께 묶습니다. Navigation과 Asset lookup은 제목 옆의 작은 전환에 있고, 이동, 열기, 닫기 키는 도움말 문단 대신 아래쪽에 표시됩니다.
- **알림과 계정 메뉴**: 모든 줄이 같은 아이콘 타일로 시작하고 같은 방식으로 정렬되며, **Character profile**에도 다른 줄처럼 설명이 붙고, 계정 메뉴 맨 위에 로그인한 사람이 표시되며, **Sign out**이 위 줄들과 맞춰졌습니다.
- **Appearance studio**: 테마가 색상 띠 전체가 보이는 카드로 표시되고 넓은 화면에서는 한 줄에 다섯 개씩 놓이며, 라이브러리와 사용자 지정 색상 전환은 세그먼트 컨트롤이 되었고, 적용된 테마에는 체크 표시가 있으며, 패널은 대시보드 전체에서 쓰는 부드러운 둥근 모서리를 씁니다.
- **Server config**: 설정 그룹마다 별도의 카드가 되었고, 카드는 두 열(울트라와이드 화면에서는 세 열)로 페이지를 채웁니다. 각 설정의 값은 이름 바로 옆에 있고, 바뀐 설정은 기본값을 아래에 보여 주며 강조되고, 검색 막대는 표시된 설정 수와 기본값과 다른 설정 수를 보여 줍니다.
- **새 로그인 장면**: 로그인 페이지에 Arrakis Control을 위해 그린 새 배경이 생겼습니다. 두 개의 달이 뜬 사막의 해 질 녘, 지는 해를 등진 바위 첨탑, 빛 속의 오니솝터입니다. 울트라와이드 화면을 가득 채우고 휴대폰에서도 달이 보이게 합니다.
- **공유 봇 API 예제를 매일 검사**: Updater Sync 워크플로가 이제 공유 업데이터와 함께 `tests/fixtures/bot-api/`의 봇 API 계약 예제도 봇 저장소의 사본과 파일 단위로 비교합니다. 매일, 두 폴더 중 하나를 바꾸는 `main` 푸시와 그것을 건드리는 풀 리퀘스트에서 실행되고 사본이 다르면 실패하므로, 대시보드와 봇이 서로 다른 계약으로 각자 계약 테스트를 통과하는 일이 더는 없습니다. 열린 봇 풀 리퀘스트에 같은 사본이 있으면 풀 리퀘스트는 통과합니다. `npm run updater:sync:check`로 같은 검사를 로컬에서 실행할 수 있습니다(체크아웃과 비교하려면 `-- <bot-checkout>` 추가).
- **오래된 데이터는 노란색으로 깜박입니다**: 순위표가 새 데이터를 가져오는 동안 이전 읽기를 보여 줄 때, 상태 표시가 회색으로 조용히 있는 대신 노란색으로 깜박이므로(**Refreshing**, **Refresh delayed**, **Cached**) 오래된 숫자를 현재 숫자로 착각할 수 없습니다. 새 읽기가 도착하면 바로 안정된 초록색 **Current**로 돌아갑니다. 동작 줄이기가 켜져 있으면 노란색이지만 깜박이지 않습니다. PvP, Playtime, Processed Ice, Top base builders 보드도 읽기가 오래된 동안 **Current** 대신 **Refreshing**을 보여 줍니다.
- **시간과 일 단위로 표시되는 경과 시간**: "Updated 768 minutes ago"가 이제 "Updated 12 hours 48 minutes ago"로 표시됩니다.
- **던전 기록을 더 빨리 다시 확인**: 새 던전 읽기가 오는 중에는 페이지가 5분이 아니라 1분마다 확인하므로 새 기록이 도착하자마자 나타납니다.

### 수정

- **Show all이 아래에 남습니다**: Character 페이지의 Customizations 아래 **Show all**을 열면 처음 12개와 나머지 사이에 버튼을 두는 대신 목록 전체를 하나로 보여 주고 그 아래에 **Show less**를 둡니다.
- **Hagga Basin에 섹터 안내가 나오지 않습니다**: 포털의 **Field conditions** 카드는 섹터가 없는 Hagga Basin에서 더 이상 "Sector coordinates were not reported"라고 하지 않습니다. Deep Desert에서 섹터가 빠졌을 때는 여전히 표시됩니다.
- **콜론이 있는 Discord 이름**: 실시간 채팅에서 표시 이름에 콜론과 공백이 있는 사람(예: `Shai: Hulud`)이 Discord에서 중계한 메시지는 콜론 앞부분만 이름으로, 나머지는 메시지 앞에 표시되었습니다. 봇 2.0.28 이상에서는 이름 전체(`Shai:Hulud`)가 보이고 메시지는 쓴 그대로 표시됩니다. 이전 봇이 중계한 메시지는 줄 자체로는 이름과 메시지를 구분할 수 없어 여전히 첫 콜론에서 나뉩니다.
- **Solaris 순위표가 "A refresh is on the way"에 멈추던 문제**: Solaris 전체 순회는 캐릭터마다 Console 경로를 세 개 이상 읽으므로, 붐비는 서버에서는 3분 슬롯을 훨씬 넘겨 실행되어 보드가 몇 시간씩 갱신이 오는 중이라고 표시할 수 있었습니다. 이제 순회는 2분 뒤 멈추고 읽은 것을 저장하며, 닿지 못한 캐릭터는 이후 순회가 닿을 때까지 마지막 잔액을 유지합니다(순서는 매번 섞이므로 몇 번의 순회 안에 모두에게 닿습니다). 게임 중인 캐릭터는 여전히 30초마다 다시 읽습니다. 평소보다 훨씬 오래 대기 중인 갱신은 이제 곧 온다고 약속하는 대신 **Refresh delayed**라고 표시합니다.
- **끝나지 않는 갱신은 포기합니다**: 공유 읽기(순위표, 로드맵, Landsraad history 등) 가운데 백그라운드 갱신이 제한 시간의 네 배가 지나도 실행 중인 것은 버려지므로, 다음 요청은 그것을 끝없이 기다리지 않고 새로 시작합니다.

### 업그레이드 참고

- **플레이어 은행은 기본적으로 꺼져 있습니다**: 테스트 서버에서 시험해 본 뒤 `BANK_ENABLED=true`(Pterodactyl: **Player Bank Enabled**)로 설정해 여세요. 먼저 `docs/features/bank.md`를 읽으세요. 인벤토리 행이 증강을 보고하지 않는 장비는 맡길 수 없습니다.

## [2.0.35] - 2026-12-12

### 개선

- **주소 표시줄에는 사이트 이름만 표시**: 이제 대시보드의 모든 페이지에서 브라우저 주소 표시줄에 `/vehicles`나 `/guild?tab=operations` 같은 페이지 자체 주소 대신 사이트 주소(`/`)만 보입니다. 새로 고치면 보던 페이지가 다시 열리고, 브라우저의 뒤로 및 앞으로 버튼으로도 방문한 페이지를 오갈 수 있습니다. 페이지로 가는 예전 링크와 북마크도 그 페이지를 엽니다. 페이지 자체 주소가 보이지 않으므로 주소 표시줄에서 복사해 공유할 수는 없습니다. 페이지의 공유 버튼(플레이어 카드, 구조 카드 등)은 여전히 전체 링크를 줍니다.
- **더 깔끔한 Character 페이지**: 패널이 두 열(울트라와이드 화면에서는 세 열)에 고르게 나뉘어 한 열만 훨씬 길게 내려가지 않습니다. Customizations는 처음 12개를 보여 주고 나머지는 **Show all**로 보며, Journey 라벨은 대문자로 시작합니다(**Story**, **Codex**).
- **아바타 무대**: Character 페이지에 캐릭터 초상 무대가 생겨, 이후 업데이트에서 착용한 옷을 입은 게임 속 캐릭터의 3D 모델을 보여 줄 준비가 되었습니다. 그때까지는 이름, 레벨, 길드와 함께 실루엣을 보여 줍니다.
- **더 깔끔한 통계 격자**: **Vitals & progression**, **Survival**, **Combat & activity** 같은 통계 블록이 카드처럼 테두리가 있는 둥근 트레이에 놓이고, 오른쪽에 길 잃은 그림자처럼 보이던 밝은 띠가 없어졌습니다.
- **Progression, Personal tasks, Activity 보기**: Progression 브리핑의 카드 세 장이 넓은 화면에서 한 줄에 놓이고, 작업 필터는 한 트레이에 모이며, 활동 보기 편집기는 위젯 목록을 받은 편지함과 작업 필터 옆에 둡니다. **All**, **Open**, **Task** 같은 메뉴 항목은 대문자로 시작합니다.
- **Landsraad history**: 각 임기 요약이 회색 채움 블록 없이 줄을 채우고, 결정된 가문의 진행 막대를 보여 주며, 가문 목록은 분명한 **Houses** 전환 뒤에 있습니다. 칙령 풀은 칙령의 전체 이름을 색깔 상태 배지와 함께 보여 주고, 그림이 없는 칙령에는 빈 상자 대신 두루마리 표시를 달며, 임기를 스크롤하는 동안 계속 보입니다.
- **플레이어 지원**: 자원봉사와 요청 카드가 나란히 정렬되고, 도움 요청은 전체 너비를 쓰며, 분류는 대문자로 시작하고(**Getting started**), 요청 상태는 색깔 배지(열려 있으면 호박색, 진행 중이나 해결되면 초록색, 취소되면 빨간색)를 씁니다.
- **언어 선택**: 하단의 언어 선택에 공간이 조금 더 생기고 라벨이 더 간단해졌습니다.

### 수정

- **도움 요청 게시**: 게시한 뒤 **Request help** 양식이 입력한 내용을 남기고 카드 위에 오류 메시지를 보여 주는 대신 비워집니다.
- **이동 소리**: 2.0.34부터 사운드 설정의 클릭 리스너가 대시보드 이동 링크에서 멈출 수 있어 이동 소리가 나지 않았습니다.

### 업그레이드 참고

- 오늘 밤 마지막 푸시이길 바라며 ❤️

## [2.0.34] - 2026-12-12

### 개선

- **이동은 대시보드 안에서 이루어집니다**: 사이드바, 상단 막대, 메뉴, 섹션 탭(길드와 포털 탭 등), 명령 팔레트 결과는 더 이상 브라우저의 **Open link in new tab** 옵션을 제공하지 않으며, 가운데 클릭이나 끌기를 해도 아무 일도 일어나지 않습니다. 페이지 사이 이동은 이전처럼 클릭하거나 Enter를 누르세요. Discord 초대나 로드맵의 GitHub 링크 같은 페이지 안의 링크는 여전히 일반 링크입니다.
- **Bot releases 페이지에 봇 2.0.27**: 대시보드에 있는 봇 릴리스 노트 사본에 봇 2.0.27이 포함되어, 그 노트가 **Bot releases**와 봇의 릴리스 공지에 표시됩니다.

## [2.0.33] - 2026-12-12

### 개선

- **실시간 및 온라인 점이 초록색으로 깜박입니다**: 포털의 **Live** 표시 점, 캐릭터 카드의 **Online** 배지, 실시간 지도의 **Online** 플레이어 표시, 그 밖의 모든 초록색 상태 배지(**Paid**, **Ready**, **All clear** 등)가 부드럽게 맥동해 현재 상태임을 한눈에 알 수 있습니다. 빨간색과 호박색 배지는 가만히 있고, 기기가 동작 줄이기를 요청하면 아무것도 움직이지 않습니다.
- **빈 상태와 사용 불가 상태가 더 분명해졌습니다**: 순위표나 목록에 아직 보여 줄 것이 없거나 게임 콘솔에 닿을 수 없을 때, 메시지가 빈 상자 속 한 줄 텍스트가 아니라 작은 표시(사용할 수 없으면 빨간색) 아래 카드 가운데에 놓입니다. Solaris, PvP, Playtime, Processed Ice, Base builders, Hall of fame 보드와 같은 메시지를 쓰는 다른 목록이 해당됩니다.
- **포털이 홈 주소가 되었습니다**: 포털이 이제 `/portal` 대신 사이트 루트(`/`)에서 열립니다. 예전 `/portal` 링크, 북마크, Discord 글도 계속 작동하며 루트로 갑니다. 로그인하지 않은 방문자는 로그인한 뒤 포털로 돌아오라는 안내를 받고, 돌아갈 페이지 없이 로그인하면 예전 주소를 거치지 않고 바로 포털이 열립니다.
- **링크는 같은 탭에서 열립니다**: Discord 초대, 캘린더 링크, 플레이어 카드 링크, 로드맵의 GitHub 링크를 포함한 대시보드의 링크가 새 탭 대신 같은 탭에서 열립니다.
- **더 깔끔한 Service status 페이지**: 서비스마다 별도의 카드에 놓이고, 검사가 없던 날은 짧고 흐린 표시가 되어 실제로 기록된 날이 눈에 띕니다. 비어 있는 게임 기록과 캘린더 보기도 순위표와 같은 가운데 정렬 빈 상태를 씁니다.
- **불러오는 동안 채워지는 페이지가 늘었습니다**: **My guild**, **Community events**, **Progression**, **Solaris Exchange**는 제목을 바로 보여 주고 내용이 들어갈 자리에 윤곽을 표시한 뒤, 각 읽기가 도착할 때마다 채웁니다. Solaris Exchange에서는 표가 바로 나타나고 지갑과 최근 라운드는 따로 불러옵니다.

### 수정

- **느린 Console API가 더 이상 Degraded로 보이지 않습니다**: 일부 Console API 질의는 보통 5~6초가 걸리는데, **Service status** 페이지는 이를 저하로 세고 호박색으로 칠했습니다. 이제 성공한 응답은 옆에 걸린 시간과 함께 **Operational**로 표시되고, 검사는 Console에 닿을 수 없다고 판단하기 전에 최대 20초를 기다립니다. 이전 날짜는 기록된 색을 그대로 유지합니다.
- **Live 표시의 점이 다시 초록색입니다**: 2.0.32부터 포털의 **Live** 표시 점이 초록색 대신 회색으로 보였습니다.

## [2.0.32] - 2026-12-12

### 개선

- **온라인과 오프라인을 한눈에**: 포털의 캐릭터 카드가 상태를 배지로 보여 주며, 온라인이면 초록색, 오프라인이면 빨간색입니다. **At a glance** 아래 **Character** 타일도 같은 방식으로 상태에 색을 입힙니다.

## [2.0.31] - 2026-12-12

### 개선

- **더 간단해진 Field conditions 패널**: **Live** 표시가 이미 읽기의 신선도를 알려 주므로 포털의 **Field conditions** 패널은 더 이상 별도의 **Last reading** 시간을 보여 주지 않습니다. **Deep Desert wipe in** 카운트다운과 날짜는 이제 더 큰 카운트다운과 함께 별도 상자 가운데에 놓입니다.

## [2.0.30] - 2026-12-12

### 개선

- **와이드와 울트라와이드 모니터에서 화면 전체를 씁니다**: 상단 막대, 섹션 탭, 페이지 내용이 이제 모든 너비에서 같은 좌우 여백으로 사이드바 옆 공간 전체에 펼쳐지며, 중간에 멈춰 오른쪽에 빈 띠를 남기지 않습니다.
- **큰 화면에서 실시간 지도가 틀을 가득 채웁니다**: 지도 틀이 페이지 전체 너비를 쓰고 지도가 가장자리까지 덮습니다. 울트라와이드 화면에서는 틀의 높이가 창 높이로 제한되어 아래로 넘치지 않으며, 나머지는 끌어서 보세요. 전체 화면에서는 여전히 지도 전체가 보입니다.
- **새 포털 배너**: **Your world at a glance** 뒤의 띠가 이를 위해 그린 넓은 해 질 녘 사막 장면으로 바뀌어, 로그인 그림을 늘리는 대신 2560 및 3440픽셀 화면에서도 선명하게 보입니다.
- **더 깔끔한 기지 업로드 양식**: 기지 업로드 양식의 라벨과 파일 버튼이 대시보드의 나머지 부분과 같은 스타일을 씁니다.
- **Bot releases 페이지에 봇 2.0.26**: 대시보드에 있는 봇 릴리스 노트 사본에 봇 2.0.26이 포함되어, 그 노트가 **Bot releases**와 봇의 릴리스 공지에 표시됩니다.

## [2.0.29] - 2026-12-11

### 새 기능

- **봇이 스태프 역할을 대시보드와 대조할 수 있습니다**: 봇 전용 새 피드 `GET /api/v1/bot/staff-roles`가 소유자, 관리자, 모더레이터 등급에 해당하는 Discord 역할 ID를 공유합니다(소유자 사용자 ID나 대시보드 권한 부여는 공유하지 않습니다). 봇 2.0.26은 시작할 때 이를 읽고, 스태프 역할 중 하나가 대시보드 접근을 주지 않으면 경고합니다.

### 개선

- **봇과 대시보드의 스태프 역할 안내를 하나로**: **Administration › Staff roles**에서 봇의 스태프 역할 여섯 개가 대시보드의 세 등급에 어떻게 대응하는지를 두 `.env` 예시와 함께 보여 줍니다.

### 업그레이드 참고

- 스태프를 대응시키려면 봇의 `OWNER_ROLE_ID`를 `OWNER_DISCORD_ROLE_IDS`에, 수석 관리자와 관리자 역할을 `ADMINISTRATOR_DISCORD_ROLE_IDS`에, 수석 모더레이터와 모더레이터 역할을 `MODERATOR_DISCORD_ROLE_IDS`에 추가하세요. 수습 스태프는 추가하지 않는 한 대시보드에 들어오지 않습니다. `docs/administration/staff-roles.md`를 참고하세요.

## [2.0.28] - 2026-12-11

### 새 기능

- **관리 페이지에서 Console API 키 확인**: **관리 › 기지 백업 변환기**에 기지 백업에 필요한 세 가지 권한을 보여 주는 새 **Console API key** 패널과 **Check the key** 버튼이 생겼습니다. 아무것도 내보내거나 가져오지 않고 Console에 각 권한을 물어보며, 어떤 권한이 있고 어떤 권한이 없는지, Console이 너무 오래되어 해당 경로가 없는지를 보여 줍니다.

### 개선

- **더 깔끔해진 포털 홈페이지**: **Hagga Basin** / **Deep Desert** 전환이 분명한 두 버튼 컨트롤이 되었고, **한눈에 보기** 카드가 넓은 화면에서 고르게 한 줄로 놓입니다. **Landsraad** 막대는 가문마다 한 칸을 보여 주어, 결정된 가문이 없는 임기는 빈 칸으로 보이며, **빠른 작업**은 이제 위쪽에 여백이 생기고 세 열이 나란히 정렬됩니다.
- **더 깔끔해진 기지 유지 관리 페이지**: **기지 정보 › 기지 유지 관리**의 모습이 새로워졌습니다. 기지마다 물 차트 위에 현재 수위, 사용량 추세, 예상 알림 시각이 표시되고, 시간 축과 이름이 붙은 알림 선이 생겼습니다. 마우스를 올리거나 탭하거나 화살표 키를 쓰면 각 수치의 시각과 수위가 표시됩니다. 알 수 없는 수치는 물음표 줄 대신 은은한 띠로 표시되고, 빈 구간은 빗금으로 표시되며, 사용할 수 있는 수치가 없는 기지는 빈 차트 대신 그 사실을 알려 줍니다. 기지 관리 알림함은 경고를 우선순위별로 세고, **수치 새로 고침**은 Discord DM 설정 옆에 있습니다.

### 수정

- **거부될 때 빠진 권한을 정확히 알려 줍니다**: Console이 기지 목록, 기지 내보내기 또는 가져오기를 HTTP 403으로 거부하면, 이제 관리 페이지와 로그에 빠진 권한(예: `HTTP 403 (missing bases:export-backup)`)과 키 설정 방법이 표시됩니다. 멤버에게는 여전히 가져오기가 아직 허용되지 않는다는 것만 보입니다.
- **오래된 Console을 더 이상 권한 부족으로 표시하지 않습니다**: 기지 백업 내보내기 경로를 모르는 Console도 403으로 응답합니다. 이제 이 응답은 키를 바꾸라고 하는 대신 “Console을 업데이트하세요”로 표시됩니다.
- **Pterodactyl 2.0의 egg 업데이트**: 업데이터가 더 이상 Pterodactyl 2.0 패널에서 Pelican의 egg 가져오기를 시도하지 않습니다(패널이 `405`로 응답했습니다). 이제 `PTERODACTYL_CLIENT_KEY`가 루트 관리자의 키이면(또는 `PTERODACTYL_ADMIN_USER`와 `PTERODACTYL_ADMIN_PASSWORD`가 있으면) Pterodactyl 2.0의 Admin API로 egg를 업데이트하고, 그렇지 않으면 릴리스마다 한 번 egg를 직접 가져오는 방법을 알려 줍니다.

### 업그레이드 참고

- 키에는 `bases:export-backup`과 `bases:import-backup` 외에 `bases:read`도 필요합니다. **Bases**의 **Custom** 목록은 `bases:read`를 자동으로 추가하지 않으므로 계속 체크되어 있는지 확인하세요(Read+write에서 바꾸면 체크된 채로 남습니다). **Read+write**만으로는 절대 충분하지 않습니다. 그런 다음 **관리 › 기지 백업 변환기**에서 **Check the key**를 눌러 확인하세요.

## [2.0.27] - 2026-12-09

### 수정

- **기지 백업 변환기가 기지에서 학습하지 못한 이유를 알려 줍니다**: 자동 학습은 Console이 내보내기를 거부해도 시도한 기지를 모두 학습한 것으로 세었기 때문에, **관리 › 기지 백업 변환기**에 아무것도 학습하지 않았는데 “37개 중 3개 기지 학습”이 표시될 수 있었습니다. 이제 실제로 변환기에 도달한 기지만 세고, 내보낼 수 없었던 기지는 이유와 함께 표시합니다(Console API 키에 권한 없음, 기지에 소유자 없음, 내보내기가 너무 오래 걸리거나 너무 큼, Console에 연결할 수 없음). 실패한 기지는 다른 기지를 막지 않고 6시간 뒤(소유자가 없으면 하루 뒤)에 다시 시도하며, **운영 중인 기지에서 학습**도 이유를 알려 줍니다.
- **큰 기지에서도 학습**: 보관함이 가득한 큰 기지의 내보내기는 16 MiB에서 잘리고 1분만 기다렸습니다. 이제 최대 256 MiB, 최대 5분까지 가능합니다.
- **관리 페이지에 Console 응답 표시**: **관리 › 기지 백업 변환기**에 **Console 응답**이 추가되어, 최근 실패한 내보내기마다 Console의 HTTP 상태, 코드, 메시지를 보여 줍니다(로그에도 기록). 키에 올바른 권한이 있어도 거부 원인을 추적할 수 있습니다.

### 업그레이드 참고

- Console은 **Bases**의 Read 또는 Write 수준으로는 기지 백업을 내보내거나 가져오도록 절대 허용하지 않습니다. Console의 **Settings › API keys**에서 대시보드 키를 편집해 **Bases**를 **Custom**으로 바꾸고(기존 권한은 유지됨) `bases:export-backup`과 `bases:import-backup`을 체크하세요. 다음 실행부터 새 집계로 학습을 다시 시작합니다.

## [2.0.26] - 2026-12-09

### 수정

- **딥 데저트 지도에 자원 노드가 다시 보입니다**: 딥 데저트 실시간 지도에서 자원 노드와 다른 마커가 지형 뒤에 그려져 보이지도 않고 클릭할 수도 없었습니다. 이제 모든 실시간 지도에서 마커가 항상 지형, 섹터 격자, PvP 구역, 위험 지역, 지역 윤곽선 위에 표시되며, 열린 마커 팝업은 주변 마커보다 위에 표시됩니다.

## [2.0.25] - 2026-12-09

### 새 기능

- **기지 백업 변환기가 스스로 학습합니다**: 이제 새 건축 부품을 변환기에 직접 가르칠 필요가 없습니다. 대시보드는 30분마다 Console에서 기지 몇 개를 내보내고(한 번도 학습하지 않은 기지부터, 그다음 가장 오래전에 학습한 기지 순), 새 부품·배치물 종류와 현재 게임 버전을 학습합니다. 아직 모르는 부품이 있는 기지를 변환하면 내 기지에서 바로 학습한 뒤 다시 시도하고, 게임이 업데이트되어 서버가 이전 버전이라며 가져오기를 거부하면 운영 중인 기지에서 새 버전을 학습해 가져오기를 한 번 더 보냅니다. **관리 › 기지 백업 변환기**에서 학습한 기지 수와 최근 추가된 종류를 볼 수 있으며, 기지에서 직접 학습하는 기능도 그대로 있습니다.
- **실제 기지 백업을 올리고 보관함도 그대로**: **기지 백업**이 이제 기지 다운로드뿐 아니라 기지 백업 파일(`…_base-backup_….json`)도 받습니다. 기지는 백업의 부품과 위치로 다시 지어지며, 보관함, 물탱크 등 모든 컨테이너는 비어 있는 상태로 다시 배치되므로 아이템은 절대 복사되지 않습니다. 백업에 기록되어 있으므로 토템은 올바른 방향을 보고, 영토 범위도 원래 중심을 유지합니다. 대시보드에는 배치만 전송되므로 아이템이 가득한 백업도 빠르게 올라갑니다.
- **더 큰 기지**: 최대 64 MiB의 기지 다운로드와 백업을 받습니다(이전 8 MiB). 기지에는 건축 부품 최대 50,000개와 배치물 10,000개까지 있을 수 있습니다. 서버의 가져오기 한도 32 MiB보다 큰 재구성 백업도 다운로드는 할 수 있습니다.

### 업그레이드 참고

- `BASE_BACKUP_AUTO_LEARN_MINUTES`(기본값 `30`, `0`이면 일정 끔)로 변환기의 학습 주기를 정합니다. 학습에는 직접 학습할 때와 마찬가지로 Console API 키에 `bases:export-backup`이 필요합니다.

## [2.0.24] - 2026-12-08

### 새 기능

- **아라킨과 하코 빌리지가 다른 실시간 지도와 같은 모습으로**: 소셜 허브 지도가 이제 하가 분지, 깊은 사막, Polar Sink와 같은 레이아웃을 씁니다. **Live map** 제목 줄, **Auto-refresh** 스위치와 **Refresh**, 지도마다의 **Map view** 버튼, 그리고 보이는 마커 수, 허브의 관심 지점 수, 확대 수준, 내 캐릭터가 허브에 있는지 보여 주는 **Overview** 줄로 열립니다. 지도 옆의 **Search map**은 상인, 트레이너, 장소, 계약을 이름으로 찾고, **Layers**는 내 캐릭터와 허브의 **Locations**, **Services and trainers**, **Contracts**를 각각 개수, 아이콘, 체크 상자와 함께 보여 줍니다(선택은 지도마다 저장). 허브가 잘 보이도록 계약은 처음에 숨겨져 있으니, 보려면 **Layers**에서 체크하세요. 지도 위에는 **Zoom in**, **Zoom out**, **Fit map** 버튼과 확대 슬라이더가 있고, 끌어서 이동하고 마우스 휠로 확대합니다. 상인, 길드 은행, CHOAM 거래소, 제국 영사관, 던컨의 도장, 택시, 가문 대표는 이제 RedBlink Console 자체 지도 아이콘을 쓰고, 내 캐릭터는 다른 지도와 같은 플레이어 아이콘을 쓰며, 마커에 마우스를 올리거나 클릭하면 실시간 지도와 같은 팝업이 열립니다.
- **최신 RedBlink Console의 더 가벼운 아이템 그림**: 모든 아이템 그림(2,504개)을 256색 그림으로 제공하는 RedBlink Console v1.4.76에서 새로 받았습니다. 보기에는 같지만 합계가 112MB에서 약 32MB로 줄어, 창고·마켓·캐릭터 페이지가 그림을 더 빨리 불러오고 대시보드 다운로드도 약 80MB 작아졌습니다.
- **모더레이터, 관리자, 소유자 백엔드**: 스태프는 이제 소유자, 관리자, 모더레이터의 세 등급이 있고, 높은 등급은 아래 등급의 모든 도구를 가집니다. 스태프에게는 사이드바 맨 아래(와 휴대폰 메뉴)에 **Moderation**, **Administration**, **Owner**가 있는 새 **Staff** 섹션이 보이고, 각각의 페이지는 탭으로 표시됩니다. 접근 권한은 여전히 페이지와 작업마다 Discord로 확인되며, 누군가의 접근 권한을 바꾸는 작업은 먼저 본인 확인(최근 로그인 또는 인증 앱 코드)을 요청합니다. 모든 스태프 작업은 감사 로그에 기록됩니다.
- **관리 백엔드**: 모더레이터는 Moderator cases와 Marketplace moderation 옆에, 타임아웃되었거나 차단된 멤버, 최근 스태프 활동, 2단계 설정을 보여 주는 대시보드를 받습니다. 새 **Members** 페이지는 Discord 사용자 ID로 멤버를 찾아 서버에서의 이름, 스태프 등급, 대시보드 계정 여부, 접근 권한을 보여 줍니다. 모더레이터는 멤버에 대한 비공개 스태프 메모를 남기고, 사유와 함께 1시간에서 7일까지 **대시보드에서 타임아웃**시키거나, 이를 해제하거나, **모든 곳에서 로그아웃**시킬 수 있습니다. 타임아웃은 멤버를 즉시 로그아웃시키고 끝날 때까지 로그인을 막으며, Discord나 게임에는 전혀 영향을 주지 않습니다. 스태프는 자기보다 낮은 등급의 멤버에게만 조치할 수 있습니다.
- **더 충실해진 운영 백엔드**: 관리자는 모더레이터의 모든 것에 더해 **Site controls**를 받습니다. 모든 페이지 상단의 공지 배너(정보 또는 경고, 지울 때까지 또는 1시간~1주일 표시)와, 스태프가 계속 작업하는 동안 멤버에게 로그인 페이지 대신 메시지를 보여 주는 **점검 모드**입니다. 검색할 수 있는 **Audit log** 페이지는 로그인, 거부, 스태프 작업을 이벤트, 멤버, 결과로 걸러 주며, 관리자는 멤버를 기한 없이 대시보드에서 **차단**할 수 있습니다. Health, Solaris 송금, 주간 상품, 기지 백업 변환기, Redis 백업은 이제 같은 섹션의 탭입니다.
- **소유자 백엔드**: 소유자는 관리자의 모든 것에 더해, 누가 스태프인지와 보안 점수를 보여 주는 대시보드, Discord 역할이 없는 멤버에게 대시보드 모더레이터·관리자 권한을 주거나 빼는 **Staff** 페이지, 그리고 모든 스태프 작업에 인증 앱을 요구하고, 스태프 도구를 **비상 잠금**(해제할 때까지 소유자만 접근)으로 두고, 대시보드에서 부여한 스태프를 모두 로그아웃시키고, 감사 로그를 내려받는 **Security** 페이지를 받습니다.
- **스태프 대시보드**: Moderation, Administration, Owner 페이지는 Console 스타일의 완전한 대시보드로 열립니다. **모더레이터 대시보드**는 열린·미배정·가장 오래된 케이스, 이번 주 새 케이스, 제한된 멤버, 숨겨진 매물, 케이스 대기열(오래된 순), 유형별 열린 케이스, 새 케이스와 스태프 활동의 14일 차트, 최근 스태프 작업을 보여 줍니다. **관리자 대시보드**는 여기에 현재 접속 중인 플레이어와 오늘·이번 주 최고치, 24시간 차트, 30일 가동률이 포함된 모든 서비스 상태 점검, 최근 상태 변화, 봇의 응답 여부, 시간당 로그인과 거부, 감사 이벤트 구성, 대시보드 메모리, 이벤트 루프 지연, 외부 서비스 오류와 백그라운드 워커, 가장 부유한 캐릭터와 함께 유통 중인 Solaris, 관리자를 기다리는 송금과 주간 상품 수를 더합니다. **소유자 대시보드**는 고칠 점 체크리스트가 있는 100점 만점 보안 점수, 스태프 명단(각자가 아직 Discord 서버에 있는지), 등급별 스태프 역할, 날짜별·사람별 스태프 활동, 거부된 스태프 작업, 켜진 선택 기능(값은 절대 표시하지 않음)을 더합니다. 각 대시보드는 내 등급의 모든 도구로 가는 실행 버튼으로 끝나며, 사이드바 탭 이름은 이제 **Dashboard**입니다. 느리거나 사용할 수 없는 데이터 원본은 페이지를 붙잡지 않고 안내를 표시합니다.
- **스태프 대시보드의 봇 수치**: 봇 2.0.24와 함께 **모더레이터 대시보드**는 열린 Discord 티켓과 담당자 없는 티켓, 하루별·카테고리별 티켓, 닫기까지의 중앙값 시간, 허니팟 적발 수, 대기 중인 스태프 지원서를 보여 줍니다. **관리자 대시보드**는 Discord 멤버 수와 온라인 수, 하루별 보관된 메시지, 열린 티켓, 제안, 진행 중인 경품 행사, 레벨이 있는 멤버, 대기 중인 알림, 개인 음성 채널을 보여 줍니다. 봇은 숫자만 5분마다 새 봇 API 경로 `POST /api/v1/bot/stats`(체크인과 같은 `BOT_API_TOKEN`)로 보냅니다. 봇이 아직 보내지 않았거나 멈추면 패널에 표시됩니다.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **기지 관리가 스스로 확인됩니다**: 최신 상태로 유지하려고 **Base upkeep**을 열 필요가 없어졌습니다. 대시보드는 로그인한 모든 멤버 기지의 물과 발전기 남은 시간을 약 30분마다 스스로 확인하므로 관리 수신함은 열자마자 준비되어 있고(바로 측정하려면 **Refresh readings**를 누르세요), 물 기록 차트도 방문 사이에 채워집니다. 기지의 물이나 발전기 남은 시간이 알림 기준(물 10%와 발전기 24시간, 또는 **Base plans**에서 정한 내 기준)까지 떨어지면 Discord 봇이 어느 기지에 물이나 연료가 필요한지, 발전기가 언제 멈출 것으로 예상되는지 DM 한 통을 보내고, 위급해지면 한 통 더 보냅니다. 기지를 다시 채울 때까지 반복되지 않습니다. DM을 끄려면 관리 수신함에서 **Send me a Discord DM when water or generator runtime gets low** 체크를 해제하세요.
- **Discord DM으로 받는 마켓 가격 알림**: **Market planner** 관심 목록의 가격 알림은 더 이상 매물을 확인할 때까지 기다리지 않습니다. 대시보드는 약 10분마다 관심 아이템마다 최저 판매가를 확인하고, 가격이 하한 알림까지 내려가거나 상한 알림까지 오르면 Discord 봇이 아이템, 가격, 알림 기준이 담긴 DM 한 통을 보냅니다. 기준을 넘을 때마다 DM 한 통이며(다음 알림 전에 가격이 범위 안으로 돌아와야 함) 관심 항목의 재사용 대기시간도 그대로 적용됩니다. 끄려면 관심 목록에서 **Send me a Discord DM when a watched price crosses my alert** 체크를 해제하세요.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **`/base`로 Discord에서 내 기지 확인**: 봇의 새 `/base` 명령은 **Base upkeep**과 같은 값으로 각 기지의 물, 물이 바닥날 예상 시각, 발전기 연료가 떨어지는 시각을 보여 줍니다.
- **더 깔끔한 상단 바**: 데스크톱에서 각 페이지 위의 바는 이제 독립된 Console 패널로, 아래 페이지 패널과 같은 테두리, 모서리, 채우기에 위쪽 가장자리의 짧은 호박색 강조선이 있습니다. 페이지의 사이드바 아이콘을 타일로 보여 주고, 모든 페이지에 같은 줄 대신 그 페이지만의 한 줄 설명과 함께 사이드바 섹션과 현재 페이지(예: **World / Base Marketplace**)를 표시하며, 아래 페이지 패널은 더 이상 섹션 이름을 반복하지 않습니다. 연휴 조명은 바의 아래 가장자리에 매달립니다. 소리, 색상, ⌘K, 알림, 계정 버튼은 이제 사이드바와 같은 테두리와 보라색 호버 빛을 가진 한 줄의 통일된 버튼입니다. 포털에서는 Quick actions 링크가 밑줄 링크 대신 단순한 Console 버튼이 되었고, 작은 라벨은 페이지의 다른 부분과 같은 제목 스타일을 쓰며, **Save current settings as activity**는 레이아웃 바 위로 여유 공간이 생겼습니다. 긴 페이지에서도 사이드바 배경과 테두리가 페이지 끝까지 이어집니다.
- **새해 분위기**: 크리스마스 조명이 내려가면 대시보드는 12월 31일부터 1월 2일까지(미국 동부 시간) 스스로 새해 분위기로 바뀝니다. 상단 바를 따라 금색과 샴페인색 장식볼이 달린 금색 가랜드, 그 아래 은색·금색·보라색 반짝이는 색종이, 바 안의 따뜻한 금빛, 사이드바의 금색 버전 태그입니다. 조명과 마찬가지로 순수 CSS이며 기기가 움직임을 허용할 때만 반짝입니다.
- **Discord 봇을 위한 서버 설정**: Discord 봇의 서버 정보 패널이 이제 서버의 실제 설정을 따를 수 있습니다. 새 봇 피드 `GET /api/v1/bot/server-config`(봇 토큰, 분당 30회)는 **Server config** 페이지와 같은 값, 즉 서버 설정과 플레이어에게 필요한 `Game.ini` / `Engine.ini` 줄을 비밀번호, 토큰, 주소, 포트를 뺀 채로 봇에 전달합니다. 대시보드 자체에는 바뀌는 것이 없습니다.
- **Discord와 캘린더에서 커뮤니티 이벤트**: 게시된 이벤트의 Discord 게시물에 이제 **Join**, **Leave**, **My status** 버튼이 있어 멤버가 Discord에서 바로 신청할 수 있습니다. Join을 누르면 대시보드의 **Register for event**와 같은 자리(같은 100석과 대기 명단)를 차지하고, 게시물은 참가 인원과 대기 인원을 1분 안에 갱신해 보여 줍니다. 버튼은 이벤트가 시작되면 사라집니다. 게시물과 **Community events**의 각 이벤트에는 **Google Calendar**와 **Apple / Outlook (.ics)** 링크도 있고, **Community events**와 **Community calendar**에는 **Subscribe** 줄이 있습니다. 캘린더 피드를 Google 캘린더, Apple 캘린더, Outlook에 한 번 추가하면 게시된 모든 이벤트가 그곳에 나타나고 최신 상태로 유지됩니다. 피드에는 날짜가 있는 게시된 이벤트만 나오며, 누가 신청했는지는 절대 나오지 않습니다. 신청한 멤버는 여전히 시작 전에 봇의 알림 DM(`EVENT_REMINDER_MINUTES`)을 받고, 이제 봇이 채널에서 멘션할 수도 있습니다.
- **이름이나 캐릭터로 멤버 찾기, 기록은 하나로**: Moderation의 **Members** 페이지는 이제 Discord 이름, 게임 속 캐릭터 이름, Discord 사용자 ID로 검색하며, 일치하는 모든 멤버를 캐릭터와 대시보드가 마지막으로 본 시각과 함께 보여 줍니다. 멤버를 열면 Discord 관리 조치(누가 했든 봇 2.0.24가 보낸 차단, 차단 해제, 추방, 타임아웃, AutoMod 차단), 그 멤버에 대한 대시보드 스태프 작업, 스태프 메모, 계정 생성 시각을 최신순으로 묶은 하나의 기록이 원본별 필터와 함께 표시됩니다. 모더레이터는 감사 로그에서 이미 볼 수 있는 항목과 같은 항목을 봅니다. Discord 관리 조치는 새 봇 API 경로 `POST /api/v1/bot/moderation-events`(다른 봇 경로와 같은 `BOT_API_TOKEN`)로 대시보드에 전달되며, 멤버당 최대 100개까지 1년간 보관됩니다.
- **공개 플레이어 카드**: **Privacy**에서 이제 연결한 캐릭터의 공개 카드를 켤 수 있습니다. Solaris, PvP, 플레이 시간, Processed Ice, 기지 건설 순위와 Hall of fame 우승·입상 기록을 보여 줍니다. 어떤 항목을 보여 줄지 고를 수 있고(Processed Ice와 기지 건설은 처음엔 숨김), 추측하기 어려운 링크를 받아 복사하거나 새 링크로 바꾸거나(이전 링크는 작동하지 않음) 언제든 끌 수 있습니다. Discord 등에 붙여 넣으면 카드의 미리보기 그림이 표시됩니다. 카드에는 Discord 이름, 기지, 현재 위치가 절대 표시되지 않고, 검색 엔진에서 숨겨지며, 순위표가 이미 읽은 수치만 보여 주므로 열어도 게임 서버가 느려지지 않습니다.
- **내 언어로 오는 봇 DM**: 봇의 알림, 유지 관리, 마켓 알림 DM은 이제 대시보드에서 고른 언어를 쓰므로, Discord가 DM에서 봇에게 언어를 알려 주지 않아도 내 언어로 도착합니다.
- **빈 상자 대신 마지막 데이터**: 게임 서버가 느리거나 응답하지 않을 때 포털, 캐릭터, 창고, Base Info, 진행도, 길드, 마켓, 함대 페이지는 빈 "사용할 수 없음" 상자 대신 대시보드가 마지막으로 본 데이터를 **Showing the last data we saw · as of**와 시각과 함께 계속 보여 줍니다. 그래도 불러오지 못하는 페이지는 무엇이 잘못됐는지와 함께 그 페이지만 다시 불러오는 **Retry** 버튼을 보여 줍니다.
- **휴대폰에서 더 편하게**: 탭 줄(Base Info, 순위표, Map view 등)은 이제 옆으로 밀어 넘기는 한 줄이 되었고, 열린 탭이 화면에 보이도록 스크롤되며 숨은 탭이 있는 쪽은 부드럽게 흐려집니다. 휴대폰 메뉴는 이제 페이지를 먼저 보여 주고 그 아래에 **Search**와 **Themes**를 둡니다.
- **가격 추세가 있는 표 형태의 마켓**: 마켓은 이제 각 아이템의 그림, 이름, 등급, 최저 판매가, 변동률이 있는 7일 가격 추세선, 수량과 주문 수, **Plan** 버튼이 있는 제대로 된 표입니다. 대시보드가 10분마다 가격을 기록하므로 추세는 처음 며칠 동안 채워지며, 그 전까지는 행에 **Not enough readings yet**이 표시됩니다.
- **중요한 것부터 보여 주는 포털**: 포털은 이제 **At a glance** 줄로 시작합니다. 내 캐릭터와 레벨, 내 Solari, 물이나 발전기가 가장 먼저 떨어지는 기지, 다음 코리올리 폭풍까지의 카운트다운, 현재 접속 중인 플레이어 수입니다. 고정한 목표, 위젯, Quick actions는 그 아래에 이어집니다.
- **어디서나 상단 바 제목**: **Actionable inbox**, **Landsraad history**, 카지노 게임, 그리고 모든 Moderation, Administration, Owner 페이지도 이제 대시보드의 나머지처럼 상단 바에 섹션, 페이지 이름, 한 줄 설명(예: **Moderation / Cases**)을 보여 줍니다.
- **팝업 양식으로 짧아진 도구 페이지**: **Expeditions**(북마크, 경로, 일지, 구조 카드)와 **Market planner**(아이템 관심 등록, 장바구니, 프로젝트, 저장한 필터)에서 추가 양식이 이제 버튼 하나로 팝업에서 열리고 저장하면 닫히므로, 목록이 먼저 보입니다. **Storage**, **Privacy**, **Personal data**는 소개 글이 짧아졌고, Personal data 설명은 접을 수 있습니다. 마켓의 **Plan** 링크는 여전히 관심 등록 양식을 바로 엽니다.
- **깊은 사막 지형에 대한 분명한 안내**: 깊은 사막의 음영 지형을 불러오는 동안 지도에 **Loading Deep Desert terrain…**이 표시되고, 브라우저가 그릴 수 없으면(WebGL2 없음) 평평한 모래 그림을 말없이 보여 주는 대신 **Showing the flat map: terrain unavailable**이 표시됩니다.

### 업그레이드 참고

- 소유자 백엔드를 쓰려면 `OWNER_DISCORD_USER_IDS`에 내 Discord 사용자 ID(여러 소유자는 쉼표로 구분)를, 그리고/또는 `OWNER_DISCORD_ROLE_IDS`에 소유자 역할을 설정하세요. `MODERATOR_DISCORD_ROLE_IDS`와 `ADMINISTRATOR_DISCORD_ROLE_IDS`는 이전과 같이 동작하며, 관리자는 이제 모더레이터 도구도 가집니다. 새 소유자 변수 두 개를 보려면 Pterodactyl에서 2.0.24 egg를 다시 가져오세요. 하나 이상 설정하기 전까지는 모두 꺼져 있습니다.
- `HOLIDAY_THEME`은 이제 두 분위기 중에서 고릅니다. `auto`(기본값)는 미국 동부 시간 기준 12월 1일~30일에 크리스마스 조명을, 12월 31일~1월 2일에 새해 분위기를 보여 줍니다. `christmas`나 `new-year`는 1년 내내 한 분위기로 고정하고, `on`은 그때에 맞는 분위기를 보여 주며(시즌 밖에는 크리스마스), `off`는 둘 다 끕니다. 목록에서 새 값을 고르려면 Pterodactyl에서 2.0.24 egg를 다시 가져오세요.
- Discord에서의 이벤트 신청에는 봇 2.0.24, 대시보드의 `DISCORD_BOT_TOKEN`과 `COMMUNITY_EVENTS_CHANNEL_ID`(봇이 버튼에 답할 수 있도록 게시물은 봇의 토큰으로 보냅니다), 그리고 대시보드의 `BOT_API_TOKEN`과 이에 맞는 봇의 `DASHBOARD_API_TOKEN`이 필요합니다. 이벤트 전에 신청한 멤버를 채널에서도 멘션하려면 `EVENT_REMINDER_CHANNEL_ID`에 그 채널을 설정하세요(보려면 Pterodactyl에서 2.0.24 egg를 다시 가져오세요). 캘린더 피드는 `https://<your dashboard>/api/v2/events/calendar.ics`에 있으며 로그인이 필요 없습니다.
- 멤버 기록에 Discord 관리 조치를 표시하려면 봇 2.0.24를 실행하고 봇에 **View Audit Log** 권한을 주세요. 권한이 없으면 멤버 기록에는 대시보드 작업과 메모만 표시됩니다.

## [2.0.23] - 2026-12-08

### 새 기능

- **RedBlink 콘솔에 맞춘 새 디자인**: 이제 모든 페이지가 RedBlink 서버 콘솔과 같은 차분하고 평평한 스타일을 사용합니다. 카드와 패널은 얇은 테두리와 작은 모서리의 평평한 모양이 되었고, 페이지 제목과 섹션 제목이 더 깔끔해졌으며, 버튼은 밝은 글자의 단색 스파이스 주황색이고, 배경 위쪽 모서리에는 부드럽고 따뜻한 빛이 하나 있습니다. 직접 고른 색상, 사용자 지정 색상 테마, 연말 조명은 그대로 적용됩니다.
- **사이드바 내비게이션**: 데스크톱 화면(너비 1280픽셀 이상)에서는 대시보드가 콘솔처럼 배치됩니다. 왼쪽의 전체 높이 사이드바 맨 위에 Arrakis Control 이름과 버전이 있고, 그 아래에 각 페이지가 카테고리별 대문자 제목(Assets, World, Community, Leaderboards, Casino, Personal) 아래 테두리 버튼으로 나열되며 현재 페이지가 강조됩니다. 페이지 위의 막대에는 현재 페이지 이름과 함께 알림과 계정 메뉴가 있고, 각 페이지는 하나의 큰 패널 안에 들어갑니다. 휴대폰과 작은 화면은 메뉴 서랍을 그대로 사용합니다.
- **콘솔과 같은 배치의 실시간 지도**: 하가 분지, 심부 사막, Polar Sink 지도가 이제 콘솔의 **Live map** 제목 줄과 **Auto-refresh** 스위치와 함께 열립니다(기본값은 켜짐. 끄면 **Refresh**를 누를 때까지 지도가 그대로 유지됩니다). **Map view** 상자에는 세 지도 간 전환 버튼, 실시간 데이터에 인스턴스가 둘 이상일 때의 **Partition** 선택기, 그리고 보이는 마커 수, 지도 안에 있는 마커 수, 확대 수준, 실시간 여부, 심부 사막 배치, 코리올리 카운트다운을 보여 주는 **Overview** 줄이 있습니다. 지도 옆의 **Search map** 상자는 이름이나 소유자로 플레이어, 기지, 탈것을 찾고, **Layers** 목록은 레이어를 **Spice & Resources**와 **World**로 묶으며 각 항목에 개수, 지도 아이콘, 체크박스, 하위 유형을 보여 주는 **+**가 있습니다. 그룹 체크박스를 선택하면 그룹 전체를 한 번에 표시하거나 숨깁니다. 지도 위에는 **Zoom in**, **Zoom out**, **Fit map** 버튼, 확대 슬라이더, 드래그로 이동하고 마우스 휠로 확대하라는 안내가 있습니다. 레이어 선택은 지도별로 저장됩니다.
- **콘솔과 같은 지도 마커와 팝업**: 실시간 지도의 모든 마커가 이제 콘솔 고유의 아이콘과 표시를 사용합니다: 같은 스파이스 필드 배지, 자원과 관심 지점 아이콘, 상인과 가문 대표 아이콘, 플레이어 점, 실시간 마커의 LIVE 태그. 마커에 마우스를 올리면 팝업을 미리 볼 수 있고, 클릭하면 팝업이 열린 채로 유지됩니다. 팝업에는 이름과 종류, 동굴, 난파선, 교역소 같은 장소에서 찾을 수 있는 아이템을 그림과 함께 보여 주는 **Found here** 목록, 기지와 탈것의 소유자, 지도와 인스턴스, 섹터와 위치가 표시되며, 내 기지와 탈것에는 Holdings 또는 Vehicles 링크가 있습니다. 닫으려면 지도나 **×**를 클릭하세요.
- **하가 분지의 지역과 위험 구역**: **Regions** 오버레이가 이제 하가 분지의 이름 있는 지역을(Polar Sink에서 이미 그랬듯이) 콘솔의 점선 경계와 이름표로 그리고, 게임의 위험 구역(낮은/높은 방사선, 드럼샌드, 유사)은 개별 위험 핀 대신 **Layers**에서 켜고 끌 수 있는 음영 영역으로 그려집니다.
- **새 하가 분지 지도 이미지**: 하가 분지는 RedBlink 콘솔이 쓰는 더 새롭고 선명한 지도 이미지를 사용하며, 확대하면 세부까지 모두 보입니다.
- **Live map 항목 하나, 홈 페이지 없음**: 사이드바에는 지도 링크 다섯 개 대신 **Live map** 항목 하나만 있습니다. 지도에서 **Map view** 버튼으로 하가 분지, 심부 사막, Polar Sink, 아라킨, Harko Village 사이를 전환하세요. **Base Marketplace**와 **Share a base**도 이제 하나의 항목이며, 페이지 맨 위에 **Browse bases**와 **Share a base** 탭이 있습니다. 홈 페이지는 사라졌습니다: 대시보드를 열면 아직 로그인하지 않았을 때 로그인을 요청한 뒤 바로 포털로 이동합니다. 사이드바와 상단 막대의 Arrakis Control 이름도 포털로 연결됩니다.
- **자체 서비스 상태 페이지**: HetrixTools 호스팅 보고서가 사라졌습니다. 이제 **Service status**는 대시보드가 직접 1분마다 확인하는 실시간 보드를 보여 줍니다: 게임 서버, 모든 지도 서버, 게임 데이터베이스, RabbitMQ, 게임 채팅 라우터, Director, 서버 게이트웨이, Funcom 서버 목록, 콘솔 API, 실시간 지도 피드, 그리고 대시보드, Redis, Discord 봇, 봇의 데이터베이스, Discord 채팅 브리지, 음악 플레이어. 각 줄은 정상, 성능 저하, 중단, 설정 안 됨 중 어떤 상태인지 짧은 이유와 함께 알려 주고, 최근 90일(휴대폰에서는 30일) 각각의 막대와 가동률을 보여 줍니다. 맨 위 배너가 전체를 요약하고, **Recent status changes** 목록은 무엇이 언제 중단되었거나 복구되었는지 보여 줍니다. 페이지가 열려 있는 동안 1분마다 스스로 새로 고쳐집니다.
- **Dune Docker 업데이트 자동 설치**: RedBlink 콘솔의 **Generic JSON** 웹훅(Updates: Game update available 및 Console update available)을 대시보드로 지정하면, 콘솔이 새 게임 빌드나 새 Dune Docker 릴리스를 찾았을 때 누군가 Update를 누를 때까지 기다리지 않고 대시보드가 콘솔에 바로 설치하라고 요청합니다. 모든 메시지에는 콘솔의 서명이 있어야 하며, 오래되었거나 반복된 메시지는 무시되고, 각 버전은 한 번만 설치됩니다. 게임 업데이트는 콘솔의 재시작 대기열을 따르므로, 대기열이 켜져 있으면 온라인 플레이어가 그 카운트다운을 받습니다.
- **Server config 페이지**: 사이드바의 새 **Server** 섹션에 **Server config** 페이지가 있어, 몇 분마다 서버에서 실시간으로 읽은 서버 설정 상태를 보여 줍니다: 모래벌레, 폭풍, 플레이어당 탈것 수, 채굴 배율 같은 서버 설정과 내구도, 건설, 보관 같은 게임플레이 설정이며, 각각 기본값과 서버 값이 다를 때의 **Changed** 태그가 붙습니다. 설정을 검색하거나 변경된 것만 볼 수 있습니다. 그 아래 **Your game files**는 내 Game.ini와 Engine.ini에 필요한 정확한 줄을 **Copy** 버튼과 함께 보여 줍니다. 비밀번호, 포트 등 비공개 값은 절대 표시되지 않습니다. Changelog, Roadmap, Service status도 같은 섹션으로 옮겨졌습니다.
- **탭이 있는 더 짧은 사이드바**: 관련 페이지는 이제 사이드바의 한 항목으로 묶이고, 페이지는 위쪽 탭으로 나옵니다: **Base Info**(Holdings, Base upkeep, Base Storage), **Fleet**(Vehicles, Expeditions), **Rankings**(모든 순위표), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile**, **Privacy**.
- **심부 사막 PvP 구역**: 심부 사막의 새 **PvP zones** 오버레이는 PvP 줄(C~I)을 연한 빨간색, PvE 줄(A와 B)을 연한 초록색으로 칠하고 각각 이름표를 붙이며, **Layers**에서 끌 수 있습니다.
- **새 디자인의 로그인 페이지**: 로그인 페이지가 이제 대시보드의 나머지와 어울리도록, 어둡게 처리한 하가 분지 배경 위에 가운데 정렬된 패널 하나와 Sign in, Sign up 탭, 그리고 다른 모든 페이지와 같은 입력란과 버튼을 갖췄습니다.
- **기지 다운로드로 기지 백업 만들기**: **Base Info** 아래의 새 **Base backups** 탭은 기지 다운로드(콘솔의 Download base에서 받은 `…_base_<number>.json` 파일)를 실제 기지 백업으로 바꿉니다. 파일을 올리고 건축 부품과 배치물이 몇 개인지 확인한 다음 **Send to my base backups**를 눌러 연결된 캐릭터에 추가하거나 백업 파일을 내려받으세요. 게임에서는 Solido 도구 대신 기지 백업 도구를 열고, 회수한 기지와 같은 방식으로 기지를 배치하면 됩니다. 저장고 내용물, 컨테이너 이름, 손상, 물, 연료는 기지 다운로드에 포함되지 않으므로 기지는 빈 상태로 돌아옵니다. 하루 최대 3회 가져오기. 관리자는 **Administration → Base backup converter**에서 아무 실시간 기지로 변환기에 새 부품 유형을 학습시킬 수 있으며, 게임 업데이트마다 한 번씩 해 두어야 합니다.
- **코리올리 폭풍 단계**: 포털의 Field conditions 패널이 이제 심부 사막 와이프까지 카운트다운하고 폭풍의 단계(6시간 Communinet 경보, 약 9시간의 형성, 약 1시간의 절정, 그다음 와이프와 초기화)를 각 시각은 내 시간대로, 현재 단계는 표시와 함께 보여 주며, 폭풍이 지우는 것과 안전하게 남는 것도 알려 줍니다. 실시간 지도의 코리올리 타일은 현재 단계를 알려 주고, 원정 출발 점검은 이제 폭풍 형성 시간을 계산에 넣어 와이프 최소 1~2시간 전에 떠나라고 안내합니다. 시각은 서버의 콘솔에서 가져오며, 콘솔이 주기를 보고하지 않으면 주간 초기화(화요일 10:00 UTC, 공식 북미)가 대신 쓰이고 패널에 그 사실이 표시됩니다.

### 수정

- **포털 페이지가 다시 빠르게 열림**: 포털 페이지(Holdings, Upkeep, Storage, Character, Progression 등)를 클릭하면 대시보드가 콘솔에서 캐릭터 전체를 다시 읽느라 30초에서 1분까지 걸릴 수 있었습니다. 이제 클릭하는 순간 로딩 윤곽이 나타나고, 캐릭터는 보관된 채 백그라운드에서 새로 고쳐지며(첫 방문만 기다림), 길드는 멤버마다 모든 길드를 확인하는 대신 공유된 길드 목록 하나에서 찾고, 콘솔의 느린 응답 하나가 페이지를 약 10초 넘게 붙잡을 수 없습니다.
- **3D 지도 보기 제거**: 3D 지형 보기는 모습이 어색했고 RedBlink 콘솔에도 없기 때문에, 이제 모든 지도가 더 선명하고 더 빨리 로드되는 2D 보기로 열립니다.
- **기지 3D 미리보기 제거**: 기지의 3D 미리보기가 해당 페이지, Bases 페이지의 버튼, 사용하던 모든 3D 모델 파일과 함께 제거되었고, 예전 하가 분지 3D 지형 파일도 제거되었습니다. 대시보드 다운로드 크기가 약 200 MB 줄었습니다. Bases 페이지의 설계도 다운로드는 계속 사용할 수 있습니다.

### 업그레이드 참고

- 서버에서 바꿀 것은 없습니다. 지도에 저장한 레이어 선택은 그대로 유지됩니다.
- Service status에 봇이 보이려면 봇에 `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`(대시보드의 `BOT_API_TOKEN`)이 필요하며, 이미 알림과 순위표에 쓰고 있는 설정입니다. 기록은 업데이트 후 첫 1분부터 쌓이기 시작합니다.
- Dune Docker가 스스로 업데이트되게 하려면: 대시보드에 `DUNE_WEBHOOK_SECRET`(16자 이상)과 `DUNE_ADMIN_PASSWORD`(콘솔 관리자 비밀번호. 콘솔 API 키로는 업데이트를 시작할 수 없음)를 설정한 다음, 콘솔에서 URL `https://<your dashboard>/api/v2/updates/dune-docker`, 같은 서명 비밀값, 두 **Updates** 이벤트로 **Generic JSON** 웹훅을 추가하세요. `DUNE_AUTO_UPDATE`로 설치 대상을 고릅니다: `game,console`(기본값), `game`, `console`, `off`. 비밀번호가 전송되려면 `DUNE_API_URL`이 HTTPS(또는 사설 주소)여야 합니다.
- 기지 백업: 대시보드가 쓰는 콘솔 API 키에는 변환한 기지를 플레이어에게 보내기 위한 **bases: import-backup** 권한과, 관리자 페이지의 **Learn from live base**를 위한 **bases: export-backup** 권한이 필요합니다.
- 페이지가 여전히 느리면 대시보드가 쓰는 콘솔 API 키(`DUNE_API_KEY`)를 확인하세요. 만들 때 더 많이 고르지 않았다면 콘솔은 키마다 분당 60건의 요청만 허용하는데, 대시보드에는 훨씬 더 많이 필요합니다. 콘솔의 **Settings → API keys**에서 **Requests per Minute**를 3000 이상으로 설정한 새 키를 만들어 `DUNE_API_KEY`에 넣으세요.

## [2.0.22] - 2026-12-07

### 새 기능

- **게임 아트 추가**: 최신 게임 업데이트의 아이템 이미지 19개를 새로 넣고 457개를 갱신했습니다. 게임이 공용 아이콘으로 그리는 아이템(세트 변형, 색상 견본, 계약)은 이제 빈 칸 대신 그 아이콘을 보여 줍니다. 이미지는 RedBlink 콘솔에서 가져왔습니다.
- **전문화 키스톤**: 캐릭터 페이지에 각 전문화 트리가 게임 아이콘과 레벨과 함께 표시되고, 펼칠 수 있는 키스톤 목록에서 보유한 키스톤에 체크가 표시됩니다.
- **캐릭터 페이지의 커스터마이징, 연구, 동상**: 새 패널에서 캐릭터가 해금한 치장 아이템을 이미지와 함께, 연구 진행도를 게임의 카드 모양 그대로 그린 물의 규율 탭과 함께 보여 줍니다. 생존 항목에는 동상 중첩도 표시됩니다.
- **보관 중인 차량**: 게임이 명단을 비우기 때문에 차량 백업이나 회수 대기 보관 중인 내 차량이 보이지 않았습니다. 이제 함대 페이지에 어느 쪽인지 알려 주는 배지와 함께, 캐릭터 페이지에 보관한 시각과 함께 표시됩니다. 저희 이미지가 없는 차량(Battle Tank 등)은 게임 아이콘을 사용합니다.
- **발전기 연료 용량**: 보유 자산 카드에 기지의 발전기 연료와 발전기가 담을 수 있는 양을 "250 / 998 cells"처럼 보여 줍니다. "+"는 용량이 알려지지 않은 발전기(동위원소 발전기 등)가 있다는 뜻이라 실제 용량은 더 큽니다.
- **랜즈라드 기록**: 포털 랜즈라드 패널 아래에 연결된 새 **Landsraad history** 페이지에서 최근 12개 임기의 승자, 의석 보유 가문, 시행 중인 칙령과 선출된 칙령, 각 가문의 결과를 문장과 함께 보여 주고, 칙령 목록에서 시행 중·선출됨·순환 중·비활성화 여부를 알려 줍니다. 포털의 랜즈라드 패널에도 가문 문장과 칙령 이미지가 표시됩니다.
- **진짜로 열리는 어드벤트 캘린더 문**: 이제 모든 문이 숫자를 감싼 리스와 놋쇠 손잡이가 달린 작은 나무 문처럼 보이고, 오늘의 문은 열 때까지 빛납니다. 문을 누르면 경첩을 축으로 열리며 금빛 반짝임과 함께 선물이 나타나므로, 열기 전까지 안에 무엇이 있는지는 비밀입니다. 아직 열리지 않은 문은 서리로 덮여 열리는 날짜를 보여 주고, 카운트다운은 플립 시계 카드에 표시되며, 지팡이 사탕 막대가 받은 선물 수를 보여 줍니다. 움직임 줄이기를 선호하는 사용자에게는 문이 열리는 대신 부드럽게 사라지는 효과가 표시됩니다.

### 수정

- **도착한 어드벤트 선물에 더 이상 "확인 중"이 표시되지 않습니다**: 인벤토리에 도착한 선물도 게임 서버의 응답이 대시보드가 기대한 형태로 전달을 증명하지 못해 "확인 중"으로 남을 수 있었습니다. 이제 대시보드는 플레이 중에 아이템을 전달할 때 게임 서버가 직접 한 확인도 받아들이며, 응답으로도 증명되지 않으면 인벤토리의 아이템을 다시 세어 있으면 선물을 전달됨으로 표시합니다. 여전히 확인할 수 없는 선물에는 **아직 확인되지 않음**과 **받았어요** 버튼이 표시되어 도착한 선물을 직접 표시할 수 있습니다(어느 경우에도 두 번 보내지 않습니다). 또한 선물은 로그아웃이나 맵 이동 중 온라인 목록에서 빠진 것만으로 보내지 않고, 게임이 완전히 오프라인이라고 알릴 때까지 기다립니다.

### 업그레이드 참고

- 새 데이터에는 2026년 12월 이후의 RedBlink 콘솔(v1.4.75 이상)이 필요합니다. 이전 콘솔에서는 해당 패널에 데이터를 사용할 수 없다고 표시되고 나머지는 그대로 작동합니다. 랜즈라드 기록은 콘솔 API 키에 이미 있는 `landsraad:read` 범위를 사용합니다.

## [2.0.21] - 2026-12-07

### 새 기능

- **모든 페이지에 더 산뜻하고 현대적인 모습**: 모든 페이지가 하나의 앱처럼 느껴지도록 대시보드 전체의 디자인을 다듬었습니다. 카드와 패널은 모서리가 더 부드럽게 둥글고, 테두리는 더 가볍고, 깊이감이 겹겹이 표현됩니다. 페이지 제목은 더 커졌고 아래에 서서히 사라지는 호박색 선이 있으며, 버튼, 텍스트 상자, 드롭다운, 탭은 같은 둥근 모양을 쓰고 클릭하면 은은하게 빛납니다. 순위표와 다른 표는 열 제목이 차분해지고, 숫자 열이 고르게 정렬되며, 포인터 아래 행이 강조됩니다. 진행 막대는 둥글고, 상태 배지는 색이 입혀졌으며, 알림은 두꺼운 테두리 대신 얇은 색 막대를 씁니다. 상단 바의 메뉴 버튼과 드롭다운도 이에 맞게 둥글어졌습니다. 휴대폰에서는 페이지가 화면 너비를 조금 더 쓰고 카드는 같은 둥근 스타일을 유지합니다. Arrakis의 따뜻한 모래색과 어두운 색, 연말 조명은 그대로입니다.

### 수정

- **포털이 지난 방문이 아닌 오늘의 세계를 표시**: 한동안 조용하면 포털의 첫 로드에서 누군가 마지막으로 열었을 때의, 때로는 몇 시간 지난 데이터를 보여 주었습니다. 그래서 활동 히트맵에 "(오래됨)"이 표시되고, 카운트다운이 틀렸으며, **플레이어 소속** 막대는 맵을 바꾸기 전까지 사용할 수 없다고 표시했습니다. 이제 2분보다 오래된 데이터는 절대 표시하지 않고, 페이지가 몇 초 기다려 새 데이터를 받습니다. 소속 집계는 페이지를 제공할 때 읽으므로 첫 집계가 도착하자마자 막대가 나타나고, Coriolis와 Landsraad 카운트다운은 페이지가 열려 있는 동안 계속 흐릅니다. 첫 소속 집계가 실패하면 방문할 때마다가 아니라 5분 뒤에 다시 시도하며, 대시보드 로그에 이유가 나옵니다.
- **깔끔해진 Landsraad 패널**: 포털의 Landsraad 패널을 포털의 나머지 부분과 어울리도록 다시 만들었고 휴대폰에서도 더 잘 읽힙니다. 제목 옆에 임기 카운트다운, 각 진영이 차지한 가문(차지한 가문과 미정인 가문을 보여 주는 얇은 막대 포함), 의석을 가진 가문, 시행 중인 칙령과 다음 칙령, 내 현지 시간 기준 임기 종료 시각, 그리고 보드의 모든 가문과 승자 또는 접전 정도를 보여 주는 접이식 목록을 표시합니다. Atreides, 중립, Harkonnen 색은 포털의 모래색과 스파이스 색에 어울리도록 차분하게 조정했고, 각 진영의 수, 이름, 비율은 각자 줄에 두어 어색하게 줄바꿈되지 않으며, 막대에 몇 명의 캐릭터를 언제 집계했는지 표시합니다. 포털의 다른 작은 수정: "1 bases" 대신 "기지 1개", "차량 1대"로 표시하고, Exchange 카드는 아이템 수가 보고되지 않을 때 더 이상 대시를 표시하지 않습니다.
- **주간 상금이 더 이상 "관리자 대기 중"에 멈추지 않음**: 게임 서버가 주간 Solaris 또는 던전 런 상금 지급을 확인하지 않으면 상금이 관리자 대기 중으로 표시되었지만, 관리자가 조치할 화면이 없어 계속 멈춰 있었습니다. 이제 관리자는 관리 메뉴의 **주간 상금 지급**(`/admin/prizes`)에서 확인되지 않은 모든 상금을 우승자, 주, 지급 직전 Solaris 잔액과 현재 잔액과 함께 보고, 잔액이 상금만큼 늘었는지 확인할 수 있습니다. Console에서 확인한 뒤 상금을 **지급됨**(다시 보내지 않으며, 상금은 여전히 우승자의 주간 Solaris 증가분에 포함되지 않음) 또는 **미지급**(우승자가 다음에 오프라인일 때 자동으로 다시 지급됨)으로 표시하세요. 모든 결정에는 평소의 관리자 확인과 사유가 필요하며 감사 로그에 남습니다. 이번 릴리스부터의 지급은 보내기 전 잔액을 기록하며, 이전 지급은 "기록 없음"으로 표시됩니다.
- **지급된 상금을 지급된 것으로 인식**: Solaris 지급에 대한 게임 서버의 응답을 읽을 수 없거나 새 잔액이 없거나(또는 응답이 오지 않으면), 대시보드는 이제 포기하기 전에 우승자의 잔액을 다시 읽습니다. 지급 후 예상 잔액과 정확히 같으면 지급이 완료된 것으로 보므로, 실제로 도착한 상금은 관리자를 기다리지 않고 자동으로 지급됨으로 표시됩니다. 카지노 입금과 출금에도 적용됩니다. 어떤 것도 두 번 보내지 않으며, 게임이 온라인으로 보고하는 플레이어는 여전히 관리자에게 맡겨지고, 콘솔 로그에 무엇이 일치하지 않았는지 표시됩니다.
- **상금은 우승자가 정말 오프라인일 때까지 대기**: 게임 서버에는 Offline, Logging out, Online 세 가지 상태가 있고 온라인 플레이어 목록은 Online만 보여 줍니다. 로그아웃 중이거나 맵 사이를 이동 중인 우승자는 목록에 없어서 그 순간 지급되었고, 그 뒤 게임 서버의 응답이 오프라인이 아니라고 하여 상금이 도착했는데도 관리자에게 넘겨졌습니다. 이제 대시보드는 지급 전에 게임 서버에 우승자 상태를 직접 묻고, Offline일 때만 지급합니다.

## [2.0.20] - 2026-12-06

### 새 기능

- **Pterodactyl egg가 스스로 업데이트됩니다**: `PTERODACTYL_URL`과 애플리케이션 API 키(`PTERODACTYL_APPLICATION_KEY`)가 있으면, 새 릴리스마다 서버의 시작 명령과 Docker 이미지뿐 아니라 대시보드의 egg도 업데이트됩니다. 새 설정은 기본값과 함께 Startup 탭에 나타나고, 바뀐 설명·기본값·규칙은 새로 고쳐지며, 사라진 설정은 제거되고, 설치 스크립트와 이미지도 릴리스를 따라갑니다. egg 설명에는 해당 릴리스가 표시되며, 이미 설정한 값은 절대 바뀌지 않습니다. Pelican 패널에서는 API가 직접 처리합니다(키에 Eggs 읽기와 쓰기 권한). Pterodactyl의 API는 egg를 수정할 수 없으므로, 그곳에서는 `PTERODACTYL_ADMIN_USER`와 `PTERODACTYL_ADMIN_PASSWORD`(2단계 인증을 쓰면 `PTERODACTYL_ADMIN_TOTP_SECRET`도)로 관리 영역에 로그인해 새 egg를 가져오고 확인한 뒤 로그아웃합니다. 패널의 reCAPTCHA는 꺼져 있어야 합니다. 관리자 로그인이 없으면 새 egg는 `.arrakis/pterodactyl-egg.json`으로 저장되고, 콘솔이 릴리스마다 한 번 무엇이 다른지 알려 줍니다. 대시보드 자신의 egg만 바뀌며, 실패한 로그인은 빨라도 6시간 뒤에 다시 시도하고, `PTERODACTYL_EGG_SYNC=false`면 egg를 건드리지 않습니다.
- **모든 설정을 패널에서**: 이제 egg의 모든 변수를 서버의 Startup 탭에서 보고 수정할 수 있습니다. 예전에는 패널 관리자만 볼 수 있던 비밀 값도 포함되며, egg에는 `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET`, `ARRAKIS_ENV_MIGRATE`도 추가되었습니다. 서버의 Startup에 접근할 수 있는 사람은 누구나 비밀 값을 읽을 수 있으니, 믿을 수 있는 사람에게만 그 권한을 주세요.
- **가공된 얼음 순위표**: 순위표 아래에 새 **가공된 얼음** 페이지가 생겨 소지한 양과 소유한 기지에 보관된 양을 합친 가공된 얼음으로 캐릭터 순위를 매기며, 각 줄에 내역과 검색창을 보여 줍니다. 공동 소유 기지는 소유자에게만 집계되고, 게임 콘솔은 모두를 위해 최대 10분마다 한 번 읽습니다.
- **최고의 기지 건축가**: 순위표 아래에 새 **기지 건축가** 페이지가 생겨 소유한 기지의 건축 부품 수, 그다음 설치물 수로 캐릭터 순위를 매기며, 각자의 기지 수와 검색창을 보여 줍니다. 게임 콘솔 읽기는 가공된 얼음 페이지와 공유합니다.
- **Atreides 대 Harkonnen 막대**: 포털의 Landsraad 패널이 이제 서버 플레이어가 가문별로 어떻게 나뉘는지 하나의 막대로 보여줘요. 왼쪽은 초록색 Atreides, 가운데는 흰색 중립, 오른쪽은 빨간색 Harkonnen이며 각각의 인원과 비율도 함께 나와요. Console 플레이어 목록에는 어느 가문에 합류했는지가 없어서, 각 캐릭터는 진영 평판이 더 높은 가문으로 집계돼요. 평판이 없거나 양쪽이 같으면 중립이에요. 한 번의 집계를 모두가 함께 쓰고, 최대 15분마다 새로 고쳐요. 봇의 새 `/factions`도 `GET /api/v1/bot/factions`에서 같은 숫자를 읽어요.

### 업그레이드 참고

- Pterodactyl에서는 새 관리자 로그인 설정이 생기도록 2.0.20 egg를 한 번만 직접 가져오고(Admin → Nests → egg → Update Egg) 값을 채우세요. 그 뒤로는 업데이트 후 다음 서버 재시작부터 egg가 모든 릴리스를 자동으로 따라갑니다.

## [2.0.19] - 2026-12-06

### 새 기능

- **더 깔끔한 내비게이션 바**: 상단 바 항목이 11개에서 8개로 줄었습니다: **홈**, **포털**, **자산**, **월드**, **커뮤니티**, **순위표**, **카지노**, **개인**. **자산**에는 기지(보유 자산, 유지 관리, 보관함, 3D 미리보기)와 함대가, **월드**에는 Polar Sink를 포함한 모든 실시간 지도가 마켓 및 기지 마켓과 함께 들어 있습니다. **커뮤니티**는 길드, 채팅 및 도움말, 이벤트 및 시즌, 소식 및 상태로 나뉘었고, Solaris·던전·PvP·플레이 시간 순위표와 명예의 전당은 별도의 **순위표** 메뉴로 모였습니다. **개인**은 이제 캐릭터와 진행 상황으로 시작합니다. 모든 페이지는 여전히 바에서 한 번의 클릭으로 열리고, 각 메뉴는 그룹 수에 맞는 너비로 표시되며, 페이지마다 고유 아이콘이 있어 구분하기 쉽습니다. 휴대폰에서는 메뉴의 각 섹션이 탭해서 여는 한 줄로 접히고, 지금 보고 있는 페이지의 섹션은 펼쳐진 채로 열립니다. 대시보드의 모든 언어로 번역되었습니다.

## [2.0.18] - 2026-12-05

### 새 기능

- **PvP 리더보드**: 커뮤니티 아래 새 **PvP** 페이지가 게임 콘솔이 기록한 전투 기록(캐릭터 페이지와 같은 수치)을 바탕으로 플레이어를 PvP 처치 수, 그다음 적은 사망 수 순으로 정렬하고 각 플레이어의 사망 수와 K/D 비율을 보여 줍니다. 플레이어 간 전투만 집계되므로 폭풍, 모래벌레, 낙하로 인한 사망은 절대 포함되지 않으며, PvP 전투를 한 적 없는 플레이어는 표시되지 않습니다. 최근 플레이어 처치와 콘솔이 언제부터 기록했는지도 보여 줍니다. 1분에 한 번 공유되는 읽기로 모든 방문자에게 제공됩니다. 봇의 새 `/leaderboard pvp`와 실시간 PvP 게시물도 같은 순위를 사용합니다. 대시보드의 모든 언어로 번역되었습니다.
- **명예의 전당**: 커뮤니티에 새 **명예의 전당** 페이지가 추가되어 최근 8주간 주간 솔라리스 레이스와 던전 공략 레이스의 시상대, 그리고 주간 최다 우승 캐릭터를 보여 줍니다. 저장된 주간 결과를 읽으므로 게임 서버에 부담이 없습니다. 봇의 새 `/leaderboard halloffame`도 같은 결과를 사용합니다.
- **순위표에서 플레이어 찾기**: **PvP**와 **플레이 시간** 페이지에 검색창이 생겼습니다. 캐릭터 이름 일부를 입력하면 일치하는 행만 실제 순위와 함께 표시됩니다. 대소문자와 악센트는 상관없고, 결과는 공유할 수 있는 링크입니다.
- **RSS로 릴리스 노트 받기**: 변경 기록에 **RSS 피드** 링크가 생겼고, 대시보드용과 봇용 피드(`/changelog/feed.xml` 및 `/changelog/feed.xml?project=bot`)가 있어 피드 리더나 Discord 피드 봇으로 새 릴리스를 따라갈 수 있습니다.
- **카지노 솔라리스 입금이 더 쉬워졌습니다**: 지갑의 **입금 및 출금** 상자가 이제 시작하기 전에 모든 것을 확인합니다. 게임 캐릭터가 연결되었는지, 게임에서 로그아웃했는지(**다시 확인** 버튼 포함), 캐릭터와 카지노 지갑에 솔라리스가 얼마나 있는지 보여 줍니다. 입금과 출금은 큰 버튼 두 개가 되었고, 빠른 금액(1,000, 10,000, 100,000, **전액**)을 한 번에 입력할 수 있으며, 가진 것보다 큰 금액은 확인 전에 알려 줍니다. 카지노 로비에는 바로 그곳으로 가는 **솔라리스 입금** 버튼이 있습니다.

## [2.0.17] - 2026-12-04

### 새 기능

- **플레이 시간 리더보드**: 커뮤니티 아래 새 **플레이 시간** 페이지가 캐릭터 페이지에 표시되는 것과 같은 값인 총 플레이 시간으로 모든 캐릭터의 순위를 매기며, Solaris 및 던전 리더보드 옆에 한 페이지 50명씩 보여 줍니다. Console에서 5분마다 새로 고쳐지고 모든 방문자가 공유하므로, 열어도 게임 서버에 추가 부담이 없습니다. 봇의 새 `/leaderboard playtime`과 실시간 플레이 시간 게시물도 같은 순위를 사용합니다. 대시보드의 모든 언어로 번역되었습니다.

## [2.0.16] - 2026-12-04

### 새 기능

- **주간 Solaris 레이스가 30초마다 플레이어를 확인**: 게임 중인 모든 사람의 Solaris를 10분마다 하는 전체 업데이트 사이에 30초마다 다시 읽으므로, **이번 주** 순위와 Solaris 리더보드가 온라인 플레이어가 버는 금액을 따라잡습니다. 은행의 Solaris는 소지하거나 기지에 보관한 코인과 똑같이 집계되며, 주간 표에는 이제 증가량 옆에 각 캐릭터가 은행, 소지, 기지 보관함에 가진 금액도 표시됩니다. 잠시 읽지 못한 캐릭터도 이제 주간 순위에서 빠지지 않고 자리를 지킵니다. `SOLARIS_LIVE_SECONDS`로 간격을 바꿀 수 있고(최소 30), `0`이면 꺼집니다. 온라인 캐릭터만 읽으므로 부하는 플레이 중인 인원에 따라 달라집니다.
- **더 많은 캐릭터 통계**: 캐릭터 페이지에 새 **생존** 패널이 생겨 체력, 수분, 스파이스 중독, 열 탈진(**일사병** 태그 포함), 그리고 게임이 저장하기 시작하면 게임 업데이트 1.6.0의 추위 게이지와 동상 단계를 보여 줍니다. 새 **전투 및 활동** 패널은 Console이 기록한 전투 기록을 바탕으로 한 PvP 처치, PvP 사망, K/D 비율, 던전 완료 횟수, 총 플레이 시간, 지니고 있는 가공된 얼음을 보여 줍니다.
- **딥 데저트가 2D로 열리고 지형을 기억**: 딥 데저트 지도는 이제 3D 장면보다 훨씬 빨리 뜨는 평면 지도로 열립니다(**3D 지도** 버튼은 여전히 한 번 클릭이면 됩니다). 지형이 한 번 그려지면 브라우저가 현재 Coriolis 배치에 대한 이미지를 저장해 두었다가 다음 방문 때 바로 보여 주고, 그 아래에서 실시간 지형을 불러옵니다. 지형 파일 자체도 이제 매시간 다시 내려받지 않고 릴리스가 바꿀 때까지 브라우저에 보관됩니다.
- **휴대폰에서 딥 데저트 지형 표시**: 그래픽 칩이 데스크톱 텍스처 형식을 지원하지 않는 휴대폰과 태블릿에서도 이제 딥 데저트 평면 지형이 "EXT_texture_compression_bptc is not available" 오류 없이 그려집니다. 이런 기기는 같은 텍스처를 압축 없이 내려받습니다(처음 한 번만 약 3MB 추가).

### 수정

- **더 명확한 길드 채팅 오류**: 브로커가 길드 채팅 메시지를 거부하면(대개 대시보드의 브로커 사용자에게 아직 `chat.guild.*` 쓰기 권한이 없기 때문), 이제 로그가 그 사실과 함께 길드 채널을 알려 줍니다. 예: `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. 이전에는 전혀 관계없는 "checking chat.map" 탓으로 돌렸습니다. 메시지는 "알 수 없음" 대신 바로 **실패**로 표시되며, 이미 거부한 브로커에 연달아 세 번 보내지도 않습니다.
- **길드 채팅이 메시지가 아무에게도 닿지 않은 이유를 알려 줌**: 길드 멤버 중 아무도 게임에 접속해 있지 않으면 그 길드 채널을 듣는 사람이 없어 RabbitMQ가 길드 채팅 메시지를 돌려보냅니다. 대시보드는 이제 단순한 "보낼 수 없습니다" 대신 "받을 수 있는 길드원이 게임에 접속해 있지 않습니다"라고 알려 주고 로그에 남기며, 재시작 후 첫 길드 메시지는 실패하지 않고 연결을 잠시 기다립니다.
- **더 조용한 콘솔**: 업데이트 감독 프로세스가 더 이상 확인할 때마다 "Up to date"를 기록하지 않습니다. 대시보드가 시작될 때 한 번, 그리고 버전이 바뀐 뒤에만 다시 표시하며, 찾은 업데이트, 설치, 실패한 확인은 계속 표시됩니다. 봇이 매분 읽는 봇 알림 피드도 더 이상 5분마다 `GET /api/v1/bot/reminders → 200` 줄을 출력하지 않습니다. 이 줄은 `LOG_LEVEL=DEBUG`에서 보이며, 실패한 요청은 계속 경고를 기록합니다.
- **모든 페이지가 더 빠르게**: 실시간 지도를 열면 대시보드 서버가 캐시 태그를 계산하려고 모든 지도 이미지와 지형 파일을 텍스트로 변환했고, 파일마다 약 0.25초씩 서버 전체가 멈췄습니다. 한 사람이 딥 데저트를 열기만 해도 다른 모든 페이지가 몇 초씩 지연됐습니다. 이제 파일은 그대로 전송되며, 이미 파일을 가진 브라우저는 파일 전체 대신 빠른 "변경 없음" 응답을 받습니다.
- **훨씬 작아진 지도**: 화면에 맞춘 Hagga Basin이나 딥 데저트 지도는 이제 합계 23MB인 지도 타일 4장 대신 0.5MB 이미지 한 장을 불러옵니다. 최대 해상도 타일은 필요할 만큼 확대했을 때만 불러오며, 그려진 딥 데저트 지형 뒤에서는 절대 불러오지 않습니다. 3D 장면도 작은 이미지를 사용합니다. 딥 데저트 첫 방문은 약 33MB에서 약 10MB로 줄었고, 이후 방문은 브라우저 캐시에서 불러옵니다.
- **더 가벼운 글꼴**: 사이트의 두 글꼴을 이제 압축(WOFF2)해서 보내므로 첫 방문 시 830KB 대신 260KB입니다.
- **Discord를 기다리지 않음**: 30분마다 Discord에서 로그인을 다시 확인합니다. 세션이 아직 유예 기간 안에 여유 있게 들어와 있는 동안에는 페이지가 그 응답을 최대 1.5초만 기다린 뒤 계속 진행하며, Discord가 걸리는 만큼 기다리지 않습니다. 포털의 월드 요약도 새 데이터를 불러오는 동안 마지막 측정값으로 표시되어, 방문자가 30초마다 기다릴 필요가 없습니다.

## [2.0.15] - 2026-12-04

### 새 기능

- **실시간 채팅에 길드 채팅 추가**: 캐릭터를 연결한 멤버는 이제 실시간 채팅 선택기에서 자기 길드의 채팅을 **길드 채팅 · <길드 이름>**으로 볼 수 있습니다. 길드가 게임에서 하는 말을 지도 채팅처럼 기록, 검색, 음소거와 함께 보고 답할 수도 있습니다. 메시지는 게임 속 길드원 모두에게 전달됩니다. 게임에서 길드 채팅과 파티 채팅은 같은 채널이므로 둘 다 해당됩니다. 길드의 채팅은 그 길드원만 볼 수 있습니다. 대시보드는 Console의 길드 명단에서 캐릭터를 확인하고, 채팅이 열려 있는 동안 매분 다시 확인하며, 확인할 수 없으면 아무것도 보여 주지 않습니다. 기본값은 꺼짐이며 `CHAT_GUILD_ENABLED=true`로 켭니다. 브로커 사용자에게 `chat.intercept` 읽기 권한과 `chat.guild.*` 쓰기 권한이 필요합니다(실시간 채팅 가이드 참고). 이로써 로드맵 항목 #27이 완료됩니다.
- **헤더에 버전 표시**: Arrakis Control 로고 옆 작은 배지가 이제 "V2"가 아니라 실행 중인 대시보드 버전(예: **v2.0.15**)을 보여 주므로, 업데이트가 왔는지 한눈에 알 수 있습니다. 마우스를 올리면 "대시보드 버전"과 번호가 표시됩니다.
- **Discord용 번역된 릴리스 노트**: 변경 기록 API가 `?lang=`(대시보드의 모든 언어)를 받아 각 릴리스의 번역된 노트를 영어 노트와 함께 반환합니다. 그래서 변경 기록 게시물에 있는 봇의 **번역** 버튼이 멤버에게 자기 언어로 된 노트를 보여 줄 수 있습니다. 번역은 `docs/changelog/translations/<language>/bot.md`와 `dashboard.md`에 영어 노트와 같은 형식으로 둡니다. 영어 노트와 항목별로 더 이상 맞지 않는 번역은 업데이트될 때까지 제외되며, `?lang=`이 없으면 API는 이전과 똑같이 응답합니다.
- **Discord에 참여하세요**: 랜딩 페이지와 로그인 페이지에 커뮤니티 Discord 링크([discord.gg/crimsonskies](https://discord.gg/crimsonskies))가 생겼고, 아직 서버에 없어서 로그인이 거부되면 메시지에서 바로 초대 링크로 갈 수 있습니다. `DISCORD_INVITE_URL`로 링크(`discord.gg` 또는 `discord.com/invite` 주소)를 바꾸고, `off`로 숨길 수 있습니다.

## [2.0.14] - 2026-12-03

### 새 기능

- **크리스마스 어드벤트 캘린더**: 커뮤니티 아래 새 **어드벤트 캘린더** 페이지에 12월 1일부터 크리스마스 당일까지 하루에 하나씩 25개의 문이 있고, 문마다 게임 내 무료 아이템이 있습니다. 초반의 물컵과 치료 키트부터 플라스타늄 주괴, 크리스마스 이브의 향신료 술, 크리스마스 당일의 **The Emperor's Wings Mk6**까지 있습니다. 매일 미국 동부 시간 자정에 새 문이 열리고 다음 문까지 카운트다운이 표시되며, 놓친 문은 12월 말까지 열려 있습니다. **선물 받기**는 게임 중에도 언제든 누를 수 있으며, 아이템은 로그아웃 후 1~2분 안에 연결된 캐릭터에 추가됩니다. 플레이어당 문 하나에 선물 하나입니다.
- **크리스마스 분위기**: 12월 1일부터 새해 첫날까지 상단 바를 따라 반짝이는 전구가 걸리고, 바에 빨강과 초록이 조금 더해집니다. 기기가 동작 줄이기를 요청하면 전구는 멈춰 있습니다.
- **10개 언어 추가**: 영어, 독일어, 프랑스어 외에 이제 하단의 언어 메뉴에서 중국어(간체 또는 번체), 이탈리아어, 일본어, 한국어, 폴란드어, 포르투갈어(브라질), 러시아어, 스페인어, 튀르키예어를 고를 수 있습니다. 모든 페이지, 메뉴, 로그인 페이지가 번역되었고 날짜와 숫자도 언어에 맞춰 표시됩니다. 처음 방문할 때 브라우저 언어가 이 중 하나면 대시보드가 그 언어를 고릅니다. Discord의 다른 언어는 이후 릴리스에서 추가됩니다.
- **Polar Sink 지도**: 게임 업데이트 1.6.0의 얼어붙은 남쪽이 지도 아래에 전용 실시간 지도를 갖게 되었습니다. 레벨 지도 이미지, **빙붕** 레이어(끄면 얼음 아래가 보입니다), 그리고 **지역** 빙모, 극지 툰드라, 샤카드의 이권 지역이 표시됩니다. 극지 동굴, Facility 던전, 열원, 새 자원인 빙하 얼음, 회수한 플라스틱, 방사능 부품은 게임 아이콘으로 나타납니다. 평면 지도이며, 3D 보기는 Hagga Basin과 딥 데저트에만 있습니다.
- **1.6.0 아이템 이미지**: 게임 업데이트 1.6.0의 새 아이템 이미지 408개와 그림이 바뀐 기존 이미지 49개를 추가해, 보관함, 탈것, 시장에 새 장비가 보입니다.
- **더 선명한 딥 데저트 지형**: 딥 데저트 평면 지도를 새 렌더러로 그립니다. 바위는 게임 자체 텍스처로 칠하고 게임의 노멀로 조명하며, 절벽 틈은 메워지고, 실드 벽과 지도 가장자리 너머의 모래도 그려지며, 작은 조각은 더 빨리 불러옵니다. 새 **등고선** 레이어는 위에서 내려다볼 때 음영만으로는 보이지 않는 높이 변화를 표시합니다.
- **더 빠른 자동 업데이트**: 업데이트 감독자가 이제 2분마다 GitHub를 확인합니다(`AUTO_UPDATE_INTERVAL_MINUTES`가 `AUTO_UPDATE_INTERVAL_HOURS`를 대체하며, 새 설정이 없으면 이전 설정이 계속 작동합니다). `AUTO_UPDATE_GITHUB_TOKEN`이 없으면 GitHub가 서버당 시간당 익명 요청 60개만 허용하므로 최대 5분마다 확인합니다. 토큰이 있으면 변경 없는 응답은 비용이 들지 않습니다. GitHub 속도 제한에 도달하면 다시 묻지 않고 GitHub의 초기화 시간까지 기다립니다. `/api/v2/updates/github`의 릴리스 웹훅을 쓰면 새 릴리스가 30초가 아니라 약 10초 만에 설치됩니다.
- **업데이트용 Pterodactyl 패널 지원**: `PTERODACTYL_URL`과 애플리케이션 API 키(`PTERODACTYL_APPLICATION_KEY`, Servers 읽기 및 쓰기)가 있으면 감독자는 설치하는 각 릴리스의 egg에 맞춰 서버의 시작 명령과 Docker 이미지를 유지하고, 다른 설정은 건드리지 않습니다. 클라이언트 API 키(`PTERODACTYL_CLIENT_KEY`)가 있으면 변경이 적용되도록 서버를 한 번 재시작합니다. Pterodactyl은 API로 egg를 수정할 수 없으므로, 새 egg가 추가하는 변수는 콘솔에 이름이 표시됩니다. 대시보드 자체는 이 키들을 절대 보지 않습니다.

### 수정

- **올바른 딥 데저트 구역**: 구역 격자와 모든 구역 라벨이 이제 게임이 직접 그리는 칸(약 269,650 × 269,217 단위)을 사용합니다. 예전의 250,000 단위 정사각형은 중심에서 조금만 떨어져도 지도, 원정, 웨이포인트 링크에서 잘못된 구역에 넣었습니다.
- **탈것은 자기 지도에만 표시**: 각 지도는 이제 기록에 그 지도가 적힌 탈것만 보여 주므로, 딥 데저트의 탈것이 더 이상 Hagga Basin에 나타나지 않습니다.
- **새 마커 종류도 범례에 표시**: 지도 범례가 이미 알던 종류만이 아니라 게임이 나중에 추가하는 것까지 포함해 현재 읽기의 모든 마커 종류를 나열합니다.

### 업그레이드 참고

- 어드벤트 캘린더는 시즌 보상처럼 Console을 통해 아이템을 전달하므로, 플레이어 쓰기 권한이 있는 `DUNE_API_KEY`가 필요합니다. 없으면 수령 요청이 보관되고 전달이 설정되면 아이템이 도착합니다. `ADVENT_CALENDAR=false`는 캘린더를 끄고, `HOLIDAY_THEME`(`auto`, `on`, `off`)로 크리스마스 분위기를 조절합니다.
- Polar Sink에는 게임 업데이트 1.6.0을 아는 Console이 필요합니다. 이전 Console에서는 그 페이지에 "Polar Sink needs a Console updated for game update 1.6.0"가 표시되고 다른 것은 바뀌지 않습니다. 위치는 1.6.0 테스트 클라이언트에서 가져왔으며 실제 1.6.0 서버에서 아직 확인이 필요합니다.
- 새 지형에는 이전처럼 WebGL2와 BC7 텍스처를 지원하는 브라우저가 필요하며, 그렇지 않으면 평면 지도 이미지가 표시됩니다. 처음에 약 12 MB를 한 번 내려받아 캐시하고, 코리올리 초기화 때는 약 0.25 MB만 다시 내려받습니다.
- 대시보드 egg가 이제 `ghcr.io/pterodactyl/yolks:nodejs_22` 대신 `ghcr.io/ptero-eggs/yolks:nodejs_22` 이미지(Node.js 22, 관리되는 Pterodactyl eggs 프로젝트)를 사용합니다. 새 egg를 가져오세요. 이전 이미지의 서버도 계속 작동하며, 패널 연동이 설정되어 있으면 감독자가 전환하고 한 번 재시작합니다. 그렇지 않으면 서버의 Startup 탭에서 이미지를 바꾸세요.
- 2분 간격 업데이트 확인을 위해 두 앱의 새 egg를 가져오고(`AUTO_UPDATE_INTERVAL_HOURS`를 `AUTO_UPDATE_INTERVAL_MINUTES`로 대체합니다) `AUTO_UPDATE_GITHUB_TOKEN`을 설정하세요(권한 없는 fine-grained 토큰이면 충분합니다). 새 감독자는 이 업데이트 이후 다음 재시작부터 동작합니다.

## [2.0.13] - 2026-12-02

### 새 기능

- **상금이 걸린 주간 던전 레이스**: 던전 순위표에 새 **이번 주** 탭이 생겼습니다. 한 주 동안(월요일부터 월요일까지, UTC) 클리어한 던전은 난이도와 관계없이 파티의 각 캐릭터에게 1회로 계산됩니다. 횟수가 가장 많은 사람이 이기고, 같으면 먼저 달성한 사람이 앞섭니다. 지난주 우승자는 상금과 함께 표시되며, 상금은 Solaris로 지급됩니다. 금액은 `DUNGEON_WEEKLY_PRIZES`로 설정합니다(예: `500000,250000,100000`).
- **기지의 코인도 계산**: Solaris 순위표가 이제 소유한 기지에 보관된 Solaris 코인을 새 **기지 내** 열로 합계에 더합니다. 주머니와 기지 사이에서 코인을 옮겨도 더 이상 주간 수익이나 손실로 잡히지 않습니다. 공동 소유 기지는 소유자에게만 계산되므로 중복으로 세지 않습니다.

### 수정

- **주간 상금 자동 지급**: 우승자가 더 이상 **상금 받기** 버튼을 찾을 필요가 없습니다. 한 주가 마감되면, 각 우승자의 상금 전액이 다음에 게임에서 로그아웃했을 때(보통 1~2분 안에) 은행에 들어갑니다. 지난주 우승자에게는 이제 각 상금이 **지급됨**, **오프라인 시 지급**, **확인 중** 가운데 어떤 상태인지 표시됩니다. 우승자 옆의 +1,624 같은 숫자는 그 주에 번 금액이지 지급받은 금액이 아닙니다.

### 업그레이드 참고

- 이전 주에 받지 않은 상금(최대 8주 전까지)은 업데이트 후 각 우승자가 오프라인이 되면 자동으로 지급됩니다. 지급에는 이전과 같이 플레이어 쓰기 권한이 있는 `DUNE_API_KEY`가 필요합니다.
- `DUNGEON_WEEKLY_PRIZES`는 새 설정이며 기본값은 비어 있습니다(순위만 표시). 업데이트 후 첫 던전 읽기는 집계 시작 지점만 표시하므로 업데이트 이전의 클리어는 계산되지 않습니다.
- Solaris 순위표가 이제 각 캐릭터의 소유 기지를 읽으므로, 업데이트 후 첫 새로 고침은 조금 더 걸립니다. 기지 보관분이 계산되기 시작해도 누구의 주간 수익도 바뀌지 않습니다.
