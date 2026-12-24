import { Frame, TimerController } from "kaplay";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "pick",
	displayName: "PICK!",
	description: "Wait until the time it's right to press SPACE and pick that little booger out of your nose!",
	credits: "Music: DevkyRD, Concept: Wario",
	bgColor: [255, 255, 255],
	input: "space",
	hideCursor: true,
	gachaProbability: 30,
	urlPrefix: "authors/amyspark-ng/pick/",
	duration: 8,
	iconUrl: "sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("hand", "sprites/hand.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("booger", "sprites/booger.png", { sliceX: 3, sliceY: 1 }),
			ctx.loadSprite("nosetop", "sprites/nosetop.png", { sliceX: 3, sliceY: 1 }),
			ctx.loadSprite("nosebot", "sprites/nosebottom.png", { sliceX: 3, sliceY: 1 }),
			ctx.loadSprite("flower", "sprites/flower.png"),
			ctx.loadSharedSprite("dirt", "dirt.png"),
			ctx.loadSharedSprite("sparkle", "sparkle.png", {
				sliceX: 4,
				sliceY: 1,
				anims: {
					"a": {
						from: 0,
						to: 3,
						loop: true,
					},
				},
			}),

			ctx.loadSound("pick", "sounds/pick.ogg"),
			ctx.loadSound("splat", "sounds/splat.mp3"),
			ctx.loadSound("sniffsniff", "sounds/sniffsniff.ogg"),
			ctx.loadSound("sneeze", "sounds/sneeze.ogg"),
			ctx.loadSound("longsniff", "sounds/longsniff.ogg"),
			ctx.loadSound("clean", "sounds/clean.ogg"),
			ctx.loadSharedSound("smallthrow", "smallthrow.ogg"),
			ctx.loadSharedSound("box", "box.ogg"),
		]);
	},
	start(ctx) {
		const bg = ctx.add([
			ctx.rect(ctx.width(), ctx.height()),
			ctx.color(),
		]);
		let picked = false;

		const nosetop = ctx.add([
			ctx.sprite("nosetop"),
			ctx.anchor("top"),
			ctx.pos(ctx.center().x, -10),
			ctx.z(3),
			ctx.scale(),
		]);

		const nosebot = ctx.add([
			ctx.sprite("nosebot"),
			ctx.anchor("top"),
			ctx.pos(ctx.center().x, 195),
			ctx.z(1),
		]);

		const noseCol1 = nosebot.add([
			ctx.rect(15, 50),
			ctx.pos(-55, 20),
			ctx.anchor("center"),
			ctx.area({ isSensor: true }),
			ctx.color(ctx.RED),
			ctx.z(999),
			"col",
		]);
		noseCol1.hidden = true;

		const noseCol2 = nosebot.add([
			ctx.rect(15, 50),
			ctx.pos(55, 20),
			ctx.anchor("center"),
			ctx.area({ isSensor: true }),
			ctx.color(ctx.RED),
			ctx.z(999),
			"col",
		]);
		noseCol2.hidden = true;

		const noseColMiddle = nosebot.add([
			ctx.rect(25, 50),
			ctx.pos(0, 20),
			ctx.anchor("center"),
			ctx.area({ isSensor: true }),
			ctx.color(ctx.RED),
			ctx.z(999),
			"col",
		]);
		noseColMiddle.hidden = true;

		const hand = ctx.add([
			ctx.sprite("hand", { frame: (ctx.getRoundData() ?? 1) > 1 ? ctx.chance(0.5) ? 1 : 0 : 0 }),
			ctx.anchor("bot"),
			ctx.pos(ctx.center().x, ctx.height() + 225),
			ctx.z(2),
			ctx.scale(),
		]);

		const fingerCol = hand.add([
			ctx.rect(50, 50),
			ctx.anchor("center"),
			ctx.pos(-60, -470),
			ctx.area({ isSensor: true }),
			ctx.color(ctx.RED),
			ctx.z(999),
		]);
		fingerCol.hidden = true;
		if (hand.frame == 1) fingerCol.pos.x += 150;

		function pick() {
			if (picked) return;
			picked = true;
			ctx.playSound("smallthrow");
			ctx.tween(1.1, 1, 0.35 / ctx.speed, (p) => hand.scale = ctx.vec2(p), ctx.easings.easeOutQuint);
			ctx.tween(hand.pos.y, hand.pos.y + 90, 0.8 / ctx.speed, (p) => hand.pos.y = p, ctx.easings.easeOutQuint);
			ctx.wait(0.8 / ctx.speed, () => {
				ctx.tween(hand.pos.y, ctx.center().y + 380, 0.5 / ctx.speed, (p) => hand.pos.y = p, ctx.easings.easeOutQuint);
				ctx.wait(0.5 / ctx.speed, () => {
					if (ctx.getResult() == undefined) {
						ctx.setResult("lose");
						sneezeAndSniff();
					}
				});
			});
		}

		hand.onUpdate(() => {
			if (picked) return;
			const wave = ctx.wave(50, ctx.width() - 50, ctx.time() * ctx.speed * 1.2);
			hand.pos.x = ctx.lerp(hand.pos.x, wave, 0.5);
		});

		function sneezeAndSniff() {
			ctx.wait(0.75 / ctx.speed, () => {
				ctx.tween(hand.pos.y, ctx.height() + 500, 1 / ctx.speed, (p) => hand.pos.y = p, ctx.easings.easeOutQuint);
			});

			ctx.wait(0.75 / ctx.speed, () => {
				let timesSniffed = 0;
				ctx.playSound("sniffsniff", { speed: ctx.speed });
				const ev = ctx.loop(0.1, () => {
					timesSniffed++;
					nosetop.frame = 1;
					nosebot.frame = 1;
					ctx.wait(0.075, () => {
						nosetop.frame = 0;
						nosebot.frame = 0;
					});

					if (timesSniffed >= 6) {
						ev.cancel();
					}
				});

				ctx.wait(0.1 / ctx.speed, () => {
					ctx.wait(1 / ctx.speed, () => {
						nosetop.frame = 2;
						nosebot.frame = 2;
						ctx.playSound("sneeze", { speed: ctx.speed });
						ctx.playSound("splat", { speed: ctx.speed / 2, detune: 50 });
						ctx.wait(0.25 / ctx.speed, () => {
							nosetop.frame = 0;
							nosebot.frame = 0;
							ctx.shake(5);

							const particleSpeed = ctx.vec2(0, 600).scale(ctx.speed);
							const dirtData = ctx.getSprite("dirt")?.data?.frames[0] as Frame;
							const splatter = ctx.add([
								ctx.pos(nosebot.pos),
								ctx.z(1),
								ctx.particles({
									max: 40,
									speed: [particleSpeed.x, particleSpeed.y],
									acceleration: [particleSpeed.scale(2), particleSpeed.scale(4)],
									lifeTime: [2, 4],
									scales: [ctx.vec2(1.2, 1.5)],
									colors: [ctx.mulfok.GREEN, ctx.mulfok.BEAN_GREEN, ctx.mulfok.LIGHT_GREEN],
									opacities: [1.0, 0.0],
									angle: [0, 0],
									texture: dirtData.tex,
									quads: [dirtData.q],
								}, {
									lifetime: 1,
									rate: 0,
									direction: 90,
									spread: 40,
									position: ctx.vec2(),
								}),
							]);

							splatter.emit(ctx.randi(30, 40));
							splatter.onEnd(() => splatter.destroy());

							ctx.wait(0.5 / ctx.speed, () => {
								const longBooger = ctx.add([
									ctx.sprite("booger", { frame: ctx.randi(0, 2) }),
									ctx.anchor("top"),
									ctx.pos(ctx.choose([noseCol1, noseCol2]).screenPos.sub(0, 25)),
									ctx.z(1),
									ctx.scale(1),
									ctx.opacity(0.5),
								]);

								const boog = longBooger.add([
									ctx.sprite("booger", { frame: ctx.randi(0, 2) }),
									ctx.anchor("center"),
									ctx.pos(),
								]);

								longBooger.width = 39;
								ctx.tween(longBooger.height, 300, 0.35 / ctx.speed, (p) => longBooger.height = p, ctx.easings.easeOutQuint);
								longBooger.onUpdate(() => {
									boog.pos.y = longBooger.height - 30;
								});

								ctx.wait(0.75 / ctx.speed, () => {
									ctx.finishGame();
									ctx.setRoundData((ctx.getRoundData() ?? 1) + 1);
								});
							});
						});
					});
				});
			});
		}

		const ev = fingerCol.onCollide("col", (colObj) => {
			ev.cancel();
			if (colObj == noseColMiddle) {
				ctx.tween(ctx.vec2(1.1), ctx.vec2(1), 0.35 / ctx.speed, (p) => nosetop.scale = p, ctx.easings.easeOutQuint);
				ctx.setResult("lose");
				ctx.playSound("pick", { detune: ctx.rand(-200, -100) });
				nosetop.frame = 2;
				nosebot.frame = 2;
				sneezeAndSniff();
			}
			else {
				ctx.tween(ctx.vec2(1.1), ctx.vec2(1), 0.35 / ctx.speed, (p) => nosetop.scale = p, ctx.easings.easeOutQuint);
				ctx.setResult("win");
				ctx.playSound("pick", { detune: ctx.rand(-100, 100) });
				ctx.wait(0.25 / ctx.speed, () => {
					ctx.playSound("splat", { detune: ctx.rand(-100, 100) });

					const booger = fingerCol.add([
						ctx.sprite("booger", { frame: ctx.randi(0, 2) }),
						ctx.anchor("center"),
						ctx.pos(0),
						ctx.z(2),
						ctx.scale(1),
					]);

					const longBooger = ctx.add([
						ctx.sprite("booger", { frame: ctx.randi(0, 2) }),
						ctx.anchor("top"),
						ctx.pos(booger.screenPos),
						ctx.z(1),
						ctx.scale(1),
						ctx.opacity(0.5),
					]);

					let width = 0.5;
					const startingY = hand.pos.y;
					longBooger.onUpdate(() => {
						const maxHeight = ctx.height() + 500;
						const progress = (hand.pos.y - startingY) / (maxHeight - startingY);
						width = ctx.mapc(progress, 0, 1, 0.5, 1);
						longBooger.width = (1 - width) * 100;
						longBooger.height = fingerCol.screenPos.y - colObj.screenPos.y + 50;
					});

					ctx.tween(1.2, 1, 0.35 / ctx.speed, (p) => booger.scale = ctx.vec2(p), ctx.easings.easeOutQuint);
					ctx.wait(0.75 / ctx.speed, () => {
						ctx.tween(hand.pos.y, ctx.height() + 500, 1 / ctx.speed, (p) => hand.pos.y = p, ctx.easings.easeOutQuint);
					});

					ctx.wait(1 / ctx.speed, () => {
						let timesSniffed = 0;
						ctx.playSound("sniffsniff", { speed: ctx.speed });
						const ev = ctx.loop(0.1, () => {
							timesSniffed++;
							nosetop.frame = 1;
							nosebot.frame = 1;
							ctx.wait(0.075, () => {
								nosetop.frame = 0;
								nosebot.frame = 0;
							});

							if (timesSniffed >= 6) {
								ev.cancel();
							}
						});

						ctx.wait(0.75 / ctx.speed, () => {
							ctx.playSound("longsniff");
							ctx.playSound("clean", { speed: ctx.speed, volume: 0.75 });
							ctx.tween(ctx.WHITE, ctx.mulfok.GREEN, 0.35 / ctx.speed, (p) => bg.color = p, ctx.easings.easeOutQuint);

							const getRandomPos = () => {
								return ctx.vec2(ctx.rand(0, ctx.width()), ctx.rand(0, ctx.height()));
							};

							for (let i = 0; i < ctx.rand(4, 7); i++) {
								ctx.wait(ctx.rand(0.1, 0.5), () => {
									const sparkle = ctx.add([
										ctx.sprite("sparkle", { anim: "a" }),
										ctx.pos(getRandomPos()),
										ctx.scale(ctx.vec2(ctx.rand(0.25, 1))),
										ctx.anchor("center"),
										ctx.opacity(1),
									]);

									sparkle.fadeOut(1);
									sparkle.play("a", { speed: 10 });
								});
							}

							for (let i = 0; i < ctx.randi(4, 6); i++) {
								ctx.wait(ctx.rand(ctx.rand(0.1) * i + 1), () => {
									const flower = ctx.add([
										ctx.sprite("flower"),
										ctx.pos(getRandomPos()),
										ctx.scale(0),
										ctx.anchor("center"),
										ctx.rotate(ctx.rand(0, 360)),
										ctx.opacity(1),
									]);

									ctx.tween(0, ctx.rand(1, 1.2), 0.35 / ctx.speed, (p) => flower.scale = ctx.vec2(p), ctx.easings.easeOutQuint);
									ctx.tween(flower.angle, flower.angle + ctx.rand(360 + 360 * 2), 0.35 / ctx.speed, (p) => flower.angle = p, ctx.easings.easeOutQuint);
								});
							}

							ctx.wait(2 / ctx.speed, () => {
								ctx.finishGame();
							});
						});
					});
				});
			}
		});

		ctx.onButtonPress("accept", () => {
			pick();
		});
	},
});
