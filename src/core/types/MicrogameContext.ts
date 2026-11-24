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
	onTimeout: MicroDirector["onTimeout"];
};

export default MicrogameContext;
