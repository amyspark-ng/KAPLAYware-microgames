import kaplay from "kaplay";
import mulfokPlug from "./core/plugins/mulfok.ts";
import confettiPlug from "./core/plugins/confetti.ts";
import dragCompPlugin from "./core/plugins/drag.ts";
import modifySpritePlug from "./core/plugins/modifySprite.ts";
import { crew } from "@kaplayjs/crew";
import { createButtons } from "./buttons.ts";
import { cursorPlug } from "./core/plugins/cursor.ts";

const k = kaplay({
	plugins: [crew, dragCompPlugin, mulfokPlug, confettiPlug, modifySpritePlug, cursorPlug],
	width: 800,
	height: 600,
	focus: true,
	font: "happy-o",
	buttons: createButtons(),
});

// TODO: figure this out properly
k.setLayers([
	"microgame",
	"game",
	"cursor",
], "game");

export default k;
