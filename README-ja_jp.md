# eslint-plugin-no-markdown-comments

[English](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README.md) | [한국어](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-ko_kr.md) | [简体中文](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-zh_hans.md) | 日本語

コメント内の Markdown 記法を ESLint エラーとして扱います。

## 検査一覧

- インラインコード : `` `id` ``
- コードフェンス : ` ``` `
  > 同じ行でバッククォート 3 つ以上が文字を囲んで閉じている場合はインラインコードです。その行で閉じていない場合はコードフェンスとみなします。
- 太字 : `**テキスト**`
- 見出し : `# 見出し`
  > `#` の後ろに空白がなくても見出しとして扱います。
- 取り消し線 : `~~テキスト~~`

## 除外

- `*abc*` : 斜体は検査しません。`const abc = 1*2*3;` のように `*` を乗算に使う場合と区別できません。
- `~テキスト~` : `~(~123)` のようなビット NOT と区別できません。
- `__abc__` : `__init__`、`__test__` のような識別子と区別できません。
- `//# sourceMappingURL`、`#region`、`#endregion` は見出しとして扱いません。
- バッククォート内に `${...}` がある場合。JavaScript のテンプレートリテラルとみなし、インラインコードのエラーにしません。
- `[テキスト](url)` リンクと `![代替テキスト](url)` 画像は検査しません。コメントで Markdown の使い方を説明する場合があります。

## 検査ファイル

```txt
**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}
```

既定の検査対象はそのままにして、特定のファイルや拡張子を外すには ESLint の ignore 設定を使います。

`ESLint >= 8.57.0 < 9.0.0`

```js
module.exports = {
  plugins: ["no-markdown-comments"],
  extends: ["plugin:no-markdown-comments/recommended"],
  ignorePatterns: ["**/*.jsx", "**/*.tsx", "**/*.generated.js", "**/vendor/**"],
};
```

`ESLint >= 9.0.0`

```js
import noMarkdownComments from "eslint-plugin-no-markdown-comments";

export default [
  ...noMarkdownComments.configs["flat/recommended"],
  {
    ignores: ["**/*.jsx", "**/*.tsx", "**/*.generated.js", "**/vendor/**"],
  },
];
```

## インストール

```bash
npm install --save-dev eslint-plugin-no-markdown-comments
```

ESLint 8.57 以上と Node.js 14 以上が必要です。

### ESLint >= 8.57.0 < 9.0.0 (eslintrc)

```js
module.exports = {
  plugins: ["no-markdown-comments"],
  extends: ["plugin:no-markdown-comments/recommended"],
};
```

### ESLint >= 9.0.0 (flat config)

```js
import noMarkdownComments from "eslint-plugin-no-markdown-comments";

export default [...noMarkdownComments.configs["flat/recommended"]];
```

## オプション

```js
{
	rules: {
		'no-markdown-comments/no-markdown': [
			'error',
			{
				ignoreJsdoc: false,
				inlineCode: true,
				fence: true,
				strong: true,
				heading: true,
				strikethrough: true,
				ignore: [],
				ignorePatterns: [],
			},
		],
	},
}
```

`ignore` に入れた検査は無視します。値は `inlineCode`、`fence`、`strong`、`heading`、`strikethrough` です。

```js
'no-markdown-comments/no-markdown': ['error', { ignore: ['fence', 'heading'] }];
```

`inlineCode: false` のように検査名を `false` でオフにしても、`ignore` に入れたのと同じです。

`ignoreJsdoc` を `true` にすると、`/** */` コメントは検査しません。

`ignorePatterns` には正規表現の文字列を入れます。コメント本文のどこか 1 か所でもその正規表現に一致すれば、そのコメント全体を検査しません。

````js
'no-markdown-comments/no-markdown': ['error', { ignorePatterns: ['```json'] }];
````

## 開発

```bash
nvm use 20
npm install
npm run build
npm run lint
```
