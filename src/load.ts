import CONFIG from "./config.ts";
import createLoadContext from "./core/functions/createLoad.ts";
import { loadCursor } from "./core/objects/cursor.ts";
import Microgame from "./core/types/microgame.ts";
import k from "./kaplay.ts";

// LOADING CURSOR
loadCursor(k);

// LOADING THE ASSETS
k.loadRoot("./"); // A good idea for Itch.io publishing later
k.loadBitmapFont("happy", "fonts/happy.png", 28, 37);
k.loadBitmapFont("happy-o", "fonts/happy-o.png", 36, 45);

// LOADING THE METADATA
k.loadJSON("authors_metadata", "authors_metadata.json").onFinish(() => {
	CONFIG.metadata = k.getAsset("authors_metadata")?.data;
});

// LOADING THE MICROGAMES
const author = import.meta.env.AUTHOR;
const id = import.meta.env.ID;

// has to be like this (*)
const loaders = import.meta.glob<{ default: Microgame; }>(`../authors/*/*/main.{js,ts}`);

const basePath = `../authors/${author}/${id}/main`;
const load = loaders[`${basePath}.ts`] ?? loaders[`${basePath}.js`];

if (!load) {
	throw new Error(`Microgame not found at ${basePath}.{js,ts}`);
}

const microgame = (await load()).default;
const loadCtx = createLoadContext(k, microgame);
if (microgame.load) {
	k.loadRoot(microgame.urlPrefix);
	await k.load(microgame.load(loadCtx));
	k.loadRoot("./");
}
CONFIG.microgames.push(microgame);
