import CONFIG from "./config.ts";
import { createMicroAct } from "./core/functions/MicroAct.ts";
import createMicroScene from "./core/functions/MicroScene.ts";
import k from "./kaplay.ts";
import "./load.ts";

k.setVolume(1);

k.onLoad(() => {
	const microScene = createMicroScene(k);

	const microAct = createMicroAct(k, microScene);
	const ctx = microAct.ctx;

	CONFIG.microgames[0].start(ctx);
});
