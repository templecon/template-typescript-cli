import { describe, expect, it } from "bun:test";

import { greet } from "@/commands/greet";

describe("greet", () => {
    it("greets by name", () => {
        expect(greet("world")).toBe("Hello, world!");
    });

    it("upper-cases the greeting when shouting", () => {
        expect(greet("world", { shout: true })).toBe("HELLO, WORLD!");
    });
});
