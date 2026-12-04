import createMicrogame from "../../../src/core/functions/createMicrogame";

export default createMicrogame({
	author: "amyspark-ng",
	id: "claw",
	bgColor: [31, 16, 42],
	prompt: "CLAW!",
	duration: 8,
	input: "arrowkeys",
	urlPrefix: "authors/amyspark-ng/claw/",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("icon", "sprites/icon.png"),
			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("machineoverlay", "sprites/machineoverlay.png"),
			ctx.loadSprite("glassoverlay", "sprites/glassoverlay.png"),
			ctx.loadSprite("dropper", "sprites/dropper.png"),
			ctx.loadSprite("claw", "sprites/claw.png", { sliceX: 2, sliceY: 1 }),
		]);
	},
	start(ctx) {
		ctx.add([ctx.sprite("background")]);
		ctx.add([ctx.sprite("glassoverlay"), ctx.z(998)]);
		ctx.add([ctx.sprite("machineoverlay"), ctx.z(999)]);

		ctx.add([ctx.sprite("dropper")]);

		const claw = ctx.add([
			ctx.sprite("claw", { frame: 0 }),
			ctx.pos(ctx.center().x, ctx.center().y - 80),
			ctx.anchor("center"),
		]);
	},
});
