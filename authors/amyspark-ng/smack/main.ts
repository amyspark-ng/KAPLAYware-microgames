import { Frame, SpriteCurAnim } from "kaplay";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "smack",
	displayName: "SMACK!",
	description: "Aw that darn TV not working again!! Hit it by moving your mouse into it several times until it grabs the signal again... I knew one for $10 was too good...",
	credits: "Music by DevkyRD",
	bgColor: [31, 16, 42],
	input: "mouse",
	hideCursor: true,
	gachaProbability: 30,
	urlPrefix: "authors/amyspark-ng/smack/",
	duration: 8,
	iconUrl: "sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("hand", "sprites/hand.png"),
			ctx.loadSprite("handback", "sprites/handback.png"),
			ctx.loadSprite("tv", "sprites/tv.png"),
			ctx.loadSprite("antenna", "sprites/antenna.png"),
			ctx.loadSprite("brokenantenna", "sprites/brokenantenna.png"),
			ctx.loadSprite("clock", "sprites/clock.png"),
			ctx.loadSprite("plant", "sprites/plant.png"),
			ctx.loadSprite("popcorn", "sprites/popcorn.png"),
			ctx.loadSprite("singlepopcorn", "sprites/singlepopcorn.png"),
			ctx.loadSprite("screen", "sprites/screen.png", {
				"sliceX": 4,
				"sliceY": 3,
				"anims": {
					"nosignal": 0,
					"broken": 1,
					"whitestatic": { "from": 2, "to": 3, "loop": true, "speed": 10 },
					"blackstatic": { "from": 4, "to": 5, "loop": true, "speed": 10 },
					"news": { "from": 6, "to": 7, "loop": true, "speed": 10 },
					"sports": { "from": 8, "to": 9, "loop": true, "speed": 10 },
					"advertisement": { "from": 10, "to": 11, "loop": true, "speed": 10 },
				},
			}),
			ctx.loadSharedSprite("dirt", "dirt.png"),

			ctx.loadSound("static", "sounds/static.ogg"),
			ctx.loadSound("tvsound", "sounds/tvsound.mp3"),
			ctx.loadSound("nosignal", "sounds/nosignal.ogg"),
			ctx.loadSharedSound("box", "box.ogg"),
			ctx.loadSharedSound("phonetalking", "phonetalking.ogg"),
			ctx.loadSharedSound("crunch", "crunch.mp3"),
			ctx.loadSharedSound("smallslide", "smallslide.ogg"),
			ctx.loadSharedSound("aww", "aww.ogg"),
			ctx.loadSharedSound("smallthrow", "smallthrow.ogg"),
			ctx.loadSharedSound("bigglassbreaking", "bigglassbreaking.ogg"),
		]);
	},
	start(ctx) {
		ctx.setGravity(1600);
		const timesPlayed = ctx.getRoundData() ?? 1;
		const neededHits = Math.round((timesPlayed + 3 / ctx.speed) + ctx.rand(0, 1.6));
		let hits = 0;

		const staticSound = ctx.playSound("static", { loop: true });

		const finishGame = () => {
			ctx.setRoundData(timesPlayed + 1);
			ctx.finishGame();
		};

		ctx.add([
			ctx.sprite("background"),
			ctx.pos(ctx.center()),
			ctx.anchor("center"),
		]);

		const hand = ctx.add([
			ctx.sprite("hand"),
			ctx.anchor("left"),
			ctx.pos(),
			ctx.scale(),
			ctx.z(2),
			ctx.area({ scale: ctx.vec2(0.5, 0.8), offset: ctx.vec2(50, 0), isSensor: true }),
		]);
		hand.add([ctx.sprite("handback"), ctx.z(0), ctx.pos(20, -90)]);

		const clock = ctx.add([
			ctx.sprite("clock"),
			ctx.pos(650, 25),
			ctx.anchor("top"),
			ctx.rotate(0),
			ctx.z(1),
			{
				update(this: typeof clock) {
					this.angle = ctx.lerp(this.angle, 0, 0.05);
				},
			},
		]);

		ctx.add([
			ctx.sprite("plant"),
			ctx.pos(600, 310),
		]);

		const tv = ctx.add([
			ctx.sprite("tv"),
			ctx.pos(60, 350),
			ctx.anchor("left"),
			ctx.z(1),
			ctx.area({ scale: ctx.vec2(1.1, 1), offset: ctx.vec2(-60, 0), isSensor: true }),
			"tv",
		]);

		const screenObj = tv.add([
			ctx.sprite("screen", { anim: (ctx.rand(0, 1) > 0.5) ? "whitestatic" : "blackstatic" }),
			ctx.anchor("center"),
			ctx.pos(225, 0),
			ctx.z(1),
		]);

		const leftAntenna = tv.add([
			ctx.sprite("brokenantenna"),
			ctx.pos(200, -200),
			ctx.anchor("bot"),
			ctx.rotate(-45),
			ctx.z(0),
		]);

		const rightAntenna = tv.add([
			ctx.sprite("brokenantenna", { flipX: false }),
			ctx.pos(260, -200),
			ctx.anchor("bot"),
			ctx.rotate(45),
			ctx.z(0),
		]);

		tv.onUpdate(() => {
			leftAntenna.angle = ctx.lerp(leftAntenna.angle, -45, 0.1);
			rightAntenna.angle = ctx.lerp(rightAntenna.angle, 45, 0.1);
		});

		hand.onUpdate(() => {
			if (ctx.getResult() == undefined) {
				hand.pos.y = ctx.mousePos().y;
				if (tv.isHovering()) {
					hand.pos.x = ctx.lerp(hand.pos.x, ctx.clamp(ctx.mousePos().x - 48, 470, ctx.width()), 0.5);
				}
				else hand.pos.x = ctx.mousePos().x - 48;
			}
		});

		tv.onHover(() => {
			if (ctx.getResult() != undefined) return;
			const deltaNeeded = timesPlayed < 2 ? -50 : -65;
			if (ctx.mouseDeltaPos().x < deltaNeeded) {
				hits++;
				ctx.shake(hits);
				ctx.playSound("box", { speed: 2, detune: ctx.rand(-100) + 25 * hits });
				leftAntenna.angle += ctx.rand(-30, 30);
				rightAntenna.angle += ctx.rand(-30, 30);
				clock.angle = ctx.rand(45, 55) * ctx.choose([-1, 1]);
				staticSound.volume += 0.5 * hits;
				staticSound.speed = ctx.speed + 0.1 * hits;
				if ((screenObj.getCurAnim() as SpriteCurAnim).name == "whitestatic") screenObj.play("blackstatic");
				else screenObj.play("whitestatic");

				if (hits >= neededHits) {
					ctx.setResult("win");
					leftAntenna.sprite = "antenna";
					rightAntenna.sprite = "antenna";
					screenObj.play(ctx.choose(["news", "sports", "advertisement"]));
					staticSound.stop();
					ctx.playSound("tvsound", { detune: ctx.rand(-200, 200), volume: 2 });
					ctx.playSound("phonetalking", { detune: ctx.rand(-100, 0), speed: ctx.speed / 1.5 });
					const popthing = ctx.add([
						ctx.sprite("popcorn"),
						ctx.pos(ctx.center().x, ctx.height() + 300),
						ctx.anchor("bot"),
						ctx.z(3),
					]);

					ctx.wait(0.5 / ctx.speed, () => {
						ctx.playSound("smallslide", { speed: ctx.speed });
						ctx.tween(hand.pos.y, ctx.height() + 50, 0.65 / ctx.speed, (p) => hand.pos.y = p, ctx.easings.easeOutQuint);
						ctx.tween(popthing.pos.y, ctx.height(), 0.45 / ctx.speed, (p) => popthing.pos.y = p, ctx.easings.easeOutQuint).onEnd(() => {
							const popcorn = ctx.add([
								ctx.sprite("singlepopcorn"),
								ctx.pos(ctx.center().x, ctx.center().y + 100),
								ctx.anchor("center"),
								ctx.area(),
								ctx.body(),
								ctx.z(2),
								ctx.rotate(),
							]);

							let spin = 300;
							popcorn.jump(800);
							ctx.playSound("smallthrow", { volume: 1.5 });

							popcorn.vel.x = ctx.rand(-1, 1) * 60;
							popcorn.onUpdate(() => {
								spin *= 1 - 0.3 * ctx.dt(); // slow air drag on the rotation
								popcorn.angle += spin * ctx.dt();
							});

							ctx.wait(0.75, () => {
								popcorn.destroy();
								ctx.playSound("crunch", { detune: ctx.rand(-50, 50) });

								const particleSpeed = ctx.vec2(0, 500).scale(ctx.speed);
								const dirtData = ctx.getSprite("dirt")?.data?.frames[0] as Frame;
								const splatter = ctx.add([
									ctx.z(2),
									ctx.pos(popcorn.pos),
									ctx.particles({
										max: 20,
										speed: [particleSpeed.x, particleSpeed.y],
										acceleration: [particleSpeed.scale(2), particleSpeed.scale(2)],
										lifeTime: [2, 4],
										colors: [ctx.Color.fromHex("#fcefc9")],
										opacities: [1.0],
										scales: [1.1],
										angle: [90, 0],
										texture: dirtData.tex,
										quads: [dirtData.q],
									}, {
										lifetime: 1,
										rate: 0,
										direction: -90,
										spread: 30,
										position: ctx.vec2(),
									}),
								]);
								splatter.emit(ctx.randi(15, 25));
								splatter.onEnd(() => splatter.destroy());

								ctx.wait(0.6 / ctx.speed, () => {
									finishGame();
								});
							});
						});
					});
				}
			}
		});

		ctx.onTimeout(() => {
			if (ctx.getResult() != undefined) return;
			ctx.setResult("lose");
			screenObj.play("nosignal");
			ctx.playSound("nosignal", { volume: 0.5, loop: true });
			ctx.playSound("aww");
			ctx.wait(0.5 / ctx.speed, () => {
				ctx.tween(hand.scale, ctx.vec2(1.35), 0.35 / ctx.speed, (p) => hand.scale = p, ctx.easings.easeOutQuint);
				ctx.tween(hand.pos.x, hand.pos.x + 150, 0.35 / ctx.speed, (p) => hand.pos.x = p, ctx.easings.easeOutQuint).onEnd(() => {
					ctx.tween(hand.pos.x, 450, 0.05 / ctx.speed, (p) => hand.pos.x = p, ctx.easings.easeOutCirc).onEnd(() => {
						ctx.shake(neededHits + 2);
						ctx.playSound("box", { volume: 2 });
						screenObj.play("broken");
						ctx.playSound("bigglassbreaking", { speed: ctx.speed, volume: 0.75 });

						ctx.wait(1.5 / ctx.speed, () => {
							finishGame();
						});
					});
				});
			});
		});
	},
});
