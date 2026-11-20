import k from "./kaplay.ts";
import Microgame from "../../types/microgame.ts";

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
	"../../authors/*/*/main.js",
);

const load = loaders[`../../authors/${author}/${id}/main.js`];
const microgame = (await load()).default;
console.log(microgame);
