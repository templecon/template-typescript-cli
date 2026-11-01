import { describe, expect, it } from "bun:test";

import packageJson from "@pkg" with { type: "json" };
import { CommanderError } from "commander";

import { createProgram } from "@/program";

function run(args: string[]) {
    const out: string[] = [];
    const program = createProgram()
        .exitOverride()
        .configureOutput({
            writeOut: (text) => out.push(text),
            writeErr: () => {},
        });
    program.commands.forEach((command) =>
        command.exitOverride().configureOutput({ writeErr: () => {} })
    );

    return { out, parse: () => program.parseAsync(args, { from: "user" }) };
}

describe("createProgram", () => {
    it("prints the greeting from the greet command", async () => {
        const { out, parse } = run(["greet", "world"]);
        await parse();

        expect(out.join("")).toBe("Hello, world!\n");
    });

    it("passes --shout to the greet command", async () => {
        const { out, parse } = run(["greet", "world", "--shout"]);
        await parse();

        expect(out.join("")).toBe("HELLO, WORLD!\n");
    });

    it("reports the package.json version", async () => {
        const { out, parse } = run(["--version"]);

        const error = await parse().catch((e: unknown) => e);

        expect(error).toBeInstanceOf(CommanderError);
        expect(out.join("").trim()).toBe(packageJson.version);
    });

    it("rejects greet without a name", async () => {
        const { parse } = run(["greet"]);
        const error = await parse().catch((e: unknown) => e);

        expect(error).toMatchObject({ code: "commander.missingArgument" });
    });

    it("rejects unknown commands", async () => {
        const { parse } = run(["nope"]);

        const error = await parse().catch((e: unknown) => e);

        expect(error).toMatchObject({ code: "commander.unknownCommand" });
    });
});
