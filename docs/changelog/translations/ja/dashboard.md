# Arrakis Control Dashboard リリースノート（日本語）

<!-- docs/changelog/dashboard.md の翻訳です。原文と同じセクションと同じ項目数にしてください。違う場合、この翻訳は使われません。 -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **雪**: 雪の粒が、6本の枝を持つ本物の雪の結晶の形になりました。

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

### 新機能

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
- **Discordで銀行履歴**: `/bank history` で過去の入金と出金を10件ずつ表示します。ボット3.0.1が必要です。
- **Discordで自分の懸賞金**: `/bounty mine` で自分が出した懸賞金と、終了したものの結果を表示します。ボット3.0.1が必要です。
- **Discordで決闘**: `/duel` は2人のメンバーがプレイヤー銀行から同額を賭けて、コイントスかサイコロで勝負します。手数料はありません。ボット3.0.1、銀行、ソラリスプレイが必要です。
- **毎日のマーケットレポート**: ボットが1日1回、値上がりと値下がりの大きい品目を投稿できます。ボット3.0.1が必要です。
- **サイトのクリスマス演出を追加**: 隅にライトアップしたもみの木、ときどき通るサンタのそり、サイドバーの名前に帽子、ポータルにカウントダウン。

### 修正

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **翻訳版3.0.0ノートのボットバージョンを修正**: 公開されていないバージョンを指定していました。現在はボット3.0.0と記載しています。
- **報酬の受け取りでゲームサーバーの無応答を説明**: 「Internal server error」ではなく、より長く待ってから何も送信されていないことを伝えます。
- **シーズンページの正確性**: 受け取り数が受け取り可能な報酬と一致し、説明文が正しくなり、日付が読みやすくなり、履歴に未開始のシーズンを表示しません。
- **リセットはニューヨーク時間に**: 日次・週次の上限、レース、連続記録、期限は、00:00 UTC ではなくニューヨーク時間の午前0時に切り替わります。
- **時刻はあなたのタイムゾーンで**: UTC を表示していたページは、現地時間か、サーバーが書き込む箇所ではニューヨーク時間を使います。
- **「プロジェクトを支援」ボタン**: 上部バーの紫色のボタンから Ko-fi ページを開けます。

## [3.0.0] - 2026-12-21

### 新機能

- **Discordからメンバーに支払い**: `/bank pay` で自分の銀行から連携済みメンバーにSolarisを送れます（メモは任意、高額は確認あり）。ボット3.0.0が必要です。
- **コリオリ嵐のマップ表示**: 嵐の形成中とピーク時は、Deep Desertのライブマップに段階とワイプまでのカウントダウンを表示します。
- **XPブーストとレベルロール**: 管理者はDiscordボットページでXP2倍を予約し、レベルごとのロールを設定できます。ボット3.0.0が必要です。

## [2.1.1] - 2026-12-16

### 新機能

- **ギルド権限と銀行管理**：ギルドリーダーは Officer または Member に銀行、プロジェクト、募集、イベントの管理権限を委任できます。1日の引き出し上限と例外時の別管理者による承認、共有 Solaris 貯蓄目標も設定できます。
- **ライブマップツール**：オンラインプレイヤーの検索と追跡、ギルドへの位置共有（任意）、キーボード操作、ルートや距離の測定、ルートリンクの共有に対応しました。
- **ライブマップの新しいレイヤー**：スタッフが名前付き地点を追加できます。資源ヒートマップで採取場所を確認でき、**Spice by sector** では現在と過去8回のワイプ周期のフィールドを表示できます。
- **アクセシビリティとモバイル操作**：ハイコントラストテーマ、スクリーンリーダー対応のランキング並べ替え、スマートフォン用タブバー、12言語に対応した15ステップの初回ツアーを追加しました。
- **カジノ管理とコミュニティジャックポット**：日ごとの賭け上限、上限引き上げの待機期間、休止機能を追加。任意の週間ジャックポットには各ラウンドから設定した割合を積み立てます。
- **コミュニティイベントの拡充**：ギルド作戦をコミュニティカレンダーに表示でき、Discordから出席確認できます。投票、結果ページ、カレンダーリンク、週次・月次の繰り返しにも対応しました。
- **銀行、マーケット、賞金の履歴**：個人・ギルド銀行の取引をCSV出力し、30日分の価格と7日平均を確認、製作コストを比較できます。終了した賞金と返金履歴も確認できます。
- **アカウント保護の強化**：新しいブラウザーからのサインインを受信箱で通知します。二段階認証を有効にしたスタッフは、追加確認にパスキーを使用できます。
- **通知設定**：静かな時間帯には緊急でない端末通知と任意のDiscord DMを保留し、現地時間の終了後にまとめて送信します。iPhoneでのプッシュ設定案内とアプリアイコンも追加しました。
- **モデレーション状況の可視化**：メンバー履歴にDiscordの警告と解除を表示。モデレーターは通報傾向を分析でき、管理者はHealthでCSPレポートの集計を確認できます。
- **Discordで使えるダッシュボード機能**：ボットのコマンドから取引、賞金支払い、ログイン連続記録、ギルド概要、市場ウォッチ、本人の位置、アカウント言語、シーズンパス進捗を利用できます。終了したチケットの記録はダッシュボードで安全に閲覧できます。
- **言語対応と翻訳への参加**：スタッフ画面が選択中の言語に対応し、メンバーは翻訳案を提案して管理者に審査を依頼できます。
- **銀行アイテムのオークション**：銀行のアイテムを期限付きオークションに出品し、他のメンバーと入札で競り合えます。終了時には最高額の入札が自動的に決済されます。
- **ギルドランキング**：ギルドはメンバー合計の Solaris、プレイ時間、PvPキル数、ダンジョン攻略回数でランク付けされるようになりました。新しいギルドランキングタブで週間・通算のランキングを確認できます。
- **個人用カレンダーフィード**：自分が参加または待機中のイベントだけをまとめた非公開リンクを、お使いのカレンダーアプリから購読できます。
- **サービス状況のインシデント**：スタッフは進行中の障害を投稿・更新でき、解決するまでステータスカードの上に表示されます。
- **ライブマップのレイヤーセット保存**：マップレイヤーの組み合わせに名前を付けて保存し、ワンクリックで復元できます。
- **監査ログのフィルターとCSV出力**：管理者は監査ログを日付、実行者、結果で絞り込み、絞り込んだ結果をCSVとしてダウンロードできます。
- **Discordアナウンスの予約投稿**：スタッフはボットのアナウンスをすぐ送信せず、未来の時刻に自動投稿されるよう予約できます。
- **経済概要**：管理者は30日間に追加・削除された Solaris と流通量の純増減を発生源別に確認できます。
- **元に戻せるボット設定履歴**：ボットモジュールの一時停止やチャンネル・ロール設定の変更は、以前の値とともに記録され、設定タブから元に戻せるようになりました。

### 改善

- **初回表示の高速化**：Portal はすぐに必要でないコードを後から読み込み、初回の JavaScript を約44%削減します。
- **軽量なマップと分散した読み取り**：対応ブラウザーにはAVIF/WebPの軽量マップを配信し、ランキング取得のConsoleリクエストを時間に分散します。
- **Discordボットの稼働指標**：管理者は過去30日間のコマンド使用状況と直近1時間の応答時間を確認できます。
- **ブラウザーテストの拡充**：Playwrightの主要テストをChromium、Firefox、WebKitで実行し、インストール時間の上限でCIの停止を防ぎます。
- **ConsoleとボットAPIのテスト強化**：Consoleの各ルートに応答例とカバレッジ検査を用意。ボットAPI契約テストはコードをチェックアウトせず、対応するボットのプルリクエストを検証します。
- **ライブチャットで Discord メッセージが表示されない理由を明示**：Discord ボットとダッシュボードが同じチャット人格を共有し、`CHAT_DISCORD_BOT_FUNCOM_ID` が未設定または別の ID を指している場合、Discord のメッセージはゲームには届いていましたがライブチャットには表示されませんでした。Chat Bridge はダッシュボード自身のメッセージと同じ「エコー」として数えていました。現在は**未確認の Discord リレー**としてカウントされ、表示可能にする設定とともに Chat Bridge が一度だけ警告します。従来どおり、設定されたボット ID のリレーだけが表示されます。
- **ライブチャットのトラブルシューティング**：ライブチャットガイドは、プレイヤーがメッセージを受け取ったかどうかにかかわらず、**Sent** は RabbitMQ がメッセージを受け付けたことを意味する、と説明するようになりました。また、ゲームサーバーのワイプ後にチャット人格を復元するボットガイドの手順も案内します。
- **Redisメモリ警告**：サービス状況ページは、いずれかの Redis ノードがメモリ上限の80%を超えると警告を表示するようになり、データベースビューアーでは最も急速に増加しているキーグループを確認できます。

### 修正

- **Consoleの保管量サンプル**：記録したConsole応答から、保管量が誤って0/0と表示される問題を発見し、修正しました。
- **Discordのイベントカレンダーリンク**：長い説明でもカレンダーリンクがDiscordのボタンURL上限512文字を超えて投稿が失敗することはなくなりました。

### アップグレード時の注意

- ダッシュボードは `package.json` で Node.js 22 以上を明示するようになり、Pterodactyl egg と CI と一致しました。自動アップデーターは古い Node.js にリリースをインストールしません。egg 標準の Node.js 22 イメージには影響ありません。
- Discord連携機能の一部には Arrakis Control Bot 2.1.1 以降が必要です。旧バージョンも引き続き動作しますが、該当コマンドやレポートは利用できません。
- 週間カジノジャックポットは初期状態で無効です。カジノ、銀行、賞金、ポーカーの機能スイッチは管理者が設定し、無効化しても進行中の精算は中断されません。

## [2.1.0] - 2026-12-15

### 改善

- **ライブチャットが Discord のメッセージが届かない理由を示すように**: Discord ボットとダッシュボードが 1 つのチャットペルソナを共有し、`CHAT_DISCORD_BOT_FUNCOM_ID` が未設定(または別の ID)の場合、Discord からのメッセージはゲームに届いていてもライブチャットには表示されず、Chat Bridge のログではダッシュボード自身のメッセージと同じ「エコー」として数えられていました。今後は **unverified Discord relays** として数えられ、Chat Bridge はそれらを表示する設定を示して一度だけ警告します。これまでどおり、表示されるのは設定したボット ID からのリレーだけです。
- **ライブチャットのトラブルシューティング**: ライブチャットのガイドで、**Sent** は RabbitMQ がメッセージを受け付けたことを意味し、プレイヤーが受け取ったとは限らないことを説明し、ゲームサーバーのワイプ後にチャットペルソナを復元するボットガイドの手順を案内するようになりました。

### アップグレードの注意

- ダッシュボードは `package.json` で Node.js 22 以降を要求するようになり、Pterodactyl の egg と CI に合わせました。自動アップデーターは古い Node.js にはリリースをインストールしません。egg の標準 Node.js 22 イメージには影響ありません。

## [2.0.40] - 2026-12-14

### 新機能

- **ポータルから Discord ボットを操作**: 管理者には Admin の下に新しい **Discord bot** ページが加わりました。ボットがオンラインかどうか、バージョン、Discord 接続、データベース、ゲームチャットのブリッジ、音楽プレイヤー、メモリを表示し、モジュールごと（チャットボット、チケットヘルパー、コミュニティ XP、提案アシスタント、音楽リクエストチャンネル、ハニーポット）のスイッチがあります。モジュールを一時停止すると再起動なしで 15 秒以内に止まり、設定とデータは保持され、ダッシュボードが落ちてもボットがその状態を保ちます。変更にはすべて管理者のステップアップ認証が必要で、監査ログに記録されます。
- **Discord ボットのパネル、お知らせ、チャンネル設定**: **Discord bot** ページに **Panels**、**Announcements**、**Settings** タブが加わりました。古くなったり削除されたりしたボットのパネルを個別に（またはすべて）更新し、お知らせを書いてチャンネルと任意のメンション用ロールを選び、ボットの投稿先と使うロールを ID をコピーする代わりにサーバーのチャンネルとロールの一覧から選べます。ボットは各ジョブを 15 秒以内に受け取って 1 回だけ実行し、**Recent jobs** の一覧に結果が表示されます。チャンネルとロールの選択はボットの次回起動時に反映されます。再起動が必要なときはページに表示され、オーナーには **Restart the bot** ボタンがあります。**Default** はボット自身の設定値に戻します。スタッフロールはボットの設定でのみ変更でき、ロール設定がモデレーターや管理者の権限を持つロールを指すことはありません。Discord ボット 2.0.31 が必要です。
- **Ko-fi の支援者に Discord でお礼**: ダッシュボードが Ko-fi の支払い webhook を受け取るようになりました。Ko-fi でのチップ、メンバーシップ、コミッション、ショップの注文はすべて Discord ボットに渡され、ボットは約 1 分以内にチャンネルで支援者にお礼を投稿します。支払いが公開されている場合は名前とメッセージも載せます。非公開の支払いは匿名でお礼し、支援者のメールアドレスや住所は保存しません。
- **利用規約とプライバシーポリシー**: 新しい公開ページ 2 つ、`/terms` の **Terms of Service** と `/privacy-policy` の **Privacy Policy** が、ダッシュボードと Discord ボットの両方を対象にします。Arrakis Control を使うときのルール、ダッシュボードとボットが何をなぜ保存するのか、ほかに誰がデータを受け取るのか、どれくらい保存するのか、そして利用できる管理手段（個人データのエクスポートと消去、プライバシーセンター、すべての端末からサインアウト、ボットの `/chat optout`）を説明しています。質問は support@crimson-skies.org または Discord のサポートチケットへ。規約はウェストバージニア州法に準拠します。どちらもサインインなしで開けるため、ボットの Discord アプリ紹介ページからリンクでき、すべてのページのフッターにもリンクが付きました。

### 修正

