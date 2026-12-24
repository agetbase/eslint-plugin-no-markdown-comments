# eslint-plugin-no-markdown-comments

[English](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README.md) | [한국어](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-ko_kr.md) | 简体中文 | [日本語](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-ja_jp.md)

将注释中的 Markdown 语法视为 ESLint 错误。

## 检查列表

- 行内代码 : `` `id` ``
- 代码围栏 : ` ``` `
  > 如果同一行里有三个及以上反引号包裹文字并闭合，则视为行内代码。如果在该行没有闭合，则视为代码围栏。
- 粗体 : `**文本**`
- 标题 : `# 标题`
  > `#` 后面没有空格时，也视为标题。
- 删除线 : `~~文本~~`

## 排除

- `*abc*` : 不检查斜体。无法与 `const abc = 1*2*3;` 这种把 `*` 用于乘法的情况区分。
- `~文本~` : 无法与 `~(~123)` 这类按位 NOT 区分。
- `__abc__` : 无法与 `__init__`、`__test__` 这类标识符区分。
- `//# sourceMappingURL`、`#region`、`#endregion` 不视为标题。
- 反引号内含有 `${...}` 的情况。视为 JavaScript 模板字面量，不作为行内代码错误。
- 不检查 `[文本](url)` 链接和 `![替代文本](url)` 图片。注释里有时会说明 Markdown 用法。

## 检查文件

```txt
**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}
```

若要保留默认检查对象并排除特定文件或扩展名，请使用 ESLint 的 ignore 设置。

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

## 安装

```bash
npm install --save-dev eslint-plugin-no-markdown-comments
```

需要 ESLint 8.57 及以上，以及 Node.js 14 及以上。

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

## 选项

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

写入 `ignore` 的检查会被跳过。值为 `inlineCode`、`fence`、`strong`、`heading`、`strikethrough`。

```js
'no-markdown-comments/no-markdown': ['error', { ignore: ['fence', 'heading'] }];
```

像 `inlineCode: false` 这样把检查名设为 `false`，效果与写入 `ignore` 相同。

将 `ignoreJsdoc` 设为 `true` 时，不检查 `/** */` 注释。

`ignorePatterns` 填写正则表达式字符串。只要注释正文中有一处匹配该正则，就跳过整段注释。

````js
'no-markdown-comments/no-markdown': ['error', { ignorePatterns: ['```json'] }];
````

## 开发

```bash
nvm use 20
npm install
npm run build
npm run lint
```
