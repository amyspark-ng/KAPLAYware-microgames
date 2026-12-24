import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "swat",
	displayName: "SWAT!",
	description: "Ugh that pesky fly again being here... swat it by using your mouse and clicking on it",
	credits: "Music: DevkyRD",
	bgColor: [31, 16, 42],
	input: "mouse",
	hideCursor: true,
	gachaProbability: 30,
	urlPrefix: "authors/amyspark-ng/swat/",
	duration: 8,
	iconUrl: "sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("fly", "sprites/fly.png"),
			ctx.loadSprite("table", "sprites/table.png"),
			ctx.loadSprite("framedpicture", "sprites/framedpicture.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("lightbulb", "sprites/lightbulb.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("vase", "sprites/vase.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("manopla", "sprites/manopla.png"),
			ctx.loadSprite("action", "sprites/action.png"),
			ctx.loadSprite("light", "sprites/light.png"),
			ctx.loadSprite("deadfly", "sprites/deadfly.png"),
			ctx.loadSprite("laughingfly", "sprites/laughingfly.png"),
			ctx.loadSprite("heavenfly", "sprites/heavenfly.png"),

			ctx.loadSound("breakglass", "sounds/breakglass.ogg"),
			ctx.loadSound("flytaunt", "sounds/flytaunt.ogg"),
			ctx.loadSound("breakvase", "sounds/breakvase.ogg"),
			ctx.loadSound("bzz", "sounds/bzz.mp3"),
			ctx.loadSound("slap", "sounds/slap.mp3"),
			ctx.loadSound("heaven", "sounds/heaven.ogg"),
			ctx.loadSound("swat", "sounds/swat.ogg"),
			ctx.loadSharedSound("splat", "splat.ogg"),
		]);
	},
	start(ctx) {
		const timesPlayed = ctx.getRoundData() ?? 1;
		const flies = Math.min(4, Math.ceil(timesPlayed / 2));
		let fliesKilled = 0;

		let lastHitPos = ctx.vec2();
		function getNewPos() {
			let newPos = ctx.vec2(ctx.rand(0, ctx.width()), ctx.rand(0, ctx.height()));
			while (newPos.dist(lastHitPos) < 50) newPos = ctx.vec2(ctx.rand(0, ctx.width()), ctx.rand(0, ctx.height()));
			return newPos;
		}

		function addFly() {
			const fly = ctx.add([
				ctx.sprite("fly"),
				ctx.anchor("center"),
				ctx.pos(ctx.center()),
				ctx.rotate(0),
				ctx.scale(),
				ctx.area({ isSensor: true }),
				ctx.z(1),
				"fly",
			]);

			let newPos = getNewPos();
			fly.onUpdate(() => {
				if (ctx.getResult() != undefined) return;
				fly.moveTo(newPos, 1250 * ctx.speed);
				if (fly.pos.dist(newPos) < 20) newPos = getNewPos();

				// angle
				const angle = Math.atan2(newPos.y - fly.pos.y, newPos.x - fly.pos.x) * (180 / Math.PI) + 90;
				fly.angle = ctx.lerp(fly.angle, angle, 0.1);
			});

			const flySound = ctx.playSound("bzz", { loop: true, volume: 3 });

			fly.on("dead", () => {
				fly.destroy();
				ctx.add([
					ctx.sprite("deadfly"),
					ctx.pos(fly.pos),
					ctx.anchor("center"),
					"deadfly",
				]);

				flySound.stop();
				fliesKilled++;
				ctx.playSound("splat");

				if (fliesKilled >= flies) {
					ctx.setResult("win");
					ctx.wait(1 / ctx.speed, () => {
						ctx.playSound("heaven");
						ctx.wait(1.5 / ctx.speed, () => finishGame());

						ctx.get("deadfly").forEach((fly) => {
							const angelfly = ctx.add([
								ctx.sprite("heavenfly"),
								ctx.anchor("center"),
								ctx.pos(fly.pos),
								ctx.opacity(0),
							]);

							ctx.tween(0, 1, 0.5 / ctx.speed, (p) => angelfly.opacity = p, ctx.easings.easeOutQuint);
							ctx.tween(angelfly.pos.y, angelfly.pos.y - 500 - 100 * ctx.speed, 5 / ctx.speed, (p) => angelfly.pos.y = p);
						});
					});
				}
			});

			return fly;
		}

		function hit() {
			ctx.shake(1);
			ctx.tween(1.5, 1, 0.35, (p) => swatter.scale = ctx.vec2(p), ctx.easings.easeOutQuint);
			ctx.playSound("swat", { detune: ctx.rand(-200, 200) });

			// col check
			const colCheck = ctx.add([
				ctx.rect(100, 100, { fill: false }),
				ctx.anchor("center"),
				ctx.pos(ctx.mousePos()),
				ctx.area({ isSensor: true }),
			]);

			function addAction() {
				ctx.tween(1.2, 1, 0.15, (p) => actionObj.scale = ctx.vec2(p), ctx.easings.easeOutQuint);
				const actionObj = ctx.add([
					ctx.sprite("action", { flipX: Math.random() > 0.5, flipY: Math.random() > 0.5 }),
					ctx.pos(ctx.mousePos()),
					ctx.anchor("center"),
					ctx.scale(),
				]);

				ctx.playSound("slap", { detune: ctx.rand(-100, 100), volume: 0.5 });

				actionObj.onUpdate(() => {
					actionObj.scale = ctx.lerp(actionObj.scale, ctx.vec2(0), 0.1);
				});
			}

			colCheck.onCollide("fly", (fly) => {
				if (ctx.getResult() != undefined) return;
				if (fly.pos.dist(lastHitPos) > 100) {
					fly.trigger("dead");
					addAction();
				}
			});

			colCheck.onCollide("framedpicture", (framedpicture) => {
				if (ctx.getResult() != undefined) return;
				if (framedpicture.frame == 0 && 8 - ctx.timeLeft() > 0) {
					addAction();
					framedpicture.frame = 1;
					framedpicture.angle = ctx.rand(45, 55) * ctx.choose([-1, 1]);
					framedpicture.onUpdate(() => {
						framedpicture.angle = ctx.lerp(framedpicture.angle, 0, 0.1);
					});

					ctx.playSound("breakvase", { detune: ctx.rand(-50, 50) });
				}
			});

			colCheck.onCollide("vase", (vase) => {
				if (ctx.getResult() != undefined) return;
				if (vase.frame == 0 && 8 - ctx.timeLeft() > 2) {
					addAction();
					vase.frame = 1;
					ctx.playSound("breakvase", { detune: ctx.rand(-50, 50) });
				}
			});

			colCheck.onCollide("lightbulb", (bulb) => {
				if (ctx.getResult() != undefined) return;
				if (bulb.frame == 0 && 8 - ctx.timeLeft() > 4) {
					addAction();
					bulb.frame = 1;
					ctx.playSound("breakglass", { detune: ctx.rand(-50, 50) });

					const light = ctx.add([
						ctx.sprite("light"),
						ctx.opacity(0.75),
						ctx.pos(ctx.mousePos()),
						ctx.color(ctx.mulfok.VOID_VIOLET),
						ctx.anchor("center"),
						ctx.z(100),
						ctx.scale(),
						{
							update() {
								if (!ctx.getResult()) light.pos = ctx.mousePos().add(20, 0);
							},
							draw() {
								// top
								ctx.drawRect({
									width: ctx.width() * 4,
									height: ctx.height(),
									pos: ctx.vec2(0, -light.height),
									color: light.color,
									anchor: "center",
									opacity: light.opacity,
								});

								// bottom
								ctx.drawRect({
									width: ctx.width() * 4,
									height: ctx.height(),
									pos: ctx.vec2(0, light.height),
									color: light.color,
									anchor: "center",
									opacity: light.opacity,
								});

								// left
								ctx.drawRect({
									width: ctx.width(),
									height: ctx.height(),
									pos: ctx.vec2(-light.width, 0),
									color: light.color,
									anchor: "center",
									opacity: light.opacity,
								});

								// right
								ctx.drawRect({
									width: ctx.width(),
									height: ctx.height(),
									pos: ctx.vec2(light.width, 0),
									color: light.color,
									anchor: "center",
									opacity: light.opacity,
								});
							},
						},
					]);
				}
			});

			ctx.wait(0.1, () => {
				colCheck.destroy();
			});

			lastHitPos = ctx.mousePos();
		}

		function finishGame() {
			ctx.setRoundData((ctx.getRoundData() ?? 1) + 1);
			ctx.finishGame();
		}

		ctx.add([
			ctx.sprite("background"),
			ctx.anchor("center"),
			ctx.pos(ctx.center()),
		]);

		ctx.add([
			ctx.sprite("table"),
			ctx.anchor("center"),
			ctx.pos(180, 550),
		]);

		const vase = ctx.add([
			ctx.sprite("vase"),
			ctx.anchor("center"),
			ctx.pos(180, 340),
			ctx.area({ isSensor: true }),
			"vase",
		]);

		const lightbulb = ctx.add([
			ctx.sprite("lightbulb"),
			ctx.anchor("top"),
			ctx.pos(ctx.center().sub(0, 350)),
			ctx.area({ isSensor: true }),
			"lightbulb",
		]);

		const framedpicture = ctx.add([
			ctx.sprite("framedpicture"),
			ctx.anchor("top"),
			ctx.pos(ctx.center().add(250, -100)),
			ctx.area({ isSensor: true }),
			"framedpicture",
		]);

		const swatter = ctx.add([
			ctx.sprite("manopla"),
			ctx.anchor("center"),
			ctx.pos(ctx.mousePos()),
			ctx.scale(),
			ctx.z(2),
		]);

		swatter.onUpdate(() => {
			swatter.pos = ctx.mousePos().sub(-10, -110);
		});

		ctx.onButtonPress("click", () => {
			hit();
		});

		ctx.onTimeout(() => {
			if (ctx.getResult() != undefined) return;

			ctx.setResult("lose");
			const fly = ctx.get("fly")[0];
			ctx.tween(fly.pos, ctx.center(), 0.5 / ctx.speed, (p) => fly.pos = p, ctx.easings.easeOutQuint);
			ctx.tween(fly.scale, ctx.vec2(4), 0.5 / ctx.speed, (p) => fly.scale = p, ctx.easings.easeOutQuint);
			ctx.wait(0.5 / ctx.speed, () => {
				fly.angle = 0;
				fly.sprite = "laughingfly";
				fly.scale = ctx.vec2(2);
				ctx.onUpdate(() => {
					const newY = ctx.wave(ctx.center().y - 25, ctx.center().y + 25, ctx.time() * 25 * ctx.speed);
					fly.pos.y = ctx.lerp(fly.pos.y, newY, 0.5);
				});
				ctx.playSound("flytaunt", { detune: ctx.rand(-50, 50) });
				ctx.wait(0.75 / ctx.speed, () => {
					finishGame();
				});
			});
		});

		for (let i = 0; i < flies; i++) {
			addFly();
		}
	},
});
