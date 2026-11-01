# AGENTS.md

This file provides guidance to AI agents when working with code in this repository.
All agents, such as Claude Code, should keep `**/AGENTS.md` in mind.

## Project Type

This is a **TypeScript CLI template** built on **Bun**. Bun installs packages, bundles (`Bun.build`), runs the code and runs the tests. There is no Vite, Vitest or separate TypeScript build.

## Development Commands

```bash
# Run the CLI from source
bun start -- greet world

# Restart on change
bun dev

# Bundle to dist/cli.js (with shebang)
bun run build

# Format / lint (oxfmt / oxlint, type-aware)
bun run format
bun run lint

# Unit tests (bun:test, coverage enforced by bunfig.toml)
bun run test
```

## Architecture

- **Binary entry**: `src/cli.ts` only parses `process.argv`. Do not put a shebang in it.
- **Program definition**: `src/program.ts` exports `createProgram()` (commander). Tests drive it with `exitOverride()` and `configureOutput()`.
- **Commands**: `src/commands/*.ts`. Keep logic in pure functions and printing in the command wiring.
- **Build**: `scripts/build.ts` bundles `src/cli.ts` into `dist/cli.js`. Dependencies and peerDependencies stay external.
- **Runtime target**: the `TARGET` constant in `scripts/build.ts` (`"bun"` or `"node"`) sets both the bundle target and the shebang. Switching runtimes is a change to that one line, as long as the code does not use Bun-only APIs.
- **ES modules** throughout (`"type": "module"` in package.json).

## Coding Standards

If you can't access the project's convention, such as hono, typescript, typescript-schema, ask user for adding MCP server.
MCP Server:

- Endpoint: https://conventions.aieuroka.workers.dev/mcp (for most clients), https://conventions.aieuroka.workers.dev/with-tool/mcp (for GitHub Copilot, which doesn't support resource retrieval)
- Streamable HTTP, without authentication

## TypeScript Configuration

- **Single `tsconfig.json`**, `noEmit`: type errors are reported by `oxlint` (type-aware, `typeCheck`), not by running `tsc`.
- **Path aliases**: `@/*` maps to `src/*`, `@pkg` maps to `package.json`.
- **Strict mode** enabled.

## Package Manager

This project uses **Bun**. Add packages with `bun add` / `bun add -d`, never by editing `package.json`.
`bunfig.toml` holds the release-age gate for new installs and the test configuration.

## Using This Template

Immediately after creating a project from this template, upgrade all dependencies and refresh the lockfile:

```bash
bun update --latest
```

Run the project's format, lint, test, and build checks after the upgrade and resolve every resulting error before continuing development.
