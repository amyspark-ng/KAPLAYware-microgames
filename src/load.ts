import CONFIG from "./config.ts";
import Microgame from "./core/types/microgame.ts";
import k from "./kaplay.ts";

k.loadRoot("./"); // A good idea for Itch.io publishing later
k.loadSprite("bean", "sprites/bean.png");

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
CONFIG.microgames.push(microgame);
