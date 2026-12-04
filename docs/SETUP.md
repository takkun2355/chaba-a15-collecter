# 開発環境の準備

## GOAL 1に必要なもの

GOAL 1のChrome拡張機能は、ビルド工程のないManifest V3の試作です。Node.js組み込みのテストランナーとChromeがあれば動かせます。npmパッケージは追加しません。

この作業環境で確認したバージョン:

- Rust 1.99.0
- Cargo 1.99.0
- Node.js v24.21.0
- npm 11.19.0

GOAL 1のテスト:

~~~powershell
node --test prototype/chrome-extension/tests/core.test.cjs
~~~

## Windowsで将来のTauri開発を始めるとき

Tauri v2の公式手順に従って、以下を用意します。

1. Rust stable（WindowsではMSVC toolchain）
2. Microsoft C++ Build Tools の「Desktop development with C++」
3. Microsoft Edge WebView2 Runtime
4. TypeScriptフロントエンドを使う段階でNode.js LTSとnpm

本環境ではRustとNode.jsは確認済みです。C++ Build ToolsとWebView2の開発要件は未確認です。GOAL 1ではまだインストールしません。

## Linuxで将来のTauri開発を始めるとき

ディストリビューションごとに依存パッケージ名が異なります。Tauri公式のPrerequisitesを見て、利用するディストリビューション向けにRust stable、WebKitGTK 4.1、C/C++ build tools、OpenSSLなどを準備します。Debian/Ubuntuの例は公式ページを参照してください。

## Chrome拡張機能の読み込み

1. Chromeで chrome://extensions を開く
2. Developer mode を有効にする
3. Load unpacked を選び、このリポジトリの prototype/chrome-extension フォルダーを指定する
4. Xにログイン済みのタブを通常の方法で開く
5. 拡張機能を開き、Collect visible page を押す
6. 表示されたJSONを確認する。投稿本文や実アカウントデータをリポジトリへ保存しない

ログインしていなければ、手動で通常のXログインを行います。プロトタイプはログイン情報を要求・保存しません。取得前に対象アカウントがブラウザーで表示できることを確認します。

## 公式資料

- Tauri v2 prerequisites: https://v2.tauri.app/start/prerequisites/
- Chrome extensions content scripts: https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts/

依存パッケージやOS向けインストーラーを追加する段階では、対象OSと公式の現行手順を再確認します。

