import { describe, expect, it, mock } from "bun:test";

// A project created from this template renames the CLI in package.json only.
// Module mocks are scoped to this file, so other tests still see the real package.json.
await mock.module("@pkg", () => ({
    default: {
        name: "renamed-package",
        version: "1.2.3",
        bin: { "my-cli": "./dist/cli.js" },
    },
}));

const { createProgram } = await import("@/program");

describe("createProgram after renaming the CLI in package.json", () => {
    it("uses the bin key as the command name", () => {
        expect(createProgram().name()).toBe("my-cli");
    });

    it("shows the bin key in the help usage line", () => {
        expect(createProgram().helpInformation()).toStartWith(
            "Usage: my-cli [options] [command]"
        );
    });
});
