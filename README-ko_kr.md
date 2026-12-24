# eslint-plugin-no-markdown-comments

[English](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README.md) | 한국어 | [简体中文](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-zh_hans.md) | [日本語](https://github.com/agetbase/eslint-plugin-no-markdown-comments/blob/main/README-ja_jp.md)

주석에 포함된 마크다운 문법을 ESLint 에러로 간주해요.

## 검사 목록

- 인라인 코드 : `` `id` ``
- 코드 펜스 : ` ``` `
  > 같은 줄에서 백틱 세 개 이상이 글자를 감싸고 닫히면 인라인 코드예요. 그 줄에서 닫히지 않으면 코드 펜스로 간주해요.
- 볼드체 : `**텍스트**`
- 헤딩 : `# 제목`
  > `#` 뒤에 공백이 없어도 헤딩으로 봐요.
- 취소선 : `~~텍스트~~`

## 제외

- `*abc*` : 기울임체는 검사하지 않아요. `const abc = 1*2*3;`처럼 `*`를 곱셈에 쓰는 경우와 구분되지 않아요.
- `~텍스트~` : `~(~123)`처럼 Bitwise NOT 연산자와 구분되지 않아요.
- `__abc__` : `__init__`, `__test__` 같은 식별자와 구분되지 않아요.
- `//# sourceMappingURL`, `#region`, `#endregion`는 헤딩으로 보지 않아요.
- 백틱 안에 `${...}`가 있는 경우. 자바스크립트 Template literals로 간주하므로 인라인 코드 에러로 보지 않아요.
- `[텍스트](url)` 링크와 `![대체텍스트](url)` 이미지는 검사하지 않아요. 주석에서 마크다운 사용법을 설명하는 경우가 있어요.

## 검사 파일

```txt
**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}
```

기본 검사 대상 파일은 유지한 채로 특정 파일이나 확장자를 제외하려면, ESLint ignore 설정을 사용하면 돼요.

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

## 설치

```bash
npm install --save-dev eslint-plugin-no-markdown-comments
```

ESLint 8.57 이상과 Node.js 14 이상이 필요합니다.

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

## 옵션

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

`ignore`에 넣은 검사는 무시해요. 값은 `inlineCode`, `fence`, `strong`, `heading`, `strikethrough`입니다.

```js
'no-markdown-comments/no-markdown': ['error', { ignore: ['fence', 'heading'] }];
```

`inlineCode: false`처럼 검사 이름을 `false`로 꺼도 `ignore`에 넣은 것과 같아요.

`ignoreJsdoc`를 `true`로 설정하면 `/** */` 주석은 검사하지 않아요.

`ignorePatterns`에는 정규식 문자열을 넣어요. 주석 글 안에서 그 정규식이 한 곳이라도 맞으면 그 주석 전체를 검사하지 않아요.

````js
'no-markdown-comments/no-markdown': ['error', { ignorePatterns: ['```json'] }];
````

## 개발

```bash
nvm use 20
npm install
npm run build
npm run lint
```
