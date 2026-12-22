# CHAPPY RIDER v1.0

個人利用向けの、スマートフォン対応2D横スクロール自転車ゲームです。
HTML5 Canvas / JavaScriptで動作し、iPhone Safari・Android Chrome・Windowsブラウザを想定しています。

## 起動方法（最も簡単）
1. ZIPを展開します。
2. `index.html` をブラウザで開くと、基本ゲームを試せます。
3. PWA・オフライン機能を利用するには、HTTPSで配信してください（Service WorkerはHTTPSまたはlocalhostが必要です）。

## 無料で公開する方法
GitHub Pagesなどの静的ホスティングにフォルダの中身を配置します。
公開URLをiPhoneのSafari / AndroidのChromeで開いてください。

## ホーム画面への追加
- iPhone: Safariの共有ボタン →「ホーム画面に追加」
- Android: Chromeのメニュー →「ホーム画面に追加」または「アプリをインストール」

## 操作
- タイトル画面: GAME STARTをタップ
- プレイ中: ゲーム画面をタップしてジャンプ
- 障害物: コーン・道路の穴・工事バリケード
- 衝突または穴への落下: ゲームオーバー
- ベストスコア: 端末内のLocalStorageに保存

## ファイル構成
- `index.html` : 画面
- `style.css` : レイアウト
- `js/main.js` : ゲーム処理
- `manifest.json` : PWA設定
- `service-worker.js` : オフラインキャッシュ
- `assets/icons/` : アプリアイコン

## 注意
この初期プロトタイプは開発用の第1版です。実機での操作感・難易度・衝突判定は、iPhone/Androidでテストしながら調整してください。
PWAのインストールとオフライン動作にはHTTPS配信が必要です。
