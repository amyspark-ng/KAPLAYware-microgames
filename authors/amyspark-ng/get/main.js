import createMicrogame from "../../../src/core/createMicrogame";

export default createMicrogame({
	author: "amyspark-ng",
	id: "get",
	bgColor: [10, 10, 10],
	boss: false,
	prompt: "GET!",
	duration: 6,
	input: "arrowkeys",
	urlPrefix: "",
	start(ctx) {
		ctx.debug.log("HELLO!!");
	},
});
