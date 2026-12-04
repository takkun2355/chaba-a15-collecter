# Chaba A15 Collector

Windows / Linux 向けのX投稿収集ツールを、検証から段階的に作るプロジェクトです。

## 現在の段階

GOAL 1 では、既存Chromeのログイン済みセッションから、ユーザーが開いたXページの表示済み情報を読み取れるかを小さなChrome拡張機能で検証します。まだ本体アプリではありません。常時監視、SQLite保存、メディアのダウンロード、自動更新はこの段階では実装しません。

対象アカウントは Akikukeo1 と ナナホシ（@Chaba_A15）です。実際にアクセスできるか、各項目が正しく取れるかはブラウザーでの検証後に記録します。ログイン情報やCookieはこのツールに保存しません。

## 文書

- [製品仕様](docs/SPECIFICATION.md)
- [GOAL 1: 取得方式の実現性検証](docs/GOAL-001.md)
- [GOAL 1 テスト結果](docs/TEST-RESULTS.md)
- [開発環境の準備](docs/SETUP.md)
- [プロトタイプの操作手順](prototype/chrome-extension/README.md)

## 必要な環境

GOAL 1 のプロトタイプには Node.js と Chrome が必要です。自動テストはNode.js組み込みのテストランナーだけで実行でき、追加のnpm依存パッケージはありません。

~~~powershell
node --version
node --test prototype/chrome-extension/tests/core.test.cjs
~~~

直近のChrome手動確認は [テスト結果](docs/TEST-RESULTS.md) に記録しています。実アカウントの投稿本文、ID、URL、メディアURLは報告・Gitに保存していません。

Chromeで拡張機能を読み込む手順は、プロトタイプのREADMEを参照してください。テスト対象ページはユーザー自身が通常のChrome画面で開き、拡張機能から明示的に取得します。

## 製品の予定構成

初期操作はCLI、保存先はSQLiteとし、Rustを常駐処理・データ管理に、TypeScriptを画面に使う方針です。デスクトップGUIはTauri、UIはFluent Designを目標にします。Web GUI、トレイ常駐、バックアップ・復元、GitHub Releases経由の承認式更新は後続GOALで段階的に設計・実装します。

## Git運用

GOALごとに動作と文書を整えてから、小さく意味のあるコミットを作ります。作業開始前に変更状態を確認し、今回のGOALで作成した対象ファイルだけをコミットします。認証情報、実アカウントの投稿本文、ローカルDB、バックアップはコミットしません。履歴を書き換えるforce pushは使いません。

## 注意

Xの画面構造・アクセス方法・遡及取得範囲は、この検証では未確認です。プロトタイプが読めた範囲をそのまま報告し、取得できない情報を推定で埋めません。アクセス制御を回避する方法や、X上で投稿・操作を行う機能は作りません。

