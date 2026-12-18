import { KEvent, KEventController } from "kaplay";
import Microgame from "../types/microgame.ts";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";

// TODO: cleanup this interface

/**
 * Is the object that manages all of the WARE-related actions
 */
export interface MicroDirector {
	/** the KEVENT for timeout */
	timeoutKEvent: KEvent;
	/** the KEVENT for finishing, has the result */
	finishKEvent: KEvent<["win" | "lose"]>;
	/** The result of the last game */
	lastGameResult: "win" | "lose";
	/** How many times have you progressed UP until boss, when you lose it turns back */
	progress: number;
	/**
	 * How many games you have win.
	 *
	 * Also works as "heart turns" since it doesn't reduce when you lose
	 */
	score: number;
	/** How many time until bomb explodes */
	timeLeft: number;
	/** How fast is the game going */
	speed: number;
	/** How many lives the player has */
	lives: number;
	/** The hat to pick microgames from */
	microgameHat: Microgame[];
	/** Solves the bug of "hat clears, gets replenished and COINCIDENTALLY picks the same game that cleared the hat" */
	lastGameBeforeClearingHat: Microgame;
	/** The hat to pick BOSS microgames from */
	bossHat: Microgame[];
	/** The games to check */
	gamesAvailable: Microgame[];
	/**
	 * The object that stores the data that Microgames can set with `MicrogameContext.storeData()`
	 *
	 * @example
	 * ```js
	 * gamesData = {
	 * 		"amyspark-ng:sort": true
	 * }
	 * ```
	 *
	 * Now we know that 'amyspark-ng:sort' has been played before.
	 */
	gamesData: Record<string, any>;

	/** The current bomb spirte to use if it has been modified by a microgame */
	currentBombSprite: string;

	/** Whether it's time to speed up */
	readonly shouldSpeedUp: boolean;
	/**
	 * 1. Clears the timeout and finish events
	 * 2. Undefines time left and last game result
	 * 3. Resets the bomb sprite to #bomb
	 */
	resetFromLast(): void;
	/** Gets a random game from the hat */
	getGameFromHat(): Microgame;
	// TODO: check if this is the best way to do this
	getBossFromHat(): Microgame;
	/** onTimeout */
	onTimeout(action: () => void): KEventController;
	/** onFinish */
	onFinish(action: (result: "win" | "lose") => void): KEventController;
	/** Decreases lives and progress */
	lose(): void;
	/** Increases score and progress */
	win(): void;
	/** Increases speed and sets the next speedup */
	speedUp(): void;
}

/**
 * Create a {@link MicroDirector `MicroDirector`}
 * @param k
 * @param passedGames
 * @returns
 */
export function createMicroDirector(k: PKAPLAYCtx, passedGames: Microgame[], initialSpeed = import.meta.env.SPEED): MicroDirector {
	let nextScoreSpeedUp = k.randi(3, 5);

	const microDirector: MicroDirector = {
		timeoutKEvent: new k.KEvent(),
		finishKEvent: new k.KEvent(),

		lastGameResult: undefined as unknown as any,

		progress: 0,
		score: 0,
		timeLeft: undefined,
		speed: initialSpeed ?? 1,
		lives: 4,
		gamesAvailable: [...passedGames],
		microgameHat: [],
		bossHat: [],
		lastGameBeforeClearingHat: undefined,
		get shouldSpeedUp() {
			return this.score >= nextScoreSpeedUp;
		},

		gamesData: {},
		currentBombSprite: "#bomb",

		resetFromLast() {
			this.timeoutKEvent.clear();
			this.finishKEvent.clear();
			this.timeLeft = undefined as unknown as any;
			this.lastGameResult = undefined as unknown as any;
			this.currentBombSprite = "#bomb";
		},

		getGameFromHat(this: MicroDirector) {
			if (this.microgameHat.length == 0) {
				this.microgameHat = [...this.gamesAvailable.filter((game) => !game.boss && game != this.lastGameBeforeClearingHat)];
			}
			const game = k.choose(this.microgameHat);
			this.microgameHat.splice(this.microgameHat.indexOf(game), 1);
			// when it chooses a game and the hat is empty now, it will store this game
			// so that when the hat gets replenished again, it doesn't pick the same game
			if (this.microgameHat.length == 0) {
				this.lastGameBeforeClearingHat = game;
			}
			return game;
		},

		getBossFromHat(this: MicroDirector) {
			if (this.bossHat.length == 0) {
				this.bossHat = [...this.gamesAvailable.filter((game) => game.boss)];
			}
			const game = k.choose(this.bossHat);
			this.bossHat.splice(this.bossHat.indexOf(game), 1);
			return game;
		},

		onTimeout(action: () => void) {
			return this.timeoutKEvent.add(action);
		},

		onFinish(action: (result: "win" | "lose") => void) {
			return this.finishKEvent.add(action);
		},

		lose() {
			this.progress--;
			this.lives--;
		},

		win() {
			this.score++;
			this.progress++;
		},

		speedUp(this: MicroDirector) {
			nextScoreSpeedUp = this.score + k.randi(3, 5);
			if (this.speed < 1.3) {
				this.speed += k.rand(0.015, 0.02);
			}
			else {
				this.speed += k.rand(0.0025, 0.005);
			}
		},
	};

	return microDirector;
}

export default createMicroDirector;
