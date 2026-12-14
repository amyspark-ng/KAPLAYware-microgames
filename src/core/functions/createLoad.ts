import { Asset, LoadSpriteSrc, SoundData, SpriteAtlasData } from "kaplay";
import { loadAPIs } from "../api.ts";
import LoadContext from "../types/LoadContext.ts";
import Microgame from "../types/microgame.ts";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import { getGameKey } from "../../utils.ts";

/** Creates the context exclusive for loading the assets of a microgame */
export function createLoadContext(k: PKAPLAYCtx, game: Microgame): LoadContext {
	const loadCtx = {} as LoadContext;

	function fetchURL(url: string) {
		return fetch(url).then((res) => {
			if (!res.ok) throw new Error(`Failed to fetch "${url}"`);
			return res;
		});
	}

	function fetchJSON(path: string) {
		return fetchURL(path).then((res) => res.json());
	}

	for (const api of loadAPIs) {
		loadCtx[api] = k[api] as any;
	}

	for (const loader of [...loadAPIs, "loadSharedSprite", "loadSharedSound", "loadSharedMusic"]) {
		if (loader === "loadSharedSprite") {
			loadCtx.loadSharedSprite = (name, url, opt) => {
				k.loadRoot("./");
				const result = k.loadSprite(`${getGameKey(game)}-${name}`, `shared/sprites/${url}`, opt);
				k.loadRoot(game.urlPrefix);
				return result;
			};
		}
		else if (loader === "loadSharedSound") {
			loadCtx.loadSharedSound = (name, url) => {
				k.loadRoot("./");
				const result = k.loadSound(`${getGameKey(game)}-${name}`, `shared/sounds/${url}`);
				k.loadRoot(game.urlPrefix);
				return result;
			};
		}
		else if (loader === "loadSharedMusic") {
			loadCtx.loadSharedMusic = (name, url) => {
				k.loadRoot("./");
				const result = k.loadMusic(`${getGameKey(game)}-${name}`, `shared/music/${url}`);
				k.loadRoot(game.urlPrefix);
				return result as unknown as string;
			};
		}
		else if (loader === "loadSpriteAtlas") {
			loadCtx.loadSpriteAtlas = ((src: LoadSpriteSrc, data: SpriteAtlasData | string, repack?: boolean) => {
				const prefix = getGameKey(game);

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
				if (typeof name === "string") {
					name = `${getGameKey(game)}-${name}`;
				}
				return (k[loader] as Function)(name, ...args);
			}) as any;
		}
	}

	return loadCtx;
}

export default createLoadContext;
