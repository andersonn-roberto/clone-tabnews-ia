import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";
import vitest from "@vitest/eslint-plugin";

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
  },
  {
    files: ["tests/**"],
    ...vitest.configs.recommended,
    rules: {
      ...vitest.configs.recommended.rules,
      // Os testes usam o servidor e o banco de verdade (AGENTS.md).
      "vitest/no-restricted-vi-methods": [
        "error",
        Object.fromEntries(
          [
            "mock",
            "doMock",
            "importMock",
            "mocked",
            "mockObject",
            "fn",
            "spyOn",
            "stubEnv",
            "stubGlobal",
            "useFakeTimers",
            "setSystemTime",
          ].map((method) => [
            method,
            "Sem mocks: os testes usam o servidor e o banco de verdade.",
          ]),
        ),
      ],
    },
  },
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
