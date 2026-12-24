# Arrakis Control Bot 릴리스 노트 (한국어)

<!-- docs/changelog/bot.md 번역입니다. 원문과 같은 섹션, 같은 항목 수여야 하며, 다르면 이 번역은 쓰이지 않습니다. -->

## [3.0.5] - 2026-12-24

### 추가

- 가공 얼음 매입: 플레이어가 게임 내 거래소에 Processed Ice를 등록하면 봇이 구매하며, Solari는 거래소에서 수령합니다. `ICE_BUYBACK_PRICE`와 `GAME_DATABASE_URL`을 설정하기 전까지는 꺼져 있습니다.
- 봇이 Dune 게임 데이터베이스에 연결되면 로그를 남깁니다.

### 변경

- 모든 패널에 고유한 이미지가 생겼습니다.

## [3.0.4] - 2026-12-23

### 변경 사항

- `/chat feedback`은 평가한 사람, 질문, 답변, 메시지 링크를 평가별로 보여 줍니다.
- `GUILD_ROLES_EMOJI`를 설정하지 않으면 길드 역할 이름은 방패 이모지 없이 `・길드 이름`이 됩니다. 길드 채팅 채널에는 이모지가 유지됩니다.
- 역할 아이콘을 쓸 수 있는 서버에서는 길드 역할에 전용 아이콘(역할 색상에 길드 머리글자를 넣은 메달)이 붙습니다. 스태프가 설정한 아이콘은 유지됩니다.
- 봇이 메시지, 버튼, 메뉴에 표시하는 모든 이모지가 이제 사막 테마의 자체 아이콘이며, 봇이 처음 시작할 때 애플리케이션에 업로드됩니다.

### 수정 사항

- 응답이 없는 `/duel` 도전은 시간이 끝나는 즉시 패널이 갱신됩니다.
- 3.0.3 이후 Solari, 던전, PvP 순위표와 거래 시세 패널이 "not a recognized panel owned by this bot" 오류와 함께 갱신되지 않았습니다. 이제 봇이 자체 이모지를 쓴 게시물도 알아봅니다.
- 환영 패널에 번역 버튼이 두 개 표시되었습니다. 패널 아래의 버튼만 남겼습니다.
- 여러 기능이 동시에 Discord에 멤버 목록을 요청하면 시작할 때 "Unable to verify existing members"가 표시되던 문제.

## [3.0.3] - 2026-12-23

### Added

- 대시보드에서 보내는 공지에 사진, GIF, 동영상을 최대 4개까지 첨부할 수 있습니다.
- 환영 패널: `WELCOME_PANEL_CHANNEL_ID`를 설정하면 봇이 패널을 최신 상태로 유지하며, 번역 버튼도 함께 제공합니다.
- 봇에 전용 사막 이모지 세트가 생겨 패널과 버튼에 사용됩니다. 시작할 때 빠진 이모지가 있으면 업로드합니다.
- 실시간 현상금 게시판: `BOUNTY_BOARD_CHANNEL_ID`를 설정하면 진행 중인 모든 현상금의 대상, 보상, 게시자를 하나의 메시지에 표시합니다. 대시보드 3.0.3이 필요합니다.

### Changed

- 재시작할 때 이미 올바른 정보를 표시 중인 패널은 더 이상 수정하지 않습니다.
- 이제 업데이트 시 Pterodactyl egg 설명에 릴리스 번호가 없거나 오래된 번호가 있으면 egg를 새로 고칩니다.
- 봇 언어가 영어로 설정된 경우, 번역 버튼이 게시물이 이미 영어라고 안내하는 대신 사용자의 Discord 언어를 사용합니다.
- **업데이트 전 확인:** RabbitMQ 인증서가 더 이상 봇에 포함되지 않습니다. `RABBITMQ_CA_FILE`이 `certificates/` 안을 가리키는 경우, 먼저 직접 사본(예: `rabbitmq-ca.pem`)을 업로드하고 설정이 그 파일을 가리키도록 변경하세요.
- 더 조용해진 콘솔: 정상 상태의 `METRICS` 줄은 6시간마다 출력되고, 단발성 속도 제한은 더 이상 경고하지 않으며, 반복되는 채팅 브리지 및 Console 경고는 한 번만 출력됩니다.
- 명령 응답, 알림, 개인 메시지를 포함해 봇이 보내는 텍스트 메시지가 이제 하나의 공통 패널 스타일로 표시됩니다.
- Twitch 라이브 알림은 미리보기와 시청 버튼이 있는 패널로 표시됩니다. `TWITCH_CHANNELS=all` 또는 빈 목록이면 모든 Dune: Awakening 방송을 알리고, 목록을 지정하면 해당 채널이 이 게임을 방송할 때만 알립니다.
- 패널 아트워크를 모래 언덕, 달, 흩날리는 스파이스가 있는 사막 풍경으로 새로 그렸습니다.
- FAQ의 첫 번째 단계가 이제 환영 채널을 안내합니다.

### Fixed

- "Players online" 채널의 이름이 통계 카운터와 실시간 접속자 수 양쪽에서 변경되지 않습니다. 이 때문에 아이콘이 계속 바뀌고 감사 로그가 가득 찼습니다.
- `/duel` 도전의 수락 및 거절이 "Unknown interaction" 오류로 실패할 수 있었고, 다른 버튼에 두 번 응답할 수 있었던 문제를 수정했습니다.
- 봇이 시작될 때 길드 명단 게시물이 올라오지 않던 문제를 수정했습니다.
- 연동 알림을 보낼 수 없던 문제를 수정했습니다.
- Discord가 이미 폐기한 버튼 입력이 오류로 기록되던 문제를 수정했습니다.
- Discord 초대 링크를 현재 링크로 교체했습니다.
- 대시보드 변경 내역 동기화에 이제 번역 파일이 포함되어 해당 풀 리퀘스트가 통과할 수 있습니다.

## [3.0.2] - 2026-12-23

### Changed

**연동 알림**(기본 꺼짐): `LINK_REMINDER=true`이면 캐릭터를 연동하지 않은 신규 멤버에게 DM을 한 번 보냅니다.

- **2인 스태프 차단**(기본 꺼짐): `BAN_SECOND_APPROVAL=true`이면 `/moderation ban`은 두 번째 스태프가 승인할 때까지 대기합니다.
- 챗봇이 게임에 대해 훨씬 많이 알게 되었습니다. AI 모델이 이제 위키 문서의 첫 줄만이 아니라 전체를 읽습니다. AI를 켠 새 Pterodactyl 서버에서는 설치 중에 설치 프로그램이 모델을 다운로드합니다.
- 챗봇의 `large` AI 모델이 이제 Qwen 3.5 9B입니다(이전: Qwen 2.5 7B). `CHATBOT_AI_MODEL=large`이면 약 5.7GB를 한 번 다운로드합니다. 최신 모델이 더 이상 응답 전체를 "생각"에 써 버리지 않습니다.
- 챗봇 답변 피드백: `CHATBOT_FEEDBACK=true`이면 멤버가 👍 또는 👎로 답변을 평가할 수 있고, 스태프는 `/chat feedback`으로 평가가 낮은 답변을 확인합니다.

### Added

