import packageJson from "@pkg" with { type: "json" };
import { Command } from "commander";

import { greet } from "@/commands/greet";

/**
 * Builds the CLI definition without running it, so tests can drive it
 * (`exitOverride()` / `configureOutput()`) and `src/cli.ts` stays a thin entrypoint.
 */
export function createProgram() {
    // The command name comes from the `bin` entry, so renaming the CLI is a package.json change.
    const [binName = packageJson.name] = Object.keys(packageJson.bin);

    const program = new Command()
        .name(binName)
        .description("Example CLI built from template-typescript-cli")
        .version(packageJson.version);

    program
        .command("greet")
        .description("Print a greeting")
        .argument("<name>", "who to greet")
        .option("--shout", "upper-case the greeting")
        .action((name: string, options: { shout?: boolean }) => {
            const text = `${greet(name, options)}\n`;

            // Go through configureOutput so tests can capture the text.
            program.configureOutput().writeOut?.(text);
        });

    return program;
}
