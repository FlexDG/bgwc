import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": `${import.meta.dirname}/src` } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    env: { NEXT_PUBLIC_SITE_URL: "https://example.test" },
  },
});