- **Ko-fi ボタンがサイドバーの下部を隠さなくなりました**: 浮かんでいる **Support me** ボタンが、スタッフ向けの **Owner** など、サイドバーの最後のリンクに重なっていました。サイドバーは下の角を空けるようになったので、最後のリンクをいつでもボタンの上までスクロールできます。サイドバーのないページでは、フッターが同じだけ余白を空けます。

### アップグレードの注意

- モジュールのスイッチにはボット 2.0.31 以降が必要です。古いボットはすべてのモジュールを動かし続け、ページにはまだスイッチを読まないと表示されます。
- 新しい設定 `KOFI_VERIFICATION_TOKEN`（空にすると webhook はオフ）。Ko-fi で **More > API > Webhooks** を開き、Webhook URL を `https://<your dashboard>/api/v2/support/kofi` に設定して、検証トークンをこの設定にコピーしてください。お礼の投稿はボット 2.0.31 以降が行います（`DONATION_ANNOUNCE_CHANNEL_ID`）。Startup タブに設定を表示するには Pterodactyl で 2.0.40 の egg を再インポートしてください。`docs/features/kofi-donations.md` を参照してください。
- ボットの Discord アプリ紹介ページにリンクを表示するには、Discord Developer Portal でボットのアプリを選び、**General Information** で **Terms of Service URL** を `<APP_URL>/terms`、**Privacy Policy URL** を `<APP_URL>/privacy-policy` に設定してください。

## [2.0.39] - 2026-12-13

### 新機能

- **Ko-fi でコミュニティを支援**: すべてのページの下の角に浮かぶ **Support me** ボタンが加わりました。小さな Ko-fi パネルが開き、ダッシュボードを離れずにチップを送れます。Discord のポーカー Activity の中には表示されません。
- **Discord から拠点をインポート**: ボットの新しい **Import Base** パネルは、拠点のダウンロードや拠点バックアップを **Base Backups** ページと同じ方法で、リンクしたキャラクターに直接送ります。ダッシュボードは同じ学習済みパーツとルールで変換し、ストレージは空で戻り、Web サイトと Discord で 1 日 3 回のインポート回数を共有します。

### アップグレードの注意

- 新しい設定 `KOFI_WIDGET`（既定値 `realxkenny`）: ボタンが開く Ko-fi ページ。`off` で削除します。オンの間はサイトのセキュリティポリシーが Ko-fi のスクリプト、画像、寄付パネル（`storage.ko-fi.com`、`ko-fi.com`）も許可し、`off` ではまったく許可しません。Startup タブに設定を表示するには Pterodactyl で 2.0.39 の egg を再インポートしてください。再インポートしなくても既定値が使われます。

## [2.0.38] - 2026-12-13

### 改善

- **拠点バックアップ変換がすべての拠点をダウンロード**: 自動学習はこれまで 30 分ごとに 3 つの拠点しかエクスポートしなかったため、にぎやかなサーバーではほとんどの拠点が読まれませんでした。今はサーバー上のすべての拠点をダウンロードしてパーツを学習し、残りがなくなるまで数分ごとに続け、最後に読んでから 6 時間後にすべての拠点を再びダウンロードするので、変更された拠点やゲームのアップデートも取り込まれます。設置したばかりの拠点も、次の実行を待たずに数分以内に認識されます。各拠点はダウンロードが届いた時点で学習されるため、長い実行でもすでに学習した内容が失われません。

### 修正

- **学習済みのパーツなのに「後でもう一度お試しください」と表示されなくなりました**: 拠点のダウンロードに変換がまだ読み込んでいないパーツがあると、サーバーから拠点を読みに行きますが、その読み込みで新しいことを学んだときしか変換を再試行していませんでした。直前（以前の試行やスケジュール）に拠点が読まれていた場合は読み込みを飛ばし、すべてのパーツを知っているのに変換を拒否していました。今は常に最新の学習済みパーツで再試行します。本当にパーツが足りない場合は、拠点を読んだがそのパーツが含まれていない（別の拠点のダウンロードか、拠点がその後変わった）のか、今は拠点を読めなかったのかを表示します。

## [2.0.37] - 2026-12-12

### 改善

- **ダッシュボードの更新なしでボットのリリースノートを表示**: 新しいボットのバージョンがリリースされると、そのノートは次のダッシュボードのリリースを待たず、ダッシュボードのリポジトリに追加されてから約 5 分以内に **Changelog** ページに表示され、ボットも Discord で告知します。ボット 2.0.29 からは、ダッシュボードのチェックが通るとノートが自動で追加されます。ダッシュボードは GitHub からボットのノートファイルだけを読み、同梱されたものより古いコピーは表示せず、GitHub が遅いか届かないときは自分のコピーを使います。

### アップグレードの注意

- 新しい設定 `BOT_CHANGELOG_LIVE`（既定値 `true`）。各ダッシュボードのリリースに同梱されたボットのノートだけを表示するには `false` にしてください。ダッシュボードはこのリポジトリの `main` にある公開ファイル `docs/changelog/bot.md` を api.github.com から最大 5 分に 1 回読み、`ROADMAP_GITHUB_TOKEN` が設定されていればそれを使います。Startup タブに設定を表示するには Pterodactyl で 2.0.37 の egg を再インポートしてください。再インポートしなくても既定値が使われます。

## [2.0.36] - 2026-12-12

### 新機能

- **クリスマスの雪**: クリスマスのイルミネーションが灯っている間（東部時間 12 月 1 日から 30 日）、ダッシュボードのすべてのページに雪がやさしく降ります。2 層になって少し揺れながら落ちます。邪魔にはならず、クリックは雪を通り抜け、メニューやポップアップの下にあり、12 月 31 日に新年の見た目に切り替わるとイルミネーションと一緒に止まります。端末で視差効果を減らす設定にしている場合や、ページを印刷する場合は雪は降りません。
- **ライブマップのサンドワームの軌跡**: 各サンドワームが過去 5 分間に通った軌跡を残し、古いほど薄くなるので、どちらに向かっているかが分かります。潜ったワームは消えるまで破線の軌跡を残します。ワームをクリックすると現在の速度と追跡した距離が表示されます。軌跡はマップを開いた瞬間から描かれ、同じタブでマップを離れて戻ってきても残ります。
- **サンドワームがワープせず滑らかに移動**: ワームは 2 秒ごとに飛ぶのではなく、更新の間をなめらかに移動します。視差効果を減らす設定がオンの場合は、これまでどおり段階的に動きます。
- **Deep Desert マップのセクター別スパイス**: Deep Desert のライブマップのレイヤーの横に新しい **Spice by sector** リストが加わりました。現在アクティブなスパイスフィールドがあるすべてのセクターと、それぞれの Large、Medium、Small のフィールド数を、最も豊かなセクターから順に表示し、マップと一緒に更新されます。フィールドの位置は Console がデコードしたフィールド ID から得ており常に正確とは限らないため、リストはセクター単位です。ボットは新しい Large フィールドが出現したときにロールにメンションできます（ボット 2.0.28、`SPICE_ALERT_ROLE_ID`）。ボットは新しい `GET /api/v1/bot/spice` フィード（アクティブなフィールド ID、セクター、サイズのみ。ポータルと同じ 30 秒ごとのワールド読み取りから）を読みます。
- **ページが自動で更新**: PvP、Playtime、Processed Ice、Top base builders、Hall of fame の各ランキング、Bases、Vehicles、Character、Storage、Landsraad history、Expeditions は、開いている間 1 分ごとにデータを読み直し、Community calendar と Community events は 2 分ごとに読み直します。ポータルがすでにそうしていたのと同じです。ページを再読み込みしなくても新しい数値が表示され、入力中の内容や開いていたものはそのままです。バックグラウンドのタブはリクエストを送らず、戻ったらすぐに追いつきます。
- **プレイヤーバンク**: **Assets** の下に新しい **Bank** ページが加わり、キャラクターの Solaris やアイテムを預けて、いつでも引き出せます。Solaris やバックパックのアイテム（スタックの一部または丸ごと）を預け、後で引き出せます。装備はグレード、耐久度、オーグメントを保ちます。ゲームが変更を上書きしてしまうため、使う間はキャラクターがログアウトしている必要があり、引き出したアイテムは次に参加したときに届きます。すべての移動はゲームサーバーで確認され、二重に送られることはなく、ゲームが確認しなかったものは推測せず **Solaris transfers** で管理者を待ちます。管理者がオンにするまでバンクはオフです。
- **Discord のバンク**: ボットの `/bank balance` は預けた Solaris、アイテム、最近の転送を表示し、`/bank withdraw` はログアウト中に Solaris やアイテムをキャラクターに移します。チェックは Bank ページと同じです。ボット 2.0.28 が必要です。
- **Discord からのプレイヤー通報**: メンバーは Discord（ボット 2.0.28）で、チケットパネルから、またはメンバーを右クリックして、チーターや迷惑行為をするプレイヤーをスタッフに通報できます。スタッフは通報されたキャラクターの記録済み PvP と一緒にその場で通報を確認し、記録した判定（処分済み、警告、ルール違反なし、証拠不十分、重複）は **Player report** として監査ログに入ります。通報が Discord メンバーを指定していた場合は、Members ページのそのメンバーの履歴にも結果、スタッフのメモ、確認者が表示されます。判定の記録で誰かが処罰されることはなく、BAN やタイムアウトは別の操作のままです。
- **ほかのプレイヤーとトレード**: **Bank** ページに新しい **Trade with another player** パネルが加わりました。バンクから Solaris とアイテムを選んでトレードを作り、その 1 回限りのコードを相手と共有します。相手はコードを入力し、提示された内容を正確に確認して見返りを選び、あなたが相手側を承認したときにだけトレードが成立します。提示したものはトレードが成立、キャンセル、または 24 時間後に期限切れになるまで各バンクで保留されるため、引き出したり二重に提示したりできず、承認するまではどちらも取り下げられます。トレードはゲームに触れずに 2 つのバンクの間で移動するので、誰もログアウトする必要がなく、二重送信や途中での消失もありません。トレードはバンクのスイッチに従います。
- **ギルドバンク**: **My Guild** の下に新しい **Bank** タブが加わり、すべてのギルドに Solaris とアイテム用の共有金庫ができます。メンバーは誰でも自分のバンクから Solaris やアイテムを入れられ、ギルドの Leader と Officer は自分のバンクに引き出せます。メンバーは必要なものをリクエストし、Leader か Officer が承認（すぐにメンバーのバンクに入ります）するか理由を添えて却下します。すべての入金、引き出し、承認されたリクエストは、誰が何をいつなぜ動かしたかを記したログに残るので、ギルド全体が金庫の中身の行方を確認できます。ギルドバンクでも装備はグレード、耐久度、オーグメントを保ちます。バンクに何か残っている間はギルドを解散できません。プレイヤーバンクと一緒に開閉します。

### 改善

- **火曜日の再起動によるワイプのカウントダウン**: Deep Desert は週に 2 回ワイプされるため、ポータルの **Field conditions** カードは毎週の Deep Desert ワイプに加えて、2 回目のワイプとなる東部時間火曜日午前 4:00 のサーバー再起動までのカウントダウンも表示します。
- **マップに再起動のカウントダウン**: ライブマップの統計行に、毎日東部時間午前 4:00 の次のサーバー再起動までのカウントダウンが Hagga Basin と Deep Desert の両方で表示されます。火曜日の再起動では Deep Desert もワイプされることを表示します。ボットも再起動の前にロールにメンションできます（ボット 2.0.28）。
- **サウンド設定**: サウンドパネルが広く読みやすくなりました。スイッチはオンかオフかがはっきり分かり、スライダーは上げるほど塗りつぶされ、音量ミキサーとディーラー設定は 2 列に並び、ディーラーの声の選択はダッシュボードのほかの部分とそろいました。
- **Landsraad で勝っているのは誰か**: Landsraad カードに、今期最も多くの家を獲得した陣営とその差を示すバナーが表示されます。もう一方の陣営がリードすると自動で入れ替わり、同点のときはそう表示します。
- **Save current settings as activity** は、その上に単独で置かれる代わりに、ほかのレイアウトボタンと一緒に **Your portal** の行に並びました。
- **Vehicles**: 車両の画像が照明付きのステージで大きくなり、カードは奇数台のときも空き枠なく行全体を埋め、燃料は割合とタンク量を並べて表示し、既定の名前のままの車両は下に名前を繰り返さず、所有者は **Plan a task** の横に表示されます。ページのヘッダーは車両数、平均状態、燃料が少ない台数で全体をまとめます。
- **コマンドパレット**: Ctrl+K のパレットは画面の上寄りに大きな検索欄 1 つで開き、行き先をメニューのセクション（Assets、World、Community など）ごとにアイコン、1 行の説明、所属するサブメニューと一緒にまとめます。Navigation と Asset lookup はタイトル横の小さな切り替えにあり、移動、開く、閉じるのキーはヘルプの段落の代わりに下部に表示されます。
- **通知とアカウントのメニュー**: すべての行が同じアイコンタイルで始まり同じように並び、**Character profile** にもほかの行と同じく説明が付き、アカウントメニューの上部にサインイン中のユーザーが表示され、**Sign out** は上の行とそろいました。
- **Appearance studio**: テーマは色の帯全体を持つカードとして表示され、広い画面では 1 行に 5 つ並び、ライブラリとカスタムカラーの切り替えはセグメントコントロールになり、適用中のテーマにはチェックが付き、パネルはダッシュボード全体で使われている柔らかい角丸になりました。
- **Server config**: 設定グループごとに独立したカードになり、カードは 2 列（ウルトラワイド画面では 3 列）でページを埋めます。各設定の値は名前のすぐ横にあり、変更された設定は既定値を下に表示して強調され、検索バーには表示中の設定数と既定値と異なる数が表示されます。
- **新しいサインイン画面**: サインインページに、Arrakis Control のために描いたオリジナルの背景が加わりました。2 つの月が浮かぶ砂漠の夕暮れ、沈む太陽を背にした岩の尖塔、光の中のオーニソプターです。ウルトラワイド画面いっぱいに広がり、スマートフォンでも月が見えるようにしています。
- **共有のボット API の例を毎日チェック**: Updater Sync ワークフローは共有アップデーターに加えて、`tests/fixtures/bot-api/` にあるボット API の契約例もボットのリポジトリのコピーとファイルごとに比較するようになりました。毎日、どちらかのフォルダーを変更する `main` への push、そしてそれらに触れるプルリクエストで実行され、コピーが異なると失敗するため、ダッシュボードとボットがそれぞれ別の契約に対して契約テストに合格することはなくなりました。開いているボットのプルリクエストが同じコピーを持っていればプルリクエストは通ります。`npm run updater:sync:check` で同じチェックをローカルで実行できます（チェックアウトと比較するには `-- <bot-checkout>` を追加）。
- **古いデータは黄色く点滅**: ランキングが新しいデータを取得中に古い読み取りを表示しているとき、ステータスのピルは灰色のまま静かに表示される代わりに黄色く点滅し（**Refreshing**、**Refresh delayed**、**Cached**）、古い数値が最新のものと見分けられるようになりました。新しい読み取りが届くとすぐに落ち着いた緑の **Current** に戻ります。視差効果を減らす設定がオンのときは黄色のまま点滅しません。PvP、Playtime、Processed Ice、Top base builders のボードも、読み取りが古い間は **Current** ではなく **Refreshing** を表示します。
- **経過時間を時間と日で表示**: 「Updated 768 minutes ago」は「Updated 12 hours 48 minutes ago」と表示されます。
- **ダンジョン記録の確認が早くなりました**: 新しいダンジョンの読み取りが届く途中は、ページが 5 分ごとではなく 1 分ごとに確認するので、新しい記録が届いてすぐに表示されます。

