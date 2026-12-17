import { getLoadingRoot, IS_TESTER } from "../../paths.ts";
import Microgame from "../types/microgame.ts";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import createLoadContext from "./createLoad.ts";

/**
 * Loads the assets for a Microgame, icon gets loaded sepparately
 * @param k K to create the loadContext
 * @param microgame
 */
export async function loadMicrogame(k: PKAPLAYCtx, microgame: Microgame) {
	const key = `${microgame.authorId}:${microgame.id}`;
	k.loadRoot(getLoadingRoot(microgame));
	try {
		await microgame.load(createLoadContext(k, microgame));
	}
	catch (e) {
		throw new Error(`KAPLAYWARE: Failed to load assets for ${key}`, { cause: e });
	}
	finally {
		k.loadRoot(getLoadingRoot(microgame)); // always restore, even on failure
	}
	console.log(`KAPLAYWARE: Loaded assets for ${key}`);
}

/**
 * Loads the icon for a Microgame, is loaded sepparately from the assets
 * @param k K to create the loadContext
 * @param microgame
 */
export async function loadMicrogameIcon(k: PKAPLAYCtx, microgame: Microgame) {
	const key = `${microgame.authorId}:${microgame.id}`;
	k.loadRoot(getLoadingRoot(microgame));
	try {
		await microgame.loadIcon(createLoadContext(k, microgame));
	}
	catch (e) {
		throw new Error(`KAPLAYWARE: Failed to load icon for ${key}`, { cause: e });
	}
	finally {
		k.loadRoot(getLoadingRoot(microgame)); // always restore, even on failure
	}

	console.log(`KAPLAYWARE: Loaded icon for ${key}`);
}
