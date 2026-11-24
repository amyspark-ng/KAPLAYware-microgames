import createMicrogame from "../../../src/core/functions/createMicrogame";

export default createMicrogame({
	author: "amyspark-ng",
	id: "jump",
	bgColor: [10, 10, 10],
	boss: false,
	prompt: "JUMP!",
	duration: 6,
	input: "arrowkeys",
	urlPrefix: "authors/amyspark-ng/jump/",
	hideCursor: true,
	iconPath: "",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("card", "sprites/backcard.png"),
			ctx.loadSharedSprite("folderObj", "folderObj.png"),
		]);
	},
	start(ctx) {
		ctx.add([
			ctx.text("JUMP!"),
			ctx.pos(ctx.center().sub(0, 100)),
			ctx.anchor("center"),
			ctx.color(ctx.mulfok.VOID_VIOLET),
		]);

		ctx.add([
			ctx.sprite("card"),
			ctx.pos(ctx.center()),
			ctx.anchor("center"),
		]);

		ctx.add([
			ctx.sprite("folderObj"),
			ctx.pos(ctx.center().add(0, 150)),
			ctx.anchor("center"),
		]);
	},
});

// jdsadaksd
// daldasdads
// anir SecurityPolicyViolationEvent
// ten amo availableMemory

// if game =start
// game works