### 修正

- **Show all が下に残ります**: Character ページで Customizations の下の **Show all** を開くと、最初の 12 個と残りの間にボタンを挟む代わりに、リスト全体を 1 つにまとめて表示し、その下に **Show less** を置きます。
- **Hagga Basin にセクターの注記が出なくなりました**: ポータルの **Field conditions** カードは、セクターのない Hagga Basin で「Sector coordinates were not reported」と表示しなくなりました。Deep Desert でセクターが欠けている場合は引き続き表示されます。
- **コロンを含む Discord の名前**: ライブチャットで、表示名にコロンとスペースを含む人（`Shai: Hulud` など）が Discord から中継したメッセージは、コロンの前の部分だけが名前として表示され、残りがメッセージの先頭に表示されていました。ボット 2.0.28 以降では名前全体（`Shai:Hulud`）が表示され、メッセージは書かれたとおりに表示されます。古いボットが中継したメッセージは、行自体からは名前とメッセージを区別できないため、引き続き最初のコロンで分割されます。
- **Solaris ランキングが「A refresh is on the way」のまま止まる問題**: Solaris の完全な巡回はキャラクターごとに 3 つ以上の Console ルートを読むため、にぎやかなサーバーでは 3 分の枠をはるかに超えて実行され、ボードが何時間も更新予定と表示し続けることがありました。巡回は 2 分で止まって読んだ分を保存するようになり、届かなかったキャラクターは後の巡回が届くまで前回の残高を保ちます（順番は毎回シャッフルされるので、数回の巡回で全員に届きます）。ゲーム中のキャラクターは引き続き 30 秒ごとに読み直されます。通常よりかなり長く保留中の更新は、更新予定と約束する代わりに **Refresh delayed** と表示します。
- **終わらない更新はあきらめます**: 共有の読み取り（ランキング、ロードマップ、Landsraad history など）のうち、バックグラウンドの更新が制限時間の 4 倍を過ぎても実行中のものは破棄され、次のリクエストはそれを永遠に待つ代わりに新しい更新を始めます。

### アップグレードの注意

- **プレイヤーバンクは既定でオフ**: テストサーバーで試したうえで、`BANK_ENABLED=true`（Pterodactyl: **Player Bank Enabled**）に設定して開いてください。先に `docs/features/bank.md` を読んでください。インベントリの行がオーグメントを報告しない装備は預けられません。

## [2.0.35] - 2026-12-12

### 改善

- **アドレスバーにはサイト名だけを表示**: ダッシュボードのすべてのページで、ブラウザーのアドレスバーには `/vehicles` や `/guild?tab=operations` のようなページ自体のアドレスではなく、サイトのアドレス（`/`）だけが表示されます。再読み込みすると開いていたページに戻り、ブラウザーの戻る・進むボタンでも訪れたページを行き来できます。ページへの古いリンクやブックマークもそのページを開きます。ページ自体のアドレスが表示されなくなったため、アドレスバーからコピーして共有することはできません。ページ上の共有ボタン（プレイヤーカードや救助カードなど）は引き続き完全なリンクを提供します。
- **すっきりした Character ページ**: パネルが 2 列（ウルトラワイド画面では 3 列）に均等に分かれ、片方の列だけが長く伸びることがなくなりました。Customizations は最初の 12 個を表示し、残りは **Show all** で表示します。Journey のラベルは大文字で始まります（**Story**、**Codex**）。
- **アバターステージ**: Character ページにキャラクター用の肖像ステージが加わり、今後のアップデートで装備中の服を着たゲーム内キャラクターの 3D モデルを表示する準備ができました。それまでは名前、レベル、ギルドとシルエットを表示します。
- **すっきりした統計グリッド**: **Vitals & progression**、**Survival**、**Combat & activity** などの統計ブロックは、カードと同じ縁取りの角丸トレイに収まり、右側に迷い込んだ影のように見えた明るい帯がなくなりました。
- **Progression、Personal tasks、Activity のビュー**: Progression の概要の 3 枚のカードは広い画面で 1 行に並び、タスクのフィルターは 1 つのトレイにまとまり、アクティビティビューのエディターはウィジェット一覧を受信箱とタスクのフィルターの横に置きます。**All**、**Open**、**Task** などのメニュー項目は大文字で始まります。
- **Landsraad history**: 各期の概要は灰色の埋め草ブロックなしで行を埋め、決着した家の進捗バーを表示し、家の一覧は分かりやすい **Houses** の切り替えの後ろにあります。法令プールは法令の正式名を色付きのステータスバッジで表示し、画像のない法令には空の箱の代わりに巻物のマークを付け、期をスクロールしている間も表示されたままです。
- **プレイヤー支援**: ボランティアとリクエストのカードがそろい、ヘルプリクエストは全幅を使い、カテゴリーは大文字で始まり（**Getting started**）、リクエストの状態は色付きバッジ（受付中は琥珀色、対応中または解決済みは緑、キャンセルは赤）を使います。
- **言語の選択**: フッターの言語選択にもう少し余裕ができ、ラベルがシンプルになりました。

### 修正

- **ヘルプリクエストの公開**: 公開後、**Request help** フォームは入力内容を残してカードの上にエラーメッセージを表示する代わりに、空になります。
- **ナビゲーションのサウンド**: 2.0.34 以降、サウンド設定のクリックリスナーがダッシュボードのナビゲーションリンクで止まってしまい、ナビゲーションの音が鳴らないことがありました。

### アップグレードの注意

- 今夜はこれが最後のプッシュになるといいな ❤️

## [2.0.34] - 2026-12-12

### 改善

- **ナビゲーションはダッシュボード内にとどまります**: サイドバー、トップバー、メニュー、セクションタブ（ギルドやポータルのタブなど）、コマンドパレットの結果は、ブラウザーの **Open link in new tab** を提供しなくなり、中クリックやドラッグをしても何も起きません。ページ間の移動はこれまでどおりクリックか Enter で行います。Discord の招待やロードマップの GitHub リンクなど、ページ内のリンクは通常のリンクのままです。
- **Bot releases ページにボット 2.0.27**: ダッシュボードにあるボットのリリースノートのコピーにボット 2.0.27 が加わり、そのノートが **Bot releases** とボットのリリース告知に表示されます。

## [2.0.33] - 2026-12-12

### 改善

- **ライブとオンラインのドットが緑に点滅**: ポータルの **Live** マーカーのドット、キャラクターカードの **Online** バッジ、ライブマップの **Online** プレイヤーピル、その他すべての緑のステータスバッジ（**Paid**、**Ready**、**All clear** など）がやさしく脈打つようになり、最新であることがひと目で分かります。赤と琥珀色のバッジは動かず、端末が視差効果を減らすよう求めている場合は何も動きません。
- **空の状態と利用できない状態が分かりやすくなりました**: ランキングやリストにまだ表示するものがないとき、またはゲームコンソールに届かないとき、メッセージは空の箱の中の 1 行のテキストではなく、小さなマーカー（利用できないときは赤）の下でカードの中央に表示されます。Solaris、PvP、Playtime、Processed Ice、Base builders、Hall of fame のボードと、同じメッセージを使うほかのリストが対象です。
- **ポータルがホームのアドレスに**: ポータルは `/portal` ではなくサイトのルート（`/`）で開くようになりました。古い `/portal` のリンク、ブックマーク、Discord の投稿も引き続き動作し、ルートに到着します。サインインしていない訪問者はサインインしてポータルに戻るよう求められ、戻り先のページなしでサインインすると古いアドレスを経由せずに直接ポータルが開きます。
- **リンクは同じタブで開きます**: Discord の招待、カレンダーのリンク、プレイヤーカードのリンク、ロードマップの GitHub リンクを含むダッシュボード内のリンクは、新しいタブではなく同じタブで開きます。
- **すっきりした Service status ページ**: 各サービスは独立したカードに収まり、チェックのない日は短く薄い印になるので、実際に記録された日が目立ちます。空のゲーム履歴やカレンダーのビューも、ランキングと同じ中央寄せの空の状態を使います。
- **読み込みながら埋まっていくページが増えました**: **My guild**、**Community events**、**Progression**、**Solaris Exchange** はすぐにタイトルを表示し、内容が入る場所に輪郭を出して、各読み取りが届くたびに埋めていきます。Solaris Exchange ではテーブルがすぐに表示され、ウォレットと最近のラウンドはそれぞれ読み込まれます。

### 修正

- **遅い Console API が Degraded と表示されなくなりました**: Console API のクエリには通常 5～6 秒かかるものがあり、**Service status** ページはそれを劣化として琥珀色にしていました。成功した応答は横に所要時間を添えて **Operational** と表示され、チェックは Console に届かないと判断するまで最大 20 秒待ちます。以前の日は記録されたときの色のままです。
- **Live マーカーのドットが再び緑に**: 2.0.32 以降、ポータルの **Live** マーカーのドットが緑ではなく灰色で表示されていました。

## [2.0.32] - 2026-12-12

### 改善

- **オンラインとオフラインがひと目で分かります**: ポータルのキャラクターカードにステータスがバッジで表示され、オンラインなら緑、オフラインなら赤になります。**At a glance** の下の **Character** タイルもステータスを同じように色分けします。

## [2.0.31] - 2026-12-12

### 改善

- **シンプルになった Field conditions パネル**: **Live** マーカーが読み取りの新しさをすでに示しているため、ポータルの **Field conditions** パネルは別の **Last reading** の時刻を表示しなくなりました。**Deep Desert wipe in** のカウントダウンと日付は、大きなカウントダウンと一緒に独立した枠の中央に表示されます。

## [2.0.30] - 2026-12-12

### 改善

- **ワイドやウルトラワイドのモニターで画面全体を使います**: トップバー、セクションタブ、ページの内容は、どの幅でも同じ左右の余白でサイドバー横の領域全体に広がり、途中で止まって右側に空の帯を残すことがなくなりました。
- **大きな画面でライブマップが枠いっぱいに**: マップの枠はページの全幅を使い、マップは端から端まで覆います。ウルトラワイド画面では枠の高さがウィンドウの高さまでに制限され、下にはみ出さなくなりました。残りはドラッグで見られます。全画面表示ではこれまでどおりマップ全体が表示されます。
- **新しいポータルのバナー**: **Your world at a glance** の背後の帯は、そのために描いた横長の夕暮れの砂漠の風景になり、サインイン画像を引き伸ばす代わりに 2560 や 3440 ピクセルの画面でもくっきり表示されます。
- **すっきりした拠点アップロードフォーム**: 拠点アップロードフォームのラベルとファイルボタンが、ダッシュボードのほかの部分と同じスタイルになりました。
- **Bot releases ページにボット 2.0.26**: ダッシュボードにあるボットのリリースノートのコピーにボット 2.0.26 が加わり、そのノートが **Bot releases** とボットのリリース告知に表示されます。

## [2.0.29] - 2026-12-11

### 新機能

- **ボットがスタッフロールをダッシュボードと照合できます**: ボット専用の新しいフィード `GET /api/v1/bot/staff-roles` が、オーナー、管理者、モデレーターの各階層に対応する Discord ロール ID を共有します（オーナーのユーザー ID やダッシュボードの付与権限は共有しません）。ボット 2.0.26 は起動時にこれを読み、スタッフロールのどれかがダッシュボードへのアクセスを与えないときに警告します。

### 改善

- **ボットとダッシュボードでスタッフロールのガイドを 1 つに**: **Administration › Staff roles** で、ボットの 6 つのスタッフロールがダッシュボードの 3 つの階層にどう対応するかを、両方の `.env` の例付きで説明しています。

### アップグレードの注意

- スタッフを対応付けるには、ボットの `OWNER_ROLE_ID` を `OWNER_DISCORD_ROLE_IDS` に、ヘッド管理者と管理者のロールを `ADMINISTRATOR_DISCORD_ROLE_IDS` に、シニアモデレーターとモデレーターのロールを `MODERATOR_DISCORD_ROLE_IDS` に追加してください。トライアルスタッフは追加しない限りダッシュボードに入れません。`docs/administration/staff-roles.md` を参照してください。

## [2.0.28] - 2026-12-11

### 新機能

