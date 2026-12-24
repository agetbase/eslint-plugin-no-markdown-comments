import type { ESLint, Linter } from "eslint";

import noMarkdown = require("./rules/noMarkdown.js");
import packageJson from "../package.json";

interface PluginWithConfigs extends ESLint.Plugin {
  configs: {
    recommended: {
      plugins: string[];
      overrides: Array<{
        files: string[];
        rules: Linter.RulesRecord;
      }>;
    };
    "flat/recommended": Linter.Config[];
  };
}

const recommendedRules: Linter.RulesRecord = {
  "no-markdown-comments/no-markdown": "error",
};

const scriptFiles = ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"];

const plugin: PluginWithConfigs = {
  meta: {
    name: "eslint-plugin-no-markdown-comments",
    version: packageJson.version,
  },
  rules: {
    "no-markdown": noMarkdown,
  },
  configs: {
    recommended: {
      plugins: ["no-markdown-comments"],
      overrides: [
        {
          files: scriptFiles,
          rules: recommendedRules,
        },
      ],
    },
    "flat/recommended": [],
  },
};

plugin.configs["flat/recommended"] = [
  {
    files: scriptFiles,
    plugins: {
      "no-markdown-comments": plugin,
    },
    rules: recommendedRules,
  },
];

export = plugin;
