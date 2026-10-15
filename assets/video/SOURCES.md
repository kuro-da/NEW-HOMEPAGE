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
