import { describe, expect, test } from "bun:test";
import { createRixRepl } from "../src/repl-runtime.js";
import { mentionsShelf } from "../src/shelf-on-demand.js";

describe("the RatMath Shelf loads on demand", () => {
    test("only cells that mention the Shelf ask for it", () => {
        expect(mentionsShelf("1/2 + 1/3")).toBe(false);
        expect(mentionsShelf(".shelf.linalg.Det([[1, 2], [3, 4]])")).toBe(true);
        expect(mentionsShelf('.Plugin.Load("ratmath-shelf")')).toBe(true);
        expect(mentionsShelf("shelfLife := 3")).toBe(false);
    });

    test("a plain session has no .shelf until a cell uses it", async () => {
        const repl = createRixRepl();
        expect((await repl.runAsync("1/2 + 1/3")).text).toBe("5/6");
        const det = await repl.runAsync(".shelf.linalg.Det([[1, 2], [3, 4]])");
        expect(det.type).toBe("result");
        expect(det.text).toBe("-2");
        expect((await repl.runAsync("L := .shelf.stats; L.Mean([1, 2, 3, 4])")).text).toBe("2..1/2");
        expect((await repl.runAsync('.Plugin.Load("ratmath-shelf"); .shelf.Loaded()')).type).toBe("result");
    });

    test("a reset session loads the plugin again", async () => {
        const repl = createRixRepl();
        expect((await repl.runAsync(".shelf.numtheory.IsPrime(97)")).type).toBe("result");
        await repl.reset();
        expect((await repl.runAsync(".shelf.linalg.Det([[2, 0], [0, 3]])")).text).toBe("6");
    });
});
