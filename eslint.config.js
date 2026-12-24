const tsEslint = require("typescript-eslint");

module.exports = tsEslint.config(
  { ignores: ["dist/**"] },
  ...tsEslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
);
