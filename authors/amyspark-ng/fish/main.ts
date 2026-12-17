import { TweenController, Vec2 } from "kaplay";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	displayName: "FISH!",
	description:
		"Mark is on his usual morning fishing session, help him to grab the fishes by dragging them with your mouse to the boat while avoiding the bombs, do it quick before they all swim away!",
	credits: "Music: DevkyRD",
	gachaProbability: 30,
	authorId: "amyspark-ng",
	id: "fish",
	bgColor: [141, 183, 255],
	duration: 8,
	input: "mouse",
	urlPrefix: "authors/amyspark-ng/fish/",
	hideCursor: true,
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),
	async load(ctx) {
		return Promise.all([
			ctx.loadCrew("sprite", "cloud"),
			ctx.loadCrew("sprite", "sun"),
			ctx.loadCrew("sprite", "sukomi"),
			ctx.loadCrew("sprite", "bobo"),

			ctx.loadSprite("boatbehind", "sprites/boatbehind.png"),
			ctx.loadSprite("boatfront", "sprites/boatfront.png"),
			ctx.loadSprite("bobber", "sprites/bobber.png"),
			ctx.loadSprite("island", "sprites/island.png"),
			ctx.loadSprite("marinebomb", "sprites/marinebomb.png"),
			ctx.loadSprite("mark", "sprites/mark.png"),
			ctx.loadSprite("marksad", "sprites/marksad.png"),
			ctx.loadSprite("minibomb", "sprites/minibomb.png"),
			ctx.loadSprite("newspaper", "sprites/newspaper.png"),
			ctx.loadSprite("rain", "sprites/rain.png"),
			ctx.loadSprite("sadbg", "sprites/sadbg.png"),
			ctx.loadSprite("sandground", "sprites/sandground.png"),
			ctx.loadSprite("water", "sprites/water.png"),

			ctx.loadSpriteAtlas("sprites/fishes.png", {
				"fish1": {
					"x": 0,
					"y": 0,
					"width": 48,
					"height": 32,
				},
				"fish2": {
					"x": 48,
					"y": 0,
					"width": 80,
					"height": 64,
				},
				"fish3": {
					"x": 128,
					"y": 0,
					"width": 160,
					"height": 80,
				},
				"fish4": {
					"x": 288,
					"y": 0,
					"width": 128,
					"height": 64,
				},
				"fish5": {
					"x": 416,
					"y": 0,
					"width": 128,
					"height": 80,
				},
			}),

			ctx.loadSpriteAtlas("sprites/bodies.png", {
				"body1": {
					"x": 0,
					"y": 0,
					"width": 224,
					"height": 176,
				},
				"body2": {
					"x": 0,
					"y": 176,
					"width": 160,
					"height": 176,
				},
				"body3": {
					"x": 0,
					"y": 352,
					"width": 240,
					"height": 160,
				},
				"body4": {
					"x": 0,
					"y": 512,
					"width": 176,
					"height": 176,
				},
				"body5": {
					"x": 0,
					"y": 688,
					"width": 144,
					"height": 128,
				},
				"body6": {
					"x": 0,
					"y": 816,
					"width": 112,
					"height": 160,
				},
			}),

			ctx.loadSharedSprite("explosion", "explosion.png", {
				sliceX: 17,
				sliceY: 1,
				anims: {
					"a": {
						from: 0,
						to: 16,
					},
				},
			}),

			// sounds
			ctx.loadSound("ambient", "sounds/ambient.ogg"),
			ctx.loadSound("fish", "sounds/fish.ogg"),
			ctx.loadSound("fishescaping", "sounds/fishescaping.ogg"),
			ctx.loadSound("news", "sounds/news.ogg"),
			ctx.loadSound("rain", "sounds/rain.ogg"),
			ctx.loadSound("thunder", "sounds/thunder.ogg"),
			ctx.loadSound("trapfish", "sounds/trapfish.ogg"),
			ctx.loadSound("fishboat", "sounds/fishboat.ogg"),
			ctx.loadSound("rod", "sounds/rod.ogg"),

			ctx.loadSharedSound("explode", "explodedr.mp3"),
		]);
	},
	start(ctx) {
		function getAngleToTarget(objectPos: Vec2, targetPos: Vec2) {
			const dx = targetPos.x - objectPos.x;
			const dy = targetPos.y - objectPos.y;

			return Math.atan2(dy, dx) * (180 / Math.PI);
		}

		function finishGame() {
			ctx.finishGame();
			ctx.setRoundData(ctx.getRoundData() ?? 0);
		}

		// cool easter egg
		ctx.setBombSprite("minibomb");

		const bgRect = ctx.add([ctx.rect(850, 650), ctx.color(141, 183, 255), ctx.anchor("center"), ctx.pos(ctx.center())]);
		ctx.add([ctx.sprite("sandground"), ctx.pos(ctx.center()), ctx.anchor("center")]);
		ctx.add([ctx.sprite("island")]);
		const water = ctx.add([ctx.sprite("water"), ctx.anchor("center"), ctx.pos(ctx.center()), ctx.z(4), {
			speed: ctx.rand(1, 1.5),

			update(this: typeof water) {
				this.pos.y = ctx.center().y + ctx.wave(-2, 5, ctx.time() * this.speed);
			},
		}]);
		let fishCaught = false;

		ctx.playSound("ambient", { detune: ctx.rand(-50, 50), seek: ctx.rand(0, 8), loop: true });

		// sun and clouds
		const sun = ctx.add([
			ctx.sprite("@sun"),
			ctx.pos(700, 70),
			ctx.anchor("center"),
			ctx.rotate(0),
			ctx.opacity(0.8),
			ctx.scale(2),
			{
				update(this: typeof sun) {
					this.scale = ctx.vec2(ctx.wave(1.9, 2.1, ctx.time()));
					this.angle += ctx.dt();
				},
			},
		]);

		for (let i = 0; i < ctx.randi(1, 2); i++) {
			const baseY = ctx.rand(70, 90);
			const speed = ctx.randi(0.5, 1.5);
			const cloud = ctx.add([
				ctx.sprite("@cloud", { flipX: Math.random() < 0.5 }),
				ctx.pos(ctx.rand(10, 600), 70),
				ctx.anchor("center"),
				ctx.opacity(ctx.rand(0.6, 0.8)),
				ctx.scale(ctx.rand(0.5, 2)),
				{
					update(this: typeof cloud) {
						this.pos.y = baseY + ctx.wave(-10, 10, ctx.time());
					},
				},
			]);
		}

		// boat stuff
		const boat = ctx.add([
			ctx.rect(280, 40, { fill: false }),
			ctx.pos(ctx.center().x + ((ctx.getRoundData() ?? 0) > 2 ? ctx.rand(-100, 100) : 0), ctx.center().y - 65),
			ctx.anchor("center"),
			ctx.rotate(0),
			ctx.area(),
			{
				bop: 0,
				update(this: typeof boat) {
					this.angle = ctx.lerp(this.angle, ctx.wave(-1.5, 1.5, ctx.time()), 0.05);
					this.bop = ctx.lerp(this.bop, 0, 0.05);
					const yPos = ctx.center().y - 90 + ctx.wave(10, 10, ctx.time()) + this.bop;
					this.pos.y = ctx.lerp(this.pos.y, yPos, 0.5);
				},
			},
		]);

		const boatBehind = boat.add([
			ctx.sprite("boatbehind"),
			ctx.anchor("center"),
			ctx.z(1),
		]);

		const boatfront = boat.add([
			ctx.sprite("boatfront"),
			ctx.anchor("center"),
			ctx.z(2),
		]);

		const mark = boat.add([
			ctx.sprite("mark"),
			ctx.anchor("center"),
			ctx.pos(110, -45),
			ctx.z(1),
		]);

		function startRaining() {
			ctx.wait(0.25 / ctx.speed, () => {
				ctx.wait(0.5 / ctx.speed, () => {
					ctx.playSound("thunder");
					const oldColor = bgRect.color.clone();
					ctx.tween(bgRect.color.lerp(ctx.WHITE, 0.5), oldColor, 0.5 / ctx.speed, (p) => bgRect.color = p);
				});

				ctx.playSound("rain", { loop: true });
				const sadbg = ctx.add([
					ctx.sprite("sadbg"),
					ctx.opacity(0),
					ctx.anchor("center"),
					ctx.pos(ctx.center()),
					ctx.z(5),
				]);
				ctx.tween(sadbg.opacity, 1, 0.25 / ctx.speed, (p) => sadbg.opacity = p);

				// do rain
				const rain1 = ctx.add([
					ctx.sprite("rain"),
					ctx.pos(ctx.center().sub(0, ctx.height())),
					ctx.anchor("bot"),
					ctx.z(4),
				]);

				const rain2 = ctx.add([
					ctx.sprite("rain"),
					ctx.pos(ctx.center().x, ctx.center().y + ctx.height() / 2),
					ctx.anchor("bot"),
					ctx.z(4),
				]);

				let rainOffset = 0;
				rain2.onUpdate(() => {
					rainOffset = (rainOffset + 1500 * ctx.dt()) % ctx.height();

					rain2.pos.y = rainOffset + ctx.height();
					rain1.pos.y = rainOffset;
				});
			});
		}

		let bobberPos = ctx.mousePos();
		let lineStart = boat.pos.add(160, -75);
		const drawEv = ctx.add([ctx.z(2)]).onDraw(() => {
			lineStart = ctx.lerp(lineStart, boat.pos.add(160, -75), 0.5);
			bobberPos = ctx.lerp(bobberPos, ctx.mousePos(), 0.5);

			ctx.drawLine({
				p1: lineStart,
				p2: bobberPos,
				color: ctx.mulfok.VOID_VIOLET,
				width: 3,
			});

			ctx.drawSprite({
				sprite: "bobber",
				pos: bobberPos,
				anchor: "center",
			});
		});

		// decorations
		const BODIES = ["body1", "body2", "body3", "body4", "body5", "body6"];
		for (let i = 0; i < ctx.randi(2, 3); i++) {
			const name = ctx.choose(BODIES);
			BODIES.splice(BODIES.indexOf(name), 1);
			const body = ctx.add([
				ctx.sprite(name),
				ctx.anchor("center"),
				ctx.scale(),
				ctx.pos(ctx.center()),
			]);

			if (i == 0) {
				body.pos.x = ctx.width() / 4 + 25 + ctx.rand(-25, 25);
			}
			else {
				body.pos.x = (ctx.width() / 4 * 3) + 50 + ctx.rand(-25, 25);
			}

			body.pos.y = ctx.height() - 100 + ctx.rand(-50, 25);
		}

		// fishes
		const FISH_AMOUNT = ctx.randi(3, 5) + (ctx.getRoundData() > 2 ? ctx.randi(1, 2) : 0) + (ctx.speed > 1.3 ? -1 : 0);
		const FISHES = ["fish1", "fish2", "fish3", "fish4", "fish5", "@bobo", "@sukomi"];
		for (let i = 0; i < FISH_AMOUNT; i++) {
			const fishName = i == 0 ? "@bobo" : ctx.choose(FISHES);
			FISHES.splice(FISHES.indexOf(fishName), 1);
			const fishy = ctx.add([
				ctx.sprite(fishName),
				ctx.anchor("center"),
				ctx.scale(),
				ctx.area({ scale: ctx.vec2(1.1) }),
				ctx.pos(ctx.rand(30, ctx.width() - 30), ctx.rand(ctx.center().y + 20, ctx.height() - 30)),
				ctx.rotate(0),
				ctx.z(2),
				"fish",
				{
					caught: false,
				},
			]);

			let swimmingPos = fishy.pos;
			let dropped = false;
			let speed = 0;
			let swimmingTime = 5; // makes it so fish start swimming
			let movTween: TweenController = null as unknown as TweenController;
			const updateEV = fishy.onUpdate(() => {
				if (ctx.getResult()) {
					updateEV.cancel();
					movTween.cancel();
				}

				if (fishy.caught) {
					fishy.scale.x = ctx.lerp(fishy.scale.x, 1, 0.5);
					const angle = getAngleToTarget(fishy.pos, boat.pos);
					fishy.angle = ctx.lerp(fishy.angle, angle, 0.5);
					fishy.pos = ctx.mousePos();

					if (fishy.pos.y < ctx.center().y - 70 && !boat.isHovering()) {
						fishy.caught = false;
						fishCaught = fishy.caught;
						dropped = true;
						ctx.playSound("fish", { detune: ctx.rand(-50, 50) });
						speed = 0;
						swimmingPos = ctx.vec2(ctx.rand(20, ctx.width() - 30), ctx.rand(ctx.center().y - 80, ctx.height() - 30));
					}
					else if (boat.isHovering()) {
						// add fishe to boat
						fishy.destroy();
						boat.bop = 15;
						boat.angle += 5;
						fishCaught = false;
						ctx.playSound("fishboat", { detune: ctx.rand(-50, 50) });
						const trappedFish = boat.add([
							ctx.sprite(fishy.sprite),
							ctx.z(1),
							ctx.pos(-100, -40),
							"fish",
						]);

						if (fishy.sprite == "@bobo") {
							trappedFish.pos = ctx.vec2(45, -100);
						}

						if (ctx.get("fish").length == 0) {
							ctx.setResult("win");
							// ctx.wait(0.5 / ctx.speed, () => {
							const newspaper = ctx.add([
								ctx.sprite("newspaper"),
								ctx.pos(ctx.center().sub(800, 0)),
								ctx.anchor("center"),
								ctx.rotate(ctx.rand(-2, -4)),
								ctx.z(4),
								{
									draw(this: typeof newspaper) {
										ctx.drawRect({
											width: this.width,
											height: this.height,
											fill: false,
											anchor: "center",
											outline: {
												width: 4,
												color: ctx.mulfok.VOID_VIOLET,
											},
										});
									},
								},
							]);

							let newpaperspeed = 2000 * ctx.speed;
							ctx.playSound("news", { detune: ctx.rand(-50, 50), speed: ctx.speed });
							ctx.wait(0.3 / ctx.speed, () => {
								ctx.tween(newpaperspeed, 25, 0.5 / ctx.speed, (p) => newpaperspeed = p, ctx.easings.easeOutQuint);
								ctx.wait(1.75 / ctx.speed, () => {
									finishGame();
								});
							});
							newspaper.onUpdate(() => {
								newspaper.moveTo(ctx.vec2(ctx.width(), ctx.center().y), newpaperspeed);
							});
						}
					}
				}
				else {
					const angle = getAngleToTarget(fishy.pos, swimmingPos);
					fishy.angle = ctx.lerp(fishy.angle, angle, 0.25);
					fishy.moveTo(swimmingPos, speed);

					if (dropped) {
						speed = ctx.lerp(speed, 600, 0.05);
						// if got to position, go to natural swimming
						if (fishy.pos.dist(swimmingPos) < 1) {
							dropped = false;
							speed = 0;
						}
					}
					else {
						if (fishy.pos.dist(swimmingPos) > 1) {
							speed = ctx.lerp(speed, 200, 0.05);
						}
						else speed = ctx.lerp(speed, 0, 0.05);
						swimmingTime += ctx.dt();

						if (swimmingTime > ctx.rand(3, 4)) {
							swimmingTime = 0;
							swimmingPos = ctx.vec2(ctx.rand(30, ctx.width() - 30), ctx.rand(ctx.center().y - 60, ctx.height() - 30));
							movTween = ctx.tween(speed, 10, 0.25, (p) => speed = p, ctx.easings.easeOutCirc);
						}
					}
				}
			});

			fishy.onButtonPress("click", () => {
				if (ctx.getResult()) return;
				if (!fishy.isHovering()) {
					bobberPos.y += 10;
					ctx.playSound("rod", { speed: 2, detune: -999, volume: 0.5 });
				}
				else {
					// get all caught fishes in case
					ctx.get("fish").filter((fish) => fish.caught).forEach((fish) => fish.caught = false);
					fishy.caught = true;
					ctx.playSound("trapfish", { detune: ctx.rand(-50, 50) });
					ctx.tween(2, 1, 0.35, (p) => fishy.scale = ctx.vec2(p), ctx.easings.easeOutQuint);
					fishCaught = fishy.caught;

					const releaseEv = fishy.onButtonRelease("click", () => {
						releaseEv.cancel();
						fishy.caught = false;
						fishCaught = fishy.caught;
						dropped = true;
					});
				}
			});
		}

		// bombs
		const prohibitedBombPositions = [] as Vec2[];
		const MIN_RADIUS = 140; // no other position can be inside this radius
		const MAX_ATTEMPTS = 100;
		function isValid(candidate: Vec2) {
			for (const pos of prohibitedBombPositions) {
				const dx = candidate.x - pos.x;
				const dy = candidate.y - pos.y;
				if (dx * dx + dy * dy < MIN_RADIUS * MIN_RADIUS) {
					return false;
				}
			}
			return true;
		}

		function getRandBombPos() {
			for (let i = 0; i < MAX_ATTEMPTS; i++) {
				const candidate = ctx.vec2(ctx.rand(10, ctx.width() - 10), ctx.rand(ctx.center().y - 60, ctx.height() - 20));

				if (isValid(candidate)) {
					prohibitedBombPositions.push(candidate);
					return candidate;
				}
			}

			throw new Error("Could not find valid position");
		}

		// getStoredData would be timesPlayed
		for (let i = 0; i < ctx.randi(3, 5) + ((ctx.getRoundData() ?? 0) / 2); i++) {
			const baseScale = ctx.vec2(ctx.rand(0.7, 1.1));
			const basePos = getRandBombPos();
			const bomb = ctx.add([
				ctx.sprite("marinebomb"),
				ctx.pos(basePos),
				ctx.anchor("center"),
				ctx.scale(baseScale),
				ctx.area({ scale: ctx.vec2(0.765) }),
				ctx.z(3),
				ctx.color(),
			]);

			let hasExploded = false;
			function explode() {
				ctx.setResult("lose");
				hasExploded = true;
				const explosion = ctx.add([ctx.sprite("explosion", { anim: "a", animSpeed: 2 }), ctx.pos(bomb.pos), ctx.anchor("center"), ctx.z(3)]);
				explosion.onAnimEnd(() => explosion.destroy());
				ctx.shake(10);
				ctx.playSound("explode");
				ctx.wait(0.5, () => bomb.destroy());

				// all fishes run
				ctx.playSound("fishescaping", { detune: ctx.rand(-50, 50) });
				ctx.get("fish").forEach((fish) => {
					const side = fish.pos.x < ctx.width() / 2 ? -1 : 1;
					if (side == -1) fish.flipX = true;
					ctx.tween(fish.angle, 0, 0.5 / ctx.speed, (p) => fish.angle = p, ctx.easings.easeOutQuint);
					ctx.wait(0.5 / ctx.speed, () => {
						ctx.tween(fish.pos.x, ctx.center().x + 500 * side, 1.25 / ctx.speed, (p) => fish.pos.x = p, ctx.easings.easeOutQuint);
					});
				});

				ctx.wait(0.5 / ctx.speed, () => {
					mark.sprite = "marksad";
				});

				ctx.wait(1.5 / ctx.speed, () => {
					startRaining();
					ctx.wait(2.5 / ctx.speed, () => finishGame());
				});
			}

			// TODO: make the fish just grab on the hook by hovering them
			bomb.onButtonPress("click", () => {
				if (!bomb.isHovering()) return;
				explode();
			});

			const rand = ctx.rand(1, 2);
			const minDistance = ctx.getRoundData() > 2 ? 80 : 70;
			bomb.onUpdate(() => {
				bomb.pos.y = basePos.y + ctx.wave(-5, 5, ctx.time() * rand);

				const dist = ctx.mousePos().dist(bomb.pos);
				// 70 min distance
				// 50 is too close
				if (fishCaught) {
					if (dist < minDistance) {
						const mapped = ctx.map(dist, 50, minDistance, 1, 0);
						bomb.scale = baseScale.lerp(baseScale.add(0.1), mapped);
						bomb.color = ctx.WHITE.lerp(ctx.RED, mapped);
					}
				}

				if (fishCaught && bomb.isHovering() && !hasExploded) {
					explode();
					const caughtFish = ctx.get("fish").find((fish) => fish.caught);
					if (caughtFish) {
						caughtFish.destroy();
						fishCaught = false;
					}
				}
			});
		}

		// sound
		const rodSound = ctx.playSound("rod", { paused: true, loop: true, detune: 0 });
		let bubbleTime = 0;
		ctx.add([]).onUpdate(() => {
			rodSound.paused = !(fishCaught && ctx.isMouseMoved());

			if (fishCaught) {
				rodSound.detune = ctx.lerp(rodSound.detune, ctx.rand(-100, 100), 0.5);
			}

			if (bubbleTime > ctx.rand(3, 4) / ctx.speed) {
				bubbleTime = 0;
				ctx.playSound("fish", { detune: ctx.rand(-50, 50) });
			}
		});

		ctx.onTimeout(() => {
			if (ctx.getResult() == "win") return;

			ctx.setResult("lose");
			// all fishes run
			ctx.playSound("fishescaping", { detune: ctx.rand(-50, 50) });
			ctx.get("fish").forEach((fish) => {
				const side = fish.pos.x < ctx.width() / 2 ? -1 : 1;
				if (side == -1) fish.flipX = true;
				ctx.tween(fish.angle, 0, 0.5 / ctx.speed, (p) => fish.angle = p, ctx.easings.easeOutQuint);
				ctx.wait(0.5 / ctx.speed, () => {
					ctx.tween(fish.pos.x, ctx.center().x + 500 * side, 1.25 / ctx.speed, (p) => fish.pos.x = p, ctx.easings.easeOutQuint);
				});
			});

			ctx.wait(0.5 / ctx.speed, () => {
				mark.sprite = "marksad";
			});

			ctx.wait(1.5 / ctx.speed, () => {
				startRaining();
				ctx.wait(2.5 / ctx.speed, () => finishGame());
			});
		});
	},
});
