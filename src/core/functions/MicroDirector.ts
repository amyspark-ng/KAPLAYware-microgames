import { KEvent, KEventController } from "kaplay";
import Microgame from "../types/microgame.ts";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";

/**
 * Is the object that manages all of the WARE-related actions
 */
export interface MicroDirector {
	timeoutKEvent: KEvent;
	finishKEvent: KEvent<["win" | "lose"]>;

	lastGameResult: "win" | "lose";
	finished: boolean;
	/** How many times have the hearts turned, doesn't get reduced when you lose unlike progress */
	heartTurns: number;
	/** How many times have you progressed UP until boss */
	progress: number;
	score: number;
	timeLeft: number;
	speed: number;
	lives: number;
	/** The next time you'll speed up */
	nextSpeedUpScore: number;
	microgameHat: Microgame[];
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

	reset(): void;
	getGameFromHat(): void;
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
		nextSpeedUpScore: undefined,
		finished: false,
		gamesAvailable: [...passedGames],
		microgameHat: [],
		gamesData: {},
		currentBombSprite: "#bomb",

		reset() {
			this.timeoutKEvent.clear();
			this.finishKEvent.clear();
			this.finished = false;
			this.timeLeft = undefined as unknown as any;
			this.lastGameResult = undefined as unknown as any;
			this.currentBombSprite = "#bomb";
		},

		getGameFromHat() {
			if (this.microgameHat.length == 0) this.microgameHat = [...this.gamesAvailable];
			const game = k.choose(this.microgameHat);
			this.microgameHat.splice(this.microgameHat.indexOf(game), 1);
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

		speedUp() {
			this.nextSpeedUpScore += 2;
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
