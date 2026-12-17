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
	/** Whether the game has finished, TODO: check what is this flag for */
	finished: boolean;
	/** How many times have the hearts turned, doesn't get reduced when you lose unlike progress */
	heartTurns: number;
	/** How many times have you progressed UP until boss, when you lose it turns back */
	progress: number;
	/** How many games you have win */
	score: number;
	/** How many time until bomb explodes */
	timeLeft: number;
	/** How fast is the game going */
	speed: number;
	/** How many lives the player has */
	lives: number;
	/** The next score that when it will speed up */
	nextScoreSpeedUp: number;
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

	readonly shouldSpeedUp: boolean;

	resetFromLast(): void;
	getGameFromHat(): Microgame;
	// TODO: check if this is the best way to do this
	getBossFromHat(): Microgame;
	onTimeout(action: () => void): KEventController;
	onFinish(action: (result: "win" | "lose") => void): KEventController;
	lose(): void;
	win(): void;
	speedUp(): void;
}

/**
 * Create a {@link MicroDirector `MicroDirector`}
 * @param k
 * @param passedGames
 * @returns
 */
export function createMicroDirector(k: PKAPLAYCtx, passedGames: Microgame[], initialSpeed = import.meta.env.SPEED): MicroDirector {
	const microDirector: MicroDirector = {
		timeoutKEvent: new k.KEvent(),
		finishKEvent: new k.KEvent(),

		lastGameResult: undefined as unknown as any,

		heartTurns: 0,
		progress: 0,
		score: 0,
		timeLeft: undefined,
		speed: initialSpeed ?? 1,
		lives: 4,
		finished: false,
		gamesAvailable: [...passedGames],
		microgameHat: [],
		bossHat: [],
		lastGameBeforeClearingHat: undefined,
		nextScoreSpeedUp: k.randi(3, 5),
		get shouldSpeedUp() {
			return this.score >= this.nextScoreSpeedUp;
		},

		gamesData: {},
		currentBombSprite: "#bomb",

		resetFromLast() {
			this.timeoutKEvent.clear();
			this.finishKEvent.clear();
			this.finished = false;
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
			this.nextScoreSpeedUp = this.score + k.randi(3, 5);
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
