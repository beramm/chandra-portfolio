import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // verification builds (NEXT_DIST_DIR in next.config.ts)
    ".next-*/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local agent skill scripts, not project code:
    ".agents/**",
    ".claude/**",
  ]),
]);

export default eslintConfig;
