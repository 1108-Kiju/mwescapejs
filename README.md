# escape.js
`escape.js` を圧縮して外部から読み込めるようにするための構成です。

## ファイル構成
- `escape.js`: 既存版（移入先を Enpedia 固定）
- `escape-site.js`: 新版（読み込み時に移入先サイトを指定可能）
- `dist/escape.min.js`: `escape.js` の圧縮版
- `dist/escape-site.min.js`: `escape-site.js` の圧縮版

## ブックマークレットで読み込む（jsDelivr）

### 既存版（Enpedia 固定）

```js
javascript:(function(){const s = document.createElement("script"); s.src="https://cdn.jsdelivr.net/gh/1108-Kiju/mwescapejs@main/dist/escape.min.js"; document.body.appendChild(s);})()
```

### サイト指定版（推奨）

`site`（または `target`）クエリで移入先サイトを指定できます。

```js
javascript:(function(){const s = document.createElement("script"); s.src="https://cdn.jsdelivr.net/gh/1108-Kiju/mwescapejs@main/dist/escape-site.min.js?site=https%3A%2F%2Fenpedia.org"; document.body.appendChild(s);})()
```

例: Miraheze を移入先にする場合

```js
javascript:(function(){const s = document.createElement("script"); s.src="https://cdn.jsdelivr.net/gh/1108-Kiju/mwescapejs@main/dist/escape-site.min.js?site=https%3A%2F%2Fexample.miraheze.org"; document.body.appendChild(s);})()
```

## 補足

- `site` / `target` を省略した場合、`escape-site.js` は `https://enpedia.org` を使います。
- `escape-site.js` の文言は「移入」「ページ」を使用します。

## ユーザースクリプト

```js
mw.loader.load('https://cdn.jsdelivr.net/gh/1108-Kiju/mwescapejs@main/dist/escape.min.js');
```