- `npm run i18n:coverage`는 각 언어에서 누락된 봇 텍스트를 보고합니다(b202).
- `/notify`에서 특정 종류의 DM을 일주일 동안 일시 중지하고, 같은 방식으로 미리 다시 켤 수 있습니다(b227).
- `/gifts`: 비밀 명절 선물 교환. 멤버가 위시리스트를 작성해 참여하면 스태프가 이름을 추첨하고, 각 멤버에게 선물할 상대를 알려 줍니다(b238).
- **작업 게시판**: `/job`으로 계약과 제작 주문을 등록하고 수락하며, 대시보드의 새 작업 페이지와 공유됩니다.
- **길드 명단 게시물**: `GUILD_ROSTER_CHANNEL_ID`를 설정하면 봇이 각 길드의 멤버 목록을 해당 채널에 계속 게시합니다.
- **리소스 보고서**: 호스팅 계획을 위해 `RESOURCE_REPORT_FILE`을 설정하면 30일간의 메모리, 프로세서, 디스크 사용량을 기록합니다.
- **`/unwrapped`**: Discord에서 보는 나만의 연간 결산.
- **더 빠른 이미지 카드**: 아바타를 한 번만 다운로드해 재사용합니다.
- **게임 업적**: `/achievements`에 게임 속 던전 기록과 전문화 레벨도 표시됩니다.
- **빌드, 대출, 토너먼트, 클립**: `/build`, `/loan`, `/tournament`, `/clip`을 대시보드와 공유합니다.
- **시상과 멘토**: `/award`는 대시보드와 공유하는 커뮤니티 어워드에 투표하고, `/mentor`는 도움 스레드를 열어 멘토 역할(`MENTOR_ROLE_ID`)을 호출합니다.
- **명절 경품 시리즈**: `/giveaway series`는 하루에 하나씩 최대 12개의 경품 이벤트를 예약합니다.
- **게임 뉴스**: `GAME_NEWS_CHANNEL_ID`를 설정하면 Steam의 Dune: Awakening 공식 공지를 한 채널에서 받아 볼 수 있습니다.
- **할 일 알림**: 대시보드에서 알림을 신청한 멤버는 마감된 할 일과 목표 진행 상황을 DM으로 받습니다.
- **기념일**: `ANNIVERSARY_DATE`를 설정하면 매년 명예의 전당 채널에서 기념합니다.
- 티켓 데스크: 스태프가 대시보드에서 티켓에 답하고, 담당하고, 닫고, 다시 열 수 있습니다(3.0.2). 끄려면 `TICKET_DESK=false`로 설정하세요.
- 챗봇 답변(#231) 끝에 해당 질문을 다루는 대시보드 페이지 링크가 붙습니다.
- `/server queue`(#136): 로그인하기 전에 서버 슬롯 대비 접속자 수를 확인합니다.
- 챗봇 패치 노트(#201): 챗봇이 Funcom의 최근 패치 노트에 관한 질문에 답합니다.
- PvP 처치 피드(#176): `PVP_FEED_CHANNEL_ID`를 설정하면 새 PvP 처치를 Discord에 게시합니다.
- 새해 카운트다운(#240): `NEW_YEAR_CHANNEL_ID`를 설정하면 12월 26일부터 매일 게시물이 올라옵니다.
- 사운드 프리셋(#216): `/music sound`에서 저음 강화, 선명한 고음, 나이트코어, 슬로우, 8D를 제공합니다.
- 주간 AutoMod 요약(#199): `AUTOMOD_SUMMARY_CHANNEL_ID`를 설정하면 스태프가 매주 월요일 주간 집계를 받습니다.
- 조건이 있는 역할 메뉴(#198): `/roles add`에 `min-level`을 지정할 수 있으며, 그 레벨 미만의 멤버는 해당 역할을 선택할 수 없습니다.
- 성능 알림(#232): 이제 서버 상태 알림이 봇 자체가 느리거나 메모리를 너무 많이 사용할 때도 알려 줍니다(`HEALTH_ALERT_REPLY_P95_MS`, `HEALTH_ALERT_BOT_MEMORY_MB`).
- 관리 보고서(#332): 관리자별 사건 및 최근 7일 또는 30일.
- Twitch 공지(#193): 목록에 있는 Twitch 채널이 방송을 시작하면 게시합니다.
- `/leaderboard rival`(#177): 내 캐릭터를 다른 플레이어와 비교해 누가 앞서는지 확인합니다.
- `/leaderboard friends`(#226): 팔로우한 플레이어만으로 구성된 비공개 Solari 순위.
- 가이드에 스태프 핸드북을 추가했습니다(#97).
- 주간 길드 전쟁 보고서(#119): `GUILD_WARS_REPORT_CHANNEL_ID`를 설정하면 월요일마다 지난주 상위 길드와 가장 치열했던 라이벌전을 게시합니다. 대시보드 3.0.2가 필요합니다.

## [3.0.1] - 2026-12-21

### Added

- 스태프 티켓 도구(#200, #230, #131): `/tickets queue`, `/tickets priority`, `/tickets similar`.
- 여러 채널 도배 스팸(#168): `CROSS_CHANNEL_SPAM_CHANNELS`를 설정하면 같은 메시지가 그 수만큼의 채널에 올라올 때 삭제하고 보낸 사람에게 타임아웃을 적용합니다.
- `/trivia` (#207), `/maintenance` (#197) and `/spotlight` (#192).
- `/roadmap`에 이제 대시보드 로드맵 파일의 항목이 표시되며, 이 항목에는 GitHub 링크가 없습니다.
- 이제 시간은 뉴욕 시간(ET) 기준입니다: 알림, 게임 채팅, 차트, 메시지 로그 날짜, 일일 정리, 명령 사용 횟수. 시간대가 설정되지 않은 경우 슬로우 모드 일정, 시간 카운터, 오늘의 팁은 America/New_York을 기본값으로 사용합니다.
- 차단 단어와 도배가 게임 채팅에 전달되지 않습니다(#185, #218): `AUTOMOD_BLOCKED_WORDS`의 단어는 중계되지 않으며, 한 멤버는 채널에서 10초당 5개의 메시지만 보낼 수 있습니다.
- `/friends online`(#217)은 팔로우한 플레이어 중 게임에 접속 중인 사람을 보여 줍니다.
- 관리 증거와 연간 합계(#167, #243): `/moderation evidence`는 사건에 메모나 링크를 첨부하고, `/moderation report`는 1년간의 사건을 종류별로 집계합니다.
- `/duty on`과 `/duty off`(#166)는 스태프에게 `DUTY_ROLE_ID`에 설정된 역할을 부여합니다.
- `/answer`(#215): 스태프가 답변을 저장해 두고 이름으로 게시합니다.
- `/temprole`(#212): 스태프가 역할을 부여하면 정해진 시간에 회수됩니다. 스태프 권한이 있는 역할은 거부됩니다.
- `/report-scam`(#213): 멤버가 사기 DM을 링크를 비활성화한 상태로 스태프에게 비공개로 전달합니다.
- `/lyrics`(#186)는 지금 재생 중인 노래의 가사를 보여 줍니다.
- 주간 명예의 전당 게시물(#181): `HALL_OF_FAME_CHANNEL_ID`를 설정하세요.
- `BOT_TEXT_ONLY`(#132)는 답변에서 생성된 배너 이미지를 제외합니다.
- 느린 데이터베이스 쿼리는 값 없이 기록됩니다(#189). 기준은 `DATABASE_SLOW_QUERY_MS`로 설정합니다.
- `/bank history`(#121): 과거 입출금 내역을 페이지당 10건씩 보여 줍니다. 대시보드 3.0.1이 필요합니다.
- `/bounty mine`(#123): 내가 건 현상금을 진행 중인 것부터, 이어서 끝난 것의 결과 순으로 보여 줍니다. 대시보드 3.0.1이 필요합니다.
- 이제 봇은 MIT 라이선스로 배포됩니다.
- 일일 시장 보고서(#124): `MARKET_REPORT_CHANNEL_ID`를 설정하면 가장 큰 가격 변동을 매일 게시합니다. 대시보드 3.0.1이 필요합니다.
- 사용자 지정 랭크 카드(#126): `/level card`에서 `/level rank` 카드에 쓸 색상을 다섯 가지 중에서 고릅니다.
- 비밀 업적(#127): `/achievements` 게시판의 숨겨진 업적 4개는 발견할 때까지 `???`로 표시됩니다.
- 음성 XP(#125): 음소거된 멤버는 더 이상 음성 XP를 얻지 않으며, 다른 사람의 동석 인원으로도 계산되지 않습니다.
- 결투(#122): `/duel`로 다른 멤버에게 플레이어 은행에서 동일한 금액을 걸고 동전 던지기나 주사위 굴리기를 신청하며, 수수료는 없습니다. 대시보드 3.0.1이 필요합니다.
- 관리 사건 번호(#128): 스태프의 모든 경고, 경고 해제, 타임아웃, 추방, 차단, 차단 해제에 번호가 부여됩니다. `/moderation case`로 하나를 조회하고 `/moderation cases`로 멤버의 사건 목록을 봅니다. 데이터베이스가 필요합니다.

### Fixed

- 월간 리더보드 결산은 이제 뉴욕 시간 오전 12시에 넘어가고, 일일 시장 보고서는 뉴욕 시간 오전 8시부터 게시됩니다.
- `/bank pay`를 쓰기에 너무 오래된 대시보드는 이제 "The bank did not answer" 대신 그 사실을 알려 줍니다.

## [3.0.0] - 2026-12-21

### Added

- `/bank pay`(#120): 내 플레이어 은행에서 연동된 다른 멤버에게 메모(선택)와 함께 Solaris를 보냅니다. 큰 금액은 확인을 요청하며, 두 멤버 모두 DM으로 영수증을 받습니다. 대시보드 3.0.0이 필요합니다.
- 관리, 봇, 멤버 입장, 멤버 퇴장, 맵, 메시지, 음성, AutoMod, 시스템 로그를 위한 별도 로그 채널. 각각 선택 사항이며 비워 두면 기존 채널을 유지합니다. 맵 및 음성 로그는 새로 추가되었고 설정하기 전까지 꺼져 있습니다. [guides/logging.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/logging.md)를 참고하세요.
- `/bot restore-member-posts`(소유자)는 누구도 호출하지 않고 누락된 환영 및 작별 카드를 다시 게시합니다.
- 대시보드의 XP 부스트와 레벨 역할(#88). 관리자는 대시보드의 **Discord bot** 페이지에서 더블 XP를 예약하고 커뮤니티 레벨용 역할을 선택합니다. 봇은 `LEVEL_ANNOUNCEMENT_CHANNEL_ID`에 각 부스트의 시작과 종료를 알리고 레벨 역할을 부여하거나 제거합니다. 관리 또는 관리자 권한이 있는 역할은 절대 지급되지 않습니다. 새 테이블 `community_level_boosts`와 `community_level_custom_roles`는 시작 시 생성됩니다. 대시보드 3.0.0이 필요합니다.

### Changed

- 로그, 환영, 작별 카드 디자인 개편: 종류별 색상과 아이콘, 멤버 아바타, 클릭 가능한 멘션, 작은 글씨의 ID. 큰 환영 및 작별 배너 이미지는 없어졌고, 명령 자동 완성은 더 이상 기록하지 않습니다.

## [2.1.2] - 2026-12-19

### Fixed

- 길드 또는 파벌 역할 동기화가 Discord 플레이어 연동을 읽지 못할 때 Console 요청과 경고 로그가 반복되지 않도록 했습니다.
- MediaWiki 요약에서 태그 이름이 답변에 새어 나오지 않도록 인라인 HTML 태그를 제거합니다.

## [2.1.1] - 2026-12-16

### Added

- 월간 리더보드 결산(#59). `MONTHLY_RECAP_CHANNEL_ID`를 설정하면(대시보드의 Discord bot 페이지에서도 가능) 봇이 매월 1일에 Solaris, PvP, 플레이 시간 순위의 지난달 상위 3명과 가장 많이 오른 플레이어, 해당 월의 던전 기록과 새 던전 기록을 대시보드의 전체 순위 링크와 함께 게시합니다. 봇은 새 `bot_monthly_leaderboards` 테이블(시작 시 생성)에 매월 순위 스냅샷을 하나씩 보관하므로, 첫 결산은 기능을 켠 지 한 달 뒤에 올라옵니다. `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#monthly-leaderboard-recap)를 참고하세요.
- 해결되지 않은 상태 알림 에스컬레이션(#66). `HEALTH_ALERT_ESCALATE_MINUTES`(기본 15, 0이면 끔) 이후에도 열려 있는 서버 상태 알림은 알림 링크와 함께 서버 소유자 또는 `HEALTH_ALERT_ESCALATE_USER_IDS`에게 DM으로 한 번 전송되며, 채널에는 누구에게 알렸는지 메모가 남습니다. 문제가 해소되면 그들도 DM을 받고, **Server health recovered** 게시물은 이제 각 문제를 해당 알림에 연결합니다. 재시작해도 DM을 반복 전송하거나 잊지 않습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-health-alerts)를 참고하세요.
- 챗봇 채널 선택(#57). 스태프가 대시보드의 **Discord bot** 페이지(**Chatbot channels**, 최대 25개) 또는 `CHATBOT_CHANNEL_IDS`로 챗봇이 호출에 답하는 채널을 지정합니다. 다른 채널에서 호출하면 멤버가 볼 수 있는 챗봇 채널을 알려 주는 짧은 답장을 최대 10분에 한 번 보냅니다. 대시보드의 Bot 페이지는 이제 목록 설정을 지원하며, 2.1.1보다 오래된 대시보드에서는 봇이 이를 제외해 환경 변수로만 설정합니다. [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#choosing-the-chatbot-channels)를 참고하세요.
- 이벤트 음성 채널(#52). `EVENT_VOICE_CHANNELS=on`으로 설정하면 Discord 이벤트 탭의 각 커뮤니티 이벤트(대시보드가 게시한 이벤트가 여기에 올라옵니다)에 이벤트 이름의 음성 채널이 생기며, 시작 10분 전에 `EVENT_VOICE_CATEGORY_ID`에 열립니다. 이벤트가 끝나면 마지막 사람이 나간 지 15분 뒤에 채널이 삭제되고, 이벤트 이름이 바뀌면 채널 이름도 바뀝니다. 새 테이블 `bot_event_voice_channels`는 시작 시 생성됩니다. 기본 꺼짐이며 `DATABASE_URL`과 Manage Channels 권한이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-voice-channels)를 참고하세요.
- 차단 이의 신청(#54). `BAN_APPEAL_CHANNEL_ID`를 설정하면 `/moderation ban`으로 차단되는 멤버가 차단 직전에 사유와 **Appeal** 버튼이 있는 DM을 받습니다. 이의 신청은 차단 내역, 경고 점수, 이전 신청이 담긴 카드와 논의용 스레드와 함께 해당 스태프 채널로 전달됩니다. **Accept and unban** 또는 **Decline**(Ban Members 권한, 누를 때 확인)은 카드를 닫고 결정을 멤버에게 DM으로 보냅니다. 한 번에 하나의 신청만 대기하며, 거절된 멤버는 `BAN_APPEAL_COOLDOWN_DAYS`(기본 30, 0이면 결정 확정) 후에 다시 신청할 수 있습니다. 새 테이블 `bot_appealable_bans`와 `bot_ban_appeals`는 시작 시 생성됩니다. 기본 꺼짐이며 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ban-appeals)를 참고하세요.
- 챗봇이 대화를 기억합니다(#56). 10분 이내의 후속 질문은 이전 질문을 활용합니다. "how cold does the Deep Desert get at night?" 다음에 "and what about the Polar Sink?"라고 물으면 채널, 스레드, DM, 게임 채팅에서 Polar Sink에 관한 질문으로 답합니다. 이전 메시지를 활용한 답변에는 (질문한 멤버 전용) **Start fresh** 버튼이 있으며, "start over"도 같은 동작을 합니다. 서버 멤버는 이제 동일한 접근 규칙에 따라 DM으로도 봇과 대화할 수 있습니다(`CHATBOT_DMS`, 기본 켜짐. Discord의 비특권 Direct Messages 게이트웨이 인텐트가 추가됩니다). [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#it-remembers-the-conversation)를 참고하세요.
- DM 폭풍 알림(#58). 폭풍 패널과 `/storm`에 **DM reminders** 버튼이 생겼습니다. 시간을 하나 또는 두 개(10분~24시간) 고르면 봇이 각 코리올리 폭풍 그만큼 전에 도착 시각과 Deep Desert 초기화 시각을 Discord 언어로 DM합니다. 각 알림은 재시작하더라도 폭풍당 한 번만 전송되며, `/notify`의 Storm 스위치로 음소거할 수 있습니다. 새 `bot_storm_reminders`와 `bot_storm_reminder_claims` 테이블은 시작 시 생성되며 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#storm-reminders-by-dm)를 참고하세요.
- 조용한 시간 DM(대시보드 #131). 멤버의 조용한 시간이 끝나면 대시보드가 그동안 보류한 DM을 하나의 메시지로 보내고, 봇은 멤버의 언어로 "Alerts from your quiet hours"라는 별도 제목 아래 조용한 시간 변경 링크와 함께 작성합니다.
- 내 언어로 된 이미지(#63). `/level` 랭크 카드와 리더보드는 명령을 실행한 멤버의 언어로, 스파이스 알림 지도는 서버 언어로, 봇 텍스트와 같은 번역을 사용해 그려집니다. 봇이 자체 Noto 글꼴(`data/fonts/`에 약 10MB)을 포함하므로, 해당 글꼴이 없는 호스트에서도 봇이 그리는 모든 이미지에서 일본어, 한국어, 중국어, 키릴 문자, 악센트 문자가 올바르게 표시됩니다.
- 연동 캐릭터 전환(#65). 새 캐릭터를 시작한 멤버가 연동 패널의 **Switch Character**를 눌러 이름을 입력하고 게임이 보내는 코드를 입력하면 한 번에 연동이 옮겨집니다. 코드가 승인될 때까지 기존 연동은 유지되며, 역할과 플레이어 은행은 멤버에게 남습니다. 스태프는 `/userinfo`의 **Link history**에서 각 멤버의 최신 연동 변경(연동, 캐릭터 전환, 연동 해제)을 볼 수 있으며, 새 `bot_player_link_history` 테이블(시작 시 생성, 멤버당 최대 25건)에 보관됩니다.
- 더 명확해진 `/help`(#147). 명령이 21개의 명확한 카테고리로 정리되었고(큰 Community & World 목록은 Your Character, Leaderboards, Market, Bank & Trading, Friends, Groups & Alerts, Voice & Music, Chatbot & Suggestions, Community Tools로 분리), 모든 하위 명령이 나열되며(리더보드, 음악, 음성 하위 명령과 우클릭 Apps 명령이 빠져 있었습니다), 각 명령에 짧은 예시가 표시되고, `/help search:` 또는 **Search** 버튼으로 이름과 설명에서 명령을 찾을 수 있습니다. 기존 `community` 카테고리 선택지는 없어졌고, `/help`는 대신 General을 엽니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 게임 채팅의 Discord 사진(#138). 사진이 있는 메시지는 이제 작성자와 짧은 메모가 담긴 한 줄로 게임 채팅에 전달됩니다. 여러 장은 개수를 표시하고(`[Discord] Kenny: our base [3 images]`), GIF는 `[GIF]`, 스포일러 이미지는 `[spoiler image]`로 표시하며, Tenor, Giphy 또는 직접 이미지 링크는 단축 링크 대신 `[GIF]`나 `[image]`가 됩니다. 이미지 데이터, 첨부 링크, 파일 이름은 게임에 전송되지 않습니다. [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#bot-and-discord-configuration)를 참고하세요.
- 대시보드의 명령 사용량(#142). 봇이 각 슬래시 및 컨텍스트 메뉴 명령의 일일 사용 횟수를 집계해(새 테이블 `bot_command_usage`, 시작 시 생성) 5분 주기의 스태프 수치와 함께 최근 30일치를 보냅니다. 사용된 모든 명령과 횟수, 아무도 사용하지 않은 명령이 포함됩니다. 대시보드의 **Discord bot** 페이지에서 새 **Command usage** 카드로 표시합니다. 횟수만 포함하며 멤버, 채널, 옵션 데이터는 없습니다. `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 대시보드의 명령 응답 시간(#146). 봇이 모든 슬래시 및 컨텍스트 메뉴 명령이 실행 시작부터 완료까지 걸리는 시간을 측정해, 최근 1시간 수치(전체와 가장 많이 쓰인 명령 15개의 중앙값, 95번째 백분위수, 1초 이내 완료 건수)를 1분마다 하는 대시보드 체크인과 함께 보냅니다. 대시보드의 **Discord bot** 페이지에서 새 **Reply times** 카드로, 95%가 1초 이내라는 목표와 비교해 표시합니다. 명령 이름과 숫자만 포함합니다. 대시보드를 먼저 업데이트하세요. 이전 대시보드는 새 필드를 거부하며, 봇은 재시작할 때까지 해당 필드 없이 체크인합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 스태프용 충돌 보고서(#143). `CRASH_REPORT_CHANNEL_ID`를 설정하면(대시보드의 Discord bot 페이지에서도 가능) 명령, 버튼, 메뉴, 양식 또는 리스너에서 예기치 않은 오류가 발생할 때 해당 채널에 짧은 보고서를 게시합니다. 발생 위치, 시각, 오류, 봇 자체의 스택 라인이 포함됩니다. 멤버 데이터(ID, 이름, 옵션 값, 메시지 텍스트)는 제외되고, 같은 오류가 반복되면 새로 게시하지 않고 첫 보고서에 횟수를 갱신하며, 새 보고서는 10분에 최대 5건입니다. 비워 두면 꺼집니다. [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#crash-reports-for-staff)를 참고하세요.
- `/crowd-alerts`로 서버 혼잡 및 한산 알림(#137). 접속자 수가 설정한 "quiet" 수치까지 줄거나(접속하기 좋은 때) "busy" 수치에 도달하면(대개 이벤트) DM을 받을 수 있습니다. 설정한 수치를 넘을 때만, 하루 최대 한 번 알려 주며, `/crowd-alerts show`와 `/crowd-alerts off`로 알림을 확인하고 삭제합니다. 새 `bot_crowd_alerts` 테이블은 시작 시 생성되며 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-busy-and-quiet-alerts-crowd-alerts)를 참고하세요.
- `/friends`의 친구 접속 알림(#67). `/friends add`로 최대 20명의 플레이어를 팔로우하면 그중 누군가 게임에 접속할 때 DM을 받으며, 해당 친구를 음소거하거나 모든 친구 알림을 일시 중지하는 버튼이 있습니다. `/friends list`는 팔로우 목록을 보여 주고 `/friends alerts`는 알림을 일시 중지하거나 다시 켭니다. 팔로우를 원하지 않는 플레이어는 `/friends hide`를 사용합니다(연동 캐릭터를 더 이상 팔로우할 수 없고 기존 팔로우도 삭제됩니다). `/friends show`로 되돌립니다. 대시보드의 Friends DM 스위치도 따릅니다. `DATABASE_URL`이 필요합니다.
- 명령 하나로 AutoMod 설정(#55). `/moderation automod`는 재시작 없이 `AUTOMOD_RULES` 값과 관계없이 봇의 Discord AutoMod 규칙을 즉시 만들거나 업데이트하며, 규칙을 보거나 삭제할 수도 있습니다. `alert-channel` 옵션은 차단된 모든 메시지에 대한 Discord 알림을 멤버 및 메시지와 함께 스태프 채널로 보내며, 이후 시작에서도 `AUTOMOD_ALERT_CHANNEL_ID`가 비어 있으면 그 채널을 유지합니다. Manage Server 권한이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#discord-automod-rules)를 참고하세요.
- 알려진 사기 링크 규칙(#55). 새 AutoMod 규칙이 Discord나 Steam을 사칭하는 링크(가짜 Nitro 선물, 비슷하게 꾸민 로그인 페이지, "free Nitro" 미끼)를 차단하며 실제 주소는 절대 걸리지 않습니다. 기본으로 켜져 있고(`AUTOMOD_SCAM_LINKS`), `AUTOMOD_SCAM_LINK_WORDS`로 직접 추가할 수 있습니다.
- 경고 점수(#53). `/moderation warn`은 1~10점을 부여하며, `WARN_WINDOW_DAYS`(30일) 내에 `WARN_TIMEOUT_STEPS`의 단계(기본 3점: 1시간, 5점: 1일, 8점: 1주)에 도달하면 멤버에게 자동으로 타임아웃을 적용하되 더 긴 타임아웃을 줄이지는 않습니다. 멤버는 DM을 받습니다. `/moderation warnings`는 멤버의 기록을 보여 주고 `/moderation unwarn`은 경고를 철회합니다. 경고와 삭제 내역은 대시보드의 멤버 기록에 표시됩니다(대시보드 2.1.1). [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#warning-points)를 참고하세요.
- 레이드 모드(#79). `/moderation raid` 명령 하나로 레이드 모드를 켭니다. 텍스트 채널 슬로우 모드(기본 30초), 초대 일시 중지, 신규 멤버 검토 대기가 적용됩니다. 대기 중인 멤버는 인증 역할을 받지 않으며, 서버에 인증 역할이 없으면 타임아웃됩니다. 스태프는 `/moderation raid action:admit`으로 한 명씩 입장시킵니다. `/moderation raid action:off`는 모두 원래대로 되돌립니다. 대기 중인 멤버는 입장시키거나(스태프가 선택하면 추방), 레이드 중 스태프가 직접 바꾼 사항은 유지됩니다. 레이드 모드는 재시작해도 유지됩니다. 선택 사항인 검토 채널에는 대기 중인 멤버가 담긴 실시간 카드가 표시됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#raid-mode)를 참고하세요.
- 길드 역할과 채널이 서버 분위기에 맞춰집니다. 길드 역할 이름은 `🛡️・Sand Walkers` 형식이며, 각 역할은 길드 이름으로 고른 고유한 2색 그라데이션을 받고(부스트 레벨 2 미만 서버에서는 단색), `───・🛡️ GUILDS・───` 구분선 역할 바로 아래에 A–Z 순으로 유지됩니다. 구분선을 원하는 위치로 끌면 역할들이 따라옵니다. 길드 채팅 채널은 `🛡️・sand-walkers` 형식이며 봇이 만드는 `༺・🛡️ GUILDS・༻` 카테고리(또는 직접 지정한 `GUILD_CHAT_CATEGORY_ID`)에 A–Z 순으로 유지됩니다. 카테고리 밖의 기존 채널은 그 안으로 이동합니다. 봇은 구분선, 카테고리 또는 자신이 만들지 않은 것의 이름을 바꾸거나 이동하지 않으며, 스태프가 직접 고른 색상은 유지합니다. 새 설정 `GUILD_ROLES_EMOJI`, `GUILD_ROLES_DIVIDER`, `GUILD_CHAT_CATEGORY_NAME`(`none`이면 각각 끔)과 시작 시 생성되는 새 `bot_guild_layout` 테이블이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#how-the-guild-roles-look)를 참고하세요.
- 길드 채팅 채널(#81). `GUILD_CHAT_CHANNELS=on`(`GUILD_ROLES=on`과 함께)으로 설정하면 게임 내 각 길드가 길드 역할을 통해 연동된 길드원만 볼 수 있는 비공개 Discord 채널을 받습니다. 길드의 게임 채팅이 여기에 게시되고 길드원의 메시지는 길드의 게임 채팅으로 돌아갑니다. 채널은 길드 역할과 함께 5분마다 생성, 이름 변경, 삭제되며, 필요하면 `GUILD_CHAT_CATEGORY_ID` 안에 만듭니다. `GUILD_CHAT_CHANNELS=remove`는 모두 삭제합니다. [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#guild-chat-channels)를 참고하세요.
- 대시보드의 티켓 대화록(#78). 티켓이 닫히면 대화록이 대시보드로 전송되고, 보관 게시물에는 첨부 텍스트 파일 대신 **View transcript** 버튼이 붙습니다. 티켓을 연 멤버와 스태프만 열 수 있으며, 대시보드는 데이터 보존 설정(`TICKET_TRANSCRIPT_RETENTION_DAYS`, 기본 365일)이 지나면 삭제합니다. 대시보드가 없거나 2.1.1보다 오래된 경우에는 이전처럼 파일을 첨부합니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 대시보드 2.1.1이 필요합니다. 새 `tickets.transcript_url` 열은 시작 시 추가됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#transcripts-on-the-dashboard)를 참고하세요.
- 티켓 유형별 스태프 역할과 응답 타이머(#77). 각 티켓 유형(계정 및 연동, 기술 지원, 플레이어 신고 등)은 `TICKET_<TYPE>_ROLE_ID`로 자체 스태프 역할을 지정할 수 있고, 없으면 `TICKET_STAFF_ROLE_ID`를 사용합니다. 그 역할만 해당 유형의 티켓을 볼 수 있으며, 티켓이 열리거나 AI 티켓 도우미가 넘길 때 그 역할만 호출됩니다. `TICKET_WAIT_ALERT_MINUTES`와 `TICKET_WAIT_ALERT_CHANNEL_ID`를 설정하면, 스태프의 답변이나 담당 없이 그 시간만큼 대기한 티켓을 대기 시간과 함께 해당 채널에 한 번 알립니다. 새 `bot_ticket_waits` 테이블은 시작 시 생성됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ticket-category-staff-roles-and-answer-timers)를 참고하세요.
- 저장된 음악 재생 목록(#75). `/music playlist save`는 재생 중인 곡과 대기열을 이름을 붙여 저장하고, `/music playlist play`는 나중에 다시 대기열에 추가하며, `/music playlist list`와 `delete`로 관리합니다. 멤버당 최대 10개입니다. 각 재생 목록에는 서버의 누구나 재생할 수 있는 짧은 공유 코드가 있습니다. 재생 목록 재생은 일반 대기열 규칙(음악 채널, 대기열 제한)을 따릅니다. 새 `bot_music_playlists` 테이블은 시작 시 생성됩니다. [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#saved-playlists)를 참고하세요.
- DJ 역할과 건너뛰기 투표(#76). `MUSIC_DJ_ROLE_ID`를 설정하면 해당 역할의 멤버는 Owner 역할처럼 어떤 곡이든 건너뛰고, 일시 정지하고, 재개하고, 볼륨을 바꾸며, 대기열을 비우거나 재생을 중지할 수 있습니다. 음악 채널의 다른 사람은 `/music skip` 또는 **Skip** 버튼으로 자신이 신청하지 않은 곡의 건너뛰기에 투표할 수 있으며, 청취자의 절반이 동의하면 건너뜁니다. 헤드셋 음소거 상태가 아닌 음악 채널 멤버만 집계하며, 투표는 곡마다 새로 시작합니다. [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#dj-role-and-vote-skip)를 참고하세요.
- 신규 계정 검토(#80). `NEW_ACCOUNT_MIN_AGE_DAYS`를 설정하면 Discord 계정이 그보다 최근에 만들어진 멤버는 가입 시 대기 처리됩니다. 인증 역할 대신 제한 역할 `NEW_ACCOUNT_HOLD_ROLE_ID`를 받고, 자신의 언어로 대기 이유를 설명하는 DM을 받으며, **Approve**와 **Kick** 버튼이 있는 카드가 `NEW_ACCOUNT_REVIEW_CHANNEL_ID`로 전송됩니다. Approve는 제한 역할을 인증 역할로 바꾸고(Moderate Members), Kick은 내보냅니다(Kick Members). 카드에는 누가 결정했는지 또는 멤버가 나갔는지 표시됩니다. 대기 상태는 재시작해도 유지됩니다(새 `bot_new_account_holds` 테이블, 시작 시 생성). 기본 꺼짐이며 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#new-account-review)를 참고하세요.
- `/notify`로 DM 선택(#85). 봇 DM 종류별 스위치가 있는 비공개 패널 하나로, 기지 유지비, 시장과 현상금, 알림, 폭풍, 이벤트와 길드 작전, 친구, 주간 요약을 다룹니다. 대시보드 알림 설정의 새 Discord DMs 카드(대시보드 2.1.1)와 같은 스위치이므로 어느 쪽에서 바꿔도 양쪽에 반영됩니다. 대시보드의 모든 DM에는 이제 패널을 여는 **Notification settings** 버튼이 있습니다. 종류를 켠다고 설정하지 않은 알림이 시작되지는 않습니다(유지비 DM은 여전히 `/base alerts on`이, 시장 DM은 가격 알림이 필요합니다). `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#choose-your-dms-notify)를 참고하세요.
- 파벌 역할(#71). 연동한 멤버는 평판이 더 높은 가문에 따라 Atreides 또는 Harkonnen 역할을 받으며, 파벌 막대와 같은 규칙이고 평판이 반대로 기울면 바뀝니다. 멤버는 `/factions role:Hide my faction role`로 숨길 수 있고, 스태프는 `/roles factions`로 켜거나 끕니다. 기본 꺼짐(`FACTION_ROLES`)이며 `DATABASE_URL`, Discord Adapter, 게임 서버 API, Manage Roles 권한이 필요합니다.
- 길드 역할(#70). 연동 캐릭터가 게임 내 길드에 속한 멤버는 해당 길드의 Discord 역할을 받으며, 길드와 구성원 변동에 따라 10분 이내에 자동으로 생성, 이름 변경, 삭제됩니다. 구성원이 `GUILD_ROLES_MIN_MEMBERS`(기본 3)명 이상인 길드만 역할을 받습니다. 기본 꺼짐이며 `GUILD_ROLES=on`으로 설정하세요. 스태프는 `/roles guilds`로 서버에서 끄거나(역할 삭제), 최소 인원을 바꾸거나, 즉시 업데이트할 수 있습니다. 봇이 만든 역할만 건드리며, 게임 서버가 중단되어도 아무것도 바뀌지 않습니다. 새 테이블 `bot_guild_roles`와 `bot_guild_role_settings`는 시작 시 생성됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#guild-roles)를 참고하세요.
- `/market-watch`의 시장 가격 알림(#74). Discord에서 가격 알림을 추가, 조회, 삭제합니다. `/market-watch add`는 아이템을 지켜보다가(입력하면 이름 자동 완성) 최저 판매 호가가 지정한 가격 이하 또는 이상이 되면 DM을 보냅니다. 알림은 대시보드 Market 플래너의 관심 목록이므로 대시보드에도 표시되며 반대도 마찬가지입니다. 비공개이며 내 언어로 표시됩니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 대시보드 2.1.1이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#market-price-alerts-market-watch)를 참고하세요.
- `/guild`로 한눈에 보는 내 길드(#69). 접속 중인 길드원, 길드 은행 잔액, 이번 주 길드 전쟁 순위, 다음 길드 작전을 확인합니다. 모두 대시보드에서 가져오므로 Guild 페이지와 일치합니다. 비공개이며 내 언어로 표시됩니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 대시보드 2.1.1이 필요합니다.
- `/daily`의 연속 출석(#72). 대시보드의 Daily streak 탭과 동일한 일일 로그인 연속 기록을 확인하고, Solaris 보상을 플레이어 은행으로 한 번에 받습니다. 게임에서 플레이한 날이 연속 일수로 인정되며, Discord에서 받든 웹사이트에서 받든 하루에 한 번만 지급됩니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 대시보드 2.1.1이 필요합니다.
- `/trade`의 플레이어 거래(#68). 플레이어 은행을 통해 다른 멤버와 Solaris 및 아이템을 교환합니다. `/trade offer`는 내 몫을 보관하고 코드를 발급합니다(`partner`를 지정하면 DM도 보냅니다). `/trade answer code:`는 양쪽 내용을 보여 주고 **Confirm**을 누르면 상대 몫을 보관하며, 첫 번째 멤버는 DM이나 `/trade list`에서 수락하거나 취소합니다. 양쪽이 동의하기 전에는 아무것도 넘어가지 않으며, 취소되거나 만료된 거래는 모두 되돌립니다. 대시보드 자체의 거래(대시보드 2.1.1)이므로 어느 쪽에서든 거래를 마칠 수 있습니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#player-trades-trade)를 참고하세요.
- 현상금 수령 게시물(#73). `BOUNTY_CLAIMS_CHANNEL_ID`를 설정하면 봇이 수령된 모든 현상금을 해당 채널에 게시합니다. 누가, 누구를 대상으로, 얼마를 받았는지와 현상금 게시판 링크가 포함됩니다. 캐릭터 이름만 표시하며 게시자 이름은 절대 밝히지 않고 아무도 호출하지 않습니다. 비워 두거나 `off`이면 꺼지며, 대시보드의 Discord bot 페이지에서도 채널을 설정할 수 있습니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, `DATABASE_URL`, 대시보드 2.1.1이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bounty-claimed-posts)를 참고하세요.
- 예약 슬로우 모드(#107). `/moderation slowmode-schedule`은 선택한 요일의 지정한 시간(예: 금요일과 토요일 19:00~23:00)에 채널의 슬로우 모드를 켜고, 종료 시각에 채널의 이전 설정으로 되돌립니다. 시간대는 자정을 넘길 수 있고, 각 일정은 자체 시간대를 가지며(기본 `SLOWMODE_SCHEDULE_TIME_ZONE` 또는 UTC), 서버당 최대 20개입니다. 이미 그만큼 느린 채널은 그대로 두고, 적용 중 스태프가 바꾼 설정은 유지하며, 레이드 모드가 켜져 있는 동안 일정은 대기합니다. Manage Channels 권한과 `DATABASE_URL`이 필요합니다(새 `bot_slowmode_schedules` 테이블, 시작 시 생성). [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#scheduled-slow-mode)를 참고하세요.
- `/userinfo`의 스태프용 연동 상태(#112). `/userinfo`를 실행한 스태프는 멤버의 연동 여부, 연동 캐릭터(및 접속 여부), 연동 시점, Console이 마지막으로 연동을 확인한 시각까지 보여 주는 비공개 카드를 받습니다. 그 외에는 캐릭터 이름 없는 일반 공개 카드를 받습니다. 연동 시각은 봇을 통해 인증 코드가 승인될 때 기록되므로 이전 연동과 대시보드 연동은 "Not recorded"로 표시됩니다. 새 `bot_player_link_records` 테이블(Discord 사용자 ID와 시각 두 개만 저장)은 시작 시 생성되며 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#link-status-for-staff-userinfo)를 참고하세요.
- DM이 닫혀 있을 때 안내(#116). `DM_FALLBACK_CHANNEL_ID`를 설정하면, 멤버의 DM이 닫혀 있어 알림, 기지 유지비 경고, 대시보드 공지 또는 종료된 티켓 대화록을 보낼 수 없을 때, 봇이 해당 채널에 DM이 전달되지 않았으며 DM을 여는 방법을 알리는 조용한(`@silent`) 멘션을 한 번 게시합니다. DM 내용은 절대 반복하지 않고, 멤버당 한 시간에 한 번으로 제한되며, 멤버는 안내 아래의 **Stop these notices** 또는 `/notify`의 새 **Channel notices** 스위치로 끌 수 있습니다. `DATABASE_URL`이 필요합니다(새 `bot_dm_fallbacks` 테이블, 시작 시 생성). [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#notice-when-dms-are-closed)를 참고하세요.
- 오늘의 게임 팁(#110). `DAILY_TIP_CHANNEL_ID`를 설정하면 봇이 작성된 게임 가이드(게임 팁 및 자원)에서 하루에 팁 하나를 게시하며, 가이드 포럼이 설정되어 있으면 해당 게시물 링크를 붙입니다. 팁은 60일 안에 반복되지 않습니다. 게시 시각은 `DAILY_TIP_TIME`(기본 12:00)과 `DAILY_TIP_TIME_ZONE`(기본 UTC)으로 정합니다. `DATABASE_URL`이 필요합니다(새 `bot_daily_tips` 테이블, 시작 시 생성). [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#daily-game-tip)를 참고하세요.
- 채널별 허용 링크(#108). `/moderation allowed-links`(Manage Channels)는 채널과 그 스레드에서 링크할 수 있는 웹사이트를 설정합니다. 다른 곳으로 연결되는 메시지와 수정 내용은 잠시 후 스스로 삭제되는 안내와 함께 제거되고, 원문과 함께 스태프용 로그에 기록됩니다. 스태프, Manage Messages 권한 멤버, `ALLOWED_LINKS_EXEMPT_ROLE_IDS`는 예외이며 Discord 자체 링크는 항상 허용됩니다. `DATABASE_URL`이 필요합니다(새 `bot_link_rules` 테이블, 시작 시 생성). [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#allowed-links-per-channel)를 참고하세요.
- 삭제 및 수정 메시지 로그(#106). 스태프는 `/moderation message-log`로 종류(삭제, 수정 또는 둘 다), 멤버, 채널 또는 스레드, UTC 날짜 범위를 지정해 메시지 보관소를 검색하며, 최신순으로 페이지당 5건을 보여 줍니다. 각 결과에는 작성자, 채널, 시각, 첨부 파일 수, 삭제된 텍스트 또는 수정 전후 텍스트와 메시지 링크가 표시되며 멘션은 알림을 보내지 않습니다. 응답은 비공개이며 스태프 역할만 사용할 수 있습니다. 봇과 웹후크 메시지는 포함되지 않습니다. 메시지는 `MESSAGE_ARCHIVE_RETENTION_DAYS`에 지정한 기간만큼 보관합니다(기본값 변경 없음: 계속 보관). 기존 보관 테이블을 읽으며 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#deleted-and-edited-message-log)를 참고하세요.
- `/lfg` 템플릿(#103). `/lfg template:`은 미리 만들어진 그룹(Dungeon run, Deep Desert trip, PvP squad, Spice run)을 자동 완성해 활동, 인원, 제목, 메모, 모집 시간을 채워 주며, 멤버가 직접 입력한 값은 템플릿 값을 대체합니다. 템플릿을 고르면 `activity`와 `spots`는 선택 사항입니다. 스태프는 `/server lfg-templates`로 서버 템플릿을 추가, 변경, 조회, 삭제하며 서버당 최대 25개입니다. 기본 템플릿을 삭제하면 숨겨집니다. `DATABASE_URL`이 필요합니다(새 `bot_lfg_templates` 테이블, 시작 시 생성). [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#group-templates)를 참고하세요.
- 이벤트 체크인(#105). `EVENT_CHECK_IN_CHANNEL_ID`를 설정하면 대시보드 커뮤니티 이벤트가 시작될 때 봇이 해당 채널에 **Check in** 버튼을 게시합니다. 신청한 멤버가 30분 이내에 누르면 참석으로 표시되며, 대시보드 참석 목록에 **Checked in**으로 나타나고 관리자가 지급할 때 다른 참석자와 함께 보상을 받습니다. 신청하지 않은 멤버에게는 그 사실을 알리고 집계하지 않습니다. 체크인이 끝나면 버튼은 비활성화됩니다. `DATABASE_URL`(새 `bot_event_check_ins` 테이블, 시작 시 생성), `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 대시보드 2.1.1(새 `GET /api/v1/bot/events/check-ins` 및 `POST /api/v1/bot/events/check-in`)이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-check-in)를 참고하세요.
- 중계할 게임 채팅 선택(#114). `/server chat-relay`로 Manage Channels 권한이 있는 스태프가 채팅 브리지 채널별로 게임의 맵 채팅 표시 여부, 근거리 채팅 표시 여부, 그 채널의 메시지를 게임으로 보낼지를 정합니다. 따라서 보내지 않고 게임 채팅만 보여 주거나 근거리 채팅만 전달할 수 있습니다. 변경은 재시작 없이 즉시 적용되며, 아무도 바꾸지 않은 채널은 이전처럼 모두 중계합니다. `DATABASE_URL`이 필요합니다(새 `bot_chat_relay_settings` 테이블, 시작 시 생성). [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#choosing-which-chats-each-channel-relays)를 참고하세요.
- 모든 게임 채팅에 스태프 방송(#139). `/server broadcast`는 재시작이나 이벤트용 스태프 메시지 하나를 `[Staff] <text>` 형식으로 브리지된 모든 맵의 게임 채팅에 동시에 보냅니다. 먼저 미리보기를 보여 주고 같은 스태프가 **Send to game chat**을 눌러야 전송됩니다. 모든 방송은 새 `bot_game_broadcasts` 테이블(시작 시 생성)과 감사 채널에 기록되며, `/server broadcast action:history`는 최신 방송 목록을 보여 줍니다. 스태프 역할, 채팅 브리지, `DATABASE_URL`이 필요합니다. [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#staff-broadcasts-to-every-game-chat)를 참고하세요.
- 오래된 데이터 자동 정리(#144). 하루 한 번 한산한 시간(`DATA_CLEANUP_HOUR`, 기본 4:00 UTC, 또는 `off`)에 봇이 종료된 경품 이벤트와 마감된 투표는 90일 후, 마감된 `/lfg` 게시물은 30일 후, 스태프 방송 로그는 365일 후 삭제해 데이터베이스를 작게 유지합니다. 각 보존 기간은 설정값입니다(`DATA_CLEANUP_GIVEAWAYS_DAYS`, `DATA_CLEANUP_POLLS_DAYS`, `DATA_CLEANUP_LFG_DAYS`, `DATA_CLEANUP_BROADCASTS_DAYS`; 0이면 영구 보관). 진행 중인 것은 건드리지 않습니다. 새 `bot_data_cleanup_runs` 테이블은 시작 시 생성되며 `DATABASE_URL`이 필요합니다. [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#automatic-cleanup-of-old-data)를 참고하세요.
- Discord에서 보는 시즌 패스(#134). `/season`은 시즌 패스 레벨, 포인트, 다음 보상, 잠금 해제한 모든 보상(수령함 또는 수령 가능)을 내 언어로 비공개로 보여 주며, 대시보드에서 전체 트랙을 여는 버튼이 있습니다. 대시보드의 시즌 패스를 읽기만 하고(대시보드 2.1.1, `POST /api/v1/bot/season` 필요) 아무것도 수령하지 않으며, 보상은 계속 대시보드에서 받습니다.
- Discord의 이벤트 결과(#135). 스태프가 종료된 이벤트 결과를 대시보드에 게시하면 봇이 이벤트 채널(또는 `EVENT_RESULTS_CHANNEL_ID`, `off`면 끔)에 게시합니다. 메달이 붙은 순위, 지급 여부가 표시된 Solaris 상금, 참석 현황, 스태프 메모, 상위 3명의 시상대 이미지, 사진이 있는 대시보드 결과 페이지로 가는 **See the results** 버튼이 포함됩니다. 결과가 바뀌거나 상금이 지급되면 게시물을 수정하고, 삭제된 경우 다시 게시합니다. 아무도 호출하지 않습니다. `DATABASE_URL`과 대시보드 2.1.1(`GET /api/v1/bot/events/results`)이 필요합니다.
- 커뮤니티 투표(#104). 스태프는 `/poll create`로 2~10개의 선택지, 최대 30일 후의 종료 시각, 선택적으로 투표에 필요한 역할을 지정해 투표를 엽니다. 멤버당 한 표이며 마감 전까지 옮길 수 있습니다. 게시물에 실시간 결과가 표시되고, 마감되면 봇이 1위를 게시합니다. 결과는 대시보드의 Community events 페이지에도 표시됩니다(대시보드 2.1.1, `POST /api/v1/bot/polls` 필요). `DATABASE_URL`이 필요합니다.
- 언어 선택(#115). `/language`는 Discord 설정과 관계없이 Arrakis Control이 답하는 언어를 정하며, **Automatic**을 선택하면 다시 Discord를 따릅니다. 선택은 대시보드의 **Language** 메뉴와 공유되므로 어느 쪽에서 골라도 양쪽이 바뀌고, 응답, 번역, DM에 사용됩니다. 대시보드 2.1.1(`POST /api/v1/bot/language`, `GET /api/v1/bot/languages`)이 필요합니다.
- 내 위치(#113). `/whereami`는 내 캐릭터의 위치를 비공개로 보여 줍니다. 가장 가까운 명소(Hagga Basin 또는 Polar Sink 지역, PvP 또는 PvE Deep Desert 구역, 소셜 허브), 맵, 좌표, 대시보드 실시간 지도 링크가 포함됩니다. 접속 중이거나 로그아웃 후 15분 동안, 그리고 본인의 연동 캐릭터에 대해서만 작동합니다. 대시보드 2.1.1(`GET /api/v1/bot/whereami`)이 필요합니다.
- 재생 목록 가져오기(#111). `/music playlist import link:`는 Spotify, Apple Music, Deezer, SoundCloud, Bandcamp 또는 YouTube 재생 목록이나 앨범 전체를 최대 200곡까지 내 신청곡으로 한 번에 대기열에 추가합니다. 추가하기 전에 Spotify와 Apple Music의 각 곡에 재생 가능한 버전이 있는지 확인하고, 찾지 못한 곡은 추가하지 않고 목록으로 알려 줍니다. 대기열 한도를 넘는 곡은 개수를 알려 줍니다. [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#importing-a-playlist)를 참고하세요.
- 그룹 찾기(#51). `/lfg`는 던전, PvP, Deep Desert 탐험 또는 스파이스 런 그룹을 모집 인원, 선택적 역할 호출, Join, Leave, Close 버튼과 함께 게시합니다. 게시물에는 참가자가 표시되며, 인원이 차면(그룹을 한 번 호출) 또는 시간이 다 되면 마감됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#find-a-group-lfg)를 참고하세요.
- 경품 참가 조건과 당첨자 개별 재추첨(#89). `/giveaway start`에 `require_linked`, `min_level`, `required_role`을 지정할 수 있으며 게시물에 **Who can enter**로 표시됩니다. 자격이 없는 멤버에게는 충족하지 못한 조건을 비공개로 알리고, 지금 레벨이나 연동을 확인할 수 없는 멤버는 입장시키지 않고 다시 시도하도록 안내합니다. `/giveaway reroll id: winner:@member`는 해당 당첨자만 교체하고 나머지는 유지합니다. 모든 재추첨은 스태프, 교체된 당첨자, 새 당첨자와 함께 새 `bot_giveaway_rerolls` 테이블에 기록되며, 교체된 당첨자는 다시 뽑히지 않습니다. 새 열과 테이블은 시작 시 생성됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#giveaway-entry-rules-and-rerolls)를 참고하세요.
- 분대 음성방 템플릿(#102). Manage Server 권한이 있는 스태프가 음성 채널을 고르고 `/voice templates action:Add or change channel: name: players:`를 실행하면 Duo (2), Squad (4), Raid (10) 같은 템플릿이 됩니다. 참여한 멤버는 템플릿 이름의 임시 방을 인원 제한이 설정된 상태로 받으며, 다른 방처럼 비면 닫히고, Reset Settings는 템플릿의 이름과 인원 제한으로 되돌립니다. 서버당 최대 10개이며 음성 패널의 **Or pick a squad size** 아래에 표시됩니다. 먼저 `/voice setup`이 필요합니다. [guides/voice-rooms.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/voice-rooms.md#squad-room-templates)를 참고하세요.
- 빠른 시작 버튼이 있는 환영 DM(#101). 신규 멤버는 자신의 언어(대시보드 언어, 없으면 마지막 Discord 언어, 없으면 서버 언어)로 **Link your character**, **Pick your roles**, **Start here** 버튼이 있는 DM을 받습니다. **Don't send welcome DMs to this account again**은 해당 계정에 대해 영구히 끄며(다시 가입하는 부계정에도 보내지 않음), 같은 DM에서 되돌릴 수 있습니다. 봇, 레이드 모드로 대기 중인 멤버에게는 보내지 않고, 하루에 두 번 보내지 않습니다. `DATABASE_URL`이 필요하며(새 `bot_welcome_dms` 테이블, 시작 시 생성), `WELCOME_DM=off`로 끕니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#welcome-dm)를 참고하세요.
- 모니터링용 봇 지표(#95). 1분마다 하는 대시보드 체크인에 이제 봇 시작 이후 실행된 명령 수와 명령 오류 수도 포함됩니다(합계만). 대시보드 2.1.1은 Service status 페이지에 최근 24시간의 명령, 오류, 게이트웨이 핑, 메모리를 표시하고 `/api/metrics`(`METRICS_TOKEN` 필요)에서 Prometheus에 제공합니다. 봇은 여전히 포트를 열지 않습니다. 2.1.1보다 오래된 대시보드는 합계를 거부하므로 봇은 이를 한 번 기록하고 합계 없이 체크인합니다. 대시보드를 먼저 업데이트하세요. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bot-metrics-for-monitoring)를 참고하세요.
- `/server status`의 플레이어 차트(#90). 상태 카드에 최근 7일간 시간대별 접속자 수 차트, 주간 최고 및 평균, 각 멤버의 시간대로 표시한 가장 붐비는 시간대 3개가 추가되었습니다. 수치는 대시보드의 플레이어 샘플에서 가져오므로 `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 대시보드 2.1.1이 필요하며, 없으면 카드는 이전처럼 표시됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-status-player-chart)를 참고하세요.
- 게임 채팅의 폭풍, Deep Desert 초기화, 재부팅 경고(#92). 게임 채팅 브리지가 켜져 있으면 모든 폭풍 및 재부팅 호출이 Discord 호출과 동시에 브리지된 각 맵의 게임 채팅에도 전달되며 두 번 보내지 않습니다. `GAME_CHAT_WARNINGS`로 각 종류(`storm`, `wipe`, `reboot`)를 켜거나 끕니다. 비워 두면 세 가지 모두 보내고 `off`면 보내지 않습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#game-chat-warnings)를 참고하세요.
- 순환하는 허니팟 채널 이름. 함정 채널의 이름이 8시간마다 `🍯・spice-lounge` 같은 무작위 이름으로 바뀌어 스팸 도구가 이름으로 알아낼 수 없습니다. 이름 변경은 고정된 시각(기본 UTC 자정, 08:00, 16:00)에 이루어지며 저장소 없이도 재시작 후 유지됩니다. 이름만 바뀌고 채널 주제, 권한, 위치는 건드리지 않습니다. `HONEYPOT_RENAME_HOURS`(0~168, 기본 8, 0이면 이름 유지)를 설정하세요. 함정 채널의 Manage Channels 권한이 필요합니다. [guides/honeypot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/honeypot.md#options)를 참고하세요.

## [2.1.0] - 2026-12-15

### 변경

- 챗봇이 서버 규칙을 먼저 확인해 답합니다 (#83). 이 서버의 규칙, 설정, 배율에 관한 질문은 일반적인 게임 지식보다 먼저 서버 자체의 규칙집(대시보드의 규칙집 또는 기본 내장 규칙)과 현재 설정을 바탕으로 답합니다. 규칙은 번호와 함께 그대로 인용되고, 설정은 현재 값과 공식 기본값을 보여 주며, 대시보드에 저장한 변경 사항은 새 릴리스 없이 5분 안에 적용됩니다. [guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#server-rules-and-settings-first)를 참고하세요.
- 봇의 모든 이미지에 설명 추가 (#84). 봇이 게시하는 모든 그림에 이제 화면 낭독기용 대체 텍스트가 있으며, 차트와 지도에는 표시하는 수치도 포함됩니다. 접속 플레이어 차트는 최고, 평균, 최신 인원수를, 스파이스 지도는 필드 수, 크기, 섹터를, `/server usage`는 각 자원의 최신 값과 최고 값을 담습니다. 설명이 없던 릴리스 배너와 링크 미리보기 속 그림에도 이제 설명이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#image-descriptions)를 참고하세요.
- 게임 채팅에서 읽기 쉬운 Discord 메시지 (#82). Discord에서 게임으로 전달되는 메시지에 더 이상 원시 ID와 마크업이 표시되지 않습니다. 커스텀 이모지는 `:name:`으로 표시되고, 멘션은 표시 이름, 채널 또는 역할 이름으로 나타나며, 링크는 사이트 주소로 줄어들고, Discord 타임스탬프는 UTC 시각으로 바뀌며, 서식 기호는 제거됩니다. 텍스트 없이 올린 그림, 파일, 스티커는 이제 건너뛰지 않고 `[image]`, `[file]`, `[sticker: name]`으로 게임에 전달됩니다. [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md)를 참고하세요.
- 서버 초기화 후 Discord 채팅을 게임에 다시 연결하기. 게임 서버 초기화나 재설치로 브리지의 채팅 페르소나가 게임 데이터베이스에서 삭제되면, 게임 채팅은 계속 Discord에 전달되지만 Discord 메시지는 게임에 더 이상 나타나지 않으며, RabbitMQ는 모든 전송을 계속 확인하므로 봇 쪽에서는 아무 문제도 없어 보입니다. 이제 RabbitMQ 가이드에 **Persona missing after a server wipe** 섹션이 있어 이를 확인하는 방법과 서버의 새 ID를 찾는 방법을 설명합니다. 또한 `guides/sql/restore-chat-persona.sql`이 추가되었습니다. 이 스크립트는 페르소나를 원래 ID로 복원하므로 RabbitMQ 사용자와 봇 설정은 그대로 유지됩니다. 스크립트는 전부 변경하거나 아무것도 변경하지 않으며, 마지막에 게임 자체의 조회로 페르소나가 찾아지지 않으면 스스로 되돌립니다. 봇 코드와 설정은 바뀌지 않았습니다. [guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe)를 참고하세요.
- 모든 명령어와 버튼을 릴리스 전에 테스트합니다 (#62). 새 테스트는 모든 슬래시 명령어(각 하위 명령어 포함), 두 개의 Apps 명령어, 모든 버튼과 메뉴를 Discord 대역을 사용해 실제 봇에 보내며, 하나라도 응답이 없거나 오류가 발생하거나 거부되면 실패합니다. 테스트 사례는 각 명령어의 등록 정보에서 가져오므로 새 명령어는 자동으로 포함됩니다. `npm run build && npm run smoke:interactions`로 따로 실행할 수 있습니다.
- 플레이어 연동이나 티켓이 설정되지 않은 경우 명확한 안내 메시지를 표시합니다. Discord Adapter가 구성되지 않았을 때 연동 패널의 **Link**, **Unlink**, **캐릭터 변경** 버튼(및 연동, 코드, 청사진 양식)은 이전에는 일반 오류 카드로 실패하고 대시보드에 봇 오류로 집계되었지만, 이제는 캐릭터 연동을 사용할 수 없으니 운영진에게 알려 달라고 안내합니다. 티켓 저장소(`DATABASE_URL`)가 없으면 티켓의 **Close** 버튼도 똑같이 동작합니다. 새 상호작용 테스트로 발견했습니다.
- 시작 시 메모리 사용량 감소 (#61). 스페인어, 이탈리아어, 일본어, 한국어, 폴란드어, 포르투갈어, 러시아어, 터키어, 중국어 번역은 이제 누군가 해당 언어를 처음 사용할 때 읽고, 함께 제공되는 관리자용 게임 목록(아이템, 기술, 차량, 여정 등 약 2MB)은 관리자 명령어나 이름 검색에서 처음 필요할 때 읽습니다. 모든 명령어를 로드한 테스트 시작에서 봇의 JavaScript 힙은 42.1MB에서 36.1MB로(약 14% 감소), 상주 메모리는 약 154MB에서 145MB로 줄었습니다(각각 6회 실행 평균). 영어, 독일어, 프랑스어만 사용하는 서버는 다른 목록을 전혀 로드하지 않습니다. 답변은 그대로입니다. 테스트 문구 19,520개 모두 모든 언어에서 동일하게 번역됩니다. 위키 스냅샷과 포럼 가이드는 이미 처음 필요할 때만 로드되고 있었습니다.
- 재시작 후 음악 (#60). 업데이트나 재시작 후 음악 플레이어는 이미 채널에 다시 참여해 저장된 곡을 저장된 위치에서 나머지 대기열과 함께 이어 재생했습니다. 이제는 먼저 음악 채널에 누가 있는지 확인합니다. 봇이 꺼져 있는 동안 나간 멤버가 대기열에 넣은 곡은 삭제되며(실행 중에 나가는 경우와 같은 규칙), 저장된 곡을 넣은 사람이 아무도 없으면 아무것도 다시 재생되지 않고 저장된 대기열이 비워집니다. [guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md)를 참고하세요.

## [2.0.34] - 2026-12-15

### Added

- 다시 온라인 알림. 오프라인 알림 후 계정이 돌아오면 봇이 오프라인이었던 시간과 함께 두 번째 DM을 보냅니다. 예: "**name** (@name) is back online after 1h 5m offline (since 9:12 PM)." 자리 비움과 방해 금지는 온라인으로 간주합니다. 해당 구간에 오프라인 DM이 나간 뒤에만 보내므로 잠깐 끊긴 경우에는 아무것도 보내지 않습니다. 기본 켜짐이며, 오프라인 DM만 유지하려면 새 `PRESENCE_ALERT_BACK_ONLINE=false`를 설정하세요. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)를 참고하세요.

## [2.0.33] - 2026-12-15

### Added

- 오프라인 알림. `PRESENCE_ALERT_USER_IDS`에 Discord 사용자 ID를 하나 이상 설정하면 해당 계정이 오프라인이 될 때 봇이 DM을 보냅니다. 예: "**name** (@name) went offline 2 minutes ago." 계정이 먼저 `PRESENCE_ALERT_OFFLINE_MINUTES`(기본 2분) 동안 오프라인 상태여야 하므로 빠른 재접속에는 아무것도 보내지 않으며, 오프라인 구간당 DM은 하나입니다. `PRESENCE_ALERT_DM_USER_IDS`로 받을 사람을 정하며, 비워 두면 감시 대상 계정에 보냅니다. `DISCORD_PRESENCE_INTENT=true`가 필요합니다(없으면 시작 시 경고하고 아무것도 보내지 않습니다). Discord는 오프라인 표시 멤버를 오프라인으로 보여 주므로 오프라인 표시로 전환해도 DM이 전송됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)를 참고하세요.

### Fixed

- egg 업데이트가 Pterodactyl에 로그인하지 못할 때 명확한 원인 표시. 패널 관리 영역을 통한 자동 egg 업데이트는 어떤 문제든 "the panel refused the admin sign-in (500); check the admin user and password"라고 기록했습니다. 500은 잘못된 비밀번호가 아니라 패널 오류입니다. Pterodactyl 1.x는 기본으로 켜져 있는 reCAPTCHA가 켜져 있으면 이렇게 응답합니다. 이제 업데이터는 로그인 페이지를 읽고, reCAPTCHA가 켜져 있으면 비밀번호를 보내기 전에 중단하고 Admin → Settings → Advanced에서 끄라고 안내합니다. 다른 실패도 실제 원인대로 표시합니다. 잘못된 사용자 또는 비밀번호, 거부된 세션, 속도 제한, 패널 서버 오류(패널의 오류 유형 포함)이며, 마지막 경우는 비밀번호와 무관합니다. [guides/automatic-updates.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/automatic-updates.md)를 참고하세요.

## [2.0.32] - 2026-12-14

### Added

- 대시보드와 공유하는 요청 ID. 봇이 대시보드에 보내는 모든 호출에 고유한 요청 ID(`X-Request-ID`, 예: `bot-3f2a9c1e-…`)가 붙고 대시보드가 이를 보관하고 기록하므로, 하나의 오류를 양쪽 콘솔에서 찾을 수 있습니다. 호출이 실패하면 프로덕션에서도 봇의 로그 줄에 ID가 표시되고, `/server event-attendance`, `/bank`, `/bounty`, 이벤트 신청 버튼, 기지 가져오기의 비공개 오류 응답 끝에는 스태프가 검색할 수 있는 작은 "Request id" 줄이 붙습니다. 대시보드가 직접 설명하는 거부는 그대로입니다. 새 설정은 없으며 모든 대시보드 버전에서 작동합니다(이전 버전은 헤더를 무시합니다). [guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#tracing-a-dashboard-call)를 참고하세요.
- 대시보드 규칙집의 규칙. 규칙 채널 게시물이 이제 관리자가 대시보드의 새 **Admin → Rule book** 페이지(대시보드 2.0.43)에서 편집하는 규칙집으로 작성됩니다. 서문, 번호가 붙은 모든 섹션과 규칙, 제재 단계, 바로 영구 차단되는 위반, 맺음말이 포함됩니다. 대시보드에 저장하면 약 15초 안에 Discord에 반영되고, 봇은 5분마다 확인도 합니다. 텍스트가 바뀐 부분만 수정하며, 짧아진 규칙집에 더 이상 필요 없는 부분은 삭제합니다. 규칙집을 처음 저장하기 전이나 이전 대시보드에서는 봇이 내장 규칙을 계속 게시합니다.
- 규칙 변경 안내. 관리자가 **Post a change notice**로 규칙집을 저장하면 봇이 규칙 아래에 요약과 바뀐 규칙 번호(예: "Changed rule 3.2")가 담긴 "Rules updated" 메시지를 아무도 호출하지 않고 게시하며, 이전 안내는 삭제합니다.

- 대시보드 공지의 링크 버튼. 대시보드의 **Discord bot** 페이지에서 작성한 공지에 링크 버튼을 최대 5개(각각 고유 텍스트와 `https://` 링크) 붙일 수 있으며, 봇은 본문 속 원시 링크 대신 공지 텍스트 아래 한 줄의 클릭 가능한 버튼으로 게시합니다. 버튼이 없는 공지는 이전과 같습니다. 대시보드 2.0.43이 필요하며 새 설정은 없습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.

- 대시보드 공지의 번역 버튼. 대시보드의 **Discord bot** 페이지에서 보낸 공지 끝에 이제 **Translate** 버튼이 붙습니다. 누른 멤버는 봇 자체 AI 모델(`CHATBOT_AI`)이 번역한 공지 사본을 자신의 Discord 언어로 비공개로 받습니다. 번역은 언어별로 보관되므로 몇 명이 누르든 모델은 언어당 한 번만 작동합니다. 모델이 없으면 대신 Google 번역 링크를 받습니다. 스태프는 대시보드의 새 체크박스(대시보드 2.0.43)로 버튼을 뺄 수 있으며, 이전 대시보드의 공지에는 버튼이 붙습니다. 새 설정은 없습니다.

- 예약 경품 이벤트. `/giveaway start`에 새 `starts:` 옵션이 있어, 12월 18일부터 24일까지 하루에 하나씩 여는 크리스마스 경품 주간처럼 미리 설정할 수 있습니다. `2d` 같은 지연 시간이나 동부 시간의 `12-18 6pm` 같은 날짜를 받으며 최대 60일 후까지 가능합니다. 봇은 시작 후 30초 안에 각 경품을 게시하고 그때부터 `duration:` 동안 진행하며, 평소처럼 경품 채널에 당첨자를 발표합니다. `/giveaway list`는 예약된 경품과 시작 시각을 보여 주고, `/giveaway end`는 아직 게시되지 않은 것을 취소합니다. 새 열 두 개는 시작 시 추가되며 새 설정은 없습니다.

- 마지막 어드벤트 문 알림. 12월 24일에 봇은 어드벤트 문을 하나 이상 연 모든 멤버에게 DM을 보냅니다. 마지막 문은 동부 시간 자정에 열리며, 각자의 시간대와 언어로 달력 링크와 함께 안내합니다. 받을 사람은 대시보드가 정하며(멤버는 달력 아래에서 끌 수 있음) 봇은 각각 한 번만 보냅니다. 대시보드 2.0.43이 필요하며 새 설정은 없습니다.

- `/moderation unban`. 차단 해제가 차단과 동일하게 작동합니다. 스태프가 멤버를 선택하거나 사용자 ID를 붙여 넣으면 봇이 Discord 차단과 연동 캐릭터의 게임 차단을 함께 해제합니다. 게임 차단을 먼저 해제하므로 Discord 감사 로그의 해제 사유 끝에 게임에서 일어난 일(예: "game ban lifted (player 42)")이 표시되고, 대시보드는 다른 해제와 마찬가지로 멤버 기록에 보여 줍니다. 연동 캐릭터가 없는 멤버는 Discord에서만 해제되며, Console이 거부해도 Discord 해제는 진행되고 스태프에게 `/player actions unban`을 실행하라고 안내합니다. 새 설정은 없습니다.

- 폭풍 카운트다운 통계 카운터. `STAT_COUNTERS`에 `storm`을 추가하면 다음 코리올리 폭풍까지 카운트다운하는 잠긴 음성 채널이 생깁니다. 예: "🌪️ Storm in 2d 5h"(Communinet 경고가 나오면 ⚠️). 폭풍이 형성되면 Deep Desert 초기화까지 카운트다운하고("🔴 Deep Desert wipe in 3h 20m"), 초기화 후 6시간 동안 "🟢 Deep Desert reset"을 표시합니다. `/storm`과 같은 타이밍(게임 콘솔의 주기, 없으면 `STORM_FALLBACK_SCHEDULE`)을 사용합니다. 하루 이상은 정시 단위, 그 미만은 10분 단위로 갱신해 Discord의 이름 변경 제한을 지킵니다.

- 거래 시세 패널의 가격 변동. 가장 많이 등록된 10개 아이템에 이제 어제(동부 시간 전날의 마지막 측정값) 이후 최저 호가가 얼마나 변했는지 ▲ 또는 ▼와 Solari 수치가 표시됩니다. 어제 가격이 없거나 같은 가격인 아이템에는 화살표가 없습니다. 봇은 8일치 일일 가격을 시작 시 생성되는 새 `bot_trade_prices` 테이블에 보관하며, `DATABASE_URL`이 없으면 실행 중에만 기억합니다. 새 설정은 없습니다.

- 스파이스 알림 조용한 시간. `SPICE_ALERT_QUIET_HOURS`(동부 시간, 예: `23:00-07:00`)를 설정하면 밤사이 스파이스 지대 호출이 멈춥니다. 조용한 시간이 끝나면 봇이 밤에 생겨난 지대의 구역, 크기, 지도를 담은 요약을 호출 없이 한 번 게시합니다. 비워 두면 시간에 관계없이 호출합니다.

- 만료되는 고정 메모. `/sticky set`에 새 선택 옵션 `ends:`(`3d` 같은 지연 시간 또는 `12-31 6pm` 같은 동부 시간 날짜, 최대 1년 후)가 생겼습니다. 해당 시각에 봇이 메모를 제거하고 마지막 사본을 삭제하며, 봇이 꺼져 있는 동안 만료된 메모는 다음 시작 시 삭제합니다. `ends:never`는 종료일을 없애고, `/sticky list`는 각 메모의 종료일을 보여 줍니다. 새 `ends_at` 열은 시작 시 추가되며 새 설정은 없습니다.

- 패치 노트 스레드의 태그. 포럼형 업데이트 채널에서 패치 노트 스레드에 업데이트 제목을 바탕으로 **Hotfix**, **Update** 또는 **Chapter** 태그가 **Patch notes** 또는 **Test client**와 함께 붙어 멤버가 필터링할 수 있습니다. 봇은 태그를 만들고(Manage Channels) 다음 시작 시 이전에 게시한 스레드에도 붙이며, 스태프가 추가한 태그는 유지합니다. 새 설정은 없습니다.

- 시작할 때마다 중복 스레드 확인. 봇 시작 약 10분 후 제어판의 **Duplicate Threads** 버튼과 같은 방식으로 중복 스레드를 스스로 찾습니다. 사본을 발견하면 봇 제어 채널에 **Review duplicates** 버튼이 있는 요약을 한 번 게시하며, 스태프가 **Remove N duplicates**를 누르기 전에는 아무것도 삭제하지 않습니다. 없으면 아무것도 게시하지 않습니다. `BOT_CONTROL_CHANNEL_ID`가 필요하며 새 설정은 없습니다.

- Ko-fi 후원자용 서포터 역할. `KOFI_SUPPORTER_ROLE_ID`를 설정하면 Discord 계정을 연결하고 결제를 공개로 하여 Ko-fi에서 서버를 후원한 멤버가 해당 역할과 감사 DM을 받습니다. DM에는 **Remove supporter role** 버튼이 있으며, 누르면 역할을 제거하고 봇은 다시 부여하지 않습니다. 비공개 결제와 테스트 결제에는 부여하지 않습니다. 새 `bot_supporter_role_optouts` 테이블은 시작 시 추가됩니다. 해당 역할보다 위에 있는 Manage Roles 권한이 필요합니다.

- 주간 결산의 은행과 현상금. 주간 결과 채널(`WEEKLY_RECAP_CHANNEL_ID`)에 **Weekly bank and bounties** 게시물도 올라옵니다. 지난주 입출금과 이동한 대략적인 Solari, 가장 큰 단일 입금과 출금, 수령 및 지급된 현상금이 담깁니다. 금액은 1.5M처럼 반올림하며 이름은 밝히지 않습니다. 대시보드 은행이 켜져 있을 때만 작동합니다(대시보드 2.0.43). 새 설정은 없습니다.

### Changed

- 모든 풀 리퀘스트에서 봇 API 계약을 확인합니다. 새 Bot API Contract 워크플로가 모든 풀 리퀘스트와 `main` 푸시에서 `tests/fixtures/bot-api/`의 공유 예제를 사용해 봇의 대시보드 API 계약 테스트와 대시보드 자체 계약 테스트를 실행합니다. 대시보드는 `main` 브랜치 또는 같은 예제를 포함한 열린 대시보드 풀 리퀘스트의 head에서 테스트하므로, 대시보드가 응답하지 못하는 봇 경로의 요청이나 응답 변경은 이제 대시보드뿐 아니라 봇에서도 실패합니다. 두 테스트는 약 1분이면 끝나며, 대시보드 저장소에서 대기 중인 변경이 관련 없는 봇 풀 리퀘스트를 막지 않도록 필수 검사에는 포함하지 않습니다. 설정 변경은 없습니다.

### Fixed

- 게임 가이드 헤더가 다시 순수 YAML입니다. 콜론이 있는 제목(예: "Early and midgame build (Hagga Basin): melee and ranged setups")은 따옴표로 묶고 출처가 여러 개인 가이드는 목록으로 적어, 편집기와 문서 사이트가 수정 없이 헤더를 읽습니다. 봇은 새 형식과 이전 형식을 모두 읽고, 아무것도 다시 게시하지 않으며, 이제 테스트가 모든 가이드 헤더를 확인합니다.
- 사용 안내서가 더 이상 2.0.31부터 없어진 **Verify** 누르기와 캡차 풀기를 안내하지 않습니다. _Start here_는 가입 시(또는 Discord 규칙 화면에 동의할 때) 접근 권한이 자동으로 부여된다고 안내하고, _Sign in to the dashboard_는 역할이 없을 때의 대처법을 설명하며, 치트 시트에서는 Verify 버튼을 뺐습니다. 봇은 다음 시작 시 안내 게시물 세 개를 수정합니다.

## [2.0.31] - 2026-12-14

### 추가

- 스레드와 메시지 링크 미리보기. 누군가 이 서버의 스레드 링크를 올리면 봇이 그 스레드를 설명하는 카드로 답합니다. 이름, 채널, 시작한 사람, 태그, 첫 그림이 포함된 첫 게시물, 메시지 수와 멤버 수, **Open thread** 버튼입니다. 스태프가 이 서버의 메시지 링크를 올리면 봇이 그 메시지를 작성자, 시간, 본문, 그림, **Jump to message** 버튼과 함께 패널로 다시 올립니다. 미리보기는 채널을 볼 수 있는 모든 사람이 링크된 스레드나 메시지를 이미 읽을 수 있을 때만 나타나므로 스태프 전용 글이 공개 채널로 새어 나가지 않고, 답장은 절대 멘션하지 않습니다. `LINK_PREVIEW_THREADS`(기본값 `everyone`)와 `LINK_PREVIEW_MESSAGES`(기본값 `staff`)로 각각 누가 쓸 수 있는지 고릅니다(`everyone`, `staff`, `owner`, `off`). Pterodactyl egg에 두 설정이 모두 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 중복 스레드 정리. 봇 제어 센터에 새 **Duplicate Threads** 버튼이 생겼습니다. 봇이 같은 채널에 두 번 올린 스레드(패치 노트 스레드나 가이드 게시물 등)를 찾아 아무것도 바꾸지 않고 비공개로 목록을 보여 줍니다. 원본과 어떤 기능이 자기 것으로 저장한 스레드는 항상 남습니다. 이어서 **Remove N duplicates** 버튼이 봇 말고 아무도 글을 쓰거나 반응하지 않은 사본만 지웁니다. 멤버가 쓴 사본은 스태프가 직접 처리하도록 목록에 표시됩니다. 소유자와 Owner 역할만 쓸 수 있고, 누를 때마다 활동 로그에 기록됩니다.
- 대시보드에서 데이터베이스 둘러보기. 대시보드 소유자는 이제 대시보드의 새 **Owner > Database** 페이지에서 봇의 PostgreSQL 테이블을 볼 수 있습니다. 모든 테이블의 크기와 열, 그리고 행을 한 페이지씩, 아무 열로나 정렬하고 텍스트로 걸러서 봅니다. 봇은 각 요청을 대시보드에서 가져와 몇 초 안에 자기 데이터베이스에서 읽기 전용으로 답하므로, 대시보드는 PostgreSQL에 연결하지 않고 봇은 여전히 포트를 열지 않습니다. 비밀번호, 토큰 및 기타 비밀 열은 절대 보내지 않습니다. `DATABASE_URL`, `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.40이 필요하며, 새 설정은 없습니다. [guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md)를 참고하세요.
- 대시보드에서 모듈 일시 중지. 관리자는 이제 대시보드의 새 **Discord bot** 페이지에서 봇을 재시작하지 않고 챗봇, 티켓 도우미, 커뮤니티 XP, 제안 도우미, 음악 요청 채널, 허니팟을 일시 중지하거나 다시 시작할 수 있습니다. 봇은 15초마다 변경을 확인하므로 스위치는 그 시간 안에 적용되고, 마지막 스위치 상태를 데이터베이스에 기억하므로 대시보드가 내려가 있는 동안 재시작해도 유지됩니다. 일시 중지된 모듈은 설정과 데이터를 유지하며, 슬래시 명령은 계속 작동합니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.40이 필요합니다. 이전 대시보드에서는 모든 모듈이 예전처럼 실행됩니다.
- 대시보드에서 패널, 공지, 채널 설정. 대시보드의 **Discord bot** 페이지에서 이제 봇의 아무 패널(또는 전부)을 새로 고치고, 텍스트 채널이나 공지 채널에 선택적 역할 멘션과 함께 공지를 패널로 올리고, 봇을 재시작하고(소유자만), 채널과 역할 선택기로 봇이 글을 올릴 곳과 쓸 역할을 바꿀 수 있습니다. 첫 번째 샤드가 각 작업을 15초 안에 받아 한 번 실행하고 결과를 보고합니다. 공지는 스태프가 고른 역할만 멘션합니다. 채널과 역할 선택은 봇의 데이터베이스에 저장되어 봇이 다음에 시작할 때 환경 값을 대신하므로, 환경 값은 기본값으로 남고 페이지의 **Default**가 그 값으로 되돌립니다. 스태프 역할, 봇 제어 채널, 감사 채널은 환경에서만 바꿀 수 있고, 어떤 역할 설정도 모더레이션이나 관리자 권한이 있는 역할을 가리킬 수 없습니다. 봇은 시작 1분 뒤와 5분마다 채널, 역할, 패널 목록(이름과 ID만)을 대시보드로 보냅니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, 설정용 `DATABASE_URL`과 대시보드 2.0.40이 필요합니다.
- 서비스 약관과 개인정보 처리방침. 봇의 약관과 개인정보 처리방침이 이제 대시보드(대시보드 2.0.40)의 `/terms`와 `/privacy-policy`에 있으며, 봇과 대시보드가 실제로 저장하는 것을 바탕으로 작성되었습니다. 메시지 로그, 챗봇이 배우는 것과 `/chat optout`, 레벨, 티켓, 지원서, 신고 및 기타 기능입니다. `DASHBOARD_URL`이 설정되어 있으면 `/info`가 새 **Legal** 섹션에 두 링크를 보여 줍니다. 봇의 Discord 앱 소개 페이지에 표시하려면 Discord Developer Portal의 **General Information**에서 두 주소를 설정하세요. [guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md)를 참고하세요.
- 서버 설정 패널. `SERVER_SETTINGS_CHANNEL_ID`를 설정하면 봇이 그곳에 접속 방법, PvP 규칙, 서버 배율, 모드에 관한 한 줄을 담은 게시물 하나를 유지합니다. PvP 모드, 서버 브라우저 이름, 배율(배수, 비율, 산출량에 해당하는 모든 실시간 설정과 옆에 게임 기본값)은 대시보드의 실시간 서버 설정에서, 다른 설정은 서버 정보 패널에서, 재시작과 Deep Desert 초기화 시간은 `REBOOT_SCHEDULE`과 `REBOOT_WIPE_DAY`에서 가져오므로 아무것도 두 번 입력하지 않습니다. `SERVER_SETTINGS_SERVER_NAME`, `SERVER_SETTINGS_CONNECT_NOTE`(비밀번호 힌트 등), `SERVER_SETTINGS_MODS_NOTE`로 소유자의 말을 덧붙입니다. 서버 정보 패널과 함께 5분마다 새로 고치고, 무언가 바뀌었을 때만 수정됩니다. Pterodactyl egg에 새 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 거래 시세 패널. `TRADE_RATES_CHANNEL_ID`를 설정하면 봇이 그곳에 실시간 게시물 하나를 유지합니다. CHOAM Exchange의 활성 등록 수, 판매 중인 아이템과 매입률, 가장 많이 등록된 아이템 10개와 그 최저가, 재고, 매입가, 그리고 나머지 시세를 `/market`과 `/market-history`로 확인하는 방법입니다. `TRADE_RATES_REFRESH_MINUTES`(기본값 15)마다 `/market`과 같은 읽기 전용 Console 호출로 시장을 읽고, 가격이 바뀔 때만 게시물을 수정합니다. Pterodactyl egg에 새 설정이 있습니다.
- Ko-fi 감사 게시물. 대시보드 2.0.40이 Ko-fi의 webhook을 받으므로, 봇은 모든 Ko-fi 후원자에게 약 1분 안에 Discord에서 감사 인사를 합니다. 이름(Ko-fi에서 Discord를 연결했다면 알림 없는 멘션), 금액, 한 일(팁, 등급과 함께 새 멤버십 또는 갱신, 커미션, 상점 주문), 메시지, 그리고 후원 링크와 함께 이번 달 합계입니다. 비공개 결제는 메시지 없이 익명으로 감사하고, Ko-fi의 테스트 결제는 테스트로 표시합니다. 게시물은 `DONATION_ANNOUNCE_CHANNEL_ID`로, 비어 있으면 후원 패널 채널로 갑니다(`off`로 끔). 각 결제는 재시작을 거쳐도 한 번만 올라갑니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`, `DATABASE_URL`이 필요하며, Pterodactyl egg에 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 고정 메모. 스태프는 새 `/sticky` 명령(메시지 관리)으로 아무 텍스트 채널 맨 아래에 짧은 메모를 둘 수 있습니다. 멤버가 그곳에 글을 쓰면 봇이 메모를 다시 맨 아래에 올리고 이전 사본을 지웁니다. `/sticky set`은 흔한 채널(general, introductions, in-game chat, off-topic, bot commands, Deep Desert, PvP, PvE, faction talk, guild politics, alliances, war room, community events)용 준비된 글이나 직접 쓴 글을 받고, `{#channel-name}`은 이름으로 채널을 링크합니다. 스팸과 Discord의 속도 제한을 피하려고 메모는 멤버 메시지가 일정 수(기본 4, `after`로 변경) 쌓인 뒤, 채널이 조용해지면, 채널마다 최대 1분에 한 번만 움직입니다. 봇과 중계된 게임 채팅은 세지 않습니다. `/sticky setup`은 이름이 그에 해당하는 모든 채널(예: `💬・general`, `🏜️・deep-desert`)에 준비된 메모를 한 번에 놓고, `/sticky remove`, `/sticky list`, `/sticky refresh`로 관리합니다. `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 차단이 게임 서버까지 닿습니다. `/moderation ban`이 이제 커뮤니티 규칙대로 멤버가 연결한 Dune: Awakening 캐릭터도 게임 서버에서 차단합니다. Discord 차단 전에 플레이어 연결로 캐릭터를 찾고, Discord에서 차단한 뒤, 게임 서버의 계정 차단을 한 번 보냅니다. 결과 카드는 어떤 캐릭터가 차단되었는지, 멤버에게 연결된 캐릭터가 없었는지, 또는 게임 차단을 보내지 못했다면 스태프가 마무리하려고 실행할 `/ban-player` 명령을 알려 줍니다. Discord 차단은 어느 경우든 유지됩니다. 차단 해제는 여전히 따로 합니다(Discord 자체 차단 해제와 `/unban-player`).

### 변경

- 멤버가 자동으로 인증됩니다. "Verify Your Membership" 캡차 패널이 없어졌습니다. 모두가 들어오자마자, 또는 서버가 Discord 규칙 화면을 쓴다면 그것을 수락하자마자 인증 역할(`VERIFIED_MEMBER_ROLE_ID`)을 받습니다. 시작할 때 봇은 버튼을 누르지 않았던 기존 멤버에게도 역할을 주고, `VERIFY_CHANNEL_ID`에서 이전 캡차 패널을 지웁니다. 봇에게는 **역할 관리** 권한과 인증 역할보다 높은 역할이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 지도가 있는 스파이스 알림. 새 스파이스 필드 알림이 이제 Deep Desert 그림이 담긴 카드입니다. 새 필드가 있는 모든 섹터가 전체 지도에 밝게 표시되고, 옆에 가장 풍부한 섹터와 주변 섹터의 확대 화면이 있습니다. 카드는 섹터, 필드 크기, PvP와 PvE 중 어느 구역인지, 필드가 발견된 시간을 알려 주고, 여러 필드가 한꺼번에 생기면 새 필드를 모두 나열하며, `DASHBOARD_URL`이 설정되어 있으면 대시보드의 Deep Desert 지도로 가는 **Live map** 버튼을 더합니다. 이제 봇에게 스파이스 알림 채널의 파일 첨부 권한이 필요합니다.
- 더 풍성한 폭풍 및 재시작 경고. Coriolis 폭풍과 서버 재시작 알림이 이제 배너, 카운트다운이 있는 전체 날짜와 시간, Deep Desert 초기화 시간, 닥치기 전에 할 일, 알림 버튼을 갖춘 카드입니다. 화요일 초기화 재시작에는 폭풍 아트워크와 빨간 카드가 쓰입니다.
- 지난 경고는 카운트를 멈춥니다. 폭풍이 도착했거나 재시작이 끝나면 봇이 경고를 고정된 시간과 함께 과거형으로 고칩니다("The Coriolis storm arrived Sunday, December 6, 11:00 PM"). 그래서 일주일 된 경고가 더 이상 "7일 전에 도착합니다"처럼 읽히지 않습니다. 이전 버전의 일반 텍스트 경고도 다음 시작 때 같은 방식으로 고쳐집니다.
- 통계 카운터가 봇을 빼고 셉니다. `members`, `goal`, `online` 카운터가 이제 사람만 셉니다. 봇은 시작한 뒤 서버의 멤버 목록을 한 번 읽고 입장과 퇴장 이벤트로 최신 상태를 유지합니다.
- 멤버 목표 진행 막대. `goal` 카운터가 이제 서버가 목표에 얼마나 가까운지 보여 줍니다. 예: "📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50". 막대는 10칸이고 목표에 도달해야만 다 차므로 이름 변경이 거의 늘지 않습니다.
- 온라인, 자리 비움, 방해 금지, 오프라인. 새 `DISCORD_PRESENCE_INTENT=true`를 쓰면 `online` 카운터가 합계 하나 대신 "🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30"을 보여 줍니다. 설정하기 전에 Discord Developer Portal에서 **Presence Intent**를 켜세요. 그러지 않으면 Discord가 봇의 로그인을 거부합니다. 기본적으로 꺼져 있으며 Pterodactyl egg에 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 더 크고 최신인 FAQ. FAQ가 이제 최근 릴리스에서 봇과 웹사이트에 생긴 것을 다룹니다. 재시작과 Deep Desert 초기화 시간과 알림 버튼, 계정을 연결해야 하는 이유, 플레이어 설정과 변경 알림, 플레이어 은행과 현상금, `/market`과 `/market-history`, 순위표와 주간 경주, 레벨과 업적, 이벤트 보상, 플레이어 신고, Translate, `/chat` 및 기타 유용한 명령입니다. 새 서버 설정과 거래 시세 채널로 링크합니다. 더 이상 Discord 메시지 하나에 들어가지 않아 이제 게시물 세 개가 되었습니다. 기존 게시물은 그 자리에서 수정되고 나머지 두 개는 다음 시작이나 패널 새로 고침 때 그 아래에 추가됩니다. 챗봇도 새 섹션을 바탕으로 답합니다.
- 더 분명해진 서버 정보 패널. 화면을 채우던 약 3,000자짜리 한 줄인 Landsraad 설정이 이제 원클릭 스크립트(여전히 대신 추가해 줍니다) 옆에 복사용 `crimson-skies-landsraad.ini` 파일로 놓입니다. 두 메시지 사이에 나타나던 일반 "Arrakis Control / Response" 배너가 없어졌습니다.
- 색으로 구분된 설정 변경. **Player settings updated** 게시물이 이제 아이콘 목록 대신 파일과 섹션별로 묶은 `diff` 블록으로 바뀐 내용을 보여 줍니다. 추가할 줄은 초록색 `+`, 지울 줄은 빨간색 `-`입니다(바뀐 값은 이전 줄, 이어서 새 줄을 보여 줌).
- 더 깔끔해진 후원 패널. "Support the server" 게시물이 환영 그림을 빌리지 않고 자기만의 따뜻한 배너를 쓰며, 배너 제목을 큰 글씨로 반복하는 대신 제목 하나, 작은 글씨의 선택 메모, 한 줄에 나란히 놓인 Ko-fi 링크와 **Donate on Ko-fi** 버튼을 둡니다. 감사 인사는 작은 바닥글로 옮겨졌습니다. 이미 올라간 패널은 다음 시작이나 패널 새로 고침 때 그 자리에서 수정됩니다.
- 패널 이미지가 늘었습니다. 모더레이션(차단, 추방, 타임아웃, 일괄 삭제), `/help`, 티켓과 티켓 보관함, 스태프 지원서 검토, 백업과 시스템 복원, 서버, 플레이어, 업데이트 작업, 플레이어 연결, `/userinfo`, `/services`, `/reload`, `/storm`, `/advent`, `/roadmap`, `/changelog`, `/achievements`, Hall of Fame이 이제 일반 "Arrakis Control / Response" 이미지 대신 해당 기능용 배너를 보여 주고, `/advent`, `/roadmap`, `/changelog`, `/achievements`는 이제 모든 답에 배너를 보여 줍니다. `data/images/`에 새 배경 여덟 개(achievements, advent, giveaway, help, moderation, roadmap, support, updates)가 추가되었습니다.
- 자세한 커뮤니티 규칙. 규칙 채널 게시물이 메시지 세 개에 걸친 완전한 Crimson Skies 규칙집으로 다시 쓰였습니다. 소개와 요약본, 이어서 스태프가 인용할 수 있는 번호 붙은 규칙("rule 8.2")이 있는 번호 붙은 섹션 열 개(존중과 행동, 채팅과 콘텐츠, 음성과 이벤트, 거래와 시장, 길드와 Landsraad, PvE 구역, Deep Desert PvP, 치트와 악용, 계정과 보안, 스태프, 신고와 이의 제기), 주의에서 영구 차단까지의 제재 단계, 곧바로 영구 차단되는 위반 목록, 이의 제기 기간입니다. `DASHBOARD_URL`이 설정되어 있으면 서비스 약관과 개인정보 처리방침으로도 링크합니다. 이전 규칙 게시물은 첫 번째 메시지로 고쳐지고, 나머지 두 개는 다음 시작이나 패널 새로 고침 때 그 뒤에 올라갑니다. 이후 시작에서는 글이 바뀐 메시지만 수정합니다. 문구, 처벌, 이의 제기 기간은 `src/modules/community/rules/rulesCatalog.ts`에 있습니다.
- 배너가 카드 안에 들어갑니다. 예전에 카드 위 별도 상자에 배너를 보여 주던 응답이 이제 카드 자체의 맨 위에 카드 색으로 보여 주며, 모든 배너의 제목 글자가 세로 가운데에 놓입니다.
- Sapphire Framework 6. 봇이 이제 ES 모듈로만 배포되고 Node.js 24가 필요한 Sapphire Framework 6.0.0에서 실행되므로, 봇 자체도 이제 ES 모듈입니다(`package.json`의 `"type": "module"`). 서버 소유자에게는 바뀌는 것이 없습니다. 시작 명령(`node dist/src/index.js`), 설정, Pterodactyl egg는 그대로이며 Node.js 24는 이미 필요했습니다. 포크를 운영하는 사람은 로컬 import가 이제 `.js`로 끝나고 `__dirname`이 `import.meta.dirname`으로 바뀌었다는 점에 유의하세요.

### 수정

- `/moderation purge`가 일괄 삭제 뒤 더 이상 오류를 보고하지 않습니다. 답장이 일반 채널 메시지였기 때문에 일괄 삭제가 다른 메시지와 함께 그것도 지웠고, 봇은 결과를 보여 주려다 "Unknown Message"로 실패했습니다. 이제 답장은 명령을 실행한 스태프에게만 보이는 비공개라 지워질 수 없고, 요약이 제대로 표시됩니다. 요약을 보여 주지 못한 경우도 더 이상 일괄 삭제 실패로 기록되지 않습니다.

## [2.0.30] - 2026-12-13

### 추가

- 역할 패널이 스스로 구성됩니다. 역할 관리 권한이 있는 스태프는 이제 설정을 고치거나 재시작하지 않고 `/roles add role:<role> group:<name>`(선택적 이모지와 설명 포함)으로 아무 역할이나 패널에 올리고, `/roles remove`로 역할을 빼고, `/roles list`로 패널 내용을 보고, `/roles refresh`로 다시 만들 수 있습니다. 패널은 그룹마다 메뉴 하나를 보여 주므로(기본 제공 `ROLE_*_ID` 역할은 Playstyle, Factions, Notifications 그룹을 유지) 한 그룹에서 역할을 골라도 다른 그룹에 영향이 없으며, **My roles**와 **Clear all roles** 버튼도 있습니다. 메뉴는 각 역할의 현재 Discord 이름을 보여 주고, 패널 역할의 이름이 바뀌거나 삭제되면 몇 초 뒤 패널이 스스로 갱신됩니다. 모더레이션이나 관리 권한이 있는 역할, 스태프 역할, 봇이 관리하는 역할, 봇 자신의 역할보다 높은 역할은 절대 제공되지 않습니다. Discord에서 패널을 바꾸려면 `DATABASE_URL`이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 훨씬 커진 봇 제어판. 제어 센터(`BOT_CONTROL_CHANNEL_ID`)가 이제 실시간 통계를 보여 줍니다. 봇 버전, 가동 시간, 핑, 샤드, 멤버, 메모리, 이벤트 루프 지연, 데이터베이스 상태, 그리고 게임 서버의 상태, 인원, CPU, 메모리, 디스크, 상태 문제입니다. 샤드 0이 배너를 다시 올리지 않고 5분마다 갱신하고, **Refresh Stats**로 바로 갱신합니다. 새 버튼: **Diagnostics**, **Community Stats**(티켓, 지원서, 제안, 경품 행사, 레벨, 메시지, 음성 방, 알림, 허니팟), **Server Status**, **Services**, **Health Check**(스태프 상태 알림 검사를 지금 실행), **Backups**, **Create Backup**, 확인 단계가 있는 **Start Server**, **Restart Server**, **Stop Server**, 그리고 **Refresh one panel** 메뉴. 여전히 서버 소유자와 Owner 역할로 제한되며 누를 때마다 확인합니다. 답은 비공개이고 활동 로그에 기록됩니다. 게임 서버 버튼은 Console이 설정된 경우에만 나타납니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 후원 패널. `DONATION_PANEL_CHANNEL_ID`를 설정하면 봇이 그 채널에 "Support the Server!" 게시물 하나를 유지합니다. 후원은 선택이며 서버 운영에 도움이 된다고 설명하는 짧은 감사 메모, Ko-fi 링크, **Donate on Ko-fi** 버튼입니다. 다른 패널처럼 재시작할 때와 소유자가 패널을 새로 고칠 때 그 자리에서 수정되고, 두 번 올라가지 않으며, `DATABASE_URL`이 필요합니다. `DONATION_URL`로 링크할 페이지를 바꿉니다(https만, 기본값 https://ko-fi.com/realxkenny). Pterodactyl egg에 두 설정이 모두 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- Import Base 패널. `BASE_IMPORT_PANEL_CHANNEL_ID`를 설정하면 멤버에게 **Import Base** 버튼이 생깁니다. 기지 다운로드나 기지 백업(.json)을 올리면 연결된 캐릭터 안에 기지 백업으로 다시 만들어져, 게임 속 기지 백업 도구로 바로 놓을 수 있습니다. 작업은 대시보드가 **Base Backups** 페이지와 똑같이 하며(같은 학습된 조각, 보관함은 빈 채로 설치, 아이템은 복사하지 않음), Discord와 웹사이트가 멤버마다 하루 세 번의 가져오기를 함께 씁니다. 모든 답은 비공개입니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.39 이상이 필요하며, Pterodactyl egg에 설정이 있습니다.

## [2.0.29] - 2026-12-12

### 변경

- 봇 릴리스 노트가 아무도 병합하지 않아도 대시보드에 게시됩니다. Dashboard Changelog Sync 워크플로는 여전히 게시된 각 릴리스 뒤에 새 노트가 담긴 대시보드 풀 리퀘스트를 열고, 이제 대시보드의 검사를 기다렸다가 모든 검사가 통과하고 노트와 그 테스트 두 개만 바꾸는 경우 squash 병합합니다. 검사가 실패하면 풀 리퀘스트는 사람이 보도록 열린 채로 남고, 워크플로를 다시 실행하면 다시 이어서 처리합니다. 대시보드 2.0.37에서는 병합된 노트를 약 5분 안에 제공하므로, 봇은 대시보드 릴리스를 기다리지 않고 Discord에서 알립니다. 수동 병합으로 돌아가려면 저장소 변수 `DASHBOARD_CHANGELOG_AUTO_MERGE`를 `false`로 설정하세요. [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)를 참고하세요.

## [2.0.28] - 2026-12-12

### 추가

- 길드 전쟁 점수판. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 설정되어 있으면 `/leaderboard pvp`와 실시간 PvP 게시물에 대시보드에서 가져온 이번 주 길드 대 길드 순위도 표시됩니다. PvP 처치 수 상위 다섯 길드와 그 사망 수, K/D, 각 길드의 최고 전투원, 가장 큰 라이벌 관계 세 개(두 길드 사이 양방향 처치 수), 지난주 상위 길드입니다. 주간 결과 채널(`WEEKLY_RECAP_CHANNEL_ID`)에는 일주일에 한 번 길드 전쟁 결과 게시물이 올라갑니다. 대시보드 2.0.36이 필요하며, 이전 대시보드에서는 길드 섹션이 나오지 않을 뿐입니다.
- Discord의 플레이어 은행. `/bank balance`는 대시보드 플레이어 은행에 보관한 Solaris, 아이템, 최근 이체를 보여 주고, `/bank withdraw solaris`와 `/bank withdraw item`은 로그아웃해 있는 동안 Solaris나 아이템을 캐릭터로 옮겨 다음 로그인 때 받을 수 있게 합니다. 이체는 대시보드가 은행 페이지와 같은 규칙으로 하므로 두 번 보내지는 일이 없습니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 은행이 켜진 대시보드(대시보드 2.0.36)가 필요합니다. 답은 비공개입니다.
- 봇 릴리스 노트가 알아서 대시보드에 도착합니다. 봇 릴리스가 게시될 때마다 새 Dashboard Changelog Sync 워크플로가 대시보드 풀 리퀘스트를 엽니다. 노트를 대시보드의 `docs/changelog/bot.md`(릴리스 공지가 읽는 파일)로 복사하고, 대시보드의 Prettier로 정리하며, 새 `scripts/update-dashboard-changelog-tests.mjs`로 대시보드의 봇 변경 기록 테스트 두 개를 새 버전으로 옮깁니다. 결과는 대시보드 자체의 봇 변경 기록 검사로 확인하고, 절대 병합하지 않으며, 이미 동기화 풀 리퀘스트가 있는 버전은 건너뜁니다. `DASHBOARD_CHANGELOG_TOKEN` 저장소 시크릿(대시보드 저장소용으로 Contents와 Pull requests를 읽기와 쓰기로 설정한 세분화된 토큰)이 필요합니다. [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)를 참고하세요.
- 공유 게임 채팅 예제. 대시보드 사본과 바이트 단위로 같은 `tests/fixtures/chat-map/`에 정확한 `chat.map` 메시지 본문, 브리지가 받아들이거나 거부해야 하는 메시지, 그리고 대시보드가 거기서 읽어 내는 내용이 붙은 Discord 중계 줄이 들어 있습니다. 봇의 코덱과 중계 줄은 이것들로 테스트됩니다. 두 사본은 `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts`로 비교하세요.
- Deep Desert 스파이스 알림. `SPICE_ALERT_ROLE_ID`를 설정하면 Deep Desert에 새 Large 스파이스 필드가 생길 때 봇이 `SPICE_ALERT_CHANNEL_ID` 또는 폭풍 채널에서 그 역할을 멘션합니다. 대시보드의 새 스파이스 피드(대시보드 2.0.36)를 2분마다 확인하고, 확인마다 새 필드의 섹터를 가장 풍부한 섹터부터 적은 알림 하나를 보냅니다. 예: "New Large spice field in the Deep Desert: **D5** (1 Large)". `SPICE_ALERT_SIZES`로 Medium이나 Small 필드를 더합니다(기본값 `large`). 알림마다 구독하거나 해지하는 **Spice alerts** 버튼이 있습니다. 봇이 시작할 때 이미 있던 필드는 알리지 않고, 30분이 안 되게 읽기에서 빠졌던 필드는 다시 알리지 않습니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요하며, 이전 대시보드에서는 콘솔에 경고 하나를 남기고 알림이 조용히 있습니다. Pterodactyl egg에 새 설정이 있습니다.
- 서버 재시작 알림. `REBOOT_ALERT_ROLE_ID`를 설정하면 봇이 매일 서버 재시작 전에 `REBOOT_ALERT_CHANNEL_ID` 또는 폭풍 채널에서 그 역할을 멘션합니다(기본값은 동부 시간 오전 4:00의 30분 전과 5분 전, 서머타임 반영). 화요일 재시작 알림은 Deep Desert도 초기화된다고 알려 주므로 멤버가 탈것과 전리품을 빼낼 수 있습니다. 주간 Coriolis 초기화는 폭풍 알림을 그대로 유지합니다. 알림마다 구독하거나 해지하는 **Reboot alerts** 버튼이 있습니다. `REBOOT_ALERT_MINUTES`, `REBOOT_SCHEDULE`, `REBOOT_WIPE_DAY`로 시간을 바꿉니다. Pterodactyl egg에 새 설정이 있습니다.
- Discord에서 시스템 백업 복원. 소유자는 `/backup restore-system backup:<archive>`를 실행해 Console의 미리 보기 후 적용 방식 복원으로 암호화된 시스템 백업을 복원할 수 있습니다. 봇은 비공개 양식으로 보관 파일의 암호문을 묻고, 아무것도 바꾸지 않는 Console 미리 보기를 보여 줍니다. 이어서 **Apply restore**가 무엇이든 교체하기 전에 소유자에게 보관 파일 이름을 입력하라고 합니다. 미리 보기를 실행한 소유자만 14분 동안 적용할 수 있고, 봇은 단계마다 Owner 역할을 다시 확인합니다. 선택적 `identity`와 `audit-log` 옵션은 Console의 Battlegroup 식별과 감사 로그 질문에 답합니다. 암호문은 미리 보기가 열려 있는 동안에만 메모리에 있고 절대 기록되지 않습니다. 모든 미리 보기, 적용, 실패, 취소는 감사 로그 채널로 갑니다. 복원 뒤 게임 서비스는 멈춘 상태로 있으므로 `/server start`로 시작하세요. 봇의 Console API 키에는 `backups:restore-system` 권한이 필요합니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- 대시보드 없이 유지 관리 DM. `/base alerts:Turn on`으로 기지의 물이나 발전기 연료가 부족할 때 봇이 보내는 DM에 가입하고, `/base alerts:Turn off`로 끕니다. 예전에는 지난 30일 안에 대시보드를 연 플레이어만 이 DM을 받았습니다. 대시보드는 먼저 캐릭터가 연결되어 있는지 확인하고, 가입은 끄거나 캐릭터 연결을 해제할 때까지 유지됩니다. 이제 모든 유지 관리 DM에 **Turn off upkeep DMs** 버튼이 있습니다. 그냥 `/base`는 여전히 기지를 보여 줍니다. 대시보드 2.0.36이 필요하며, 이전 대시보드는 지금은 이 변경을 쓸 수 없다고 답합니다.
- 스태프를 위한 서버 상태 알림. `HEALTH_ALERT_CHANNEL_ID`(멘션하려면 선택적으로 `HEALTH_ALERT_ROLE_ID`)를 설정하면 봇이 1분마다 Dune Console을 확인하고, 서버가 준비되지 않았을 때, 서비스가 내려갔을 때, Console이 응답을 멈췄을 때, CPU나 메모리가 계속 높을 때, 디스크가 거의 찼을 때, 너무 오래 백업이 없었을 때(놓친 예약 백업) 글을 올립니다. 기본값: 4분 동안 다운, 10분 동안 CPU나 메모리 90%, 디스크 90%, 26시간 동안 백업 없음. 모두 환경 설정입니다. 문제마다 한 번만 멘션하고 해결되면 "recovered" 줄 하나를 남기며, 재시작으로 두 번 멘션하는 일은 없고, 매일 오전 4시 재시작부터 20분 동안 검사를 멈춥니다. Pterodactyl egg에 새 설정이 있습니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- Discord에서 주간 PvP와 플레이 시간 경주. 대시보드 2.0.36에서는 `/leaderboard pvp`, `/leaderboard playtime`과 그 실시간 순위 게시물이 통산 순위표 위에 대시보드의 새 주간 경주를 보여 줍니다. 이번 주 PvP 처치 수나 플레이 시간 상위 3명, 순위별 상품, 지난주 우승자입니다. 이 상품은 우승자의 대시보드 플레이어 은행으로 가므로 상태가 "in their bank" 또는 "not collected yet"으로 표시됩니다. 주간 결과 게시물(`WEEKLY_RECAP_CHANNEL_ID`)도 두 경주의 우승자를 발표하고 상품을 받으라고 알려 줍니다. 이전 대시보드에서는 이 섹션이 나오지 않을 뿐입니다.
- Discord에서 시장 가격 기록. `/market-history item:<name>`은 아이템의 시장 최저 호가가 지난 5일 동안 어떻게 움직였는지 보여 줍니다. 현재 가격과 재고량, 5일 최저가, 최고가, 변동, 시간별 최저가의 작은 차트, 그리고 대시보드에서 아이템을 계획하고 가격 알림을 설정하는 링크입니다. 한 등급만 보려면 `grade`를, 채널에 답을 보여 주려면 `public:true`를 더하세요. 가격은 대시보드에서 오며, 대시보드는 이제 등록된 모든 아이템을 10분마다 기록하므로 아무도 보지 않은 아이템도 기록이 쌓입니다. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`과 대시보드 2.0.36이 필요하며, 이전 대시보드는 가격을 쓸 수 없다고 답합니다.
- Discord에서 플레이어 신고. 멤버는 티켓 패널의 **Report a Player**나 멤버 우클릭 → **Apps** → **Report player**에서 신고 양식(누구, 무슨 일, 언제 어디서, 증거)으로 플레이어를 신고합니다. 스태프는 신고에서 버튼 두 개를 받습니다. **Combat log**는 신고된 캐릭터의 Console에 기록된 PvP 처치, 사망, 최근 처치를 비공개로 보여 주고, **Record verdict**는 선택적 스태프 메모와 함께 결과 하나를 기록합니다. 신고자는 티켓에서 결과를 보고, 전체 판정은 감사 로그 채널로, 대시보드 2.0.36에서는 대시보드 감사 로그와 신고된 멤버의 기록으로도 갑니다. 판정을 기록해도 누구도 처벌되지 않으며, 제재는 `/moderation`에 남습니다. 새 `bot_player_reports` 테이블은 번호 붙은 마이그레이션 없이 시작할 때 만들어지므로 2.0.27로 되돌리는 것도 여전히 됩니다. [guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)를 참고하세요.
- Discord의 현상금 게시판. 대시보드 2.0.36에서 `/bounty board`는 열린 현상금을 보여 주고, `/bounty post`는 플레이어 은행의 Solaris를 다른 플레이어에게 겁니다(누군가 PvP에서 처치할 때까지 은행에 묶이고, 7일 뒤 환불). `/bounty cancel`은 내 현상금 하나를 내리고, `/bounty collect`는 기록된 PvP 처치로 번 모든 현상금을 은행으로 지급합니다. 규칙은 대시보드가 지킵니다. 자기 현상금은 받을 수 없고, 대상의 길드원은 아무도 그 현상금을 받을 수 없으며, 사냥꾼마다 같은 플레이어 처치는 하루에 하나만 받습니다. 현상금을 건 사람은 현상금이 지급되거나, 만료되거나, 내려지면 자기 언어로 DM을 받습니다. 답은 비공개입니다.
- 음성 채널로 이벤트 출석. 대시보드 2.0.36에서 스태프는 모두가 이벤트 음성 채널에 있는 동안 `/server event-attendance`를 실행할 수 있습니다(또는 채널과 선택적으로 이벤트 ID를 고름). 봇은 채널에 있는 사람을 대시보드로 보내고, 대시보드는 그 스태프가 대시보드 스태프인지 다시 확인한 뒤 등록한 멤버를 모두 출석으로 표시하므로, 관리자가 **Admin → Events**에서 이벤트 출석 보상을 각자의 플레이어 은행으로 지급할 수 있습니다. 답은 비공개이며 숫자만 보여 줍니다. 보상을 받은 멤버는 그에 관한 DM을 자기 언어로 받습니다.
- 업적이 Solaris를 지급합니다. 멤버가 King of Spam, Voice of the Sietch, Path of the Kwisatz 업적을 해제하면 봇이 이제 대시보드(2.0.36 이상)에 알리고, 대시보드가 보상을 멤버의 플레이어 은행에 한 번 지급하며, 업적 공지에 금액이 표시됩니다. 브론즈, 실버, 골드는 대시보드의 보상 등급 1~3을 지급합니다(기본값 10,000, 50,000, 250,000 Solaris, 대시보드의 **Achievement Rewards**에서 설정). 은행이 닫혀 있으면 보상은 대시보드의 새 Achievements 페이지에서 기다립니다. 이 업데이트 전에 해제한 업적은 멤버가 다음에 다른 업적을 해제할 때 보고되고 지급됩니다. 이전 대시보드는 조용히 건너뜁니다.

### 변경

- 중계된 게임 채팅의 플레이어 아이콘이 재사용됩니다. 예전에는 아이콘 120개가 각각 한 플레이어에게 영구히 속해서, 120명이 말한 뒤에는 새 플레이어가 모두 밋밋한 기본 아바타를 받았습니다. 봇은 이제 각 플레이어가 게임 채팅에서 마지막으로 말한 때를 기억합니다. 빈 아이콘이 여전히 먼저 나눠지고, 모두 쓰이면 새 플레이어는 가장 오래 조용했던 플레이어의 아이콘을 받습니다. 단 그 플레이어가 30일 동안 말하지 않았을 때만입니다. 그 플레이어가 돌아오면 같은 방식으로 새 아이콘을 받습니다. 두 플레이어가 아이콘을 함께 쓰는 일은 여전히 없고, 활동 중인 플레이어는 자기 아이콘을 유지합니다. 기존 아이콘 주인은 업데이트 시점에 본 것으로 치므로 처음 30일 동안은 아무도 아이콘을 잃지 않습니다. 새 열은 번호 붙은 마이그레이션 없이 시작할 때 추가되므로 2.0.27로 되돌리는 것도 여전히 됩니다.
- 공유 봇 API 예제를 대시보드 사본과 대조합니다. Updater Sync 워크플로가 이제 공유 업데이터와 함께 `tests/fixtures/bot-api/`도 대시보드의 `tests/fixtures/bot-api/`와 파일 단위로 비교합니다. 매일, 두 폴더 중 하나를 바꾸는 `main` 푸시와 그것을 건드리는 풀 리퀘스트에서 실행되고, 사본이 다르면 실패합니다. 예전에는 `ARRAKIS_DASHBOARD_DIR`를 설정하고 계약 테스트를 직접 실행할 때만 두 사본을 비교했습니다. 열린 대시보드 풀 리퀘스트에 같은 사본이 있으면 풀 리퀘스트는 통과합니다. `npm run updater:sync:check`로 같은 검사를 로컬에서 실행합니다(체크아웃과 비교하려면 `-- <dashboard-checkout>` 추가).

### 수정

- 콜론이 있는 Discord 이름이 게임 채팅에 한 덩어리로 중계됩니다. 표시 이름에 `: `가 있는 멤버(예: `Shai: Hulud`)의 Discord 메시지가 `[Discord] Shai: Hulud: message`로 쓰여서, 플레이어와 대시보드의 실시간 채팅은 이름을 `Shai`로, 나머지를 메시지 일부로 읽었습니다. 이제 콜론은 뒤의 공백 없이 쓰이고(`[Discord] Shai:Hulud: message`), 이름 속 줄 바꿈이나 기타 제어 문자는 공백이 됩니다. 콜론이 없는 이름과 메시지 본문은 바뀌지 않습니다.

## [2.0.27] - 2026-12-12

### 추가

- 공유 업데이터를 대시보드 사본과 대조합니다. 새 Updater Sync 워크플로가 `scripts/updater/`를 대시보드의 `scripts/deployment/updater/`와 파일 단위로 비교합니다. 매일, 그것을 바꾸는 `main` 푸시와 그것을 건드리는 풀 리퀘스트에서 실행되고, 다르면 실패합니다. 열린 대시보드 풀 리퀘스트에 같은 사본이 있으면 풀 리퀘스트는 통과하므로 두 저장소에서 함께 변경할 수 있습니다. 로컬에서는 `npm run updater:sync:check`(체크아웃과 비교하려면 `npm run updater:sync:check -- <dashboard-worktree>`)로 실행합니다.

### 변경

- 대시보드 가이드 링크가 대시보드 홈 주소에서 포털을 엽니다. 사용법 포럼의 *Your profile and character*와 _Dashboard tour_ 가이드가 이제 `/portal` 대신 대시보드 루트로 포털을 링크합니다. 대시보드 2.0.33은 `/portal`을 루트로 리디렉션만 하기 때문입니다. 가이드 게시물은 다음 시작 때 그 자리에서 수정됩니다. 이전 대시보드도 루트 주소에 응답합니다.

## [2.0.26] - 2026-12-11

### 추가

- 대시보드와 스태프 역할 대조. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 설정되어 있으면 봇이 시작할 때 대시보드의 스태프 등급을 한 번 읽고, 대시보드 접근을 주지 않는 스태프 역할마다 추가할 대시보드 설정(`OWNER_DISCORD_ROLE_IDS`, `ADMINISTRATOR_DISCORD_ROLE_IDS`, `MODERATOR_DISCORD_ROLE_IDS`)을 알려 주는 경고를 남깁니다. 시작을 막거나 역할을 바꾸지 않습니다. 수습 스태프는 확인하지 않습니다. 대시보드 2.0.29가 필요하며, 이전 대시보드는 조용히 확인을 건너뜁니다.
- 스태프 역할 가이드. `guides/staff-roles.md`가 봇의 스태프 역할 여섯 개가 대시보드의 세 등급에 어떻게 대응하는지를 두 `.env` 파일 예시와 함께 보여 줍니다.

### 변경

- Dune 패치 노트가 이제 지난 모든 업데이트를 올립니다. 시작할 때마다 1분 뒤 봇이 Funcom의 패치 노트 전체 기록을 읽고, 채널에 아직 없는 모든 업데이트를 오래된 것부터 5초마다 스레드 하나씩 올립니다. 2.0.25의 첫 시작이 읽음으로 표시한 오래된 업데이트도 포함됩니다. 봇이 예전에 올린 더 새 스레드는, 멤버가 글을 쓰거나 반응하지 않았다면 채널이 오래된 순으로 읽히도록 오래된 것들 뒤에 다시 올라갑니다(예전 것은 삭제). 아무것도 두 번 올라가지 않고, 모더레이터가 지운 스레드는 다시 올라가지 않습니다. `PATCH_NOTES_BACKFILL=off`로 예전 동작(첫 시작에는 최신만, 이후 새 업데이트)을 유지합니다.
- 더 분명해진 실시간 플레이어 목록. 요약이 이제 온라인 플레이어, 오프라인 플레이어, 서버의 플레이어 슬롯을 따로따로 보여 주므로 "47 offline" 옆의 "3 of 60 online"이 잘못된 합계처럼 보이지 않습니다. Offline 아래에서는 가장 최근에 로그아웃한 캐릭터 10명이 실시간 "마지막 접속" 시간과 함께 먼저 나오고, 그다음 나머지 모두가 이름순으로 나옵니다. 시간은 Console이 로그아웃 시간을 알려 주면 거기서, 아니면 봇이 캐릭터가 나가는 것을 본 때에서 가져옵니다(메모리에 두므로 재시작 뒤에는 비어 있는 상태로 시작). 기존 게시물은 업데이트 뒤 한 번 다시 그려집니다.
- 활동 로그가 사람들이 한 일을 보여 줍니다. 이 봇(패널 갱신, 폭풍 카운트다운 이름 변경, 연 스레드)이나 다른 봇 계정이 만든 Discord 감사 로그 항목은 더 이상 활동 로그 채널로 전달되지 않습니다. 예전에는 봇의 폭풍 카운트다운 이름 변경만 건너뛰었습니다. 봇과 webhook 메시지의 수정과 삭제는 여전히 보관되지만 더 이상 게시되지 않고, 일괄 삭제 로그에는 멤버 메시지만 나옵니다.
- 더 나아진 egg 변수. 봇이 참이나 거짓으로 읽는 스위치가 이제 패널에서 true/false 스위치이고(Pelican은 토글을 보여 줌), 정수 설정은 봇이 받아들이는 범위의 정수만 받으며, "see .env.example"라고만 쓰여 있던 대부분의 설정에 이제 그곳에서 옆에 적혀 있던 설명이 붙습니다. 봇이 이미 받아들이는 소문자 값(봇이 읽는 곳의 on, off, yes, no, 1, 0 등)은 모두 그대로 유효하므로 기존 값은 계속 작동합니다. TRUE 같은 대문자 값은 이제 소문자로 써야 합니다.

### 수정

- egg 업데이트가 더 이상 실패하지 않습니다. `AUTO_UPDATE_WINDOW_UTC` 규칙의 정규식 안에 `|`가 있었는데, 패널이 이를 나눠 깨진 규칙으로 만들어 egg 가져오기(와 서버 시작 변수 저장)에서 오류가 났습니다. 이제 규칙은 `|` 없이 같은 HH:MM-HH:MM 시간대를 받아들입니다.
- 실시간 플레이어 목록에 봇 자신의 캐릭터가 더 이상 플레이어로 나오지 않습니다. `PLAYER_LIST_HIDDEN_PLAYERS`(선택, 쉼표로 구분한 캐릭터 이름이나 ID)로 테스트 계정 같은 다른 캐릭터를 목록과 수에서 숨깁니다.
- 인증 코드에 대한 Console의 응답이 불분명할 때(예: 비어 있거나 JSON이 아닌 응답) 플레이어 연결이 더 이상 "Your Dune character has been linked."라고 하지 않습니다. 이제 Console의 분명한 성공만 캐릭터를 연결하고, `LINKED_PLAYER_ROLE_ID` 역할을 주며, 감사 항목을 씁니다. 그 밖의 경우는 멤버에게 코드가 받아들여지지 않았다고 알립니다. Discord의 32자 닉네임 제한보다 긴 캐릭터 이름 때문에 닉네임 변경이 실패하지 않으며, `LINKED_PLAYER_ROLE_ID`도 이제 다른 역할 설정처럼 확인됩니다.

## [2.0.25] - 2026-12-11

### 추가

- 실시간 플레이어 목록. `PLAYER_LIST_CHANNEL_ID`를 설정하면 봇이 그곳에 서버 슬롯 중 몇 명이 온라인인지, 지금 누가 온라인이고 누가 오프라인인지 캐릭터 이름으로 보여 주는 게시물 하나를 유지합니다. 게임 서버를 2분마다(`PLAYER_LIST_REFRESH_MINUTES`) 확인하고, 누군가 로그인하거나 로그아웃할 때만 게시물을 수정하며, 게시물에는 그 일이 마지막으로 일어난 때가 적힙니다. 온라인과 오프라인은 Console의 플레이어 명부에서 오므로 "오프라인"은 서버가 아는 나머지 모든 캐릭터를 뜻합니다. 게시물에는 Translate 버튼이 있고, 다른 실시간 게시물처럼 `DATABASE_URL`이 필요합니다.
- 채널 이름에 온라인 수. `PLAYER_COUNT_CHANNEL_ID`(잠긴 음성 채널이 잘 맞습니다)를 설정하면 봇이 그 채널 이름을 서버 언어로, 서버 슬롯 중 온라인 플레이어 수로 바꿉니다. 예: "🟢 Players online: 12/60". `SERVER_MAX_PLAYERS`로 슬롯 수(기본값 60)를, `PLAYER_COUNT_CHANNEL_NAME`으로 `{online}`과 `{max}`를 쓴 나만의 이름을 정합니다. Discord는 봇이 10분에 두 번만 채널 이름을 바꾸게 하므로, 이름은 수가 바뀌었을 때만, 최대 5분에 한 번 바뀝니다. **그 채널에서 봇에게 채널 관리 권한을 주세요.**
- 통계 카운터 채널. `STAT_COUNTERS`(예: `time,status,players,members,goal,online,messages`)를 설정하면 봇이 서버 맨 위에 "📊 Server stats" 카테고리를 만들고 카운터마다 잠긴 음성 채널 하나를 둡니다. 이름에는 실시간 숫자가 나옵니다. UTC(또는 `STAT_COUNTERS_TIME_ZONE`) 시간, 게임 서버 온라인 여부, 서버 슬롯 중 온라인 플레이어, Discord 멤버 수, 목표까지 남은 멤버 수(`STAT_COUNTERS_MEMBER_GOAL` 또는 다음 딱 떨어지는 수), 온라인 Discord 멤버, 지난 7일 동안 멤버 메시지 수, 서버 부스트입니다. 멤버는 볼 수 있지만 들어갈 수는 없습니다. 이름은 서버 언어를 따르고 5분마다(`STAT_COUNTERS_REFRESH_MINUTES`) 확인되며, 각 채널은 숫자가 바뀌었을 때만, 최대 5분에 한 번, 10분에 두 번이라는 Discord의 이름 변경 제한 안에서 바뀝니다. 내 카테고리에 두려면 `STAT_COUNTERS_CATEGORY_ID`를 쓰세요. `DATABASE_URL`이 필요합니다. **봇에게 채널 관리 권한을 주세요.**
- Discord에서 Dune 패치 노트. `DUNE_UPDATES_CHANNEL_ID`를 설정하면 봇이 공식 Dune: Awakening 사이트에서 Funcom의 패치 노트를 읽고, 새 업데이트마다 전체 노트를 업데이트 이름을 붙인 자체 스레드에 올립니다. 포럼 채널에서는 포럼 게시물(가이드 포럼처럼 **Patch notes** 또는 **Test client** 태그), 텍스트나 공지 채널에서는 아래에 스레드가 달린 메시지입니다. 30분마다(`PATCH_NOTES_CHECK_MINUTES`) 확인하고, 재시작을 거쳐도 업데이트마다 한 번만 올리며, 채널이 넘치지 않도록 처음에는 최신 노트만으로 시작하고, Funcom이 노트에 핫픽스를 더하면 무엇이 추가되었는지 알려 주는 짧은 줄과 함께 스레드를 그 자리에서 수정합니다. Public Test Client 노트도 `PATCH_NOTES_TEST_CLIENT=off`가 아니면 포함됩니다. `DATABASE_URL`이 필요합니다.

### 수정

- Pterodactyl 2.0에서 egg 업데이트. 업데이터가 더 이상 Pterodactyl 2.0 패널에서 Pelican의 egg 가져오기를 시도하지 않습니다. 패널은 `405`로 답했고 시작할 때마다 "Panel: the egg update failed"를 기록했습니다. 이제 `PTERODACTYL_CLIENT_KEY`가 루트 관리자의 것이면(또는 `PTERODACTYL_ADMIN_USER`와 `PTERODACTYL_ADMIN_PASSWORD`로) Pterodactyl 2.0의 Admin API로 egg를 업데이트하고, 그렇지 않으면 릴리스마다 한 번 egg를 직접 가져오는 방법을 알려 줍니다.

## [2.0.24] - 2026-12-08

### 추가

- 유지 관리 부족 DM. 이제 대시보드가 약 30분마다 모든 멤버의 기지를 스스로 확인하고, 기지의 물이나 발전기 남은 가동 시간이 멤버의 알림 기준(대시보드의 Upkeep 페이지에서 바꾸지 않았다면 물 10%와 발전기 24시간)까지 떨어지면, 봇이 어느 기지에 물이나 연료가 필요한지, 발전기라면 언제 멈출 것으로 예상되는지 DM 한 통으로 알려 줍니다. 위급해지면(물이 바닥나거나 발전기가 약 2시간 남음) 한 통이 더 옵니다. 기지를 다시 채울 때까지는 반복되지 않습니다. 멤버는 Upkeep 페이지에서 이 DM을 끌 수 있습니다. DM은 멤버의 언어로 작성되며, 다른 대시보드 알림처럼 `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- 서버 정보 패널이 서버의 실제 설정을 따릅니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`을 설정하면 봇은 시작할 때와 5분마다 대시보드에서 서버의 실시간 설정을 읽습니다(대시보드의 Server config 페이지와 같은, RedBlink Console에서 가져온 값). 서버가 보고하는 모든 클라이언트 설정(토지 점유 구역, 내구도, 물 사용량, 인벤토리 크기, `Vehicle.MaxVehiclesPerPlayer` 등)은 패널의 `Game.ini`와 `Engine.ini` 단계 및 `crimson-skies-config.ps1`의 해당 줄을 대체하고, 서버가 보고하지 않는 설정(란즈라드 표, Base Backup Tool 지도 목록, 선택 사항인 빠른 건설)은 그대로 둡니다. "Server settings at a glance"는 이제 손으로 쓰지 않고 이 설정과 서버의 PvP 모드로 작성되며, 게임 기본값과 다른 서버 설정(모래벌레, 채집, 제작 등)을 최대 15개 더 보여 주고 나머지는 대시보드의 Server config 페이지를 안내하는 줄이 붙습니다. 패널은 표시 내용이 바뀔 때만 수정되며(마지막 업데이트 시각을 표시), 플레이어 설정이 바뀌면 여전히 "Player settings updated" 공지를 올립니다. 대시보드에 연결할 수 없으면 패널은 그대로이고, 대시보드 설정이 없으면 이전처럼 봇에 적힌 설정을 보여 줍니다.
- 스태프 대시보드에 봇 수치. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`을 설정하면 봇은 5분마다 몇 가지 수치를 대시보드로 보냅니다. Discord 멤버 수(와 온라인 수), 열린 티켓과 담당자 없는 티켓, 하루별·카테고리별 열린 티켓 수, 티켓을 닫기까지 걸린 시간의 중앙값, 제안, 진행 중인 경품 행사와 참여 수, 허니팟 적발 수, 대기 중인 스태프 지원서, 대기 중인 알림, 레벨이 있는 멤버, 하루별 보관·삭제된 메시지, 개인 음성 채널입니다. 숫자만 보내며 이름, ID, 채널, 메시지 내용은 절대 보내지 않습니다. 모더레이터는 모더레이터 대시보드에서 티켓과 안전 수치를, 관리자는 관리자 대시보드에서 커뮤니티 수치를 봅니다. 2.0.24보다 오래된 대시보드는 로그 한 줄을 남긴 뒤 더 이상 보내지 않습니다.
- `/base`로 기지를 한눈에 봅니다. 각 기지의 물 수위, 물이 바닥날 예상 시각(대시보드가 물 사용량을 충분히 본 뒤), 발전기 연료가 떨어지는 시각을 보여 주며, 관리가 필요한 기지를 먼저 ⚠️ 표시와 함께 보여 줍니다. 연결한 캐릭터에 대해 대시보드의 Upkeep 페이지와 같은 값을 사용하고, `public`을 지정하지 않으면 비공개로 답합니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- 마켓 가격 알림 DM. 대시보드 Market planner의 관심 목록에 있는 가격 알림이 이제 Discord DM으로 옵니다. 대시보드는 약 10분마다 관심 아이템마다 최저 판매가를 확인하고, 가격이 하한 알림까지 내려가거나 상한 알림까지 오르면 봇이 아이템, 가격, 알림 기준을 DM으로 보냅니다. 기준을 넘을 때마다 DM 한 통이며(다음 알림 전에 가격이 범위 안으로 돌아와야 함) 관심 항목의 재사용 대기시간도 그대로 적용됩니다. Market planner에서 끌 수 있습니다. DM은 멤버의 언어로 작성되며, 다른 대시보드 알림처럼 `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- Discord에서 커뮤니티 이벤트 신청. 대시보드 커뮤니티 이벤트의 게시물에 이제 **Join**, **Leave**, **My status** 버튼이 있고, 봇은 누를 때마다 멤버의 Discord 언어로 비공개 답변을 보냅니다. 참가 중인지 대기 명단에 있는지(몇 번째인지), 언제 시작하는지, 몇 명이 참가하는지, 그리고 캘린더에 추가하는 **Google Calendar**와 **Apple / Outlook (.ics)** 버튼입니다. Join을 누르면 대시보드에서 신청한 것과 같은 자리를 차지하고, 게시물의 참가 인원은 1분 안에 갱신됩니다. 시작 전 알림 DM에는 이제 대기 명단의 다음 멤버에게 자리를 넘기는 **I can't make it** 버튼이 있습니다. 대시보드 2.0.24와 `DASHBOARD_URL` + `DASHBOARD_API_TOKEN`이 필요합니다.
- 멤버마다 자기 언어로 DM. 알림, 유지 관리 부족과 마켓 알림 DM, 티켓 종료 메모, 스태프 지원 답변, 허니팟 안내, 음악 DM이 이제 멤버의 언어로 작성됩니다. 대시보드에서 고른 언어, 없으면 봇과 마지막으로 쓴 Discord 언어, 그것도 없으면 서버 언어입니다. 봇은 시작할 때 자동으로 만들어지는 새 테이블 `bot_member_locales`에 멤버별 언어를 기억합니다. `BOT_TRANSLATIONS=false`이면 여전히 모두 영어로 둡니다. 공개 패널은 Translate 버튼과 함께 영어로 유지됩니다.
- 대시보드 멤버 기록에 Discord 관리 조치. 봇은 이제 Discord 감사 로그의 모든 차단, 차단 해제, 추방, 타임아웃, 타임아웃 해제, AutoMod 차단을 누가 했든(봇 명령, Discord 자체 메뉴, AutoMod) 대시보드로 보내므로, 스태프는 대시보드의 Members 페이지에서 멤버 기록으로 볼 수 있습니다. 조치, 멤버, 수행자, 사유, 시각만 보냅니다. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요하며, 2.0.24보다 오래된 대시보드는 로그 한 줄을 남긴 뒤 더 이상 보내지 않습니다. **봇에 View Audit Log 권한을 주세요**(없으면 시작할 때 경고를 기록합니다). 봇은 이제 Guild Moderation 게이트웨이 인텐트도 요청하며, Developer Portal에서 따로 켤 필요는 없습니다.

### 수정

- 경품 행사에서 **Enter**를 누르면 "This control is no longer available" 답변도 함께 나올 수 있었습니다. 이제 경품 행사 버튼은 현재 유효한 컨트롤로 인식됩니다.

## [2.0.23] - 2026-12-08

### 추가

- 선택 사항인 빠른 건설. 서버 정보 패널에 건설과 채우기를 훨씬 빠르게 해 주는 세 줄(`m_DefaultBuildAndFillTimeInSeconds`, `m_BuildAndFillStartThresholdTimerInSeconds`, `m_BuildableBuildAndFillHoldTimes`)이 담긴 새 "Optional • Fast build" 블록이 생겼습니다. 원클릭 스크립트 `crimson-skies-config.ps1`은 이제 "Do you want fast build? (y/n)"라고 묻고, 예라고 답할 때만 이 줄들을 추가합니다.
- 플레이어가 새 설정을 알게 됩니다. 서버 정보 패널의 플레이어 설정이 바뀔 때마다 봇이 서버 정보 채널에 "Player settings updated" 알림을 올려, 정확히 무엇이 바뀌었는지(새로 생기거나 바뀌거나 삭제된 줄, 예: `Vehicle.MaxVehiclesPerPlayer`: `50` → `100`)와 업데이트 방법(패널에서 `Game.ini`/`Engine.ini`를 편집하거나 `crimson-skies-config.ps1`을 다시 실행)을 알려 줍니다. 가장 최근 알림만 남고, 새 알림이 올라오면 이전 알림은 삭제됩니다. 2.0.23을 처음 시작하면 이번 릴리스의 변경 사항에 대한 알림이 하나 올라옵니다.
- 서비스 상태 체크인. `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 설정되어 있으면 봇이 1분마다 대시보드에 체크인하므로, 대시보드의 새 Service status 페이지에서 봇이 Discord에 연결되어 있는지(그리고 핑), 데이터베이스가 응답하는지, Discord 채팅 브리지가 게임의 RabbitMQ에 연결되어 있는지, 음악 플레이어에 음악 서버가 있는지 보여 줄 수 있습니다. 상태 플래그와 숫자만 전송됩니다. 체크인에 실패하면 다시 성공할 때까지 한 번만 기록됩니다.
- 코리올리 폭풍 단계. 폭풍 패널과 `/storm`이 이제 게임이 실제로 진행하는 방식대로 폭풍을 보여 줍니다: 6시간 Communinet 경보, 약 9시간의 형성, 약 1시간의 절정, 그다음 심부 사막 와이프와 초기화가 이어지며, 각 단계마다 시각이 있고 현재 단계가 표시됩니다. 패널은 폭풍이 지우는 것(심부 사막의 건축물, 탈것, 컨테이너, 전리품. 스파이스 필드, 자원 노드, 관심 지점은 위치가 바뀜)과 안전하게 남는 것(캐릭터, 스킬, 하가 분지 기지, 심부 사막 밖에 보관한 모든 것)도 알려 주며, 와이프 후 몇 시간 동안 "Deep Desert reset: new layout"을 표시합니다.
- 콘솔 없이도 폭풍 시각 표시. 콘솔이 코리올리 주기를 보고하지 않거나 연결할 수 없으면, 폭풍 패널, `/storm`, 알림, 카운트다운 채널, AI 답변이 대신 주간 초기화 일정을 사용합니다(새 `STORM_FALLBACK_SCHEDULE`, 기본값은 공식 북미 서버용 `tue 10:00` UTC, 유럽은 `tue 05:00`, 끄려면 `off`).

### 변경

- 폭풍은 심부 사막 와이프를 기준으로 계산됩니다. 콘솔의 코리올리 시각은 심부 사막이 초기화되는 시각입니다. 이제 폭풍은 24시간 구간으로 표시되는 대신 그보다 약 10시간 전부터 형성되기 시작합니다. 폭풍 알림은 형성 전에 핑을 보내고 심부 사막이 언제 와이프되는지도 알려 주며, 카운트다운 채널은 폭풍 중에 "Storm now, wipe in 5h"를 표시하고, AI의 폭풍 답변과 코리올리 정보(`/dune`)는 단계, 공식 초기화 시각, 와이프되는 것을 다룹니다.
- AI가 플레이어를 위키로 보내는 대신 게임 질문에 직접 답합니다. 게임 채팅에서 "when was Chapter 2 for Dune: Awakening released?"라고 물으면 이제 2025년 9월 11일(업데이트 1.2와 함께)이라고 답합니다. 예전에는 게임 위키 검색이 질문 전체("Chapter 2 Dune Awakening released")를 보내 위키에서 아무것도 찾지 못했지만, 이제는 게임 이름과 "released"를 뺀 검색과 번호가 붙은 이름("Chapter 2")으로 다시 시도하며, AI에게는 절대 위키로 안내하거나 검색을 부탁하지 말라고 지시했습니다.
- 답할 거리가 훨씬 많아졌습니다. 이제 봇에는 Dune: Awakening 위키 전체의 스냅샷(awakening.wiki의 모든 문서 도입부, 1,500페이지를 훌쩍 넘는 분량: 장소, 아이템, 무기, 탈것, NPC, 계약, 여정, 업데이트)이 들어 있어 실시간 위키가 느리거나 다운되어도 동작하고, 패치와 업데이트에 관한 질문에는 게임의 공식 Steam 뉴스(패치 노트, 핫픽스, 업데이트 공지)를 읽으며, 내장된 게임 정보는 이제 게임과 각 업데이트의 출시일을 알고 있습니다: 출시(Head Start 2025년 6월 5일, 정식 출시 2025년 6월 10일), 챕터 1~3, 업데이트 1.4(자체 호스팅 서버), 업데이트 1.5(콘솔 출시와 싱글 플레이), 업데이트 1.6 Blood and Ice(Polar Sink, 2026년 12월 1일), 캐릭터 이전, 그리고 모든 DLC 팩. 스냅샷 페이지는 누군가 봇에게 물을 때만 쓰이며, 묻지 않았는데 답하는 일은 없습니다.
- 서버 정보 패널의 새 클라이언트 설정. `Game.ini`에는 이제 토지 권리, 인벤토리, 란츠라드 설정 옆에 Base Backup Tool 맵 제한(Polar Sink, `PolarCap_1` 포함)과 DuneGameMode 섹션(내구도 손실 절반, 물 사용량 절반, 폭풍 중 물 사용량 두 배)도 들어 있습니다.
- `Engine.ini` 단계가 돌아왔습니다: `[ConsoleVariables]`와 `Vehicle.MaxVehiclesPerPlayer=100`으로 플레이어가 최대 100대의 탈것을 소유할 수 있습니다. 원클릭 스크립트는 이 설정을 지우는 대신 설정하며(이전 값은 교체), "Server settings at a glance"에는 탈것 한도, 생존 설정, 선택 사항인 빠른 건설이 나옵니다.

## [2.0.22] - 2026-12-07

### 추가

- `/profile`이 게임 서버에서 캐릭터 정보를 더 보여 줍니다. 각 전문화 트리의 레벨과 보유한 키스톤 수, 다른 생체 수치 옆의 동상 중첩, 그리고 새 **Collection** 섹션에서 연구 진행도, 해금한 커스터마이징 수, 차량 백업이나 회수 대기 보관 중인 차량 수를 볼 수 있습니다. 2026년 12월 이후의 RedBlink 콘솔(v1.4.75 이상)이 필요하며, 이전 콘솔이 보고하지 않는 항목은 빠집니다.

### 수정

- 번역된 답장에서 줄의 뒷부분이 영어로 남지 않습니다. `/profile`의 활동 줄처럼 " · "로 여러 부분을 잇는 줄은 이제 부분별로 번역됩니다.

## [2.0.21] - 2026-12-07

### 변경

- 가이드 스카우트가 올리는 모든 가이드가 이제 봇 자체 가이드처럼 완전히 작성된 가이드입니다. 페이지 제목 목록과 "전체 가이드 읽기" 링크 대신 `##` 섹션, 번호가 매겨진 단계, 글머리 기호, **굵은** 이름과 숫자로 작성됩니다. AI 모델(`CHATBOT_AI`)이 각 가이드를 몇 섹션씩 작성하므로 긴 페이지도 끝까지 다루며, 모든 부분이 제대로 작성되었을 때만 가이드가 게시됩니다(세 번 실패한 페이지는 제외). AI 모델이 없거나 `GUIDE_SCOUT_AI=off`이면 스카우트는 더 이상 링크만 있는 요약을 올리지 않으며, 새 가이드는 AI가 작성할 수 있을 때까지 기다립니다. CPU 사용량은 2.0.20과 같습니다. 확인마다 한 편 작성, 첫 확인은 시작 20분 후입니다.
- 스카우트가 찾은 모든 Method 가이드를 다루는 17개의 새 가이드가 추가되어 게임 가이드는 총 74개입니다. Testing Stations 136(화염), 195(독), 24(어둠), 89(방사능), 152(전기)와 The Old Quarry 최고 빌드, 다섯 클래스 모두에 대한 클래스 가이드, 메인 스토리 2막(A Sign From Above, Water Fat, The Jackal, Searching for Answers)과 퍼즐 정답을 스포일러로 처리한 The Great Convention 3, 4, 5막, Lost Harvest DLC의 모든 퀘스트, Arrakeen과 Harko Village 소셜 허브 계약, Landsraad 처치 과제별 파밍 장소, Gun Parts, Blade Parts, Sinkcharts 납품 과제, The Old Quarry 무기와 방어구 순위, 최고의 고유 차량 부품입니다. 캐릭터 생성, 빠른 이동(이제 월드 맵 포함), Trials of Aql 가이드도 보강했습니다.
- 스카우트가 2.0.19와 2.0.20에서 올린 링크만 있는 게시물은 다음 시작 시 교체됩니다. 작성된 가이드가 해당 페이지를 다루는 게시물은 그 자리에서 그 가이드로 바뀌거나(같은 스레드, 같은 포럼), 가이드가 다른 포럼에 있으면 삭제됩니다. 끝난 이벤트(Scourge 이벤트, CHOAM 인양권)의 게시물은 삭제되고, 그 밖의 링크만 있는 게시물은 대기열에 들어가 AI가 그 자리에서 다시 작성합니다. 삭제하려면 가이드 포럼에서 스레드 관리 권한이 필요하며, 권한이 없으면 봇이 로그에 남기고 다음 시작 때 다시 시도합니다.

## [2.0.20] - 2026-12-06

### 추가

- 멤버를 위한 사용 가이드. `HOW_TO_CHANNEL_ID`를 포럼 채널로 설정하면 봇이 봇과 대시보드 사용법에 관한 가이드 19개를 **How-to** 태그와 함께 올리고, 게임 가이드처럼 최신 상태로 유지합니다: 시작하기(봇에 스레드 관리 권한이 있으면 맨 위에 고정), Link Account 버튼으로 게임 캐릭터 연결, 대시보드 로그인, 프로필, 순위표와 주간 상품, Solaris 이동과 카지노, 실시간 지도, 실시간 채팅과 게임 내 AI, 봇과 대화하기, 알림과 폭풍 경보, 경품 행사, 어드벤트 캘린더와 시즌, 포커, 레벨, 음성 방과 음악, 티켓, 제안과 로드맵, 언어와 번역, 대시보드 둘러보기, 그리고 모든 멤버 명령어 요약입니다. 대시보드 페이지 링크는 `DASHBOARD_URL`을 사용하고, 연결·티켓·역할 채널 같은 채널은 이미 있는 채널 설정으로 멘션되므로 가이드가 여러분의 서버를 가리킵니다. 설정되지 않은 항목은 일반 텍스트로 표시됩니다. 가이드 스카우트는 이 포럼에 절대 글을 올리지 않습니다.
- 업데이트할 때마다 봇의 Pterodactyl egg가 최신 상태로 유지됩니다. `PTERODACTYL_URL`과 애플리케이션 API 키(`PTERODACTYL_APPLICATION_KEY`)가 있으면, 새 릴리스마다 서버의 시작 명령과 Docker 이미지뿐 아니라 egg 자체도 업데이트됩니다. 새 설정은 기본값과 함께 Startup 탭에 나타나고, 바뀐 설명·기본값·규칙은 새로 고쳐지며, 사라진 설정은 제거되고, 설치 스크립트와 이미지도 릴리스를 따라갑니다. egg 설명에는 해당 릴리스가 표시되며, 이미 설정한 값은 절대 바뀌지 않습니다. Pelican 패널에서는 API가 직접 처리합니다(키에 Eggs 읽기와 쓰기 권한을 주세요). Pterodactyl의 API는 egg를 수정할 수 없으므로, 그곳에서는 `PTERODACTYL_ADMIN_USER`와 `PTERODACTYL_ADMIN_PASSWORD`(계정이 2단계 인증을 쓰면 인증 앱 비밀 키 `PTERODACTYL_ADMIN_TOTP_SECRET`도)로 패널 관리 영역에 로그인해 Nests에서 새 egg를 가져오고, 결과를 확인한 뒤 로그아웃합니다. 이를 위해 패널의 reCAPTCHA를 꺼야 합니다. 관리자 로그인이 없으면 새 egg는 `.arrakis/pterodactyl-egg.json`으로 저장되고, 콘솔이 릴리스마다 한 번 무엇이 다른지 알려 줍니다. 봇 자신의 egg만 바뀌며, 실패한 로그인은 빨라도 6시간 뒤에 다시 시도하고, `PTERODACTYL_EGG_SYNC=false`면 egg를 건드리지 않습니다. Pterodactyl에서는 새 관리자 설정이 생기도록 2.0.20 egg를 한 번만 직접 가져오세요. 그 뒤로는 업데이트마다 자동으로 처리됩니다(다음 서버 재시작부터).
- 가공된 얼음 순위표. `/leaderboard ice`는 소지한 양과 소유한 기지에 보관된 양을 합친 가공된 얼음으로 플레이어 순위를 매기고, 각 줄에 내역을 보여 줍니다. `LEADERBOARD_ICE_CHANNEL_ID`를 설정하면 봇이 해당 채널에 실시간 게시물도 유지합니다. 가공된 얼음이 없는 게임 버전의 서버에는 빈 순위표 대신 짧은 안내가 표시됩니다.
- 최고의 기지 건축가 순위표. `/leaderboard builders`는 소유한 기지의 건축 부품 수, 그다음 설치물(기계, 보관함, 가구) 수로 플레이어 순위를 매기고, 각자 소유한 기지 수도 보여 줍니다. 기지는 소유자에게만 집계되며 공동 소유자에게는 집계되지 않습니다. 실시간 게시물은 `LEADERBOARD_BUILDERS_CHANNEL_ID`를 설정하세요.
- `/factions`가 Atreides, Harkonnen, 중립 플레이어 수를 하나의 막대로 보여줘요. 왼쪽은 초록색 Atreides, 가운데는 흰색 중립, 오른쪽은 빨간색 Harkonnen이며 각각의 인원과 비율도 함께 나와요. 숫자는 대시보드에서 가져오며(`DASHBOARD_URL`와 `DASHBOARD_API_TOKEN` 필요), 각 캐릭터는 진영 평판이 더 높은 가문으로 집계돼요. 평판이 없거나 양쪽이 같으면 중립이에요. `private:true`로 나에게만 보여줄 수 있어요.

### 변경

- 게임 채팅 채널을 정리합니다. 브리지 채널마다 한 번씩, 봇이 2.0.19 이전의 예전 형식 중계 줄(`**[Hagga Basin] Keane:** text`)을 지워 채널에는 플레이어 이름과 아이콘이 있는 새 모습만 남습니다. 멤버의 메시지, 새 웹후크 줄, 봇의 다른 게시물은 그대로 둡니다. 채널 정리가 끝났음을 기억하려면 PostgreSQL이 필요하며, 시작 후 백그라운드에서 실행되고 지운 줄 수를 로그에 남깁니다. 그 채널에서 봇에 메시지 관리 권한을 주면 훨씬 빨라집니다. `CHAT_BRIDGE_CLEANUP=off`로 건너뛸 수 있습니다.
- 허니팟이 이제 유명한 허니팟 봇처럼 작동해요. 기본적으로 함정 채널에 글을 올린 사람을 **추방**해요(소프트밴: 차단 후 바로 해제). 그래서 Discord가 그 사람이 지난 1시간 동안 모든 채널에 올린 글도 지우고, 계정을 지킨 뒤에는 다시 들어올 수 있어요. `HONEYPOT_ACTION`은 이제 `softban`(기본값, `kick`도 가능), `ban`, `timeout`, `log`이고, `HONEYPOT_DELETE_MINUTES`로 메시지를 얼마나 거슬러 지울지 정해요(기본 60, 최대 7일, 0이면 남김). 조치 전에 봇이 잡혔다는 사실과 해킹된 계정을 지키는 방법을 DM으로 보내요(`HONEYPOT_DM`, 기본 켜짐. `HONEYPOT_REINVITE_URL`은 추방 DM에 재참여 링크를 추가). `HONEYPOT_TIMEOUT_FIRST=true`는 먼저 1시간 타임아웃을 주고 다시 들어와도 유지되며, `HONEYPOT_FORWARD_MESSAGE=true`는 올린 글을 로그 채널로 전달해요. 함정에서 다른 봇의 슬래시 명령어를 쓴 멤버도 잡혀요.
- 허니팟 경고가 짧아졌어요. 글을 올리면 어떻게 되는지 알려주는 한 줄과, 잡을 때마다 갱신되고 여전히 전체 상태를 여는 카운터 버튼(**Kicks: 12**, **Bans: 3**…)이에요. 로그에는 멤버 이름(멘션 없음), 계정 생성 시점과 참여 시점, 실패한 항목이 나와요. 차단에는 하루 동안 멤버 차단하기 권한이 있는 운영진용 **Unban** 버튼이 붙어요. 함정에 글을 올린 운영진과 서버 주인은 무시되지 않고 로그에 남으며, 멤버용 DM을 미리 보기로 받아요.
- 이제 egg의 모든 설정을 서버의 Startup 탭에서 보고 수정할 수 있습니다. 예전에는 패널 관리자만 볼 수 있던 토큰, 비밀번호, 키도 포함되어 봇 설정 전체를 패널에서 관리할 수 있습니다. 서버의 Startup에 접근할 수 있는 사람은 누구나 이를 읽을 수 있으니, 봇 자격 증명을 맡길 수 있는 사람에게만 그 권한을 주세요.
- 모든 Discord 순위표에 모든 사람이 표시됩니다. 실시간 순위표 게시물은 10명을 넘으면 이전, 다음, 마지막 버튼이 생기며, 누르면 해당 페이지의 전체 순위표를 나만 보는 사본으로 열어 공유 게시물이 다른 사람에게 움직이지 않습니다. `/leaderboard` 응답에서도 이제 누구나 페이지 버튼을 누를 수 있습니다. 명령을 실행한 멤버는 그 자리에서 넘기고, 다른 사람은 응답의 조작 시간이 지난 뒤에도 비공개 사본을 받습니다.

### 수정

- 중계된 게임 채팅의 플레이어 아이콘이 더 이상 조용히 실패하지 않습니다. 시작할 때 봇이 대시보드가 아이콘을 제공하는지(`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`) 확인하고, "Player icons are on" 또는 불러오지 못하는 정확한 이유를 로그에 남깁니다: 404(2.0.19보다 오래된 대시보드 또는 잘못된 `DASHBOARD_URL`), 리디렉션, Cloudflare처럼 대시보드 앞단의 차단, 또는 연결 없음. `DASHBOARD_URL`, PostgreSQL 또는 웹후크가 없어 아이콘이 꺼져 있을 때도 알려 주고, PostgreSQL이 플레이어 아이콘을 저장하지 못하면 경고합니다.
- 봇이 더 이상 CPU 한도에 붙어 있지 않습니다. 2.0.19의 가이드 스카우트는 시작 직후와 매 확인마다 AI 모델(`CHATBOT_AI`)에게 긴 가이드를 최대 3개씩 쓰게 했고, 하나당 최대 10분 동안 CPU를 최대로 사용했습니다. 게다가 모델은 2코어로 제한된 서버(Pterodactyl의 "CPU 한도 200%")에서도 CPU 스레드 8개를 사용해, 남는 스레드가 서로를 기다리기만 하며 CPU를 한도에 묶어 두었습니다. 이제 모델의 스레드 수는 서버의 CPU 한도를 따릅니다(`CHATBOT_AI_THREADS=auto`, 새 기본값: 서버가 쓸 수 있는 코어보다 하나 적게, 최대 8개. 더 큰 숫자는 한도까지 낮춰집니다). AI는 확인마다 가이드를 하나만 더 짧은 작업(최대 5분)으로 쓰고, 첫 확인은 시작 20분 후에 하며, 작성했지만 게시하지 못한 가이드는 다시 쓰지 않고 다음 번에 게시합니다. `GUIDE_SCOUT_AI=off`는 스카우트는 유지하되 AI 글 대신 링크가 있는 요약을 게시합니다.

## [2.0.19] - 2026-12-06

### 추가

- Dune: Awakening 가이드로 가득한 가이드 포럼. `GUIDES_CHANNEL_ID`, `GAME_TIPS_CHANNEL_ID`, `BUILDS_CHANNEL_ID`, `CRAFTING_CHANNEL_ID`, `RESOURCES_CHANNEL_ID`를 포럼 채널로 설정하면 봇이 게임 버전 1.6.0 기준의 완전한 가이드 57개를 하나씩 포럼 게시물로 올립니다. guides에는 아클의 시련, Polar Sink 이야기, 시험 기지, 모든 클래스 트레이너 퀘스트 라인, 깊은 사막 생존과 경로, 란즈라드, Lasgun이, game-tips에는 생존, 웜, 폭풍, 세력, 세금, PvP, 추위가, builds에는 캐릭터 빌드, 전문화, 기지 건설이, crafting에는 증강, 최고의 무기·방어구·도구와 모든 탈것이, resources에는 물, 스파이스, 모든 광석, Polar Sink 재료, 모든 제작 부품을 어디서 모으는지가 있습니다. 게시물에는 단계, 위치, 수치가 담겨 있고 태그가 붙으며, 가이드가 업데이트되면 그 자리에서 수정됩니다. 삭제된 게시물은 다시 올라오지 않습니다.
- 봇이 새 가이드를 계속 찾아냅니다. 6시간마다(`GUIDE_SCOUT_HOURS`) 아직 올리지 않은 Dune: Awakening 가이드를 웹에서 찾아 최대 3개(`GUIDE_SCOUT_POSTS_PER_RUN`)를 **New** 태그를 붙여 알맞은 포럼에 올립니다. 봇의 AI(`CHATBOT_AI`)가 켜져 있으면 각각 봇이 직접 쓴 완전한 가이드가 되고, 꺼져 있으면 가이드 내용 요약과 링크가 됩니다. `GUIDE_SCOUT=off`로 끌 수 있습니다. 가이드 게시물은 바탕이 된 사이트를 끝에 작은 줄로 표시하며, `GUIDE_SOURCES=off`로 숨길 수 있습니다.
- 어떤 메시지든 번역하세요. 메시지를 우클릭(또는 길게 누름) → **앱** → **Translate**를 누르면 내 Discord 언어로 된 비공개 사본이 보입니다. 항목 이름도 내 언어로 표시됩니다(Übersetzen, Traduire, Traducir…). 봇 자신의 게시물은 카탈로그에서 바로 번역되고, 멤버의 메시지는 봇의 AI 모델(`CHATBOT_AI`)을 사용합니다. AI가 꺼져 있거나 바쁘면 대신 짧은 안내와 **Open in Google Translate** 링크를 받습니다. 번역은 아무도 멘션하지 않습니다.
- Discord AutoMod 규칙. `AUTOMOD_RULES=on`으로 설정하면 봇이 서버에 AutoMod 규칙을 만들고 최신으로 유지합니다. Discord의 비속어·성적 콘텐츠 목록, 스팸 감지, 레이드 방지가 포함된 멘션 스팸(`AUTOMOD_MENTION_LIMIT`, 기본값 6), 다른 서버 초대 링크(`AUTOMOD_BLOCK_INVITES`, 내 서버 초대는 계속 허용되며 `AUTOMOD_INVITE_ALLOW`로 더 추가 가능), 그리고 직접 정한 `AUTOMOD_BLOCKED_WORDS`입니다. `AUTOMOD_ALERT_CHANNEL_ID`는 Discord의 알림을 스태프 채널로 보내고, 스태프 역할(또는 `AUTOMOD_EXEMPT_ROLE_IDS`)은 예외입니다. 스태프가 직접 만든 규칙은 절대 바뀌지 않으며, `AUTOMOD_RULES=remove`는 봇의 규칙을 삭제합니다. 서버 관리하기 권한이 필요합니다.
- 서버 설정을 클릭 한 번으로. 서버 정보 패널에 `crimson-skies-config.ps1` 파일이 있습니다. 게임을 닫고 파일을 우클릭한 뒤 **PowerShell에서 실행**을 고르세요. `Game.ini`와 `Engine.ini`를 백업하고(옆에 `.bak` 파일로), 서버 섹션을 `Game.ini`에 넣고(이전 사본은 교체), 이전 버전 패널이 요구하던 줄을 지우고, `Engine.ini`에서 `Vehicle.MaxVehiclesPerPlayer`를 제거합니다. 패널에 표시되는 것과 같은 설정으로 만들어지므로 둘은 항상 일치합니다.

### 변경

- 게임 내 채팅이 Discord에서 진짜 대화처럼 보입니다. 이제 각 줄은 봇이 줄마다 붙이던 굵은 `[Hagga Basin] Keane:` 접두어 대신, **Keane · Hagga Basin**이나 **Keane · Proximity**처럼 플레이어 본인의 이름과 말한 장소, 그리고 플레이어 고유의 Dune 아이콘과 함께 표시됩니다. 한 플레이어의 연속된 줄은 일반 Discord 메시지처럼 묶입니다. 봇은 브리지 채널마다 웹후크 하나를 사용하므로 그 채널에서 **웹후크 관리하기** 권한을 주세요. 권한이 없거나 `CHAT_BRIDGE_WEBHOOKS=off`이면 봇이 ``**Keane** `Hagga Basin` text`` 형태로 올립니다. 모든 플레이어는 게임 채팅에서 처음 말할 때 무작위로 고른 120개의 오리지널 Dune 아이콘(모래벌레, 크리스나이프, 오니솝터, 쌍둥이 달, 썸퍼, 스파이스 분출 등, 6가지 색상) 중 하나를 받습니다. 봇이 기억하므로 바뀌지 않고, 두 플레이어가 같은 아이콘을 쓰는 일도 없습니다. 아이콘은 대시보드(`DASHBOARD_URL`)가 제공하고 PostgreSQL에 기억됩니다. 둘 중 하나라도 없으면 기본 아바타가 쓰입니다.
- Polar Sink 맵(`PolarCap_1.0`)의 채팅은 원래 맵 이름 대신 **Polar Cap**으로 표시됩니다.
- 이제 Crimson Skies의 깊은 사막에서 PvP가 가능합니다. FAQ 패널에 이 내용이 적혀 있고("PvE + Deep Desert PvP"), "Crimson Skies는 PvP인가요 PvE인가요?"에 대한 답변은 깊은 사막에서 다른 플레이어가 공격할 수 있다고 설명하며, 챗봇은 "이 서버는 PvP인가요?"에 이를 바탕으로 답합니다.
- 서버 정보 패널에 새 플레이어 설정이 표시됩니다. `Game.ini`에는 이제 BuildingSettings(영토 점유 9구역, Base Backup Tool 30분 제한, 건설 제한 한도 꺼짐), InventorySystemSettings(80칸, 부피 500), LandsraadSettings 섹션만 들어갑니다. `Engine.ini` 단계는 사라졌고 예전의 탈것 50대 줄도 함께 없어져서 게임 기본 탈것 한도가 적용됩니다. 새 "서버 설정 한눈에 보기" 섹션은 란즈라드(7일 주기, 칙령 3개, 플레이어 투표와 영토 지배 켜짐, 주기당 거점 2곳, 상위 5개 길드, 최대 3개 동시 계약과 일일 보너스 70, 작업 목표 56,000)를 포함해 설정을 쉬운 말로 정리합니다.

### 수정

- 폭풍 카운트다운 채널이 더 이상 활동 로그를 도배하지 않습니다. 봇이 `STORM_COUNTDOWN_CHANNEL_ID` 채널 이름을 바꿀 때마다 Discord 감사 로그의 "ChannelUpdate" 항목이 활동 로그 채널로 전달되었습니다. 이제 봇은 이 채널에 대한 자신의 이름 변경을 건너뜁니다. 다른 사람이 이 채널에 한 변경과 그 밖의 모든 채널 업데이트는 계속 기록됩니다.

## [2.0.18] - 2026-12-05

### 추가

- PvP 리더보드를 추가했습니다. `/leaderboard pvp`는 게임 콘솔이 기록한 전투 기록(`/profile`과 같은 수치)을 바탕으로 플레이어를 PvP 처치 수 순으로, 사망 수와 K/D 비율과 함께 보여 줍니다. 플레이어 간 전투만 집계되며, 폭풍, 모래벌레, 본인 실수로 인한 사망은 포함되지 않고 PvP 전투를 한 적 없는 플레이어는 표시되지 않습니다. `LEADERBOARD_PVP_CHANNEL_ID`를 설정하면 봇이 다른 실시간 리더보드처럼 순위가 바뀔 때마다 그 자리에서 수정되는 실시간 PvP 게시물도 해당 채널에 유지합니다. 봇의 나머지 부분처럼 번역됩니다.
- 봇이 처음부터 Dune: Awakening을 알고 있습니다. 내장 답변은 탈것(Sandbike, Treadwheel, Buggy, Sandcrawler와 Scout·Assault·Carrier 오니솝터), 지역(Hagga Basin, 딥 데저트, Polar Sink, Arrakeen, Harko Village), 코리올리 폭풍, 모래벌레, 스파이스, 물과 스틸슈트, 열기, 방어막, Solari, 세력, 란츠라트와 다섯 가지 분야를 Discord와 게임 채팅에서 모두 다룹니다.
- 웹 검색은 Dune 세계관 위키와 Wikipedia보다 먼저 Dune: Awakening 위키(awakening.wiki)를 찾아보므로, 게임 관련 질문에는 게임의 답이 돌아옵니다. `CHATBOT_GAME_WIKI_URL`로 바꿀 수 있고, `none`이면 꺼집니다.
- `/dune`은 Dune: Awakening 빠른 참고 명령어입니다. 주제(탈것, 지역, 코리올리 폭풍, 모래벌레, 스파이스, 물, 보호막, 세력, 직업 등)를 입력하기 시작하면 봇의 AI가 쓰는 것과 같은 내장 정보로 답합니다. `private`을 붙이면 나만 볼 수 있습니다.
- 경품 추첨. 스태프가 `/giveaway start`로 상품, 기간(최대 60일), 당첨자 수를 정해 시작합니다. 멤버는 **참여**를 눌러 참여하고, 다시 누르면 취소됩니다. 시간이 끝나면 봇이 무작위로 당첨자를 뽑고 게시물을 종료로 표시한 뒤 당첨자를 멘션합니다. `/giveaway end`는 일찍 끝내고, `/giveaway reroll`은 당첨자를 한 명 더 뽑으며, `/giveaway list`는 진행 중인 추첨을 보여 줍니다.
- 채널 목록에 폭풍 카운트다운. `STORM_COUNTDOWN_CHANNEL_ID`를 설정하면 봇이 10분마다 그 채널 이름을 다음 코리올리 폭풍까지 남은 시간(예: "🌪️ 폭풍까지 2d 4h")으로 서버 언어에 맞춰 바꿉니다. 봇에게 그 채널의 채널 관리 권한이 필요합니다.
- 주간 레이스 결과. `WEEKLY_RECAP_CHANNEL_ID`를 설정하면 솔라리스 레이스나 던전 공략 레이스의 한 주가 마감될 때 봇이 그 주의 우승자와 상품을 한 번 게시합니다. `WEEKLY_RECAP_ROLE_ID`로 게시할 때마다 역할을 멘션할 수 있습니다.
- 순위표에서 나를 찾으세요. `/leaderboard solaris`, `playtime`, `pvp`에 `player` 이름을 넣으면 그 캐릭터가 있는 페이지가 열리고 순위를 알려 주는 줄이 표시됩니다. 이름 일부만 입력해도 됩니다.
- `/leaderboard halloffame`은 주간 최다 우승 캐릭터와 최근 4주 우승자를 대시보드의 새 명예의 전당에서 가져와 보여 줍니다.

### 수정

- AI가 더 이상 다른 게임이나 영화에서 답을 지어내지 않습니다. 게임 채팅에서 "스카우트 오니솝터가 뭐야?"라는 질문에 스타워즈의 스피더 바이크라고 답한 적이 있었습니다. 챗봇, 게임 내 **Arrakis** AI, 티켓 도우미는 이제 명백히 다른 주제가 아닌 한 모든 질문을 Dune: Awakening에 관한 질문으로 다루며, 근거가 없을 때는 추측하지 않고 모른다고 답합니다.
- 2.0.17에서 슬래시 명령어가 더 이상 업데이트되지 않았습니다. 번역된 설명을 포함한 `/player`가 Discord의 명령어당 8,000자 제한을 넘어서, Discord가 전체 명령어 목록을 "Command exceeds maximum size (8000)" 오류로 거부했기 때문입니다. 반복되는 몇몇 옵션 설명을 짧게 줄여("Dune player ID.", "Confirm this action.", "Console confirmation phrase.") 다시 제한 아래로 맞췄고, 이제 테스트가 모든 언어에서 모든 명령어의 크기를 확인하므로 같은 문제가 다시 배포되지 않습니다.

## [2.0.17] - 2026-12-04

### 추가

- Discord에 실시간 리더보드 게시물을 추가했으며, 각각 자기 채널에 둘 수 있습니다. `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID`, `LEADERBOARD_PLAYTIME_CHANNEL_ID`를 설정하면 봇이 각 리더보드를 해당 채널에 올리고 같은 게시물을 수정해 최신 상태로 유지하므로, 멤버는 명령어 없이도 누가 1위인지 볼 수 있습니다. Solari 게시물은 이번 주 레이스(상품과 지난주 우승자)와 은행, 소지, 기지 보관 내역이 포함된 역대 상위 10명을 보여 주고, 던전 게시물은 주간 던전 레이스와 가장 빠른 기록을, 플레이 시간 게시물은 플레이 시간이 가장 긴 캐릭터 10명을 보여 줍니다. 봇은 2분마다 확인하며(`LEADERBOARD_REFRESH_MINUTES`, 1~60) 순위가 바뀌었을 때만 게시물을 수정합니다. 채널이 설정되지 않은 리더보드는 꺼져 있습니다. 게시물에는 Translate 버튼이 있고, 삭제된 게시물은 다음 확인 때 다시 올라옵니다.
- `/leaderboard playtime`은 모든 캐릭터를 총 플레이 시간순으로 한 페이지에 10명씩 보여 주며, 봇의 나머지 부분처럼 번역됩니다.

### 변경

- AI 답변에 더 이상 출처가 표시되지 않습니다. 챗봇, 게임 내 **Arrakis** AI, 티켓 도우미는 최신 답변을 위해 여전히 온라인에서 검색하지만, 답변 끝에 "출처" 줄이나 원본 사이트 링크가 붙지 않습니다. 날씨, 사전, Steam, 환율 답변에서도 출처 줄이 빠지며, 봇이 채팅에서 배운 답변도 더 이상 원래 메시지에 링크하지 않습니다. 뉴스 헤드라인은 계속 기사로 연결됩니다.
- 게임 채팅은 아무도 멘션할 수 없으므로, 게임 내 AI 답변은 더 이상 플레이어 이름 앞에 **@**를 붙이지 않습니다. 이제 답변은 게임 안과 지도의 Discord 브리지 채널 모두에서 "[Arrakis AI] 플레이어이름 …" 형태로 표시됩니다.

### 수정

- 봇이 게임에 연결할 수 없을 때 게임 캐릭터 연결이 멈춰 있지 않습니다. **연결**, **확인**, **연결 해제**는 이제 어댑터 토큰이 틀렸든, 어댑터가 꺼져 있든, 서버가 다운됐든 일반적인 "상호작용에 실패했습니다" 오류 대신 게임 서버의 연결 서비스를 지금 사용할 수 없다는 짧은 메시지로 답합니다. `ADAPTER_TOKEN`도 보내기 전에 정리되며(공백, 불필요한 따옴표, 붙여 넣은 `Bearer ` 접두사 제거), 시작할 때 봇이 토큰을 한 번 확인하고 Console이 거부하면 `DUNE_DISCORD_ADAPTER_TOKEN`을 명시한 명확한 경고를 한 번 기록합니다. 새 메시지도 봇의 나머지 부분처럼 번역됩니다.

## [2.0.16] - 2026-12-04

### 추가

- `/profile`에서 캐릭터 정보를 더 많이 보여 줍니다. 새 **전투 및 활동** 섹션에는 Console이 기록한 전투 기록을 바탕으로 한 PvP 처치, PvP 사망, K/D 비율과 함께 던전 완료 횟수와 총 플레이 시간이 표시됩니다. **화폐**에는 지니고 있는 가공된 얼음(게임 업데이트 1.6.0)이, **생체 신호**에는 **일사병** 태그가 붙은 열 탈진과, 게임이 저장하기 시작하면 추위 게이지와 동상 단계가 추가됩니다. 새 줄도 봇의 나머지 부분처럼 번역됩니다.
- `/leaderboard solaris`의 주간 Solaris 레이스가 이제 은행, 소지, 기지 보관 Solaris가 모두 집계되며 게임 중인 플레이어는 30초마다 확인된다고 알려 줍니다. 대시보드는 이제 온라인인 모든 사람을 30초마다 다시 읽으므로, 주간 순위가 전체 업데이트 사이에 플레이어가 번 금액도 따라잡습니다.

### 수정

- 업데이트 감독 프로세스가 더 이상 몇 분마다 "Up to date"로 콘솔을 채우지 않습니다. "Up to date"는 봇이 시작될 때 한 번, 그리고 버전이 바뀔 때만 다시 표시되며, 새로운 것이 없는 확인은 조용히 지나갑니다. 찾은 업데이트, 설치, 실패한 확인은 예전처럼 계속 기록됩니다.

## [2.0.15] - 2026-12-04

### 추가

- 게임 안에서 AI에게 물어보세요. 지도 채팅 메시지를 **Arrakis**와 질문으로 시작하면(예: "Arrakis 다음 폭풍은 언제야?") 봇의 챗봇이 잠시 후 같은 지도 채팅에 **[Arrakis AI]** 태그를 달아 당신에게 답합니다. Discord 챗봇이 아는 모든 것을 압니다. FAQ, 스태프가 가르친 답변과 학습한 답변, 명령 목록, 폭풍, 서버 상태, Solari 순위표, 웹 검색, 그리고 `CHATBOT_AI`가 켜져 있으면 봇 자체의 AI 모델입니다. 질문과 답변은 해당 지도의 Discord 브리지 채널에도 표시됩니다. `CHAT_BRIDGE_ROUTES`의 지도에서 작동하며 채팅 브리지와 챗봇이 켜져 있으면 항상 켜집니다. 끄려면 `GAME_CHAT_AI=off`로 설정하세요. 각 플레이어는 15초에 한 번 질문할 수 있고(`GAME_CHAT_AI_COOLDOWN_SECONDS`), 각 지도는 분당 최대 6개의 답변을 받습니다(`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG`, `GAME_CHAT_AI_MAX_LENGTH`(400자)로 호출어, 태그, 답변 길이를 바꿀 수 있습니다. `GAME_CHAT_AI_GUILD_CHAT=on`이면 길드 채팅에서도 답합니다(게임에서 길드 채팅과 파티 채팅은 같습니다). 그 길드의 채팅에서만 답하며, 길드 채팅을 Discord에 올리지 않습니다. `chat.guild.*` 쓰기 권한과 `chat.intercept` 읽기 권한이 필요합니다. 근거리 채팅과 귓속말에는 절대 답하지 않습니다.
- 모든 변경 기록 게시물에 **Translate · Übersetzen · Traduire** 버튼이 생겼습니다. 변경 기록 포럼의 릴리스 게시물, 그 노트의 각 부분, `/changelog`에 이제 이 버튼이 있으며, 누르면 릴리스 전체를 Discord 언어로 된 비공개 사본으로 보여 줍니다. 노트는 대시보드의 번역된 릴리스 노트에서 가져옵니다. 대시보드가 아직 번역하지 않은 릴리스는 `CHATBOT_AI`가 켜져 있으면 봇 자체의 AI 모델이 번역하고(릴리스별 첫 클릭은 CPU에서 몇 분 걸릴 수 있으며, 이후에는 즉시 표시됩니다), 그렇지 않으면 그 사실을 알리는 한 줄과 함께 영어로 표시됩니다. 기존 릴리스 게시물은 봇이 다음에 시작할 때 제자리에서 수정되어 버튼을 받으므로, 아무것도 다시 게시되지 않습니다.
- 봇의 README에 커뮤니티 Discord 링크를 추가했습니다: [discord.gg/crimsonskies](https://discord.gg/crimsonskies).

### 수정

- 자동 게시물의 **번역** 버튼이 이제 비공개 사본 끝에 사용자 자신의 언어로 된 안내를 붙입니다. 이전에는 스페인어, 일본어 등 새로 추가된 언어를 쓰는 멤버에게 이 안내가 프랑스어로 보였습니다.

## [2.0.14] - 2026-12-03

### 추가

- `/advent`가 대시보드의 크리스마스 어드벤트 캘린더를 Discord에 보여 줍니다. 오늘의 문과 게임 내 무료 선물, 다음 문이 열리는 시간(12월 1일부터 25일까지 매일 미국 동부 시간 자정), 아직 열려 있는 이전 문의 선물, 그리고 대시보드에서 받을 수 있는 버튼이 표시됩니다. 선물은 로그아웃 후 1~2분 안에 게임에 도착합니다. `/roadmap`처럼 `DASHBOARD_URL`이 필요합니다.
- 봇이 10개 언어를 더 지원합니다. 영어, 독일어, 프랑스어 외에 이제 중국어(간체·번체), 이탈리아어, 일본어, 한국어, 폴란드어, 포르투갈어(브라질), 러시아어, 스페인어(스페인·중남미), 튀르키예어로 답합니다. Discord의 다른 언어는 이후 릴리스에서 추가됩니다. 각 멤버는 Discord 설정 언어로 명령 응답, 버튼, 메뉴, 양식, 자동 완성 제안을 받고, 슬래시 명령 설명도 Discord 명령 선택기에 그 언어로 표시됩니다. 자동 게시물의 **번역** 버튼도 이 모든 언어에서 작동합니다. Discord 언어가 목록에 없는 멤버는 서버 언어, 그다음 영어를 받습니다. `BOT_TRANSLATIONS=false`로 설정하면 여전히 모든 응답이 영어로 유지됩니다.
- 더 빠른 자동 업데이트. 업데이트 감독자가 이제 2분마다 GitHub를 확인합니다(`AUTO_UPDATE_INTERVAL_MINUTES`가 `AUTO_UPDATE_INTERVAL_HOURS`를 대체하며, 새 설정이 없으면 이전 설정이 계속 작동합니다). `AUTO_UPDATE_GITHUB_TOKEN`이 없으면 GitHub가 서버당 시간당 익명 요청 60개만 허용하므로 최대 5분마다 확인합니다. 토큰이 있으면 변경 없는 응답은 비용이 들지 않습니다. GitHub 속도 제한에 도달하면 다시 묻지 않고 GitHub의 초기화 시간까지 기다립니다. 대시보드의 릴리스 신호는 30초 대신 10초마다 읽습니다.
- 봇이 GitHub 릴리스 웹훅을 직접 받을 수 있습니다. 패널에서 봇 서버에 두 번째 포트를 주고, `AUTO_UPDATE_WEBHOOK_PORT`와 `UPDATE_WEBHOOK_SECRET`을 설정한 뒤, 봇 저장소의 릴리스 웹훅을 그쪽으로 지정하세요. 봇은 대시보드를 거치지 않고 릴리스 몇 초 만에 업데이트됩니다. 봇 자신의 저장소에서 온 서명된 릴리스 전송만 확인을 시작하며, 릴리스는 언제나처럼 검증됩니다.
- 업데이트용 Pterodactyl 패널 지원. `PTERODACTYL_URL`과 애플리케이션 API 키(`PTERODACTYL_APPLICATION_KEY`, Servers 읽기 및 쓰기)가 있으면 감독자는 설치하는 각 릴리스의 egg에 맞춰 서버의 시작 명령과 Docker 이미지를 유지하고, 다른 설정은 건드리지 않습니다. 클라이언트 API 키(`PTERODACTYL_CLIENT_KEY`)가 있으면 변경이 적용되도록 서버를 한 번 재시작합니다. Pterodactyl은 API로 egg를 수정할 수 없으므로, 새 egg가 추가하는 변수는 콘솔에 이름이 표시됩니다. 봇 자체는 이 키들을 절대 보지 않습니다.

### 수정

- 티켓 평가 양식이 멤버 자신의 언어로 된 "예"와 "아니요"를 받습니다("Ja", "Nein", "Oui", "Sí", "はい" 등). 이전에는 영어 단어만 받았고, 독일어 "Nein"은 입력란에 들어가지 않았습니다.

### 업그레이드

- 2분 간격 업데이트 확인을 위해 새 봇 egg를 가져오고(`AUTO_UPDATE_INTERVAL_HOURS`를 `AUTO_UPDATE_INTERVAL_MINUTES`로 대체합니다) `AUTO_UPDATE_GITHUB_TOKEN`을 설정하세요. 새 감독자는 이 업데이트 이후 다음 재시작부터 동작합니다.

## [2.0.13] - 2026-12-02

### 추가

- 봇이 독일어와 프랑스어를 지원합니다. 각 멤버에게 Discord 설정 언어로 답하며, 명령 응답, 버튼, 메뉴, 양식, 자동 완성 제안이 영어, 독일어 또는 프랑스어로 나옵니다. 다른 Discord 언어를 쓰는 멤버는 서버 언어가 독일어나 프랑스어면 그 언어를, 아니면 영어를 받습니다. 슬래시 명령 설명도 Discord 명령 선택기에 독일어와 프랑스어로 표시되며, 명령 이름은 모두에게 같습니다. 봇이 스스로 올리는 게시물은 영어로 남고(아래 번역 버튼 참고), 릴리스 게시물과 이미지 카드도 마찬가지입니다. 모든 응답을 영어로 유지하려면 `BOT_TRANSLATIONS=false`로 설정하세요.
- 봇의 자동 게시물에 **번역** 버튼이 생겼습니다. 패널(규칙, FAQ, 역할, 티켓, 음악, 음성 등), 폭풍 경보, 환영 메시지에 이제 **Translate · Übersetzen · Traduire** 버튼이 있어, 게시물을 사용자의 Discord 언어로 된 비공개 사본으로 보여 줍니다. 기존 패널은 봇이 다음에 시작할 때 버튼을 받습니다.
- `/leaderboard dungeons`와 `/leaderboard solaris` 맨 위에 이번 주 레이스가 표시됩니다. 이번 주 던전 클리어 횟수(또는 번 Solaris)가 가장 많은 캐릭터 3명, 순위별 상금, 그리고 지난주 우승자와 그들이 받은 Solaris 및 지급 여부입니다. Discord 알림처럼 `DASHBOARD_URL`과 `DASHBOARD_API_TOKEN`이 필요합니다.
- AI **티켓 도우미**가 지원 티켓에서 멤버에게 먼저 답합니다. 티켓 양식을 읽고 FAQ, 스태프가 가르친 답변, 명령 목록, 웹 검색을 바탕으로 바로 답하며, `CHATBOT_AI`가 켜져 있으면 챗봇의 AI 모델을 사용합니다. 각 답변에는 **스태프와 대화** 버튼과 **해결됨, 티켓 닫기** 버튼이 있습니다. 도울 수 없을 때, 멤버가 사람을 요청할 때(영어, 독일어, 프랑스어), 마지막 답변 후(`TICKET_ASSISTANT_MAX_REPLIES`, 기본값 4), 또는 스태프가 답하거나 티켓을 맡는 즉시 티켓을 스태프에게 넘깁니다. 스태프 역할을 한 번 멘션하고, 티켓 카드를 **스태프 대기 중**으로 표시하며, 재시작 후에도 그 티켓에는 다시 답하지 않습니다. 플레이어 신고는 바로 스태프에게 갑니다(`TICKET_ASSISTANT_SKIP_CATEGORIES`). 기본값은 꺼짐이며 `TICKET_ASSISTANT=true`로 켭니다. 도우미가 켜져 있는 동안 챗봇은 티켓 채널의 멘션에 더 이상 답하지 않습니다.

### 변경

- `/leaderboard solaris`가 플레이어가 소유한 기지에 보관된 Solaris 코인을 세어, 은행과 소지 중인 Solaris 옆에 "기지 내"로 표시합니다. 공동 소유 기지는 소유자에게만 계산되므로 중복으로 세지 않습니다.

## [2.0.10] - 2026-12-02

### Added

- `/changelog`는 봇 또는 대시보드의 릴리스 노트를 Discord에서 바로 보여 줍니다. 버전을 고르지 않으면 최신 릴리스를 보여 주고, 입력하면 버전을 제안하며, 전체 노트와 GitHub 릴리스 링크를 제공합니다. 대시보드 노트는 `product`에서 **Dashboard**를 선택하세요.
- `/roadmap`은 봇과 대시보드에서 개발, 테스트, 계획 중인 항목을 최신 변경순으로 각 항목 링크와 함께 보여 줍니다. `status`를 골라 출시된 항목을 포함한 한 단계를 볼 수 있습니다. 두 명령 모두 대시보드를 읽으며 `DASHBOARD_URL`이 필요합니다.

### Fixed

- 알림이 말로 적은 지연 시간을 이해합니다. "remind me in an hour to check the spice", `/remind me in:half an hour`, "a day" 또는 "one week"가 거절되지 않고 작동합니다.

## [2.0.9] - 2026-12-01

### Added

- 대시보드의 Discord 알림. `DASHBOARD_URL`, `DASHBOARD_API_TOKEN`(대시보드의 `BOT_API_TOKEN`), `DATABASE_URL`이 설정되어 있으면, 길드 리더가 대시보드의 **Guild → Operations → Discord reminders**에서 켠 알림을 봇이 보냅니다. 길드 작전 전 알림(신청자 전원에게 DM 또는 선택한 채널에서 멘션), 작전 시간이나 집결지 변경 및 취소 안내, 길드 투표 시작과 마감, 멤버가 신청한 커뮤니티 이벤트 전 DM입니다. 각 알림은 재시작해도 한 번만 보내며, 오프라인이었던 봇이 돌아와도 지난 알림을 보내지 않습니다.
- 설치 전에 릴리스를 확인합니다. 이제 설치 프로그램과 자동 업데이터는 체크섬 확인에 더해, GitHub의 서명된 빌드 출처 기록으로 릴리스 아카이브가 이 저장소의 `main` 릴리스 워크플로에서 빌드되었는지 확인한 뒤 설치합니다. 2.0.9 이후 릴리스에는 서명된 기록이 있습니다. 서버가 GitHub API에 접속할 수 없는 경우에만 `AUTO_UPDATE_ATTESTATION=off`로 설정하세요.

## [2.0.7] - 2026-11-28

### Added

- 알림의 다시 알림 버튼. 채널에 게시된 알림에 **Snooze 10 min**과 **Snooze 1 h** 버튼이 생겨 다시 입력하지 않고 미룰 수 있습니다. 알림 대상 멤버만 사용할 수 있으며, 미루면 버튼이 제거됩니다.
- `/remind clear`는 대기 중인 모든 알림을 한 번에 취소합니다.
- DM으로 보낸 알림에도 다시 알림 버튼이 생겼으며, 미룬 알림은 DM으로 다시 옵니다.
- 챗봇에게 알림 요청. 봇을 호출하거나 `/chat ask`를 사용해 "remind me in 10m to check the harvester" 또는 "remind me to refuel in 2 hours"라고 하면 `/remind me`와 같은 실제 알림을 설정하고 번호를 알려 줍니다.
- 폭풍 알림이 여러 번 경고할 수 있습니다. `STORM_ALERT_MINUTES`에 `60,10`처럼 쉼표로 구분해 최대 세 개의 시간을 설정하면 폭풍 1시간 전과 10분 전에 역할을 호출합니다. 각 경고는 재시작해도 한 번만 보내고, 늦게 시작한 봇은 해당되는 최신 경고만 보내며, 새 경고는 채널의 이전 경고를 대체합니다. 숫자 하나는 이전처럼 작동합니다.

### Changed

- `/remind cancel`은 입력할 때 대기 중인 알림의 시간과 내용을 보여 주므로, 번호를 찾으려고 먼저 `/remind list`를 실행할 필요가 없습니다.

## [2.0.6] - 2026-11-28

### Added

- 폭풍 알림. `STORM_ALERT_ROLE_ID`에 역할을 설정하면 각 코리올리 폭풍 시작 전, 기본 60분 전(`STORM_ALERT_MINUTES`, 5~720)에 봇이 폭풍 채널에서 한 번 호출합니다. 폭풍 패널과 `/storm`에 역할을 받거나 해제하는 **Storm alerts** 버튼이 있어 멤버가 호출 여부를 고릅니다. 각 폭풍은 재시작해도 한 번만 호출하며, 다음 알림이 나가면 이전 알림은 삭제됩니다. 봇에는 알림 역할보다 위에 있는 Manage Roles 권한이 필요합니다. 두 설정 중 하나에 잘못된 값이 있으면 콘솔 경고와 함께 알림만 꺼지고 폭풍 패널은 계속 작동합니다.
- `/remind`: 개인 알림. `/remind me in:2h30m what:Refuel the ornithopter`는 시간이 되면 같은 채널에서 호출하고, `private:true`면 DM을 보냅니다. 시간은 `10m`, `2h30m`, `1d 4h`, `1 week` 또는 분 단위 숫자로 1분부터 365일까지 적을 수 있습니다. `/remind list`는 대기 중인 알림을 보여 주고 `/remind cancel`은 하나를 삭제합니다. 알림은 PostgreSQL에 저장되어 재시작해도 유지되며, 봇이 오프라인일 때 시간이 된 알림은 돌아온 뒤 지연 표시와 함께 전송됩니다. 멤버당 대기 알림은 25개까지이며, 알림은 설정한 멤버만 호출합니다.

### Fixed

- 봇 시작 후 음악이 음성 채널에 참여하지 못하는 경우가 있던 문제를 수정했습니다. Discord가 재시작 전의 봇을 채널에 계속 표시할 수 있고, 그 위에 참여하면 시간 초과가 날 수 있었습니다. 이제 남은 연결을 먼저 끊고 참여합니다. 중간에 멈춘 참여가 이후 시도를 막지 않으며, 봇 시작 시 서버가 아직 로드되지 않았으면 Lavalink 재연결을 기다리지 않고 30초 후 다시 확인합니다. 콘솔은 음악이 참여하지 못한 이유(한 번, 이후 계속 실패하면 5분마다)와 참여 성공을 알려 주며, 봇은 스스로 계속 재시도합니다.

## [2.0.5] - 2026-11-27

### Added

- `/leaderboard dungeons`: 모든 던전과 난이도의 최단 기록을 파티와 집계된 횟수와 함께 보여 주며, 대시보드 던전 리더보드와 같은 Console 기록을 사용합니다. Solari 순위는 이제 `/leaderboard solaris`입니다.
- 완료된 제안은 잠깁니다. 제안이 Added로 표시되면 스레드의 업데이트에 게시물이 잠겼다고 알리고 봇이 게시물을 잠그고 닫습니다. 스태프가 버튼, 명령 또는 Added 태그를 직접 사용하든 GitHub 자동 조종이 옮기든 동일합니다. 시작 시 이미 Added인 이전 게시물에 한 번 적용합니다. 스태프가 직접 잠근 게시물은 그대로 두며, Added에서 되돌리면 다시 열립니다. `SUGGESTIONS_LOCK_ADDED=false`로 끕니다.
- 제안용 스태프 패널 채널. `SUGGESTIONS_STAFF_CHANNEL_ID`에 비공개 채널을 설정하면 모든 제안에 제목, 작성자, 상태, 게시물 앞부분, 상태 버튼이 있는 패널이 생겨, 스태프가 열지 않고도 제안을 변경할 수 있습니다. 패널에서 바꾸면 게시물 안의 버튼과 똑같이 스레드에 게시됩니다. 패널은 스레드나 자동 조종의 모든 변경도 반영합니다. 이전 제안은 시작 시 패널을 받고, 삭제된 게시물의 패널은 제거됩니다.

### Changed

- 변경 내역 게시물이 이제 버전 순으로 올라와 각 릴리스의 봇과 대시보드 게시물이 나란히 놓입니다: Bot 2.0.0, Dashboard 2.0.0, Bot 2.0.1, Dashboard 2.0.1 등. 게시에 실패하면 봇이 멈추고 그 지점부터 다시 시도하므로 새 릴리스가 이전 릴리스 위에 올라가지 않습니다. 변경 내역 포럼은 이 순서를 유지하도록 생성일순으로 정렬됩니다.
- 변경 내역 게시물이 더 깔끔해졌습니다. 제목에 릴리스 헤드라인이 담기고, 카드에는 릴리스 유형과 날짜가 한 줄에, 헤드라인이 인용문으로, 짧은 "In this release" 개요(예: `✨ Added 3 · 🐛 Fixed 2`), 전체 변경 내역 및 GitHub 릴리스 링크가 표시됩니다. 노트 섹션에 아이콘이 생겼고, 한 부분짜리 노트에는 더 이상 "part 1 of 1"이 붙지 않습니다.
- 2.0.5는 첫 시작 시 이전에 변경 내역 채널에 올린 릴리스 게시물을 삭제하고 모든 릴리스를 새 순서와 레이아웃으로 다시 게시합니다. 자신의 릴리스 게시물만 삭제하며, 멤버 게시물과 다른 게시물은 건드리지 않습니다. 이를 위해 Manage Threads(포럼) 또는 Manage Messages(텍스트 채널)가 필요합니다. 이전 게시물을 삭제할 수 있을 때까지는 새로 게시하지 않고 부족한 권한을 기록합니다.
- 챗봇의 AI 모델은 이제 첫 메시지가 아니라 봇 시작 직후 다운로드(없는 경우)하고 로드하므로, 누가 묻기 전에 준비됩니다. 다운로드하는 동안 봇은 온라인 상태이며 규칙 기반으로 답합니다.

### Fixed

- 근거리 채팅을 이제 게임이 실제로 보내는 방식대로 수신합니다. 게임은 근거리 채팅을 `chat.proximity`로 리디렉션하며, 브리지는 `chat.proximity`로 향하는 사본만 통과시키는 비공개 headers 익스체인지를 통해 브로커의 `chat.intercept` 피드를 탭하므로 귓속말, 길드, 파티 채팅은 봇에 도달하지 않습니다. 발신자는 브로커가 인증한 사용자에서 가져오고, 사본은 병합해 메시지를 한 번만 게시하며, `CHAT_BRIDGE_PROXIMITY=on`이면 리스너는 기본으로 켜집니다. **봇의 RabbitMQ 사용자에게 `arrakis-chat-filter-*` 익스체인지와 `chat.intercept`에 대한 새 권한이 필요합니다.** 명령은 `guides/rabbitmq-discord.md`의 "Proximity chat"에 있습니다.
- 챗봇의 AI 모델은 봇이 실행되는 동안 메모리에 완전히 유지됩니다(필요할 때 디스크에서 읽지 않으므로 봇이 유휴일 때 시스템이 페이지 아웃할 수 없습니다). 모델 로드 중에 도착한 메시지는 AI를 건너뛰지 않고 기다립니다(최대 45초, "typing…" 표시). 로드 전에 봇은 이미 사용 중인 것 외에 실제 여유 메모리를 확인하므로 모델 로드로 서버가 메모리 부족이 되어 재시작되지 않습니다.
- `/leaderboard`에 아무도 표시되지 않던 문제: Console의 플레이어 목록에서 `player_id`를 찾았지만 캐릭터 ID의 이름은 `actor_id`여서 모든 플레이어가 건너뛰어졌습니다. 이제 올바른 ID를 읽으며, 사용할 수 있는 ID가 없는 플레이어 목록은 빈 순위가 아니라 오류로 보고합니다.
- `/leaderboard solaris`(및 챗봇의 "who's the richest?")는 이제 은행에 보관한 Solari도 계산합니다. 플레이어 합계는 은행의 Solari Credit과 소지한 Solaris 코인을 더한 값이며, 각 행에 둘 다 표시합니다.
- 챗봇의 AI 모델이 오래된 자체 기억으로 답하던 문제("I'm not aware of a release date for Dune Part 3"). 이제 잡담이 아닌 모든 메시지(물음표가 있는 질문만이 아님)에 대해 먼저 검색합니다. 가장 적합한 Wikipedia 문서 몇 개의 도입부와 게임 위키의 상위 결과를 읽고, 기억보다 이를 신뢰하도록 지시받으며, 답변 아래에 출처를 표시합니다. 출처에 답이 없을 때만 모른다고 합니다.

- `CHATBOT_AI`가 켜져 있고 `CHATBOT_AI_MODEL`에 따옴표가 붙은 `"small"`처럼 인식할 수 없는 값이 있으면 2.0.4가 시작에 실패하던 문제(업데이터가 2.0.3으로 롤백). 이제 챗봇 AI 설정 오류는 설정 이름을 알려 주는 콘솔 경고와 함께 AI 모델만 끄며, 봇과 나머지 챗봇은 정상 시작합니다.
- AI 설정을 패널과 `.env` 파일이 쓰는 방식대로 읽습니다. 앞뒤 따옴표와 끝의 `# comment`는 무시하고, `CHATBOT_AI`는 `1`/`0`, `yes`/`no`, `on`/`off`도 허용하며, `CHATBOT_AI_MODEL`은 `3b`/`8b`, `hf:owner/repo:quant`, huggingface.co 파일 링크도 허용합니다.

## [2.0.4] - 2026-11-27

### Added

- Discord 채팅 브리지의 근거리 채팅. `CHAT_BRIDGE_PROXIMITY=on`으로 켜면 게임의 주변 채팅이 `[Hagga Basin · Proximity]` 라벨과 함께 각 맵의 브리지 채널 또는 `CHAT_BRIDGE_PROXIMITY_ROUTES`로 지정한 전용 채널에 표시됩니다. 수신 전용이며 기본 꺼짐입니다. 브리지는 `chat.map`에서 가져오며, `CHAT_BRIDGE_PROXIMITY_INTERCEPT=on`이면 브로커의 `chat.intercept` 피드에서도 가져올 수 있습니다. 귓속말, 길드, 파티 채팅은 절대 중계하지 않습니다.
- 채팅 브리지는 각 게임 채팅 유형을 처음 볼 때 (텍스트 없이) 기록하므로, 게임이 근거리 채팅을 RabbitMQ로 보내는지 확인할 수 있습니다. `guides/rabbitmq-discord.md`의 "Proximity chat"을 참고하세요.
- 챗봇이 자체 AI 모델을 실행할 수 있습니다. `CHATBOT_AI=true`로 설정하면 봇이 Hugging Face에서 모델을 한 번 다운로드해 SHA-256으로 확인한 뒤 llama.cpp로 CPU에서 직접 실행합니다. 외부 AI 서비스도 API 키도 없습니다. 모델은 봇이 이미 아는 것(FAQ, 가르치거나 학습한 답변, 웹 결과), 기분, 최근 몇 개의 메시지를 받아 실제 대화를 이어갈 수 있습니다. FAQ와 스태프가 가르친 답변은 그대로 전달하며, 실시간 정보(레벨, 폭풍, 서버 상태, 날씨)는 여전히 실제 출처에서 가져옵니다. 모델을 로드할 수 없거나, 메모리가 부족하거나, `CHATBOT_AI_TIMEOUT_SECONDS`를 넘기면 챗봇은 규칙 기반으로 답합니다. `CHATBOT_AI_MODEL`은 `small`(Llama 3.2 3B: 서버에 약 8GB 메모리, 응답 약 4~10초) 또는 `large`(Qwen 2.5 7B: 약 12GB, 약 12~30초)입니다. 기타 설정: `CHATBOT_AI_MODEL_SHA256`, `CHATBOT_AI_MODEL_DIR`, `CHATBOT_AI_THREADS`, `CHATBOT_AI_CONTEXT`, `CHATBOT_AI_MAX_TOKENS`.
- 챗봇에게 물을 수 있는 것이 늘었으며 모두 무료이고 API 키가 필요 없습니다. 단어 뜻(`define melange`, Wiktionary), 어느 곳의 날씨(`weather in London`, Open-Meteo), 뉴스 헤드라인(`tech news`, BBC News), 가격과 플레이 인원이 나오는 Steam 게임(`steam Dune Awakening`), 환율 변환(`100 usd to eur`, 유럽중앙은행 환율), 새로운 농담.

### Fixed

- 챗봇이 이제 검색 전에 실제로 무엇을 묻는지 파악합니다. "Who is IShowSpeed from youtube google it"는 YouTube 최다 구독 채널 목록 대신 IShowSpeed를 찾으며, "google", "search for", "who is", "the youtuber" 같은 표현은 더 이상 검색어에 들어가지 않습니다.
- 웹 답변은 페이지가 실제로 질문에 관한 것일 때만 제공하며, 그렇지 않으면 명확한 것을 찾지 못했다고 말합니다. 답변이 더 짧아지고 채팅 답장처럼 읽힙니다.
- 챗봇은 같은 메시지에 두 번 답하지 않습니다.
- 시작했지만 준비 완료 줄을 출력하지 않은 업데이트 때문에 업데이트 감독기가 영원히 대기해, 재시작 전까지 서버가 업데이트를 확인하지 않던 문제를 수정했습니다. 이제 감독기는 `AUTO_UPDATE_HEALTH_SECONDS`의 두 배가 지나면 해당 버전을 롤백합니다. 이 때문에 2.0.1에서 2.0.2로 간 대시보드가 다시 업데이트되지 않았습니다(2.0.2는 egg가 기다리는 준비 줄을 출력하지 않았습니다). 업데이터는 대시보드와 공유합니다.

## [2.0.3] - 2026-11-27

### Added

- 자체 기억과 감정을 가진 직접 만든 챗봇. 외부 AI나 API 키 없이 봇 안에서만 동작합니다. 봇을 호출하거나 답변에 답장하거나 `/chat ask`로 대화하세요. 호출하면 항상 답합니다. FAQ 패널의 서버 질문에 답하고, 어떤 명령이 무엇을 하는지 설명하며, 내 레벨, 레벨 및 Solari 리더보드, 다음 코리올리 폭풍, 게임 서버 상태, 최신 릴리스의 새 기능을 찾아 줍니다. 간단한 계산, 주사위, 동전 던지기, 잡담도 하며, 모르는 것은 모른다고 말합니다.
- 챗봇이 채팅에서 배웁니다. 멤버가 공개 채널에서 누군가의 질문에 답하면(답장 또는 3분 이내) 질문과 답변을 PostgreSQL에 저장해 재시작 후에도 기억합니다. 이후 아는 것을 누가 물으면 멤버에게 15초의 기회를 준 뒤 스스로 답하고, 다른 사람이 먼저 답하거나 확신이 없으면 조용히 있습니다. 학습한 답변은 원본 메시지로 연결됩니다. 메시지를 삭제하면 거기서 배운 것을 잊고, `/chat optout`은 내게서 더 이상 배우지 않고 배운 것을 잊게 하며, 스태프는 `/chat learned`, `/chat unlearn`, `/chat purge`로 학습 내용을 검토하고 제거할 수 있습니다. 스태프는 `/chat teach`로 답변을 직접 가르칠 수도 있습니다.
- 챗봇에게 감정이 있습니다. 친절하면 기분이 좋아지고 무례하면 가라앉으며(상처받지만 절대 무례하게 되받지 않고 계속 돕습니다), 몇 시간에 걸쳐 평온해집니다. "how are you?"에는 기분에 따라 답하고, 좋아하는 멤버는 더 따뜻하게 맞이하며, `/chat mood`로 기분을 확인합니다. 기분과 친밀도는 저장되어 재시작 후에도 유지됩니다.
- 챗봇이 온라인 검색을 할 수 있습니다. 답을 모르거나 "search for …"라고 하면 게임 위키, DuckDuckGo 즉답(엄격한 세이프 서치), Wikipedia를 확인해 짧은 요약과 출처 링크로 답합니다. 무료이며 키가 필요 없습니다. 검색어만 해당 고정 사이트로 보내며, 멤버가 올린 링크는 열지 않고, 노골적이거나 유해한 검색은 거부하며, 결과를 캐시하고 분당 20회로 제한합니다. 설정: `CHATBOT_WEB`, `CHATBOT_WEB_WIKI_URL`, `CHATBOT_WEB_PER_MINUTE`, `CHATBOT_WEB_AUTO`(꺼짐, 요청하지 않은 답변은 오프라인 유지).
- 챗봇 설정: `CHATBOT_ACCESS`(기본 모두), `CHATBOT_CHANNEL_IDS`, `CHATBOT_LEARN`, `CHATBOT_LEARN_CHANNEL_IDS`, `CHATBOT_LEARN_LIMIT`, `CHATBOT_AUTO_REPLY`, `CHATBOT_AUTO_CHANNEL_IDS`, `CHATBOT_AUTO_CONFIDENCE`, `CHATBOT_AUTO_DELAY_SECONDS`, `CHATBOT_AUTO_COOLDOWN_SECONDS`. `guides/chatbot.md`를 참고하세요.

### Fixed

- 자동 업데이트가 `Conflict: package-lock.json (modified locally since it was installed)`로 멈출 수 있었습니다. npm은 이 파일을 스스로 다시 쓰므로(예: egg 재설치 중) 사용자가 변경한 것이 아닙니다. 업데이터는 이제 멈추지 않고 `package-lock.json`과 `npm-shrinkwrap.json`을 항상 릴리스 사본으로 교체합니다. 직접 편집한 파일은 이전처럼 보호됩니다.

- 모든 콘솔 줄이 이제 공통 레이아웃을 유지합니다. 콘솔보다 긴 메시지(폭을 알려 주지 않는 Pterodactyl 안에서는 120열)는 타임스탬프 아래로 줄바꿈되지 않고 해당 스코프 아래 들여쓴 줄로 이어져 지표 줄을 읽기 쉬우며, 12자 열보다 긴 스코프는 짧은 이름으로 출력합니다(`SHARD MANAGER`는 이제 `SHARDS`). 일반 `[updater] Update to 2.0.2 is healthy.` 줄은 2.0.2를 설치한 2.0.1 업데이트 감독기에서 나온 것이며, 2.0.2부터는 감독기도 공통 스타일로 출력합니다.

### Upgrading

- 이 충돌로 2.0.1에 멈춘 서버는 아직 이 수정이 없는 2.0.1 업데이터를 실행합니다. 패널의 File Manager에서 `package-lock.json`을 삭제하고 서버를 한 번 재시작하면 업데이트가 최신 릴리스와 lockfile을 설치합니다.

## [2.0.2] - 2026-11-27

### Added

- 즉시 업데이트: 업데이트 감독기가 새 릴리스를 게시 후 약 30초 안에 설치할 수 있습니다. `AUTO_UPDATE_SIGNAL_URL`을 대시보드의 `https://<your dashboard>/api/v2/updates/signal`(대시보드는 서명된 GitHub 웹후크로 릴리스를 알게 됩니다)로 설정하면 `AUTO_UPDATE_SIGNAL_SECONDS`(기본 30)마다 확인합니다. 신호는 확인을 앞당길 뿐이며, 릴리스는 여전히 GitHub에서 받아 검증하고 채널, 고정 버전, 유지보수 시간대, 건너뛴 버전, 롤백이 적용됩니다. 설정하지 않으면 예약 확인이 이전처럼 작동합니다.
- 제안 도우미가 이제 스스로 작동합니다. 15분마다 봇과 대시보드 GitHub 저장소를 읽어(읽기 전용, GitHub 속도 제한을 지키는 캐시 요청) 해당하는 제안을 진행시킵니다. 열린 이슈는 Planned, 풀 리퀘스트나 커밋은 In Progress, 릴리스는 Implemented가 됩니다. 각 이동은 작업 링크가 있는 별도 답글을 올리고 패널에 표시합니다. 스태프 버튼은 수동 우선 수단으로 남으며, 자동 조종은 Back burner, Not doing, Added를 바꾸지 않고 게시물을 뒤로 옮기지 않습니다. 설정: `SUGGESTIONS_AUTOPILOT`, `SUGGESTIONS_GITHUB_REPOS`, `SUGGESTIONS_GITHUB_TOKEN`, `SUGGESTIONS_GITHUB_INTERVAL_MINUTES`, `SUGGESTIONS_AUTOPILOT_THRESHOLD`.
- 제안 도우미와 대화할 수 있습니다. 제안 게시물에서 멘션하고 업데이트, 비슷한 게시물, 요약 또는 의견을 편한 말로 요청하면 게시물 상태, 연결된 GitHub 작업, 토론을 바탕으로 답하며, 날짜를 지어내지 않고 요청자만 호출합니다. 새 게시물 답글은 이제 게시물의 핵심 내용을 인용하고, 매우 비슷한 이전 게시물을 알려 주며, 글이 짧으면 후속 질문을 합니다. 요약은 평문 한 문장 정리로 시작합니다.
- 이전 제안은 시작 시 한 번 따라잡습니다. 도우미 패널이 없는 게시물은 누구도 호출하지 않고 카테고리 태그, Under Review 태그, 패널을 받습니다(`SUGGESTIONS_CATCHUP`).

### Changed

- 봇, 대시보드, 업데이트 감독기가 이제 하나의 콘솔 스타일을 공유합니다. 같은 `date time ● LEVEL SCOPE │ message · key = value` 줄, 스코프 색상, (버전이 있는) 배너입니다. 콘솔은 터미널이나 Pterodactyl에서 시작할 때 지워지고, 업데이트 감독기의 줄(`UPDATES`)은 `[updater] ...` 대신 나머지와 같은 모양입니다. 더 많은 종류의 필드에서 비밀 값을 숨기며, 반복된 객체가 더 이상 로그 줄을 깨뜨리지 않습니다.

### Fixed

- Pterodactyl에서 콘솔 색상이 돌아왔습니다. 2.0.1부터 업데이트 감독기가 봇 출력을 중계해 봇이 터미널을 인식하지 못하고 색상을 껐습니다. 이제 Pterodactyl 컨테이너 안에서 색상이 유지되며, `LOG_COLOR=never` 또는 `NO_COLOR`로 끕니다.

- 2.0.0으로 설치한 서버는 자동 업데이트로 전환할 수 없었습니다. 파일에 업데이터가 없고 `package.json`에 업데이터가 읽는 릴리스 설정이 없었기 때문입니다. 패널에서 해당 서버를 재설치하면 이제 검증된 업데이터 파일과 `.arrakis/bootstrap.json`(릴리스 설정)만 추가하고 기존 파일은 바꾸지 않으며, 설정할 시작 명령을 알려 줍니다. 업데이터는 다음 시작 때 `.env`, 인증서, 내 파일을 유지한 채 최신 릴리스를 설치합니다.

### Upgrading

- 아직 2.0.0을 실행 중인 서버: PostgreSQL을 백업하고 새 egg를 가져온 뒤 **Reinstall Server**를 선택하고, **Admin → Servers → Startup**에서 시작 명령을 `cd /home/container && exec node scripts/updater/supervisor.mjs`로 설정한 후 재시작하세요. egg를 가져와도 기존 서버의 시작 명령은 바뀌지 않습니다. 절차는 `guides/automatic-updates.md`에 있습니다.
- 업데이터가 있는 2.0.1 서버는 스스로 업데이트됩니다.

## [2.0.1] - 2026-11-26

### Added

- Pterodactyl 자동 업데이트. egg가 이제 업데이트 감독기를 시작해 시작 시와 일정에 따라 검증된 릴리스를 설치합니다. 안정 또는 프리릴리스 채널, `RELEASE_TAG`를 통한 버전 고정, 확인 간격, 선택적 UTC 유지보수 시간대, 선택적 읽기 전용 GitHub 토큰(`AUTO_UPDATE_*`)을 지원합니다. 각 릴리스는 체크섬, GitHub 다이제스트, 새 파일별 매니페스트로 확인하고, 봇을 중지하기 전에 스테이징 폴더에서 빌드하며(네이티브 `canvas` 확인 포함), 시작하지 않으면 롤백합니다. `.env`, 인증서, 사용자 폴더처럼 직접 바꾸거나 추가한 파일은 절대 덮어쓰지 않으며, 충돌하는 업데이트는 건너뛰고 각 경로를 기록합니다.
- `CONSOLE_TIMEOUT_MS`는 Dune Console 요청 시간 제한을 설정합니다(기본 30초).
- 포럼 채널의 변경 내역. `ANNOUNCEMENT_CHANNEL_ID`를 포럼으로 지정하면 각 릴리스가 `Bot v2.0.1 release notes` 같은 제목의 게시물을 받습니다. 버전, 날짜, 요약, 링크가 있는 짧은 카드 뒤에 필요한 만큼 여러 메시지로 나눈 전체 노트가 순서대로 이어집니다. 게시물은 제품(`Bot`, `Dashboard`)과 릴리스 유형(`Major`, `Minor`, `Patch`)으로 태그되며, 봇은 시작 시 없는 태그를 중복 없이 만듭니다. 텍스트 또는 공지 채널도 작동하며, 짧은 카드와 그 스레드에 전체 노트를 올립니다. 봇 릴리스는 여전히 대시보드 릴리스보다 먼저 게시합니다.
- 제안 포럼 도우미: 새 제안 게시물에 태그를 붙이고, 다양한 문구로 제안자에게 답하며, 비슷한 게시물을 알려 주고, 긴 토론을 요약하며, 각 게시물에 스태프 전용 상태 패널(Planned, Working on it, Back burner, Not doing, Added)을 추가합니다. 유료 AI 서비스 없이 로컬에서 실행됩니다.
- `/suggestions` 명령: `similar`, `summary`, `status`, `panel`, 그리고 작업 하나가 다루는 모든 제안을 In Progress 다음 Implemented로 옮기는 `feature start`, `link`, `done`, `list`.
- 새 선택 설정 `SUGGESTIONS_FORUM_CHANNEL_ID`, `SUGGESTIONS_AUTO_TAG`, `SUGGESTIONS_STATUS_PANEL`, `SUGGESTIONS_NOTIFY_AUTHOR`, `SUGGESTIONS_CREATE_TAGS`, `SUGGESTIONS_DUPLICATE_THRESHOLD`, `SUGGESTIONS_AUTO_SUMMARY_MESSAGES`, `SUGGESTIONS_BACKFILL_LIMIT`. `guides/suggestions.md`를 참고하세요.

### Fixed

- Discord Activities를 활성화하면 슬래시 명령이 다시 등록됩니다. Discord가 Activity용 Entry Point 명령을 추가하는데, 그것이 빠진 봇의 전역 명령 동기화를 거부해(오류 50240) `/poker`와 새 명령 또는 변경된 명령이 동기화되지 않았습니다. 봇은 이제 동기화할 때 Entry Point 명령을 유지합니다.
- 긴 변경 내역이 더 이상 잘리지 않습니다. 시작할 때마다 봇이 이미 게시한 릴리스를 확인해, 노트를 담고 있던 이전 카드(예: Dashboard v2.0.0)의 노트를 릴리스 스레드나 게시물로 옮기고, 빠진 부분을 추가하며 바뀐 부분을 수정합니다. 정상 게시물은 그대로 두며 릴리스를 두 번 발표하지 않습니다.
- 릴리스 워크플로의 게시 작업이 `gh release create`에 저장소를 지정합니다. 체크아웃이 없어 2.0.0 릴리스가 빌드 성공 후 "not a git repository"로 실패했습니다.

### Changed

- 읽기 쉬운 로그. 오류는 스택이 있는 JSON 블록 대신 `Name: message` 한 줄로 출력합니다. 스택 추적을 보려면 `LOG_LEVEL=DEBUG`로 설정하세요. Discord API 오류 메시지는 프로덕션에서도 보입니다.
- `METRICS` 줄은 매분이 아니라 30분마다 출력합니다(`LOG_LEVEL=DEBUG`에서는 모든 샘플 표시). 게이트웨이나 PostgreSQL이 다운되거나, 쿼리가 연결을 기다리거나, 이벤트 루프가 느리거나, Discord가 요청을 속도 제한하거나 회로가 열리면, 그리고 상태가 바뀌면 경고와 함께 즉시 출력합니다. `HEALTH_FILE`은 여전히 매 간격마다 갱신합니다.
- RabbitMQ 채팅은 재시도마다가 아니라 연결 문제 종류별로 한 번 경고하고, 열 번째 시도마다 짧은 요약을 반복하며, 복구에 몇 번의 시도가 걸렸는지 알려 줍니다.
- 시작 로그에 서버, 허니팟 채널, 티켓 패널 채널의 ID와 함께 이름이 표시되고, dotenv는 더 이상 자체 배너를 출력하지 않습니다.
- 의존성 업데이트: discord.js 14.28.1, amqplib 2.4.1, pg 8.23.1, dotenv 18, ESLint 10, Vitest 5.1, 최신 GitHub Actions 버전.
- Dune Console 장애가 더 조용하고 명확해졌습니다. 개별 실패 또는 재시도한 읽기는 DEBUG로 기록하고, 지속되는 장애는 경고 한 번(그리고 최대 10분에 한 번 요약), 복구는 한 줄을 기록합니다. 실패한 쓰기는 여전히 경고하며 재시도하지 않습니다. 기록된 경로에는 더 이상 플레이어나 계정 ID가 포함되지 않습니다.
- Console 읽기는 지터를 둔 지수 백오프로 재시도하며 짧은 `Retry-After`를 따릅니다.
- Pterodactyl egg는 자격 증명 변수(`TOKEN`, `CONSOLE_API_KEY`, `ADAPTER_TOKEN`, `API_KEY`, `DATABASE_URL`, `RABBITMQ_URL`, `LAVALINK_PASSWORD`, `AUTO_UPDATE_GITHUB_TOKEN`)를 서버 소유자와 하위 사용자에게 숨기며 패널 관리자가 입력합니다. 기존 설치 위에 재설치해도 더 이상 어떤 파일도 바꾸지 않습니다.
- README가 대시보드의 레이아웃을 따릅니다. 자세한 기능 문서는 `guides/features.md`로 옮겼고 `guides/README.md`에 모든 가이드가 나열됩니다.
- 동작 변화 없는 코드 정리: 사용하지 않는 내보내기와 요청 로거를 제거하고, 중복된 canvas, 레코드 확인, 티켓 텍스트 이스케이프 도우미를 공유하며, 불필요한 `@types/amqplib`(amqplib이 자체 타입 제공)를 제거하고 봇이 이미 가져오던 `@sapphire/utilities`를 선언했습니다.
- 신뢰할 수 없는 데이터를 더 엄격히 처리합니다. 게임 내 채팅 메시지, `CHAT_BRIDGE_ROUTES`, 플레이어 디렉터리 행을 타입 없는 JSON으로 읽지 않고 필드별로 확인합니다. JSON 숫자로 적은 라우트 ID는 이제 거부합니다. 18자리 숫자는 JSON에서 정밀도를 잃으므로 문자열로 적으세요. 감사 로그 폴러 타이머는 Discord.js가 일반 콜백을 기대하는 곳에 더 이상 Promise를 넘기지 않으며, 패널은 강조 색상 도우미 하나를 공유합니다.
- 릴리스 워크플로는 `main`의 CI 실행에서만 시작하므로, 풀 리퀘스트와 릴리스 브랜치 푸시가 더 이상 건너뛴 릴리스 실행을 만들지 않습니다.
- 릴리스 기록은 2.0.0부터 시작합니다. 데이터베이스 마이그레이션 2가 1.x 및 이전 릴리스의 저장된 변경 내역 공지 기록을 삭제합니다. 다른 데이터는 건드리지 않습니다.

### Upgrading from 2.0.0

- `RELEASE_TAG`를 `v2.0.1` 또는 `latest`로 설정해 재설치하세요. 새 설정은 선택 사항입니다.
- 데이터베이스 마이그레이션 2는 첫 시작 시 실행되어 1.x 릴리스의 변경 내역 공지 기록을 삭제합니다. 실행 후에는 2.0.0이 해당 데이터베이스에서 시작을 거부하므로, 롤백할 가능성이 있으면 먼저 백업하세요.
- 첫 시작 후 로그에 `50240` 오류 없이 `Global application commands synchronized`가 표시되고 Discord에 `/poker`가 나타나는지 확인하세요.
- 자동 업데이트를 받으려면 새 egg를 가져오고(또는 시작 명령을 `node scripts/updater/supervisor.mjs`로 변경) `guides/automatic-updates.md`를 따르세요. 먼저 데이터베이스를 백업하세요. 데이터베이스 마이그레이션이 있는 릴리스는 업데이터만으로 롤백할 수 없습니다.
- 변경 내역 포럼은 포럼 채널을 만들고 `ANNOUNCEMENT_CHANNEL_ID`를 그 채널로 설정한 뒤, 봇에게 View Channel, Send Messages (Create Posts), Send Messages in Threads, Read Message History, Attach Files, Embed Links, Manage Channels(태그용) 권한을 주세요. 새 채널에는 두 앱의 각 2.0.x 릴리스마다 게시물 하나가 봇 먼저 올라오며, 이전 채널의 게시물은 그대로 둡니다.
- egg를 다시 가져오면 자격 증명 변수가 숨겨집니다. 패널 관리자가 **Admin → Servers → Startup**에서 확인해야 합니다.

## [2.0.0] - 2026-11-25

### Highlights

- 하나의 바쁜 서버에서 안정적으로 동작하도록 만들었습니다. 별도의 데이터베이스 풀, 일괄 보관 쓰기, 제한된 캐시, 느린 서비스용 서킷 브레이커와 쿨다운, PostgreSQL 장애에도 계속 실행되는 봇.
- 전체 감사 후 보안 강화: 봇은 허용된 서버만 서비스하고, 네트워크 포트를 열지 않으며, 자격 증명이 있는 요청의 리디렉션을 거부하고, 업스트림 응답 크기를 제한하며, 기본적으로 아무도 호출하지 않습니다.
- 새 `/poker`는 대시보드가 호스팅하는 가상 머니 Texas Hold'em Discord Activity인 Arrakis Hold'em을 실행하고, 새 `/leaderboard`는 Solari 기준으로 플레이어 순위를 매깁니다.
- 봇과 대시보드의 릴리스 공지가 이제 제품 라벨과 함께 대시보드의 변경 내역 API에서 오며, 봇이 유일한 Discord 게시자입니다.
- 모든 패널이 새롭고 일관된 모습이 되었고, 게시된 패널은 제자리에서 업데이트됩니다.
- 릴리스는 컨테이너 이미지 대신 체크섬이 있는 소스 아카이브와 Node.js 24 Pterodactyl egg로 제공됩니다.

### Upgrading from 1.11.7

- 먼저 PostgreSQL 데이터베이스와 서버의 `.env`를 백업하세요([guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md)).
- 새 Pterodactyl egg를 가져오고 `RELEASE_TAG`를 `v2.0.0` 또는 `latest`로 설정한 뒤 재설치하세요. GHCR 이미지는 더 이상 게시하지 않으므로 이미지 기반 서버는 설정을 새 egg로 옮겨야 합니다.
- `DASHBOARD_URL`을 `/api/v2/changelog`를 제공하는 대시보드의 HTTPS 오리진으로 설정하세요. 릴리스 공지에는 여전히 PostgreSQL이 필요합니다.
- 선택 설정: `ALLOWED_GUILD_IDS`(기본값 `GUILD_ID`), `DATABASE_POOL_MAX`, `DATABASE_BACKGROUND_POOL_MAX`, `DATABASE_STATEMENT_TIMEOUT_MS`, `RUNTIME_METRICS_INTERVAL_SECONDS`, `HEALTH_FILE`, `MESSAGE_ARCHIVE_RETENTION_DAYS`(기본 꺼짐, 삭제는 영구적). `.env.example`을 참고하세요.
- `/poker`를 사용하려면 봇의 Discord 애플리케이션에서 Activities를 활성화하고 루트 URL을 대시보드 호스트에 매핑한 뒤 대시보드에서 `POKER_ACTIVITY_ENABLED=true`로 설정하세요([guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)).
- 첫 시작 시 마이그레이션은 advisory lock 아래에서 한 번 실행되며, 봇은 더 새로운 스키마에서 시작을 거부합니다. `METRICS` 로그 줄에 `ready=yes`가 표시되는지 확인하세요. 롤백하려면 런북을 따라 업그레이드 전 백업을 복원하세요.

### Added

- 런타임 지표: `RUNTIME_METRICS_INTERVAL_SECONDS`(기본 60)마다 이벤트 루프 지연, 메모리, 게이트웨이 핑, 데이터베이스 연결 가능 여부와 풀 압력, 보관 버퍼 깊이, Discord 속도 제한, 열린 업스트림 회로와 경고를 담은 한 줄 상태 요약. `HEALTH_FILE`을 설정하면 컨테이너 상태 확인용 JSON으로도 씁니다. 봇은 여전히 포트를 열지 않습니다.
- 버전이 있는 데이터베이스 마이그레이션: `schema_migrations` 테이블, advisory lock 아래 한 번만 순서대로 적용, 더 새로운 릴리스의 스키마에서는 시작 거부.
- 지연 시간 예산이 있는 부하 및 장시간 테스트(`npm run test:load`, CI에서도 실행), 주간 그룹화 Dependabot 업데이트, 백업, 복원 훈련, 상태 신호, 롤백 절차가 담긴 [operations runbook](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md).
- `/poker`를 추가합니다. Arrakis Control Dashboard가 호스팅하는 가상 머니 Texas Hold'em Discord Activity인 Arrakis Hold'em을 열며, 최대 4명이 선택적 AI 상대와 함께 플레이합니다. 칩은 Solari가 아닙니다. 봇은 Activity를 실행하기만 하며, Discord가 거부하면 멤버에게 비공개 안내를 보냅니다. 봇 애플리케이션의 Activities 및 URL 매핑과 대시보드의 `POKER_ACTIVITY_ENABLED=true`가 필요합니다. [guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)를 참고하세요.
- 대시보드용 날짜별 봇 릴리스 기록의 결정적 내보내기(`scripts/sync-dashboard-changelog.mjs`)를 추가합니다. 형식 검증과 관련 없는 파일 덮어쓰기 방지가 포함됩니다. 공개 노트를 사람이 검토하도록 의도적으로 수동입니다. [guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)를 참고하세요.
- 공개 페이지 방식의 Solari 리더보드 `/leaderboard`를 추가합니다. Dune Console 플레이어 디렉터리와 플레이어별 `solaris-coin` 합계로 순위를 매기고, 잔액을 10진 문자열로 보관하며, 순위를 5분간 캐시하고, First/Previous/Next/Last 버튼을 15분 동안 요청자에게 한정합니다. `/help`의 Community & World에 표시됩니다.

### Changed

- 기본적으로 샤드 하나로 실행합니다(`TOTAL_SHARDS=1`). `auto`도 계속 허용됩니다. 한 서버는 항상 샤드 하나가 담당합니다.
- 느린 작업 전에 상호작용을 먼저 확인 응답합니다. 그룹 명령의 역할 확인은 REST 조회 대신 Discord가 상호작용과 함께 보내는 역할을 읽고, `/bot reload`는 먼저 지연 응답하며, 양식을 열기 전에 실행해야 하는 조회(티켓, 티켓 리뷰, 플레이어 연동, 음성 이름 변경 및 인원 제한)는 2초 제한이 있습니다.
- Dune Console 및 호스팅 패널 호출은 API 영역별 서킷 브레이커(실패 5회 시 30초 열림), 제한된 대기열이 있는 동시 실행 제한, 동일한 진행 중 읽기 공유를 사용합니다. `/server status`와 폭풍 지도 읽기는 10~15초 캐시합니다.
- 느린 서비스를 호출하는 명령의 사용자별 쿨다운: `/server status`, `/server vps`, `/player list`, `/player profile`, `/backup list`는 10초, 업데이트 확인은 30초, 백업 생성, 가져오기, 다운로드는 60초.
- 레벨, 리더보드, 업적, 멤버 카드는 워커 스레드에서 PNG를 인코딩하고 정적 패널 배너는 캐시하므로, 이미지 작업이 더 이상 게이트웨이를 막지 않습니다.
- PostgreSQL 장애가 더 이상 봇을 멈추지 않습니다. 시작은 백오프로 대기 후 재시도하며, 실행 중 끊긴 연결은 기록하고 다음 쿼리에서 교체합니다.
- 릴리스 공지는 항상 새 봇 릴리스를 대시보드보다 먼저, 각 제품은 오래된 것부터 게시하므로 최신 릴리스가 채널 맨 아래에 오고 매 실행이 같은 순서입니다. Discord 메시지 하나에 담기 긴 노트는 잘리지 않고 최대 네 개의 후속 메시지("part 2 of 3")로 이어집니다. 영수증 하나가 릴리스 전체를 담당하므로 다시 게시되지 않습니다.
- 바쁜 길드 하나를 위한 안정성: 크기와 구문 시간 제한을 설정할 수 있는 대화형 및 백그라운드 PostgreSQL 풀 분리(`DATABASE_POOL_MAX`, `DATABASE_BACKGROUND_POOL_MAX`, `DATABASE_STATEMENT_TIMEOUT_MS`), 편집, 삭제, 종료 전에 비우는 제한된 버퍼로 메시지 보관 일괄 삽입, 멤버별 쿨다운 안에서는 XP 데이터베이스 작업 생략, 정리기로 Discord 메시지 캐시 제한, 선택적 보관 기간 추가(`MESSAGE_ARCHIVE_RETENTION_DAYS`, 기본 꺼짐).
- CI와 릴리스 보안을 대시보드에 맞춥니다. 액션을 고정하고, 병합 대기열과 V2 푸시를 확인하며, 별도 게시 작업에 쓰기 권한을 주기 전에 체크섬이 있는 소스 아티팩트를 검증합니다.
- 봇 전용 GHCR 이미지 릴리스와 egg를 체크섬이 있는 소스 아카이브와 Node.js 24 Pterodactyl 설치 프로그램으로 교체합니다. 기존 이미지 기반 설치는 새 egg를 가져와 재설치하거나 설정을 옮겨야 합니다.
- 릴리스 공지를 GitHub 대신 대시보드의 공개 변경 내역 API에서 읽습니다. `DASHBOARD_URL`을 설정하고 API가 있는 대시보드를 배포하세요. 오래되었거나 불완전하거나 사용할 수 없는 데이터는 게시와 재전송을 일시 중지합니다. 기존 PostgreSQL 영수증은 계속 사용합니다.
- 모든 변경 내역 처리를 하나의 제품 레지스트리가 있는 `modules/changelog/`로 옮깁니다. 각 Discord 게시물은 제목 아래에 제품(Discord bot 또는 Web dashboard)을 표시하고 제품별 강조 색상을 사용하며, 봇이 두 제품의 유일한 Discord 게시자입니다. 기존 제목, 영수증, 기록 가져오기는 그대로여서 다시 게시되지 않습니다. 릴리스 카드는 다음 패널 새로 고침 때 새 레이아웃으로 바뀝니다.
- 대시보드 릴리스 응답을 검증하고 크기를 제한하며, HTTP 시간 제한과 제한된 캐시를 적용하고, 마지막 정상 데이터는 오래된 것으로 표시합니다. 채널 잠금, 영구 공지 영수증, 삭제 메시지 기록, 재전송 방지를 유지하며 GitHub 변경 내역 대체 경로는 없습니다.
- 릴리스 자동화가 패키지와 lockfile 버전을 확인하고, main 브랜치 CI 성공 후 각 새 릴리스에 SHA-256 체크섬이 있는 버전별 소스 아카이브를 첨부합니다.
- 모든 Discord 패널을 현대적인 모습으로 다시 디자인합니다. 공통 인디고 팔레트와 의미별 상태 색상(`panelStyle.ts`), 문장형 대소문자 배너 텍스트, Dune 테마 문구와 이모지 대신 중립적인 표현, `data/images/`의 이미지 31개 모두를 위한 새 그라데이션 아트워크(`node scripts/generate-panel-artwork.mjs`로 재현 가능). 이미지 파일 이름, 패널 키, 커스텀 ID, 명령 이름, 게임 내 브리지 이름은 바뀌지 않아 게시된 패널이 제자리에서 새로 고쳐집니다. 역할, 규칙, 봇 제어 제목이 바뀌었으며 기록 가져오기 시 이전 제목도 인식합니다. 레벨 카드, 리더보드 카드, 공지 카드는 같은 팔레트를 사용합니다. `createDuneBanner`는 이제 `createPanelBanner`입니다.
- 레벨 역할 등급과 업적 이름은 기존 서버 역할을 반영하므로 바뀌지 않습니다.

### Fixed

- 보안: 봇이 이제 `ALLOWED_GUILD_IDS`(기본 `GUILD_ID`) 밖의 길드에서 나가지만, 허용된 길드가 하나도 없으면 어디에서도 나가지 않습니다. 슬래시 명령은 길드 설치와 길드 컨텍스트에만 등록됩니다.
- 보안: Dune Console 경로 매개변수 `.`과 `..`를 거부하고, 자격 증명 및 첨부 요청의 리디렉션을 거부하며, Dune Console, Discord Adapter, Convoy 응답 크기를 제한하고, 청사진 감사 다운로드를 Discord CDN으로 제한하며, 길드 밖에서는 `StaffOnly` 전제 조건을 닫힌 상태로 실패시키고, 클라이언트 기본값을 `allowedMentions: { parse: [] }`로 합니다. [guides/security-audit.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/security-audit.md)를 참고하세요.
- 관리자 시작 중 이후 샤드가 실패하면 이미 실행 중인 샤드 프로세스를 중지합니다.
- 일회성 릴리스 공지 기록 가져오기를 10,000개 메시지로 제한합니다. 한도에 도달하면 불완전한 검색으로 중복될 위험 대신, 가져오기를 완료로 표시하거나 공지를 게시하지 않고 중단합니다.

### Removed

- 공격 표면을 줄이기 위해 출시 전에 봇 내 관리 대시보드 작업(OAuth, 세션, 속도 제한, 프레임워크 브리지, 게이트웨이)을 제거합니다. 봇은 더 이상 어떤 HTTP 포트도 수신하지 않고 Discord-Dashboard 베타에 의존하지 않습니다. 코드는 나중에 별도 검토를 거친 릴리스를 위해 git 기록에 남아 있습니다. 릴리스 공지는 여전히 `DASHBOARD_URL`로 대시보드의 공개 변경 내역 API를 읽습니다.

### Verification

- 빌드, 린트, 타입 검사, 전체 테스트 모음, 부하 및 장시간 테스트, 프로덕션 의존성 감사가 Node.js 24의 CI에서 통과합니다.
- 실제 Discord(분할 릴리스 게시물 포함), PostgreSQL, Dune Console, Node.js 24의 Pterodactyl 설치, 포커 Activity 실행, 릴리스 게시는 출시 전에 확인하지 않았습니다.
