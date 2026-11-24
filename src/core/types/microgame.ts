import LoadContext from "./LoadContext.ts";
import MicrogameContext from "./MicrogameContext.ts";

/** The properties and the Microgame Interface */
export default interface Microgame {
	/** The name of who made the game. Must be the same as the author in metadata.json. */
	author: string;
	/** ID styled name of your game (eg: "get", "jump"). It's usually lowercase version of the prompt. */
	id: string;
	/** The actual readable name that will show up when your game plays. */
	prompt: string;
	/** The URL prefix of where your assets will be found, assigned by default. */
	urlPrefix: string;
	/** How long (in seconds) your game will last for. */
	duration: number;
	/** The background color of your game */
	bgColor: [number, number, number] | string;
	/**
	 * Wheter your game is a BOSS microgame.
	 * @default false
	 */
	boss?: boolean;
	/** The input of your game, if your game is BOSS, input will be "all" by default */
	input: "arrowkeys" | "mouse" | "mouseclick" | "all";
	/** The path where the icon of your game is located. */
	iconPath: string;
	/**
	 * If it's a mouse game, wheter to hide the default cursor.
	 * @default true
	 */
	hideCursor?: boolean;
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
	/** The function where your game actually runs. */
	start: (ctx: MicrogameContext) => void;
}
