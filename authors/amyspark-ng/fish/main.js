import createMicrogame from "../../../src/core/functions/createMicrogame";

export default createMicrogame({
	author: "amyspark-ng",
	id: "fish",
	bgColor: [10, 10, 10],
	prompt: Type your prompt here related to the ID, something like "JUMP"!,
	duration: 8,
	input: "arrowkeys",
	urlPrefix: "authors/amyspark-ng/fish/",
	iconPath: "authors/amyspark-ng/fish/sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("icon", "sprites/icon.png"),
		]);
	},
	start(ctx) {
	},
});
