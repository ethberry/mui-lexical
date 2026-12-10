import storybook from "eslint-plugin-storybook";

import typescriptRules from "@ethberry/eslint-config/presets/tsx.mjs";
import vitestRules from "@ethberry/eslint-config/tests/vitest.mjs";

// DON'T ADD ANY RULES!
// FIX YOUR SHIT!!!

export default [
  {
    ignores: ["**/dist", "**/storybook-static", "eslint.config.mjs"],
  },

  {
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.eslint.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      "import/resolver": {
        typescript: {
          project: ["./tsconfig.eslint.json"],
        },
      },
    },
  },

  ...typescriptRules,
  ...vitestRules,
  ...storybook.configs["flat/recommended"],
];
