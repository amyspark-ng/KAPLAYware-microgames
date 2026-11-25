import createMicrogame from "../../../src/core/functions/createMicrogame";

export default createMicrogame({
	author: "mel",
	id: "jump",
	bgColor: [31, 16, 42],
	prompt: "JUMP!",
	duration: 8,
	input: "arrowkeys",
	urlPrefix: "authors/mel/jump/",
	iconPath: "authors/mel/jump/sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("icon", "sprites/icon.png"),
		]);
	},
	start(ctx) {
	},
});
