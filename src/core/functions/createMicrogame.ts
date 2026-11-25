import Microgame from "../types/microgame.ts";

export default function createMicrogame(microgame: Microgame) {
	if (microgame.input == "arrowkeys") microgame.hideCursor = true;
	if (!microgame.boss) microgame.boss = false;
	if (microgame.boss) microgame.input == "all";
	return microgame;
}
