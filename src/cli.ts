/**
 * @fileoverview
 * Binary entrypoint (`bin` in package.json). The shebang is added by
 * `scripts/build.ts`; do not write one here, or the bundle ends up with two.
 */
import { createProgram } from "@/program";

await createProgram().parseAsync(process.argv);
