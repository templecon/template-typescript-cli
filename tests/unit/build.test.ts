import { beforeAll, describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import packageJson from "@pkg" with { type: "json" };

const projectRoot = resolve(import.meta.dir, "../..");
// Read the single `bin` entry by position so renaming the CLI in package.json keeps this test valid.
const [binFile] = Object.values(packageJson.bin);
if (binFile === undefined) {
    throw new Error("package.json must declare a bin entry");
}
const binPath = resolve(projectRoot, binFile);

async function runBun(args: string[]) {
    const proc = Bun.spawn([process.execPath, ...args], {
        cwd: projectRoot,
        stdout: "pipe",
        stderr: "pipe",
    });
    const [stdout, stderr, exitCode] = await Promise.all([
        proc.stdout.text(),
        proc.stderr.text(),
        proc.exited,
    ]);

    return { stdout, stderr, exitCode };
}

describe("built binary", () => {
    beforeAll(async () => {
        const { exitCode, stderr } = await runBun(["scripts/build.ts"]);

        if (exitCode !== 0) {
            throw new Error(`build failed:\n${stderr}`);
        }
    }, 30_000);

    it("starts with exactly one shebang in the file package.json bin points to", () => {
        expect(existsSync(binPath)).toBe(true);

        const lines = readFileSync(binPath, "utf8").split("\n");

        expect(lines[0]).toMatch(/^#!\/usr\/bin\/env (bun|node)$/);
        expect(lines.filter((line) => line.startsWith("#!"))).toHaveLength(1);
    });

    it("keeps dependencies external instead of bundling them", () => {
        expect(readFileSync(binPath, "utf8")).toContain('from "commander"');
    });

    it("runs and prints the greeting", async () => {
        const { stdout, exitCode } = await runBun([binPath, "greet", "world"]);

        expect(exitCode).toBe(0);
        expect(stdout).toBe("Hello, world!\n");
    });

    it("passes --shout through the binary", async () => {
        const { stdout } = await runBun([binPath, "greet", "world", "--shout"]);

        expect(stdout).toBe("HELLO, WORLD!\n");
    });

    it("exits non-zero when the required name is missing", async () => {
        const { exitCode, stderr } = await runBun([binPath, "greet"]);

        expect(exitCode).not.toBe(0);
        expect(stderr).toContain("missing required argument");
    });

    it("prints the version", async () => {
        const { stdout } = await runBun([binPath, "--version"]);

        expect(stdout.trim()).toBe(packageJson.version);
    });
});
