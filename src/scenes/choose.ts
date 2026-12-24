import { fetchMicrogame } from "../core/functions/fetchMicrogame.ts";
import { loadMicrogame } from "../core/functions/loadMicrogame.ts";
import Microgame from "../core/types/microgame.ts";
import GLOBAL_STATE from "../globalstate.ts";
import k from "../kaplay.ts";
import { getGameKey } from "../utils.ts";

k.scene("choose", (game: Microgame) => {
	let loading = false;
	const bg = k.add([
		k.rect(k.width(), k.height()),
		k.color(),
		k.opacity(),
		k.z(0),
	]);

	bg.onUpdate(() => {
		bg.color = k.hsl2rgb((k.time() * 0.2 * 0.1) % 1, 0.7, 0.8);
	});

	let index = GLOBAL_STATE.microgames.indexOf(game);
	let yParent = -225 * Math.floor(index / 4);
	const iconsParent = k.add([k.pos(0, 0)]);
	iconsParent.onUpdate(() => {
		iconsParent.pos.y = k.lerp(iconsParent.pos.y, yParent, 0.25);
	});

	GLOBAL_STATE.microgames.forEach((microgame, i) => {
		const gameKey = getGameKey(microgame);
		const row = Math.floor(i / 4);
		const y = i % 4;

		let isLoaded = GLOBAL_STATE.loadedMicrogames.includes(gameKey);
		let subtitleWidth = 0;

		const icon = iconsParent.add([
			k.sprite(`${gameKey}-icon`),
			k.scale(3),
			k.anchor("center"),
			k.pos(100 + 200 * y, 100 + 225 * row),
			k.color(),
			{
				update() {
					const width = k.formatText({ anchor: "center", text: gameKey, size: 7 }).width + 14;
					subtitleWidth = k.lerp(0, i == index ? width : 0, 0.5);
					isLoaded = GLOBAL_STATE.loadedMicrogames.includes(gameKey);
					this.color = k.lerp(this.color, !isLoaded ? k.mulfok.DARK_VIOLET : k.WHITE, 0.1);
				},
				draw() {
					if (!isLoaded) {
						k.drawSprite({
							sprite: "@cross_mark",
							anchor: "center",
						});
					}

					if (i == index) {
						k.drawRect({
							radius: 4,
							height: 15,
							opacity: 0.9,
							anchor: "center",
							width: subtitleWidth,
							color: k.mulfok.VOID_VIOLET,
							pos: k.vec2(0, 25),
						});

						k.drawText({
							size: 7,
							anchor: "center",
							align: "center",
							text: microgame.authorId + "\n" + microgame.displayName,
							color: k.mulfok.WHITE,
							pos: k.vec2(0, 25),
						});

						if (!isLoaded) {
							k.drawRect({
								radius: 4,
								height: 15,
								opacity: 0.9,
								anchor: "center",
								width: subtitleWidth,
								color: k.mulfok.VOID_VIOLET,
								pos: k.vec2(0, 0),
							});

							k.drawText({
								size: 7,
								anchor: "center",
								align: "center",
								text: loading ? "LOADING" : "UNLOADED",
								color: loading ? k.WHITE : k.mulfok.RED,
								pos: k.vec2(0, 0),
							});
						}
					}
				},
			},
		]);
	});

	k.add([
		k.rect(k.width() * 0.75, 40, { radius: 10 }),
		k.color(k.mulfok.VOID_VIOLET),
		k.opacity(0.9),
		k.anchor("center"),
		k.pos(k.center().x, k.height() - 50),
	]).add([
		k.text("", { size: 25 }),
		k.anchor("center"),
		{
			update() {
				if (!GLOBAL_STATE.loadedMicrogames.includes(getGameKey(GLOBAL_STATE.microgames[index]))) {
					this.text = "Press ENTER to load!";
				}
				else {
					this.text = "Press ENTER to play!";
				}
			},
		},
	]);

	k.onButtonPress((button) => {
		if (loading) return;

		const col = index % 4;
		const row = Math.floor(index / 4);
		const minIndex = row * 4;
		const maxIndex = minIndex + 3;
		const maxGamesIndex = GLOBAL_STATE.microgames.length - 1;

		if (button == "left") {
			if (index - 1 < minIndex) index = maxIndex;
			else index -= 1;
			index = k.clamp(index, 0, maxGamesIndex);
		}
		else if (button == "right") {
			if (index + 1 > maxIndex || index + 1 > maxGamesIndex) index = minIndex;
			else index += 1;
			index = k.clamp(index, 0, maxGamesIndex);
		}
		else if (button == "down") {
			if (index + 4 > GLOBAL_STATE.microgames.length) index = col;
			else index += 4;
			yParent = -225 * Math.floor(index / 4);
			index = k.clamp(index, 0, maxGamesIndex);
		}
		else if (button == "up") {
			if (index - 4 < 0) {
				const lastIndex = index;
				const lastRowStart = (maxGamesIndex - 1) - ((maxGamesIndex - 1) % 4);
				index = lastRowStart + lastIndex;
			}
			else index -= 4;
			yParent = -225 * Math.floor(index / 4);
			index = k.clamp(index, 0, maxGamesIndex);
		}
	});

	k.onButtonPress("accept", async () => {
		if (loading) return;
		if (GLOBAL_STATE.loadedMicrogames.includes(getGameKey(GLOBAL_STATE.microgames[index]))) {
			k.go("game", GLOBAL_STATE.microgames[index]);
		}
		else {
			loading = true;
			await loadMicrogame(k, GLOBAL_STATE.microgames[index]);
			GLOBAL_STATE.loadedMicrogames.push(getGameKey(GLOBAL_STATE.microgames[index]));
			loading = false;
		}
	});
});
