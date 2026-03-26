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
      // (Core -> Infrastructure -> Application -> Presentation -> Routing)
      // Routing is outermost: it orchestrates everything, so it may
      // import from all inner layers (presentation pages, app hooks).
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
                "[Clean Architecture] Core must be independent. Do not import from other layers.",
            },
            {
              target: "./src/infrastructure",
              from: [
                "./src/application",
                "./src/presentation",
                "./src/routing",
              ],
              message:
                "[Clean Architecture] Infrastructure must not depend on application or UI.",
            },
            {
              target: "./src/application",
              from: ["./src/presentation"],
              message:
                "[Clean Architecture] Application logic must not depend on UI components.",
            },
          ],
        },
      ],

      // ============================================================
      // PATH ALIASES ENFORCEMENT
      // Block deep relative imports (../../, ../../../) to force
      // path aliases. Sibling relative imports (../) are allowed
      // for local colocation (e.g., routing/guards importing
      // routing/components).
      // ============================================================

      "no-restricted-imports": [
        "error",
        {
          patterns: ["../../*"],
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
