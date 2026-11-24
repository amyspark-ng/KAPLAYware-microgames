import { LoadSpriteSrc, SpriteAtlasData } from "kaplay";
import { loadAPIs } from "../api.ts";
import LoadContext from "../types/LoadContext.ts";
import Microgame from "../types/microgame.ts";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import { getGameKey } from "../../utils.ts";

/** Creates the context exclusive for loading the assets of a microgame */
export function createLoadContext(k: PKAPLAYCtx, game: Microgame): LoadContext {
	const loadCtx = {} as LoadContext;

	for (const api of loadAPIs) {
		loadCtx[api] = k[api] as any;
	}

	// patch loadXXX() functions to scoped asset names
	const loaders = [
		"loadSharedSprite",
		"loadSharedSound",
		"loadSprite",
		"loadCrew",
		"loadSpriteAtlas",
		"loadAseprite",
		"loadJSON",
		"loadSound",
		"loadFont",
		"loadBitmapFont",
		"loadShader",
		"loadShaderURL",
	] as const;

	for (const loader of loaders) {
		if (loader === "loadSharedSprite") {
			loadCtx.loadSharedSprite = (name, url) => {
				k.loadRoot("./");
				const result = k.loadSprite(`${getGameKey(game)}-${name}`, `public/shared/sprites/${url}`);
				k.loadRoot(game.urlPrefix);
				return result;
			};
		}
		else if (loader === "loadSharedSound") {
			loadCtx.loadSharedSound = (name, url) => {
				k.loadRoot("./");
				const result = k.loadSound(`${getGameKey(game)}-${name}`, `public/shared/sounds/${url}`);
				k.loadRoot(game.urlPrefix);
				return result;
			};
		}
		else if (loader === "loadSpriteAtlas") {
			loadCtx.loadSpriteAtlas = ((src: LoadSpriteSrc, data: SpriteAtlasData | string, repack?: boolean) => {
				if (typeof data === "string") {
					// If a JSON URL is passed, forward it directly (or fetch & prefix keys if needed)
					return k.loadSpriteAtlas(src, data, repack);
				}

				const scopedData: SpriteAtlasData = {};
				const prefix = getGameKey(game);

				for (const key of Object.keys(data)) {
					scopedData[`${prefix}-${key}`] = data[key];
				}

				return k.loadSpriteAtlas(src, scopedData, repack);
			}) as typeof k.loadSpriteAtlas;
		}
		else if (loader === "loadCrew") {
			loadCtx.loadCrew = (kind, crew, name) => {
				const asset = k.getAsset(crew);
				if (asset) {
					console.warn(`LoadCrew: Loading the crew ${crew} is already loaded, you can remove this line`);
					return asset;
				}
				return k.loadCrew(kind, crew, name);
			};
		}
		else {
			loadCtx[loader] = ((name: string, ...args: any[]) => {
				if (typeof name === "string") {
					name = `${getGameKey(game)}-${name}`;
					console.log(name);
				}
				return (k[loader] as Function)(name, ...args);
			}) as any;
		}
	}

	return loadCtx;
}

export default createLoadContext;
