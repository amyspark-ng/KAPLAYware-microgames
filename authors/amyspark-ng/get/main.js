import createMicrogame from "../../../src/core/functions/createMicrogame";

export default createMicrogame({
	author: "amyspark-ng",
	id: "get",
	bgColor: [10, 10, 10],
	boss: false,
	prompt: "GET!",
	duration: 6,
	input: "arrowkeys",
	hideCursor: true,
	iconPath: "",
	start(ctx) {
		ctx.add([
			ctx.sprite("@bean"),
			ctx.pos(0),
		]);

		ctx.add([
			ctx.text("GET!"),
			ctx.pos(ctx.center()),
			ctx.anchor("center"),
			ctx.color(ctx.mulfok.VOID_VIOLET),
		]);
	},
});
