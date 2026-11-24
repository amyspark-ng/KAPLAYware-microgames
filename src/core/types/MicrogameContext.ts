import { gameAPIs } from "../api.ts";
import PKAPLAYCtx from "./pluggedKaplay.ts";

/** The KAPLAYCtx modified for the context of Microgame developing */
export type MicrogameContext = Pick<PKAPLAYCtx, typeof gameAPIs[number]> & {
	// readonly speed: number;
	// readonly isHardMode: boolean;
	// readonly lives: number;
	/** Has to be done like this because it wouldn't update otherwise */
	// timeLeft(): number;

	// setResult(result: "win" | "lose"): void;
	// getResult(): "win" | "lose" | undefined;
	// finishGame(): void;
	// onTimeout: MicrogameController["onTimeout"];
};