- **管理ページから Console API キーを確認**: **管理 › 拠点バックアップ変換** に新しい **Console API key** パネルが加わりました。拠点バックアップに必要な 3 つの権限と **Check the key** ボタンが表示されます。何もエクスポートや取り込みをせずに Console に各権限を問い合わせ、付与済みの権限、不足している権限、Console が古くてルートを持っていないかどうかを表示します。

### 改善

- **ポータルのホームページがすっきりしました**: **Hagga Basin** / **Deep Desert** の切り替えは分かりやすい 2 ボタンになり、**ひと目で** のカードは広い画面で 1 列に揃って並びます。**Landsraad** のバーは家ごとに 1 マスを表示するため、決着した家がない任期は空のマスとして表示されます。**クイックアクション** は上に余白ができ、3 つの列が揃いました。
- **見やすくなった基地の維持ページ**: **拠点情報 › 基地の維持** のデザインを一新しました。各基地の水グラフの上に現在の水位、使用量の傾向、アラート到達の予測時刻が表示され、時間軸とラベル付きのアラートラインが付きました。カーソルを合わせる、タップする、または矢印キーを使うと、各測定値の時刻と水位が表示されます。不明な測定値は疑問符の列ではなく控えめな帯で示され、空白期間は斜線で表示されます。使える測定値がない基地は、空のグラフではなくその旨を表示します。基地管理の受信箱は警告を優先度別に数え、**測定値を更新** は Discord DM の設定の隣に並びました。

### 修正

- **拒否時に不足している権限を正確に表示**: Console が拠点一覧、拠点のエクスポート、取り込みを HTTP 403 で拒否したとき、管理ページとログに不足している権限（例: `HTTP 403 (missing bases:export-backup)`）とキーの設定方法が表示されるようになりました。メンバーには引き続き、取り込みがまだ許可されていないことだけが表示されます。
- **古い Console を権限不足として扱わなくなりました**: 拠点バックアップのエクスポートルートを知らない Console も 403 を返します。この応答は、キーの変更を求めるのではなく「Console を更新してください」と表示されるようになりました。
- **Pterodactyl 2.0 での egg の更新**: アップデーターは Pterodactyl 2.0 のパネルで Pelican 用の egg インポートを試さなくなりました（パネルは `405` を返していました）。`PTERODACTYL_CLIENT_KEY` がルート管理者のものであれば（または `PTERODACTYL_ADMIN_USER` と `PTERODACTYL_ADMIN_PASSWORD` があれば）Pterodactyl 2.0 の Admin API で egg を更新し、そうでなければ手動で egg をインポートする方法をリリースごとに一度だけ表示します。

### アップグレードの注意

- キーには `bases:export-backup` と `bases:import-backup` に加えて `bases:read` も必要です。**Bases** の **Custom** リストは `bases:read` を自動では追加しないため、チェックが残っているか確認してください（Read+write から切り替えた場合はチェックされたままです）。**Read+write** だけでは決して足りません。その後、**管理 › 拠点バックアップ変換** で **Check the key** を押して確認してください。

## [2.0.27] - 2026-12-09

### 修正

- **拠点バックアップ変換が、拠点から学習できなかった理由を表示**: 自動学習は、Console がエクスポートを拒否した場合でも試した拠点をすべて学習済みとして数えていたため、**管理 › 拠点バックアップ変換** に何も学習していないのに「37 拠点中 3 拠点を学習」と表示されることがありました。今後は実際に変換に届いた拠点だけを数え、エクスポートできなかった拠点は理由付きで一覧表示します（Console API キーの権限不足、拠点に所有者がいない、エクスポートに時間がかかりすぎた・大きすぎた、Console に接続できない）。失敗した拠点は他をふさがず 6 時間後（所有者がいない場合は 1 日後）に再試行され、**稼働中の拠点から学習** でも理由が表示されます。
- **大きな拠点から学習可能に**: 保管庫が満杯の大きな拠点のエクスポートは 16 MiB で切られ、1 分しか待たれていませんでした。今後は最大 256 MiB、最長 5 分まで扱えます。
- **管理ページに Console の応答を表示**: **管理 › 拠点バックアップ変換** に **Console の応答** が加わり、失敗した最新のエクスポートについて Console の HTTP ステータス、コード、メッセージを表示します（ログにも記録）。キーに正しい権限があっても、拒否の原因を追えます。

### アップグレードの注意

- Console では、**Bases** の Read や Write レベルでは拠点バックアップのエクスポートも取り込みもできません。Console の **Settings › API keys** でダッシュボードのキーを編集し、**Bases** を **Custom** にして（既存の権限は保持されます）`bases:export-backup` と `bases:import-backup` にチェックを入れてください。次の実行から新しい数え方で学習をやり直します。

## [2.0.26] - 2026-12-09

### 修正

- **ディープデザートのマップに資源ノードが再び表示されるように**: ディープデザートのライブマップで、資源ノードなどのマーカーが地形の後ろに描かれ、見ることもクリックすることもできませんでした。すべてのライブマップで、マーカーは常に地形、セクターグリッド、PvPゾーン、危険エリア、地域の輪郭より上に表示され、開いたマーカーのポップアップは周りのマーカーより上に表示されます。

## [2.0.25] - 2026-12-09

### 新機能

- **拠点バックアップ変換が自動で学習**: 新しい建築パーツを手作業で変換に教える必要はなくなりました。ダッシュボードは 30 分ごとに Console からいくつかの拠点をエクスポートし（まだ学習していない拠点から、次に最も前に学習した拠点の順）、新しいパーツや設置物の種類と現在のゲームバージョンを学習します。まだ知らないパーツを含む拠点を変換すると、あなた自身の拠点からすぐに学習して再試行します。ゲームが更新されてサーバーが古いバージョンの取り込みを拒否した場合は、稼働中の拠点から新しいバージョンを学習して、もう一度だけ取り込みを送ります。**管理 › 拠点バックアップ変換** では、学習した拠点の数と最近追加された種類を確認でき、拠点からの手動学習も引き続き使えます。
- **本物の拠点バックアップをアップロードして保管箱もそのまま**: **拠点バックアップ** は拠点ダウンロードだけでなく、拠点バックアップファイル（`…_base-backup_….json`）も受け付けるようになりました。拠点はバックアップのパーツと位置から再構築され、保管箱、貯水槽などすべてのコンテナは空の状態で再設置されるため、アイテムが複製されることはありません。バックアップに記録されているので、トーテムの向きも正しく、土地の権利範囲も元の中心を保ちます。ダッシュボードに送られるのは配置だけなので、アイテムでいっぱいのバックアップでもすばやくアップロードできます。
- **より大きな拠点**: 64 MiB までの拠点ダウンロードとバックアップを受け付けます（以前は 8 MiB）。拠点は建築パーツ 50,000 個、設置物 10,000 個まで扱えます。サーバーの取り込み上限 32 MiB を超える再構築バックアップも、ダウンロードは可能です。

### アップグレードの注意

- `BASE_BACKUP_AUTO_LEARN_MINUTES`（既定値 `30`、`0` でスケジュールを停止）で変換が学習する間隔を設定します。学習には、手動学習と同じく Console API キーに `bases:export-backup` が必要です。

## [2.0.24] - 2026-12-08

### 新機能

