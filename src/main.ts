import CONFIG from "./config.ts";
import { createMicroAct } from "./core/functions/MicroAct.ts";
import { getGameKey, scrollIndex } from "./utils.ts";
import { GAME_CURSOR } from "./core/objects/cursor.ts";
import createMicroDirector from "./core/functions/MicroDirector.ts";
import createMicroScene from "./core/functions/MicroScene.ts";
import k from "./kaplay.ts";
import "./load.ts";
import { GameBomb, setupExplosive } from "./core/objects/bomb.ts";
import { loadMicrogame } from "./load.ts";
import createMicrogameContext from "./core/functions/createContext.ts";
import { KEventController } from "kaplay";

k.setCursor("none");
k.setVolume(1);

k.onLoad(() => {
	let paused = true;
	let state = "RUNNING";

	// Full ordered list of every game, never changes
	const gameKeys = Object.entries(CONFIG.metadata.authors)
		.flatMap(([author, info]) => info.games.map(id => `${author}:${id}`));
	// Position in the FULL list
	// TODO: do fix on newgrounds that not passing author doesn't fall back to amyspark-ng
	const AUTHOR = import.meta.env.AUTHOR ?? "amyspark-ng";
	const ID = import.meta.env.ID ?? "collect";
	let selectedIndex = gameKeys.indexOf(`${AUTHOR}:${ID}`);
	if (selectedIndex == -1) throw new Error(`KAPLAYWARE: Did not find ${import.meta.env.AUTHOR}:${import.meta.env.ID}. Make sure you've added it on "authors_metadata.json"`);
	const selectedKey = () => gameKeys[selectedIndex];
	// Loaded games, looked up by key instead of by index
	const loadedByKey = () => new Map(CONFIG.microgames.map(g => [getGameKey(g), g]));
	const selectedGame = () => loadedByKey().get(selectedKey()); // undefined if not loaded yet

	// SETS UP THE SCENES AND SUCH
	const microScene = createMicroScene(k);
	const microDirector = createMicroDirector(k, [...CONFIG.microgames], import.meta.env.SPEED);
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

	function startGame(author: string, id: string) {
		const game = (author && id) ? CONFIG.microgames.find((game) => game.author == author && game.id == id) : selectedGame();
		const isLoaded = game !== undefined;

		if (isLoaded) {
			// TODO: do a step by step guide of functions to run when re-starting a game and what needs to be prepped
			microDirector.reset();
			microAct.reset();

			microDirector.gamesAvailable = [...CONFIG.microgames];
			microDirector.timeLeft = game.duration / microDirector.speed;
			microAct.ctx = createMicrogameContext(k, game, microScene, microAct, microDirector);

			if (typeof game.bgColor == "string") microAct.root.color = k.Color.fromHex(game.bgColor as string);
			else microAct.root.color = k.Color.fromArray(game.bgColor as [number, number, number]);
			game.start(microAct.ctx);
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
			clickForLoad = k.onButtonPress("click", async () => {
				clickForLoad.cancel();
				await loadMicrogame(author, id);
				startGame(author, id);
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
		const [author, id] = selectedKey().split(":");

		if (!CONFIG.microgames.includes(selectedGame())) {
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
		if (CONFIG.microgames.includes(selectedGame())) {
			k.drawSprite({
				sprite: `${getGameKey(selectedGame())}-icon`,
				opacity: pauseScreen.opacity,
				pos: k.center().add(k.formatText({ text: selectedGame().prompt }).width / 2, 0),
				anchor: "center",
			});

			k.drawText({
				text: selectedGame().author,
				size: 35,
				opacity: pauseScreen.opacity,
				pos: k.center().sub(0, 40),
				anchor: "center",
			});

			k.drawText({
				text: selectedGame().prompt,
				opacity: pauseScreen.opacity,
				pos: k.center().sub(30, 0),
				anchor: "center",
			});
		}
		else {
			k.drawText({
				text: author,
				size: 35,
				opacity: pauseScreen.opacity,
				pos: k.center().sub(0, 40),
				anchor: "center",
			});

			k.drawText({
				text: id,
				opacity: pauseScreen.opacity,
				pos: k.center().sub(30, 0),
				anchor: "center",
			});

			k.drawText({
				text: "[?]",
				opacity: pauseScreen.opacity,
				pos: k.center().add(k.formatText({ text: id }).width / 2 + 15, 5),
				anchor: "center",
				size: 35,
			});
		}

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

	const [initialAuthor, initialId] = selectedKey().split(":");
	startGame(initialAuthor, initialId);

	k.onButtonPress("return", () => {
		if (!CONFIG.microgames.includes(selectedGame())) return;

		paused = !paused;
		// TODO: sounds work weird when pausing and unpausing fast
		microAct.engine.pauseEverything(paused);
		// restart the game
		if (state == "FINISHED" || state == "LOADED") {
			state = "RUNNING";
			startGame(selectedGame().author, selectedGame().id);
		}
	});

	k.onButtonPress("right", () => {
		if (!paused) return;
		selectedIndex = scrollIndex(selectedIndex, 1, gameKeys.length);
		const [author, id] = selectedKey().split(":");
		startGame(author, id);
		addStatic();
	});

	k.onButtonPress("left", () => {
		if (!paused) return;
		selectedIndex = scrollIndex(selectedIndex, -1, gameKeys.length);
		const [author, id] = selectedKey().split(":");
		startGame(author, id);
		addStatic();
	});
});
