import k from "./kaplay.ts";
import "./load.ts";
import "./scenes/game.ts";
import "./scenes/choose.ts";

k.setLayers([
	"microgame",
	"game",
	"cursor",
], "game");

k.setCursor("none");
k.setVolume(1);

k.onLoad(() => {
	k.createCursor();
	k.go("game");
});
