import CONFIG from "./config.ts";
import { createMicroAct } from "./core/functions/MicroAct.ts";
import createMicroDirector from "./core/functions/MicroDirector.ts";
import createMicroScene from "./core/functions/MicroScene.ts";
import k from "./kaplay.ts";
import "./load.ts";
import { getGameKey } from "./utils.ts";

k.setVolume(1);

k.onLoad(() => {
	let paused = false;

	// setting up the scene
	const game = CONFIG.microgames[0];
	const microScene = createMicroScene(k);
	const microDirector = createMicroDirector(k, [game]);
	const microAct = createMicroAct(k, game, microScene, microDirector);
	microAct.setGame(game);
	if (typeof game.bgColor == "string") microAct.root.color = k.Color.fromHex(game.bgColor);
	else microAct.root.color = k.Color.fromArray(game.bgColor);
	game.start(microAct.ctx);

	const pauseScreen = k.add([k.z(100), k.opacity()]);
	pauseScreen.onDraw(() => {
		k.drawRect({
			width: k.width(),
			height: k.height(),
			color: k.mulfok.VOID_VIOLET,
			opacity: pauseScreen.opacity * 0.5,
		});

		k.drawText({
			text: game.prompt,
			opacity: pauseScreen.opacity,
			pos: k.center().sub(30, 0),
			anchor: "center",
		});

		const width = k.formatText({ text: game.prompt }).width / 2;

		k.drawSprite({
			sprite: `${getGameKey(game)}-icon`,
			opacity: pauseScreen.opacity,
			pos: k.center().add(width, 0),
			anchor: "center",
		});
	});

	// events
	k.onUpdate(() => {
		if (paused) {
			pauseScreen.opacity = k.lerp(pauseScreen.opacity, 1, 0.5);
		}
		else {
			pauseScreen.opacity = k.lerp(pauseScreen.opacity, 0, 0.5);
		}
	});

	k.onButtonPress("return", () => {
		paused = !paused;
		microAct.engine.pauseEverything(paused);
	});

	microDirector.onFinish(() => {
		paused = false;
		microAct.engine.pauseEverything(true);
	});
});