- **アラキーンとハルコ・ヴィレッジが他のライブマップと同じ見た目に**: ソーシャルハブのマップが、ハガ盆地、深部砂漠、Polar Sink と同じレイアウトになりました。**Live map** のタイトル行、**Auto-refresh** スイッチと **Refresh**、各マップの **Map view** ボタン、そして表示中のマーカー数、ハブの注目地点の数、ズーム、キャラクターがハブにいるかを示す **Overview** 行で開きます。マップの横では **Search map** で商人、トレーナー、場所、契約を名前で検索でき、**Layers** にはキャラクターとハブの **Locations**、**Services and trainers**、**Contracts** が、それぞれ件数、アイコン、チェックボックス付きで並びます（選択はマップごとに保存）。ハブを見やすくするため契約は最初は非表示です。表示するには **Layers** でチェックしてください。マップの上には **Zoom in**、**Zoom out**、**Fit map** ボタンとズームスライダーがあり、ドラッグで移動、マウスホイールでズームします。商人、ギルド銀行、CHOAM取引所、帝国領事館、ダンカンの道場、タクシー、各家の代表は RedBlink Console 独自のマップアイコンを使うようになり、キャラクターは他のマップと同じプレイヤーアイコンを使い、マーカーにカーソルを合わせるかクリックするとライブマップと同じポップアップが開きます。
- **最新の RedBlink Console から軽量化したアイテム画像**: すべてのアイテム画像（2,504枚）を、256色画像として提供される RedBlink Console v1.4.76 から更新しました。見た目は同じですが、合計が112MBから約32MBになり、倉庫、マーケット、キャラクターのページで画像の読み込みが速くなり、ダッシュボードのダウンロードも約80MB小さくなりました。
- **モデレーター、管理者、オーナーのバックエンド**: スタッフはオーナー、管理者、モデレーターの3段階になり、上位の段階は下位のすべてのツールを使えます。スタッフにはサイドバーの下部（とスマホのメニュー）に新しい **Staff** セクションが表示され、**Moderation**、**Administration**、**Owner** の各ページがタブで並びます。アクセスは引き続きページと操作のたびにDiscordで確認され、誰かのアクセスを変える操作では、まず本人確認（最近のサインインか認証アプリのコード）を求めます。スタッフの操作はすべて監査ログに記録されます。
- **モデレーションのバックエンド**: モデレーターには、タイムアウト中またはBAN中のメンバー、最近のスタッフの活動、2段階認証の設定を表示するダッシュボードが、Moderator cases と Marketplace moderation の横に用意されました。新しい **Members** ページでは、DiscordユーザーIDでメンバーを検索し、サーバーでの名前、スタッフの段階、ダッシュボードのアカウントの有無、アクセス権を表示します。モデレーターはメンバーについて非公開のスタッフメモを残したり、理由を添えて1時間から7日間**ダッシュボードからタイムアウト**させたり、それを解除したり、**すべての場所からサインアウト**させたりできます。タイムアウトはメンバーを即座にサインアウトさせ、終了までサインインできなくします。Discordやゲームには一切影響しません。スタッフは自分より下の段階のメンバーにしか操作できません。
- **より充実した管理バックエンド**: 管理者はモデレーターのすべてに加え、**Site controls** を使えます。全ページ上部のお知らせバナー（情報または警告、削除するまで、または1時間〜1週間表示）と、スタッフが作業を続ける間メンバーにはサインイン後のページの代わりにメッセージを表示する**メンテナンスモード**です。検索できる **Audit log** ページでは、サインイン、拒否、スタッフの操作をイベント、メンバー、結果で絞り込め、管理者はメンバーを期限なしでダッシュボードから**BAN**できます。Health、Solaris の送金、週間賞品、拠点バックアップ変換、Redis バックアップは同じセクションのタブになりました。
- **オーナーのバックエンド**: オーナーは管理者のすべてに加え、スタッフの顔ぶれとセキュリティスコアを示すダッシュボード、Discordロールのないメンバーにダッシュボードのモデレーター・管理者権限を付与・剥奪する **Staff** ページ、そしてすべてのスタッフ操作に認証アプリを必須にしたり、スタッフツールを**緊急ロックダウン**（解除するまでオーナーだけがアクセス可能）にしたり、ダッシュボードで付与したスタッフ全員をサインアウトさせたり、監査ログをダウンロードしたりできる **Security** ページを使えます。
- **スタッフダッシュボード**: Moderation、Administration、Owner の各ページは Console 風の本格的なダッシュボードで開きます。**モデレーターダッシュボード**には、未解決・未割り当て・最も古いケース、今週の新規ケース、制限中のメンバー、非表示の出品、ケースの待ち行列（古い順）、種類別の未解決ケース、新規ケースとスタッフ活動の14日間グラフ、最近のスタッフ操作が表示されます。**管理者ダッシュボード**には、現在のオンラインプレイヤー数と今日・今週のピーク、24時間グラフ、各サービス状態チェックと30日間の稼働率、最近の状態変化、ボットが応答しているか、1時間あたりのサインインと拒否、監査イベントの内訳、ダッシュボードのメモリ、イベントループの遅延、外部サービスのエラーとバックグラウンドワーカー、最も裕福なキャラクターと流通中の Solaris、管理者待ちの送金と週間賞品の数が加わります。**オーナーダッシュボード**には、修正すべき点のチェックリスト付きの100点満点のセキュリティスコア、スタッフ名簿（各人がまだDiscordサーバーにいるか）、段階ごとのスタッフロール、日別・人別のスタッフ活動、拒否されたスタッフ操作、有効になっている任意機能（値は表示しません）が加わります。各ダッシュボードの最後には自分の段階のすべてのツールへのランチャーがあり、サイドバーのタブ名は **Dashboard** になりました。遅いまたは利用できないデータ元はページを止めずにメモを表示します。
- **スタッフダッシュボードにボットの数値**: ボット2.0.24では、**モデレーターダッシュボード**に未解決・未担当のDiscordチケット、1日あたり・カテゴリ別のチケット、クローズまでの時間の中央値、ハニーポットの検出数、保留中のスタッフ応募が表示されます。**管理者ダッシュボード**には、Discordメンバー数とオンライン数、1日あたりのアーカイブされたメッセージ、未解決のチケット、提案、開催中のギブアウェイ、レベルを持つメンバー、保留中のリマインダー、プライベートボイスルームが表示されます。ボットは数値だけを5分ごとに新しいボットAPIルート `POST /api/v1/bot/stats`（チェックインと同じ `BOT_API_TOKEN`）に送ります。ボットがまだ送っていない、または送信が止まった場合はパネルに表示されます。
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **拠点の手入れが自動でチェックされるように**: 最新の状態にするために **Base upkeep** を開く必要はもうありません。ダッシュボードはサインインしている全メンバーの拠点の水と発電機の残り稼働時間を約30分ごとに自動でチェックするので、ケア受信箱は開いた瞬間に準備ができています（今すぐ測るには **Refresh readings** を押します）。水の履歴グラフも訪問の合間に埋まっていきます。拠点の水や発電機の残り時間が警告レベル（水10%と発電機24時間、または **Base plans** で設定した独自のレベル）まで下がると、Discordボットがどの拠点に水や燃料が必要か、発電機がいつ止まる見込みかを1通のDMで知らせ、危険な状態になるともう1通送ります。拠点が補充されるまで繰り返しません。DMをオフにするには、ケア受信箱で **Send me a Discord DM when water or generator runtime gets low** のチェックを外します。
- **DiscordのDMでマーケット価格アラート**: **Market planner** のウォッチリストの価格アラートは、出品を確認するまで待たなくなりました。ダッシュボードは約10分ごとに監視中の各アイテムの最安出品価格をチェックし、下限アラートまで下がるか上限アラートまで上がると、Discordボットがアイテム、価格、アラートを1通のDMで知らせます。境界を越えるごとに1通（次の前に価格が範囲内に戻る必要があります）で、ウォッチのクールダウンも引き続き適用されます。オフにするには、ウォッチリストで **Send me a Discord DM when a watched price crosses my alert** のチェックを外します。
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **`/base` でDiscordから拠点を確認**: ボットの新しい `/base` コマンドは、**Base upkeep** と同じ値をもとに、各拠点の水、水が尽きる見込みの時刻、発電機の燃料が尽きる時刻を表示します。
- **すっきりしたトップバー**: デスクトップでは、各ページ上部のバーが独立した Console パネルになり、下のページパネルと同じ枠線、角、塗りに、上端の短い琥珀色のアクセントが付きました。ページのサイドバーアイコンをタイルで表示し、サイドバーのセクションと現在のページ（例: **World / Base Marketplace**）を、全ページ共通の1行ではなくそのページ固有の1行説明とともに示し、下のページパネルではセクション名を繰り返さなくなりました。ホリデーのライトはバーの下端から吊り下がります。サウンド、カラー、⌘K、通知、アカウントのボタンは、サイドバーと同じ枠線と紫のホバーグローを持つ揃いのボタン1列になりました。ポータルでは Quick actions のリンクが下線付きリンクではなくシンプルな Console ボタンになり、小さなラベルはページの他の部分と同じ見出しスタイルを使い、**Save current settings as activity** はレイアウトバーの上に余白ができました。長いページでもサイドバーの背景と枠線がページの最後まで続くようになりました。
- **新年の装い**: クリスマスのライトが片付くと、ダッシュボードは12月31日から1月2日（米国東部時間）まで自動で新年の装いになります。トップバーに沿った金とシャンパン色のオーナメント付きの金のガーランド、その下の銀・金・紫の紙吹雪のきらめき、バー内の温かい金色の輝き、サイドバーの金色のバージョンタグです。ライトと同様に純粋なCSSで、デバイスがアニメーションを許可している場合のみきらめきます。
- **Discordボット向けのサーバー設定**: Discordボットのサーバー情報パネルがサーバーの実際の設定に従えるようになりました。新しいボット用フィード `GET /api/v1/bot/server-config`（ボットトークン、毎分30回）は、**Server config** ページと同じ読み取り結果、つまりサーバーの設定とプレイヤーに必要な `Game.ini` / `Engine.ini` の行を、パスワード、トークン、アドレス、ポートを取り除いてボットに渡します。ダッシュボード自体は何も変わりません。
- **Discordとカレンダーでコミュニティイベント**: 公開されたイベントのDiscord投稿に **Join**、**Leave**、**My status** ボタンが付き、メンバーはDiscordから直接参加登録できます。Join を押すとダッシュボードの **Register for event** と同じ枠（同じ100枠とキャンセル待ち）を確保し、投稿には参加人数と待機人数が1分以内に更新されて表示されます。ボタンはイベント開始時に消えます。投稿と **Community events** の各イベントには **Google Calendar** と **Apple / Outlook (.ics)** のリンクもあり、**Community events** と **Community calendar** には **Subscribe** 行があります。カレンダーフィードを Google カレンダー、Apple カレンダー、Outlook に一度追加すれば、公開されたイベントがすべてそこに表示され、常に最新に保たれます。フィードには日付のある公開イベントだけが載り、誰が登録したかは載りません。登録したメンバーには引き続き開始前にボットのリマインダーDM（`EVENT_REMINDER_MINUTES`）が届き、ボットはチャンネルでメンションすることもできるようになりました。
- **名前やキャラクターでメンバーを検索、履歴を一本化**: Moderation の **Members** ページは、Discordの名前、ゲーム内のキャラクター名、DiscordユーザーIDで検索できるようになり、一致した全員をキャラクターとダッシュボードが最後に確認した時刻とともに一覧表示します。メンバーを開くと、Discordのモデレーション（誰が行ったかにかかわらずボット2.0.24が送るBAN、BAN解除、キック、タイムアウト、AutoModのブロック）、そのメンバーへのダッシュボードのスタッフ操作、スタッフメモ、アカウント作成日時を新しい順にまとめた1つの履歴が、データ元ごとのフィルター付きで表示されます。モデレーターが見られるのは、すでに監査ログで読める項目と同じです。Discordのモデレーションは新しいボットAPIルート `POST /api/v1/bot/moderation-events`（他のボットルートと同じ `BOT_API_TOKEN`）でダッシュボードに届き、メンバーごとに最大100件、1年間保存されます。
- **公開プレイヤーカード**: **Privacy** で、リンクしたキャラクターの公開カードをオンにできるようになりました。Solaris、PvP、プレイ時間、Processed Ice、拠点建築の順位と、Hall of fame での優勝・表彰台を表示します。表示する項目は選べ（Processed Ice と拠点建築は最初は非表示）、推測されにくいリンクが発行され、コピー、新しいリンクへの差し替え（古いリンクは無効になります）、いつでもオフにすることができます。Discordなどに貼るとカードのプレビュー画像が表示されます。カードにはDiscordの名前、拠点、現在地は一切表示されず、検索エンジンからは隠され、ランキングがすでに読み取った数値だけを表示するため、開いてもゲームサーバーが遅くなることはありません。
- **ボットのDMをあなたの言語で**: ボットのリマインダー、メンテナンス、マーケットアラートのDMは、ダッシュボードで選んだ言語を使うようになりました。DiscordはDMではボットに言語を伝えませんが、あなたの言語で届きます。
- **空の枠ではなく最後のデータを表示**: ゲームサーバーが遅いか応答しないとき、ポータル、キャラクター、倉庫、Base Info、進行状況、ギルド、マーケット、フリートの各ページは、空の「利用できません」枠の代わりに、ダッシュボードが最後に取得したデータを **Showing the last data we saw · as of** と時刻付きで表示し続けます。それでも読み込めないページには、何が起きたかと、そのページだけを再読み込みする **Retry** ボタンが表示されます。
- **スマホで使いやすく**: タブの列（Base Info、ランキング、Map view など）は横にスワイプする1行になり、開いているタブが表示範囲に入り、隠れたタブがある側は柔らかくフェードします。スマホのメニューはページを先に並べ、その下に **Search** と **Themes** を表示します。
- **価格トレンド付きの表になったマーケット**: マーケットは、各アイテムの画像・名前・グレード、最安出品価格、変化率付きの7日間の価格トレンドライン、数量と注文数、**Plan** ボタンを備えた本格的な表になりました。ダッシュボードは10分ごとに価格を記録するので、トレンドは最初の数日で埋まっていきます。それまでは行に **Not enough readings yet** と表示されます。
- **ポータルは大事なことから**: ポータルは **At a glance** 行から始まるようになりました。キャラクターとレベル、所持 Solari、水か発電機が最初に尽きる拠点、次のコリオリの嵐までのカウントダウン、現在のオンラインプレイヤー数です。ピン留めした目標、ウィジェット、Quick actions はその下に続きます。
- **どこでもトップバーにタイトル**: **Actionable inbox**、**Landsraad history**、カジノのゲーム、そして Moderation、Administration、Owner の各ページも、ダッシュボードの他の部分と同じようにトップバーにセクション、ページ名、1行説明（例: **Moderation / Cases**）を表示するようになりました。
- **ポップアップフォームでツールページを短く**: **Expeditions**（ブックマーク、ルート、日誌、救助カード）と **Market planner**（アイテムのウォッチ、バスケット、プロジェクト、保存したフィルター）では、追加フォームがボタン1つでポップアップとして開き、保存すると閉じるので、一覧が先に表示されます。**Storage**、**Privacy**、**Personal data** は導入文が短くなり、Personal data の説明は折りたためます。マーケットからの **Plan** リンクは引き続きウォッチフォームを直接開きます。
- **深部砂漠の地形についてのわかりやすい表示**: 深部砂漠の陰影付き地形の読み込み中、マップに **Loading Deep Desert terrain…** と表示されるようになり、ブラウザが描画できない場合（WebGL2なし）は、平らな砂の画像を黙って表示する代わりに **Showing the flat map: terrain unavailable** と表示します。

### アップグレードの注意

- オーナーのバックエンドを使うには、`OWNER_DISCORD_USER_IDS` に自分のDiscordユーザーID（複数のオーナーはカンマ区切り）、または `OWNER_DISCORD_ROLE_IDS` にオーナーロールを設定してください（両方も可）。`MODERATOR_DISCORD_ROLE_IDS` と `ADMINISTRATOR_DISCORD_ROLE_IDS` はこれまでどおり動作し、管理者はモデレーターのツールも使えるようになりました。2つの新しいオーナー変数を表示するには、Pterodactyl で2.0.24のeggを再インポートしてください。どれか1つを設定するまで、すべてオフのままです。
- `HOLIDAY_THEME` は2つの装いから選ぶようになりました。`auto`（既定）は米国東部時間で12月1日〜30日にクリスマスのライト、12月31日〜1月2日に新年の装いを表示します。`christmas` または `new-year` は1年中どちらかに固定し、`on` はその時期のものを表示し（シーズン外はクリスマス）、`off` は両方をオフにします。新しい値を一覧から選ぶには、Pterodactyl で2.0.24のeggを再インポートしてください。
- Discordでのイベント登録には、ボット2.0.24、ダッシュボードの `DISCORD_BOT_TOKEN` と `COMMUNITY_EVENTS_CHANNEL_ID`（ボットがボタンに応答できるよう、投稿はボットのトークンで送られます）、ダッシュボードの `BOT_API_TOKEN` とそれに対応するボットの `DASHBOARD_API_TOKEN` が必要です。イベント前に登録メンバーをチャンネルでもメンションするには、`EVENT_REMINDER_CHANNEL_ID` にそのチャンネルを設定してください（表示するには Pterodactyl で2.0.24のeggを再インポートします）。カレンダーフィードは `https://<your dashboard>/api/v2/events/calendar.ics` にあり、サインインは不要です。
- メンバー履歴にDiscordのモデレーションを表示するには、ボット2.0.24を動かし、ボットに **View Audit Log** 権限を付与してください。権限がない場合、メンバー履歴にはダッシュボードの操作とメモだけが表示されます。

## [2.0.23] - 2026-12-08

### 新機能

