import { ButtonsDef } from "kaplay";

/**
 * The buttons used in KAPLAYware
 * @returns Their definitions
 */
export function createButtons(): {
	up: {
		keyboard: ("up" | "w")[];
	};
	left: {
		keyboard: ("a" | "left")[];
	};
	down: {
		keyboard: ("s" | "down")[];
	};
	right: {
		keyboard: ("d" | "right")[];
	};
	space: {
		keyboard: "space";
	};
	click: {
		mouse: "left"[];
	};
	return: {
		keyboard: ("escape" | "backspace")[];
	};
	accept: {
		keyboard: ("enter" | "space")[];
		mouse: "left"[];
	};
} {
	return {
		"up": { "keyboard": ["up", "w"] },
		"left": { "keyboard": ["left", "a"] },
		"down": { "keyboard": ["down", "s"] },
		"right": { "keyboard": ["right", "d"] },
		"space": { "keyboard": "space" },
		"click": { "mouse": ["left"] },
		"return": { "keyboard": ["escape", "backspace"] },
		"accept": { keyboard: ["space", "enter"], mouse: ["left"] },
	};
}
