import k from "./kaplay.ts";
import "./load_microgames.ts";
import { microgame } from "./load_microgames.ts";

k.setVolume(1);

k.onLoad(() => {
	microgame.start(k);
});
