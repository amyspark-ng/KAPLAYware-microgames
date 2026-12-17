import { LoadSpriteSrc, SpriteAtlasData } from "kaplay";
import { loadAPIs } from "../api.ts";
import LoadContext from "../types/LoadContext.ts";
import Microgame from "../types/microgame.ts";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import { getGameKey, getLoadingRoot } from "../../utils.ts";

export function getSharedRoot(kind: "sprites" | "sounds" | "music") {
	if (import.meta.env.VITE_MODULE === "TESTER") return `./shared/${kind}/`;
	return import.meta.env.DEV
		? `../microgames/public/shared/${kind}/`
		: `./microgames/public/shared/${kind}/`;
}

/** Creates the context exclusive for loading the assets of a microgame */
export function createLoadContext(k: PKAPLAYCtx, microgame: Microgame): LoadContext {
	const loadCtx = {} as LoadContext;

	async function fetchURL(url: string) {
		const res = await fetch(url);
		if (!res.ok) throw new Error(`Failed to fetch "${url}"`);
		return res;
	}

	async function fetchJSON(path: string) {
		const res = await fetchURL(path);
		return await res.json();
	}

	for (const api of loadAPIs) {
		loadCtx[api] = k[api] as any;
	}

	for (const loader of [...loadAPIs, "loadSharedSprite", "loadSharedSound", "loadSharedMusic"]) {
		if (loader === "loadSharedSprite") {
			loadCtx.loadSharedSprite = (name, url, opt) => {
				k.loadRoot(getSharedRoot("sprites"));
				const result = k.loadSprite(`${getGameKey(microgame)}-${name}`, `${url}`, opt);
				k.loadRoot(getLoadingRoot(microgame));
				return result;
			};
		}
		else if (loader === "loadSharedSound") {
			loadCtx.loadSharedSound = (name, url) => {
				k.loadRoot(getSharedRoot("sounds"));
				const result = k.loadSound(`${getGameKey(microgame)}-${name}`, `${url}`);
				k.loadRoot(getLoadingRoot(microgame));
				return result;
			};
		}
		else if (loader === "loadSharedMusic") {
			loadCtx.loadSharedMusic = (name, url) => {
				k.loadRoot(getSharedRoot("music"));
				const result = k.loadMusic(`${getGameKey(microgame)}-${name}`, `${url}`);
				k.loadRoot(getLoadingRoot(microgame));
				return result as unknown as string;
			};
		}
		else if (loader === "loadSpriteAtlas") {
			loadCtx.loadSpriteAtlas = ((src: LoadSpriteSrc, data: SpriteAtlasData | string, repack?: boolean) => {
				k.loadRoot(getLoadingRoot(microgame));
				const prefix = getGameKey(microgame);

				function prefixData(data: SpriteAtlasData) {
					const scopedData = {};
					for (const key of Object.keys(data)) {
						scopedData[`${prefix}-${key}`] = data[key];
					}
					return scopedData;
				}

				if (typeof data === "string") {
					return loadCtx.load(
						new Promise((res, rej) => {
							fetchJSON(data).then((json) => {
								k.loadSpriteAtlas(src, prefixData(json)).then(res).catch(rej);
							});
						}),
					);
				}

				return k.loadSpriteAtlas(src, prefixData(data), repack);
			}) as typeof k.loadSpriteAtlas;
		}
		else if (loader === "loadCrew") {
			loadCtx.loadCrew = (kind, crew) => {
				const asset = k.getAsset(crew);
				if (asset) {
					console.warn(`KAPLAYWARE - LoadCrew: Loading the crew ${crew} is already loaded.`);
					return asset;
				}
				return k.loadCrew(kind, crew, `@${crew}`);
			};
		}
		else {
			loadCtx[loader] = ((name: string, ...args: any[]) => {
				k.loadRoot(getLoadingRoot(microgame));
				if (typeof name === "string") {
					name = `${getGameKey(microgame)}-${name}`;
				}
				return (k[loader] as Function)(name, ...args);
			}) as any;
		}
	}

	return loadCtx;
}

export default createLoadContext;
