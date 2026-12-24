import createMicroDirector from "../core/functions/MicroDirector.ts";
import createMicroScene from "../core/functions/MicroScene.ts";
import { setupExplosive } from "../core/objects/bomb.ts";
import k from "../kaplay.ts";
import "../load.ts";
import { createMicroAct } from "../core/functions/MicroAct.ts";
import GLOBAL_STATE from "../globalstate.ts";
import { getGameKey } from "../utils.ts";
import createMicrogameContext from "../core/functions/createContext.ts";
import Microgame from "../core/types/microgame.ts";

k.scene("game", (game: Microgame) => {
	let state: "READY" | "PAUSED" | "PLAYING" | "YOU WIN!" | "YOU LOST" = "READY";
	let paused = true;
	let instructions = "";
	let lastGameResult = undefined as "win" | "lose";

	function turnInputToSprite(input: Microgame["input"]) {
		if (input == "arrowkeys + space") return "keysspace";
		else return input;
	}

	// SETS UP THE SCENES AND SUCH
	const microScene = createMicroScene(k);
	const microDirector = createMicroDirector(k, [...GLOBAL_STATE.microgames], GLOBAL_STATE.SPEED);
	microDirector.gamesAvailable = [...GLOBAL_STATE.microgames];
	const microAct = createMicroAct(k, microScene);
	microAct.paused = true;

	const microgame = game ?? GLOBAL_STATE.microgames.find((game) => getGameKey(game) == `${GLOBAL_STATE.AUTHOR}:${GLOBAL_STATE.ID}`);
	const gameKey = getGameKey(microgame);
	const authorInfo = GLOBAL_STATE.authors[microgame.authorId];
	// setup needed for microgame

	// TODO: do a step by step guide of functions to run when re-starting a game and what needs to be prepped
	function startGame() {
		state = "READY";
		instructions = `Press ENTER or CLICK to play!\nR to restart\nESC to choose!`;
		lastGameResult = undefined;

		// setup the game
		microDirector.resetFromLast();
		microAct.reset();
		microDirector.timeLeft = microgame.duration / microDirector.speed;
		microAct.ctx = createMicrogameContext(k, microScene, microAct, microDirector, microgame);
		if (typeof microgame.bgColor == "string") microAct.root.color = k.Color.fromHex(microgame.bgColor as string);
		else if (typeof Array.isArray(microgame.bgColor)) microAct.root.color = k.Color.fromArray(microgame.bgColor as [number, number, number]);
		else if (typeof microgame.bgColor == "function") microAct.root.color = microgame.bgColor(microAct.ctx);
		k.getGameCursor().hide = microgame.hideCursor;
		k.setGravity(0);
		microgame.start(microAct.ctx);
		// bomb's conductor doesn't need to be paused because it's a child of microAct.root
		if (!microgame.disableBomb) setupExplosive(microAct, microDirector, microgame.duration);
		let timeOver = false;
		microAct.root.onUpdate(() => {
			if (microDirector.timeLeft > 0) {
				microDirector.timeLeft = Math.max(0, microDirector.timeLeft - microAct.ctx.dt());
			}

			if (microDirector.timeLeft <= 0 && !timeOver) {
				microDirector.timeoutKEvent.trigger();
				timeOver = true;
			}
		});

		// have to recreate always because microDirector.reset() clears finishKEvent
		microDirector.onFinish((result) => {
			paused = true;
			microAct.paused = true;
			// get rid of all sounds
			microAct.channel.clearAll();
			lastGameResult = result;
			state = result == "win" ? "YOU WIN!" : "YOU LOST";
			instructions = `Press "ENTER" or "CLICK" to restart!\nPress "ESC" to choose!`;
			// when it's over you press so the game restarts
			const ev = k.onButtonPress("accept", () => {
				ev.cancel();
				startGame();
			});
		});

		// would run at the same time as the one above if it wasn't on the next frame
		k.nextFrame(() => {
			const ev = k.onButtonPress("accept", () => {
				ev.cancel();
				paused = false;
				microAct.paused = false;
				state = "PLAYING";
			});
		});
	}

	// pause screen
	const pauseScreen = k.add([
		k.opacity(),
		k.z(1),
	]);

	pauseScreen.onDraw(() => {
		pauseScreen.opacity = k.lerp(pauseScreen.opacity, paused ? 1 : 0, 0.25);
		const subtextColor = lastGameResult == "win" ? k.mulfok.BEAN_GREEN : lastGameResult == "lose" ? k.mulfok.RED : k.WHITE;
		if (!paused) return;
		k.drawRect({
			color: k.mulfok.VOID_VIOLET,
			opacity: pauseScreen.opacity * 0.35,
			width: k.width(),
			height: k.height(),
		});

		k.drawRect({
			color: k.mulfok.VOID_VIOLET,
			opacity: pauseScreen.opacity * 0.5,
			pos: k.center(),
			anchor: "center",
			width: 600,
			height: 500,
			radius: 35,
		});

		k.drawSprite({
			sprite: `${gameKey}-icon`,
			pos: k.vec2(140, 90),
			anchor: "center",
		});

		k.drawText({
			text: microgame.displayName,
			anchor: "center",
			scale: k.vec2(1.5),
			pos: k.center().sub(0, 200),
		});

		k.drawText({
			text: "Created by: " + authorInfo.displayName,
			anchor: "center",
			scale: k.vec2(0.6),
			pos: k.center().sub(0, 125),
		});

		k.drawText({
			text: microgame.credits,
			anchor: "center",
			scale: k.vec2(0.6),
			pos: k.center().sub(0, 90),
		});

		// input
		k.drawSprite({
			sprite: "inputpromptcircle",
			anchor: "center",
			scale: k.vec2(0.35),
			pos: k.center().sub(200, 20),
		});

		k.drawSprite({
			sprite: turnInputToSprite(microgame.input),
			anchor: "center",
			scale: k.vec2(0.35),
			pos: k.center().sub(200, 25),
		});

		k.drawText({
			text: "Input: " + microgame.input,
			anchor: "center",
			scale: k.vec2(0.6),
			pos: k.center().add(0, -40),
		});

		k.drawText({
			text: state,
			color: subtextColor,
			anchor: "center",
			pos: k.center(),
		});

		k.drawText({
			text: instructions,
			anchor: "center",
			lineSpacing: -20,
			align: "center",
			pos: k.center().add(0, 85),
			scale: k.vec2(0.5),
		});

		// BOTTOM
		k.drawText({
			text: "SPEED: x" + microDirector.speed.toFixed(1),
			pos: k.center().add(0, 150),
			scale: k.vec2(0.75),
			anchor: "center",
		});

		k.drawText({
			text: "0.0",
			pos: k.center().add(-240, 220),
			scale: k.vec2(0.75),
			anchor: "center",
		});

		k.drawSprite({
			sprite: "bomb-cord-tip",
			flipX: true,
			pos: k.center().add(-180, 190),
			anchor: "center",
		});

		// TODO: figure out the tiled on low times
		const mapWidth = k.map(microDirector.timeLeft, 0, (microgame ? microgame.duration : 8) / microDirector.speed, -42, 300);

		// background one
		k.drawSprite({
			sprite: "bomb-cord-tip",
			pos: k.center().add(-180 + 364, 190),
			anchor: "center",
			opacity: 0.5,
		});

		k.drawSprite({
			sprite: "bomb-cord",
			flipX: true,
			pos: k.center().add(-148, 198),
			anchor: "left",
			tiled: true,
			width: 300,
			height: 64,
			opacity: 0.5,
		});

		// real cord
		k.drawSprite({
			sprite: "bomb-cord",
			flipX: true,
			pos: k.center().add(-148, 198),
			anchor: "left",
			tiled: true,
			width: mapWidth,
			height: 64,
		});

		// fuse
		k.drawText({
			text: microDirector.timeLeft.toFixed(1),
			pos: k.center().add(-160 + mapWidth + 30, 190),
			scale: k.vec2(0.5),
			anchor: lastGameResult == "win" ? "right" : "center",
		});

		if (!lastGameResult) {
			k.drawSprite({
				sprite: "bomb-fuse",
				pos: k.center().add(-180 + mapWidth + 18, 210),
				anchor: "left",
			});
		}

		if (lastGameResult == "lose") {
			k.drawSprite({
				sprite: "@kaboom",
				pos: k.center().add(-160 + mapWidth, 215),
				anchor: "left",
				scale: k.vec2(0.5),
			});
		}
		else if (lastGameResult == "win") {
			k.drawSprite({
				sprite: "bomb-cord-tip",
				pos: k.center().add(-160 + mapWidth + 42, 230),
				anchor: "bot",
				frame: 6,
			});
		}

		k.drawText({
			text: microgame.duration.toFixed(1),
			pos: k.center().add(240, 220),
			scale: k.vec2(0.75),
			anchor: "center",
		});
	});

	// pause/unpause
	k.onButtonPress("return", () => {
		if (state == "PLAYING" || state == "PAUSED") {
			instructions = `Press "ESCAPE" to unpause`;
			paused = !paused;
			state = paused ? "PAUSED" : "PLAYING";
			microAct.paused = paused;
			if (paused) {
				k.getGameCursor().hide = false;
			}
			else {
				k.getGameCursor().hide = microgame.hideCursor;
			}
		}
		else {
			k.go("choose", microgame);
		}
	});

	k.onKeyPress("r", () => {
		k.go("game");
	});

	// creates the "READY" state
	startGame();
});
