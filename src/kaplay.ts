import kaplay from "kaplay";
import { crew } from "@kaplayjs/crew";
import mulfokPlug from "./core/plugins/mulfok.ts";
import confettiPlug from "./core/plugins/confetti.ts";
import dragCompPlugin from "./core/plugins/drag.ts";
import modifyPlug from "./core/plugins/modify.ts";

const k = kaplay({
	plugins: [crew, dragCompPlugin, mulfokPlug, confettiPlug, modifyPlug],
	width: 800,
	height: 600,
	focus: true,
	font: "happy-o",
	// TODO: make an object since KAPLAYWARE will also use the same buttons
	buttons: {
		"up": { "keyboard": ["up", "w"] },
		"left": { "keyboard": ["left", "a"] },
		"down": { "keyboard": ["down", "s"] },
		"right": { "keyboard": ["right", "d"] },
		"space": { "keyboard": "space" },
		"click": { "mouse": "left" },
		"return": { "keyboard": ["escape", "backspace"] },
		"accept": { keyboard: "space", mouse: "left" },
	},
});

// TODO: figure this out properly
k.setLayers([
	"microgame",
	"game",
], "game");

export default k;
