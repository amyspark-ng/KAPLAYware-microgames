import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

// "whipped" up the code in like an hour :)
export default createMicrogame({
	authorId: "amyspark-ng",
	id: "stir",
	displayName: "STIR!",
	description: "Hmmmm i bet this cake is gonna turn out delicious! Move your mouse into circles to stir the batter, the rest will come naturally. kitchenware",
	credits: "Music: DevkyRD",
	bgColor: [31, 16, 42],
	input: "mouse",
	hideCursor: true,
	gachaProbability: 30,
	urlPrefix: "authors/amyspark-ng/stir/",
	duration: 8,
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("bowl", "sprites/bowl.png"),

			// cakes
			ctx.loadSprite("badcake", "sprites/badcake.png"),
			ctx.loadSprite("strawberry", "sprites/strawberry.png"),
			ctx.loadSprite("redvelvet", "sprites/redvelvet.png"),
			ctx.loadSprite("chocolate", "sprites/chocolate.png"),
			ctx.loadSprite("cherrypie", "sprites/cherrypie.png"),
			ctx.loadSprite("mix", "sprites/mix.png"),
			ctx.loadSprite("batter", "sprites/batter.png"),

			ctx.loadSprite("leftstory", "sprites/leftstory.png"),
			ctx.loadSprite("rightstory", "sprites/rightstory.png"),
			ctx.loadSprite("finalstory", "sprites/finalstory.png"),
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

			ctx.loadSpriteAtlas("sprites/whisks.png", {
				"whisk1": {
					"x": 0,
					"y": 0,
					"sliceX": 1,
					"sliceY": 1,
					"width": 137,
					"height": 493,
				},
				"whisk2": {
					"x": 137,
					"y": 0,
					"sliceX": 1,
					"sliceY": 1,
					"width": 137,
					"height": 493,
				},
				"whisk3": {
					"x": 274,
					"y": 0,
					"sliceX": 1,
					"sliceY": 1,
					"width": 137,
					"height": 493,
				},
				"whisk4": {
					"x": 411,
					"y": 0,
					"sliceX": 1,
					"sliceY": 1,
					"width": 137,
					"height": 493,
				},
				"whisk5": {
					"x": 548,
					"y": 0,
					"sliceX": 1,
					"sliceY": 1,
					"width": 137,
					"height": 493,
				},
			}),

			ctx.loadSound("cutscene", "sounds/cutscene.ogg"),
			ctx.loadSound("good", "sounds/good.ogg"),
			ctx.loadSound("bad", "sounds/bad.ogg"),
			ctx.loadSound("whisk", "sounds/whisk.ogg"),
		]);
	},
	start(ctx) {
		const getRandomPos = () => {
			const center = ctx.center();
			return ctx.rand(ctx.vec2(center.x - 180, center.y - 50), ctx.vec2(center.x + 180, center.y + 50));
		};

		ctx.add([
			ctx.sprite("background"),
		]);

		const bowl = ctx.add([
			ctx.sprite("bowl"),
			ctx.pos(ctx.center()),
			ctx.anchor("center"),
			ctx.area({ shape: new ctx.Circle(ctx.vec2(0), 250) }),
		]);

		const mix = bowl.add([
			ctx.sprite("mix"),
			ctx.anchor("center"),
			ctx.opacity(1),
			ctx.rotate(),
		]);

		const batter = bowl.add([
			ctx.sprite("batter"),
			ctx.anchor("center"),
			ctx.opacity(0),
			ctx.rotate(),
		]);

		const whisk = ctx.add([
			ctx.sprite("whisk" + ctx.randi(1, 5)),
			ctx.anchor("bot"),
			ctx.pos(ctx.center()),
			ctx.scale(0.75),
			ctx.rotate(45),
		]);

		function playCutscene() {
			ctx.playSound("cutscene", { speed: ctx.speed });
			ctx.tween(bowl.pos, bowl.pos.sub(0, 700), 0.35 / ctx.speed, (p) => bowl.pos = p, ctx.easings.easeOutQuint).onEnd(() => {
				ctx.wait(0.15 / ctx.speed, () => {
					const leftstory = ctx.add([
						ctx.sprite("leftstory"),
						ctx.pos(-300, ctx.center().y),
						ctx.anchor("left"),
					]);

					ctx.tween(leftstory.pos.x, 0, 0.45 / ctx.speed, (p) => leftstory.pos.x = p, ctx.easings.easeOutQuint).onEnd(() => {
						ctx.wait(0.40 / ctx.speed, () => {
							const rightstory = ctx.add([
								ctx.sprite("rightstory"),
								ctx.pos(ctx.width(), ctx.center().y),
								ctx.anchor("left"),
							]);

							ctx.tween(rightstory.pos.x, ctx.width() - rightstory.width, 0.45 / ctx.speed, (p) => rightstory.pos.x = p, ctx.easings.easeOutQuint).onEnd(() => {
								ctx.wait(0.35 / ctx.speed, () => {
									const finalstory = ctx.add([
										ctx.sprite("finalstory"),
										ctx.pos(ctx.center()),
										ctx.anchor("center"),
										ctx.scale(0),
									]);

									let index = ctx.randi(0, 3);
									const cakes = ["chocolate", "redvelvet", "cherrypie", "strawberry", "badcake"];
									const cakeNames = ["Chocolate", "Red Velvet", "Cherry Pie", "Strawberry", "Uhhhh... :("];
									const cakeColors = [ctx.mulfok.DARK_BROWN, ctx.mulfok.RED, ctx.mulfok.DARK_RED, ctx.mulfok.DARK_ORANGE, ctx.mulfok.BEAN_GREEN];
									if (ctx.getResult() == "lose") index = 4;

									let offset = ctx.vec2(-10, 0);
									if (index == 2) offset = ctx.vec2(-75, -50);
									else if (index == 4) offset = ctx.vec2(-5, -45);
									const cake = finalstory.add([
										ctx.sprite(cakes[index]),
										ctx.anchor("center"),
										ctx.pos(offset),
									]);

									const name = finalstory.add([
										ctx.text(cakeNames[index]),
										ctx.anchor("center"),
										ctx.pos(0, 200),
										ctx.scale(1.5),
										ctx.color(cakeColors[index]),
									]);

									ctx.tween(0, 1, 0.45 / ctx.speed, (p) => finalstory.scale = ctx.vec2(p), ctx.easings.easeOutQuint);

									function finishGame() {
										ctx.wait(0.1 / ctx.speed, () => {
											ctx.setRoundData(ctx.getRoundData() ? ctx.getRoundData() + 1 : 1);
											ctx.finishGame();
										});
									}
									if (index == 4) {
										ctx.playSound("bad", { speed: ctx.speed });
										ctx.wait(3 / ctx.speed, () => {
											finishGame();
										});
									}
									else {
										ctx.playSound("good", { speed: ctx.speed });
										ctx.wait(1.5 / ctx.speed, () => {
											finishGame();
										});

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
									}
								});
							});
						});
					});
				});
			});
		}

		let prevAngle = 0;
		let accumulatedAngle = 0;

		const mixingAmount = ctx.getRoundData() > 2 ? 115 : 65;
		let whiskSound = ctx.playSound("whisk", { paused: true, loop: true });
		ctx.add([]).onUpdate(() => {
			const speed = ctx.mapc(ctx.mouseDeltaPos().len(), 1, 4, 0.6, 1.5);
			whiskSound.detune = ctx.lerp(whiskSound.detune, ctx.rand(-100, 100), 0.5);
			whiskSound.speed = speed;

			if (ctx.getResult()) whiskSound.stop();
			if (ctx.getResult() != undefined) return;
			// will run only if there's no result
			if (ctx.isMouseMoved() && bowl.isHovering()) whiskSound.paused = false;
			else whiskSound.paused = true;

			// whisk behaviour
			whisk.pos = ctx.mousePos();

			if (!bowl.isHovering()) return;

			// will only run if bowl is hovering
			const mousePos = ctx.mousePos();
			const currentAngle = Math.atan2(mousePos.y - ctx.center().y, mousePos.x - ctx.center().y);
			let delta = currentAngle - prevAngle;

			while (delta > Math.PI) delta -= Math.PI * 2;
			while (delta < -Math.PI) delta += Math.PI * 2;
			prevAngle = currentAngle;
			accumulatedAngle += Math.abs(delta);
			const coolDelta = delta / (Math.PI * 2) * 200;
			const angleIncrease = coolDelta > 0 ? 1 : coolDelta < 0 ? -1 : 0;

			const progress = accumulatedAngle / mixingAmount;
			batter.opacity = progress;
			mix.opacity = 1 - progress;
			batter.angle = ctx.lerp(batter.angle, batter.angle + angleIncrease * ctx.mouseDeltaPos().len() * 10, 0.1);
			mix.angle = ctx.lerp(mix.angle, mix.angle + angleIncrease * ctx.mouseDeltaPos().len() * 10, 0.1);

			if (accumulatedAngle >= mixingAmount) {
				ctx.setResult("win");

				ctx.wait(0.1, () => {
					playCutscene();
				});
			}
		});

		ctx.onTimeout(() => {
			if (ctx.getResult() == "win") return;

			ctx.setResult("lose");
			playCutscene();
		});
	},
});
