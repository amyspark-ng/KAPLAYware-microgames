import { AnchorComp, AreaComp, Frame, GameObj, PosComp, SpriteComp, ZComp } from "kaplay";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "dodge",
	bgColor: [141, 183, 255],
	displayName: "DODGE!",
	duration: 8,
	input: "arrowkeys",
	credits: "Music: DevkyRD, Art: lajbel",
	description: "Oh no! Little marky is about to be stomped, use your arrow keys to escape the giant flying foot or fist",
	gachaProbability: 30,
	hideCursor: true,
	urlPrefix: "authors/amyspark-ng/dodge/",
	iconUrl: "sprites/icon.png",
	async load(ctx) {
		return await Promise.all([
			ctx.loadCrew("sprite", "sun"),

			ctx.loadSprite("foot", "sprites/foot.png"),
			ctx.loadSprite("punch", "sprites/punch.png"),
			ctx.loadSprite("floor", "sprites/floor.png"),
			ctx.loadSprite("backdrop", "sprites/backdrop.png"),
			ctx.loadSprite("backdrop2", "sprites/backdrop2.png"),
			ctx.loadSprite("snowparts", "sprites/snowparts.png"),
			ctx.loadSprite("backclouds", "sprites/backclouds.png"),
			ctx.loadSprite("topclouds", "sprites/topclouds.png"),
			ctx.loadSprite("dirt", "sprites/dirt.png"),
			ctx.loadSprite("bush", "sprites/bush.png"),
			ctx.loadSprite("splat", "sprites/splat.png"),
			ctx.loadSprite("markyhappy", "sprites/markyhappy.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("evilsmile", "sprites/evilsmile.png"),
			ctx.loadSprite("marky", "sprites/marky.png", {
				sliceX: 13,
				sliceY: 1,
				anims: {
					"idle": {
						from: 0,
						to: 3,
						loop: true,
						pingpong: true,
						speed: 5,
					},
					"squish": {
						from: 8,
						to: 7,
					},
					"squash": {
						from: 5,
						to: 6,
					},
					"walk": {
						from: 9,
						to: 10,
						loop: true,
					},
				},
			}),

			ctx.loadMusic("music", "sounds/music.mp3"),
			ctx.loadSound("stomp", "sounds/stomp.wav"),
			ctx.loadSound("crawl", "sounds/crawl.ogg"),
			ctx.loadSharedSound("squash", "squash.mp3"),
			ctx.loadSharedSound("confetti", "confetti.mp3"),
		]);
	},
	start(ctx) {
		ctx.playMusic("music", { speed: ctx.speed });

		const clampedSpeed = ctx.clamp(ctx.speed, 1, 1.5);
		const isSnow = ctx.chance(0.25);

		ctx.setGravity(1400);

		// account for weird camera borders when shaking
		ctx.add([
			ctx.rect(900, 700),
			ctx.color(141, 183, 255),
			ctx.pos(ctx.center()),
			ctx.anchor("center"),
		]);

		ctx.add([
			ctx.sprite(isSnow ? "backdrop2" : "backdrop"),
			ctx.opacity(0.75),
			ctx.pos(ctx.center().x, ctx.center().y - 30),
			ctx.anchor("center"),
		]);

		if (isSnow) {
			const snowparts = ctx.add([
				ctx.sprite("snowparts"),
				ctx.z(0),
				ctx.pos(ctx.center().add(0, 50)),
				ctx.anchor("center"),
				{
					update() {
						snowparts.pos.y += ctx.dt() * 2;
					},
				},
			]);
		}

		let enemyTime = 1.5;
		let randomTimeStart = ctx.rand(1, 5);

		const crawlSound = ctx.playSound("crawl", { loop: true, paused: true, detune: ctx.rand(0, 50) });
		const floor = ctx.add([
			ctx.sprite("floor"),
			ctx.pos(ctx.center().x + ctx.rand(-10, -20), ctx.height() - 30),
			ctx.anchor("center"),
			ctx.body({ isStatic: true }),
			ctx.area({ scale: ctx.vec2(10, 1) }),
		]);
		floor.gravityScale = 0;

		const timer = ctx.add([ctx.timer()]);

		const backclouds = ctx.add([
			ctx.sprite("backclouds"),
			ctx.pos(ctx.center().sub(0, 100)),
			ctx.anchor("center"),
			{
				update() {
					backclouds.pos.y = ctx.center().y - 70 - ctx.wave(-5, 5, randomTimeStart * 2 * ctx.speed);
				},
			},
		]);

		const marky = ctx.add([
			ctx.sprite("marky", { anim: "idle" }),
			ctx.area({ scale: ctx.vec2(0.5, 0.75), offset: ctx.vec2(0, -3) }),
			ctx.anchor("center"),
			ctx.body({ gravityScale: 1.5 }),
			ctx.z(0),
			ctx.pos(ctx.center().x + ctx.rand(-400, 400), floor.pos.y - 60),
			{
				adjusting: false,
			},
		]);

		const limb = ctx.add([
			ctx.sprite(ctx.chance(0.5) ? "punch" : "foot"),
			ctx.pos(),
			ctx.area({ scale: ctx.vec2(0.5, 1) }),
			ctx.anchor("bot"),
			ctx.pos(ctx.center().add(ctx.rand(-100, 100), 0)),
			ctx.z(1),
			"foot",
		]);
		const limbScale = limb.sprite == "foot" ? ctx.vec2(0.5) : ctx.vec2(0.75, 1);
		limb.area.offset = limb.sprite == "foot" ? ctx.vec2(50, 0) : ctx.vec2(0);

		const SPEED = 450 * clampedSpeed;
		let mov = ctx.vec2(0);
		let lerpMov = ctx.vec2(0);
		let maxOvershoot = 100;
		let attacking = true;
		let canMove = true;

		marky.onUpdate(() => {
			randomTimeStart += ctx.dt();

			// attack pattern
			if (attacking) {
				let targetX = marky.pos.x - mov.x;

				// add an overshoot that changes (will be reduced every stomp)
				targetX += ctx.wave(
					-maxOvershoot,
					maxOvershoot,
					randomTimeStart * ctx.speed,
				);

				limb.pos.x = ctx.lerp(
					limb.pos.x,
					targetX,
					0.05 * ctx.speed,
				);
			}
			else {
				limb.pos.y = ctx.lerp(limb.pos.y, -100, 0.5 * ctx.speed);
			}

			if (marky.adjusting || !marky.isGrounded()) limb.area.scale = ctx.vec2(0);
			else limb.area.scale = limbScale;

			// mark
			if (ctx.getResult() != undefined || !canMove) return;
			const walking = ctx.isButtonDown("left") || ctx.isButtonDown("right");

			if (marky.isGrounded() && marky.adjusting == false) {
				if (walking && marky.getCurAnim()?.name != "walk") marky.play("walk");
				else if (!walking && marky.getCurAnim()?.name != "idle" && marky.isGrounded()) marky.play("idle");
			}

			crawlSound.paused = !(walking && marky.isGrounded() && ctx.getResult() == undefined);
			marky.flipX = ctx.isButtonDown("left");
			mov.x = ctx.isButtonDown("left") ? -1 : ctx.isButtonDown("right") ? 1 : 0;
			lerpMov = ctx.lerp(lerpMov, mov, 0.5);
			marky.move(lerpMov.scale(SPEED));
			marky.pos.x = ctx.clamp(marky.pos.x, 20, ctx.width() - 20);
		});

		const topclouds = ctx.add([
			ctx.sprite("topclouds"),
			ctx.pos(ctx.center().sub(0, 90)),
			ctx.anchor("center"),
			ctx.z(2),
			{
				update() {
					topclouds.pos.y = ctx.center().y - 90 - ctx.wave(-5, 5, randomTimeStart * clampedSpeed);
				},
			},
		]);

		const sun = ctx.add([
			ctx.sprite("@sun"),
			ctx.pos(700, 100),
			ctx.scale(1.5),
			ctx.rotate(0),
			ctx.opacity(0.75),
			ctx.anchor("center"),
			{
				update() {
					sun.scale = ctx.vec2(ctx.wave(1.5, 1.75, randomTimeStart));
					sun.angle = ctx.wave(-10, 10, randomTimeStart);
				},
			},
		]);

		function jump() {
			marky.play("squish");
			marky.jump(800);
			const ground = marky.onGround(() => {
				ground.cancel();
				marky.adjusting = true;
				marky.play("squash");
				ctx.wait(0.1, () => {
					marky.adjusting = false;
				});
			});
		}

		function stomp() {
			const highLimb = limb.pos.y;

			// tells you when they're about to hit
			ctx.tween(limb.pos.y, limb.pos.y - 100, 0.5 / ctx.speed, (p) => limb.pos.y = p, ctx.easings.easeOutExpo).onEnd(() => {
				ctx.tween(limb.pos.y, ctx.height() - 40, 0.1 / ctx.speed, (p) => limb.pos.y = p, ctx.easings.easeOutExpo).onEnd(() => {
					if (marky.isVisuallyColliding(limb)) {
						crawlSound.stop();
						ctx.setResult("lose");
						marky.destroy();
						ctx.add([
							ctx.sprite("splat"),
							ctx.pos(marky.pos.add(0, 20)),
							ctx.anchor("center"),
						]);

						// bubble
						const bubble = ctx.add([
							ctx.sprite("evilsmile", { flipX: limb.pos.x < ctx.center().x ? true : false }),
							ctx.pos(limb.pos.x < ctx.center().x ? limb.pos.x + 150 : limb.pos.x - 150, 150),
							ctx.anchor("center"),
							ctx.opacity(0),
							ctx.z(999),
						]);
						ctx.tween(0, 1, 0.35 / ctx.speed, (p) => bubble.opacity = p);

						ctx.playSound("squash");
						// lift limb
						ctx.wait(0.5 / ctx.speed, () => {
							ctx.tween(limb.pos.y, limb.pos.y - 150, 0.5 / ctx.speed, (p) => limb.pos.y = p, ctx.easings.easeOutExpo);
						});
						ctx.wait(1.5 / ctx.speed, () => ctx.finishGame());
					}

					ctx.playSound("stomp");
					ctx.shake(ctx.rand(13, 15));
					if (ctx.getResult() == undefined) {
						ctx.tween(limb.pos.y, highLimb, 0.35 / ctx.speed, (p) => limb.pos.y = p, ctx.easings.easeOutExpo);
						if (marky.isGrounded()) jump();
					}

					const particleSpeed = ctx.vec2(0, 500).scale(ctx.speed);
					const dirtData = ctx.getSprite("dirt")?.data?.frames[0] as Frame;
					const splatter = ctx.add([
						ctx.pos(limb.pos),
						ctx.particles({
							max: 20,
							speed: [particleSpeed.x, particleSpeed.y],
							acceleration: [particleSpeed.scale(2), particleSpeed.scale(2)],
							lifeTime: [2, 4],
							colors: [ctx.mulfok.GREEN, ctx.mulfok.BROWN],
							opacities: [1.0, 0.0],
							angle: [0, 0],
							texture: dirtData.tex,
							quads: [dirtData.q],
						}, {
							lifetime: 1,
							rate: 0,
							direction: -90,
							spread: 60,
							position: ctx.vec2(),
						}),
					]);

					splatter.emit(ctx.randi(15, 25));
					splatter.onEnd(() => splatter.destroy());
				});
			});

			// max overshoot
			maxOvershoot -= 10;
		}

		timer.wait(0.75 / ctx.speed, () => {
			let enemyTimeLimit = enemyTime;
			ctx.add([]).onUpdate(() => {
				enemyTime += ctx.dt();

				if (enemyTime > enemyTimeLimit) {
					enemyTimeLimit = ctx.rand(1.7, 2.1) / ctx.speed;
					enemyTime = 0;

					if (marky.isGrounded() && ctx.timeLeft() > 0 && ctx.getResult() == undefined) {
						stomp();
					}
				}
			});
		});

		ctx.onTimeout(() => {
			if (ctx.getResult() != undefined) return;
			ctx.setResult("win");
			canMove = false;

			function grounding() {
				marky.gravityScale = 0;
				marky.stop();
				marky.frame = 0;
				marky.pos = marky.pos.add(0, -5);
				ctx.tween(ctx.getCamScale(), ctx.vec2(4), 0.35 / ctx.speed, (p) => ctx.setCamScale(p), ctx.easings.easeOutQuint);
				ctx.tween(ctx.getCamPos(), marky.pos, 0.35 / ctx.speed, (p) => ctx.setCamPos(p.add(0, 50)), ctx.easings.easeOutQuint);

				ctx.wait(0.25 / ctx.speed, () => {
					marky.frame = 11;
					marky.gravityScale = 0;

					ctx.wait(0.25 / ctx.speed, () => {
						marky.frame = 12;
						ctx.addConfetti({ pos: marky.pos.add(0, 50) });
						ctx.playSound("confetti", { speed: ctx.speed });
						ctx.wait(0.75 / ctx.speed, () => {
							ctx.finishGame();
						});
					});
				});
			}

			if (marky.isGrounded()) grounding();
			else marky.onGround(() => grounding());
		});
	},
});
