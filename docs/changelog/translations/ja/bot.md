# Arrakis Control Bot リリースノート（日本語）

<!-- docs/changelog/bot.md の翻訳です。原文と同じセクションと同じ項目数にしてください。違う場合、この翻訳は使われません。 -->

## [3.0.5] - 2026-12-24

### 追加

- 加工氷の買い取り: プレイヤーがゲーム内の取引所に Processed Ice を出品すると、ボットが購入します。代金の Solari は取引所で受け取ります。`ICE_BUYBACK_PRICE` と `GAME_DATABASE_URL` を設定するまで無効です。
- ボットが Dune のゲームデータベースに接続するとログに記録します。

### 変更

- すべてのパネルに専用の画像が付きました。

## [3.0.4] - 2026-12-23

### 変更

- `/chat feedback` は評価した人、質問、回答、メッセージへのリンクを評価ごとに表示します。
- ギルドロール名は、`GUILD_ROLES_EMOJI` を設定しない限り、盾の絵文字なしの `・ギルド名` になります。ギルドのチャットチャンネルには絵文字が残ります。
- ロールアイコンが使えるサーバーでは、ギルドロールに専用アイコン（ロールの色とギルドの頭文字のメダル）が付きます。スタッフが設定したアイコンはそのままです。
- Botがメッセージ、ボタン、メニューに表示する絵文字はすべて、砂漠をテーマにした独自アイコンになりました。初回起動時にアプリケーションへアップロードされます。

### 修正

- 返答のない `/duel` の挑戦は、時間切れになるとすぐにパネルが更新されます。
- 3.0.3以降、Solari、ダンジョン、PvPのランキングと取引レートのパネルが「not a recognized panel owned by this bot」で更新されなくなっていました。独自の絵文字を使った投稿もBotが認識するようになりました。
- ウェルカムパネルに翻訳ボタンが2つ表示されていました。パネルの下の1つだけになりました。
- 複数の機能が同時にDiscordへメンバー一覧を要求すると、起動時に「Unable to verify existing members」が出ていました。

## [3.0.3] - 2026-12-23

### Added

- ダッシュボードから送信するお知らせに、画像、GIF、動画を最大4件まで添付できるようになりました。
- ウェルカムパネル：`WELCOME_PANEL_CHANNEL_ID`を設定すると、ボットがパネルを常に最新の状態に保ちます。翻訳ボタンも付いています。
- ボットに独自の砂漠の絵文字セットが追加され、パネルやボタンで使用されます。不足しているものは起動時にアップロードされます。
- ライブ賞金ボード：`BOUNTY_BOARD_CHANNEL_ID`を設定すると、有効なすべての賞金首を対象・報酬・依頼者とともに一覧表示するメッセージが1件作られます。ダッシュボード3.0.3が必要です。

### Changed

- すでに正しい情報を表示しているパネルは、再起動時に編集されなくなりました。
- Pterodactylのeggの説明にリリース番号がない、または古い番号の場合、アップデート時にeggが更新されるようになりました。
- ボットの言語が英語に設定されている場合、翻訳ボタンは投稿がすでに英語であると伝える代わりに、あなたのDiscordの言語を使用します。
- **アップデート前にご確認ください：** RabbitMQの証明書はボットに同梱されなくなりました。`RABBITMQ_CA_FILE`が`certificates/`内を指している場合は、先にご自身の証明書（例：`rabbitmq-ca.pem`）をアップロードし、設定の参照先をそちらに変更してください。
- コンソールが静かになりました：正常時の`METRICS`行は6時間ごとになり、単発のレート制限では警告が出なくなり、チャットブリッジとConsoleの繰り返し警告は一度だけ表示されます。
- コマンドの返信、お知らせ、ダイレクトメッセージなど、ボットからのテキストメッセージは、共通の1つのパネルスタイルで表示されるようになりました。
- Twitchの配信開始通知は、プレビューと視聴ボタン付きのパネルになりました。`TWITCH_CHANNELS=all`または空のリストの場合は、すべてのDune: Awakeningの配信を通知します。リストを指定した場合は、そのチャンネルがDune: Awakeningをプレイしている間のみ通知します。
- パネルのアートワークを、砂丘や月、漂うスパイスを描いた砂漠の風景に描き直しました。
- FAQの最初の手順が、ウェルカムチャンネルを案内するようになりました。

### Fixed

- 「オンラインのプレイヤー」チャンネルが、統計カウンターとライブプレイヤー数の両方によって名前変更されることがなくなりました。これが原因でアイコンが入れ替わり、監査ログが埋まっていました。
- `/duel`の挑戦に対する承諾と拒否が「Unknown interaction」で失敗することがあり、他のボタンには二重に応答することがありました。
- ボットの起動時にギルド名簿の投稿が行われませんでした。
- 連携リマインダーを送信できませんでした。
- Discordがすでに破棄していたボタン操作がエラーとして記録されていました。
- Discordの招待リンクを現在のものに差し替えました。
- ダッシュボードの変更履歴の同期に翻訳ファイルも含まれるようになり、そのプルリクエストがチェックに合格できるようになりました。

## [3.0.2] - 2026-12-23

### Changed

**連携リマインダー**（既定ではオフ）：`LINK_REMINDER=true`にすると、キャラクターを連携していない新しめのメンバーにDMが1通届きます。

- **スタッフ2名によるBAN**（既定ではオフ）：`BAN_SECOND_APPROVAL=true`にすると、`/moderation ban`は2人目のスタッフが承認するまで実行されません。
- チャットボットがゲームについてずっと詳しくなりました：AIモデルがwiki記事の冒頭だけでなく全文を読むようになりました。AIを有効にした新しいPterodactylサーバーでは、インストーラーがインストール中にモデルをダウンロードします。
- チャットボットの`large` AIモデルがQwen 3.5 9Bになりました（以前はQwen 2.5 7B）。`CHATBOT_AI_MODEL=large`の場合、約5.7 GBのダウンロードが一度だけ行われます。新しいモデルは、返信全体を「思考」に費やすことがなくなりました。
- チャットボットの回答フィードバック：`CHATBOT_FEEDBACK=true`にすると、メンバーは回答を👍または👎で評価でき、スタッフは`/chat feedback`で評価の低い回答を確認できます。

### Added

- `npm run i18n:coverage`で、各言語で不足しているボットのテキストを確認できます（b202）。
- `/notify`から特定の種類のDMを1週間停止でき、同じ方法で早めに再開することもできます（b227）。
- `/gifts`：秘密のホリデーギフト交換。メンバーは欲しいものリストを添えて参加し、スタッフが抽選を行うと、各メンバーに贈り先が通知されます（b238）。
- **ジョブボード**：`/job`で依頼や製作注文を投稿・受注できます。ダッシュボードの新しいJobsページと共有されます。
- **ギルド名簿の投稿**：`GUILD_ROSTER_CHANNEL_ID`を設定すると、ボットが各ギルドのメンバー一覧をそこに投稿し、維持します。
- **リソースレポート**：`RESOURCE_REPORT_FILE`を設定すると、メモリ、プロセッサ、ディスクの使用状況を30日分記録し、ホスティングの計画に役立てられます。
- **`/unwrapped`**：Discordで見られる、あなた自身の1年の振り返り。
- **画像カードの高速化**：アバターは一度だけダウンロードして再利用されます。
- **ゲーム内実績**：`/achievements`にゲーム内のダンジョン挑戦と専門化レベルも表示されます。
- **ビルド、貸付、トーナメント、クリップ**：`/build`、`/loan`、`/tournament`、`/clip`。ダッシュボードと共有されます。
- **表彰とメンター**：`/award`でダッシュボードと共有するコミュニティ表彰に投票できます。`/mentor`は相談スレッドを開き、メンターロール（`MENTOR_ROLE_ID`）にメンションします。
- **ホリデープレゼント企画シリーズ**：`/giveaway series`で、1日1件のプレゼント企画を最大12件まで予約できます。
- **ゲームニュース**：`GAME_NEWS_CHANNEL_ID`を設定すると、SteamのDune: Awakening公式お知らせを1つのチャンネルで受け取れます。
- **タスクリマインダー**：ダッシュボードで有効にしたメンバーには、期限のタスクと目標の進捗がDMで届きます。
- **記念日**：`ANNIVERSARY_DATE`を設定すると、毎年の記念日が殿堂チャンネルで祝われます。
- チケット窓口：スタッフはダッシュボードからチケットへの返信、担当、クローズ、再オープンができます（3.0.2）。無効にするには`TICKET_DESK=false`を設定してください。
- チャットボットの回答（#231）の末尾に、質問に関連するダッシュボードページへのリンクが付きます。
- `/server queue`（#136）：ログイン前に、サーバーの枠に対するオンラインのプレイヤー数を確認できます。
- チャットボットのパッチノート対応（#201）：Funcomの最近のパッチノートに関する質問にチャットボットが答えます。
- PvPキルフィード（#176）：`PVP_FEED_CHANNEL_ID`を設定すると、新しいPvPキルがDiscordに投稿されます。
- 新年カウントダウン（#240）：`NEW_YEAR_CHANNEL_ID`を設定すると、12月26日から毎日投稿されます。
- サウンドプリセット（#216）：`/music sound`で低音ブースト、高音クリア、ナイトコア、スロー、8Dを選べます。
- 週間AutoModまとめ（#199）：`AUTOMOD_SUMMARY_CHANNEL_ID`を設定すると、毎週月曜日にその週の件数がスタッフに届きます。
- 条件付きロールメニュー（#198）：`/roles add`で`min-level`を指定でき、そのレベル未満のメンバーはそのロールを選べません。
- パフォーマンス警告（#232）：サーバー状態の警告で、ボット自体の応答が遅い場合やメモリを使いすぎている場合も通知されるようになりました（`HEALTH_ALERT_REPLY_P95_MS`、`HEALTH_ALERT_BOT_MEMORY_MB`）。
- モデレーションレポート（#332）：モデレーター別のケースと、直近7日または30日の集計。
- Twitch通知（#193）：登録されたTwitchチャンネルが配信を開始すると投稿します。
- `/leaderboard rival`（#177）：自分のキャラクターを他のプレイヤーと比較して、どちらがリードしているか確認できます。
- `/leaderboard friends`（#226）：フォローしているプレイヤーだけの、非公開のSolariランキング。
- ガイドにスタッフハンドブックを追加しました（#97）。
- 週間ギルド戦レポート（#119）：`GUILD_WARS_REPORT_CHANNEL_ID`を設定すると、月曜日に先週の上位ギルドと最も激しいライバル関係が投稿されます。ダッシュボード3.0.2が必要です。

## [3.0.1] - 2026-12-21

### Added

