import { gameAPIs } from "../api.ts";
import { MicroDirector } from "../functions/MicroDirector.ts";
import PKAPLAYCtx from "./pluggedKaplay.ts";
import { Conductor, ConductorOpt } from "../objects/conductor.ts";

/** KAPLAYCtx modified for the context of Microgame developing */
export type MicrogameContext = Pick<PKAPLAYCtx, typeof gameAPIs[number]> & {
	/**
	 * The current speed the game is running at.
	 */
	readonly speed: number;
	/**
	 * How many lives the player left.
	 */
	readonly lives: number;
	/**
	 * How many score the player has.
	 */
	readonly score: number;
	/**
	 * The time-left for the game to be over. Has to be a function so it's always sending the right reference.
	 */
	timeLeft(): number;
	/**
	 * The result of your Microgame. Whether the player won or lost.
	 * @param result
	 */
	setResult(result: "win" | "lose"): void;
	/**
	 * Returns the result of the Microgame. Either you've won, lost or it hasn't been set yet.
	 */
	getResult(): "win" | "lose" | undefined;
	/**
	 * Finishes the game, sends the player to the transition. Make it over.
	 */
	finishGame(): void;
	/**
	 * Stores data that will live until the round is over.
	 * @param data The data to store
	 *
	 * If you want to store data that stays throughout rounds, sessions or as part of the game's save. Use {@link PKAPLAYCtx.setData `setData()`}
	 *
	 * @example
	 * ```js
	 * ctx.setRoundData({
	 * 		enemies: 5
	 * });
	 * ```
	 * Now the next time the game is played in this round, you can do:
	 * ```js
	 * const storedData = ctx.getRoundData();
	 * ctx.debug.log(storedData.enemies);
	 * ```
	 */
	setRoundData(data: any): void;
	/**
	 * Data stored from the last time the game was played this round.
	 *
	 * @param gameKey The gameKey of the microgame you want to get the data of. (default: your own game's key)
	 *
	 * If you want to get data that stayed throughout rounds, sessions or as part of the game's save. Use {@link PKAPLAYCtx.getData `getData()`}
	 *
	 * @example
	 * ```js
	 * // If this is true-ish, we'll know the last time the game was played you set some data, so now we know the game has been played before.
	 * if (ctx.getRoundData()) {
	 * 		// Change little background detail
	 * }
	 * ```
	 *
	 * ```js
	 * // The data of "amyspark-ng:sort"
	 * const sortsData = ctx.getRoundData("amyspark-ng:sort")
	 * ```
	 */
	getRoundData(gameKey?: string): any;
	/**
	 * Change the sprite that is used as the bomb's sprite when time is running out ONLY during this microgame.
	 *
	 * Call once at start.
	 *
	 * It's around 64x64 pixels.
	 *
	 * @param spr The sprite of the new bomb
	 *
	 * @example
	 * ```
	 * // You could be doing a marine themed game, make it so the bomb is a marine bomb
	 * ctx.setBombSprite("marinebomb")
	 * ```
	 */
	setBombSprite(spr: string): void;
	/**
	 * Set the sprite of the existing game cursor.
	 * @param spr The name of the new sprite
	 */
	setCursor(spr: "cursor" | "pointer" | "down" | "like"): void;
	/**
	 * Get the sprite of the existing game cursor.
	 */
	getCursor(): "cursor" | "pointer" | "down" | "like";
	/**
	 * Creates a {@link Conductor `Conductor`}
	 * @param bpm
	 * @param parent
	 * @param startPaused
	 * @returns Conductor
	 */
	createConductor: (opt: ConductorOpt) => Conductor;
	/**
	 * A controller for the function of running out of time.
	 * @param action The function that will run when you run out of time.
	 *
	 * @example
	 * ```js
	 * ctx.onTimeOut(() => {
	 * 		bean.sprite = "beant";
	 * 		ctx.setResult("lose");
	 * 		ctx.finishGame();
	 * })
	 * ```
	 */
	onTimeout: MicroDirector["onTimeout"];
};

export default MicrogameContext;
