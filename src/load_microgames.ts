import Microgame from "./core/types/microgame.ts";
import k from "./kaplay.ts";

k.loadRoot("./"); // A good idea for Itch.io publishing later
k.loadSprite("bean", "sprites/bean.png");

// get all the microgames
// const modules = import.meta.glob<{ default: Microgame; }>(
// 	"../../authors/**/**/main.js",
// 	{ eager: true },
// );

// console.log(Object.values(modules).map(m => m.default));

// get a single microgame
const author = "amyspark-ng";
const id = "get";

const loaders = import.meta.glob<{ default: Microgame; }>(
	"../authors/*/*/main.js",
);

const load = loaders[`../authors/${author}/${id}/main.js`];
export const microgame = (await load()).default;
