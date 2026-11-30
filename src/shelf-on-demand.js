/**
 * The RatMath Shelf (@ratmath/rix-bridge) on demand. Plain RiX fetches none of
 * it: the bridge is imported the first time a cell mentions `.shelf` or the
 * `ratmath-shelf` plugin, then each library the cell names is fetched before
 * it runs, and the plugin is loaded once per session.
 */
import { parseAndEvaluate } from "../../rix/src/index.js";

const SHELF_SOURCE = /\.shelf\b|ratmath-shelf/;
let bridge = null;

/** Whether a piece of RiX source asks for the Shelf. */
export function mentionsShelf(source) {
    return SHELF_SOURCE.test(String(source ?? ""));
}

/**
 * Get a session ready for source that may use the Shelf. `state` holds the
 * session's pluginCatalog and evaluation options; it remembers whether the
 * plugin is loaded. Resolves to true when the Shelf is ready.
 */
export async function prepareShelfFor(state, source) {
    if (!mentionsShelf(source)) return false;
    bridge ??= import("@ratmath/rix-bridge/browser");
    const { prepareShelf } = await bridge;
    await prepareShelf(state.pluginCatalog, source);
    if (!state.shelfLoaded) {
        parseAndEvaluate('.Plugin.Load("ratmath-shelf");', { ...state, file: "<ratmath-shelf>" });
        state.shelfLoaded = true;
    }
    return true;
}
