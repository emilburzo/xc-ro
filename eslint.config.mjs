import { createRequire } from "module";

const require = createRequire(import.meta.url);
const coreWebVitals = require("eslint-config-next/core-web-vitals");
const typescript = require("eslint-config-next/typescript");

const eslintConfig = [
  ...coreWebVitals,
  ...typescript,
  {
    ignores: ["e2e/**"],
  },
  {
    // eslint-plugin-react finds the version with an API that ESLint 10 no longer has
    settings: { react: { version: "19" } },
  },
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["src/**"],
    ignores: ["src/components/Link.tsx", "src/components/__tests__/Link.test.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        { name: "next/link", message: "Use @/components/Link: it doesn't prefetch." },
      ],
    },
  },
  {
    files: ["**/*.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
];

export default eslintConfig;
