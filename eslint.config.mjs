import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  globalIgnores([
    ".next/**",
    "output/recovery/**",
    "build/**",
    "out/**",
    "next-env.d.ts",
    "studio/node_modules/**",
    "studio/dist/**",
    "studio/.sanity/**",
  ]),
]);
