import k from "./kaplay.ts";
import "./load_microgames.ts";
import createMicroScene from "../../functions/core/micro_scene.ts";

k.setVolume(1);

k.onLoad(() => {
	const microScene = createMicroScene(k, 800, 600);
});

// what
