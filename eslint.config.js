import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";

export default tseslint.config(
  { ignores: ["dist"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      import: importPlugin,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],

      // ============================================================
      // CLEAN ARCHITECTURE LAYER BOUNDARY RULES
      // Dependencies must always point inward
      // (Core -> Infrastructure -> Application -> Presentation)
      // ============================================================

      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./src/core",
              from: [
                "./src/infrastructure",
                "./src/application",
                "./src/presentation",
                "./src/routing",
              ],
              message:
                "[Clean Architecture] Core layer must be independent. Do not import from other layers.",
            },
            {
              target: "./src/infrastructure",
              from: [
                "./src/application",
                "./src/presentation",
                "./src/routing",
              ],
              message:
                "[Clean Architecture] Infrastructure should only implement interfaces, not depend on app logic or UI.",
            },
            {
              target: "./src/application",
              from: ["./src/presentation"],
              message:
                "[Clean Architecture] Application logic (hooks/services) must not depend on UI components.",
            },
            {
              target: "./src/routing",
              from: ["./src/presentation", "./src/infrastructure"],
              message:
                "[Clean Architecture] Routing layer should only depend on Core types and Application hooks.",
            },
          ],
        },
      ],

      // ============================================================
      // PATH ALIASES ENFORCEMENT
      // Block deep relative imports to enforce path aliases
      // ============================================================

      "no-restricted-imports": [
        "error",
        {
          patterns: ["../../*", "../*/*"],
        },
      ],

      "import/no-unresolved": [
        "error",
        {
          ignore: [".tsx", ".ts", ".json"],
        },
      ],
    },
    settings: {
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
        },
      },
    },
  },
);
