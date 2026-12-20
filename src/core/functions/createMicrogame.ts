import Microgame from "../types/microgame.ts";

/**
 * Creates a fail-safe Microgame, returning it.
 * @param microgame The Microgame
 * @returns The Microgame
 */
export default function createMicrogame(microgame: Microgame): Microgame {
	// no set hide cursor
	// set according to input
	if (microgame.hideCursor === undefined) {
		if (microgame.input == "arrowkeys" || microgame.input == "arrowkeys + space") microgame.hideCursor = true;
		else if (microgame.input == "mouse") microgame.hideCursor = false;
		else microgame.hideCursor = false;
	}

	// boss and input
	if (!microgame.boss) {
		microgame.boss = false;
		if (microgame.input == "all") microgame.input = "arrowkeys + space";
	}
	if (microgame.boss) microgame.input = "all";

	// avoid errors
	if (!microgame.credits) microgame.credits = "";
	if (!microgame.pickingChance) microgame.pickingChance = 1;
	return microgame;
}
