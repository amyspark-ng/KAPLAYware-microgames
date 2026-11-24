import CONFIG from "./config.ts";
import { createMicroAct } from "./core/functions/MicroAct.ts";
import createMicroDirector from "./core/functions/MicroDirector.ts";
import createMicroScene from "./core/functions/MicroScene.ts";
import k from "./kaplay.ts";
import "./load.ts";

k.setVolume(1);

k.onLoad(() => {
	const game = CONFIG.microgames[0];
	const microScene = createMicroScene(k);
	const microDirector = createMicroDirector(k, [game]);
	const microAct = createMicroAct(k, game, microScene, microDirector);
	microAct.setGame(game);
	game.start(microAct.ctx);
});
