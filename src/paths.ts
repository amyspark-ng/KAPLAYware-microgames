import Microgame from "./core/types/microgame.ts";

/** Whether the game is running on the tester submodule */
export let IS_TESTER = true;
export const set_IS_TESTER = (v: boolean) => IS_TESTER = v;

// whether to use the short path
// in prod or testing it uses the short path, in DEV it uses the long path
function useShortPath() {
	return IS_TESTER || !import.meta.env.DEV;
}

/**
 * Gets the loading root for the microgame
 * @param microgame The microgame
 * @returns The root to load those microgame assets
 */
export function getLoadingRoot(microgame: Microgame) {
	return (useShortPath() ? "./" : "./microgames/") + microgame.urlPrefix;
}

/**
 * Get the root for the shared thing
 * @param kind sprites, sounds or music
 * @returns The root for shared things
 */
export function getSharedRoot(kind: "sprites" | "sounds" | "music") {
	return useShortPath() ? "./shared/" + kind + "/" : "./microgames/public/shared/" + kind + "/";
}
