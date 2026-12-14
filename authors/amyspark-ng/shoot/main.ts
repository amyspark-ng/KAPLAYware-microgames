import createMicrogame from "../../../src/core/functions/createMicrogame.ts";
import { shooter3D } from "./shooter3d.ts";
import { shooterPlatformer } from "./shooterplatformer.ts";
import { shooterTopdown } from "./shootertopdown.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "shoot",
	displayName: "SHOOT!",
	description: "Engage in an epic battle between 3 different bosses, in 3 completely different perspectives that switch up randomly, think you can do it?",
	credits: "Music: DevkyRD, Code: MF",
	// promptSprite: "",
	bgColor: [31, 16, 42],
	input: "all",
	// TRRRUUEEEEE MUAHEHAUHUHEUH
	boss: true,
	hideCursor: true,
	gachaProbability: 30,
	urlPrefix: "authors/amyspark-ng/shoot/",
	duration: 8,
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),
	async load(ctx) {
		return Promise.all([
			ctx.loadMusic("music", "sounds/music.mp3"),
			ctx.loadSprite("plaque", "sprites/plaque.png"),
			// ctx.loadSprite("player", "sprites/player.png"),
			// ctx.loadSound("explosion", "sounds/explosion.png"),
		]);
	},
	start(ctx) {
		ctx.add([ctx.sprite("plaque")]);
		// ctx.playMusic("music", { loop: true, speed: ctx.rand(0.9, 1.1) });

		const bar = ctx.add([
			ctx.rect((ctx.timeLeft() / 15) * ctx.width(), 300),
			ctx.pos(),
			{
				update() {
					bar.width = (ctx.timeLeft() / 15) * ctx.width();
				},
			},
		]);

		let games = [shooterTopdown, shooterPlatformer];
		if ((ctx.getRoundData()?.timesPlayed ?? { timesPlayed: 0 }) > 0) games.push(shooter3D);

		// start the game muehehehe
		ctx.choose(games)(ctx);
	},
});
