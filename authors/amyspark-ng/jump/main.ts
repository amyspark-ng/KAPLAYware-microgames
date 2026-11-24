import createMicrogame from "../../../src/core/functions/createMicrogame";

export default createMicrogame({
	author: "amyspark-ng",
	id: "jump",
	bgColor: [10, 10, 10],
	boss: false,
	prompt: "JUMP!",
	duration: 6,
	input: "arrowkeys",
	urlPrefix: "",
	start(ctx) {
		ctx.add([
			ctx.text("JUMP!"),
			ctx.pos(ctx.center()),
			ctx.anchor("center"),
			ctx.color(ctx.mulfok.VOID_VIOLET),
		]);

		ctx.add([
			ctx.sprite("@bean"),
			ctx.pos(ctx.center()),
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
