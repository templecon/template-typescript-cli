//@ts-check
export default {
    "pre-commit": "bun run check",
    "pre-push": "bun scripts/check-branch-name.ts",
};