- スタッフ向けチケットツール（#200、#230、#131）：`/tickets queue`、`/tickets priority`、`/tickets similar`。
- クロスチャンネルスパム対策（#168）：`CROSS_CHANNEL_SPAM_CHANNELS`を設定すると、その数のチャンネルに投稿された同一メッセージは削除され、送信者はタイムアウトされます。
- `/trivia` (#207), `/maintenance` (#197) and `/spotlight` (#192).
- `/roadmap`はダッシュボードのロードマップファイルの項目を表示するようになりました。これらの項目にはGitHubリンクがありません。
- 時刻はニューヨーク時間（ET）になりました：リマインダー、ゲームチャット、グラフ、メッセージログの日付、毎日のクリーンアップ、コマンド数が対象です。低速モードのスケジュール、時間カウンター、毎日のヒントは、タイムゾーン未設定の場合America/New_Yorkが既定になります。
- ブロックワードと連投はゲームチャットに届かなくなりました（#185、#218）：`AUTOMOD_BLOCKED_WORDS`の単語は中継されず、1人のメンバーがチャンネルから送れるのは10秒間に5件までです。
- `/friends online`（#217）で、フォローしているプレイヤーのうちゲーム内にいる人を一覧表示します。
- モデレーションの証拠と年間集計（#167、#243）：`/moderation evidence`でケースにメモやリンクを添付でき、`/moderation report`は1年分のケースを種類別に集計します。
- `/duty on`と`/duty off`（#166）で、スタッフに`DUTY_ROLE_ID`で設定したロールが付きます。
- `/answer`（#215）：スタッフは返信を保存し、名前を指定して投稿できます。
- `/temprole`（#212）：スタッフが、期限になると自動で外れるロールを付与できます。スタッフ権限を持つロールは拒否されます。
- `/report-scam`（#213）：メンバーは詐欺のダイレクトメッセージを、リンクを無効化した状態でスタッフに非公開で報告できます。
- `/lyrics`（#186）で、再生中の曲の歌詞を表示します。
- 週間殿堂投稿（#181）：`HALL_OF_FAME_CHANNEL_ID`を設定してください。
- `BOT_TEXT_ONLY`（#132）で、返信から生成されたバナー画像を省きます。
- 遅いデータベースクエリは値を含めずに記録されます（#189）。しきい値は`DATABASE_SLOW_QUERY_MS`で設定します。
- `/bank history`（#121）：過去の預け入れと引き出しを1ページ10件で表示します。ダッシュボード3.0.1が必要です。
- `/bounty mine`（#123）：自分が出した賞金首を、実施中のものを先に、続いて終了したものの結果とともに表示します。ダッシュボード3.0.1が必要です。
- ボットはMITライセンスで公開されるようになりました。
- 毎日のマーケットレポート（#124）：`MARKET_REPORT_CHANNEL_ID`を設定すると、最も大きな価格変動が毎日投稿されます。ダッシュボード3.0.1が必要です。
- カスタムランクカード（#126）：`/level card`で、`/level rank`カードの色を5色から選べます。
- シークレット実績（#127）：`/achievements`ボードに4つの隠し実績があり、見つけるまで`???`と表示されます。
- ボイスXP（#125）：ミュート中のメンバーはボイスXPを獲得できなくなり、他の人の同席者としても数えられなくなりました。
- 決闘（#122）：`/duel`で、プレイヤー銀行から同額を賭けたコイントスまたはサイコロ勝負をメンバーに挑めます。胴元の取り分はありません。ダッシュボード3.0.1が必要です。
- モデレーションのケース番号（#128）：スタッフによる警告、警告の取り消し、タイムアウト、キック、BAN、BAN解除のすべてに番号が付きます。`/moderation case`で1件を検索し、`/moderation cases`でメンバーのケースを一覧表示します。データベースが必要です。

### Fixed

- 月間リーダーボードのまとめはニューヨーク時間の午前0時に切り替わり、毎日のマーケットレポートはニューヨーク時間の午前8時から投稿されるようになりました。
- ダッシュボードが古くて`/bank pay`に対応していない場合、「銀行が応答しませんでした」ではなく、その旨が表示されるようになりました。

## [3.0.0] - 2026-12-21

### Added

- `/bank pay`（#120）：プレイヤー銀行から連携済みの他のメンバーへ、任意のメモ付きでSolarisを送れます。高額の支払いは確認が求められ、双方にDMで受領通知が届きます。ダッシュボード3.0.0が必要です。
- モデレーション、ボット、メンバー参加、メンバー退出、マップ、メッセージ、ボイス、AutoMod、システムの各ログに別々のチャンネルを設定できます。いずれも任意で、空欄の場合は従来のチャンネルが使われます。マップとボイスのログは新機能で、設定するまで無効です。詳しくは[guides/logging.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/logging.md)をご覧ください。
- `/bot restore-member-posts`（オーナー用）で、不足しているウェルカムカードと退出カードを、誰にもメンションせずに再投稿します。
- ダッシュボードからのXPブーストとレベルロール（#88）。管理者はダッシュボードの**Discord bot**ページで、XP2倍期間の予約とコミュニティレベル用ロールの選択ができます。ボットは各ブーストの開始と終了を`LEVEL_ANNOUNCEMENT_CHANNEL_ID`で告知し、レベルロールの付与と解除を行います。モデレーション権限や管理者権限を持つロールが付与されることはありません。新しいテーブル`community_level_boosts`と`community_level_custom_roles`は起動時に作成されます。ダッシュボード3.0.0が必要です。

### Changed

- ログ、ウェルカム、退出の各カードを刷新しました：種類ごとの色とアイコン、メンバーのアバター、クリックできるメンション、小さな文字のIDを表示します。大きなウェルカム・退出バナー画像は廃止し、コマンドの自動補完は記録されなくなりました。

## [2.1.2] - 2026-12-19

### Fixed

- ギルドや派閥のロール同期がDiscordのプレイヤー連携を読み取れない場合に、Consoleへのリクエストと警告ログが繰り返されないようにしました。
- MediaWikiの要約からインラインHTMLタグを除去し、タグ名が回答に混入しないようにしました。

## [2.1.1] - 2026-12-16

### Added

- 月間リーダーボードのまとめ（#59）。`MONTHLY_RECAP_CHANNEL_ID`を設定すると（ダッシュボードのDiscord botページでも設定可能）、毎月1日にボットが前月のSolaris、PvP、プレイ時間の各ボードの上位3人と順位上昇の大きかったプレイヤー、さらにその月のダンジョン挑戦と新しいダンジョン記録を、ダッシュボードの全ボードへのリンク付きで投稿します。ボットは新しい`bot_monthly_leaderboards`テーブル（起動時に作成）に月1回ボードのスナップショットを保存するため、最初のまとめは有効化の1か月後になります。`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#monthly-leaderboard-recap)をご覧ください。
- 未解決の状態警告のエスカレーション（#66）。サーバー状態の警告が`HEALTH_ALERT_ESCALATE_MINUTES`（既定15、0で無効）経過後も解決していない場合、サーバーオーナーまたは`HEALTH_ALERT_ESCALATE_USER_IDS`に、警告へのリンク付きのDMが一度だけ送られ、チャンネルには誰に知らせたかが投稿されます。解消されると同じ相手にDMが届き、**Server health recovered**の投稿は各問題を元の警告にリンクするようになりました。再起動してもDMが再送されたり、忘れられたりすることはありません。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-health-alerts)をご覧ください。
- チャットボットのチャンネル選択（#57）。スタッフは、チャットボットがメンションに応答するチャンネルを、ダッシュボードの**Discord bot**ページ（**Chatbot channels**、最大25件）または`CHATBOT_CHANNEL_IDS`で指定できます。それ以外のチャンネルでメンションされた場合は、そのメンバーが閲覧できるチャットボット用チャンネルを案内する短い返信を、最大で10分に1回送ります。ダッシュボードのBotページはリスト形式の設定に対応しました。2.1.1より古いダッシュボードではボットがこれらを省くため、環境変数でのみ設定できます。詳しくは[guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#choosing-the-chatbot-channels)をご覧ください。
- イベント用ボイスチャンネル（#52）。`EVENT_VOICE_CHANNELS=on`を設定すると、Discordのイベントタブにある各コミュニティイベント（ダッシュボードは公開したイベントをそこに登録します）に、同じ名前のボイスチャンネルが開始10分前に`EVENT_VOICE_CATEGORY_ID`内に作成されます。イベント終了後は、最後の人が退出してから15分後にチャンネルが削除されます。イベント名を変更するとチャンネル名も変わります。新しいテーブル`bot_event_voice_channels`は起動時に作成されます。既定ではオフです。`DATABASE_URL`とManage Channels権限が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-voice-channels)をご覧ください。
- BANの異議申し立て（#54）。`BAN_APPEAL_CHANNEL_ID`を設定すると、`/moderation ban`でBANされるメンバーには、BANの直前に、理由と**Appeal**ボタンが記載されたDMが届きます。申し立ては、BANの内容、警告ポイント、過去の申し立てをまとめたカードと議論用スレッドとして、指定のスタッフチャンネルに送られます。**Accept and unban**または**Decline**（Ban Members権限が必要で、押した時点で確認されます）でカードが閉じられ、結果がメンバーにDMされます。同時に審査待ちにできる申し立ては1件で、却下されたメンバーは`BAN_APPEAL_COOLDOWN_DAYS`（既定30、0で決定が最終となります）の経過後に再度申し立てできます。新しいテーブル`bot_appealable_bans`と`bot_ban_appeals`は起動時に作成されます。既定ではオフで、`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ban-appeals)をご覧ください。
- チャットボットが会話を記憶するようになりました（#56）。10分以内の追加の質問には、直前の質問が反映されます。「how cold does the Deep Desert get at night?」の後の「and what about the Polar Sink?」は、Polar Sinkについての質問として回答されます。チャンネル、スレッド、DM、ゲームチャットで利用できます。以前のメッセージを使った回答には**Start fresh**ボタン（質問したメンバー専用）が付き、「start over」と送っても同じ効果があります。サーバーメンバーは、同じアクセスルールのもとでボットにダイレクトメッセージで話しかけることもできるようになりました（`CHATBOT_DMS`、既定でオン。Discordの非特権Direct Messagesゲートウェイインテントが追加されます）。詳しくは[guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#it-remembers-the-conversation)をご覧ください。
- DMによる嵐のリマインダー（#58）。嵐パネルと`/storm`に**DM reminders**ボタンが追加されました。時間を1つか2つ（10分前から24時間前まで）選ぶと、各コリオリの嵐のその時間前に、到来時刻とDeep Desertがリセットされる時刻を、あなたのDiscordの言語でボットがDMします。各リマインダーは再起動をまたいでも嵐ごとに一度だけ送られ、`/notify`のStormスイッチでミュートできます。新しいテーブル`bot_storm_reminders`と`bot_storm_reminder_claims`は起動時に作成されます。`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#storm-reminders-by-dm)をご覧ください。
- おやすみ時間中のDM（ダッシュボード #131）。メンバーのおやすみ時間が終わると、ダッシュボードはその間保留していたDMを1件のメッセージにまとめて送信し、ボットはそれをメンバーの言語で「おやすみ時間中の通知」という独自の見出しを付けて、おやすみ時間の変更リンクとともに届けます。
- あなたの言語の画像（#63）。`/level`のランクカードとリーダーボードはコマンドを実行したメンバーの言語で、スパイス警報マップはサーバーの言語で、ボットのテキストと同じ翻訳を使って描画されます。ボットは独自のNotoフォント（`data/fonts/`に約10 MB）を同梱するようになったため、これらのフォントがないホストでも、ボットが描画するすべての画像で日本語、韓国語、中国語、キリル文字、アクセント付き文字が正しく表示されます。
- 連携キャラクターの切り替え（#65）。新しいキャラクターを始めたメンバーは、連携パネルの**Switch Character**を押してキャラクター名を入力し、ゲーム内に送られたコードを入力します。連携は一度の操作で移り、コードが受け付けられるまでは以前の連携が維持され、ロールとプレイヤー銀行はメンバーに残ります。スタッフは`/userinfo`の**Link history**で、各メンバーの最近の連携変更（連携、キャラクター間の切り替え、解除）を確認できます。これは新しい`bot_player_link_history`テーブル（起動時に作成、メンバーごとに最大25件）に保存されます。
- `/help`がより分かりやすくなりました（#147）。コマンドは21の明確なカテゴリに整理され（大きかったCommunity & Worldの一覧はYour Character、Leaderboards、Market、Bank & Trading、Friends、Groups & Alerts、Voice & Music、Chatbot & Suggestions、Community Toolsに分割）、すべてのサブコマンドが掲載され（リーダーボード、音楽、ボイスのサブコマンドと右クリックのAppsコマンドが抜けていました）、各コマンドに短い使用例が表示され、`/help search:`または**Search**ボタンでコマンドを名前や説明から検索できます。以前の`community`カテゴリの選択肢は廃止され、`/help`は代わりにGeneralを開きます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)をご覧ください。
- Discordの画像がゲームチャットに反映されるようになりました（#138）。画像付きのメッセージは、投稿者と短い注記を含む1行としてゲームチャットに届きます。複数の画像は枚数が表示され（`[Discord] Kenny: our base [3 images]`）、GIFは`[GIF]`、スポイラー指定は`[spoiler image]`と表示され、Tenor、Giphy、画像の直接リンクは短縮リンクではなく`[GIF]`または`[image]`になります。画像データ、添付リンク、ファイル名はゲームに送信されません。詳しくは[guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#bot-and-discord-configuration)をご覧ください。
- ダッシュボードのコマンド使用状況（#142）。ボットは各スラッシュコマンドとコンテキストメニューコマンドの1日ごとの使用回数を数え（新しいテーブル`bot_command_usage`、起動時に作成）、直近30日分を5分ごとのスタッフ向け数値と一緒に送信します。使われた各コマンドとその回数、誰も使わなかったコマンドが含まれます。ダッシュボードの**Discord bot**ページの新しい**Command usage**カードに表示されます。回数のみで、メンバー、チャンネル、オプションのデータは含みません。`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)をご覧ください。
- ダッシュボードのコマンド応答時間（#146）。ボットはすべてのスラッシュコマンドとコンテキストメニューコマンドについて、実行開始から終了までの時間を計測し、直近1時間分（全体と使用回数上位15コマンドの中央値、95パーセンタイル、1秒以内に完了した件数）を、1分ごとのダッシュボードへのチェックインで送信します。ダッシュボードの**Discord bot**ページの新しい**Reply times**カードに、95%を1秒以内という目標と比較して表示されます。コマンド名と数値のみです。先にダッシュボードを更新してください。古いダッシュボードは新しい項目を拒否し、その場合ボットは再起動するまでその項目を省いてチェックインします。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)をご覧ください。
- スタッフ向けクラッシュレポート（#143）。`CRASH_REPORT_CHANNEL_ID`を設定すると（ダッシュボードのDiscord botページでも設定可能）、コマンド、ボタン、メニュー、フォーム、リスナーで予期しないエラーが起きたときに、発生場所、日時、エラー内容、ボット自身のスタック行を含む短いレポートがそこに投稿されます。メンバーのデータ（ID、名前、オプション値、メッセージ本文）は含まれません。同じエラーが繰り返された場合は再投稿せず最初のレポートに件数を追記し、新しいレポートは10分ごとに最大5件です。空欄の場合は無効です。詳しくは[guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#crash-reports-for-staff)をご覧ください。
- `/crowd-alerts`によるサーバーの混雑・閑散通知（#137）。オンラインのプレイヤー数が「閑散」の値まで下がったとき（参加の好機）や「混雑」の値に達したとき（イベントが多い時間）にDMで通知を受け取れます。通知は人数が指定の値をまたいだときだけ、最大で1日1回です。`/crowd-alerts show`と`/crowd-alerts off`で通知の一覧表示と削除ができます。新しい`bot_crowd_alerts`テーブルは起動時に作成されます。`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-busy-and-quiet-alerts-crowd-alerts)をご覧ください。
- `/friends`によるフレンドのオンライン通知（#67）。`/friends add`で最大20人のプレイヤーをフォローすると、その人がゲームにログインしたときにDMが届き、そのフレンドのミュートや全フレンド通知の一時停止ができるボタンが付きます。`/friends list`でフォロー中の相手を確認し、`/friends alerts`で通知を一時停止・再開できます。フォローされたくないプレイヤーは`/friends hide`を使ってください（連携キャラクターはフォローできなくなり、既存のフォローは削除されます）。`/friends show`で元に戻せます。ダッシュボードのFriends DMスイッチの設定が反映されます。`DATABASE_URL`が必要です。
- コマンド1つでAutoModを設定（#55）。`/moderation automod`は、再起動なしで、`AUTOMOD_RULES`の内容にかかわらず、ボットのDiscord AutoModルールをすぐに作成・更新し、表示や削除もできます。`alert-channel`オプションを指定すると、ブロックされたすべてのメッセージについて、メンバーとメッセージを含むDiscordの警告がスタッフチャンネルに送られ、`AUTOMOD_ALERT_CHANNEL_ID`が空の間は以降の起動でもそのチャンネルが維持されます。サーバー管理権限が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#discord-automod-rules)をご覧ください。
- 既知の詐欺リンクルール（#55）。新しいAutoModルールが、DiscordやSteamを装うリンク（偽のNitroギフト、そっくりなログインページ、「無料Nitro」の釣り）をブロックします。本物のアドレスに一致することはありません。既定でオンです（`AUTOMOD_SCAM_LINKS`）。独自の単語は`AUTOMOD_SCAM_LINK_WORDS`で追加できます。
- 警告ポイント（#53）。`/moderation warn`は1～10ポイントを付与します。`WARN_WINDOW_DAYS`（30日）以内に`WARN_TIMEOUT_STEPS`の段階に達すると（既定は3ポイントで1時間、5で1日、8で1週間）、メンバーは自動的にタイムアウトされます。より長いタイムアウトが短縮されることはありません。メンバーにはDMが届きます。`/moderation warnings`でメンバーの履歴を表示し、`/moderation unwarn`で警告を取り消せます。警告と取り消しはダッシュボードのメンバー履歴に表示されます（ダッシュボード2.1.1）。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#warning-points)をご覧ください。
- レイドモード（#79）。`/moderation raid`はコマンド1つでレイドモードを有効にします。テキストチャンネルの低速モード（既定30秒）、招待の一時停止、新規メンバーの審査保留を行います。保留されたメンバーには認証ロールが付与されず、サーバーに認証ロールがない場合はタイムアウトされます。スタッフは`/moderation raid action:admit`で1人ずつ入場させます。`/moderation raid action:off`ですべて元に戻ります。保留中のメンバーは入場させ（スタッフの選択でキックも可能）、レイド中にスタッフが手動で変更した内容は維持されます。レイドモードは再起動後も継続します。任意の審査チャンネルには、保留中のメンバーを表示するライブカードが出ます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#raid-mode)をご覧ください。
- ギルドロールとチャンネルがサーバーの見た目に合うようになりました。ギルドロールは`🛡️・Sand Walkers`のような名前になり、ギルド名から選ばれる独自の2色グラデーションが付きます（ブーストレベル2未満のサーバーでは単色）。区切りロール`───・🛡️ GUILDS・───`の下にA–Z順で保たれるので、区切りを好きな位置にドラッグすればロールも追従します。ギルドチャットチャンネルは`🛡️・sand-walkers`という名前で、ボットが作る`༺・🛡️ GUILDS・༻`カテゴリ（または独自の`GUILD_CHAT_CATEGORY_ID`）内にA–Z順で保たれ、どのカテゴリにも属さない古いチャンネルはそこへ移動されます。ボットは区切り、カテゴリ、自分が作っていないものを名前変更・移動せず、スタッフが手動で選んだ色は維持します。新しい設定`GUILD_ROLES_EMOJI`、`GUILD_ROLES_DIVIDER`、`GUILD_CHAT_CATEGORY_NAME`（`none`で各機能を無効化）と、起動時に作成される新しい`bot_guild_layout`テーブルがあります。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#how-the-guild-roles-look)をご覧ください。
- ギルドチャットチャンネル（#81）。`GUILD_CHAT_CHANNELS=on`（`GUILD_ROLES=on`と併用）を設定すると、ゲーム内の各ギルドに、ギルドロールを通じて連携済みメンバーだけが閲覧できる非公開のDiscordチャンネルが作られます。ギルドのゲーム内チャットがそこに投稿され、メンバーのメッセージはギルドのゲーム内チャットに届きます。チャンネルは5分ごとにギルドロールと一緒に作成、名前変更、削除され、`GUILD_CHAT_CATEGORY_ID`に配置することもできます。`GUILD_CHAT_CHANNELS=remove`ですべて削除します。詳しくは[guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#guild-chat-channels)をご覧ください。
- ダッシュボードのチケット会話記録（#78）。チケットを閉じると会話記録がダッシュボードに送られ、アーカイブ投稿には添付テキストファイルの代わりに**View transcript**ボタンが付きます。ダッシュボードで開けるのはチケットを開いたメンバーとスタッフだけで、データ保持設定（`TICKET_TRANSCRIPT_RETENTION_DAYS`、既定365日）を過ぎると削除されます。ダッシュボードがない（または2.1.1より古い）場合は従来どおりファイルが添付されます。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、ダッシュボード2.1.1が必要です。新しい`tickets.transcript_url`列は起動時に追加されます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#transcripts-on-the-dashboard)をご覧ください。
- チケットカテゴリ別のスタッフロールと応答タイマー（#77）。各チケット種別（Account & Linking、Technical Support、Report a Playerなど）に`TICKET_<TYPE>_ROLE_ID`で専用のスタッフロールを設定でき、未設定の場合は`TICKET_STAFF_ROLE_ID`が使われます。そのロールはその種別のチケットを閲覧でき、チケットが開かれたときやAIチケットヘルパーが引き継いだときにメンションされるのはそのロールだけです。`TICKET_WAIT_ALERT_MINUTES`と`TICKET_WAIT_ALERT_CHANNEL_ID`を設定すると、スタッフの返信も担当もないままその時間が経過したチケットは、待ち時間とともにそのチャンネルで一度だけ通知されます。新しい`bot_ticket_waits`テーブルは起動時に作成されます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#ticket-category-staff-roles-and-answer-timers)をご覧ください。
- 音楽プレイリストの保存（#75）。`/music playlist save`で再生中の曲とキューを名前を付けて保存し、`/music playlist play`で後から再びキューに追加でき、`/music playlist list`と`delete`で管理します。メンバー1人につき最大10件です。各プレイリストには短い共有コードがあり、サーバーの誰でも再生できます。プレイリストの再生には通常のキューのルール（音楽チャンネル、キュー上限）が適用されます。新しい`bot_music_playlists`テーブルは起動時に作成されます。詳しくは[guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#saved-playlists)をご覧ください。
- DJロールとスキップ投票（#76）。`MUSIC_DJ_ROLE_ID`を設定すると、そのロールを持つメンバーはオーナーロールと同様に、どの曲でもスキップ、一時停止、再開、音量変更ができ、キューの消去や再生停止もできます。音楽チャンネルにいる他の人は、自分がリクエストしていない曲を`/music skip`または**Skip**ボタンでスキップ投票でき、リスナーの半数が賛成するとスキップされます。数えられるのは音楽チャンネルにいてスピーカーミュートしていないメンバーだけで、投票は曲ごとにやり直しになります。詳しくは[guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#dj-role-and-vote-skip)をご覧ください。
- 新規アカウントの審査（#80）。`NEW_ACCOUNT_MIN_AGE_DAYS`を設定すると、Discordアカウントの作成からそれより日が浅いメンバーは参加時に保留されます。認証ロールの代わりに制限ロール`NEW_ACCOUNT_HOLD_ROLE_ID`が付与され、本人の言語で待機の理由を説明するDMが届き、**Approve**と**Kick**ボタン付きのカードが`NEW_ACCOUNT_REVIEW_CHANNEL_ID`に送られます。Approveは制限ロールを認証ロールに入れ替え（Moderate Members）、Kickはメンバーを追い出します（Kick Members）。カードには誰が判断したか、またはメンバーが退出したことが表示されます。保留は再起動後も維持されます（新しい`bot_new_account_holds`テーブル、起動時に作成）。既定ではオフで、`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#new-account-review)をご覧ください。
- `/notify`で受け取るDMを選択（#85）。ボットのDMの種類ごとにスイッチがある非公開パネルです：拠点の維持費、マーケットと賞金首、リマインダー、嵐、イベントとギルド作戦、フレンド、週間まとめ。ダッシュボードの通知設定にある新しいDiscord DMsカード（ダッシュボード2.1.1）と同じスイッチなので、どちらで変更しても両方に反映されます。ダッシュボードからのすべてのDMには、このパネルを開く**Notification settings**ボタンが付きます。種類をオンにしても、設定していない通知が始まることはありません（維持費のDMには`/base alerts on`、マーケットのDMには価格アラートが引き続き必要です）。`DASHBOARD_URL`と`DASHBOARD_API_TOKEN`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#choose-your-dms-notify)をご覧ください。
- 派閥ロール（#71）。連携済みメンバーには、派閥バーと同じルールで、評判がより高い家門のAtreidesまたはHarkonnenロールが付与され、評判が逆転するとロールも切り替わります。メンバーは`/factions role:Hide my faction role`で非表示にでき、スタッフは`/roles factions`でオン・オフできます。既定ではオフです（`FACTION_ROLES`）。`DATABASE_URL`、Discord Adapter、ゲームサーバーAPI、ロールの管理権限が必要です。
- ギルドロール（#70）。連携キャラクターがゲーム内ギルドに所属するメンバーには、そのギルドのDiscordロールが付与されます。ロールはギルドやメンバー構成の変化に合わせて、10分以内に自動で作成、名前変更、削除されます。ロールが付くのはメンバーが`GUILD_ROLES_MIN_MEMBERS`（既定3）人以上のギルドだけです。既定ではオフで、`GUILD_ROLES=on`を設定してください。スタッフは`/roles guilds`で、サーバー全体での無効化（ロール削除）、最小人数の変更、即時更新ができます。変更するのはボットが作ったロールだけで、ゲームサーバーの停止中は何も変わりません。新しいテーブル`bot_guild_roles`と`bot_guild_role_settings`は起動時に作成されます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#guild-roles)をご覧ください。
- `/market-watch`によるマーケット価格アラート（#74）。Discordから価格アラートの追加、一覧表示、削除ができます。`/market-watch add`はアイテムを監視し（名前は入力中に自動補完）、最安の売値が指定価格以下または以上になるとDMで知らせます。アラートはダッシュボードのMarket plannerのウォッチリストそのものなので、ダッシュボードにも表示され、逆も同様です。非公開で、あなたの言語で表示されます。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、ダッシュボード2.1.1が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#market-price-alerts-market-watch)をご覧ください。
- `/guild`でギルドをひと目で確認（#69）。オンラインのギルドメンバー、ギルド銀行の残高、今週のギルド戦の順位、次のギルド作戦を確認できます。すべてダッシュボードから取得するのでGuildページと一致します。非公開で、あなたの言語で表示されます。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、ダッシュボード2.1.1が必要です。
- `/daily`で連続ログイン（#72）。ダッシュボードのDaily streakタブと同じ連続ログイン記録を確認し、Solaris報酬をまとめてプレイヤー銀行に受け取れます。ゲーム内でプレイした日が連続日数に数えられ、Discordとウェブサイトのどちらで受け取っても、各日の支払いは一度だけです。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、ダッシュボード2.1.1が必要です。
- `/trade`によるプレイヤー間取引（#68）。プレイヤー銀行を通じて、他のメンバーとSolarisやアイテムを交換できます。`/trade offer`は自分の品を預かってコードを発行し（`partner`を指定すれば相手にDMします）、`/trade answer code:`は双方の内容を表示して、**Confirm**を押すと相手側の品を預かり、最初のメンバーはDMか`/trade list`から承諾またはキャンセルします。双方が合意するまで何も移動せず、キャンセルや期限切れの取引はすべて元に戻ります。ダッシュボード自体の取引（ダッシュボード2.1.1）なので、どちらからでも取引を完了できます。`DASHBOARD_URL`と`DASHBOARD_API_TOKEN`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#player-trades-trade)をご覧ください。
- 賞金首の達成投稿（#73）。`BOUNTY_CLAIMS_CHANNEL_ID`を設定すると、ボットは回収されたすべての賞金首を、誰が回収したか、対象、報酬、賞金首ボードへのリンクとともに投稿します。キャラクター名のみで、依頼者の名前は出ず、誰もメンションされません。空欄または`off`で無効になり、チャンネルはダッシュボードのDiscord botページからも設定できます。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、`DATABASE_URL`、ダッシュボード2.1.1が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bounty-claimed-posts)をご覧ください。
- 低速モードの予約（#107）。`/moderation slowmode-schedule`は、選んだ曜日の指定時刻（金曜と土曜の19:00～23:00など）にチャンネルの低速モードをオンにし、終了時刻に以前の設定へ戻します。時間帯は深夜をまたげます。各予約には独自のタイムゾーン（既定は`SLOWMODE_SCHEDULE_TIME_ZONE`またはUTC）があり、サーバーごとに最大20件です。すでに同等以上に低速のチャンネルはそのままにし、時間帯中のスタッフによる変更は維持され、レイドモード中は予約は待機します。チャンネル管理権限と`DATABASE_URL`が必要です（新しい`bot_slowmode_schedules`テーブル、起動時に作成）。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#scheduled-slow-mode)をご覧ください。
- `/userinfo`でスタッフ向けの連携状況（#112）。スタッフが`/userinfo`を実行すると、メンバーが連携しているか、どのキャラクターか（オンラインかどうかも）、いつからか、Consoleが最後に連携を確認した日時も表示する非公開カードが届きます。それ以外の人には、キャラクター名のない通常の公開カードが表示されます。連携日時はボット経由で認証コードが受け付けられたときに記録されるため、以前の連携やダッシュボードでの連携は「Not recorded」と表示されます。新しい`bot_player_link_records`テーブル（DiscordユーザーIDと2つの日時のみ）は起動時に作成されます。`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#link-status-for-staff-userinfo)をご覧ください。
- DMが閉じられているときのお知らせ（#116）。`DM_FALLBACK_CHANNEL_ID`を設定すると、メンバーがDMを閉じているためにリマインダー、拠点維持費の通知、ダッシュボードのお知らせ、閉じたチケットの会話記録をDMできない場合、ボットはDMが届かなかったことと開き方を伝える静かな（`@silent`）メンションをそこに1件投稿します。DMの内容は繰り返さず、メンバー1人につき1時間に1回までで、メンバーはお知らせの下の**Stop these notices**または`/notify`の新しい**Channel notices**スイッチで無効にできます。`DATABASE_URL`が必要です（新しい`bot_dm_fallbacks`テーブル、起動時に作成）。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#notice-when-dms-are-closed)をご覧ください。
- 毎日のゲームのヒント（#110）。`DAILY_TIP_CHANNEL_ID`を設定すると、ボットは自身のゲームガイド（game-tipsとresources）から1日1件のヒントを投稿します。ガイドのフォーラムが設定されている場合は、ガイドのフォーラム投稿へのリンクも付きます。ヒントは60日以内には繰り返されません。`DAILY_TIP_TIME`（既定12:00）と`DAILY_TIP_TIME_ZONE`（既定UTC）で時刻を設定します。`DATABASE_URL`が必要です（新しい`bot_daily_tips`テーブル、起動時に作成）。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#daily-game-tip)をご覧ください。
- チャンネルごとの許可リンク（#108）。`/moderation allowed-links`（チャンネル管理権限）で、チャンネルとそのスレッドに貼れるウェブサイトを設定します。それ以外へのリンクを含むメッセージや編集は、自動で消える短い通知とともに削除され、元の本文とともにスタッフ向けに記録されます。スタッフ、メッセージ管理権限を持つメンバー、`ALLOWED_LINKS_EXEMPT_ROLE_IDS`は対象外で、Discord自身のリンクは常に許可されます。`DATABASE_URL`が必要です（新しい`bot_link_rules`テーブル、起動時に作成）。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#allowed-links-per-channel)をご覧ください。
- 削除・編集されたメッセージのログ（#106）。スタッフは`/moderation message-log`で、種類（削除、編集、両方）、メンバー、チャンネルまたはスレッド、UTC日付の範囲を指定してメッセージアーカイブを検索でき、1ページ5件を新しい順に表示します。各結果には投稿者、チャンネル、時刻、添付ファイル数、削除された本文、または編集前後の本文とメッセージへのリンクが表示されます。メンションで通知されることはありません。返信は非公開で、スタッフロールのみが使用できます。ボットとWebhookのメッセージは含まれません。メッセージの保持期間は`MESSAGE_ARCHIVE_RETENTION_DAYS`に従います（既定は変更なし：保持）。既存のアーカイブテーブルを読み取ります。`DATABASE_URL`が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#deleted-and-edited-message-log)をご覧ください。
- `/lfg`テンプレート（#103）。`/lfg template:`は用意されたグループ（Dungeon run、Deep Desert trip、PvP squad、Spice run）を自動補完し、アクティビティ、人数、タイトル、メモ、募集時間を入力します。メンバーが自分で入力した項目はテンプレートの値より優先されます。テンプレートを選んだ場合、`activity`と`spots`は省略できます。スタッフは`/server lfg-templates`でサーバーのテンプレートの追加、変更、一覧表示、削除ができます（サーバーごとに最大25件）。用意されたテンプレートは削除すると非表示になります。`DATABASE_URL`が必要です（新しい`bot_lfg_templates`テーブル、起動時に作成）。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#group-templates)をご覧ください。
- イベントのチェックイン（#105）。`EVENT_CHECK_IN_CHANNEL_ID`を設定すると、ダッシュボードのコミュニティイベントが始まるときに、ボットがそこに**Check in**ボタンを投稿します。参加登録したメンバーが30分以内に押すと出席として記録され、ダッシュボードの出席リストに**Checked in**と表示され、管理者が支払いを行うと他の出席者と一緒に支払われます。登録していないメンバーにはその旨が伝えられ、数に含まれません。チェックイン終了後はボタンが無効になります。`DATABASE_URL`（新しい`bot_event_check_ins`テーブル、起動時に作成）、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、ダッシュボード2.1.1（新しい`GET /api/v1/bot/events/check-ins`と`POST /api/v1/bot/events/check-in`）が必要です。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#event-check-in)をご覧ください。
- 中継するゲームチャットの選択（#114）。`/server chat-relay`で、チャンネル管理権限を持つスタッフは、チャットブリッジのチャンネルごとに、ゲームのマップチャットを表示するか、近接チャットを表示するか、そこに書かれたメッセージをゲームに送るかを選べます。送信せずにゲームチャットだけを表示したり、近接チャットだけを流したりできます。変更は再起動なしで即時反映されます。何も変更していないチャンネルは従来どおりすべて中継します。`DATABASE_URL`が必要です（新しい`bot_chat_relay_settings`テーブル、起動時に作成）。詳しくは[guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#choosing-which-chats-each-channel-relays)をご覧ください。
- すべてのゲームチャットへのスタッフ一斉通知（#139）。`/server broadcast`は、再起動やイベントの際に、ブリッジされたすべてのマップのゲームチャットに、`[Staff] <text>`と表示されるスタッフメッセージを一度に送ります。まずプレビューが表示され、同じスタッフが**Send to game chat**を押した後にのみ送信されます。すべての一斉通知は新しい`bot_game_broadcasts`テーブル（起動時に作成）と監査チャンネルに記録され、`/server broadcast action:history`で最新のものを一覧表示します。スタッフロール、チャットブリッジ、`DATABASE_URL`が必要です。詳しくは[guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#staff-broadcasts-to-every-game-chat)をご覧ください。
- 古いデータの自動クリーンアップ（#144）。ボットは1日1回、利用の少ない時間帯（`DATA_CLEANUP_HOUR`、既定はUTC 4:00、または`off`）に、終了したプレゼント企画と締め切った投票は90日後、閉じた`/lfg`投稿は30日後、スタッフ一斉通知の記録は365日後に削除し、データベースを小さく保ちます。各保持期間は設定できます（`DATA_CLEANUP_GIVEAWAYS_DAYS`、`DATA_CLEANUP_POLLS_DAYS`、`DATA_CLEANUP_LFG_DAYS`、`DATA_CLEANUP_BROADCASTS_DAYS`。0で永久保持）。実行中のものには手を付けません。新しい`bot_data_cleanup_runs`テーブルは起動時に作成されます。`DATABASE_URL`が必要です。詳しくは[guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#automatic-cleanup-of-old-data)をご覧ください。
- Discordでシーズンパスを確認（#134）。`/season`は、シーズンパスのレベル、ポイント、次の報酬と、解除したすべての報酬（受取済みか受取可能かを表示）を、あなたの言語で非公開表示し、ダッシュボードで全トラックを開くボタンも付きます。ダッシュボードのシーズンパスを読み取るだけで（ダッシュボード2.1.1の`POST /api/v1/bot/season`が必要）、何も受け取りません。報酬は引き続きダッシュボードで受け取ります。
- Discordでイベント結果を表示（#135）。スタッフがダッシュボードで終了したイベントの結果を公開すると、ボットはイベントチャンネル（または`EVENT_RESULTS_CHANNEL_ID`。`off`で無効）に投稿します。内容はメダル付きの順位、各Solaris賞金の支払済み・未払いの表示、出席状況、スタッフのメモ、上位3人の表彰台画像、写真付きの結果ページを開く**See the results**ボタンです。結果の変更や賞金の支払いがあると投稿は編集され、削除された場合は再投稿されます。誰もメンションされません。`DATABASE_URL`とダッシュボード2.1.1（`GET /api/v1/bot/events/results`）が必要です。
- コミュニティ投票（#104）。スタッフは`/poll create`で投票を実施できます。回答は2～10個、終了時刻は最大30日先まで、投票に必要なロールも任意で指定できます。メンバーは1人1票で、締め切りまで変更できます。投稿には途中経過が表示され、締め切り時にボットが勝者を投稿します。結果はダッシュボードのCommunity eventsページにも表示されます（ダッシュボード2.1.1の`POST /api/v1/bot/polls`が必要）。`DATABASE_URL`が必要です。
- 言語の選択（#115）。`/language`で、Discordの設定にかかわらずArrakis Controlが応答する言語を設定するか、**Automatic**で再びDiscordに合わせます。この選択はダッシュボードの**Language**メニューと共有されるため、どちらで選んでも両方が変わり、返信、翻訳、DMに使われます。ダッシュボード2.1.1（`POST /api/v1/bot/language`、`GET /api/v1/bot/languages`）が必要です。
- 現在地の確認（#113）。`/whereami`は、自分のキャラクターの現在地（最寄りの地名（Hagga BasinまたはPolar Sinkの地域、PvPまたはPvEのDeep Desertセクター、またはソーシャルハブ）、マップ、座標、ダッシュボードのライブマップへのリンク）を非公開で表示します。オンライン中またはログアウト後15分間のみ使え、対象は自分の連携キャラクターだけです。ダッシュボード2.1.1（`GET /api/v1/bot/whereami`）が必要です。
- プレイリストの取り込み（#111）。`/music playlist import link:`で、Spotify、Apple Music、Deezer、SoundCloud、Bandcamp、YouTubeのプレイリストやアルバム全体を、あなた自身のリクエストとして一度に最大200曲までキューに追加できます。追加前に、SpotifyとApple Musicの各曲に再生可能な音源があるかを確認し、見つからない曲は追加せずに一覧表示します。キュー上限を超えた曲は件数が示されます。詳しくは[guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md#importing-a-playlist)をご覧ください。
- グループ募集（#51）。`/lfg`は、ダンジョン、PvP、Deep Desert遠征、スパイス採集のグループを、募集人数、任意のロールメンション、参加・退出・締め切りボタン付きで投稿します。投稿には参加者が表示され、満員になる（グループに一度だけメンション）か時間切れになると締め切られます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#find-a-group-lfg)をご覧ください。
- プレゼント企画の参加条件と当選者1人の再抽選（#89）。`/giveaway start`は`require_linked`、`min_level`、`required_role`を指定でき、投稿に**Who can enter**として表示されます。条件を満たさないメンバーには不足している条件が非公開で伝えられ、レベルや連携を今は確認できないメンバーは、参加させずに再試行をお願いします。`/giveaway reroll id: winner:@member`はその当選者だけを入れ替え、他の当選者は維持します。すべての再抽選は、スタッフ、入れ替えられた当選者、新しい当選者とともに新しい`bot_giveaway_rerolls`テーブルに記録され、入れ替えられた当選者は二度と抽選されません。新しい列とテーブルは起動時に作成されます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#giveaway-entry-rules-and-rerolls)をご覧ください。
- 分隊用ボイスルームのテンプレート（#102）。サーバー管理権限を持つスタッフは、ボイスチャンネルを選んで`/voice templates action:Add or change channel: name: players:`を実行し、Duo (2)、Squad (4)、Raid (10)などのテンプレートにできます。参加したメンバーには、テンプレート名と人数上限が設定済みの一時ルームが作られます。他のルームと同様に空になると閉じ、Reset Settingsでテンプレートの名前と上限に戻ります。サーバーごとに最大10件で、ボイスパネルの**Or pick a squad size**に一覧表示されます。先に`/voice setup`が必要です。詳しくは[guides/voice-rooms.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/voice-rooms.md#squad-room-templates)をご覧ください。
- クイックスタートボタン付きのウェルカムDM（#101）。新規メンバーには本人の言語（ダッシュボードの言語、なければ直近のDiscordの言語、なければサーバーの言語）で、**Link your character**、**Pick your roles**、**Start here**ボタン付きのDMが届きます。**Don't send welcome DMs to this account again**を押すと、そのアカウントには今後ずっと送られなくなり（再参加するサブアカウントにも送られません）、同じDMから取り消せます。ボット、レイドモードで保留中のメンバーには送られず、1日に2回送ることもありません。`DATABASE_URL`が必要です（新しい`bot_welcome_dms`テーブル、起動時に作成）。`WELCOME_DM=off`で無効にできます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#welcome-dm)をご覧ください。
- 監視用のボット指標（#95）。1分ごとのダッシュボードへのチェックインに、ボット起動以降に実行されたコマンド数とコマンドエラー数（合計のみ）も含まれるようになりました。ダッシュボード2.1.1は、直近24時間のコマンド、エラー、ゲートウェイping、メモリをService statusページに表示し、`/api/metrics`（`METRICS_TOKEN`で保護）からPrometheusに提供します。ボットは引き続きポートを開きません。2.1.1より古いダッシュボードは合計値を拒否するため、ボットはそれを一度記録して、合計値なしでチェックインします。先にダッシュボードを更新してください。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#bot-metrics-for-monitoring)をご覧ください。
- `/server status`にプレイヤー数グラフ（#90）。ステータスカードに、過去7日間の1時間ごとのオンラインプレイヤー数のグラフ、週のピークと平均、メンバーごとのタイムゾーンでの最も混雑する3つの時間帯が表示されるようになりました。数値はダッシュボードのプレイヤーサンプルから取得するため、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、ダッシュボード2.1.1が必要です。ない場合は従来どおりの表示になります。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#server-status-player-chart)をご覧ください。
- ゲームチャットでの嵐、Deep Desertリセット、再起動の警告（#92）。ゲームチャットブリッジがオンの場合、嵐と再起動のすべての通知が、Discordの通知と同時に、ブリッジされた各マップのゲームチャットにも一度だけ流れます。`GAME_CHAT_WARNINGS`で各種類（`storm`、`wipe`、`reboot`）のオン・オフを設定します。空欄は3種類すべてを送信し、`off`は何も送りません。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#game-chat-warnings)をご覧ください。
- ハニーポットチャンネル名のローテーション。罠チャンネルは8時間ごとに`🍯・spice-lounge`のようなランダムな名前に変更されるため、スパムツールが名前で覚えることができません。名前変更は決まった時刻（既定はUTCの0:00、08:00、16:00）に行われ、保存領域なしで再起動後も継続します。変わるのは名前だけで、トピック、権限、位置は変更されません。`HONEYPOT_RENAME_HOURS`（0～168、既定8。0で名前を固定）を設定してください。罠チャンネルのチャンネル管理権限が必要です。詳しくは[guides/honeypot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/honeypot.md#options)をご覧ください。

## [2.1.0] - 2026-12-15

### 変更

- チャットボットはまずサーバールールから回答します (#83)。このサーバーのルール、設定、倍率に関する質問には、一般的なゲーム知識より先に、サーバー独自のルールブック（ダッシュボードのもの、または内蔵ルール）と現在の設定をもとに回答します。ルールは番号付きで一字一句そのまま引用され、設定は現在の値と公式のデフォルト値を表示し、ダッシュボードで保存した変更はリリースなしで5分以内に反映されます。[guides/chatbot.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/chatbot.md#server-rules-and-settings-first) を参照してください。
- ボットのすべての画像に説明を追加しました (#84)。ボットが投稿するすべての画像にスクリーンリーダー向けの代替テキストが付き、グラフやマップには表示している数値も含まれます。オンラインプレイヤーのグラフはピーク・平均・最新の人数、スパイスマップはフィールドの数・サイズ・セクター、`/server usage` は各リソースの最新値とピーク値です。これまで説明がなかったリリースバナーやリンクプレビュー内の画像にも説明が付きました。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#image-descriptions) を参照してください。
- ゲーム内チャットで Discord のメッセージが読みやすくなりました (#82)。Discord からゲームに中継されるメッセージに、生の ID やマークアップが表示されなくなりました。カスタム絵文字は `:name:` として表示され、メンションは表示名、チャンネル名、ロール名で表示され、リンクはサイト名に短縮され、Discord のタイムスタンプは UTC 時刻になり、書式記号は削除されます。テキストなしで投稿された画像、ファイル、スタンプは、スキップされずに `[image]`、`[file]`、`[sticker: name]` としてゲームに届きます。[guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md) を参照してください。
- サーバーワイプ後に Discord チャットをゲームに復活させる方法。ゲームサーバーのワイプや再インストールでブリッジのチャットペルソナがゲームデータベースから削除されると、ゲームのチャットは引き続き Discord に届きますが、Discord のメッセージはゲーム内に表示されなくなります。しかも RabbitMQ はすべての送信を確認し続けるため、ボット側では何も問題がないように見えます。RabbitMQ ガイドに **Persona missing after a server wipe** セクションが追加され、この状態の確認方法とサーバーの新しい ID の調べ方を説明しています。また `guides/sql/restore-chat-persona.sql` も追加されました。これはペルソナを元の ID のまま復元するため、RabbitMQ ユーザーとボットの設定はそのままで済みます。このスクリプトは全部変更するか何も変更しないかのどちらかで、最後にゲーム自体の検索でペルソナが見つからなければ自動で元に戻します。ボットのコードや設定は変更されていません。[guides/rabbitmq-discord.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/rabbitmq-discord.md#persona-missing-after-a-server-wipe) を参照してください。
- すべてのコマンドとボタンをリリース前にテストするようになりました (#62)。新しいテストは、すべてのスラッシュコマンド（各サブコマンドを含む）、両方の Apps コマンド、すべてのボタンとメニューを、Discord の代役を使って実際のボットに送り、応答がない、エラーが発生する、拒否される、のいずれかがあれば失敗します。テストケースは各コマンドの登録情報から生成されるため、新しいコマンドも自動的に対象になります。単独で実行するには `npm run build && npm run smoke:interactions` を使います。
- プレイヤー連携やチケットが未設定の場合に、わかりやすいメッセージを表示します。連携パネルの **Link**、**Unlink**、**キャラクターを切り替え** ボタン（および連携、コード、設計図のフォーム）は、Discord Adapter が未設定の場合、これまでは汎用エラーカードで失敗し、ダッシュボードでボットのエラーとして数えられていました。今後はキャラクター連携が利用できないことと、スタッフに知らせるよう案内します。チケットの **Close** ボタンも、チケットの保存先（`DATABASE_URL`）がない場合は同様です。新しいインタラクションテストで見つかりました。
- 起動時のメモリを削減しました (#61)。スペイン語、イタリア語、日本語、韓国語、ポーランド語、ポルトガル語、ロシア語、トルコ語、中国語の翻訳は、その言語が初めて使われるときに読み込まれ、同梱の管理者向けゲームカタログ（アイテム、スキル、乗り物、ジャーニーなど約 2 MB）は、管理者コマンドや名前検索で初めて必要になったときに読み込まれるようになりました。すべてのコマンドを読み込んだテスト起動では、ボットの JavaScript ヒープが 42.1 MB から 36.1 MB（約 14% 減）に、常駐メモリが約 154 MB から 145 MB になりました（各 6 回の平均）。英語、ドイツ語、フランス語しか使わないサーバーでは、他のカタログは一切読み込まれません。返信内容は変わりません。19,520 件のテストフレーズすべてが、どの言語でも同じように翻訳されます。Wiki のスナップショットとフォーラムガイドは、以前から初めて必要になったときにのみ読み込まれていました。
- 再起動後の音楽再生 (#60)。アップデートや再起動の後、音楽プレイヤーはこれまでもチャンネルに再参加し、保存した曲を保存した位置から残りのキューと一緒に再開していました。今後はまず音楽チャンネルに誰がいるかを確認します。ボットの停止中に退出したメンバーが追加した曲は削除され（稼働中の退出と同じルール）、保存された曲を追加した人が誰もいなければ、何も再開せず、保存されたキューは消去されます。[guides/music.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/music.md) を参照してください。

## [2.0.34] - 2026-12-15

### Added

- オンライン復帰通知。オフライン通知の後、アカウントが戻ると、ボットは「**name** (@name) is back online after 1h 5m offline (since 9:12 PM).」のように、オフラインだった時間を含む2通目のDMを送るようになりました。退席中と取り込み中はオンライン扱いです。その期間についてオフラインDMが送られた場合にのみ送信されるため、短い切断では何も送られません。既定でオンです。オフラインDMだけにするには新しい`PRESENCE_ALERT_BACK_ONLINE=false`を設定してください。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)をご覧ください。

## [2.0.33] - 2026-12-15

### Added

- オフライン通知。`PRESENCE_ALERT_USER_IDS`に1つ以上のDiscordユーザーIDを設定すると、そのアカウントがオフラインになったときに「**name** (@name) went offline 2 minutes ago.」のようなDMを送ります。まず`PRESENCE_ALERT_OFFLINE_MINUTES`（既定2）の間オフラインが続く必要があるため、すぐに再接続した場合は何も送られず、オフライン期間ごとにDMは1通です。`PRESENCE_ALERT_DM_USER_IDS`で受取人を選びます。空欄の場合は監視対象のアカウント自身に送ります。`DISCORD_PRESENCE_INTENT=true`が必要です（ない場合、ボットは起動時に警告して何も送りません）。Discordは不可視のメンバーをオフラインとして表示するため、不可視にした場合もDMが送られます。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md#offline-alerts)をご覧ください。

### Fixed

- eggの更新でPterodactylにサインインできない場合の理由を明確化しました。パネルの管理画面経由の自動egg更新では、何が起きても「the panel refused the admin sign-in (500); check the admin user and password」と記録されていました。500はパスワードの誤りではなくパネル側の失敗です。Pterodactyl 1.xはreCAPTCHAが有効なとき（既定で有効）にこの応答を返します。アップデーターはサインインページを読み取り、reCAPTCHAが有効な場合はパスワードを送る前に停止して、Admin → Settings → Advancedで無効にするよう案内します。その他の失敗も実際の原因で示されます：ユーザー名またはパスワードの誤り、セッションの拒否、レート制限、パネルのサーバーエラー（パネルのエラー種別付き。これはパスワードとは無関係です）。詳しくは[guides/automatic-updates.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/automatic-updates.md)をご覧ください。

## [2.0.32] - 2026-12-14

### Added

- ダッシュボードと共有するリクエストID。ボットからダッシュボードへのすべての呼び出しに固有のリクエストID（`X-Request-ID`、例：`bot-3f2a9c1e-…`）が付くようになり、ダッシュボードはこれを保持して記録するため、1つの失敗を両方のコンソールで追跡できます。呼び出しが失敗すると、本番環境でもボットのログ行にIDが記載され、`/server event-attendance`、`/bank`、`/bounty`、イベント参加ボタン、拠点インポートの非公開エラー返信の末尾には、スタッフが検索できる小さな「Request id」行が付きます。ダッシュボード自身が理由を説明する拒否は変わりません。新しい設定は不要で、すべてのダッシュボードのバージョンで動作します（古いものはヘッダーを無視します）。詳しくは[guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md#tracing-a-dashboard-call)をご覧ください。
- ダッシュボードのルールブックからのルール表示。ルールチャンネルの投稿は、管理者がダッシュボードの新しい**Admin → Rule book**ページ（ダッシュボード2.0.43）で編集するルールブックから作成されるようになりました：序文、番号付きの各節とルール、処分の手順、即時永久BANとなる違反、締めの言葉。ダッシュボードで保存すると約15秒以内にDiscordに反映され、ボットは5分ごとにも確認します。テキストが変わった部分だけが編集され、ルールブックが短くなって不要になった部分は削除されます。ルールブックが初めて保存されるまで、または古いダッシュボードの場合は、ボットは内蔵ルールを投稿し続けます。
- ルール変更のお知らせ。管理者が**Post a change notice**を付けてルールブックを保存すると、ボットはルールの下に、要約と変更されたルール番号（「Changed rule 3.2」など）を含む「Rules updated」メッセージを、誰にもメンションせずに1件投稿し、以前のお知らせは削除します。

- ダッシュボードのお知らせのリンクボタン。ダッシュボードの**Discord bot**ページで作成するお知らせに、最大5つのリンクボタン（それぞれ独自の文字と`https://`リンク）を付けられるようになりました。ボットは本文内の生のリンクの代わりに、お知らせ本文の下に1列のクリック可能なボタンとして投稿します。ボタンのないお知らせは従来どおりです。ダッシュボード2.0.43が必要で、新しい設定はありません。詳しくは[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md)をご覧ください。

- ダッシュボードのお知らせの翻訳ボタン。ダッシュボードの**Discord bot**ページから送るお知らせの末尾に、**Translate**ボタンが付くようになりました。押したメンバーには、ボット自身のAIモデル（`CHATBOT_AI`）が自分のDiscordの言語に翻訳したお知らせが非公開で届きます。翻訳は言語ごとに保存されるため、何人が押してもモデルの処理は言語ごとに一度だけです。モデルがない場合は、代わりにGoogle翻訳のリンクが届きます。スタッフはダッシュボードの新しいチェックボックスでボタンを外せます（ダッシュボード2.0.43）。古いダッシュボードからのお知らせにはボタンが付きます。新しい設定はありません。

- プレゼント企画の予約。`/giveaway start`に新しい`starts:`オプションが追加され、12月18日から24日まで1日1件のクリスマスプレゼント週間のように、事前に企画を設定できます。`2d`のような遅延時間、または`12-18 6pm`のような東部時間の日時を、最大60日先まで指定できます。ボットは開始から30秒以内に各企画を投稿し、そこから`duration:`の期間実施して、通常どおりプレゼント企画チャンネルで当選者を発表します。`/giveaway list`は予約中の企画を開始時刻とともに表示し、`/giveaway end`は未投稿の企画をキャンセルします。2つの新しい列は起動時に追加されます。新しい設定はありません。

- 最後のアドベントの扉のリマインダー。12月24日、ボットはアドベントの扉を1つでも開けたメンバー全員にDMを送ります。最後の扉は東部時間の午前0時に開くことを、本人の時刻と言語で、カレンダーへのリンクとともに知らせます。受取人はダッシュボードが決め（メンバーはカレンダーの下で無効にできます）、ボットは各自に一度だけ送ります。ダッシュボード2.0.43が必要で、新しい設定はありません。

- `/moderation unban`。BAN解除がBANと同じ方法になりました。スタッフがメンバーを選ぶ（またはユーザーIDを貼り付ける）と、ボットはDiscordのBANと連携キャラクターのゲーム内BANをまとめて解除します。ゲーム内BANを先に解除するため、Discordの監査ログのBAN解除理由の末尾にはゲーム内で起きたこと（「game ban lifted (player 42)」など）が記載され、ダッシュボードは他のBAN解除と同様にメンバーの履歴に表示します。連携キャラクターのないメンバーはDiscordのBANのみ解除されます。Consoleが拒否した場合もDiscordの解除は実行され、スタッフには`/player actions unban`を実行するよう案内されます。新しい設定はありません。

- 嵐のカウントダウン統計カウンター。`STAT_COUNTERS`に`storm`を追加すると、次のコリオリの嵐までをカウントダウンするロックされたボイスチャンネルが作られます（「🌪️ Storm in 2d 5h」など。Communinetの警告が出ると⚠️）。嵐が発生するとDeep Desertのリセットまでをカウントダウンし（「🔴 Deep Desert wipe in 3h 20m」）、その後6時間は「🟢 Deep Desert reset」と表示します。`/storm`と同じタイミング（ゲームコンソールの周期、なければ`STORM_FALLBACK_SCHEDULE`）を使います。1日を超える場合は時間単位、1日未満は10分刻みなので、Discordの名前変更制限内に収まります。

- 取引相場パネルの価格変動。出品数上位10アイテムに、最安の売値が昨日（東部時間の前日の最後の値）からどれだけSolari変動したかを▲または▼で表示するようになりました。昨日の価格がないアイテムや価格が同じアイテムには矢印が出ません。ボットは起動時に作成される新しい`bot_trade_prices`テーブルに8日分の日次価格を保持します。`DATABASE_URL`がない場合は稼働中のみ記憶します。新しい設定はありません。

- スパイス通知の静音時間。`SPICE_ALERT_QUIET_HOURS`（東部時間、例：`23:00-07:00`）を設定すると、夜間はスパイスフィールドのメンションが止まります。静音時間が終わると、夜の間に出現したフィールドのセクター、サイズ、マップをまとめた投稿を、メンションなしで1件送ります。空欄の場合は時間を問わずメンションします。

- 期限付きの固定メモ。`/sticky set`に任意の`ends:`オプションが追加されました（`3d`のような遅延時間、または`12-31 6pm`のような東部時間の日時、最大1年先まで）。その時刻にボットはメモを削除し、最後のコピーも消します。ボット停止中に期限が切れたメモは次回起動時に削除されます。`ends:never`で期限を解除し、`/sticky list`で各メモの期限を表示します。新しい`ends_at`列は起動時に追加されます。新しい設定はありません。

- パッチノートスレッドのタグ。更新情報のフォーラムチャンネルで、パッチノートスレッドに、**Patch notes**や**Test client**に加えて、更新のタイトルから選ばれる**Hotfix**、**Update**、**Chapter**のタグが付くようになり、メンバーが絞り込めます。ボットはタグを作成し（チャンネル管理権限）、次回起動時に以前投稿したスレッドにもタグを付けます。スタッフが追加したタグは維持されます。新しい設定はありません。

- 起動ごとの重複スレッドチェック。起動から約10分後、ボットはコントロールパネルの**Duplicate Threads**ボタンと同じ方法で、自動的に重複スレッドを探します。見つかった場合はボット管理チャンネルに**Review duplicates**ボタン付きの要約を1件投稿します。スタッフが**Remove N duplicates**を押すまで何も削除されません。見つからない場合は何も投稿しません。`BOT_CONTROL_CHANNEL_ID`が必要で、新しい設定はありません。

- Ko-fi支援者向けのサポーターロール。`KOFI_SUPPORTER_ROLE_ID`を設定すると、DiscordアカウントをKo-fiに連携し、支払いを公開にしてサーバーを支援したメンバーにそのロールが付与され、お礼のDMが届きます。DMには**Remove supporter role**ボタンがあり、押すとロールが外れて、ボットは二度と付与しません。非公開の支払いやテスト支払いでは付与されません。新しい`bot_supporter_role_optouts`テーブルは起動時に追加されます。そのロールより上位の位置でロール管理権限が必要です。

- 週間まとめに銀行と賞金首。週間結果チャンネル（`WEEKLY_RECAP_CHANNEL_ID`）に**Weekly bank and bounties**投稿も届きます：先週の預け入れと引き出し、それらで動いたおおよそのSolari額、最大の単一の預け入れと引き出し、達成・支払いされた賞金首。金額は1.5Mのように丸められ、名前は出ません。ダッシュボードの銀行が有効な場合のみです（ダッシュボード2.0.43）。新しい設定はありません。

### Changed

- ボットAPIの契約がすべてのプルリクエストで検証されるようになりました。新しいBot API Contractワークフローは、すべてのプルリクエストと`main`へのプッシュで、ボットのダッシュボードAPI契約テストとダッシュボード側の契約テストを、`tests/fixtures/bot-api/`の共有サンプルに対して実行します。ダッシュボードは`main`ブランチ、または同じサンプルを含むオープン中のダッシュボードのプルリクエストの先頭でテストされるため、ダッシュボードが対応できないボットのルートのリクエストや応答の変更は、ダッシュボードだけでなくボット側でも失敗するようになりました。両テストは約1分で終わります。このチェックは必須チェックに含まれないため、ダッシュボードのリポジトリで保留中の変更が無関係なボットのプルリクエストを止めることはありません。設定の変更はありません。

### Fixed

- ゲームガイドのヘッダーが再び素のYAMLになりました。コロンを含むタイトル（「Early and midgame build (Hagga Basin): melee and ranged setups」など）は引用符で囲み、複数の出典を持つガイドは一覧にしたため、エディターやドキュメントサイトは修正なしでヘッダーを読めます。ボットは新旧両方の形式を読み、再投稿は行わず、テストがすべてのガイドのヘッダーを検証するようになりました。
- ハウツーガイドは、2.0.31で廃止された**Verify**ボタンを押してcaptchaを解くようメンバーに案内しなくなりました。_Start here_は参加時（またはDiscordのルール画面への同意時）にアクセスが自動で付与されると案内し、_Sign in to the dashboard_はロールがない場合の対処を説明し、早見表からはVerifyボタンを削除しました。ボットは次回起動時に3件のガイド投稿を編集します。

## [2.0.31] - 2026-12-14

### 追加

- スレッドとメッセージのリンクのプレビュー。このサーバーのスレッドへのリンクが投稿されると、ボットはそのスレッドを説明するカードで返信します。名前、チャンネル、作成者、タグ、最初の画像付きの最初の投稿、メッセージ数とメンバー数、**Open thread** ボタンです。スタッフがこのサーバーのメッセージへのリンクを投稿すると、ボットはそのメッセージを作成者、時刻、本文、画像、**Jump to message** ボタン付きのパネルとして再投稿します。プレビューは、チャンネルを見られる全員がリンク先のスレッドやメッセージをすでに読める場合にだけ表示されるため、スタッフ専用の文章が公開チャンネルに漏れることはなく、返信がメンションすることもありません。`LINK_PREVIEW_THREADS`（既定値 `everyone`）と `LINK_PREVIEW_MESSAGES`（既定値 `staff`）でそれぞれを誰が使えるかを選べます（`everyone`、`staff`、`owner`、`off`）。Pterodactyl の egg には両方の設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 重複スレッドの整理。ボットのコントロールセンターに新しい **Duplicate Threads** ボタンが加わりました。ボットが同じチャンネルに 2 回投稿したスレッド（パッチノートのスレッドやガイドの投稿など）を見つけ、何も変更せずに非公開で一覧表示します。元のスレッドと、機能が自分のものとして保存したスレッドは常に残ります。続いて **Remove N duplicates** ボタンが、ボット以外に誰も書き込みやリアクションをしていないコピーだけを削除します。メンバーが使ったコピーは、スタッフが手作業で対応できるよう一覧に表示されます。オーナーと Owner ロールのみ使え、押すたびにアクティビティログに記録されます。
- ダッシュボードからデータベースを閲覧。ダッシュボードのオーナーは、ダッシュボードの新しい **Owner > Database** ページでボットの PostgreSQL テーブルを見られるようになりました。各テーブルのサイズと列、そして行をページごとに、任意の列で並べ替え、テキストで絞り込んで表示できます。ボットは各リクエストをダッシュボードから取得し、数秒以内に自分のデータベースから読み取り専用で応答するため、ダッシュボードが PostgreSQL に接続することはなく、ボットはこれまでどおりポートを開きません。パスワード、トークン、その他の秘密の列は送信されません。`DATABASE_URL`、`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.40 が必要です。新しい設定はありません。[guides/database-viewer.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/database-viewer.md) を参照してください。
- ダッシュボードからモジュールを一時停止。管理者はダッシュボードの新しい **Discord bot** ページで、チャットボット、チケットヘルパー、コミュニティ XP、提案アシスタント、音楽リクエストチャンネル、ハニーポットを、ボットを再起動せずに一時停止または再開できるようになりました。ボットは 15 秒ごとに変更を確認するので、スイッチはその時間内に反映されます。最後のスイッチの状態はデータベースに記憶されるため、ダッシュボードが落ちている間に再起動しても保たれます。一時停止したモジュールは設定とデータを保ち、スラッシュコマンドは引き続き動作します。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.40 が必要です。古いダッシュボードでは、すべてのモジュールがこれまでどおり動作します。
- ダッシュボードからパネル、お知らせ、チャンネル設定。ダッシュボードの **Discord bot** ページで、ボットの任意のパネル（またはすべて）の更新、テキストチャンネルやアナウンスチャンネルへの任意のロールメンション付きパネルとしてのお知らせ投稿、ボットの再起動（オーナーのみ）、そしてチャンネルとロールの選択によるボットの投稿先と使用ロールの変更ができるようになりました。最初のシャードが各ジョブを 15 秒以内に受け取り、1 回だけ実行して結果を報告します。お知らせはスタッフが選んだロールだけにメンションします。チャンネルとロールの選択はボットのデータベースに保存され、次回の起動時に環境変数の値を置き換えます。環境変数は既定値のままで、ページの **Default** でそこに戻ります。スタッフロール、ボットのコントロールチャンネル、監査チャンネルは環境変数でのみ変更でき、どのロール設定もモデレーターや管理者の権限を持つロールを指すことはできません。ボットは起動の 1 分後と 5 分ごとに、チャンネル、ロール、パネルの一覧（名前と ID のみ）をダッシュボードに送ります。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、設定用の `DATABASE_URL` とダッシュボード 2.0.40 が必要です。
- 利用規約とプライバシーポリシー。ボットの規約とプライバシーポリシーは、ダッシュボード（ダッシュボード 2.0.40）の `/terms` と `/privacy-policy` に置かれるようになりました。ボットとダッシュボードが実際に保存しているもの、つまりメッセージログ、チャットボットが学ぶ内容と `/chat optout`、レベル、チケット、応募、通報、その他の機能に基づいて書かれています。`DASHBOARD_URL` が設定されていれば、`/info` は新しい **Legal** セクションに両方のリンクを表示します。ボットの Discord アプリ紹介ページに表示するには、Discord Developer Portal の **General Information** で 2 つのアドレスを設定してください。[guides/legal.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/legal.md) を参照してください。
- サーバー設定パネル。`SERVER_SETTINGS_CHANNEL_ID` を設定すると、ボットはそこに接続方法、PvP のルール、サーバーのレート、Mod についての 1 行をまとめた投稿を 1 つ保ちます。PvP モード、サーバーブラウザーでの名前、レート（倍率、レート、収量にあたるすべてのライブ設定と、その横のゲームの既定値）はダッシュボードのライブサーバー設定から、その他の設定はサーバー情報パネルから、再起動と Deep Desert ワイプの時刻は `REBOOT_SCHEDULE` と `REBOOT_WIPE_DAY` から取るため、何も二重に入力する必要はありません。`SERVER_SETTINGS_SERVER_NAME`、`SERVER_SETTINGS_CONNECT_NOTE`（パスワードのヒントなど）、`SERVER_SETTINGS_MODS_NOTE` でオーナー自身の言葉を加えられます。サーバー情報パネルと一緒に 5 分ごとに更新され、何かが変わったときだけ編集されます。Pterodactyl の egg には新しい設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 取引レートパネル。`TRADE_RATES_CHANNEL_ID` を設定すると、ボットはそこにライブの投稿を 1 つ保ちます。CHOAM Exchange の有効な出品数、販売中のアイテム数と買い取り率、最も多く出品されている 10 個のアイテムとその最安値、在庫、買い取り価格、そしてそれ以外のものを `/market` と `/market-history` で価格確認する方法です。`TRADE_RATES_REFRESH_MINUTES`（既定値 15）ごとに `/market` と同じ読み取り専用の Console 呼び出しで市場を読み、価格が変わったときだけ投稿を編集します。Pterodactyl の egg には新しい設定があります。
- Ko-fi のお礼投稿。ダッシュボード 2.0.40 が Ko-fi の webhook を受け取るため、ボットは Ko-fi の支援者全員に約 1 分以内に Discord でお礼をします。名前（Ko-fi で Discord を連携していれば、通知なしのメンション）、金額、内容（チップ、ティア付きの新規または更新のメンバーシップ、コミッション、ショップの注文）、メッセージ、そして寄付リンク付きの今月の合計です。非公開の支払いはメッセージなしで匿名でお礼し、Ko-fi のテスト支払いはテストとして表示します。投稿は `DONATION_ANNOUNCE_CHANNEL_ID`、空の場合は寄付パネルのチャンネルに送られます（`off` でオフ）。各支払いは再起動をまたいでも 1 回だけ投稿されます。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`、`DATABASE_URL` が必要です。Pterodactyl の egg には設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 固定メモ。スタッフは新しい `/sticky` コマンド（メッセージの管理）で、任意のテキストチャンネルの一番下に短いメモを保てます。メンバーがそこに書き込むと、ボットはメモを一番下に投稿し直して古いコピーを削除します。`/sticky set` はよくあるチャンネル（general、introductions、in-game chat、off-topic、bot commands、Deep Desert、PvP、PvE、faction talk、guild politics、alliances、war room、community events）向けの用意された文章か、自分の文章を受け付け、`{#channel-name}` で名前からチャンネルにリンクできます。スパムや Discord のレート制限を避けるため、メモが移動するのは一定数のメンバーのメッセージの後（既定は 4、`after` で変更）、チャンネルが静かになってから、そしてチャンネルごとに最大 1 分に 1 回です。ボットと中継されたゲームチャットは数えません。`/sticky setup` は名前が該当するすべてのチャンネル（例: `💬・general` や `🏜️・deep-desert`）に用意されたメモを一度に置き、`/sticky remove`、`/sticky list`、`/sticky refresh` で管理します。`DATABASE_URL` が必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- BAN がゲームサーバーにも届きます。`/moderation ban` は、コミュニティのルールどおり、メンバーがリンクした Dune: Awakening のキャラクターもゲームサーバーで BAN するようになりました。Discord で BAN する前にプレイヤーリンクでキャラクターを調べ、Discord で BAN し、その後ゲームサーバーのアカウント BAN を 1 回送ります。結果のカードには、BAN したキャラクター、メンバーにリンクしたキャラクターがなかったこと、またはゲームの BAN を送れなかった場合はスタッフが完了させるために実行できる `/ban-player` コマンドが表示されます。Discord の BAN はどちらの場合も有効です。BAN の解除はこれまでどおり別々に行います（Discord 自身の解除と `/unban-player`）。

### 変更

- メンバーは自動で認証されます。「Verify Your Membership」のキャプチャパネルはなくなりました。全員が参加するとすぐ、またはサーバーが Discord のルール画面を使っている場合はそれに同意するとすぐ、認証済みロール（`VERIFIED_MEMBER_ROLE_ID`）を受け取ります。起動時には、ボタンを押していなかった既存のメンバーにもロールを付与し、`VERIFY_CHANNEL_ID` から古いキャプチャパネルを削除します。ボットには **ロールの管理** と認証済みロールより上のロールが必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- マップ付きのスパイス通知。新しいスパイスフィールドの通知は、Deep Desert の画像付きのカードになりました。新しいフィールドがあるすべてのセクターがマップ全体で光り、その横に最も豊かなセクターと周辺の拡大図が並びます。カードにはセクター、フィールドの大きさ、PvP と PvE のどちらのゾーンか、フィールドが見つかった時刻が表示され、同時に複数が出現した場合はすべての新しいフィールドを一覧にし、`DASHBOARD_URL` が設定されていればダッシュボードの Deep Desert マップへの **Live map** ボタンを追加します。ボットはスパイス通知チャンネルでファイルを添付の権限が必要になりました。
- 充実した嵐と再起動の警告。Coriolis の嵐とサーバー再起動の通知は、バナー、カウントダウン付きの完全な日時、Deep Desert のワイプ時刻、来る前にやること、通知ボタンを備えたカードになりました。火曜日のワイプ再起動には嵐のアートワークと赤いカードが使われます。
- 古い警告はカウントを止めます。嵐が到着したり再起動が終わったりすると、ボットは警告を固定の時刻付きの過去形に書き換えます（「The Coriolis storm arrived Sunday, December 6, 11:00 PM」）。そのため 1 週間前の警告が「7 日前に到着」のように読めることはなくなりました。以前のバージョンのプレーンテキストの警告も、次回の起動時に同じように修正されます。
- 統計カウンターはボットを数えません。`members`、`goal`、`online` のカウンターは人だけを数えるようになりました。ボットは起動後にサーバーのメンバー一覧を一度読み、参加と退出のイベントで最新に保ちます。
- メンバー目標の進捗バー。`goal` カウンターはサーバーが目標にどれだけ近いかを表示します。例: 「📈 ▰▰▰▰▰▰▰▰▰▱ 2 members until 50」。バーは 10 区切りで目標に達したときにだけ満たされるため、名前の変更回数はあまり増えません。
- オンライン、退席中、取り込み中、オフライン。新しい `DISCORD_PRESENCE_INTENT=true` を使うと、`online` カウンターは 1 つの合計ではなく「🟢 8 · 🌙 1 · ⛔ 1 · ⚫ 30」を表示します。設定する前に Discord Developer Portal で **Presence Intent** をオンにしてください。そうしないと Discord がボットのログインを拒否します。既定ではオフで、Pterodactyl の egg には設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- より大きく最新の FAQ。FAQ は、最近のリリースでボットと Web サイトに加わった内容を扱うようになりました。再起動と Deep Desert ワイプの時刻と通知ボタン、アカウントをリンクする理由、プレイヤー設定とその変更通知、プレイヤーバンクと賞金首、`/market` と `/market-history`、ランキングと週間レース、レベルと実績、イベント報酬、プレイヤー通報、Translate、`/chat` などの便利なコマンドです。新しいサーバー設定と取引レートのチャンネルにリンクします。Discord のメッセージ 1 つに収まらなくなったため 3 つの投稿になりました。既存の投稿はその場で編集され、残りの 2 つは次回の起動時またはパネル更新時にその下に追加されます。チャットボットも新しいセクションから回答します。
- 分かりやすくなったサーバー情報パネル。画面を埋めていた約 3,000 文字の 1 行の Landsraad 設定は、ワンクリックスクリプト（今も自動で追加してくれます）の横に、コピー用の `crimson-skies-landsraad.ini` ファイルとして置かれるようになりました。2 つのメッセージの間に出ていた汎用の「Arrakis Control / Response」バナーはなくなりました。
- 色分けされた設定変更。**Player settings updated** の投稿は、アイコンの一覧ではなく、ファイルとセクションごとにまとめた `diff` ブロックで変更点を表示します。追加する行は緑の `+`、削除する行は赤の `-` です（変更された値は古い行、続いて新しい行を表示）。
- すっきりした寄付パネル。「Support the server」の投稿は、ウェルカムの画像を借りる代わりに専用の温かみのあるバナーを使い、バナーのタイトルを大きな文字で繰り返す代わりに見出しを 1 つにし、任意のメモは小さな文字で、Ko-fi のリンクと **Donate on Ko-fi** ボタンを 1 行に並べます。お礼の言葉は小さなフッターに移りました。すでに投稿されたパネルは、次回の起動時またはパネル更新時にその場で編集されます。
- パネルの画像が増えました。モデレーション（BAN、キック、タイムアウト、一括削除）、`/help`、チケットとチケットのアーカイブ、スタッフ応募の審査、バックアップとシステムの復元、サーバー、プレイヤー、アップデートの操作、プレイヤーリンク、`/userinfo`、`/services`、`/reload`、`/storm`、`/advent`、`/roadmap`、`/changelog`、`/achievements`、Hall of Fame は、汎用の「Arrakis Control / Response」画像の代わりにその機能専用のバナーを表示し、`/advent`、`/roadmap`、`/changelog`、`/achievements` はすべての回答にバナーを表示するようになりました。`data/images/` に 8 つの新しい背景（achievements、advent、giveaway、help、moderation、roadmap、support、updates）が加わりました。
- 詳細なコミュニティルール。ルールチャンネルの投稿は、3 つのメッセージにわたる Crimson Skies の完全なルールブックとして書き直されました。導入と要約版、続いてスタッフが引用できる番号付きルール（「rule 8.2」）を持つ 10 の番号付きセクション（敬意と行動、チャットとコンテンツ、ボイスとイベント、取引とマーケット、ギルドと Landsraad、PvE ゾーン、Deep Desert の PvP、チートとエクスプロイト、アカウントと安全、スタッフ、通報と異議申し立て）、注意から永久 BAN までの処分の段階、即座に永久 BAN となる違反の一覧、異議申し立ての期間です。`DASHBOARD_URL` が設定されていれば利用規約とプライバシーポリシーにもリンクします。古いルールの投稿は 1 つ目のメッセージに書き換えられ、残りの 2 つは次回の起動時またはパネル更新時にその後に投稿されます。以降の起動では、本文が変わったメッセージだけを編集します。文言、処分、異議申し立ての期間は `src/modules/community/rules/rulesCatalog.ts` にあります。
- バナーはカードの中に収まります。これまでカードの上の別の枠にバナーを表示していた応答は、カード自体の一番上にカードの色で表示するようになり、すべてのバナーのタイトル文字が縦方向の中央にそろいました。
- Sapphire Framework 6。ボットは、ES モジュールとしてのみ提供され Node.js 24 を必要とする Sapphire Framework 6.0.0 で動作するようになったため、ボット自体も ES モジュールになりました（`package.json` の `"type": "module"`）。サーバーオーナーにとっては何も変わりません。起動コマンド（`node dist/src/index.js`）、設定、Pterodactyl の egg はそのままで、Node.js 24 はすでに必須でした。フォークを動かしている人は、ローカルの import が `.js` で終わるようになり、`__dirname` が `import.meta.dirname` に置き換わったことに注意してください。

### 修正

- `/moderation purge` が一括削除の後にエラーを報告しなくなりました。返信が通常のチャンネルメッセージだったため、一括削除がほかのメッセージと一緒にそれも削除してしまい、ボットは結果を表示しようとして「Unknown Message」で失敗していました。返信は実行したスタッフだけに見える非公開のものになったので削除されず、概要が期待どおり表示されます。概要を表示できなかった場合も、一括削除の失敗としてログに記録されなくなりました。

## [2.0.30] - 2026-12-13

### 追加

- ロールパネルが自分で組み立てられます。ロールの管理の権限を持つスタッフは、設定を編集したり再起動したりせずに、`/roles add role:<role> group:<name>`（任意の絵文字と説明付き）で任意のロールをパネルに置き、`/roles remove` でロールを外し、`/roles list` でパネルの内容を確認し、`/roles refresh` で作り直せるようになりました。パネルはグループごとに 1 つのメニューを表示し（組み込みの `ROLE_*_ID` ロールは Playstyle、Factions、Notifications のグループのまま）、あるグループでロールを選んでもほかのグループには影響しなくなりました。**My roles** と **Clear all roles** ボタンもあります。メニューには各ロールの現在の Discord 上の名前が表示され、パネルのロールが名前変更や削除されると数秒後にパネルが自動で更新されます。モデレーションや管理の権限を持つロール、スタッフロール、ボットが管理するロール、ボット自身のロールより上のロールは表示されません。Discord からパネルを変更するには `DATABASE_URL` が必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- ずっと大きくなったボットのコントロールパネル。コントロールセンター（`BOT_CONTROL_CHANNEL_ID`）はライブの統計を表示するようになりました。ボットのバージョン、稼働時間、ping、シャード、メンバー、メモリ、イベントループの遅延、データベースの状態、そしてゲームサーバーの状態、人数、CPU、メモリ、ディスク、健全性の問題です。シャード 0 がバナーを再アップロードせずに 5 分ごとに更新し、**Refresh Stats** ですぐに更新できます。新しいボタン: **Diagnostics**、**Community Stats**（チケット、応募、提案、プレゼント企画、レベル、メッセージ、ボイスルーム、リマインダー、ハニーポット）、**Server Status**、**Services**、**Health Check**（スタッフ向けの健全性通知のチェックを今すぐ実行）、**Backups**、**Create Backup**、確認ステップ付きの **Start Server**、**Restart Server**、**Stop Server**、そして **Refresh one panel** メニュー。これまでどおりサーバーオーナーと Owner ロールに限られ、押すたびに確認されます。回答は非公開でアクティビティログに記録されます。ゲームサーバーのボタンは Console が設定されている場合にだけ表示されます。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- 寄付パネル。`DONATION_PANEL_CHANNEL_ID` を設定すると、ボットはそのチャンネルに「Support the Server!」の投稿を 1 つ保ちます。寄付は任意でサーバーの運営を助けることを説明する短いお礼のメモ、Ko-fi のリンク、**Donate on Ko-fi** ボタンです。ほかのパネルと同じく再起動時とオーナーがパネルを更新したときにその場で編集され、二重に投稿されることはなく、`DATABASE_URL` が必要です。`DONATION_URL` でリンク先のページを変更できます（https のみ、既定値 https://ko-fi.com/realxkenny）。Pterodactyl の egg には両方の設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- Import Base パネル。`BASE_IMPORT_PANEL_CHANNEL_ID` を設定すると、メンバーに **Import Base** ボタンが表示されます。拠点のダウンロードや拠点バックアップ（.json）をアップロードすると、リンクしたキャラクターの中に拠点バックアップとして再構築され、ゲーム内の拠点バックアップツールですぐに設置できます。処理はダッシュボードが **Base Backups** ページとまったく同じ方法（同じ学習済みパーツ、ストレージは空で設置、アイテムはコピーしない）で行い、Discord と Web サイトで各メンバーの 1 日 3 回のインポートを共有します。回答はすべて非公開です。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.39 以降が必要です。Pterodactyl の egg には設定があります。

## [2.0.29] - 2026-12-12

### 変更

- ボットのリリースノートは誰もマージしなくてもダッシュボードに公開されます。Dashboard Changelog Sync ワークフローは、これまでどおり公開された各リリースの後に新しいノートを含むダッシュボードのプルリクエストを開き、さらにダッシュボードのチェックを待って、すべてのチェックが通りノートとその 2 つのテストだけを変更している場合に squash マージするようになりました。チェックが失敗するとプルリクエストは人のために開いたままになり、ワークフローを再実行するとまた処理を引き継ぎます。ダッシュボード 2.0.37 では、マージされたノートを約 5 分以内に配信するため、ボットはダッシュボードのリリースを待たずに Discord で告知します。手作業でのマージに戻すには、リポジトリ変数 `DASHBOARD_CHANGELOG_AUTO_MERGE` を `false` にしてください。[guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md) を参照してください。

## [2.0.28] - 2026-12-12

### 追加

- ギルド戦のスコアボード。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` を設定すると、`/leaderboard pvp` とライブの PvP 投稿に、ダッシュボードから今週のギルド対ギルドの順位も表示されます。PvP キル数上位 5 ギルドとそのデス数、K/D、各ギルドのトップファイター、最大の 3 つのライバル関係（2 つのギルド間の双方向のキル数）、先週の上位ギルドです。週間結果チャンネル（`WEEKLY_RECAP_CHANNEL_ID`）には週に 1 回ギルド戦の結果が投稿されます。ダッシュボード 2.0.36 が必要です。古いダッシュボードではギルドのセクションが表示されないだけです。
- Discord のプレイヤーバンク。`/bank balance` はダッシュボードのプレイヤーバンクに預けた Solaris、アイテム、最近の転送を表示し、`/bank withdraw solaris` と `/bank withdraw item` はログアウト中に Solaris やアイテムをキャラクターに移し、次のログイン時に受け取れます。転送はダッシュボードがバンクページと同じルールで行うため、二重に送られることはありません。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とバンクがオンのダッシュボード（ダッシュボード 2.0.36）が必要です。回答は非公開です。
- ボットのリリースノートが自動でダッシュボードに届きます。ボットのリリースが公開されるたびに、新しい Dashboard Changelog Sync ワークフローがダッシュボードのプルリクエストを開きます。ノートをダッシュボードの `docs/changelog/bot.md`（リリース告知が読むファイル）にコピーし、ダッシュボードの Prettier で整形し、新しい `scripts/update-dashboard-changelog-tests.mjs` でダッシュボードの 2 つのボット変更履歴テストを新しいバージョンに更新します。結果はダッシュボード自身のボット変更履歴チェックで確認し、マージは決してせず、すでに同期プルリクエストがあるバージョンは飛ばします。`DASHBOARD_CHANGELOG_TOKEN` リポジトリシークレット（ダッシュボードのリポジトリ用に Contents と Pull requests を読み書きに設定したきめ細かいトークン）が必要です。[guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md) を参照してください。
- 共有のゲームチャットの例。ダッシュボードのコピーとバイト単位で同一の `tests/fixtures/chat-map/` に、正確な `chat.map` メッセージ本文、ブリッジが受け入れるべきまたは拒否すべきメッセージ、そしてダッシュボードがそこから読み取る内容付きの Discord 中継行が入っています。ボットのコーデックと中継行はこれらに対してテストされます。2 つのコピーは `ARRAKIS_DASHBOARD_DIR=../Arrakis-Control-Dashboard npm test -- tests/modules/chat/chatMapContract.test.ts` で比較できます。
- Deep Desert のスパイス通知。`SPICE_ALERT_ROLE_ID` を設定すると、Deep Desert に新しい Large スパイスフィールドが出現したとき、ボットは `SPICE_ALERT_CHANNEL_ID` または嵐のチャンネルでそのロールにメンションします。ダッシュボードの新しいスパイスフィード（ダッシュボード 2.0.36）を 2 分ごとに確認し、1 回の確認につき、最も豊かなセクターから順に新しいフィールドのセクターを挙げた通知を 1 つ送ります。例: 「New Large spice field in the Deep Desert: **D5** (1 Large)」。`SPICE_ALERT_SIZES` で Medium や Small のフィールドを追加できます（既定値 `large`）。各通知には参加・解除用の **Spice alerts** ボタンがあります。ボットの起動時にすでにあるフィールドは通知されず、30 分未満だけ読み取りから消えたフィールドは再告知されません。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。古いダッシュボードではコンソールに警告を 1 つ出して通知は止まったままになります。Pterodactyl の egg には新しい設定があります。
- サーバー再起動の通知。`REBOOT_ALERT_ROLE_ID` を設定すると、ボットは毎日のサーバー再起動の前に、`REBOOT_ALERT_CHANNEL_ID` または嵐のチャンネルでそのロールにメンションします（既定は東部時間午前 4:00 の 30 分前と 5 分前、夏時間に対応）。火曜日の再起動の通知は Deep Desert もワイプされることを伝えるので、メンバーは乗り物と戦利品を持ち出せます。毎週の Coriolis ワイプには引き続き嵐の通知があります。各通知には参加・解除用の **Reboot alerts** ボタンがあります。`REBOOT_ALERT_MINUTES`、`REBOOT_SCHEDULE`、`REBOOT_WIPE_DAY` で時刻を変更できます。Pterodactyl の egg には新しい設定があります。
- Discord からシステムバックアップを復元。オーナーは `/backup restore-system backup:<archive>` を実行し、Console のプレビューしてから適用する復元で暗号化されたシステムバックアップを復元できます。ボットは非公開のフォームでアーカイブのパスフレーズを尋ね、何も変更しない Console のプレビューを表示します。続いて **Apply restore** が、何かを置き換える前にオーナーにアーカイブ名の入力を求めます。プレビューを実行したオーナーだけが 14 分間それを適用でき、ボットは各ステップで Owner ロールを再確認します。任意の `identity` と `audit-log` オプションで、Console の Battlegroup の識別と監査ログについての質問に答えます。パスフレーズはプレビューが開いている間だけメモリにあり、ログには残りません。すべてのプレビュー、適用、失敗、キャンセルは監査ログチャンネルに送られます。復元後もゲームのサービスは停止したままなので、`/server start` で起動してください。ボットの Console API キーには `backups:restore-system` の権限が必要です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- ダッシュボードなしでメンテナンスの DM。`/base alerts:Turn on` で、拠点の水や発電機の燃料が少なくなったときにボットが送る DM に登録し、`/base alerts:Turn off` で止めます。これまでは過去 30 日にダッシュボードを開いたプレイヤーだけがこの DM を受け取っていました。ダッシュボードはまずキャラクターがリンクされていることを確認し、登録はオフにするかキャラクターのリンクを解除するまで続きます。すべてのメンテナンス DM に **Turn off upkeep DMs** ボタンが付きました。`/base` だけなら引き続き拠点を表示します。ダッシュボード 2.0.36 が必要です。古いダッシュボードでは今はこの変更を利用できないと回答します。
- スタッフ向けのサーバー健全性通知。`HEALTH_ALERT_CHANNEL_ID`（メンション用に任意で `HEALTH_ALERT_ROLE_ID`）を設定すると、ボットは Dune Console を 1 分ごとに確認し、サーバーの準備ができていないとき、サービスが落ちたとき、Console が応答しなくなったとき、CPU やメモリが高いままのとき、ディスクがほぼいっぱいのとき、長い間バックアップが作られていないとき（予定のバックアップの取りこぼし）に投稿します。既定値: 4 分間のダウン、10 分間の CPU またはメモリ 90%、ディスク 90%、26 時間バックアップなし。どれも環境変数で設定できます。各問題は 1 回だけメンションし、解消すると「recovered」の行を 1 つ出します。再起動で 2 回メンションすることはなく、毎日午前 4 時の再起動から 20 分間はチェックを止めます。Pterodactyl の egg には新しい設定があります。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- Discord で週間 PvP とプレイ時間のレース。ダッシュボード 2.0.36 では、`/leaderboard pvp` と `/leaderboard playtime`、およびそれらのライブランキング投稿が、通算のボードの上にダッシュボードの新しい週間レースを表示します。今週の PvP キル数またはプレイ時間の上位 3 人、各順位の賞品、先週の勝者です。これらの賞品は勝者のダッシュボード上のプレイヤーバンクに入るため、状態は「in their bank」または「not collected yet」と表示されます。週間結果の投稿（`WEEKLY_RECAP_CHANNEL_ID`）でも両レースの勝者を発表し、賞品の受け取りを促します。古いダッシュボードではこれらのセクションが表示されないだけです。
- Discord で市場価格の履歴。`/market-history item:<name>` は、アイテムの市場での最安値が過去 5 日間にどう動いたかを表示します。現在の価格と在庫量、5 日間の最安値、最高値、変動、1 時間ごとの最安値の小さなグラフ、そしてダッシュボードでアイテムを計画し価格アラートを設定するためのリンクです。1 つのグレードだけを見るには `grade` を、チャンネルに回答を表示するには `public:true` を追加します。価格はダッシュボードから取得され、ダッシュボードは出品されたすべてのアイテムを 10 分ごとに記録するようになったので、誰も見ていないアイテムでも履歴がたまります。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN` とダッシュボード 2.0.36 が必要です。古いダッシュボードでは価格を利用できないと回答します。
- Discord でプレイヤー通報。メンバーはチケットパネルの **Report a Player**、またはメンバーを右クリック → **Apps** → **Report player** から、通報フォーム（誰が、何が起きたか、いつどこで、証拠）を使ってプレイヤーを通報します。スタッフには通報に 2 つのボタンが付きます。**Combat log** は通報されたキャラクターの Console に記録された PvP キル、デス、最近のキルを非公開で表示し、**Record verdict** は任意のスタッフメモ付きで結果を 1 つ記録します。通報者はチケットで結果を確認し、判定の全文は監査ログチャンネルに、ダッシュボード 2.0.36 ではダッシュボードの監査ログと通報されたメンバーの履歴にも送られます。判定を記録しても誰も処罰されず、処分は `/moderation` のままです。新しい `bot_player_reports` テーブルは番号付きマイグレーションなしで起動時に作成されるため、2.0.27 へのロールバックも引き続き可能です。[guides/features.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/features.md) を参照してください。
- Discord で賞金首ボード。ダッシュボード 2.0.36 では、`/bounty board` が受付中の賞金首を表示し、`/bounty post` がプレイヤーバンクの Solaris を別のプレイヤーに懸け（誰かが PvP で倒すまでバンクで保留され、7 日後に返金）、`/bounty cancel` で自分の懸賞を取り下げ、`/bounty collect` で記録された PvP キルで獲得したすべての賞金をバンクに入金します。ルールはダッシュボードが管理します。自分の懸賞は受け取れず、対象と同じギルドの人は誰もその賞金を受け取れず、各ハンターは同じプレイヤーのキルを 1 日 1 回だけ受け取れます。懸賞を出した人は、賞金が受け取られたとき、期限切れになったとき、取り下げられたときに自分の言語で DM を受け取ります。回答は非公開です。
- ボイスチャンネルからイベントの出席。ダッシュボード 2.0.36 では、スタッフは全員がイベントのボイスチャンネルにいる間に `/server event-attendance` を実行できます（またはチャンネルと、任意でイベント ID を選べます）。ボットはチャンネルにいる人をダッシュボードに送り、ダッシュボードはそのスタッフがダッシュボードのスタッフであることを再確認して、登録済みのメンバー全員を出席にするので、管理者は **Admin → Events** からイベントの出席報酬を各プレイヤーバンクに支払えます。回答は非公開で人数だけを表示します。報酬が支払われたメンバーには、そのことを伝える DM が自分の言語で届きます。
- 実績で Solaris がもらえます。メンバーが King of Spam、Voice of the Sietch、Path of the Kwisatz の実績を解除すると、ボットはダッシュボード（2.0.36 以降）に伝え、ダッシュボードが報酬を 1 回だけメンバーのプレイヤーバンクに支払い、実績の告知に金額が表示されます。ブロンズ、シルバー、ゴールドはダッシュボードの報酬ティア 1～3 を支払います（既定値 10,000、50,000、250,000 Solaris。ダッシュボードの **Achievement Rewards** で設定）。バンクが閉じている場合、報酬はダッシュボードの新しい Achievements ページで待機します。このアップデート以前に解除された実績は、メンバーが次に別の実績を解除したときに報告され、支払われます。古いダッシュボードでは何も言わずにスキップされます。

### 変更

- 中継されたゲームチャットのプレイヤーアイコンが再利用されます。これまでは 120 個のアイコンがそれぞれ 1 人のプレイヤーにずっと割り当てられていたため、120 人が発言した後は新しいプレイヤー全員が無地の既定アバターになっていました。ボットは各プレイヤーがゲームチャットで最後に発言した時刻を記憶するようになりました。空いているアイコンが引き続き先に配られ、すべて使われている場合、新しいプレイヤーは最も長く発言していないプレイヤーのアイコンを受け取ります。ただしそのプレイヤーが 30 日間発言していない場合に限ります。そのプレイヤーが戻ってきたら、同じ方法で新しいアイコンを受け取ります。2 人のプレイヤーが同じアイコンを共有することはなく、アクティブなプレイヤーは自分のアイコンを保ちます。既存のアイコンの持ち主はアップデート時点で発言したものとみなされるため、最初の 30 日間に誰もアイコンを失いません。新しい列は番号付きマイグレーションなしで起動時に追加されるため、2.0.27 へのロールバックも引き続き可能です。
- 共有のボット API の例がダッシュボードのコピーと照合されます。Updater Sync ワークフローは共有アップデーターに加えて、`tests/fixtures/bot-api/` もダッシュボードの `tests/fixtures/bot-api/` とファイルごとに比較するようになりました。毎日、どちらかのフォルダーを変更する `main` への push、そしてそれらに触れるプルリクエストで実行され、コピーが異なると失敗します。これまでは、`ARRAKIS_DASHBOARD_DIR` を設定して契約テストを手動で実行したときにしか 2 つのコピーは比較されませんでした。開いているダッシュボードのプルリクエストが同じコピーを持っていればプルリクエストは通ります。`npm run updater:sync:check` で同じチェックをローカルで実行できます（チェックアウトと比較するには `-- <dashboard-checkout>` を追加）。

### 修正

- コロンを含む Discord の名前がひとまとまりでゲームチャットに中継されます。表示名に `: ` を含むメンバー（例: `Shai: Hulud`）の Discord メッセージは `[Discord] Shai: Hulud: message` と書かれていたため、プレイヤーとダッシュボードのライブチャットは名前を `Shai`、残りをメッセージの一部として読んでいました。コロンは後ろのスペースなしで書かれるようになり（`[Discord] Shai:Hulud: message`）、名前の中の改行やその他の制御文字はスペースになります。コロンのない名前とメッセージ本文は変わりません。

## [2.0.27] - 2026-12-12

### 追加

- 共有アップデーターがダッシュボードのコピーと照合されます。新しい Updater Sync ワークフローが、`scripts/updater/` をダッシュボードの `scripts/deployment/updater/` とファイルごとに比較します。毎日、それを変更する `main` への push、そしてそれに触れるプルリクエストで実行され、違いがあると失敗します。開いているダッシュボードのプルリクエストが同じコピーを持っていればプルリクエストは通るので、両方のリポジトリで一緒に変更できます。ローカルでは `npm run updater:sync:check`（チェックアウトと比較するには `npm run updater:sync:check -- <dashboard-worktree>`）で実行できます。

### 変更

- ダッシュボードのガイドのリンクはダッシュボードのホームアドレスでポータルを開きます。ハウツーフォーラムの _Your profile and character_ と _Dashboard tour_ のガイドは、`/portal` ではなくダッシュボードのルートでポータルにリンクするようになりました。ダッシュボード 2.0.33 は `/portal` をルートにリダイレクトするだけだからです。ガイドの投稿は次回の起動時にその場で編集されます。古いダッシュボードもルートのアドレスに応答します。

## [2.0.26] - 2026-12-11

### 追加

- ダッシュボードとのスタッフロールの照合。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が設定されていると、ボットは起動時にダッシュボードのスタッフ階層を一度読み、ダッシュボードへのアクセスを与えないスタッフロールごとに、追加すべきダッシュボードの設定（`OWNER_DISCORD_ROLE_IDS`、`ADMINISTRATOR_DISCORD_ROLE_IDS`、`MODERATOR_DISCORD_ROLE_IDS`）を挙げた警告をログに出します。起動を妨げたりロールを変更したりすることはありません。トライアルスタッフは確認しません。ダッシュボード 2.0.29 が必要です。古いダッシュボードでは何も言わずに確認を飛ばします。
- スタッフロールのガイド。`guides/staff-roles.md` で、ボットの 6 つのスタッフロールがダッシュボードの 3 つの階層にどう対応するかを、両方の `.env` ファイルの例付きで説明しています。

### 変更

- Dune のパッチノートが過去のすべてのアップデートを投稿するようになりました。起動のたびに 1 分後、ボットは Funcom のパッチノートの全履歴を読み、チャンネルにまだないすべてのアップデートを古い順に 5 秒ごとに 1 スレッドずつ投稿します。2.0.25 の最初の起動が既読にした古いアップデートも含みます。ボットが以前に投稿した新しいスレッドは、メンバーが書き込みやリアクションをしていなければ、チャンネルが古い順に並ぶよう古いものの後に投稿し直されます（古いほうは削除）。二重に投稿されることはなく、モデレーターが削除したスレッドは再投稿されません。`PATCH_NOTES_BACKFILL=off` で以前の動作（最初の起動では最新のみ、その後は新しいアップデート）を保てます。
- 分かりやすくなったライブのプレイヤー一覧。概要にオンラインのプレイヤー、オフラインのプレイヤー、サーバーのプレイヤー枠が別々の数値で表示されるようになり、「47 offline」の横の「3 of 60 online」が合計の誤りのように見えることはなくなりました。Offline の下では、最近ログアウトした 10 キャラクターがライブの「最終確認」時刻付きで先に並び、その後にほかの全員が名前順で続きます。時刻は Console がログアウト時刻を報告していればそこから、そうでなければボットがキャラクターの退出を見た時刻から取ります（メモリに保持されるため、再起動後は空から始まります）。既存の投稿はアップデート後に 1 回描き直されます。
- アクティビティログは人の行動を表示します。このボット（パネルの更新、嵐のカウントダウンの名前変更、開いたスレッド）やほかのボットアカウントによる Discord の監査ログの項目は、アクティビティログのチャンネルに転送されなくなりました。これまではボットの嵐のカウントダウンの名前変更だけが除外されていました。ボットと webhook のメッセージの編集と削除は引き続きアーカイブされますが投稿はされず、一括削除のログにはメンバーのメッセージだけが並びます。
- より良い egg の変数。ボットが true か false として読むスイッチは、パネルで true/false のスイッチになり（Pelican ではトグルを表示）、整数の設定はボットが受け付ける範囲の整数だけを受け付け、「see .env.example」としか書かれていなかったほとんどの設定には、そこで横に書かれていた説明が付きました。ボットがすでに受け付けている小文字の値（ボットが読む箇所での on、off、yes、no、1、0 など）はすべて有効なままなので、既存の値はそのまま動作します。TRUE のような大文字の値は小文字で書く必要があります。

### 修正

- egg の更新が失敗しなくなりました。`AUTO_UPDATE_WINDOW_UTC` のルールの正規表現に `|` が含まれており、パネルがそれを分割して壊れたルールにしていたため、egg のインポート（とサーバーの起動変数の保存）がエラーになっていました。ルールは `|` なしで同じ HH:MM-HH:MM の時間帯を受け付けるようになりました。
- ライブのプレイヤー一覧にボット自身のキャラクターがプレイヤーとして表示されなくなりました。`PLAYER_LIST_HIDDEN_PLAYERS`（任意、カンマ区切りのキャラクター名または ID）で、テストアカウントなどほかのキャラクターを一覧と人数から隠せます。
- 確認コードに対する Console の応答が不明確な場合（空の応答や JSON でない応答など）、プレイヤーリンクが「Your Dune character has been linked.」と表示しなくなりました。Console からの明確な成功だけがキャラクターをリンクし、`LINKED_PLAYER_ROLE_ID` ロールを付与し、監査の項目を書きます。それ以外の場合はコードが受け付けられなかったとメンバーに伝えます。Discord のニックネームの 32 文字制限より長いキャラクター名でニックネームの更新が失敗することはなくなり、`LINKED_PLAYER_ROLE_ID` もほかのロール設定と同じように確認されるようになりました。

## [2.0.25] - 2026-12-11

### 追加

- ライブのプレイヤー一覧。`PLAYER_LIST_CHANNEL_ID` を設定すると、ボットはそこに、サーバーの枠のうち何人のプレイヤーがオンラインか、今オンラインの人とオフラインの人をキャラクター名で示す投稿を 1 つ保ちます。ゲームサーバーを 2 分ごと（`PLAYER_LIST_REFRESH_MINUTES`）に確認し、誰かがログインまたはログアウトしたときだけ投稿を編集します。投稿には最後にそれが起きた時刻が表示されます。オンラインとオフラインは Console のプレイヤー名簿から取るため、「オフライン」はサーバーが知っているほかのすべてのキャラクターを意味します。投稿には Translate ボタンがあり、ほかのライブ投稿と同じく `DATABASE_URL` が必要です。
- チャンネル名にオンライン人数。`PLAYER_COUNT_CHANNEL_ID`（ロックしたボイスチャンネルが向いています）を設定すると、ボットはそのチャンネルの名前を、サーバーの言語で、サーバーの枠のうちオンラインのプレイヤー数に変更します。例: 「🟢 Players online: 12/60」。`SERVER_MAX_PLAYERS` で枠数（既定値 60）を、`PLAYER_COUNT_CHANNEL_NAME` で `{online}` と `{max}` を使った独自の名前を設定できます。Discord ではボットがチャンネル名を変更できるのは 10 分に 2 回だけなので、名前は人数が変わったときだけ、最大 5 分に 1 回変わります。**そのチャンネルでボットにチャンネルの管理の権限を与えてください。**
- 統計カウンターのチャンネル。`STAT_COUNTERS`（例: `time,status,players,members,goal,online,messages`）を設定すると、ボットはサーバーの一番上に「📊 Server stats」カテゴリーを作り、カウンターごとにロックしたボイスチャンネルを 1 つ置きます。名前にはライブの数値が表示されます。UTC（または `STAT_COUNTERS_TIME_ZONE`）の時刻、ゲームサーバーがオンラインかどうか、サーバーの枠のうちオンラインのプレイヤー、Discord のメンバー数、目標までのメンバー数（`STAT_COUNTERS_MEMBER_GOAL`、または次のきりのいい数）、オンラインの Discord メンバー、過去 7 日間のメンバーのメッセージ数、サーバーブーストです。メンバーは見られますが参加はできません。名前はサーバーの言語に従い、5 分ごと（`STAT_COUNTERS_REFRESH_MINUTES`）に確認されます。各チャンネルは数値が変わったときだけ、最大 5 分に 1 回、Discord の 10 分に 2 回という名前変更の制限内で変更されます。自分のカテゴリーに置くには `STAT_COUNTERS_CATEGORY_ID` を使ってください。`DATABASE_URL` が必要です。**ボットにチャンネルの管理の権限を与えてください。**
- Discord で Dune のパッチノート。`DUNE_UPDATES_CHANNEL_ID` を設定すると、ボットは公式の Dune: Awakening サイトから Funcom のパッチノートを読み、新しいアップデートごとの全文を、そのアップデートの名前を付けた専用のスレッドに投稿します。フォーラムチャンネルではフォーラムの投稿（ガイドのフォーラムと同じく **Patch notes** または **Test client** のタグ付き）、テキストチャンネルやアナウンスチャンネルではスレッド付きのメッセージです。30 分ごと（`PATCH_NOTES_CHECK_MINUTES`）に確認し、再起動をまたいでも各アップデートを 1 回だけ投稿し、チャンネルがあふれないよう最初は最新のノートだけから始め、Funcom がノートにホットフィックスを追加したときは、追加内容を示す短い行を添えてスレッドをその場で編集します。Public Test Client のノートも `PATCH_NOTES_TEST_CLIENT=off` でない限り含まれます。`DATABASE_URL` が必要です。

### 修正

- Pterodactyl 2.0 での egg の更新。アップデーターは Pterodactyl 2.0 のパネルで Pelican の egg インポートを試さなくなりました。パネルは `405` を返し、起動のたびに「Panel: the egg update failed」とログに出していました。`PTERODACTYL_CLIENT_KEY` がルート管理者のものであれば（または `PTERODACTYL_ADMIN_USER` と `PTERODACTYL_ADMIN_PASSWORD` を使って）Pterodactyl 2.0 の Admin API で egg を更新し、そうでなければリリースごとに 1 回、egg を手動でインポートする方法を伝えます。

## [2.0.24] - 2026-12-08

### 追加

- メンテナンス不足のDM。ダッシュボードが約30分ごとに全メンバーの拠点を自動でチェックし、拠点の水や発電機の残り稼働時間がメンバーの警告レベル（ダッシュボードの Upkeep ページで変更していなければ水10%と発電機24時間）まで下がると、ボットがどの拠点に水や燃料が必要か、発電機の場合はいつ止まる見込みかを1通のDMで知らせます。危険な状態（水が空、または発電機が残り約2時間）になるともう1通届きます。拠点が補充されるまで繰り返しません。メンバーは Upkeep ページでこのDMをオフにできます。DMはメンバーの言語で書かれ、他のダッシュボードのリマインダーと同様に `DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- サーバー情報パネルがサーバーの実際の設定に従うようになりました。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` を設定すると、ボットは起動時と5分ごとにダッシュボードからサーバーのライブ設定を読み取ります（ダッシュボードの Server config ページと同じ、RedBlink Console からの読み取り）。サーバーが報告するクライアント設定（土地占有セグメント、耐久度、水の消費量、インベントリサイズ、`Vehicle.MaxVehiclesPerPlayer` など）は、パネルの `Game.ini` と `Engine.ini` の手順および `crimson-skies-config.ps1` の該当行を置き換え、サーバーが報告しない設定（ランズラードの表、Base Backup Tool のマップ一覧、任意の高速建築）はそのまま残ります。「Server settings at a glance」は手書きではなく、これらの設定とサーバーのPvPモードから作られるようになり、ゲームの既定値と異なるその他のサーバー設定（サンドワーム、採集、クラフトなど）を最大15件表示し、残りはダッシュボードの Server config ページを案内する1行が付きます。パネルは表示内容が変わったときだけ編集され（最終更新時刻を表示）、プレイヤー設定が変わったときは引き続き「Player settings updated」のお知らせを投稿します。ダッシュボードに接続できない場合、パネルはそのままです。ダッシュボードの設定がない場合は、これまでどおりボットに書かれた設定を表示します。
- スタッフダッシュボードにボットの数値。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` を設定すると、ボットは5分ごとにいくつかの数値をダッシュボードに送ります。Discordメンバー数（とオンライン数）、未解決・未担当のチケット、1日あたり・カテゴリ別のチケット数、チケットが閉じられるまでの時間の中央値、提案、開催中のギブアウェイとその応募数、ハニーポットの検出数、保留中のスタッフ応募、保留中のリマインダー、レベルを持つメンバー、1日あたりのアーカイブ・削除されたメッセージ数、プライベートボイスルームです。送られるのは数値だけで、名前、ID、チャンネル、メッセージ本文は送られません。モデレーターはモデレーターダッシュボードでチケットと安全関連の数値を、管理者は管理者ダッシュボードでコミュニティの数値を確認できます。2.0.24より古いダッシュボードには、ログを1行出した後は送信しません。
- `/base` で拠点を一目で確認できます。各拠点の水位、水が尽きる見込みの時刻（ダッシュボードが水の消費を十分に記録した後）、発電機の燃料が尽きる時刻を表示し、手入れが必要な拠点を先頭に ⚠️ 付きで並べます。リンクしたキャラクターについてダッシュボードの Upkeep ページと同じ値を使い、`public` を指定しない限り非公開で返信します。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- マーケット価格アラートのDM。ダッシュボードの Market planner のウォッチリストの価格アラートが Discord のDMで届くようになりました。ダッシュボードは約10分ごとに監視中の各アイテムの最安出品価格をチェックし、下限アラートまで下がるか上限アラートまで上がると、ボットがアイテム、価格、アラートをDMで知らせます。DMは境界を越えるごとに1通（次の通知の前に価格が範囲内に戻る必要があります）で、ウォッチのクールダウンも引き続き適用されます。Market planner でオフにできます。DMはメンバーの言語で書かれ、他のダッシュボードのリマインダーと同様に `DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- Discordでコミュニティイベントに参加登録。ダッシュボードのコミュニティイベントの投稿に **Join**、**Leave**、**My status** ボタンが付き、ボットは押されるたびにメンバーのDiscord言語で非公開に返信します。参加かキャンセル待ちか（何番目か）、開始時刻、参加人数、そしてカレンダーに追加する **Google Calendar** と **Apple / Outlook (.ics)** ボタンです。Join を押すとダッシュボードでの登録と同じ枠を確保し、投稿の参加人数は1分以内に更新されます。開始前のリマインダーDMには、キャンセル待ちの次のメンバーに枠を譲る **I can't make it** ボタンが付きました。ダッシュボード2.0.24と `DASHBOARD_URL` + `DASHBOARD_API_TOKEN` が必要です。
- メンバーごとの言語でDM。リマインダー、メンテナンス不足やマーケットアラートのDM、チケットのクローズメモ、スタッフ応募への返信、ハニーポットの通知、音楽のDMが、メンバーの言語で書かれるようになりました。ダッシュボードで選んだ言語、なければ最後にボットと使ったDiscordの言語、それもなければサーバーの言語です。ボットは各メンバーの言語を、起動時に自動作成される新しいテーブル `bot_member_locales` に記憶します。`BOT_TRANSLATIONS=false` なら引き続きすべて英語のままです。公開パネルは Translate ボタン付きで英語のままです。
- ダッシュボードのメンバー履歴にDiscordのモデレーション。ボットは、Discordの監査ログにあるBAN、BAN解除、キック、タイムアウト、タイムアウト解除、AutoModによるブロックを、誰が行ったか（ボットのコマンド、Discord自身のメニュー、AutoMod）にかかわらずダッシュボードに送るようになり、スタッフはダッシュボードの Members ページのメンバー履歴でそれらを確認できます。送られるのは操作、メンバー、実行者、理由、時刻だけです。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。2.0.24より古いダッシュボードには、ログを1行出した後は送信しません。**ボットに View Audit Log 権限を付与してください**（ない場合は起動時に警告をログに出します）。ボットは Guild Moderation ゲートウェイインテントも要求するようになりましたが、Developer Portal での設定は不要です。

### 修正

- ギブアウェイで **Enter** を押すと「This control is no longer available」という返信も出ることがありました。ギブアウェイのボタンは現在有効なコントロールとして認識されるようになりました。

## [2.0.23] - 2026-12-08

### 追加

- 任意の高速建築。サーバー情報パネルに新しい「Optional • Fast build」ブロックが追加され、建築と充填を大幅に速くする3行(`m_DefaultBuildAndFillTimeInSeconds`、`m_BuildAndFillStartThresholdTimerInSeconds`、`m_BuildableBuildAndFillHoldTimes`)が載っています。ワンクリックスクリプト `crimson-skies-config.ps1` は「Do you want fast build? (y/n)」と尋ね、「はい」と答えたときだけそれらを追加します。
- 新しい設定がプレイヤーに届きます。サーバー情報パネルのプレイヤー設定が変わるたびに、ボットはサーバー情報チャンネルに「Player settings updated」通知を投稿し、何が変わったか(新規・変更・削除された行。例: `Vehicle.MaxVehiclesPerPlayer`: `50` → `100`)と更新方法(パネルから `Game.ini`/`Engine.ini` を編集するか、`crimson-skies-config.ps1` を再実行する)を正確に示します。残るのは最新の通知だけで、新しい通知が投稿されると古いものは削除されます。2.0.23 の初回起動時に、このリリースの変更についての通知が1件投稿されます。
- サービス状態へのチェックイン。`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が設定されていると、ボットは1分ごとにダッシュボードへチェックインします。これにより、ダッシュボードの新しい Service status ページで、ボットが Discord に接続しているか(とその ping)、データベースが応答しているか、Discord チャットブリッジがゲームの RabbitMQ に接続しているか、音楽プレイヤーに音楽サーバーがあるかを表示できます。送信されるのは状態フラグと数値だけです。チェックインに失敗した場合は、再び成功するまで一度だけログに記録されます。
- コリオリの嵐の段階。嵐パネルと `/storm` は、ゲームの進行どおりに嵐を表示するようになりました。6時間の Communinet 警報、約9時間の発達、約1時間のピーク、そして深部砂漠のワイプとリセットで、各段階に時刻があり、現在の段階に印が付きます。パネルには嵐で消えるもの(深部砂漠の建造物、乗り物、コンテナ、戦利品。スパイスフィールド、資源ノード、注目地点は移動します)と安全なもの(キャラクター、スキル、ハガ盆地の拠点、深部砂漠の外に保管したもの)も表示され、ワイプ後の数時間は「Deep Desert reset: new layout」と表示されます。
- コンソールなしでも嵐の時刻を表示。コンソールがコリオリのサイクルを報告しない、または接続できない場合、嵐パネル、`/storm`、アラート、カウントダウンチャンネル、AI の回答は、代わりに毎週のリセット予定を使います(新しい `STORM_FALLBACK_SCHEDULE`。既定値は公式北米サーバー向けの `tue 10:00` UTC、ヨーロッパは `tue 05:00`、`off` で無効)。

### 変更

- 嵐は深部砂漠のワイプを基準に計算されます。コンソールのコリオリ時刻は深部砂漠がリセットされる時刻です。嵐は24時間の枠として表示されるのではなく、その約10時間前から発達し始めるようになりました。嵐アラートは発達前に通知し、深部砂漠がいつワイプされるかも伝えます。嵐の間、カウントダウンチャンネルは「Storm now, wipe in 5h」と表示し、AI の嵐に関する回答とコリオリの情報(`/dune`)は、段階、公式のリセット時刻、ワイプされるものを扱います。
- AI はプレイヤーを wiki に案内する代わりに、ゲームの質問に自分で答えます。ゲーム内チャットで「when was Chapter 2 for Dune: Awakening released?」と聞かれると、2025年9月11日(アップデート1.2と同時)と答えるようになりました。以前はゲーム wiki の検索が質問全体(「Chapter 2 Dune Awakening released」)を送っていたため何も見つかりませんでしたが、今はゲーム名と「released」を除いて再検索し、番号付きの名前(「Chapter 2」)でも試します。また AI には、wiki を案内したり検索を頼んだりしないよう指示しています。
- 回答の材料が大幅に増えました。ボットは Dune: Awakening wiki 全体のスナップショット(awakening.wiki の各記事の冒頭、1,500ページを大きく超える量: 場所、アイテム、武器、乗り物、NPC、契約、ジャーニー、アップデート)を内蔵し、ライブの wiki が遅いときや停止しているときでも使えます。パッチやアップデートに関する質問にはゲームの公式 Steam ニュース(パッチノート、ホットフィックス、アップデートのお知らせ)を読みます。さらに、内蔵のゲーム情報がゲームと各アップデートのリリース日を把握するようになりました: 発売(Head Start 2025年6月5日、正式発売 2025年6月10日)、チャプター1〜3、アップデート1.4(セルフホストサーバー)、アップデート1.5(コンソール版発売とシングルプレイ)、アップデート1.6 Blood and Ice(Polar Sink、2026年12月1日)、キャラクター移行、そしてすべての DLC パック。スナップショットのページが使われるのは誰かがボットに質問したときだけで、勝手に答えることはありません。
- サーバー情報パネルに新しいクライアント設定。`Game.ini` には、土地の権利、インベントリ、ランドスラードの設定に加えて、Base Backup Tool のマップ制限(Polar Sink の `PolarCap_1` を含む)と DuneGameMode セクション(耐久度の減少が半分、水の消費が半分、嵐の中では水の消費が2倍)も入りました。
- `Engine.ini` の手順が復活しました: `[ConsoleVariables]` と `Vehicle.MaxVehiclesPerPlayer=100` により、プレイヤーは最大100台の乗り物を所有できます。ワンクリックスクリプトはこの設定を削除するのではなく設定し(古い値は置き換えます)、「Server settings at a glance」には乗り物の上限、サバイバル設定、任意の高速建築が載ります。

## [2.0.22] - 2026-12-07

### 追加

- `/profile` がゲームサーバーからキャラクターの情報をさらに表示します。各専門化ツリーのレベルと所持しているキーストーンの数、ほかのバイタルと並ぶ凍傷スタック、そして新しい **Collection** セクションで研究の進み具合、解放したカスタマイズの数、車両バックアップまたは回収用に保管中の車両の数が分かります。2026年12月以降の RedBlink コンソール（v1.4.75 以降）が必要です。古いコンソールが報告しない項目は表示されません。

### 修正

- 翻訳された返信で行の後半が英語のまま残らなくなりました。`/profile` のアクティビティ行のように「 · 」で複数の部分をつなぐ行は、部分ごとに翻訳されます。

## [2.0.21] - 2026-12-07

### 変更

- ガイドスカウトが投稿するガイドはすべて、ボット自身のガイドと同じく完全に書き下ろされたガイドになりました。ページの見出し一覧と「ガイド全文を読む」リンクではなく、`##` セクション、番号付きの手順、箇条書き、**太字**の名前や数値で書かれます。AI モデル（`CHATBOT_AI`）が各ガイドを数セクションずつ書くので長いページも最後までカバーされ、すべての部分がうまく書けたときだけ投稿されます（3 回失敗したページは除外）。AI モデルがない場合や `GUIDE_SCOUT_AI=off` の場合、スカウトはリンクだけの要約をもう投稿せず、新しいガイドは AI が書けるようになるまで待ちます。CPU 使用量は 2.0.20 と同じで、チェックごとに 1 件の執筆、最初のチェックは起動の 20 分後です。
- スカウトが見つけた Method のガイドをすべてカバーする 17 本の新しいガイドが加わり、ゲームガイドは合計 74 本になりました。Testing Stations 136（火）、195（毒）、24（闇）、89（放射線）、152（電気）と The Old Quarry のおすすめビルド、5 クラスすべてのクラスガイド、メインストーリー第 2 幕（A Sign From Above、Water Fat、The Jackal、Searching for Answers）と、謎解きの答えをネタバレ扱いにした The Great Convention 第 3・4・5 幕、Lost Harvest DLC の全クエスト、Arrakeen と Harko Village のソーシャルハブの契約、Landsraad の各討伐タスクの稼ぎ場所、Gun Parts・Blade Parts・Sinkcharts の納品タスク、The Old Quarry の武器と防具のランキング、ユニーク車両パーツのおすすめです。キャラクター作成、ファストトラベル（ワールドマップ付きに）、Trials of Aql のガイドも拡充しました。
- スカウトが 2.0.19 と 2.0.20 で投稿したリンクだけの投稿は、次回起動時に置き換えられます。ページが書き下ろしガイドでカバーされた投稿は、その場でそのガイドに変わる（同じスレッド、同じフォーラム）か、ガイドが別のフォーラムにある場合は削除されます。終了したイベント（Scourge イベント、CHOAM のサルベージ権）の投稿は削除され、それ以外のリンクだけの投稿はキューに入り、AI がその場で書き直します。削除にはガイドフォーラムでの「スレッドの管理」権限が必要で、権限がない場合はログに記録し、次回起動時に再試行します。

## [2.0.20] - 2026-12-06

### 追加

- メンバー向けの使い方ガイド。`HOW_TO_CHANNEL_ID` にフォーラムチャンネルを設定すると、ボットとダッシュボードの使い方を説明する19本のガイドを投稿します。**How-to** タグ付きで、ゲームガイドと同じように最新の状態に保たれます：はじめに（ボットにスレッドの管理権限があれば上部に固定）、Link Account ボタンでのゲームキャラクター連携、ダッシュボードへのサインイン、プロフィール、ランキングと週間賞品、Solaris の移動とカジノ、ライブマップ、ライブチャットとゲーム内AI、ボットとの会話、リマインダーと嵐アラート、プレゼント企画、アドベントカレンダーとシーズン、ポーカー、レベル、ボイスルームと音楽、チケット、提案とロードマップ、言語と翻訳、ダッシュボードの案内、そしてメンバー用コマンドの早見表です。ダッシュボードのページへのリンクは `DASHBOARD_URL` を使い、連携・チケット・ロールなどのチャンネルは既存のチャンネル設定でメンションされるため、ガイドはあなたのサーバーを指します。未設定のものは通常のテキストになります。ガイドスカウトはこのフォーラムには投稿しません。
- アップデートのたびに Bot の Pterodactyl egg が最新に保たれるようになりました。`PTERODACTYL_URL` とアプリケーション API キー（`PTERODACTYL_APPLICATION_KEY`）があれば、新しいリリースごとにサーバーの起動コマンドと Docker イメージだけでなく egg そのものも更新されます。新しい設定は既定値付きで Startup タブに現れ、変わった説明・既定値・ルールは更新され、なくなった設定は削除され、インストールスクリプトとイメージもリリースに合わせて変わります。egg の説明には対応するリリースが表示され、すでに設定した値は決して変更されません。Pelican パネルでは API が直接行います（キーに Eggs の読み取りと書き込みを付与してください）。Pterodactyl の API は egg を編集できないため、そこでは `PTERODACTYL_ADMIN_USER` と `PTERODACTYL_ADMIN_PASSWORD`（アカウントが二要素認証を使う場合は認証アプリのシークレット `PTERODACTYL_ADMIN_TOTP_SECRET` も）でパネルの管理画面にサインインし、Nests で新しい egg をインポートし、結果を確認してサインアウトします。そのためにはパネルの reCAPTCHA をオフにする必要があります。管理者サインインがない場合、新しい egg は `.arrakis/pterodactyl-egg.json` に保存され、違いはリリースごとに一度コンソールに表示されます。変更されるのは Bot 自身の egg だけで、失敗したサインインの再試行は早くても 6 時間後、`PTERODACTYL_EGG_SYNC=false` で egg には触れません。Pterodactyl では新しい管理者設定を用意するため、2.0.20 の egg を一度だけ手動でインポートしてください。その後はアップデートのたびに自動で行われます（次回のサーバー再起動から）。
- 加工済みの氷ランキング。`/leaderboard ice` は、所持している分と所有する拠点に保管している分を合わせた加工済みの氷でプレイヤーを順位付けし、各行に内訳を表示します。`LEADERBOARD_ICE_CHANNEL_ID` を設定すると、そのチャンネルでライブ投稿も更新し続けます。加工済みの氷がないゲームバージョンのサーバーでは、空のランキングの代わりに短いお知らせが表示されます。
- 拠点建築ランキング。`/leaderboard builders` は、所有する拠点の建築パーツ数、次に設置物（機械、保管庫、家具）の数でプレイヤーを順位付けし、それぞれの所有拠点数も表示します。拠点は所有者だけに数えられ、共同所有者には数えられません。ライブ投稿には `LEADERBOARD_BUILDERS_CHANNEL_ID` を設定してください。
- `/factions` で Atreides・Harkonnen・中立のプレイヤー数を 1 本のバーで表示します。左が緑の Atreides、中央が白の中立、右が赤の Harkonnen で、それぞれの人数と割合も出ます。数値はダッシュボードから取得し（`DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要）、各キャラクターは勢力の評判が高い方の家に数えられます。評判がない、または両方同じ場合は中立です。`private:true` で自分だけに表示します。

### 変更

- ゲームチャットチャンネルを整理します。ブリッジチャンネルごとに一度だけ、ボットは 2.0.19 より前の旧形式の中継行（`**[Hagga Basin] Keane:** text`）を削除し、チャンネルにはプレイヤー名とアイコン付きの新しい表示だけが残ります。メンバーのメッセージ、新しい Webhook の行、ボットのその他の投稿はそのままです。チャンネルの完了を記録するために PostgreSQL が必要で、起動後にバックグラウンドで実行され、削除した行数をログに出します。そのチャンネルでボットに「メッセージの管理」権限を与えるとずっと速くなります。`CHAT_BRIDGE_CLEANUP=off` でスキップできます。
- ハニーポットが有名なハニーポットボットと同じように動くようになりました。デフォルトでは、トラップチャンネルに投稿した人を**キック**します（ソフトBAN：BAN してすぐ解除）。これにより Discord がその人の直近 1 時間の全チャンネルの投稿も削除し、アカウントを守れたら再参加できます。`HONEYPOT_ACTION` は `softban`（デフォルト、`kick` も可）、`ban`、`timeout`、`log` になりました。`HONEYPOT_DELETE_MINUTES` でメッセージを削除する範囲を設定します（デフォルト 60、最大 7 日、0 で残す）。処理の前に、捕まったことと乗っ取られたアカウントの守り方を DM で伝えます（`HONEYPOT_DM`、デフォルトでオン。`HONEYPOT_REINVITE_URL` でキックの DM に再参加リンクを追加）。`HONEYPOT_TIMEOUT_FIRST=true` は先に 1 時間タイムアウトし、再参加しても残ります。`HONEYPOT_FORWARD_MESSAGE=true` は投稿内容をログチャンネルに転送します。トラップで他のボットのスラッシュコマンドを使ったメンバーも捕まります。
- ハニーポットの警告が短くなりました。投稿するとどうなるかの 1 行と、捕まえるたびに更新され、引き続き詳しい状況を開けるカウンターボタン（**Kicks: 12**、**Bans: 3**…）です。ログにはメンバー名（メンションなし）、アカウント作成日時と参加日時、失敗した処理が表示されます。BAN には 1 日間、「メンバーを BAN」権限を持つスタッフ向けの **Unban** ボタンが付きます。トラップに投稿したスタッフやオーナーは無視されずにログに記録され、メンバー向け DM をプレビューとして受け取ります。
- egg のすべての設定がサーバーの Startup タブで表示・編集できるようになりました。以前はパネル管理者しか見られなかったトークン、パスワード、キーも含まれるので、Bot の設定全体をパネルから管理できます。サーバーの Startup にアクセスできる人は誰でもそれらを読めるため、そのアクセスは Bot の認証情報を任せられる人にだけ与えてください。
- Discordのすべてのランキングで全員を表示します。ライブランキング投稿には、10人を超えると「前へ」「次へ」「最後」ボタンが付き、押すとそのページの全ランキングの自分専用コピーが開くため、ページ送りで共有投稿が他の人の画面で動くことはありません。`/leaderboard` の返信では誰でもページボタンを押せるようになりました。実行したメンバーはその場でページを送り、他のメンバーには返信の操作期限が切れた後でも自分専用のコピーが届きます。

### 修正

- 中継されたゲームチャットのプレイヤーアイコンが、黙って表示されなくなることはなくなりました。起動時にボットはダッシュボードがアイコンを配信しているか（`<DASHBOARD_URL>/api/assets/chat-avatars/001.png`）を確認し、「Player icons are on」か、読み込めない正確な理由をログに出します：404（2.0.19 より古いダッシュボード、または `DASHBOARD_URL` の誤り）、リダイレクト、Cloudflare などダッシュボードの前段によるブロック、または接続不可。`DASHBOARD_URL`、PostgreSQL、Webhook がないためにアイコンがオフの場合もそう伝え、PostgreSQL がプレイヤーのアイコンを保存できないときは警告します。
- ボットがCPU上限に張り付かなくなりました。2.0.19のガイドスカウトは、起動直後と毎回のチェックのたびにAIモデル（`CHATBOT_AI`）に長いガイドを最大3本書かせており、1本あたり最大10分間CPUをフルに使っていました。さらにモデルは2コアに制限されたサーバー（Pterodactylの「CPU上限200%」）でも8スレッドを使っていたため、余分なスレッドが互いを待つだけでCPUが上限に張り付いていました。今後はモデルのスレッド数がサーバーのCPU上限に従います（`CHATBOT_AI_THREADS=auto`、新しい既定値：サーバーが使えるコア数より1つ少なく、最大8。上限より大きい数は上限まで下げられます）。AIが書くガイドはチェックごとに1本で、作業も短くなり（最大5分）、最初のチェックは起動の20分後に行われます。書き上げたものの投稿できなかったガイドは、書き直さずに次回投稿されます。`GUIDE_SCOUT_AI=off` にするとスカウトは動いたまま、AIの文章の代わりにリンク付きの要約を投稿します。

## [2.0.19] - 2026-12-06

### 追加

- Dune: Awakening のガイドがそろったガイドフォーラム。`GUIDES_CHANNEL_ID`、`GAME_TIPS_CHANNEL_ID`、`BUILDS_CHANNEL_ID`、`CRAFTING_CHANNEL_ID`、`RESOURCES_CHANNEL_ID` にフォーラムチャンネルを設定すると、ボットがゲームバージョン 1.6.0 に対応した 57 本の完全なガイドを、1 本ずつフォーラム投稿として公開します。guides にはアクルの試練、Polar Sink のストーリー、テストステーション、各クラストレーナーのクエストライン、ディープデザートでの生存とルート、ランドスラード、Lasgun。game-tips には生存、ワーム、嵐、勢力、税、PvP、寒さ。builds にはキャラクタービルド、専門化、拠点建築。crafting にはオーグメント、最強の武器・防具・ツール、すべての乗り物。resources には水、スパイス、各鉱石、Polar Sink の素材、各クラフト部品の集め方。投稿には手順、場所、数値があり、タグ付けされ、ガイドが更新されるとその場で編集されます。削除された投稿が再投稿されることはありません。
- ボットは新しいガイドを探し続けます。6 時間ごと（`GUIDE_SCOUT_HOURS`）にまだ投稿していない Dune: Awakening のガイドをウェブで探し、最大 3 本（`GUIDE_SCOUT_POSTS_PER_RUN`）を **New** タグ付きで合うフォーラムに投稿します。ボットの AI（`CHATBOT_AI`）がオンなら、それぞれボット自身の言葉で書いた完全なガイドになり、オフならガイドの内容の要約とリンクになります。`GUIDE_SCOUT=off` でオフにできます。ガイド投稿は元になったサイトを末尾の小さな行に記載し、`GUIDE_SOURCES=off` で非表示にできます。
- どのメッセージでも翻訳。メッセージを右クリック（または長押し）→ **アプリ** → **Translate** で、あなたの Discord の言語での非公開コピーが表示されます。項目名もあなたの言語で表示されます（Übersetzen、Traduire、Traducir…）。ボット自身の投稿はカタログからすぐに翻訳され、メンバーのメッセージはボットの AI モデル（`CHATBOT_AI`）を使います。AI がオフまたは混雑中のときは、短いメモと **Open in Google Translate** リンクが代わりに届きます。翻訳で誰かにメンションが飛ぶことはありません。
- Discord の AutoMod ルール。`AUTOMOD_RULES=on` にすると、ボットがサーバーに AutoMod ルールを作成し、最新に保ちます。Discord の侮辱語・性的コンテンツのリスト、スパム検出、レイド対策付きのメンションスパム（`AUTOMOD_MENTION_LIMIT`、既定値 6）、他サーバーへの招待リンク（`AUTOMOD_BLOCK_INVITES`。自分のサーバーの招待は許可されたままで、`AUTOMOD_INVITE_ALLOW` で追加可能）、そして独自の `AUTOMOD_BLOCKED_WORDS` です。`AUTOMOD_ALERT_CHANNEL_ID` で Discord の通知をスタッフチャンネルに送り、スタッフロール（または `AUTOMOD_EXEMPT_ROLE_IDS`）は対象外になります。スタッフが手動で作ったルールは変更されません。`AUTOMOD_RULES=remove` でボットのルールを削除します。「サーバー管理」権限が必要です。
- サーバー設定をワンクリックで適用。サーバー情報パネルに `crimson-skies-config.ps1` ファイルがあります。ゲームを閉じ、ファイルを右クリックして **PowerShell で実行** を選んでください。`Game.ini` と `Engine.ini` をバックアップし（同じ場所に `.bak` ファイルとして）、サーバーのセクションを `Game.ini` に書き込み（古いコピーは置き換え）、以前のパネルが求めていた行を削除し、`Engine.ini` から `Vehicle.MaxVehiclesPerPlayer` を削除します。パネルに表示されるのと同じ設定から作られるので、両者は常に一致します。

### 変更

- ゲーム内チャットが Discord で本物の会話のように見えるようになりました。各行は、ボットが毎行に付けていた太字の `[Hagga Basin] Keane:` という接頭辞の代わりに、**Keane · Hagga Basin** や **Keane · Proximity** のようにプレイヤー自身の名前と発言場所、そしてプレイヤー専用の Dune アイコンで表示されます。同じプレイヤーの連続した行は通常の Discord メッセージのようにまとめられます。ボットはブリッジチャンネルごとに 1 つの Webhook を使うので、そこで **ウェブフックの管理** 権限を与えてください。権限がない場合や `CHAT_BRIDGE_WEBHOOKS=off` の場合は、``**Keane** `Hagga Basin` text`` の形でボットが投稿します。各プレイヤーには、ゲームチャットで初めて発言したときにランダムに選ばれる 120 種のオリジナル Dune アイコン（サンドワーム、クリスナイフ、オーニソプター、双子の月、サンパー、スパイスブロウなど、6 色）のうち 1 つが割り当てられます。ボットが記憶するので変わることはなく、2 人のプレイヤーが同じアイコンになることもありません。アイコンはダッシュボード（`DASHBOARD_URL`）から配信され、PostgreSQL に記憶されます。どちらかがない場合は、シンプルな既定のアバターになります。
- Polar Sink マップ（`PolarCap_1.0`）からのチャットは、生のマップ名ではなく **Polar Cap** と表示されます。
- Crimson Skies でディープデザートの PvP が有効になりました。FAQ パネルにそう記載され（「PvE + Deep Desert PvP」）、「Crimson Skies は PvP と PvE のどちら？」への回答はディープデザートでは他のプレイヤーに攻撃されることがあると説明し、チャットボットは「このサーバーは PvP？」にこれをもとに答えます。
- サーバー情報パネルに新しいプレイヤー設定が表示されます。`Game.ini` は BuildingSettings（土地区画 9 セグメント、Base Backup Tool の 30 分制限、建築制限の上限オフ）、InventorySystemSettings（80 スロット、容量 500）、LandsraadSettings のセクションだけになりました。`Engine.ini` の手順はなくなり、旧来の 50 台の乗り物の行も消えたため、ゲーム既定の乗り物上限が適用されます。新しい「サーバー設定の概要」セクションは、ランドスラード（7 日サイクル、布告 3 件、プレイヤー投票と領地支配オン、サイクルごとに制御ポイント 2、上位 5 ギルド、契約は最大 3 件同時進行・デイリーボーナス 70・タスク目標 56,000）を含め、設定をわかりやすい言葉でまとめています。

### 修正

- 嵐のカウントダウンチャンネルがアクティビティログを埋め尽くさなくなりました。ボットが `STORM_COUNTDOWN_CHANNEL_ID` のチャンネル名を変更するたびに、Discord の監査ログから「ChannelUpdate」エントリがアクティビティログチャンネルに転送されていました。ボットはこのチャンネルの自分による名前変更をスキップするようになりました。他の人による変更や、その他すべてのチャンネル更新は引き続き記録されます。

## [2.0.18] - 2026-12-05

### 追加

- PvP ランキングを追加しました。`/leaderboard pvp` は、ゲームコンソールが記録した戦闘履歴（`/profile` と同じ数値）にもとづき、プレイヤーを PvP キル数順に、デス数と K/D 比とともに並べます。数えるのはプレイヤー同士の戦闘だけで、嵐やサンドワーム、自分のミスによる死亡は含まれず、PvP 戦闘をしたことのないプレイヤーは表示されません。`LEADERBOARD_PVP_CHANNEL_ID` を設定すると、ボットはほかのライブランキングと同じように、順位が変わるたびにその場で編集されるライブ PvP 投稿もそのチャンネルに置きます。ボットのほかの部分と同じように翻訳されます。
- ボットが最初から Dune: Awakening を知っているようになりました。組み込みの回答は、乗り物（Sandbike、Treadwheel、Buggy、Sandcrawler、Scout・Assault・Carrier の各オーニソプター）、地域（Hagga Basin、ディープデザート、Polar Sink、Arrakeen、Harko Village）、コリオリの嵐、サンドワーム、スパイス、水とスティルスーツ、暑さ、シールド、Solari、勢力、ランドスラードと 5 つのディシプリンを、Discord とゲーム内チャットの両方でカバーします。
- Web 検索は Dune の設定 wiki や Wikipedia より先に Dune: Awakening の wiki（awakening.wiki）を調べるため、ゲームに関する質問にはゲームの答えが返ります。`CHATBOT_GAME_WIKI_URL` で変更でき、`none` でオフになります。
- `/dune` は Dune: Awakening のクイックリファレンスです。トピック（乗り物、地域、コリオリの嵐、サンドワーム、スパイス、水、シールド、勢力、クラスなど）を入力し始めると、ボットの AI が使うのと同じ内蔵情報で答えます。`private` を付けると自分だけに表示されます。
- プレゼント企画。スタッフが `/giveaway start` で賞品、期間（最大60日）、当選者数を指定して開始します。メンバーは **参加** を押して参加し、もう一度押すと取り消せます。時間になるとボットが当選者を無作為に抽選し、投稿を終了済みにして当選者をメンションします。`/giveaway end` で早めに終了、`/giveaway reroll` で当選者をもう1人抽選、`/giveaway list` で開催中の企画を表示します。
- チャンネル一覧に嵐のカウントダウン。`STORM_COUNTDOWN_CHANNEL_ID` を設定すると、ボットがそのチャンネル名を10分ごとに次のコリオリの嵐までの残り時間（例：「🌪️ 嵐まで 2d 4h」）にサーバーの言語で変更します。ボットにはそのチャンネルのチャンネル管理権限が必要です。
- 週間レースの結果。`WEEKLY_RECAP_CHANNEL_ID` を設定すると、ソラリスレースまたはダンジョン攻略レースの1週間が締め切られたとき、その週の優勝者と賞品をボットが一度だけ投稿します。`WEEKLY_RECAP_ROLE_ID` で投稿ごとにロールをメンションできます。
- ランキングで自分を探せます。`/leaderboard solaris`、`playtime`、`pvp` に `player` の名前を指定すると、そのキャラクターのいるページが開き、順位を示す行が表示されます。名前の一部でも構いません。
- `/leaderboard halloffame` は、週間優勝回数の多いキャラクターと直近4週の優勝者を、ダッシュボードの新しい殿堂から表示します。

### 修正

- AI がほかのゲームや映画から答えをでっち上げなくなりました。ゲーム内チャットで「Scout オーニソプターとは？」と聞かれ、スター・ウォーズのスピーダーバイクだと答えていました。チャットボット、ゲーム内の **Arrakis** AI、チケットヘルパーは、明らかに別の話題でない限りすべての質問を Dune: Awakening についての質問として扱い、根拠がないときは推測せずに「わからない」と答えるようになりました。
- 2.0.17 でスラッシュコマンドが更新されなくなっていました。翻訳された説明を含む `/player` が Discord の 1 コマンドあたり 8,000 文字の上限を超えたため、Discord がコマンド一覧全体を「Command exceeds maximum size (8000)」で拒否していました。繰り返し使われているいくつかのオプション説明を短くして（「Dune player ID.」「Confirm this action.」「Console confirmation phrase.」）上限内に戻し、すべてのコマンドのサイズを全言語で確認するテストを追加したので、同じ問題が再びリリースされることはありません。

## [2.0.17] - 2026-12-04

### 追加

- Discord にライブのランキング投稿を追加し、それぞれ専用のチャンネルに置けるようにしました。`LEADERBOARD_SOLARIS_CHANNEL_ID`、`LEADERBOARD_DUNGEONS_CHANNEL_ID`、`LEADERBOARD_PLAYTIME_CHANNEL_ID` を設定すると、ボットが各ランキングをそのチャンネルに投稿し、同じ投稿を編集して最新に保つので、メンバーはコマンドを使わずに誰がトップかを確認できます。Solari の投稿には今週のレース（賞品と先週の勝者）と、銀行・手持ち・拠点保管の内訳付きの歴代トップ 10 が、ダンジョンの投稿には週間攻略レースと最速攻略が、プレイ時間の投稿にはプレイ時間が最も長い 10 キャラクターが表示されます。ボットは 2 分ごとに確認し（`LEADERBOARD_REFRESH_MINUTES`、1〜60）、順位が変わったときだけ投稿を編集します。チャンネルを設定していないランキングはオフです。投稿には Translate ボタンがあり、削除された投稿は次の確認で復活します。
- `/leaderboard playtime` で、すべてのキャラクターを総プレイ時間順に 1 ページ 10 件で表示します。ボットのほかの部分と同じように翻訳されます。

### 変更

- AI の回答に出典が表示されなくなりました。チャットボット、ゲーム内の **Arrakis** AI、チケットヘルパーは最新の回答のために引き続きオンラインで調べますが、回答の最後に「出典」の行や参照元サイトへのリンクが付かなくなりました。天気、辞書、Steam、為替の回答からも出典の行がなくなり、ボットがチャットから学んだ回答も元のメッセージにリンクしなくなりました。ニュースの見出しは引き続き記事にリンクします。
- ゲーム内チャットでは誰もメンションできないため、ゲーム内 AI の回答はプレイヤー名の前に **@** を付けなくなりました。回答は、ゲーム内でもマップの Discord ブリッジチャンネルでも「[Arrakis AI] プレイヤー名 …」と表示されます。

### 修正

- ボットがゲームに接続できないときに、キャラクターの連携が止まったままになることがなくなりました。**連携**、**確認**、**連携解除** は、アダプタートークンが間違っている場合もアダプターがオフの場合もサーバーが落ちている場合も、一般的な「インタラクションに失敗しました」エラーではなく、ゲームサーバーの連携サービスが現在利用できないことを伝える短いメッセージで応答します。`ADAPTER_TOKEN` も送信前に整えられ（空白、余分な引用符、貼り付けられた `Bearer ` 接頭辞を除去）、起動時にボットがトークンを一度確認し、Console に拒否された場合は `DUNE_DISCORD_ADAPTER_TOKEN` を示すわかりやすい警告を 1 件ログに出します。新しいメッセージもボットのほかの部分と同じように翻訳されます。

## [2.0.16] - 2026-12-04

### 追加

- `/profile` でキャラクターの情報がさらに表示されるようになりました。新しい **戦闘と活動** セクションには、Console が記録した戦闘履歴にもとづく PvP キル数、PvP デス数、K/D 比に加え、ダンジョン攻略回数と総プレイ時間が表示されます。**通貨** には所持している加工済みの氷（ゲームアップデート 1.6.0）が、**バイタル** には **日射病** タグ付きの熱疲労と、ゲームが保存するようになれば寒さゲージと凍傷の段階が加わります。新しい行もボットのほかの部分と同じように翻訳されます。
- `/leaderboard solaris` の週間 Solaris レースに、銀行・所持・拠点保管の Solaris がすべて対象になること、ゲーム中のプレイヤーは 30 秒ごとに確認されることが表示されるようになりました。ダッシュボードはオンラインの全員を 30 秒ごとに読み直すようになったため、週間順位は完全更新の合間にプレイヤーが稼いだ分にも追いつきます。

### 修正

- アップデート監視プロセスが数分ごとに「Up to date」でコンソールを埋めなくなりました。「Up to date」はボットの起動時に一度、そしてバージョンが変わったときにだけ表示され、新しいものが見つからない確認では何も出ません。見つかったアップデート、インストール、失敗した確認はこれまでどおりログに残ります。

## [2.0.15] - 2026-12-04

### 追加

- ゲーム内から AI に質問できます。マップチャットのメッセージを **Arrakis** と質問で始めると（例:「Arrakis 次の嵐はいつ?」）、少しあとでボットのチャットボットが同じマップチャットに **[Arrakis AI]** のタグを付けてあなた宛てに答えます。Discord のチャットボットが知っていることはすべて知っています。FAQ、スタッフが教えた回答と学習した回答、コマンド一覧、嵐、サーバーの状態、Solari ランキング、Web 検索、そして `CHATBOT_AI` がオンならボット自身の AI モデルです。質問と回答はそのマップの Discord ブリッジチャンネルにも表示されます。`CHAT_BRIDGE_ROUTES` のマップで動作し、チャットブリッジとチャットボットがオンなら常にオンです。止めるには `GAME_CHAT_AI=off` を設定してください。各プレイヤーは15秒に1回質問でき（`GAME_CHAT_AI_COOLDOWN_SECONDS`）、各マップへの回答は1分あたり最大6件です（`GAME_CHAT_AI_PER_MAP_PER_MINUTE`）。`GAME_CHAT_AI_TRIGGER`、`GAME_CHAT_AI_TAG`、`GAME_CHAT_AI_MAX_LENGTH`（400文字）で、呼びかけの言葉、タグ、回答の長さを変えられます。`GAME_CHAT_AI_GUILD_CHAT=on` にするとギルドチャットでも答えます（ゲーム内ではギルドチャットとパーティーチャットは同じです）。答えるのはそのギルドのチャットだけで、ギルドチャットを Discord に投稿することはありません。`chat.guild.*` への書き込みと `chat.intercept` の読み取り権限が必要です。近距離チャットとささやきには決して答えません。
- すべての変更履歴の投稿に **Translate · Übersetzen · Traduire** ボタンが付きました。変更履歴フォーラムのリリース投稿、そのノートの各パート、`/changelog` にボタンがあり、押すとリリース全体をあなたの Discord 言語にした非公開のコピーが表示されます。ノートはダッシュボードの翻訳済みリリースノートから取得します。ダッシュボードでまだ翻訳されていないリリースは、`CHATBOT_AI` がオンならボット自身の AI モデルが翻訳し（リリースごとの最初の押下は CPU で数分かかることがありますが、以降はすぐです）、オフなら英語のまま、その旨の一文を添えて表示します。既存のリリース投稿には、ボットの次回起動時にその場で編集してボタンが付くため、再投稿はされません。
- ボットの README にコミュニティ Discord へのリンクを追加しました: [discord.gg/crimsonskies](https://discord.gg/crimsonskies)。

### 修正

- 自動投稿の **翻訳** ボタンは、非公開コピーの最後の注記をあなた自身の言語で表示するようになりました。以前は、スペイン語、日本語などの新しい言語のメンバーにはこの注記がフランス語で表示されていました。

## [2.0.14] - 2026-12-03

### 追加

- `/advent` でダッシュボードのクリスマス・アドベントカレンダーを Discord に表示します。今日の扉とゲーム内の無料ギフト、次の扉が開く時刻（12月1日から25日まで、毎日米国東部時間の午前0時）、まだ開いている過去の扉のギフト、そしてダッシュボードで受け取るためのボタンが表示されます。ギフトはログアウトから1〜2分以内にゲームに届きます。`/roadmap` と同様に `DASHBOARD_URL` が必要です。
- ボットがさらに10言語に対応しました。英語、ドイツ語、フランス語に加え、中国語（簡体字・繁体字）、イタリア語、日本語、韓国語、ポーランド語、ポルトガル語（ブラジル）、ロシア語、スペイン語（スペイン・中南米）、トルコ語で応答します。Discord のほかの言語は今後のリリースで追加されます。各メンバーには Discord の設定言語でコマンドの返信、ボタン、メニュー、フォーム、オートコンプリート候補が表示され、スラッシュコマンドの説明も Discord のコマンド選択画面にその言語で表示されます。自動投稿の **翻訳** ボタンもすべての言語で使えます。Discord の言語が対象外のメンバーにはサーバーの言語、なければ英語が使われます。`BOT_TRANSLATIONS=false` にすると、これまでどおりすべての返信が英語になります。
- 自動アップデートが速くなりました。アップデート監視は GitHub を2分ごとに確認します（`AUTO_UPDATE_INTERVAL_MINUTES` が `AUTO_UPDATE_INTERVAL_HOURS` に代わります。新しい設定が未設定の間は古い設定も使えます）。`AUTO_UPDATE_GITHUB_TOKEN` がない場合、GitHub はサーバーごとに1時間60件の匿名リクエストしか許可しないため、確認は最短でも5分ごとになります。トークンがあれば、変化のない応答はカウントされません。GitHub のレート制限に達した場合は、再度問い合わせずに GitHub のリセット時刻まで待ちます。ダッシュボードのリリース通知は30秒ではなく10秒ごとに読み取ります。
- ボットが GitHub のリリース Webhook を自分で受け取れるようになりました。パネルでボットのサーバーに2つ目のポートを割り当て、`AUTO_UPDATE_WEBHOOK_PORT` と `UPDATE_WEBHOOK_SECRET` を設定し、ボットのリポジトリのリリース Webhook をそこに向けてください。ボットはダッシュボードを経由せず、リリースから数秒で更新されます。確認を始めるのはボット自身のリポジトリからの署名付きリリース配信だけで、リリースはこれまでどおり検証されます。
- アップデートで Pterodactyl パネルに対応しました。`PTERODACTYL_URL` とアプリケーション API キー（`PTERODACTYL_APPLICATION_KEY`、Servers の読み書き）があれば、監視はインストールする各リリースの egg に合わせてサーバーの起動コマンドと Docker イメージを保ち、設定は一切変えません。クライアント API キー（`PTERODACTYL_CLIENT_KEY`）があれば、変更を反映するためにサーバーを1回再起動します。Pterodactyl は API で egg を編集できないため、新しい egg が追加する変数はコンソールに表示されます。ボット自身がこれらのキーを見ることはありません。

### 修正

- チケット評価フォームが、メンバー自身の言語の「はい」「いいえ」を受け付けるようになりました（「Ja」「Nein」「Oui」「Sí」「はい」など）。以前は英語の単語しか受け付けず、ドイツ語の「Nein」は入力欄に収まりませんでした。

### アップグレード

- 2分ごとのアップデート確認には新しいボットの egg をインポートし（`AUTO_UPDATE_INTERVAL_HOURS` が `AUTO_UPDATE_INTERVAL_MINUTES` に置き換わります）、`AUTO_UPDATE_GITHUB_TOKEN` を設定してください。新しい監視は、このアップデート後の次回の再起動から動きます。

## [2.0.13] - 2026-12-02

### 追加

- ボットがドイツ語とフランス語に対応しました。各メンバーに Discord の設定言語で応答し、コマンドの返信、ボタン、メニュー、フォーム、オートコンプリート候補が英語、ドイツ語、フランス語で表示されます。ほかの Discord 言語のメンバーには、サーバーの言語がドイツ語かフランス語ならその言語、それ以外は英語が使われます。スラッシュコマンドの説明も Discord のコマンド選択画面にドイツ語とフランス語で表示され、コマンド名は全員共通のままです。ボットが自動で行う投稿は英語のままです（下の翻訳ボタンを参照）。リリース投稿と画像カードも同様です。`BOT_TRANSLATIONS=false` にするとすべての返信が英語になります。
- ボットの自動投稿に **翻訳** ボタンが付きました。パネル（ルール、FAQ、ロール、チケット、音楽、ボイスなど）、嵐の警報、歓迎メッセージに **Translate · Übersetzen · Traduire** ボタンがあり、投稿をあなたの Discord 言語にした非公開のコピーを表示します。既存のパネルには、ボットの次回起動時にボタンが付きます。
- `/leaderboard dungeons` と `/leaderboard solaris` の上部に今週のレースが表示されます。今週もっともダンジョンを周回した（または Solaris を稼いだ）上位3キャラクター、各順位の賞品、そして先週の勝者と獲得した Solaris、支払い済みかどうかです。Discord のリマインダーと同様に `DASHBOARD_URL` と `DASHBOARD_API_TOKEN` が必要です。
- AI の **チケットヘルパー** が、サポートチケットでメンバーに最初に返信します。チケットのフォームを読み、FAQ、スタッフが教えた回答、コマンド一覧、Web 検索からすぐに答え、`CHATBOT_AI` がオンならチャットボットの AI モデルを使います。各回答には **スタッフと話す** ボタンと **解決、チケットを閉じる** ボタンがあります。対応できないとき、メンバーが人間を求めたとき（英語、ドイツ語、フランス語）、最後の回答の後（`TICKET_ASSISTANT_MAX_REPLIES`、既定値4）、またはスタッフが返信・担当した時点で、チケットをスタッフに引き継ぎます。スタッフのロールに1回メンションし、チケットカードを **スタッフ待ち** にして、再起動後もそのチケットには二度と返信しません。プレイヤーの通報は直接スタッフに届きます（`TICKET_ASSISTANT_SKIP_CATEGORIES`）。既定ではオフです。`TICKET_ASSISTANT=true` を設定してください。ヘルパーがオンの間、チャットボットはチケットチャンネルでのメンションに応答しません。

### 変更

- `/leaderboard solaris` は、プレイヤーが所有する拠点に保管された Solaris コインも数え、銀行と所持中の Solaris の横に「拠点内」として表示します。共同所有の拠点は所有者の分だけ数えるので、二重に数えられることはありません。

## [2.0.10] - 2026-12-02

### Added

- `/changelog`は、ボットやダッシュボードのリリースノートをDiscord内で表示します。バージョンを指定しなければ最新リリースを表示し、入力中にバージョンを候補表示し、完全なノートとGitHubリリースへのリンクを付けます。ダッシュボードのノートは`product`で**Dashboard**を選んでください。
- `/roadmap`は、ボットとダッシュボードで開発中、テスト中、計画中の内容を、新しい変更順に各項目へのリンク付きで表示します。`status`を選ぶと、リリース済みを含む特定の段階を表示します。どちらのコマンドもダッシュボードを読み取り、`DASHBOARD_URL`が必要です。

### Fixed

- リマインダーが言葉で書かれた時間を理解するようになりました：「remind me in an hour to check the spice」、`/remind me in:half an hour`、「a day」や「one week」が、拒否されずに使えます。

## [2.0.9] - 2026-12-01

### Added

- ダッシュボードからのDiscordリマインダー。`DASHBOARD_URL`、`DASHBOARD_API_TOKEN`（ダッシュボードの`BOT_API_TOKEN`）、`DATABASE_URL`が設定されていると、ボットはギルドリーダーがダッシュボードの**Guild → Operations → Discord reminders**で有効にしたリマインダーを送ります：ギルド作戦前のリマインダー（参加登録者全員へのDM、または指定チャンネルでメンション）、作戦の時刻や集合場所の変更・中止の通知、ギルド投票の開始と締め切り、登録したコミュニティイベント前のDM。再起動後も各通知は一度だけ送られ、停止していたボットが復帰しても古いリマインダーは送りません。
- リリースはインストール前に検証されます。インストーラーと自動アップデーターは、チェックサム確認に加えて、GitHubの署名付きビルド来歴記録により、リリースアーカイブがこのリポジトリのリリースワークフローで`main`上でビルドされたことをインストール前に確認するようになりました。2.0.9以降のリリースにはこの署名付き記録があります。サーバーがGitHub APIに接続できない場合にのみ`AUTO_UPDATE_ATTESTATION=off`を設定してください。

## [2.0.7] - 2026-11-28

### Added

- リマインダーのスヌーズボタン。チャンネルに投稿されるリマインダーに**Snooze 10 min**と**Snooze 1 h**ボタンが付き、入力し直さずに後回しにできます。使えるのはリマインダーの対象メンバーだけで、スヌーズするとボタンは消えます。
- `/remind clear`で、待機中のリマインダーをすべて一度に取り消せます。
- ダイレクトメッセージで送られるリマインダーにもスヌーズボタンが付き、スヌーズしたものはダイレクトメッセージで再び届きます。
- チャットボットにリマインダーを頼めます。ボットにメンション（または`/chat ask`）して「remind me in 10m to check the harvester」や「remind me to refuel in 2 hours」と伝えると、`/remind me`と同じ実際のリマインダーを設定し、番号を教えてくれます。
- 嵐の通知を複数回出せるようになりました。`STORM_ALERT_MINUTES`に`60,10`のようにカンマ区切りで最大3つの時間を設定すると、嵐の1時間前と10分前にロールがメンションされます。各警告は再起動後も一度だけ送られ、遅れて起動したボットは期限の来ている最新の警告のみを送り、新しい警告はチャンネル内の前の警告を置き換えます。単一の数値も従来どおり使えます。

### Changed

- `/remind cancel`は、入力中に待機中のリマインダーを時刻と本文付きで表示するようになり、番号を調べるために先に`/remind list`を実行する必要がなくなりました。

## [2.0.6] - 2026-11-28

### Added

- 嵐の通知。`STORM_ALERT_ROLE_ID`にロールを設定すると、ボットは各コリオリの嵐の開始前（既定は60分前、`STORM_ALERT_MINUTES`、5～720）に、嵐チャンネルで一度だけそのロールにメンションします。嵐パネルと`/storm`にはロールを付け外しする**Storm alerts**ボタンが付き、通知を受けるかどうかをメンバーが選べます。各嵐の通知は再起動後も一度だけで、次の通知が出ると前の通知は削除されます。ボットにはロール管理権限と、通知ロールより上位のロールが必要です。いずれかの設定値が誤っていると通知のみが無効になりコンソールに警告が出ます。嵐パネルは引き続き動作します。
- `/remind`：個人リマインダー。`/remind me in:2h30m what:Refuel the ornithopter`は時間になると同じチャンネルでメンションし、`private:true`ならダイレクトメッセージを送ります。時間は`10m`、`2h30m`、`1d 4h`、`1 week`または分数で、1分から365日まで指定できます。`/remind list`で待機中のリマインダーを表示し、`/remind cancel`で削除します。リマインダーはPostgreSQLに保存されるため再起動後も残り、ボット停止中に期限が来たものは復帰時に遅延と記して送られます。各メンバーの待機中は最大25件で、リマインダーは設定した本人にのみ通知します。

### Fixed

- ボット起動後に音楽がボイスチャンネルに参加できないことがありました。Discordは再起動前のままボットがチャンネルにいると表示することがあり、その上から参加するとタイムアウトする場合がありました。ボットは残った接続を先に切ってから参加します。中途半端な参加がその後の試行を妨げることもなくなり、起動時にサーバーがまだ読み込まれていない場合は、Lavalinkの再接続を待たず30秒後に再確認します。コンソールには参加できない理由（一度、その後失敗が続く間は5分ごと）と参加できたことが表示され、ボットは自動で再試行し続けます。

## [2.0.5] - 2026-11-27

### Added

- `/leaderboard dungeons`：ダンジョンと難易度ごとの最速記録を、パーティーと集計した挑戦回数とともに表示します。ダッシュボードのダンジョンリーダーボードと同じConsoleの記録を使います。Solariランキングは`/leaderboard solaris`になりました。
- 完了した提案はロックされます。提案が追加済みになると、スレッドの更新で投稿がロックされたことを伝え、ボットは投稿をロックして閉じます。スタッフがボタン、コマンド、手動のAddedタグのいずれを使っても、GitHubの自動処理が移動しても同じです。起動時に、すでにAddedだった古い投稿にも一度だけ適用します。スタッフ自身がロックした投稿はそのままで、Addedから戻すと再び開きます。`SUGGESTIONS_LOCK_ADDED=false`で無効にできます。
- 提案用のスタッフパネルチャンネル。`SUGGESTIONS_STAFF_CHANNEL_ID`に非公開チャンネルを設定すると、すべての提案について、タイトル、投稿者、ステータス、本文の冒頭、ステータスボタンを含むパネルがそこに作られ、スタッフは投稿を開かずに提案を変更できます。パネルからの変更は、投稿内のボタンと同じようにスレッドに投稿されます。パネルはスレッドや自動処理による変更にもすべて追従します。古い提案は起動時にパネルが作られ、削除された投稿のパネルは削除されます。

### Changed

- 変更履歴の投稿はバージョン順になり、各リリースのボットとダッシュボードの投稿が並ぶようになりました：Bot 2.0.0、Dashboard 2.0.0、Bot 2.0.1、Dashboard 2.0.1、以下同様です。投稿に失敗するとボットは停止してそこから再試行するため、新しいリリースが古いものより上に投稿されることはありません。順序を保つため、変更履歴フォーラムは作成日順に並びます。
- 変更履歴の投稿がすっきりしました：タイトルにリリースの見出しを表示し、カードには1行でリリースの種類と日付、引用形式の見出し、短い「In this release」の概要（例：`✨ Added 3 · 🐛 Fixed 2`）、完全な変更履歴とGitHubリリースへのリンクを表示します。各セクションにはアイコンが付き、1ページだけのノートに「part 1 of 1」と表示されなくなりました。
- 2.0.5は初回起動時に、以前変更履歴チャンネルに投稿したリリース投稿を削除し、すべてのリリースを新しい順序とレイアウトで再投稿します。削除するのはボット自身のリリース投稿だけで、メンバーの投稿やボットの他の投稿には触れません。これにはスレッド管理（フォーラム）またはメッセージ管理（テキストチャンネル）の権限が必要です。古い投稿を削除できるようになるまで新しい投稿はせず、不足している権限をログに記録します。
- チャットボットのAIモデルは、最初のメッセージではなくボット起動直後にダウンロード（未取得の場合）と読み込みを行うため、誰かが質問する前に準備が整います。ダウンロード中もボットはオンラインで、ルールに基づいて回答します。

### Fixed

- 近接チャットを、ゲームが実際に送る方法で取得するようになりました。ゲームは近接チャットを`chat.proximity`にリダイレクトしており、ブリッジは、`chat.proximity`宛てのコピーだけを通す非公開のheaders exchange経由でブローカーの`chat.intercept`フィードを受信するため、ウィスパー、ギルド、パーティーチャットがボットに届くことはありません。発言者はブローカーで認証されたユーザーから判定し、コピーは統合して各メッセージを一度だけ投稿します。`CHAT_BRIDGE_PROXIMITY=on`であればリスナーは既定でオンです。**ボットのRabbitMQユーザーには、`arrakis-chat-filter-*` exchangeと`chat.intercept`への新しい権限が必要です。** コマンドは`guides/rabbitmq-discord.md`の「Proximity chat」に記載しています。
- チャットボットのAIモデルは、ボット稼働中は完全にメモリに保持されます（必要時にディスクから読まなくなり、アイドル中にシステムがページアウトできなくなりました）。モデルの読み込み中に届いたメッセージは、AIを飛ばさず読み込み完了を待ちます（最大45秒、「typing…」を表示）。読み込み前にボットは、すでに使用している分に加えて実際に空いているメモリを確認するため、モデルの読み込みでサーバーがメモリ不足になり再起動されることはありません。
- `/leaderboard`に誰も表示されませんでした。Consoleのプレイヤー一覧で`player_id`を探していましたが、一覧ではキャラクターIDが`actor_id`という名前のため、全プレイヤーが除外されていました。正しいIDを読むようになり、使えるIDがないプレイヤー一覧は、空のランキングではなくエラーとして報告されます。
- `/leaderboard solaris`（およびチャットボットの「who's the richest?」）は、銀行に預けたSolariも数えるようになりました。プレイヤーの合計は銀行のSolari Creditと所持しているSolarisコインの和で、各行に両方を表示します。
- チャットボットのAIモデルは、自身の古い記憶から回答していました（「I'm not aware of a release date for Dune Part 3」）。世間話以外のメッセージ（疑問符のある質問に限りません）では、まず検索するようになりました。上位のWikipedia記事の冒頭とゲームwikiの上位結果を読み、記憶よりもそれらを信頼するよう指示され、返信の下に出典を表示します。出典に答えがない場合にのみ「分からない」と答えます。

- `CHATBOT_AI`がオンで、`CHATBOT_AI_MODEL`が引用符付きの`"small"`のような認識できない値の場合、2.0.4が起動に失敗することがありました（アップデーターは2.0.3に戻しました）。チャットボットのAI設定の誤りは、AIモデルのみを無効にして、設定名を示す警告をコンソールに出すようになりました。ボットとチャットボットの他の機能は通常どおり起動します。
- AI設定は、パネルや`.env`ファイルの書き方に合わせて読み取るようになりました：前後の引用符と末尾の`# comment`は無視し、`CHATBOT_AI`は`1`/`0`、`yes`/`no`、`on`/`off`も受け付け、`CHATBOT_AI_MODEL`は`3b`/`8b`、`hf:owner/repo:quant`、huggingface.coのファイルリンクも受け付けます。

## [2.0.4] - 2026-11-27

### Added

- Discordチャットブリッジの近接チャット。`CHAT_BRIDGE_PROXIMITY=on`で有効にすると、ゲーム内の周囲のチャットが`[Hagga Basin · Proximity]`のラベル付きで、各マップのブリッジチャンネル、または`CHAT_BRIDGE_PROXIMITY_ROUTES`で指定した専用チャンネルに表示されます。受信専用で、既定ではオフです。ブリッジは`chat.map`から取得し、任意で`CHAT_BRIDGE_PROXIMITY_INTERCEPT=on`によりブローカーの`chat.intercept`フィードからも取得します。ウィスパー、ギルド、パーティーチャットは中継されません。
- チャットブリッジは、各ゲームチャット種別を初めて確認したときに記録します（本文は記録しません）。そのため、お使いのゲームが近接チャットをRabbitMQ経由で送っているかを確認できます。`guides/rabbitmq-discord.md`の「Proximity chat」をご覧ください。
- チャットボットが独自のAIモデルを実行できるようになりました。`CHATBOT_AI=true`を設定すると、ボットはHugging Faceからモデルを一度ダウンロードし、SHA-256と照合して、llama.cppによりCPU上で自ら実行します。外部のAIサービスもAPIキーも不要です。モデルはボットがすでに知っていること（FAQ、教えた回答や学習した回答、ウェブ検索結果）、気分、直近の数件のメッセージを受け取るため、本当の会話ができます。FAQとスタッフが教えた回答は引き続き一字一句そのまま返し、リアルタイム情報（レベル、嵐、サーバー状態、天気）は引き続き実際の情報源から取得します。モデルが読み込めない、メモリが不足する、`CHATBOT_AI_TIMEOUT_SECONDS`より時間がかかる場合は、ルールに基づいて回答します。`CHATBOT_AI_MODEL`は`small`（Llama 3.2 3B：サーバーに約8 GBのメモリが必要、返信は約4～10秒）または`large`（Qwen 2.5 7B：約12 GB、約12～30秒）です。その他の設定：`CHATBOT_AI_MODEL_SHA256`、`CHATBOT_AI_MODEL_DIR`、`CHATBOT_AI_THREADS`、`CHATBOT_AI_CONTEXT`、`CHATBOT_AI_MAX_TOKENS`。
- チャットボットに聞けることが増えました。すべて無料でAPIキー不要です：単語の定義（`define melange`、Wiktionaryから）、世界各地の天気（`weather in London`、Open-Meteoから）、ニュースの見出し（`tech news`、BBC Newsから）、価格とプレイ人数付きのSteamゲーム情報（`steam Dune Awakening`）、通貨換算（`100 usd to eur`、欧州中央銀行のレート）、新しいジョーク。

### Fixed

- チャットボットは、検索する前に何を聞かれているのかを判断するようになりました。「Who is IShowSpeed from youtube google it」は、登録者数の多いYouTubeチャンネル一覧ではなくIShowSpeedを調べます。「google」「search for」「who is」「the youtuber」などの言い回しが検索語に混ざることもなくなりました。
- ウェブからの回答は、ページが本当に質問した内容に関するものである場合にのみ返します。それ以外の場合、チャットボットは明確な情報が見つからなかったと伝えます。回答は短くなり、チャットの返信らしい文体になりました。
- チャットボットは同じメッセージに二度返信しなくなりました。
- 起動はしたものの準備完了の行を出力しなかったアップデートがあると、更新スーパーバイザーが永久に待ち続け、そのサーバーは再起動するまで更新を確認しなくなっていました。スーパーバイザーは、`AUTO_UPDATE_HEALTH_SECONDS`の2倍が経過すると、そのバージョンをロールバックするようになりました。これが2.0.1から2.0.2に更新したダッシュボードが再び更新されなかった原因です（2.0.2はeggが待つ準備完了の行を出力しませんでした）。アップデーターはダッシュボードと共有しています。

## [2.0.3] - 2026-11-27

### Added

- 独自の記憶と感情を持つ自作チャットボット。外部AIやAPIキーを使わず、完全にボット内で動作します。ボットにメンションするか、回答に返信するか、`/chat ask`で話しかけてください。メンションには必ず返信します。FAQパネルからサーバーの質問に答え、どのコマンドが何をするかを説明し、あなたのレベル、レベルとSolariのリーダーボード、次のコリオリの嵐、ゲームサーバーの状態、最新リリースの新機能を調べます。簡単な計算、サイコロ、コイントス、雑談もでき、知らないことは知らないと言います。
- チャットボットはチャットから学習します。公開チャンネルでメンバーが誰かの質問に答えると（返信、または3分以内）、その質問と回答をPostgreSQLに記憶し、再起動後も保持します。後で知っていることを聞かれると、メンバーに15秒の先行時間を与えてから自分で答え、他の誰かが先に答えた場合や自信がない場合は黙っています。学習した回答には元のメッセージへのリンクが付きます。メッセージを削除するとそこから学んだことを忘れ、`/chat optout`であなたからの学習を止めて学習済みの内容を忘れます。スタッフは`/chat learned`、`/chat unlearn`、`/chat purge`で学習内容を確認・削除でき、`/chat teach`で直接回答を教えることもできます。
- チャットボットには感情があります。優しくされると元気になり、失礼な態度を取られると落ち込みます（傷つきますが、言い返すことはなく手助けを続けます）。気分は数時間かけて穏やかな状態に戻ります。「how are you?」には今の気持ちで答え、好きなメンバーにはより温かく挨拶し、`/chat mood`で気分を確認できます。気分と親密度は保存されるため再起動後も残ります。
- チャットボットはオンラインで調べ物ができます。答えが分からないときや「search for …」と言われたときは、ゲームwiki、DuckDuckGoのインスタントアンサー（厳格なセーフサーチ）、Wikipediaを確認し、短い要約と出典リンクを返信します。無料でキーは不要です。これらの決まったサイトに検索語を送るだけで、メンバーが投稿したリンクを開くことはなく、露骨または有害な検索は拒否し、結果をキャッシュし、1分あたり20件に制限しています。設定：`CHATBOT_WEB`、`CHATBOT_WEB_WIKI_URL`、`CHATBOT_WEB_PER_MINUTE`、`CHATBOT_WEB_AUTO`（オフのため、頼まれていない回答はオフラインのままです）。
- チャットボットの設定：`CHATBOT_ACCESS`（既定は全員）、`CHATBOT_CHANNEL_IDS`、`CHATBOT_LEARN`、`CHATBOT_LEARN_CHANNEL_IDS`、`CHATBOT_LEARN_LIMIT`、`CHATBOT_AUTO_REPLY`、`CHATBOT_AUTO_CHANNEL_IDS`、`CHATBOT_AUTO_CONFIDENCE`、`CHATBOT_AUTO_DELAY_SECONDS`、`CHATBOT_AUTO_COOLDOWN_SECONDS`。詳しくは`guides/chatbot.md`をご覧ください。

### Fixed

- 自動更新が`Conflict: package-lock.json (modified locally since it was installed)`で停止することがありました。このファイルはnpmが自動で書き換えるもので（eggの再インストール時など）、あなたが加えた変更ではありません。アップデーターは停止せず、常に`package-lock.json`と`npm-shrinkwrap.json`をリリース版に置き換えるようになりました。あなた自身が編集したファイルは引き続き保護されます。

- すべてのコンソール行が共通のレイアウトを保つようになりました。コンソール幅（幅を報告しないPterodactyl内では120桁）より長いメッセージは、タイムスタンプの下に折り返さず、自身のスコープの下のインデントされた行に続くため、メトリクス行が読みやすいままになります。12文字の列より長いスコープは短い名前で表示されます（`SHARD MANAGER`は`SHARDS`になりました）。素の`[updater] Update to 2.0.2 is healthy.`の行は、2.0.2をインストールした2.0.1の更新スーパーバイザーが出力したものです。2.0.2以降、スーパーバイザーは共通のスタイルで出力します。

### Upgrading

- この競合で2.0.1から進めないサーバーは2.0.1のアップデーターで動いているため、まだこの修正がありません。パネルのFile Managerで`package-lock.json`を削除し、サーバーを一度再起動してください。その後、更新により最新リリースとそのロックファイルがインストールされます。

## [2.0.2] - 2026-11-27

### Added

- 即時更新：更新スーパーバイザーは、新しいリリースを公開から約30秒以内にインストールできます。`AUTO_UPDATE_SIGNAL_URL`にダッシュボードの`https://<your dashboard>/api/v2/updates/signal`を設定すると（ダッシュボードは署名付きのGitHub Webhookでリリースを知ります）、`AUTO_UPDATE_SIGNAL_SECONDS`（既定30）ごとに確認します。このシグナルは確認を早めるだけで、リリースは引き続きGitHubから取得して検証し、チャンネル、バージョン固定、メンテナンス時間帯、スキップしたバージョン、ロールバックも適用されます。設定しない場合は、従来どおり定期確認します。
- 提案アシスタントが自動で動くようになりました。15分ごとにボットとダッシュボードのGitHubリポジトリを読み取り（読み取り専用、GitHubのレート制限を守るキャッシュ付きリクエスト）、一致する提案を先へ進めます：オープンなissueがあればPlanned、プルリクエストやコミットがあればIn Progress、リリースされればImplementedになります。移動のたびに作業へのリンク付きの返信を投稿し、パネルに一覧表示します。スタッフのボタンは上書き手段として残ります：自動処理はBack burner、Not doing、Addedを変更せず、投稿を後戻りさせることもありません。設定：`SUGGESTIONS_AUTOPILOT`、`SUGGESTIONS_GITHUB_REPOS`、`SUGGESTIONS_GITHUB_TOKEN`、`SUGGESTIONS_GITHUB_INTERVAL_MINUTES`、`SUGGESTIONS_AUTOPILOT_THRESHOLD`。
- 提案アシスタントと会話できます。提案の投稿でメンションし、進捗、似た投稿、要約、意見を自分の言葉で尋ねてください。投稿のステータス、リンクされたGitHubの作業、議論をもとに答え、日付を勝手に作ることはなく、質問した人にのみメンションします。新規投稿への返信は投稿の要点を引用し、よく似た以前の投稿を示し、投稿が短い場合は追加の質問をします。要約は平易な一文のまとめから始まります。
- 古い提案は起動時に一度だけ追いつきます：アシスタントパネルがない投稿に、誰にもメンションせず、カテゴリとUnder Reviewのタグとパネルが付きます（`SUGGESTIONS_CATCHUP`）。

### Changed

- ボット、ダッシュボード、更新スーパーバイザーのコンソールスタイルを統一しました：同じ`date time ● LEVEL SCOPE │ message · key = value`形式の行、スコープの色、バナー（バージョン付き）です。ターミナルやPterodactylでは起動時にコンソールが消去され、更新スーパーバイザーの行（`UPDATES`）も`[updater] ...`ではなく他と同じ見た目になりました。より多くの種類のフィールドで秘密情報が隠され、同じオブジェクトが繰り返されてもログ行が崩れなくなりました。

### Fixed

- Pterodactylでコンソールの色が戻りました。2.0.1以降、更新スーパーバイザーがボットの出力を中継するため、ボットがターミナルを認識できず色を無効にしていました。Pterodactylコンテナ内では色が有効のままになります。`LOG_COLOR=never`または`NO_COLOR`で無効にできます。

- 2.0.0でインストールしたサーバーは自動更新に移行できませんでした：ファイルにアップデーターがなく、`package.json`にアップデーターが読み取るリリース設定がないためです。このようなサーバーをパネルから再インストールすると、検証済みのアップデーターファイルと`.arrakis/bootstrap.json`（リリース設定）のみが追加され、既存のファイルは変更されず、設定すべき起動コマンドが案内されます。その後、アップデーターは次回起動時に最新リリースをインストールし、`.env`、証明書、あなた自身のファイルは保持されます。

### Upgrading

- 2.0.0のまま稼働しているサーバーの場合：PostgreSQLをバックアップし、新しいeggをインポートして**Reinstall Server**を選び、**Admin → Servers → Startup**で起動コマンドを`cd /home/container && exec node scripts/updater/supervisor.mjs`に設定して再起動してください。eggをインポートしても既存サーバーの起動コマンドは変わりません。手順は`guides/automatic-updates.md`にあります。
- すでにアップデーター付きの2.0.1を使っているサーバーは、自動で更新されます。

## [2.0.1] - 2026-11-26

### Added

- Pterodactylの自動更新。eggは更新スーパーバイザーを起動し、起動時と定期的に検証済みリリースをインストールします：安定版またはプレリリースチャンネル、`RELEASE_TAG`によるバージョン固定、確認間隔、任意のUTCメンテナンス時間帯、任意の読み取り専用GitHubトークン（`AUTO_UPDATE_*`）。各リリースはチェックサム、GitHubのダイジェスト、新しいファイル単位のマニフェストで検証され、ボットを停止する前にステージングフォルダーでビルドされ（ネイティブの`canvas`確認を含む）、起動しない場合はロールバックされます。`.env`、証明書、独自フォルダーなど、あなたが変更・追加したファイルは上書きされません。競合する更新はスキップされ、各パスが記録されます。
- `CONSOLE_TIMEOUT_MS`でDune Consoleへのリクエストのタイムアウトを設定します（既定30秒）。
- フォーラムチャンネルの変更履歴。`ANNOUNCEMENT_CHANNEL_ID`をフォーラムに指定すると、各リリースが`Bot v2.0.1 release notes`のようなタイトルの個別の投稿になります：バージョン、日付、要約、リンクを含む短いカードの後に、完全なノートが必要な数のメッセージに分割されて順に続きます。投稿には製品（`Bot`、`Dashboard`）とリリース種別（`Major`、`Minor`、`Patch`）のタグが付き、ボットは起動時に既存のタグを重複させずに不足分を作成します。テキストチャンネルやアナウンスチャンネルも引き続き使えます：短いカードが投稿され、完全なノートはそのスレッドに入ります。ボットのリリースは引き続きダッシュボードのリリースより先に投稿されます。
- 提案フォーラムアシスタント：新しい提案投稿にタグを付け、さまざまな言い回しで提案者に返信し、似た投稿を一覧表示し、長い議論を要約し、各投稿にスタッフ専用のステータスパネル（Planned、Working on it、Back burner、Not doing、Added）を追加します。有料AIサービスなしでローカル動作します。
- `/suggestions`コマンド：`similar`、`summary`、`status`、`panel`に加え、`feature start`、`link`、`done`、`list`で、ある作業が対象とするすべての提案をIn Progress、次いでImplementedに移せます。
- 新しい任意の設定`SUGGESTIONS_FORUM_CHANNEL_ID`、`SUGGESTIONS_AUTO_TAG`、`SUGGESTIONS_STATUS_PANEL`、`SUGGESTIONS_NOTIFY_AUTHOR`、`SUGGESTIONS_CREATE_TAGS`、`SUGGESTIONS_DUPLICATE_THRESHOLD`、`SUGGESTIONS_AUTO_SUMMARY_MESSAGES`、`SUGGESTIONS_BACKFILL_LIMIT`。詳しくは`guides/suggestions.md`をご覧ください。

### Fixed

- Discord Activitiesを有効にした後も、スラッシュコマンドが再び登録されるようになりました。DiscordはActivity用にEntry Pointコマンドを追加し、それを含まないボットのグローバルコマンド同期を拒否していた（エラー50240）ため、`/poker`や新規・変更されたコマンドが同期されませんでした。ボットは同期時にEntry Pointコマンドを維持するようになりました。
- 長い変更履歴が途中で切れなくなりました。起動のたびにボットは投稿済みのリリースを確認し、ノートを含んでいた古いカード（Dashboard v2.0.0など）からリリースのスレッドや投稿へノートを移し、不足部分を追加し、変更された部分を修正します。正しい投稿はそのままで、リリースが二度告知されることはありません。
- リリースワークフローの公開ジョブが、`gh release create`にリポジトリ名を指定するようになりました。チェックアウトがないため、2.0.0のリリースはビルド成功後に「not a git repository」で失敗していました。

### Changed

- ログが読みやすくなりました。エラーはスタック付きのJSONブロックではなく、`Name: message`の1行で表示されます。スタックトレースを見るには`LOG_LEVEL=DEBUG`を設定してください。Discord APIのエラーメッセージは本番環境でも表示されます。
- `METRICS`行は1分ごとではなく30分ごとに出力されます（`LOG_LEVEL=DEBUG`では引き続きすべてのサンプルを表示）。ゲートウェイやPostgreSQLの停止、クエリの接続待ち、イベントループの遅延、Discordのレート制限、サーキットの開放、状態の変化があるときは、引き続き警告とともに即時出力されます。`HEALTH_FILE`は毎回の間隔で更新されます。
- RabbitMQチャットは、再試行のたびではなく異なる接続の問題ごとに一度だけ警告し、10回ごとに短い要約を繰り返し、復旧に要した試行回数を示します。
- 起動ログに、サーバー、ハニーポットチャンネル、チケットパネルチャンネルの名前がIDと並んで表示され、dotenvは独自のバナーを出力しなくなりました。
- 依存関係の更新：discord.js 14.28.1、amqplib 2.4.1、pg 8.23.1、dotenv 18、ESLint 10、Vitest 5.1、最新のGitHub Actionsバージョン。
- Dune Consoleの停止時のログが静かで分かりやすくなりました：個々の読み取りの失敗や再試行はDEBUGで記録し、停止が続く場合は警告を1件（要約は最大10分に1回）、復旧は1行で記録します。書き込みの失敗は引き続き警告し、再試行はしません。記録されるルートにプレイヤーIDやアカウントIDは含まれなくなりました。
- Consoleの読み取りは、ジッター付きの指数バックオフで再試行し、短い`Retry-After`に従います。
- Pterodactylのeggは、認証情報の変数（`TOKEN`、`CONSOLE_API_KEY`、`ADAPTER_TOKEN`、`API_KEY`、`DATABASE_URL`、`RABBITMQ_URL`、`LAVALINK_PASSWORD`、`AUTO_UPDATE_GITHUB_TOKEN`）をサーバーオーナーとサブユーザーから隠します。入力はパネル管理者が行います。既存の環境への再インストールでファイルが変更されることはなくなりました。
- READMEはダッシュボードと同じ構成になりました。詳細な機能ドキュメントは`guides/features.md`に移し、`guides/README.md`にすべてのガイドを一覧にしています。
- 動作を変えないコード整理：未使用のエクスポートと未使用のリクエストロガーを削除し、重複していたcanvas、記録チェック、チケットのテキストエスケープの補助関数を共通化し、不要な`@types/amqplib`を削除し（amqplibは型を同梱）、ボットがすでにインポートしていた`@sapphire/utilities`を依存関係に宣言しました。
- 信頼できないデータの扱いを厳格化：ゲーム内チャットのメッセージ、`CHAT_BRIDGE_ROUTES`、プレイヤー一覧の行は、型のないJSONとして読むのではなく、フィールドごとに検証します。JSONの数値で書かれたルートIDは拒否されるようになりました。18桁の数値はJSONで精度が失われるため、文字列で書いてください。監査ログポーラーのタイマーは、Discord.jsが通常のコールバックを期待する箇所にpromiseを渡さなくなり、パネルは共通のアクセントカラー補助関数を使います。
- リリースワークフローは`main`のCI実行に対してのみ開始するため、プルリクエストやリリースブランチへのプッシュで、スキップされたリリース実行が作られなくなりました。
- リリース履歴は2.0.0から始まります：データベース移行2は、1.x以前のリリースの保存済み変更履歴告知レコードを削除します。他のデータには触れません。

### Upgrading from 2.0.0

- `RELEASE_TAG`を`v2.0.1`または`latest`にして再インストールしてください。新しい設定は任意です。
- データベース移行2は初回起動時に実行され、1.xリリースの変更履歴告知レコードを削除します。実行後は2.0.0がそのデータベースに対して起動を拒否するため、ロールバックの可能性がある場合は先にバックアップを取ってください。
- 初回起動後、ログに`50240`エラーなしで`Global application commands synchronized`が表示され、Discordに`/poker`が現れることを確認してください。
- 自動更新を利用するには、新しいeggをインポートし（または起動コマンドを`node scripts/updater/supervisor.mjs`に変更し）、`guides/automatic-updates.md`に従ってください。先にデータベースのバックアップを取ってください：データベース移行を含むリリースは、アップデーターだけではロールバックできません。
- 変更履歴フォーラムを使うには、フォーラムチャンネルを作成して`ANNOUNCEMENT_CHANNEL_ID`に設定し、ボットにView Channel、Send Messages（Create Posts）、Send Messages in Threads、Read Message History、Attach Files、Embed Links、Manage Channels（タグ用）の権限を与えてください。新しいチャンネルには両アプリの2.0.xの各リリースが1投稿ずつ、ボットから先に投稿されます。古いチャンネルの投稿はそのまま残ります。
- eggを再インポートすると認証情報の変数は非表示になります。パネル管理者が**Admin → Servers → Startup**で確認してください。

## [2.0.0] - 2026-11-25

### Highlights

- 1つの利用の多いサーバーで安定して動くように作られています：データベースプールの分離、アーカイブの一括書き込み、上限付きキャッシュ、遅いサービス向けのサーキットブレーカーとクールダウン、PostgreSQLの停止中も動き続けるボット。
- 全面的な監査後のセキュリティ強化：ボットは許可されたサーバーのみを対象とし、ネットワークポートを開かず、認証情報付きリクエストのリダイレクトを拒否し、外部からの応答に上限を設け、既定ではメンションしません。
- 新しい`/poker`は、ダッシュボードがホストするプレイマネー式のテキサスホールデムDiscord Activity、Arrakis Hold'emを起動します。新しい`/leaderboard`はプレイヤーをSolariで順位付けします。
- ボットとダッシュボードのリリース告知は、ダッシュボードの変更履歴APIから製品名付きで取得するようになり、Discordへの投稿はボットのみが行います。
- すべてのパネルが統一感のある新しい見た目になり、公開済みのパネルはその場で更新されます。
- リリースはコンテナイメージではなく、チェックサム付きのソースアーカイブとNode.js 24のPterodactyl eggとして提供されます。

### Upgrading from 1.11.7

- まずPostgreSQLデータベースとサーバーの`.env`をバックアップしてください（[guides/operations.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md)）。
- 新しいPterodactylのeggをインポートし、`RELEASE_TAG`を`v2.0.0`または`latest`にして再インストールしてください。GHCRイメージは公開されなくなったため、イメージ方式のサーバーは設定を新しいeggに移行する必要があります。
- `DASHBOARD_URL`に、`/api/v2/changelog`を提供するダッシュボードのHTTPSオリジンを設定してください。リリース告知には引き続きPostgreSQLが必要です。
- 任意の設定：`ALLOWED_GUILD_IDS`（既定は`GUILD_ID`）、`DATABASE_POOL_MAX`、`DATABASE_BACKGROUND_POOL_MAX`、`DATABASE_STATEMENT_TIMEOUT_MS`、`RUNTIME_METRICS_INTERVAL_SECONDS`、`HEALTH_FILE`、`MESSAGE_ARCHIVE_RETENTION_DAYS`（既定はオフ。削除は元に戻せません）。詳しくは`.env.example`をご覧ください。
- `/poker`を使うには、ボットのDiscordアプリケーションでActivitiesを有効にし、ルートURLをダッシュボードのホストにマッピングして、ダッシュボードで`POKER_ACTIVITY_ENABLED=true`を設定してください（[guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)）。
- 初回起動時、移行はアドバイザリロックのもとで一度だけ実行され、ボットはより新しいスキーマに対する起動を拒否します。`METRICS`のログ行が`ready=yes`を示すことを確認してください。ロールバックする場合は、手順書に従ってアップグレード前のバックアップを復元してください。

### Added

- ランタイム指標：`RUNTIME_METRICS_INTERVAL_SECONDS`（既定60）ごとに、イベントループの遅延、メモリ、ゲートウェイping、データベースへの到達性とプールの逼迫度、アーカイブバッファの量、Discordのレート制限、開いている外部サーキットを1行にまとめた状態要約と警告を出力します。`HEALTH_FILE`を設定すると、コンテナのヘルスチェック用にJSONでも書き出します。ボットは引き続きポートを開きません。
- バージョン管理されたデータベース移行：`schema_migrations`テーブル、アドバイザリロックのもとで一度だけ適用される順序付き移行、より新しいリリースのスキーマに対する起動の拒否。
- レイテンシ予算を持つ負荷テストと長時間テスト（`npm run test:load`、CIでも実行）、週次でグループ化されたDependabot更新、バックアップ、復元訓練、状態指標、ロールバック手順を含む[運用手順書](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/operations.md)。
- `/poker`を追加しました。Arrakis Control Dashboardがホストするプレイマネー式のテキサスホールデムDiscord Activity、Arrakis Hold'emを開き、最大4人でAI対戦相手も任意で参加できます。チップはSolariではありません。ボットはActivityを起動するだけで、Discordが拒否した場合はメンバーに非公開で通知します。ボットのアプリケーションでActivitiesとURLマッピング、ダッシュボードで`POKER_ACTIVITY_ENABLED=true`が必要です。詳しくは[guides/poker.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/poker.md)をご覧ください。
- ダッシュボード向けに、日付付きのボットリリース履歴の決定的なエクスポートを追加しました（`scripts/sync-dashboard-changelog.mjs`）。形式の検証と、無関係なファイルを上書きしない保護が付いています。公開ノートを人が確認できるよう、意図的に手動にしています。詳しくは[guides/changelog-synchronization.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/changelog-synchronization.md)をご覧ください。
- ページ送り付きの公開Solariリーダーボード`/leaderboard`を追加しました。Dune Consoleのプレイヤー一覧とプレイヤーごとの`solaris-coin`合計でプレイヤーを順位付けし、残高は10進文字列で保持し、順位を5分間キャッシュし、First/Previous/Next/Lastの操作は15分間、実行者に限定されます。`/help`のCommunity & Worldに掲載されています。

### Changed

- 既定では1シャードで動作します（`TOTAL_SHARDS=1`）。`auto`も引き続き指定できます。1つのサーバーは常に1つのシャードが担当します。
- 時間のかかる処理の前にインタラクションを受け付けます。グループ化コマンドのロール確認はRESTで取得せず、インタラクションと一緒にDiscordが送るロールを読み、`/bot reload`は先に保留応答し、フォームを開く前に必要な検索（チケット、チケットレビュー、プレイヤー連携、ボイスの名前と上限）には2秒の制限があります。
- Dune Consoleとホスティングパネルの呼び出しは、API領域ごとのサーキットブレーカー（5回失敗で30秒開放）、上限付きキューを持つ同時実行制限、実行中の同一読み取りの共有を使います。`/server status`と嵐マップの読み取りは10～15秒キャッシュされます。
- 遅いサービスを呼び出すコマンドにユーザーごとのクールダウンを設けました：`/server status`、`/server vps`、`/player list`、`/player profile`、`/backup list`は10秒、更新確認は30秒、バックアップの作成、インポート、ダウンロードは60秒。
- レベル、リーダーボード、実績、メンバーの各カードはワーカースレッドでPNGをエンコードし、静的なパネルバナーはキャッシュされるため、画像処理がゲートウェイを妨げなくなりました。
- PostgreSQLの停止でボットが止まらなくなりました。起動時は待機してバックオフしながら再試行し、稼働中に切れた接続は記録され、次のクエリで置き換えられます。
- リリース告知は、ボットのすべての新リリースを必ずダッシュボードより先に、各製品は古い順に投稿するため、最新リリースがチャンネルの一番下になり、毎回同じ順序で投稿されます。Discordの1メッセージに収まらないノートは、途中で切らずに最大4件の続きのメッセージ（「part 2 of 3」）で続きます。1件の受領記録がリリース全体を対象とするため、再投稿されることはありません。
- 1つの利用の多いギルド向けの安定性：サイズとステートメントタイムアウトを設定できる対話用とバックグラウンド用のPostgreSQLプールの分離（`DATABASE_POOL_MAX`、`DATABASE_BACKGROUND_POOL_MAX`、`DATABASE_STATEMENT_TIMEOUT_MS`）、編集・削除・終了の前にフラッシュされる上限付きバッファによるメッセージアーカイブの一括挿入、メンバーごとのクールダウン中のXPのデータベース処理の省略、スイーパーによるDiscordメッセージキャッシュの制限、任意のアーカイブ保持期間の追加（`MESSAGE_ARCHIVE_RETENTION_DAYS`、既定はオフ）。
- CIとリリースのセキュリティをダッシュボードに合わせました：アクションのバージョンを固定し、マージキューとV2のプッシュを検証し、別の公開ジョブに書き込み権限を与える前にチェックサム付きのソース成果物を検証します。
- ボット固有のGHCRイメージのリリースとeggを、チェックサム付きのソースアーカイブとNode.js 24のPterodactylインストーラーに置き換えました。イメージ方式の既存の環境は、新しいeggをインポートして再インストールするか、設定を移行する必要があります。
- リリース告知をGitHubではなくダッシュボードの公開変更履歴APIから読み取るようになりました。`DASHBOARD_URL`を設定し、APIを備えたダッシュボードをデプロイしてください。データが古い、不完全、または利用できない場合は、投稿と再実行を一時停止します。既存のPostgreSQLの受領記録は引き続き使われます。
- 変更履歴の処理をすべて、1つの製品レジストリを持つ`modules/changelog/`に移しました。各Discord投稿は見出しの下に製品名（DiscordボットまたはWebダッシュボード）を示し、製品ごとのアクセントカラーを使い、両製品のDiscordへの投稿はボットのみが行います。既存の見出し、受領記録、履歴の取り込みは変わらないため、再投稿はありません。リリースカードは次回のパネル更新で新しいレイアウトになります。
- ダッシュボードのリリース応答を検証して上限を設け、HTTPタイムアウトと上限付きキャッシュを適用し、最後に正常だったデータには古いことを示します。チャンネルロック、永続的な告知の受領記録、削除済みメッセージの記録、再実行の保護は維持します。GitHubの変更履歴への代替取得はありません。
- リリース自動化は、packageとlockfileのバージョンを確認し、mainブランチのCI成功後に、各新リリースへSHA-256チェックサム付きのバージョン別ソースアーカイブを添付します。
- すべてのDiscordパネルをモダンな見た目に再設計しました：共通の藍色パレットと意味に応じた状態色（`panelStyle.ts`）、文頭のみ大文字のバナー文字、Dune風の文言や絵文字の代わりの中立的な表現、`data/images/`の全31画像の新しいグラデーションアートワーク（`node scripts/generate-panel-artwork.mjs`で再現可能）。画像ファイル名、パネルキー、カスタムID、コマンド名、ゲーム内のブリッジ名は変わらないため、公開済みパネルはその場で更新されます。ロール、ルール、ボット管理の見出しは変更されましたが、履歴の取り込みでは以前の見出しも認識されます。レベルカード、リーダーボードカード、告知カードは同じパレットを使います。`createDuneBanner`は`createPanelBanner`になりました。
- レベルロールの階級名と実績名は、既存のサーバーロールと対応しているため変更していません。

### Fixed

- セキュリティ：ボットは`ALLOWED_GUILD_IDS`（既定は`GUILD_ID`）以外のギルドから退出するようになりました。ただし、許可されたギルドが1つも存在しない場合は、どこからも退出しません。スラッシュコマンドは、ギルドへのインストールとギルド内の利用に限定して登録されます。
- セキュリティ：Dune Consoleのルートパラメーターの`.`と`..`を拒否し、認証情報付きおよび添付ファイルのリクエストのリダイレクトを拒否し、Dune Console、Discord Adapter、Convoyの応答サイズを制限し、設計図の監査ダウンロードをDiscordのCDNに限定し、ギルド外では`StaffOnly`の事前条件を拒否側にし、クライアントの既定を`allowedMentions: { parse: [] }`にしました。詳しくは[guides/security-audit.md](https://github.com/RealXKenny/Arrakis-Control-Bot/blob/main/guides/security-audit.md)をご覧ください。
- マネージャーの起動中に後続のシャードが失敗した場合、すでに実行中のシャードプロセスを停止します。
- 一度だけ行うリリース告知履歴の取り込みを10,000件のメッセージに制限しました。上限に達した場合は、不完全なスキャンによる重複のおそれを避けるため、取り込み完了とせず、告知も投稿せずに停止します。

### Removed

- 攻撃対象領域を減らすため、公開前にボット内の管理ダッシュボード機能（OAuth、セッション、レート制限、フレームワークブリッジ、ゲートウェイ）を削除しました。ボットはHTTPポートを一切待ち受けず、Discord-Dashboardベータ版にも依存しません。コードは、将来別途レビューして公開するためにgit履歴に残っています。リリース告知は引き続き`DASHBOARD_URL`経由でダッシュボードの公開変更履歴APIを読み取ります。

### Verification

- ビルド、lint、型チェック、全テストスイート、負荷テストと長時間テスト、本番依存関係の監査は、Node.js 24のCIで合格しています。
- 実際のDiscord（分割されたリリース投稿を含む）、PostgreSQL、Dune Console、Node.js 24でのPterodactylインストール、ポーカーのActivity起動、リリース公開は、リリース前に検証されていません。
