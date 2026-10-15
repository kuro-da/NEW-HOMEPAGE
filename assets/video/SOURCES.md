# 動画素材 取得ログ（2026-10-15・黒田さん許可のうえ curl で取得）
Pexels（https://www.pexels.com/license/ 商用無料・クレジット表示不要）。SD 960×540（pd-night のみ縦 540×960）。GROWTH PLUS+ pd案（sites/growth-pd/）で使用。

| ファイル | 素材ページ | 投稿者 | バイト | 使う場所 |
|---|---|---|---|---|
| pd-sunrise.mp4 | https://www.pexels.com/video/sunrise-in-a-city-6182810/ | tsun | 2,477,258 | タイトル背景 |
| pd-phone.mp4 | https://www.pexels.com/video/businessman-working-while-talking-on-the-phone-8426322/ | Kampus | 2,813,163 | 朝 |
| pd-crossing.mp4 | https://www.pexels.com/video/tokyo-intersection-timelapse-18624258/ | Simo | 2,849,121 | 昼 |
| pd-night.mp4 | https://www.pexels.com/video/the-city-of-tokyo-at-night-with-lights-18830028/ | Cheng | 2,346,849 | 夜 |
| pd-meeting.mp4 | https://www.pexels.com/video/men-in-business-meeting-7844861/ | RDNE | 2,759,783（HD 1280×720 に差し替え） | 1on1 |
| pd-clap.mp4 | https://www.pexels.com/video/colleagues-clapping-their-hands-7845431/ | RDNE | 3,655,898（HD 1280×720 に差し替え） | ある日 |
| pd-team.mp4 | https://www.pexels.com/video/people-working-together-7844856/ | RDNE | 1,093,163 | 社員を大切にする（背景） |

## 追加（2026-10-15 MANAGEMENT SIGHT 用・黒田さん「ダウンロードしてね」で取得・HD 1280×720）
| ファイル | 素材ページ | 投稿者 | バイト | 使う場所 |
|---|---|---|---|---|
| mg-team-morning.mp4 | https://www.pexels.com/video/people-working-together-7844847/ | RDNE | 3,088,280 | マネージャーの朝 |
| mg-prepare.mp4 | https://www.pexels.com/video/woman-writing-on-the-table-7844956/ | RDNE | 2,055,589 | 1on1の準備 |
| mg-1on1.mp4 | https://www.pexels.com/video/coworkers-talking-in-an-office-7844922/ | RDNE | 2,489,323 | 面談 |
| mg-celebrate.mp4 | https://www.pexels.com/video/businesspeople-celebrating-success-7844891/ | RDNE | 3,172,027 | ある日 |

## 圧縮（2026-10-15・ffmpeg 9.0.1 を winget で導入して実施）
- 元ファイルは original/ に移動（削除なし）。公開用は 960×540・24fps・音声なし・最長12秒・H.264 CRF30・faststart。合計 約28MB → 約3.5MB。
- pd-night.mp4 は縦動画の中央を横長に切り取り、実在の看板の文字が読めないよう全体をぼかした（gblur sigma 9）。

## 追加（2026-10-15 物語の深掘り用・黒田さん「フリー動画もダウンロードおっけい」で取得・Pexels）
元ファイルは original/<名前>.mp4。公開用は 960×540・24fps・音声なし・最長12秒・CRF30。縦動画は中央を横長に切り取り。ポスター静止画は poster/<名前>.jpg（動画の1.5秒目）。
| ファイル | 素材ページ | 使う場所 |
|---|---|---|
| sp-prologue | https://www.pexels.com/video/tired-man-looking-at-computer-10344870/ | 営業 Prologue |
| sp-morning | https://www.pexels.com/video/male-hands-opening-daily-planner-6931515/ | 営業 Day1 朝 |
| sp-night | https://www.pexels.com/video/close-up-view-of-a-person-writing-on-paper-7687967/ | 営業 夜 |
| sp-setback | https://www.pexels.com/video/tired-man-working-at-computer-8048478/ | 営業 うまくいかない日 |
| sp-win | https://www.pexels.com/video/call-center-agents-praising-their-colleague-after-the-call-7682983/ | 営業 ひと月後 |
| sp-mentor | https://www.pexels.com/video/mentoring-a-coworker-7882635/ | 営業 一年後 |
| mg-prologue | https://www.pexels.com/video/angry-boss-showing-papers-to-his-employees-7643439/ | マネージャー Prologue |
| mg-alone | https://www.pexels.com/video/a-man-looking-at-a-document-7844873/ | マネージャー 退職の相談 |
| mg-notice | https://www.pexels.com/video/woman-using-a-desktop-at-the-office-7844933/ | マネージャー 昼 |
| mg-window | https://www.pexels.com/video/man-looking-outside-7643341/ | マネージャー 手放す怖さ |
| mg-propose | https://www.pexels.com/video/woman-presenting-in-a-meeting-7844879/ | マネージャー 一年後 |
| ex-prologue | https://www.pexels.com/video/man-standing-by-the-window-looking-outside-7263090/ | 経営者 Prologue |
| ex-graph | https://www.pexels.com/video/man-showing-a-graph-7844855/ | 経営者 勝ちパターン |
| ex-board | https://www.pexels.com/video/man-writing-on-a-whiteboard-8103032/ | 経営者 想いをつなぐ |
| ex-walk | https://www.pexels.com/video/man-walking-on-hallway-7651686/ | 経営者 現場を歩く |
| ex-talk | https://www.pexels.com/video/coworkers-talking-in-an-office-7844936/ | 経営者 社員の表情 |
物語で使わなくなった公開用ファイルは unused/ に移動（削除なし）。