- **RedBlink コンソールに合わせた新しい見た目**: すべてのページが、RedBlink のサーバーコンソールと同じ落ち着いたフラットなスタイルになりました。カードやパネルは細い枠線と小さな角のフラットなデザインになり、ページタイトルや見出しはすっきりし、ボタンは明るい文字の単色スパイスオレンジになり、背景には上の隅にやわらかく温かい光がひとつ入ります。選んだ色、カスタムカラーテーマ、ホリデーのライトは引き続き適用されます。
- **サイドバーでのナビゲーション**: デスクトップ画面(幅1280ピクセル以上)では、ダッシュボードがコンソールと同じレイアウトになります。左側の全高サイドバーの上部に Arrakis Control の名前とバージョンがあり、その下に各ページがカテゴリの大文字見出し(Assets、World、Community、Leaderboards、Casino、Personal)ごとに枠付きボタンとして並び、表示中のページが強調されます。ページ上部のバーは表示中のページ名を示し、通知とアカウントメニューもそこにあります。各ページは1つの大きなパネルに収まります。スマートフォンや小さい画面ではメニュードロワーのままです。
- **コンソールと同じレイアウトのライブマップ**: ハガ盆地、深部砂漠、Polar Sink のマップは、コンソールの **Live map** タイトル行と **Auto-refresh** スイッチ付きで開くようになりました(既定でオン。オフにすると **Refresh** を押すまでマップが止まります)。**Map view** ボックスには3つのマップを切り替えるボタン、リアルタイムデータに複数のインスタンスがあるときの **Partition** 選択、そして表示中のマーカー数、マップ内のマーカー数、ズーム、リアルタイムのオン/オフ、深部砂漠のレイアウト、コリオリのカウントダウンを示す **Overview** 行があります。マップの横の **Search map** ボックスでは、プレイヤー、拠点、乗り物を名前や所有者で検索できます。**Layers** リストはレイヤーを **Spice & Resources** と **World** にまとめ、それぞれに件数、マップアイコン、チェックボックス、サブタイプを表示する **+** があります。グループのボックスにチェックを入れると、そのグループ全体をまとめて表示・非表示にできます。マップの上には **Zoom in**、**Zoom out**、**Fit map** ボタン、ズームスライダー、そしてドラッグで移動、マウスホイールでズームという案内があります。レイヤーの選択はマップごとに保存されます。
- **コンソールと同じマップマーカーとポップアップ**: ライブマップのすべてのマーカーが、コンソール独自のアイコンと表示を使うようになりました。同じスパイスフィールドのバッジ、資源と注目地点のアイコン、商人と大家の代表者のアイコン、プレイヤーの点、リアルタイムマーカーの LIVE タグです。マーカーにカーソルを合わせるとポップアップをプレビューでき、クリックすると開いたままになります。ポップアップには名前と種類、洞窟、難破船、交易所などの場所で見つかるアイテムを画像付きで示す **Found here** リスト、拠点や乗り物の所有者、マップとインスタンス、セクターと位置が表示され、自分の拠点や乗り物には Holdings または Vehicles へのリンクがあります。閉じるにはマップか **×** をクリックします。
- **ハガ盆地の地域と危険区域**: **Regions** オーバーレイが、ハガ盆地の名前付き地域を(Polar Sink と同様に)コンソールの破線の境界とラベルで描くようになりました。ゲームの危険区域(低・高放射線、ドラムサンド、流砂)は、個別の危険ピンの代わりに、**Layers** で表示を切り替えられる網掛けの範囲として描かれます。
- **ハガ盆地の新しいマップ画像**: ハガ盆地は、RedBlink コンソールが使っている新しく鮮明なマップ画像になり、拡大しても細部まで表示されます。
- **Live map の項目は1つ、ホームページは廃止**: サイドバーには5つのマップリンクの代わりに **Live map** が1つだけあります。マップ上の **Map view** ボタンで、ハガ盆地、深部砂漠、Polar Sink、アラキーン、Harko Village を切り替えてください。**Base Marketplace** と **Share a base** も1つの項目になり、ページ上部に **Browse bases** と **Share a base** のタブがあります。ホームページはなくなりました。ダッシュボードを開くと、まだサインインしていなければサインインを求められ、その後ポータルへ直接移動します。サイドバーとトップバーの Arrakis Control の名前もポータルへ移動します。
- **独自のサービス状態ページ**: HetrixTools のホスティングレポートは廃止されました。**Service status** は、ダッシュボード自身が1分ごとにチェックするライブボードを表示します。対象はゲームサーバー、各マップサーバー、ゲームデータベース、RabbitMQ、ゲームのチャットルーター、Director、サーバーゲートウェイ、Funcom のサーバーリスト、コンソール API、ライブマップのフィード、さらにダッシュボード、Redis、Discord ボット、ボットのデータベース、Discord チャットブリッジ、音楽プレイヤーです。各行には正常、低下、停止、未設定のいずれかと短い理由が表示され、過去90日(スマートフォンでは30日)の日ごとのバーと稼働率があります。上部のバナーが全体をまとめ、**Recent status changes** リストで何がいつ停止・復旧したかがわかります。ページは開いている間、1分ごとに自動で更新されます。
- **Dune Docker のアップデートが自動でインストール**: RedBlink コンソールの **Generic JSON** Webhook(Updates: Game update available と Console update available)をダッシュボードに向けておくと、コンソールがゲームの新しいビルドや Dune Docker の新しいリリースを見つけたとき、誰かが Update を押すのを待たずに、ダッシュボードがコンソールにすぐインストールさせます。すべてのメッセージにはコンソールの署名が必要で、古いメッセージや重複したメッセージは無視され、各バージョンは1回だけインストールされます。ゲームのアップデートはコンソールの再起動キューに従うため、キューが有効な場合、オンラインのプレイヤーにはそのカウントダウンが表示されます。
- **Server config ページ**: サイドバーの新しい **Server** セクションに **Server config** ページが加わりました。数分ごとにサーバーからライブで読み取った設定を表示します。サンドワーム、嵐、プレイヤーあたりの乗り物数、採掘倍率などのサーバー設定と、耐久度、建築、保管などのゲームプレイ設定で、それぞれ既定値と、サーバーの値が異なる場合の **Changed** タグが付きます。設定を検索したり、変更されたものだけを表示したりできます。その下の **Your game files** には、自分の Game.ini と Engine.ini に必要な行が **Copy** ボタン付きでそのまま表示されます。パスワード、ポート、その他の非公開の値は表示されません。Changelog、Roadmap、Service status も同じセクションに移りました。
- **タブ付きの短いサイドバー**: 関連するページはサイドバーの1項目にまとまり、ページは上部のタブになりました: **Base Info**(Holdings、Base upkeep、Base Storage)、**Fleet**(Vehicles、Expeditions)、**Rankings**(すべてのランキング)、**Guilds**、**Chat & help**、**Events & seasons**、**News & status**、**Profile**、**Privacy**。
- **深部砂漠の PvP ゾーン**: 深部砂漠の新しい **PvP zones** オーバーレイは、PvP の列(C〜I)を薄い赤、PvE の列(A と B)を薄い緑で塗り、それぞれにラベルを付けます。**Layers** でオフにできます。
- **新しい見た目のサインインページ**: サインインページがダッシュボードの他の部分と揃い、暗くしたハガ盆地の背景の上に中央寄せのパネルが1つあり、Sign in と Sign up のタブ、そして他のページと同じ入力欄とボタンが使われます。
- **拠点ダウンロードから拠点バックアップへ**: **Base Info** の新しい **Base backups** タブで、拠点のダウンロード(コンソールの Download base で得られる `…_base_<number>.json` ファイル)を本物の拠点バックアップに変換できます。ファイルをアップロードし、建築パーツと設置物の数を確認したら、**Send to my base backups** を押して連携中のキャラクターに追加するか、バックアップファイルをダウンロードします。ゲーム内では Solido ツールではなく拠点バックアップツールを開き、回収した拠点と同じように拠点を設置してください。保管庫の中身、コンテナ名、損傷、水、燃料は拠点ダウンロードに含まれないため、拠点は空の状態で戻ります。インポートは1日3回まで。管理者は **Administration → Base backup converter** で任意のライブ拠点から新しいパーツの種類を変換ツールに学習させることができ、ゲームのアップデートごとに一度行ってください。
- **コリオリの嵐の段階**: ポータルの Field conditions パネルが深部砂漠のワイプまでカウントダウンし、嵐の段階(6時間の Communinet 警報、約9時間の発達、約1時間のピーク、そしてワイプとリセット)を、それぞれ自分のタイムゾーンの時刻と現在の段階の印付きで表示するようになりました。嵐で消えるものと安全なものも示します。ライブマップのコリオリのタイルは現在の段階を示し、遠征の出発チェックは嵐の発達を考慮して、ワイプの少なくとも1〜2時間前に出発するよう求めます。時刻はサーバーのコンソールから取得します。コンソールがサイクルを報告しない場合は、毎週のリセット(火曜 10:00 UTC、公式北米)で代替し、パネルにその旨が表示されます。

### 修正

- **ポータルのページが再び速く開くように**: ポータルのページ(Holdings、Upkeep、Storage、Character、Progression など)をクリックすると、ダッシュボードがコンソールからキャラクター全体を読み直すため、30秒から1分かかることがありました。今はクリックした瞬間に読み込み中の枠が表示され、キャラクターは保持されてバックグラウンドで更新され(待つのは最初の訪問だけ)、ギルドはメンバーごとに全ギルドを確認する代わりに共有のギルド一覧から見つけ、コンソールの応答が1つ遅くても、ページが約10秒以上止まることはなくなりました。
- **3D マップ表示を廃止**: 3D 地形表示は見た目が不自然で、RedBlink コンソールにもないため、すべてのマップはよりわかりやすく読み込みも速い 2D 表示で開くようになりました。
- **拠点の 3D プレビューを削除**: 拠点の 3D プレビューは、そのページ、Bases ページのボタン、使っていたすべての 3D モデルファイルとともに削除されました。古いハガ盆地の 3D 地形ファイルも削除されています。ダッシュボードのダウンロードは約 200 MB 小さくなりました。Bases ページからの設計図のダウンロードは引き続き使えます。

### アップグレードの注意

- サーバー側で変更することはありません。マップで保存したレイヤーの選択は引き継がれます。
- ボットを Service status に表示するには、ボットに `DASHBOARD_URL` と `DASHBOARD_API_TOKEN`(ダッシュボードの `BOT_API_TOKEN`)が必要です。どちらもリマインダーとランキングですでに使っているものです。履歴はアップデート後の最初の1分から記録され始めます。
- Dune Docker を自動更新させるには: ダッシュボードに `DUNE_WEBHOOK_SECRET`(16文字以上)と `DUNE_ADMIN_PASSWORD`(コンソールの管理者パスワード。コンソールの API キーではアップデートを開始できません)を設定し、コンソールで URL `https://<your dashboard>/api/v2/updates/dune-docker`、同じ署名シークレット、両方の **Updates** イベントを指定した **Generic JSON** Webhook を追加します。`DUNE_AUTO_UPDATE` でインストール対象を選べます: `game,console`(既定)、`game`、`console`、`off`。パスワードを送るには、`DUNE_API_URL` が HTTPS(またはプライベートアドレス)である必要があります。
- 拠点バックアップ: ダッシュボードが使うコンソール API キーには、変換した拠点をプレイヤーに送るための **bases: import-backup** 権限と、管理者ページの **Learn from live base** のための **bases: export-backup** 権限が必要です。
- ページがまだ遅い場合は、ダッシュボードが使うコンソール API キー(`DUNE_API_KEY`)を確認してください。作成時により多い値を選ばない限り、コンソールは各キーに1分あたり60リクエストしか許可せず、ダッシュボードにはそれよりはるかに多くが必要です。コンソールの **Settings → API keys** で **Requests per Minute** を3000以上にした新しいキーを作成し、`DUNE_API_KEY` に設定してください。

## [2.0.22] - 2026-12-07

### 新機能

- **ゲームアートを追加**: 最新のゲームアップデートからアイテム画像を19点追加、457点を更新しました。ゲームが共通アイコンで描くアイテム（セットバリアント、スウォッチ、契約）は、空の枠ではなくそのアイコンを表示します。画像は RedBlink のコンソールから取り込んでいます。
- **専門化のキーストーン**: キャラクターページに各専門化ツリーがゲームのアイコンとレベル付きで表示され、折りたたみ式のキーストーン一覧で所持しているものにチェックが付きます。
- **キャラクターページにカスタマイズ・研究・凍傷**: 新しいパネルに、キャラクターが解放したコスメティックが画像付きで、研究の進み具合が水の規律タブをゲームと同じカードで描いて表示されます。サバイバル欄には凍傷スタックも表示されます。
- **保管中の車両**: ゲームが名簿を消去するため、車両バックアップや回収用に保管中の自分の車両が表示されていませんでした。今後はフリートページにどちらかを示すバッジ付きで、キャラクターページに保管した日時付きで表示されます。こちらで画像がない車両（Battle Tank など）にはゲームのアイコンが付きます。
- **発電機の燃料容量**: 所有物カードに、拠点の発電機燃料と発電機が保持できる量を「250 / 998 cells」のように表示します。「+」は容量が不明な発電機（アイソトープ発電機など）があることを示し、実際の容量はそれより大きくなります。
- **ランズラードの履歴**: ポータルのランズラードパネルの下からリンクされた新しい **Landsraad history** ページで、直近12期の勝者、議席の保持者、施行中の勅令と選出された勅令、各家門の結果を紋章付きで確認でき、勅令プールでは施行中・選出済み・ローテーション中・無効のどれかが分かります。ポータルのランズラードパネルにも家門の紋章と勅令の画像が表示されます。
- **本当に開くアドベントカレンダーの扉**: 各扉が、番号を囲むリースと真鍮のノブが付いた小さな木の扉になり、今日開けられる扉は開けるまで光ります。扉をタップすると蝶番を軸に開き、金色のきらめきとともにギフトが現れるので、開けるまで中身はお楽しみです。まだ開かない扉は霜に覆われ、開く日が表示されます。カウントダウンはめくり時計風のカードで表示され、キャンディケイン柄のバーで受け取ったギフトの数がわかります。動きを減らす設定の人には、開く動きの代わりに穏やかなフェードが表示されます。

### 修正

- **届いたアドベントのギフトに「確認中」と表示されなくなりました**: インベントリに届いたギフトでも、ゲームサーバーの応答がダッシュボードの想定どおりの形で配送を証明していなかったため、「確認中」のままになることがありました。ダッシュボードは、あなたがゲーム中にアイテムを渡した場合のゲームサーバー自身の確認も受け入れるようになり、それでも応答で証明できないときは、インベントリ内のアイテムを数え直し、あれば配送済みにします。それでも確認できないギフトには **未確認** と **受け取った** ボタンが表示され、届いたギフトを自分で記録できます（どちらの場合も二重に送られることはありません）。また、ギフトはログアウト中やマップ移動中にオンライン一覧から消えただけでなく、ゲームが完全にオフラインと示すまで送信を待つようになりました。

### アップグレードの注意

- 新しいデータには2026年12月以降の RedBlink コンソール（v1.4.75 以降）が必要です。古いコンソールでは該当パネルにデータを取得できないと表示され、それ以外はこれまでどおり動作します。ランズラードの履歴は、コンソールAPIキーに既にある `landsraad:read` スコープを使います。

## [2.0.21] - 2026-12-07

### 新機能

- **すべてのページがより新鮮でモダンな見た目に**：どのページも一つのアプリとして感じられるよう、ダッシュボード全体のデザインを見直しました。カードとパネルは角がやわらかく丸くなり、枠線は軽く、奥行きが重なって見えるようになりました。ページタイトルは大きくなり、下に消えていく琥珀色のラインが付きます。ボタン、テキストボックス、ドロップダウン、タブは同じ丸い形になり、クリックするとやわらかく光ります。ランキングなどの表は列見出しが控えめになり、数値の列がそろい、ポインター下の行がハイライトされます。進捗バーは丸く、ステータスバッジは色付きになり、お知らせは重い枠の代わりに細い色付きバーになりました。上部バーのメニューボタンとドロップダウンもそれに合わせて丸くなりました。スマートフォンでは画面幅を少し広く使い、カードも同じ丸いスタイルのままです。Arrakis の温かい砂色とダークカラー、ホリデーの電飾はそのままです。

### 修正

