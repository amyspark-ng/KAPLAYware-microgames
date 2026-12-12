import { createMicroAct } from "./core/functions/MicroAct.ts";
import { getGameKey, scrollIndex } from "./utils.ts";
import { GAME_CURSOR } from "./core/objects/cursor.ts";
import createMicroDirector from "./core/functions/MicroDirector.ts";
import createMicroScene from "./core/functions/MicroScene.ts";
import k from "./kaplay.ts";
import "./load.ts";
import { GameBomb, setupExplosive } from "./core/objects/bomb.ts";
import createMicrogameContext from "./core/functions/createContext.ts";
import { KEventController } from "kaplay";
import GLOBAL_STATE from "./globalstate.ts";
import { loadMicrogame, loadMicrogameIcon } from "./core/functions/loadMicrogame.ts";

k.setCursor("none");
k.setVolume(1);

// TODO: make it so space plays your game and escape opens a menu that shows all of the icons, so you can scroll between microgames
// more coolingly (something like a grid, when one is hovered over it will tell you info about it (name author, time, etc))

// basically rewrite this whole scene :( and finally get a good understanding on how the core plainly works

k.scene("main", () => {
	let paused = true;
	let state = "RUNNING";

	// TODO: do fix on newgrounds that not passing author doesn't fall back to amyspark-ng
	const AUTHOR = import.meta.env.AUTHOR ?? "amyspark-ng";
	const ID = import.meta.env.ID ?? "collect";
	const gameKeys = GLOBAL_STATE.microgames.map((game) => getGameKey(game));

	let selectedIndex = gameKeys.indexOf(`${AUTHOR}:${ID}`);
	if (selectedIndex == -1) {
		throw new Error(
			`KAPLAYWARE: Did not find ${AUTHOR}:${ID}. Check that its main.ts exists and that its authorId and id are correct. `
				+ `Available: ${gameKeys.join(", ")}`,
		);
	}

	const selectedGame = () => GLOBAL_STATE.microgames.find((game) => getGameKey(game) == `${gameKeys[selectedIndex]}`);
	const isLoaded = (key: string = getGameKey(selectedGame())) => GLOBAL_STATE.loadedMicrogames.includes(key);

	// SETS UP THE SCENES AND SUCH
	const microScene = createMicroScene(k);
	const microDirector = createMicroDirector(k, [...GLOBAL_STATE.microgames], import.meta.env.SPEED);
	const microAct = createMicroAct(k, microScene);
	microAct.engine.pauseEverything(paused);
	let bombChecker: () => GameBomb = null;
	let clickForLoad: KEventController = null;

	function addStatic() {
		const tvstatic = k.add([
			k.sprite("static", { anim: "a", width: k.width(), height: k.height() }),
			k.z(99999),
			k.pos(k.center()),
			k.anchor("center"),
			k.opacity(1),
		]);
		tvstatic.fadeOut(0.25, k.easings.easeOutQuint).onEnd(() => tvstatic.destroy());
		return tvstatic;
	}

	function startGame() {
		const microgame = selectedGame();

		if (isLoaded(getGameKey(microgame))) {
			// TODO: do a step by step guide of functions to run when re-starting a game and what needs to be prepped
			microDirector.reset();
			microAct.reset();

			microDirector.gamesAvailable = [...GLOBAL_STATE.microgames];
			microDirector.timeLeft = microgame.duration / microDirector.speed;
			microAct.ctx = createMicrogameContext(k, microgame, microScene, microAct, microDirector);

			if (typeof microgame.bgColor == "string") microAct.root.color = k.Color.fromHex(microgame.bgColor as string);
			else if (typeof Array.isArray(microgame.bgColor)) microAct.root.color = k.Color.fromArray(microgame.bgColor as [number, number, number]);
			else if (typeof microgame.bgColor == "function") microAct.root.color = microgame.bgColor(microAct.ctx);
			microgame.start(microAct.ctx);
			bombChecker = setupExplosive(microAct, microDirector);

			let timeOver = false;
			microAct.root.onUpdate(() => {
				if (microDirector.finished) return;

				if (microDirector.timeLeft > 0) {
					microDirector.timeLeft = microAct.ctx.clamp(microDirector.timeLeft - microAct.ctx.dt(), 0, 20);
				}

				if (microDirector.timeLeft <= 0 && !timeOver) {
					microDirector.timeoutKEvent.trigger();
					timeOver = true;
				}
			});

			// have to recreate always because microDirector.reset() clears finishKEvent
			microDirector.onFinish(() => {
				paused = true;
				state = "FINISHED";
				microAct.engine.pauseEverything(true);
			});
		}
		else {
			state = "UNLOADED";
			microDirector.reset();
			microDirector.timeLeft = 8; // just to say something
			microAct.reset();
			microAct.root.color = k.mulfok.VOID_VIOLET;

			clickForLoad?.cancel();
			clickForLoad = k.onButtonPress("accept", async () => {
				clickForLoad.cancel();
				await loadMicrogameIcon(k, selectedGame());
				await loadMicrogame(k, selectedGame());
				GLOBAL_STATE.loadedMicrogames.push(getGameKey(selectedGame()));

				startGame();
				addStatic();
				state = "LOADED";
			});
		}
	}

	const pauseScreen = k.add([k.z(100), k.opacity()]);
	pauseScreen.onDraw(() => {
		const subtext = state == "FINISHED" ? (microDirector.lastGameResult == "win" ? "FINISHED :)" : "FINISHED :(") : state;
		const subtextColor = microDirector.lastGameResult == "win" ? k.mulfok.BEAN_GREEN : microDirector.lastGameResult == "lose" ? k.mulfok.RED : k.WHITE;
		const WIDTH = 450;

		const [author, id] = getGameKey(selectedGame()).split(":");

		if (!GLOBAL_STATE.microgames.includes(selectedGame())) {
			k.drawSprite({
				width: k.width(),
				height: k.height(),
				sprite: "plaque",
				opacity: pauseScreen.opacity * 1,
			});
		}

		k.drawRect({
			width: k.width(),
			height: k.height(),
			color: k.mulfok.VOID_VIOLET,
			opacity: pauseScreen.opacity * 0.5,
		});

		// BACKGROUND
		k.drawRect({
			width: WIDTH,
			height: 200,
			pos: k.center(),
			anchor: "center",
			color: k.mulfok.VOID_VIOLET,
			opacity: pauseScreen.opacity * 0.75,
			radius: 8,
		});

		// if game is loaded
		k.drawSprite({
			sprite: `${getGameKey(selectedGame())}-icon`,
			opacity: pauseScreen.opacity,
			pos: k.center().add(k.formatText({ text: selectedGame().displayName }).width / 2, 0),
			anchor: "center",
		});

		k.drawText({
			text: GLOBAL_STATE.authors[selectedGame().authorId].displayName,
			size: 35,
			opacity: pauseScreen.opacity,
			pos: k.center().sub(0, 40),
			anchor: "center",
		});

		k.drawText({
			text: selectedGame().displayName,
			opacity: pauseScreen.opacity,
			pos: k.center().sub(30, 0),
			anchor: "center",
		});

		k.drawText({
			text: subtext,
			size: 35,
			opacity: pauseScreen.opacity,
			pos: k.center().add(0, 40),
			anchor: "center",
			color: subtextColor,
		});

		// draw bomb timer
		k.drawText({
			text: `x${microDirector.speed}`,
			size: 30,
			opacity: pauseScreen.opacity,
			pos: k.center().add(-175, 75),
			anchor: "center",
			color: subtextColor,
		});

		k.drawSprite({
			sprite: "bomb-cord-tip",
			flipX: true,
			opacity: pauseScreen.opacity,
			pos: k.center().add(-110, 55),
			anchor: "center",
		});

		const mapWidth = k.map(microDirector.timeLeft, 0, (selectedGame() ? selectedGame().duration : 8) / microDirector.speed, 0, 260);

		k.drawSprite({
			sprite: "bomb-cord",
			flipX: true,
			opacity: pauseScreen.opacity,
			pos: k.center().add(-80, 63),
			anchor: "left",
			tiled: true,
			width: mapWidth,
			height: 64,
		});

		k.drawSprite({
			sprite: "bomb-fuse",
			flipX: true,
			opacity: pauseScreen.opacity,
			pos: k.center().add(-110 + mapWidth, 80),
			anchor: "left",
		});

		k.drawText({
			text: microDirector.timeLeft.toFixed(1),
			size: 16,
			opacity: pauseScreen.opacity,
			pos: k.center().add(-110 + mapWidth + 10, 80),
			anchor: "left",
		});
	});

	k.onUpdate(() => {
		if (paused) {
			pauseScreen.opacity = k.lerp(pauseScreen.opacity, 1, 0.5);
		}
		else {
			pauseScreen.opacity = k.lerp(pauseScreen.opacity, 0, 0.5);
		}

		if (!selectedGame()) {
			GAME_CURSOR.hide = false;
			return;
		}

		if (!selectedGame().hideCursor || paused) GAME_CURSOR.hide = false;
		else GAME_CURSOR.hide = true;

		// just in case
		if (bombChecker) bombChecker();
		// bomb.conductor doesn't need to be paused when game is paused
		// the conductor is attached to the root which is already paused
	});

	startGame();

	k.onButtonPress("return", () => {
		if (!GLOBAL_STATE.microgames.includes(selectedGame())) return;

		paused = !paused;
		// TODO: sounds work weird when pausing and unpausing fast
		microAct.engine.pauseEverything(paused);
		// restart the game
		if (state == "FINISHED" || state == "LOADED") {
			state = "RUNNING";
			startGame();
		}
	});

	k.onButtonPress("right", () => {
		if (!paused) return;
		selectedIndex = scrollIndex(selectedIndex, 1, gameKeys.length);
		startGame();
		addStatic();
	});

	k.onButtonPress("left", () => {
		if (!paused) return;
		selectedIndex = scrollIndex(selectedIndex, -1, gameKeys.length);
		startGame();
		addStatic();
	});
});

// TODO: what?
k.onLoad(() => {
	k.go("main");
});
