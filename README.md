# eslint-plugin-no-markdown-comments

English | [한국어](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-ko_kr.md) | [简体中文](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-zh_hans.md) | [日本語](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-ja_jp.md)

Reports Markdown syntax in comments as ESLint errors.

## Checked syntax

- Inline code : `` `id` ``
- Code fence : ` ``` `
  > If three or more backticks wrap text on the same line and then close, the span is inline code. If they do not close on that line, it is a code fence.
- Bold : `**text**`
- Heading : `# Heading`
  > A heading is still detected when there is no space after `#`.
- Strikethrough : `~~text~~`

## Not checked

- `*abc*` : Italic is not checked. It cannot be distinguished from multiplication such as `const abc = 1*2*3;`.
- `~text~` : It cannot be distinguished from bitwise NOT such as `~(~123)`.
- `__abc__` : It cannot be distinguished from identifiers such as `__init__` and `__test__`.
- `//# sourceMappingURL`, `#region`, and `#endregion` are not treated as headings.
- `${...}` inside backticks. That span is treated as a JavaScript template literal, not as an inline-code error.
- `[text](url)` links and `![alt text](url)` images are not checked. Comments sometimes explain how to use Markdown.

## Files checked

```txt
**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}
```

To skip specific files or extensions while keeping the default targets, use ESLint ignore settings.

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

## Installation

```bash
npm install --save-dev eslint-plugin-no-markdown-comments
```

Requires ESLint 8.57 or later and Node.js 14 or later.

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

## Options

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

Checks listed in `ignore` are skipped. The values are `inlineCode`, `fence`, `strong`, `heading`, and `strikethrough`.

```js
'no-markdown-comments/no-markdown': ['error', { ignore: ['fence', 'heading'] }];
```

Setting a check name to `false`, such as `inlineCode: false`, has the same effect as putting it in `ignore`.

If `ignoreJsdoc` is set to `true`, `/** */` comments are not checked.

`ignorePatterns` takes regular expression strings. If a pattern matches anywhere in a comment, the whole comment is skipped.

````js
'no-markdown-comments/no-markdown': ['error', { ignorePatterns: ['```json'] }];
````

## Development

```bash
nvm use 20
npm install
npm run build
npm run lint
```
