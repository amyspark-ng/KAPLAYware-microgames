import { AreaComp, BodyComp, PosComp, RotateComp, ScaleComp, SpriteComp } from "kaplay";
import { SpriteCrewAssetAndOutlined } from "@kaplayjs/crew";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

const crewNames = ["bean", "bag", "mark", "ghosty", "btfly", "bobo", "egg", "karat", "beantle", "heart", "meat", "moon", "skuller", "marroc", "kat"];

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "claw",
	credits: "Music: DevkyRD, Art: amyspark-ng & KAPLAY-Crew",
	description: "Use the arrow keys to move your claw and space to grab the outlined plush, get that little bean for your undisclosed younger familiar.",
	displayName: "CLAW!",
	gachaProbability: 30,
	bgColor: [31, 16, 42],
	duration: 10,
	input: "arrowkeys + space",
	hideCursor: true,
	urlPrefix: "authors/amyspark-ng/claw/",
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),
	async load(ctx) {
		return Promise.all([
			...crewNames.flatMap((name) => [
				ctx.loadCrew("sprite", name as SpriteCrewAssetAndOutlined),
				ctx.loadCrew("sprite", (name + "-o") as SpriteCrewAssetAndOutlined, name + "o"),
			]),

			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("machineoverlay", "sprites/machineoverlay.png"),
			ctx.loadSprite("glassoverlay", "sprites/glassoverlay.png"),
			ctx.loadSprite("dropper", "sprites/dropper.png"),
			ctx.loadSprite("hand", "sprites/hand.png"),
			ctx.loadSprite("spring", "sprites/spring.png"),
			ctx.loadSprite("boomsquare", "sprites/boomsquare.png"),
			ctx.loadSprite("thinking", "sprites/thinking.png", {
				sliceX: 5,
				sliceY: 1,
				anims: {
					"a": { from: 0, to: 4, loop: true },
				},
			}),
			ctx.loadSprite("claw", "sprites/claw.png", { sliceX: 3, sliceY: 1 }),

			ctx.loadSound("piriri", "sounds/piriri.ogg"),
			ctx.loadSound("coindropping", "sounds/coindropping.ogg"),
			ctx.loadSound("gear", "sounds/gear.ogg"),
			ctx.loadSound("trap", "sounds/trap.ogg"),
			ctx.loadSound("squeak", "sounds/squeak.ogg"),
			ctx.loadSound("win", "sounds/win.ogg"),
			ctx.loadSound("yippee", "sounds/yippee.ogg"),
			ctx.loadSound("aww", "sounds/aww.ogg"),
		]);
	},
	start(ctx) {
		ctx.playSound("piriri", { detune: ctx.rand(-50, 50), speed: ctx.rand(0.8, 1.1) });
		ctx.shake(5);
		ctx.add([ctx.sprite("background")]);
		ctx.add([ctx.sprite("glassoverlay"), ctx.z(998)]);
		ctx.add([ctx.sprite("machineoverlay"), ctx.anchor("center"), ctx.pos(ctx.center()), ctx.z(999)]);

		ctx.add([ctx.sprite("dropper"), ctx.z(5)]);
		ctx.add([ctx.rect(150, 20), ctx.pos(580, 580), ctx.area({ isSensor: true }), ctx.body({ isStatic: true, gravityScale: 0 }), "dropperArea"]);

		// cute little thinking bubble
		const thinking = ctx.add([
			ctx.sprite("thinking", { anim: "a" }),
			ctx.z(1000),
			ctx.pos(110, 150),
			ctx.anchor("center"),
		]);

		const spring = ctx.add([
			ctx.sprite("spring", { tiled: true }),
			ctx.anchor("top"),
			ctx.z(2),
			ctx.pos(ctx.center().x, ctx.center().y),
			ctx.rotate(),
			{
				update(this: typeof spring) {
					this.height = claw.pos.y;
					this.pos.x = claw.pos.x;
					this.pos.y = 0;
				},
			},
		]);

		const claw = ctx.add([
			ctx.sprite("claw", { frame: 0 }),
			ctx.pos(ctx.center().x, ctx.center().y - 80),
			ctx.anchor("center"),
			ctx.rotate(3),
			ctx.z(2),
			ctx.area({ isSensor: true, scale: ctx.vec2(0.5), offset: ctx.vec2(0, 25) }),
		]);

		const gearSound = ctx.playSound("gear", { loop: true });
		ctx.add([]).onUpdate(() => {
			const mov = ctx.vec2();
			mov.x = ctx.isButtonDown("left") ? -1 : ctx.isButtonDown("right") ? 1 : 0;
			mov.y = ctx.isButtonDown("down") ? 1 : ctx.isButtonDown("up") ? -1 : 0;
			claw.pos.x += mov.x * 3.5 * ctx.speed;
			claw.pos.y += mov.y * 3.5 * ctx.speed;
			claw.angle = ctx.lerp(claw.angle, mov.x * 25, 0.25);

			claw.pos.x = ctx.clamp(claw.pos.x, 70, ctx.width() - 70);
			claw.pos.y = ctx.clamp(claw.pos.y, 220, ctx.height() - 80);

			// moving so whir
			if (mov.len() > 0) {
				gearSound.paused = false;
				gearSound.speed = ctx.rand(0.8, 1.1);

				let detune = 0;
				if (mov.y < 0) detune = 100;
				else if (mov.y > 0) detune = -100;
				else if (mov.x < 0) detune = -50;
				else if (mov.x > 0) detune = 50;
				gearSound.detune = detune * 2;
			}
			else {
				gearSound.paused = true;
			}
		});

		// input
		const input = ctx.add([]);
		input.onButtonPress("space", () => {
			// this only occurs when it's first pressed
			ctx.playSound("trap", { detune: ctx.rand(-150, 150) });
			const plushes = ctx.get<SpriteComp | AreaComp | ScaleComp | PosComp | BodyComp | RotateComp>("plush");
			const collidingPlushes = plushes.filter((plush) => claw.isColliding(plush));
			const grabbedPlush = collidingPlushes.find((plush) => plush.sprite.slice(1) == specialName) ?? collidingPlushes[0];

			if (grabbedPlush) {
				ctx.playSound("squeak", { volume: 1.5 });
				claw.frame = 1;
				// @ts-ignore
				grabbedPlush.setParent(claw, { keep: {} });
				grabbedPlush.unuse("body");
				grabbedPlush.pos = ctx.vec2(0, 75);
				grabbedPlush.collisionIgnore = ["*"];

				const holdEv = grabbedPlush.onUpdate(() => {
					if (ctx.isButtonReleased("space")) {
						claw.frame = 0;
						holdEv.cancel();
						grabbedPlush.use(ctx.body());
						const newPos = claw.toWorld(grabbedPlush.pos);
						grabbedPlush.parent = ctx.getTreeRoot();
						grabbedPlush.pos = newPos;
						grabbedPlush.collisionIgnore = [];

						// ready to drop
						if (grabbedPlush.pos.x > ctx.width() - 220) {
							// it will be dropper area

							grabbedPlush.onCollide("dropperArea", (obj) => {
								if (ctx.getResult()) return;
								const isPlushSpecial = grabbedPlush.sprite.slice(1) == specialName;
								ctx.setResult(isPlushSpecial ? "win" : "lose");

								ctx.wait(0.5 / ctx.speed, () => {
									obj.destroy();
									ctx.shake(5);
									ctx.playSound("coindropping", { detune: ctx.rand(-50, 50), speed: ctx.rand(0.8, 1.1) });
									if (isPlushSpecial) {
										ctx.playSound("win");
										ctx.wait(0.5 / ctx.speed, () => {
											ctx.playSound("yippee", { detune: ctx.rand(-50, 50), speed: ctx.rand(0.8, 1.1) });

											const boomSquare = ctx.add([
												ctx.sprite("boomsquare"),
												ctx.pos(ctx.center()),
												ctx.anchor("center"),
												ctx.rotate(),
												ctx.scale(),
												ctx.z(9998),
											]);

											ctx.tween(ctx.vec2(0), ctx.vec2(2), 0.1 / ctx.speed, (p) => boomSquare.scale = p, ctx.easings.easeOutQuint);
											boomSquare.onUpdate(() => {
												boomSquare.angle += ctx.dt() * 2;
											});

											const winObject = ctx.add([
												ctx.sprite(grabbedPlush.sprite + "-o"),
												ctx.rotate(ctx.choose([-1, 1]) * 25),
												ctx.anchor("center"),
												ctx.scale(2),
												ctx.pos(ctx.center().x, ctx.height() + 100),
												ctx.z(9999),
											]);

											ctx.tween(winObject.pos.y, ctx.center().y, 0.5 / ctx.speed, (p) => winObject.pos.y = p, ctx.easings.easeOutQuint);

											ctx.wait(1.25 / ctx.speed, () => {
												ctx.finishGame();
											});
										});
									}
									else {
										ctx.setResult("lose");
										ctx.wait(0.5 / ctx.speed, () => {
											ctx.playSound("aww", { speed: 0.75, detune: 500 });
											ctx.wait(0.5 / ctx.speed, () => {
												ctx.shake(10);
												ctx.add([
													ctx.sprite("hand"),
													ctx.anchor("botright"),
													ctx.pos(ctx.width(), ctx.height()),
													ctx.z(999999),
												]);

												ctx.wait(0.5, () => {
													ctx.setGravity(0);
													const specialPlush = ctx.get("plush").find((plush) => plush.sprite.slice(1) == specialName);
													const pos = specialPlush?.pos.add(0, 10);
													ctx.tween(ctx.getCamScale(), ctx.vec2(3.5), 0.5 / ctx.speed, (p) => ctx.setCamScale(p), ctx.easings.easeOutQuint);
													specialPlush?.onUpdate(() => {
														ctx.setCamPos(ctx.lerp(ctx.getCamPos(), pos, 0.5));
													});
													ctx.wait(1 / ctx.speed, () => {
														ctx.finishGame();
													});
												});
											});
										});
									}
								});
							});
						}
					}
				});
			}
			else {
				claw.frame = 2;
				const ev = ctx.add([]).onUpdate(() => {
					if (ctx.isButtonReleased("space")) {
						ev.cancel();
						claw.frame = 0;
					}
				});
			}
		});

		// # add toys #
		ctx.setGravity(500);
		// floor
		ctx.add([
			ctx.rect(ctx.width() - 220, 50),
			ctx.pos(0, ctx.height() - 50),
			ctx.area({ collisionIgnore: ["dropperArea"] }),
			ctx.body({ isStatic: true }),
		]);

		// left wall
		ctx.add([
			ctx.rect(20, ctx.height()),
			ctx.pos(25, 0),
			ctx.area(),
			ctx.body({ isStatic: true }),
		]);

		// right wall
		ctx.add([
			ctx.rect(10, 225),
			ctx.pos(ctx.width() - 225, ctx.height() - 210),
			ctx.area(),
			ctx.color(ctx.RED),
			ctx.body({ isStatic: true }),
		]).hidden = true;

		const specialName = ctx.choose(crewNames);
		const addPlush = (name: string) =>
			ctx.add([
				ctx.sprite(`@${name}`),
				ctx.z(name == specialName ? 1 : 0),
				ctx.pos(ctx.center().x + ctx.rand(-250, 20), ctx.rand(ctx.height() + 50)),
				ctx.body(),
				ctx.rotate(ctx.rand(0, 360)),
				ctx.area({ scale: ctx.vec2(0.75), isSensor: true }),
				ctx.anchor("center"),
				ctx.scale(1.5),
				"plush",
			]);

		crewNames.filter(crew => crew !== specialName).forEach((toyName) => {
			const amount = ctx.randi(1, 2);
			for (let i = 0; i < amount; i++) {
				addPlush(toyName);
			}
		});

		const thePlush = addPlush(specialName);
		thePlush.z = 1;
		thePlush.pos.y = ctx.center().y - ctx.rand(20, 50);
		thinking.add([
			ctx.sprite(thePlush.sprite),
			ctx.anchor("center"),
			ctx.z(9999),
			ctx.pos(10, -25),
			ctx.scale(1),
		]);

		ctx.onTimeout(() => {
			if (ctx.getResult()) return;
			ctx.setResult("lose");
			ctx.playSound("aww", { speed: 0.75, detune: 500 });
			ctx.wait(0.5 / ctx.speed, () => {
				ctx.shake(10);
				ctx.add([
					ctx.sprite("hand"),
					ctx.anchor("botright"),
					ctx.pos(ctx.width(), ctx.height()),
					ctx.z(999999),
				]);

				ctx.wait(0.5, () => {
					ctx.setGravity(0);
					const specialPlush = ctx.get("plush").find((plush) => plush.sprite.slice(1) == specialName);
					const pos = specialPlush?.pos.add(0, 10);
					ctx.tween(ctx.getCamScale(), ctx.vec2(3.5), 0.5 / ctx.speed, (p) => ctx.setCamScale(p), ctx.easings.easeOutQuint);
					specialPlush?.onUpdate(() => {
						ctx.setCamPos(ctx.lerp(ctx.getCamPos(), pos, 0.5));
					});
					ctx.wait(1 / ctx.speed, () => {
						ctx.finishGame();
					});
				});
			});
		});
	},
});
