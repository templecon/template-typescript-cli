import { readFileSync } from "node:fs";
import { rm } from "node:fs/promises";

/**
 * Runtime to build for. This is the only line to change to switch runtimes:
 * the bundle target and the shebang are both derived from it.
 */
const TARGET = "bun" satisfies "bun" | "node";

/**
 * Dependency sections read from package.json.
 */
export type PackageManifest = {
    dependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
};

/**
 * Determines whether a package manifest dependency section maps names to version strings.
 */
function isDependencyMap(value: unknown): value is Record<string, string> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        Object.values(value).every((entry) => typeof entry === "string")
    );
}

/**
 * Narrows parsed package.json data to the dependency fields used for externalization.
 */
function isPackageManifest(value: unknown): value is PackageManifest {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }

    const dependencies =
        "dependencies" in value ? value.dependencies : undefined;
    const peerDependencies =
        "peerDependencies" in value ? value.peerDependencies : undefined;

    return (
        (dependencies === undefined || isDependencyMap(dependencies)) &&
        (peerDependencies === undefined || isDependencyMap(peerDependencies))
    );
}

/**
 * Lists the runtime packages that must stay external (installed by the consumer, not bundled).
 * Bun treats `foo` as also covering `foo/sub`.
 *
 * @throws {TypeError} When dependencies or peerDependencies is not a string map.
 */
function loadExternalPackages(): string[] {
    const manifest: unknown = JSON.parse(
        readFileSync(new URL("../package.json", import.meta.url), "utf8")
    );

    if (!isPackageManifest(manifest)) {
        throw new TypeError(
            "package.json dependencies and peerDependencies must be string maps."
        );
    }

    return [
        ...new Set([
            ...Object.keys(manifest.dependencies ?? {}),
            ...Object.keys(manifest.peerDependencies ?? {}),
        ]),
    ];
}

await rm("dist", { recursive: true, force: true });

const result = await Bun.build({
    entrypoints: ["src/cli.ts"],
    outdir: "dist",
    target: TARGET,
    format: "esm",
    // Banner only: a shebang in the entry file as well would produce two.
    banner: `#!/usr/bin/env ${TARGET}`,
    external: loadExternalPackages(),
    sourcemap: "linked",
    minify: false,
});

for (const log of result.logs) {
    console.error(log);
}

if (!result.success) {
    process.exit(1);
}
