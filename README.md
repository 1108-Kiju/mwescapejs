# escape.js
`escape.js` を圧縮して外部から読み込めるようにするための構成です。

## ファイル構成

- `escape.js`: 元のソースファイル
- `dist/escape.min.js`: 外部読み込み用の圧縮ファイル

## ブックマークレットで読み込む（jsDelivr）
```js
javascript:(function(){const s = document.createElement("script"); s.src="https://cdn.jsdelivr.net/gh/1108-Kiju/mwescapejs@main/dist/escape.min.js"; document.body.appendChild(s);})()
```

## ユーザースクリプト

```js
mw.loader.load('https://cdn.jsdelivr.net/gh/1108-Kiju/mwescapejs@main/dist/escape.min.js');
```