import baseConfig from "@concertypin/config/oxlint";
import { defineConfig } from "oxlint";
export default defineConfig({
    env: {
        builtin: true,
    },
    options: {
        denyWarnings: true,
        typeAware: true,
        typeCheck: true,
        reportUnusedDisableDirectives: "error",
    },
    ignorePatterns: [
        "**/node_modules/**",
        "**/dist/**",
        "**/coverage/**",
        "**/.cache/**",
        "**/.vscode/**",
        "**/.git/**",
        // Broken on purpose; `lint:canary` lints these.
        "tests/lint-canary/**",
    ],
    extends: [baseConfig()],
});
