import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// app -> features -> components -> lib -> content. Imports only point downward.
const forbid = (files, layers, message) => ({
  files,
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ group: layers.map((layer) => `@/${layer}/**`), message }] }],
  },
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "playwright-report/**", "test-results/**", "next-env.d.ts"]),
  forbid(["src/app/**"], ["content"], "Read content through @/lib/content."),
  forbid(["src/features/**"], ["app", "features", "content"], "Features use components and lib. Import siblings with ./"),
  forbid(["src/components/**"], ["app", "features", "content"], "Components use components and lib only."),
  forbid(["src/lib/**"], ["app", "features", "components"], "lib may only import lib and content."),
  forbid(["src/content/**"], ["app", "features", "components", "lib"], "Content is plain data and imports nothing."),
]);