- **ポータルは前回の訪問ではなく今日の世界を表示**：しばらく誰も開かないと、ポータルの最初の読み込みで最後に誰かが開いたときの、ときには何時間も前のデータが表示されていました。そのためアクティビティのヒートマップに「（古い）」と出て、カウントダウンがずれ、**プレイヤーの所属**バーはマップを切り替えるまで利用できないと表示されていました。今後は 2 分より古いデータは表示されず、ページは数秒待って新しいデータを取得します。所属の集計はページを返すときに読まれるので、最初の集計が届き次第バーが表示され、Coriolis と Landsraad のカウントダウンはページを開いている間動き続けます。最初の所属集計に失敗した場合は、訪問のたびではなく 5 分後に再試行し、ダッシュボードのログに理由が出ます。
- **すっきりした Landsraad パネル**：ポータルの Landsraad パネルをポータルのほかの部分に合わせて作り直し、スマートフォンでも読みやすくしました。タイトルの横に任期のカウントダウン、各陣営が勝ち取った家（勝ち取った家と未決の家を示す細いバー付き）、議席を持つ家、施行中の布告と次の布告、任期が終わる時刻（あなたの現地時間）、ボード上の全家の勝者や接戦具合を示す折りたたみリストを表示します。Atreides、中立、Harkonnen の色はポータルの砂色とスパイス色になじむよう落ち着いたトーンにし、各陣営の人数・名前・割合はそれぞれ別の行に置いて不自然に折り返さないようにしました。バーには何人のキャラクターをいつ数えたかが表示されます。ポータルのその他の小さな修正：「1 bases」ではなく「1 基地」「1 車両」と表示し、Exchange カードはアイテム数が報告されないときにダッシュを表示しなくなりました。
- **週間賞品が「管理者待ち」のまま止まらなくなりました**：ゲームサーバーが週間 Solaris 賞品やダンジョン周回賞品の支払いを確認しなかった場合、賞品は管理者待ちと表示されていましたが、管理者が対処できる画面がなかったため止まったままでした。管理者には管理メニューに **週間賞品の支払い**（`/admin/prizes`）が追加されました。未確認の賞品ごとに、勝者、週、支払い直前の Solaris 残高と現在の残高を一覧にし、残高が賞品分増えたかどうかを示します。Console で確認したら、賞品を **支払い済み**（再送はされず、賞品は引き続き勝者の週間 Solaris 増加分に数えられません）または **未払い**（勝者が次にオフラインになったときに自動で再度支払われます）にします。どの判断にもいつもの管理者確認と理由が必要で、監査ログに残ります。このリリース以降の支払いは送信前の残高を記録し、それ以前のものは「記録なし」と表示されます。
- **支払われた賞品は支払い済みとして認識**：Solaris の支払いに対するゲームサーバーの応答が読めない、新しい残高が含まれない（または応答が届かない）場合、ダッシュボードはあきらめる前に勝者の残高をもう一度読み取るようになりました。それが支払い後に予想される残高とぴったり同じなら支払い完了とみなすので、実際に届いた賞品は管理者を待たずに自動で支払い済みになります。これはカジノの入金と出金にも適用されます。二重に送ることは決してなく、ゲームがオンラインと報告しているプレイヤーは引き続き管理者に任され、コンソールログには何が一致しなかったかが出ます。
- **賞品は勝者が本当にオフラインになるまで待機**：ゲームサーバーには Offline、Logging out、Online の 3 つの状態があり、オンラインプレイヤー一覧には Online しか出ません。ログアウト中やマップ間を移動中の勝者は一覧に出ないため、その瞬間に支払われ、その後ゲームサーバーの応答がオフラインではないと返すので、賞品は届いていたのに管理者に回されていました。今後ダッシュボードは支払い前にゲームサーバーへ勝者の状態を直接問い合わせ、Offline のときだけ支払います。

## [2.0.20] - 2026-12-06

### 新機能

- **Pterodactyl の egg が自動で更新されます**：`PTERODACTYL_URL` とアプリケーション API キー（`PTERODACTYL_APPLICATION_KEY`）があれば、新しいリリースごとにサーバーの起動コマンドと Docker イメージだけでなくダッシュボードの egg も更新されます。新しい設定は既定値付きで Startup タブに現れ、変わった説明・既定値・ルールは更新され、なくなった設定は削除され、インストールスクリプトとイメージもリリースに合わせて変わります。egg の説明には対応するリリースが表示され、設定済みの値は決して変更されません。Pelican パネルでは API が直接行います（キーに Eggs の読み取りと書き込みを付与）。Pterodactyl の API は egg を編集できないため、そこでは `PTERODACTYL_ADMIN_USER` と `PTERODACTYL_ADMIN_PASSWORD`（二要素認証を使う場合は `PTERODACTYL_ADMIN_TOTP_SECRET` も）で管理画面にサインインし、新しい egg をインポートして確認し、サインアウトします。パネルの reCAPTCHA はオフにする必要があります。管理者サインインがない場合、新しい egg は `.arrakis/pterodactyl-egg.json` に保存され、違いはリリースごとに一度コンソールに表示されます。変更されるのはダッシュボード自身の egg だけで、失敗したサインインの再試行は早くても 6 時間後、`PTERODACTYL_EGG_SYNC=false` で egg には触れません。
- **すべての設定をパネルで**：egg のすべての変数がサーバーの Startup タブで表示・編集できるようになりました。以前はパネル管理者しか見られなかったシークレットも含まれ、egg には `PTERODACTYL_SYNC`、`AUTO_UPDATE_SIGNAL_URL`、`AUTO_UPDATE_WEBHOOK_PORT`、`OWNER_KEY_PREVIOUS_SECRET`、`ARRAKIS_ENV_MIGRATE` も加わりました。サーバーの Startup にアクセスできる人は誰でもシークレットを読めるため、そのアクセスは信頼できる人にだけ与えてください。
- **加工済みの氷ランキング**：ランキングに新しい **加工済みの氷** ページを追加しました。所持分と所有する拠点に保管している分を合わせた加工済みの氷でキャラクターを順位付けし、各行に内訳と検索ボックスを表示します。共同所有の拠点は所有者だけに数えられ、ゲームコンソールの読み取りは全員分まとめて最大10分ごとです。
- **拠点建築ランキング**：ランキングに新しい **拠点建築** ページを追加しました。所有する拠点の建築パーツ数、次に設置物の数でキャラクターを順位付けし、所有拠点数と検索ボックスを表示します。ゲームコンソールの読み取りは加工済みの氷ページと共有です。
- **Atreides 対 Harkonnen バー**：ポータルの Landsraad パネルに、サーバーのプレイヤーが家ごとにどう分かれているかを 1 本のバーで表示するようになりました。左が緑の Atreides、中央が白の中立、右が赤の Harkonnen で、それぞれの人数と割合も出ます。Console のプレイヤー一覧にはどの家に加わったかが含まれないため、各キャラクターは勢力の評判が高い方の家に数えられます。評判がない、または両方同じ場合は中立です。集計は全員で共有され、更新は最短 15 分ごとです。ボットの新しい `/factions` も `GET /api/v1/bot/factions` から同じ数値を読み取ります。

### アップグレードの注意

- Pterodactyl では、新しい管理者サインイン設定を用意するため 2.0.20 の egg を一度だけ手動でインポートし（Admin → Nests → egg → Update Egg）、それから値を入力してください。以後、アップデート後の次回のサーバー再起動から、egg は各リリースに自動で追従します。

## [2.0.19] - 2026-12-06

### 新機能

- **すっきりしたナビゲーションバー**：上部バーの項目が 11 個から 8 個になりました：**ホーム**、**ポータル**、**資産**、**ワールド**、**コミュニティ**、**ランキング**、**カジノ**、**パーソナル**。**資産**には基地（所有物、維持、保管庫、3D プレビュー）とフリートが、**ワールド**には Polar Sink を含むすべてのライブマップがマーケットと基地マーケットと並んで入ります。**コミュニティ**はギルド、チャットとヘルプ、イベントとシーズン、ニュースと状況に整理され、Solaris・ダンジョン・PvP・プレイ時間のランキングと殿堂は専用の**ランキング**メニューにまとまりました。**パーソナル**はキャラクターと進行状況から始まります。どのページもバーからワンクリックのまま、各メニューはグループに合わせた幅になり、ページごとに専用のアイコンが付いて見分けやすくなりました。スマートフォンではメニューの各セクションがタップで開く行に折りたたまれ、今いるページのセクションは最初から開いています。ダッシュボードの全言語に翻訳済みです。

## [2.0.18] - 2026-12-05

### 新機能

- **PvP ランキング**: コミュニティに新しい **PvP** ページが加わり、ゲームコンソールが記録した戦闘履歴（キャラクターページと同じ数値）にもとづいて、プレイヤーを PvP キル数順、次にデス数の少ない順に並べ、各プレイヤーのデス数と K/D 比を表示します。数えるのはプレイヤー同士の戦闘だけなので、嵐、サンドワーム、落下による死亡は含まれず、PvP 戦闘をしたことのないプレイヤーは表示されません。最新のプレイヤーキルと、コンソールがいつから記録しているかも表示します。1 分に 1 回の共有読み取りですべての訪問者に対応します。ボットの新しい `/leaderboard pvp` とライブ PvP 投稿も同じランキングを使います。ダッシュボードのすべての言語に翻訳されています。
- **殿堂**：コミュニティに新しい **殿堂** ページが加わり、直近8週間の週間ソラリスレースとダンジョン攻略レースの表彰台と、週間優勝回数の多いキャラクターを表示します。保存済みの週間結果を読むため、ゲームサーバーに負荷はかかりません。ボットの新しい `/leaderboard halloffame` も同じ結果を使います。
- **ランキングでプレイヤーを検索**：**PvP** と **プレイ時間** のページに検索欄が付きました。キャラクター名の一部を入力すると、一致する行だけが本来の順位付きで表示されます。大文字小文字やアクセントは区別せず、結果は共有できるリンクになります。
- **RSS でリリースノート**：変更履歴に **RSS フィード** のリンクが付き、ダッシュボード用とボット用のフィード（`/changelog/feed.xml` と `/changelog/feed.xml?project=bot`）があるので、フィードリーダーや Discord のフィードボットで新しいリリースを追えます。
- **カジノへのソラリス入金がかんたんに**：ウォレットの **入金と出金** 欄が、始める前にすべてを確認するようになりました。ゲームキャラクターが連携済みか、ゲームからログアウトしているか（**もう一度確認** ボタン付き）、キャラクターとカジノウォレットにいくらソラリスがあるかを表示します。入金と出金は2つの大きなボタンになり、クイック金額（1,000、10,000、100,000、**全額**）をワンタップで入力でき、所持額を超える金額は確認前に検出されます。カジノのロビーには、そこへ直接移動できる **ソラリスを入金** ボタンがあります。

## [2.0.17] - 2026-12-04

### 新機能

- **プレイ時間ランキング**: コミュニティに新しい **プレイ時間** ページが加わり、キャラクターページと同じ値である総プレイ時間ですべてのキャラクターを順位付けします。1 ページ 50 件で、Solaris やダンジョンのランキングと並んでいます。Console から 5 分ごとに更新され、すべての訪問者で共有されるため、開いてもゲームサーバーに余分な負荷はかかりません。ボットの新しい `/leaderboard playtime` とライブのプレイ時間投稿も同じランキングを使います。ダッシュボードのすべての言語に翻訳されています。

## [2.0.16] - 2026-12-04

### 新機能

- **週間 Solaris レースが 30 秒ごとにプレイヤーを確認**: ゲーム中の全員の Solaris を、10 分ごとの完全更新の合間に 30 秒ごとに読み直すため、**今週** の順位と Solaris ランキングがオンラインのプレイヤーの稼ぎに追いつきます。銀行の Solaris は所持金や拠点に保管した硬貨とまったく同じように数えられ、週間表では獲得額の横に、各キャラクターが銀行・手持ち・拠点保管に持っている額も表示されるようになりました。一時的に読み取れなかったキャラクターも、週から外れずに順位を保ちます。`SOLARIS_LIVE_SECONDS` で間隔を変更でき（最小 30）、`0` でオフになります。読み取るのはオンラインのキャラクターだけなので、負荷はプレイ人数に比例します。
- **キャラクターのステータスを追加**: キャラクターページに新しい **サバイバル** パネルが加わり、体力、水分、スパイス中毒、熱疲労（**日射病** タグ付き）、そしてゲームが保存するようになれば、ゲームアップデート 1.6.0 の寒さゲージと凍傷の段階が表示されます。新しい **戦闘と活動** パネルには、Console が記録した戦闘履歴にもとづく PvP キル数、PvP デス数、K/D 比、ダンジョン攻略回数、総プレイ時間、所持している加工済みの氷が表示されます。
- **ディープデザートは 2D で開き、地形を記憶**: ディープデザートのマップは、3D シーンよりずっと早く表示される平面マップで開くようになりました（**3D マップ** ボタンはワンクリックのままです）。地形が一度描画されると、ブラウザーが現在の Coriolis レイアウト用にその画像を保存し、次回の訪問時にはすぐに表示して、その下でライブの地形を読み込みます。地形ファイル自体も、1 時間ごとに再ダウンロードするのではなく、リリースで変更されるまでブラウザーに保持されます。
- **スマートフォンでのディープデザートの地形**: デスクトップ向けのテクスチャ形式に対応していないグラフィックチップを持つスマートフォンやタブレットでも、ディープデザートの平面地形が「EXT_texture_compression_bptc is not available」で失敗せずに描画されるようになりました。これらの端末は同じテクスチャを非圧縮でダウンロードします（初回のみ約 3 MB 増）。

### 修正

