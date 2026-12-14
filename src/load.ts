import { createAuthorsLoader, fetchAuthors } from "./core/functions/fetchAuthors.ts";
import { createMicrogameLoader, fetchMicrogame } from "./core/functions/fetchMicrogame.ts";
import { loadMicrogame, loadMicrogameIcon } from "./core/functions/loadMicrogame.ts";
import Microgame from "./core/types/microgame.ts";
import GLOBAL_STATE from "./globalstate.ts";
import k from "./kaplay.ts";
import { getGameKey } from "./utils.ts";

// # LOADING CURSOR #
k.loadCursor("sprites/cursors.png");
k.loadCrew("sprite", "kaboom", "@kaboom");

// # LOADING THE ASSETS#
k.loadRoot("./"); // A good idea for Itch.io publishing later
k.loadBitmapFont("happy", "fonts/happy.png", 28, 37);
k.loadBitmapFont("happy-o", "fonts/happy-o.png", 36, 45);
k.loadSprite("plaque", "sprites/plaque.png");
k.loadSprite("static", "sprites/static.png", {
	sliceX: 2,
	sliceY: 1,
	anims: {
		"a": {
			from: 0,
			to: 1,
			loop: true,
			pingpong: true,
		},
	},
});
// bomb
k.loadSprite("bomb", "sprites/bomb/bomb.png");
k.loadSprite("bomb-cord-start", "sprites/bomb/cord-start.png");
k.loadSprite("bomb-cord", "sprites/bomb/cord.png");
k.loadSprite("bomb-fuse", "sprites/bomb/fuse.png");
k.loadSprite("bomb-cord-tip", "sprites/bomb/cord-tip.png", {
	sliceX: 7,
	sliceY: 1,
	anims: {
		"a": {
			from: 0,
			to: 6,
			speed: 25,
		},
	},
});

k.loadSound("bomb-tick", "sounds/bomb/tick.ogg");
k.loadSound("bomb-explosion", "sounds/bomb/explosion.ogg");
k.loadSound("bomb-extinguish", "sounds/bomb/extinguish.ogg");
k.loadSound("bomb-flower", "sounds/bomb/flower.ogg");
k.loadSound("bomb-sizzling", "sounds/bomb/sizzling.ogg");
k.loadSound("bomb-long-sizzling", "sounds/bomb/long_sizzling.ogg");

// # LOADING THE METADATA #

// TODO: do fix on newgrounds that not passing author doesn't fall back to amyspark-ng
if (import.meta.env.AUTHOR == "null" || import.meta.env.ID == "null") {
	console.warn(`KAPLAYWARE: The keys you've passed are AUTHOR: ${import.meta.env.AUTHOR} and ID: ${import.meta.env.ID}`);
}

// # GAME INFO FETCHING #
const AUTHOR = import.meta.env.AUTHOR == "null" ? "amyspark-ng" : import.meta.env.AUTHOR;
const ID = import.meta.env.ID == "null" ? "collect" : import.meta.env.ID;

// fetch the info for every microgame (runs main.ts, NOT load()), then load only the selected one
await k.load((async () => {
	try {
		GLOBAL_STATE.authors = await fetchAuthors(createAuthorsLoader());

		const loaders = createMicrogameLoader();

		const results = await Promise.allSettled(
			Object.keys(loaders).map((path) => fetchMicrogame(path, loaders)),
		);

		const foundMicrogames: Microgame[] = [];
		for (const result of results) {
			if (result.status == "rejected") {
				console.error("KAPLAYWARE: failed to import a game", result.reason);
				continue;
			}
			const microgame = result.value;
			await loadMicrogameIcon(k, microgame);
			foundMicrogames.push(microgame);
		}

		// stable order, independent of which import finished first
		foundMicrogames.sort((a, b) => getGameKey(a).localeCompare(getGameKey(b)));

		// duplicate check, since keys come from the files and not from the folders
		const seen = new Set<string>();
		for (const game of foundMicrogames) {
			const key = getGameKey(game);
			if (seen.has(key)) throw new Error(`KAPLAYWARE: duplicate game key "${key}"`);
			seen.add(key);
		}

		GLOBAL_STATE.microgames.push(...foundMicrogames);

		// load assets only for the game being tested right now
		const selected = foundMicrogames.find(g => g.authorId == AUTHOR && g.id == ID);
		if (!selected) {
			throw new Error(
				`KAPLAYWARE: Did not find ${AUTHOR}:${ID}. Available: ${foundMicrogames.map(getGameKey).join(", ")}`,
			);
		}

		await loadMicrogame(k, selected);
		GLOBAL_STATE.loadedMicrogames.push(getGameKey(selected));
	}
	catch (e) {
		console.error("KAPLAYWARE: discovery failed", e);
		throw e;
	}
})());
