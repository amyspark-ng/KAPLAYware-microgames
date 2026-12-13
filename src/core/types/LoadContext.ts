import { Asset, LoadSpriteOpt, SoundData, SpriteData } from "kaplay";
import { loadAPIs } from "../api.ts";
import PKAPLAYCtx from "./pluggedKaplay.ts";

/** The allowed load functions */
export type LoadContext = Pick<PKAPLAYCtx, typeof loadAPIs[number]> & {
	/**
	 * Ignores the urlPrefix of your game and loads a sprite found in `/public/shared/sprites/`
	 *
	 * @param name
	 * @param url The path to the sprite (eg: "cake.png")
	 * @example
	 * ```js
	 * ctx.loadSharedSprite("cake", "cake.png");
	 * ```
	 */
	loadSharedSprite(name: string, url: string, loadSpriteOpt?: LoadSpriteOpt): Asset<SpriteData>;
	/**
	 * Ignores the urlPrefix of your game and loads a sound found in `/public/shared/sounds/`
	 *
	 * @param url The path to the sound (eg: "burp.mp3")
	 * @example
	 * ```js
	 * ctx.loadSharedSound("burp", "burp.mp3");
	 * ```
	 */
	loadSharedSound(name: string, url: string): Asset<SoundData>;
	/**
	 * Ignores the urlPrefix of your game and loads a music found in `/public/shared/music/`
	 *
	 * @param url The path to the music (eg: "OtherworldlyFoe.mp3")
	 * @example
	 * ```js
	 * ctx.loadSharedMusic("OtherworldlyFoe", "OtherworldlyFoe.mp3");
	 * ```
	 */
	loadSharedMusic(name: string, url: string): string;
};

export default LoadContext;