- **ギルドチャットのエラーがわかりやすく**: ブローカーがギルドチャットのメッセージを拒否したとき（多くはダッシュボードのブローカーユーザーにまだ `chat.guild.*` への書き込み権限がないため）、ログがその旨とギルドのチャンネル名を示すようになりました。例: `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`。以前は無関係な「checking chat.map」のせいにしていました。また、メッセージは「不明」ではなくすぐに **失敗** と表示され、すでに拒否したブローカーに 3 回続けて送られることもなくなりました。
- **ギルドチャットで誰にも届かなかった理由を表示**: ギルドのメンバーが誰もゲームにオンラインでないと、そのギルドのチャンネルを聞いている人がいないため、RabbitMQ はギルドチャットのメッセージを返送します。ダッシュボードは単なる「送信できませんでした」ではなく「受け取れるギルドメンバーがゲームにオンラインでいません」と表示してログにも残し、再起動後最初のギルドメッセージは失敗せずに少し接続を待つようになりました。
- **静かなコンソール**: アップデート監視プロセスは確認のたびに「Up to date」を記録しなくなりました。ダッシュボードの起動時に一度、そしてバージョンが変わった後にだけ表示し、見つかったアップデート、インストール、失敗した確認は引き続き表示されます。ボットが毎分読むボットのリマインダーフィードも、5 分ごとに `GET /api/v1/bot/reminders → 200` の行を出さなくなりました。この行は `LOG_LEVEL=DEBUG` で表示され、失敗したリクエストは引き続き警告を記録します。
- **どのページも高速に**: ライブマップを開くと、ダッシュボードのサーバーはキャッシュタグを求めるためにすべてのマップ画像と地形ファイルをテキストに変換しており、1 ファイルあたり約 0.25 秒サーバー全体が止まっていました。誰か一人がディープデザートを開くだけで、ほかのすべてのページが数秒待たされていました。現在はファイルをそのまま送信し、すでにファイルを持っているブラウザーにはファイル全体ではなく素早く「未変更」と返します。
- **マップを大幅に軽量化**: 全体表示の Hagga Basin やディープデザートのマップは、合計 23 MB の 4 枚のタイルではなく 0.5 MB の画像 1 枚を読み込むようになりました。高解像度タイルは必要になるまで拡大したときだけ読み込まれ、描画済みのディープデザートの地形の裏では読み込まれません。3D シーンも小さい画像を使います。ディープデザートの初回訪問は約 33 MB から約 10 MB になり、2 回目以降はブラウザーのキャッシュから読み込まれます。
- **フォントを軽量化**: サイトの 2 つのフォントを圧縮形式（WOFF2）で送るようになり、初回訪問時は 830 KB ではなく 260 KB になりました。
- **Discord を待たない**: サインインは 30 分ごとに Discord で再確認されます。セッションが猶予期間内に十分収まっている間は、ページはその応答を最大 1.5 秒だけ待って先に進み、Discord がかかるだけ待つことはなくなりました。ポータルのワールド概要も、新しいデータを読み込む間は前回の値を表示し、訪問者を 30 秒ごとに待たせることはなくなりました。

## [2.0.15] - 2026-12-04

### 新機能

- **ライブチャットにギルドチャット**: キャラクターを連携したメンバーは、ライブチャットの選択肢で自分のギルドのチャットを **ギルドチャット · <ギルド名>** として使えるようになりました。ギルドがゲーム内で話していることを、マップチャットと同じく履歴・検索・ミュート付きで見られ、返信もできます。あなたのメッセージはゲーム内のギルド全員に届きます。ゲーム内ではギルドチャットとパーティーチャットは同じチャンネルなので、両方に対応します。ギルドのチャットを見られるのはそのメンバーだけです。ダッシュボードは Console のギルド名簿であなたのキャラクターを確認し、チャットを開いている間は毎分再確認し、確認できないときは何も表示しません。既定ではオフです。`CHAT_GUILD_ENABLED=true` を設定してください。ブローカーのユーザーには `chat.intercept` の読み取りと `chat.guild.*` への書き込み権限が必要です（ライブチャットのガイドを参照）。これでロードマップ項目 #27 が完了します。
- **ヘッダーにバージョン表示**: Arrakis Control のロゴ横の小さなバッジに、単なる「V2」ではなく、実行中のダッシュボードのバージョン（例: **v2.0.15**）が表示されるようになり、アップデートが届いたかひと目で分かります。カーソルを合わせると「ダッシュボードのバージョン」と番号が表示されます。
- **Discord 向けの翻訳済みリリースノート**: 変更履歴 API が `?lang=`（ダッシュボードの任意の言語）を受け付け、各リリースの翻訳済みノートを英語のノートと並べて返すようになりました。これにより、変更履歴の投稿にあるボットの **翻訳** ボタンで、メンバーに自分の言語のノートを表示できます。翻訳は `docs/changelog/translations/<language>/bot.md` と `dashboard.md` に、英語のノートと同じ形式で置きます。英語のノートと項目ごとに一致しなくなった翻訳は更新されるまで使われず、`?lang=` がなければ API の応答はこれまでとまったく同じです。
- **Discord に参加しよう**: ランディングページとサインインページにコミュニティ Discord へのリンク（[discord.gg/crimsonskies](https://discord.gg/crimsonskies)）を追加しました。まだサーバーに参加していないためにサインインが拒否されたときは、メッセージから直接招待に移動できます。`DISCORD_INVITE_URL` でリンク（`discord.gg` または `discord.com/invite` のアドレス）を変更でき、`off` で非表示にできます。

## [2.0.14] - 2026-12-03

### 新機能

- **クリスマス・アドベントカレンダー**: コミュニティに新しい **アドベントカレンダー** ページができました。12月1日からクリスマス当日まで毎日1つ、計25の扉があり、それぞれの後ろにゲーム内の無料アイテムがあります。序盤の水のカップや回復キットから、プラスタニウムのインゴット、クリスマスイブのスパイス酒、クリスマス当日の **The Emperor's Wings Mk6** まで揃っています。毎日米国東部時間の午前0時に新しい扉が開き、次の扉までのカウントダウンが表示されます。見逃した扉は12月末まで開いたままです。**ギフトを受け取る** はプレイ中でもいつでも押せます。アイテムはログアウトから1〜2分以内に連携したキャラクターに追加されます。ギフトは扉ごとにプレイヤー1人1つです。
- **クリスマスの装い**: 12月1日から元日まで、上部バーにきらめくライトが吊るされ、バーに赤と緑の彩りが加わります。端末が動きを減らす設定の場合、ライトは点滅しません。
- **10言語を追加**: 英語、ドイツ語、フランス語に加え、フッターの言語メニューから中国語（簡体字・繁体字）、イタリア語、日本語、韓国語、ポーランド語、ポルトガル語（ブラジル）、ロシア語、スペイン語、トルコ語を選べるようになりました。すべてのページ、メニュー、サインインページが翻訳され、日付や数値も言語に合わせて表示されます。初回訪問時、ブラウザの言語がこれらのいずれかならダッシュボードはその言語を選びます。Discord のほかの言語は今後のリリースで追加されます。
- **Polar Sink マップ**: ゲームアップデート 1.6.0 の凍てついた南方に、マップ内で専用のライブマップができました。レベルのマップ画像、**棚氷** レイヤー（オフにすると氷の下が見えます）、そして **地域** 氷冠、極地ツンドラ、シャカドの利権地を表示します。極地の洞窟、Facility ダンジョン、熱源、新しい資源の氷河氷、回収プラスチック、被曝パーツはゲームのアイコンで表示されます。平面マップのみで、3D ビューは Hagga Basin とディープデザートのままです。
- **1.6.0 のアイテム画像**: ゲームアップデート 1.6.0 の新しいアイテム画像408点と、絵が変わった既存の49点を追加し、倉庫、乗り物、マーケットに新しい装備が表示されます。
- **より鮮明なディープデザートの地形**: ディープデザートの平面マップを新しいレンダラーで描画します。岩はゲーム自身のテクスチャで塗られ、ゲームの法線で照らされます。崖の隙間はふさがれ、シールドウォールとマップ端の外側の砂も描かれ、小さな部分の読み込みも速くなりました。新しい **等高線** レイヤーは、真上からでは陰影だけで分からない高さの変化を示します。
- **自動アップデートの高速化**: アップデート監視は GitHub を2分ごとに確認します（`AUTO_UPDATE_INTERVAL_MINUTES` が `AUTO_UPDATE_INTERVAL_HOURS` に代わります。新しい設定が未設定の間は古い設定も使えます）。`AUTO_UPDATE_GITHUB_TOKEN` がない場合、GitHub はサーバーごとに1時間60件の匿名リクエストしか許可しないため、確認は最短でも5分ごとになります。トークンがあれば、変化のない応答はカウントされません。GitHub のレート制限に達した場合は、再度問い合わせずに GitHub のリセット時刻まで待ちます。`/api/v2/updates/github` のリリース Webhook を使うと、新しいリリースは30秒ではなく約10秒でインストールされます。
- **アップデートでの Pterodactyl パネル対応**: `PTERODACTYL_URL` とアプリケーション API キー（`PTERODACTYL_APPLICATION_KEY`、Servers の読み書き）があれば、監視はインストールする各リリースの egg に合わせてサーバーの起動コマンドと Docker イメージを保ち、設定は一切変えません。クライアント API キー（`PTERODACTYL_CLIENT_KEY`）があれば、変更を反映するためにサーバーを1回再起動します。Pterodactyl は API で egg を編集できないため、新しい egg が追加する変数はコンソールに表示されます。ダッシュボード自身がこれらのキーを見ることはありません。

### 修正

- **ディープデザートのセクターを修正**: セクターのグリッドと各セクターのラベルは、ゲーム自身が描くセル（約269,650×269,217ユニット）を使うようになりました。以前の250,000ユニットの正方形では、中心から少し離れたものがマップ、遠征、ウェイポイントリンクで間違ったセクターに入っていました。
- **乗り物は自分のマップにだけ表示**: 各マップには、そのマップ名が記録された乗り物だけが表示されるようになり、ディープデザートの乗り物が Hagga Basin に現れることはなくなりました。
- **新しいマーカーの種類に凡例の行を追加**: マップの凡例は、既知の種類だけでなく、ゲームが後から追加するものも含め、現在の読み取りにあるすべてのマーカーの種類を表示します。

### アップグレードの注意

- アドベントカレンダーはシーズン報酬と同じく Console 経由でアイテムを届けるため、プレイヤーへの書き込み権限がある `DUNE_API_KEY` が必要です。ない場合も受け取りは保存され、配送が設定されるとアイテムが届きます。`ADVENT_CALENDAR=false` でカレンダーをオフにでき、`HOLIDAY_THEME`（`auto`、`on`、`off`）でクリスマスの装いを切り替えます。
- Polar Sink にはゲームアップデート 1.6.0 に対応した Console が必要です。古い Console ではそのページに「Polar Sink needs a Console updated for game update 1.6.0」と表示され、ほかは何も変わりません。位置は 1.6.0 のテストクライアントによるもので、実際の 1.6.0 サーバーでの確認がまだ必要です。
- 新しい地形には、これまでどおり WebGL2 と BC7 テクスチャに対応したブラウザが必要です。対応していない場合は平面のマップ画像が表示されます。最初に約12 MB をダウンロードしてキャッシュし、コリオリのリセット時に再ダウンロードするのは約0.25 MB だけです。
- ダッシュボードの egg は `ghcr.io/pterodactyl/yolks:nodejs_22` ではなく `ghcr.io/ptero-eggs/yolks:nodejs_22` イメージ（Node.js 22、メンテナンスされている Pterodactyl eggs プロジェクト）を使うようになりました。新しい egg をインポートしてください。古いイメージのサーバーもそのまま動き、パネル連携を設定していれば監視が切り替えて1回再起動します。そうでなければ、サーバーの Startup タブでイメージを変更してください。
- 2分ごとのアップデート確認には、両アプリの新しい egg をインポートし（`AUTO_UPDATE_INTERVAL_HOURS` が `AUTO_UPDATE_INTERVAL_MINUTES` に置き換わります）、`AUTO_UPDATE_GITHUB_TOKEN` を設定してください（権限なしの fine-grained トークンで十分です）。新しい監視は、このアップデート後の次回の再起動から動きます。

## [2.0.13] - 2026-12-02

### 新機能

- **賞品付きの週間ダンジョンレース**: ダンジョンのランキングに新しい **今週** タブができました。週の間（月曜から月曜、UTC）にクリアしたダンジョンは、難易度を問わず、パーティーの各キャラクターに1回の周回として数えられます。周回数が最多の人が勝ち、同数なら先に到達した人が上位です。先週の勝者は賞品とともに表示され、賞品は Solaris で支払われます。金額は `DUNGEON_WEEKLY_PRIZES` で設定します（例: `500000,250000,100000`）。
- **拠点のコインも集計**: Solaris ランキングは、所有する拠点に保管された Solaris コインを新しい **拠点内** 列として合計に加えます。ポケットと拠点の間でコインを移しても、週間の増減として数えられなくなりました。共同所有の拠点は所有者の分だけ数えるので、二重に数えられることはありません。

### 修正

- **週間賞品を自動で支払い**: 勝者が **賞品を受け取る** ボタンを探す必要はなくなりました。週が締まると、各勝者の賞品全額が、次にゲームからログアウトしたとき（通常1〜2分以内）に銀行へ追加されます。先週の勝者には、各賞品が **支払い済み**、**オフライン時に支払い**、**確認中** のどれかが表示されます。勝者の横の +1,624 のような数値は、その週に稼いだ額で、支払われた額ではありません。

### アップグレードの注意

- 過去の週で受け取られなかった賞品（最大8週前まで）は、アップデート後、各勝者がオフラインになりしだい自動で支払われます。支払いには、これまでどおりプレイヤーへの書き込み権限がある `DUNE_API_KEY` が必要です。
- `DUNGEON_WEEKLY_PRIZES` は新しい設定で、既定では空（ランキングのみ）です。アップデート後の最初のダンジョン読み取りは集計の開始点を記録するだけなので、アップデート前の周回は数えられません。
- Solaris ランキングは各キャラクターの所有拠点を読み取るようになったため、アップデート後の最初の更新に少し時間がかかります。拠点の保管分が数えられ始めても、誰の週間の増加額も変わりません。
