import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Not part of the Next.js app: Express API, tooling, docs, static assets.
    "backend/**",
    "scripts/**",
    "docs/**",
    "public/**",
  ]),
]);

export default eslintConfig;
