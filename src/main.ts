import CONFIG from "./config.ts";
import { createMicroAct } from "./core/functions/MicroAct.ts";
import { getGameKey } from "./utils.ts";
import { GAME_CURSOR } from "./core/objects/cursor.ts";
import createMicroDirector from "./core/functions/MicroDirector.ts";
import createMicroScene from "./core/functions/MicroScene.ts";
import Microgame from "./core/types/microgame.ts";
import k from "./kaplay.ts";
import "./load.ts";
import { addBomb, GameBomb } from "./core/objects/bomb.ts";

k.setCursor("none");
k.setVolume(1);

k.onLoad(() => {
	let paused = false;
	let state = "RUNNING";

	// setting up the scene
	const game = CONFIG.microgames[0];
	const microScene = createMicroScene(k);
	const microDirector = createMicroDirector(k, [game]);
	const microAct = createMicroAct(k, game, microScene, microDirector);

	function startGame(newGame: Microgame) {
		// TODO: do a step by step guide of functions to run when re-starting a game and what needs to be prepped
		microDirector.reset();
		microDirector.timeLeft = newGame.duration;
		microAct.setGame(newGame);
		if (typeof game.bgColor == "string") microAct.root.color = k.Color.fromHex(game.bgColor);
		else microAct.root.color = k.Color.fromArray(game.bgColor);
		game.start(microAct.ctx);

		// TODO: find a way to unionize this bomb behaviour as a core function
		let timeOver = false;
		let bomb: GameBomb = null;
		let hasSetResult = false;

		// TODO: both of these were found in ye old game_actions.ts, find a way to port it over cleanly

		microAct.ctx.add([]).onUpdate(() => {
			if (microDirector.finished) return;

			if (microDirector.timeLeft > 0) {
				microDirector.timeLeft = microAct.ctx.clamp(microDirector.timeLeft - microAct.ctx.dt(), 0, 20);
			}

			if (microDirector.timeLeft <= 0 && !timeOver) {
				microDirector.timeoutKEvent.trigger();
				timeOver = true;
			}

			// if already won don't add the bomb
			if (microDirector.lastGameResult != "win") {
				// 140 IT'S THE HARDCODED BPM
				// TODO: make it more consistent with the timing of the game
				const beatInterval = 60 / (140 * microDirector.speed);

				// microAct.bomb != null === hasBombAppeared
				if (microDirector.timeLeft <= beatInterval * 5 && bomb == null) {
					bomb = addBomb(microAct);
					bomb.root.pos = microAct.ctx.vec2(0, 70);
					const ctx = microAct.ctx;
					microAct.root.tween(
						bomb.root.pos,
						ctx.vec2(0, -10),
						beatInterval,
						(p) => bomb.root.pos = p,
						ctx.easings.easeOutQuint,
					);
				}

				if (microDirector.timeLeft <= beatInterval * 4 && !bomb.isLit) {
					bomb.lit(140 * microDirector.speed);
				}
			}

			// check when lastGameResult changes to know when to clear the bomb
			if (microDirector.lastGameResult && !hasSetResult) {
				hasSetResult = true;
				if (microDirector.lastGameResult == "win" && bomb.exists()) bomb.extinguish();
			}
		});
	}

	startGame(game);

	const pauseScreen = k.add([k.z(100), k.opacity()]);
	pauseScreen.onDraw(() => {
		const subtext = state == "FINISHED" ? (microDirector.lastGameResult == "win" ? "FINISHED :)" : "FINISHED :(") : state;
		const realWidth = Math.max(
			k.formatText({ text: game.prompt }).width,
			k.formatText({ text: game.author, size: 35 }).width,
			k.formatText({ text: subtext, size: 35 }).width,
		) * 1.1;

		k.drawRect({
			width: k.width(),
			height: k.height(),
			color: k.mulfok.VOID_VIOLET,
			opacity: pauseScreen.opacity * 0.5,
		});

		k.drawRect({
			width: realWidth,
			height: 150,
			pos: k.center(),
			anchor: "center",
			color: k.mulfok.VOID_VIOLET,
			opacity: pauseScreen.opacity * 0.75,
			radius: 8,
		});

		k.drawText({
			text: game.author,
			size: 35,
			opacity: pauseScreen.opacity,
			pos: k.center().sub(0, 40),
			anchor: "center",
		});

		k.drawText({
			text: game.prompt,
			opacity: pauseScreen.opacity,
			pos: k.center().sub(30, 0),
			anchor: "center",
		});

		k.drawSprite({
			sprite: `${getGameKey(game)}-icon`,
			opacity: pauseScreen.opacity,
			pos: k.center().add(k.formatText({ text: game.prompt }).width / 2, 0),
			anchor: "center",
		});

		k.drawText({
			text: subtext,
			size: 35,
			opacity: pauseScreen.opacity,
			pos: k.center().add(0, 40),
			anchor: "center",
		});
	});

	// events
	k.onUpdate(() => {
		if (!game.hideCursor || paused) GAME_CURSOR.hide = false;
		else GAME_CURSOR.hide = true;

		if (paused) {
			pauseScreen.opacity = k.lerp(pauseScreen.opacity, 1, 0.5);
		}
		else {
			pauseScreen.opacity = k.lerp(pauseScreen.opacity, 0, 0.5);
		}
	});

	k.onButtonPress("return", () => {
		paused = !paused;
		// TODO: sounds work weird when pausing and unpausing fast
		microAct.engine.pauseEverything(paused);
		// restart the game
		if (state == "FINISHED") {
			startGame(game);
			state = "RUNNING";
		}
	});

	microDirector.onFinish(() => {
		paused = true;
		state = "FINISHED";
		microAct.engine.pauseEverything(true);
	});
});
