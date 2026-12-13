import { ButtonsDef } from "kaplay";

/**
 * The buttons used in KAPLAYware
 * @returns Their definitions
 */
export function createButtons(): ButtonsDef<string> {
	return {
		"up": { "keyboard": ["up", "w"] },
		"left": { "keyboard": ["left", "a"] },
		"down": { "keyboard": ["down", "s"] },
		"right": { "keyboard": ["right", "d"] },
		"space": { "keyboard": "space" },
		"click": { "mouse": "left" },
		"return": { "keyboard": ["escape", "backspace"] },
		"accept": { keyboard: "space", mouse: "left" },
	};
}
