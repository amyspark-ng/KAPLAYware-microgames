import { gameAPIs } from "../api.ts";
import { MicroDirector } from "../functions/MicroDirector.ts";
import PKAPLAYCtx from "./pluggedKaplay.ts";

/** The KAPLAYCtx modified for the context of Microgame developing */
export type MicrogameContext = Pick<PKAPLAYCtx, typeof gameAPIs[number]> & {
	readonly speed: number;
	readonly lives: number;
	/** Has to be done like this because it wouldn't update otherwise */
	/**
	 * The time-left for the game to be over. Has to be a function so it's always sending the right reference.
	 */
	timeLeft(): number;
	setResult(result: "win" | "lose"): void;
	getResult(): "win" | "lose" | undefined;
	finishGame(): void;
	/**
	 * Stores data for the next time the game is played.
	 * @param data The data to store
	 *
	 * @example
	 * ```js
	 * ctx.storeData({
	 * 		enemies: 5
	 * });
	 * ```
	 * Now the next time the game is played, you can do:
	 * ```js
	 * const storedData = ctx.getStoredData();
	 * ctx.debug.log(storedData.enemies);
	 * ```
	 */
	storeData(data: any): void;
	/**
	 * Data stored from the last time the game was played.
	 *
	 * @param gameKey The gameKey of the microgame you want to get the data of. (default: your own game's key)
	 *
	 * @example
	 * ```js
	 * // If this is true-ish, we'll know the last time the game was played you set some data, so now we know the game has been played before.
	 * if (ctx.getStoredData()) {
	 * 		// Change little background detail
	 * }
	 * ```
	 *
	 * ```js
	 * // The data of "amyspark-ng:sort"
	 * const sortsData = ctx.getStoredData("amyspark-ng:sort")
	 * ```
	 */
	getStoredData(gameKey?: string): any;
	/** TODO: do this, tell user to only call once at start */
	setBombSprite(spr: string): void;
	onTimeout: MicroDirector["onTimeout"];
};

export default MicrogameContext;
