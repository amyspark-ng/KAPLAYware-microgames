import { Color } from "kaplay";
import LoadContext from "./LoadContext.ts";
import MicrogameContext from "./MicrogameContext.ts";
import { ColorContext } from "./ColorContext.ts";

/** The properties and the Microgame Interface */
export default interface Microgame {
	/**
	 * The name of the person who made the game. You? Must be the same as the author in `author.json`.
	 *
	 * Used to link your game to you.
	 *
	 * For your readable/display name or socials, it's stored in `author.json`.
	 */
	authorId: string;
	/**
	 * ID styled name of your game (eg: `"get"`, `"jump"`). It's usually lowercase version of the prompt.
	 */
	id: string;
	/**
	 * Little paragraph that describes your game, explain how it's played and a little lore, make it short.
	 *
	 * @example
	 * "Help bean to collect apples by using the arrow keys to move, don't touch the bad apples or else bean will be poisoned :("
	 *
	 * @example
	 * "Mark is on his usual morning fishing session, help him to grab the fishes by dragging them with your mouse to the boat while avoiding the bombs, do it quick before they all swim away!"
	 */
	description: string;
	/**
	 * Display name of the game, use as prompt.
	 *
	 * @example "FISH!"
	 * @example "COLLECT!"
	 */
	displayName: string;
	/**
	 * Small field of text that displays extra info about your game, created with the idea of credits, put whatever you want.
	 *
	 * @example
	 * "Music by: DevkyRD, Art by Misanthrope"
	 *
	 * @example
	 * "Made by yours truly :)"
	 */
	credits: string;
	/**
	 * The sprite to use as a stand-in for your game's prompt, has to be loaded by your game's {@link Microgame.load `load()`} function.
	 *
	 * If it's animated, name the animation `"prompt"`, if not, the default animation will be used but your sprite will be used.
	 *
	 * Consider the size of the screen as `800x600`.
	 */
	promptSprite?: string;
	/**
	 * The URL prefix of where your assets will be found.
	 */
	urlPrefix: string;
	/**
	 * How long (in seconds) your game will last for.
	 *
	 * Be mindful that if your game is longer than one minute (avoid if not BOSS) it will have a different behaviour.
	 */
	duration: number;
	/**
	 * The background color of your game, can be either of 3 formats.
	 *
	 * Array of RGB.
	 * @example
	 * ```js
	 * bgColor: [255, 255, 255]
	 * ```
	 *
	 * Using a Hex string. Always include the "#"
	 * @example
	 * ```js
	 * bgColor: "#FFFFFF"
	 * ```
	 *
	 * Using a function with a special small context for colors.
	 *
	 * @example
	 * ```js
	 * bgColor: (ctx) => ctx.mulfok.VOID_VIOLET
	 * ```
	 */
	bgColor: [number, number, number] | string | ((ctx: ColorContext) => Color);
	/**
	 * Whether your game is a **BOSS** microgame.
	 *
	 * This means it will have endless duration and certain other mechanics.
	 * @default false
	 */
	boss?: boolean;
	/**
	 * Whether the bomb shouldn't appear at all.
	 * @default false
	 */
	disableBomb?: boolean;
	/**
	 * What controls will be used for your game.
	 *
	 * If your game is **BOSS** a special graphic will show up signaling `"all"`.
	 */
	input: "arrowkeys" | "space" | "arrowkeys + space" | "mouse" | "keyboard" | "all";
	/**
	 * Whether the default cursor of the game should be hidden while this game is running.
	 * @default true
	 */
	hideCursor?: boolean;
	/**
	 * The probability that your game has of being unlocked considering a gacha-based system. Used in KAPLAY's {@link MicrogameContext.gacha `gacha()`} function to determine how your game will be unlocked.
	 * @default 30 %
	 */
	gachaProbability: number;
	/**
	 * The probability that your game has of being picked compared to the other games
	 *
	 * @example
	 * ```js
	 * "jump": 1,
	 * "stir": 1,
	 * "run": 1,
	 * "dodge": 1,
	 * // All of these games are as likely to be picked
	 * "dont": 0.8,
	 * // "dont" only has a 80% chance of being picked, so it's 20% less likely to be picked compared to the others
	 * ```
	 * @default 100 %
	 */
	pickingChance?: number;
	/**
	 * Icons are special sprites that serve as a little identifier for your Microgame before being unlocked, so they have to be loaded sepparately.
	 * @example
	 * ```js
	 * // It will work with urlPrefix.
	 * urlPrefix: "authors/amyspark-ng/fish/",
	 * iconUrl: "sprites/icon.png".
	 * ```
	 */
	iconUrl: string;
	/**
	 * The function where your asset specific games are loaded. Must always follow a specific format so it can be "awaited".
	 *
	 * @example
	 * ```ts
	 * async load(ctx) {
	 * 	return Promise.all([
	 * 		ctx.loadSprite(...),
	 * 		ctx.loadSound(...),
	 * 	])
	 * }
	 * ```
	 */
	load?: (ctx: LoadContext) => Promise<any>;
	/**
	 * The heart and soul of your Microgame, the logic for it. The function where your game actually runs.
	 */
	start: (ctx: MicrogameContext) => void;
}
