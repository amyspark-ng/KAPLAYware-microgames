import { GameObj, SpriteComp, Vec2 } from "kaplay";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	description: "Help bean to collect apples by using the arrow keys to move, don't touch the bad apples or else bean will be poisoned :(",
	credits: "Music: DevkyRD",
	gachaProbability: 30,
	id: "collect",
	bgColor: "6bc96c",
	displayName: "COLLECT!",
	duration: 8,
	input: "arrowkeys",
	hideCursor: true,
	urlPrefix: "authors/amyspark-ng/collect/",
	iconUrl: "sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			ctx.loadCrew("sprite", "bean"),
			ctx.loadCrew("sprite", "beant"),
			ctx.loadCrew("sprite", "apple"),
			ctx.loadCrew("sprite", "skuller"),

			ctx.loadSprite("grass", "sprites/grass.png"),
			ctx.loadSprite("trunk", "sprites/trunk.png"),
			ctx.loadSprite("bush", "sprites/bush.png"),
			ctx.loadSprite("treeflowers", "sprites/treeflowers.png"),
			ctx.loadSprite("flowers", "sprites/flowers.png"),
			ctx.loadSprite("basket", "sprites/basket.png", { sliceX: 3, sliceY: 1 }),

			ctx.loadSharedSprite("badapple", "badapple.png"),
			ctx.loadSharedSprite("badderapple", "badderapple.png"),

			ctx.loadSound("rustle", "sounds/bushrustle.mp3"),
			ctx.loadSound("bones", "sounds/bones.ogg"),
			ctx.loadMusic("music", "sounds/music.mp3"),
			ctx.loadSharedSound("box", "box.ogg"),
			ctx.loadSharedSound("crunch", "crunch.mp3"),
		]);
	},
	start(ctx) {
		const music = ctx.playMusic("music", { speed: ctx.speed });
		ctx.playSound("rustle", { detune: ctx.rand(-50, 50) });

		// don't multiply by ctx.dt() ctx.move() already works with it
		const SPEED = 450 * ctx.speed;
		ctx.add([ctx.sprite("grass"), ctx.pos(ctx.rand(-20, 20))]); // decoration with random offset
		ctx.add([ctx.sprite("flowers"), ctx.pos(ctx.rand(-20, 20))]);

		const getRandomPos = () => {
			return ctx.vec2(ctx.rand(20, ctx.width() - 20), ctx.rand(20, ctx.height() - 20));
		};

		const getApplePosRand = () => {
			return ctx.vec2(ctx.rand(20, ctx.width() - 20), ctx.rand(100, ctx.height() - 20));
		};

		const trunkPos = ctx.vec2(649, 584);

		const prohibitedApplePositions = [ctx.center(), trunkPos, trunkPos.sub(0, 140), trunkPos.sub(0, 250), trunkPos.sub(0, 300)]; // { x, y }

		const MIN_RADIUS = 140; // no other position can be inside this radius
		const MAX_ATTEMPTS = 100;

		function isValid(candidate: Vec2) {
			for (const pos of prohibitedApplePositions) {
				const dx = candidate.x - pos.x;
				const dy = candidate.y - pos.y;
				if (dx * dx + dy * dy < MIN_RADIUS * MIN_RADIUS) {
					return false;
				}
			}
			return true;
		}

		function getRandApplePos() {
			for (let i = 0; i < MAX_ATTEMPTS; i++) {
				const candidate = getApplePosRand();

				if (isValid(candidate)) {
					prohibitedApplePositions.push(candidate);
					return candidate;
				}
			}

			throw new Error("Could not find valid position");
		}

		let basket: GameObj<SpriteComp> = null as unknown as any;
		const bean = ctx.add([
			ctx.sprite("@bean"),
			ctx.pos(ctx.center()),
			ctx.area({ isSensor: true, scale: ctx.vec2(1, 0.4), offset: ctx.vec2(0, 0) }),
			ctx.anchor("bot"),
			ctx.scale(1.5),
			ctx.rotate(),
			ctx.z(1),
			ctx.body(),
			{
				canMove: true,
			},
		]);

		basket = bean.add([
			ctx.sprite("basket"),
			ctx.pos(-25, -110),
			ctx.z(2),
		]);

		const trunk = ctx.add([
			ctx.sprite("trunk"),
			ctx.anchor("bot"),
			ctx.scale(),
			ctx.pos(649, 584),
			ctx.z(1),
			ctx.area({ scale: ctx.vec2(0.5, 0.1), offset: ctx.vec2(-25, 0) }),
			ctx.body({ isStatic: true }),
		]);

		let bushShake = 0;
		const bush = ctx.add([
			ctx.sprite("bush"),
			ctx.anchor("center"),
			ctx.scale(),
			ctx.pos(trunk.pos.x - 50, trunk.pos.y - trunk.height - 70),
			ctx.z(2),
			{
				shake() {
					const thePos = ctx.vec2(trunk.pos.x - 50, trunk.pos.y - trunk.height - 70);
					bushShake = 14;

					bush.onUpdate(() => {
						bushShake = ctx.lerp(bushShake, 0, 5 * ctx.dt());
						let posShake = ctx.Vec2.fromAngle(ctx.rand(0, 360)).scale(bushShake);
						bush.pos = thePos.add(posShake);
					});
				},
			},
		]);

		bush.add([
			ctx.sprite("treeflowers"),
			ctx.z(3),
			ctx.pos(ctx.vec2(-55, -50).add(ctx.rand(0, 20))),
		]);

		const movement = ctx.vec2();
		let lerpMovement = ctx.vec2();
		bean.onUpdate(() => {
			// ctx.debug.log(ctx.get("apple", { liveUpdate: true }).filter((apple) => apple.good).length);

			bean.pos.x = ctx.clamp(bean.pos.x, bean.width / 2, ctx.width() - bean.width / 2);
			bean.pos.y = ctx.clamp(bean.pos.y, bean.height / 2, ctx.height() - bean.height / 2);

			if (bean.canMove) {
				// this is to prevent bean going faster on diagonal movement
				movement.x = ctx.isButtonDown("left") ? -1 : ctx.isButtonDown("right") ? 1 : 0;
				movement.y = ctx.isButtonDown("up") ? -1 : ctx.isButtonDown("down") ? 1 : 0;
			}
			else {
				movement.x = 0;
				movement.y = 0;
			}

			// this just lerps a movement to the unit, which rounds the magnitude of 1.4 to 1 :thumbsup:
			lerpMovement = ctx.lerp(lerpMovement, movement.unit().scale(SPEED), 0.75);
			bean.move(lerpMovement);

			if (!movement.isZero()) bean.angle = ctx.lerp(bean.angle, ctx.wave(-25, 25, ctx.time() * 12 * ctx.speed), 0.25);
			else {
				if (ctx.getResult() != "lose") bean.angle = ctx.lerp(bean.angle, 0, 0.25);
			}
			bean.flipX = movement.x < 0;
		});

		bean.onCollide("apple", (apple) => {
			apple.destroy();

			if (apple.good) {
				const goodApples = ctx.get("apple").filter((apple) => apple.good);
				basket.frame = 2 - goodApples.length;

				ctx.tween(ctx.vec2(3), ctx.vec2(1.5), 0.35 / ctx.speed, (p) => bean.scale = p, ctx.easings.easeOutQuint);
				ctx.playSound("box", { detune: ctx.rand(-50, 50), speed: 1.25 * ctx.speed });

				if (goodApples.length == 0) {
					ctx.setResult("win");
					bean.canMove = false;

					for (let i = 0; i < 2; i++) {
						ctx.wait(0.5 / ctx.speed * i + 0.1, () => {
							ctx.playSound("crunch", { detune: ctx.rand(-50, 50) });
							basket.frame -= 1;
							ctx.tween(ctx.vec2(1), ctx.vec2(1.5), 0.25 / ctx.speed, (p) => bean.scale = p, ctx.easings.easeOutQuint);
						});
					}

					ctx.wait(1 / ctx.speed, () => {
						ctx.finishGame();
					});
				}
			}
			else {
				ctx.setResult("lose");
				bean.canMove = false;

				bean.sprite = "@skuller";
				ctx.playSound("crunch", { detune: ctx.rand(-50, 50) });
				ctx.tween(ctx.vec2(3), ctx.vec2(1.5), 0.35 / ctx.speed, (p) => bean.scale = p, ctx.easings.easeOutQuint);
				ctx.tween(1, 0, 0.5 / ctx.speed, (p) => music.volume = p);

				ctx.wait(0.5, () => {
					// if it's closer to the left die to the left and visceversa
					ctx.tween(0, Math.sign(bean.angle) * 90, 0.15 / ctx.speed, (p) => bean.angle = p, ctx.easings.easeOutExpo);
					ctx.playSound("bones", { detune: ctx.rand(-50, 50) });
					shadow.destroy();
				});

				ctx.wait(1 / ctx.speed, () => {
					ctx.finishGame();
				});
			}
		});

		// bean shadow
		const shadow = ctx.add([ctx.z(0), ctx.circle(20), ctx.scale(2, 1), ctx.color(ctx.mulfok.VOID_VIOLET), ctx.opacity(0.4), ctx.pos(), {
			update() {
				shadow.pos = bean.pos.add(15, -20);
			},
		}]);

		// draw debug stuff
		ctx.add([]).onDraw(() => {
			if (ctx.debug.inspect) {
				prohibitedApplePositions.forEach((pos) => {
					ctx.drawCircle({
						radius: MIN_RADIUS,
						pos: pos,
						anchor: "center",
					});
				});
			}
		});

		bush.shake();
		ctx.wait(0.01 / ctx.speed, () => {
			spawnApple(true);
			spawnApple(true);
			if (ctx.chance(0.25)) spawnApple(true);
			if (ctx.chance(0.5)) spawnApple(false);
		});

		function spawnApple(good: boolean) {
			const apple = ctx.add([
				ctx.sprite(good ? "@apple" : "badderapple"),
				ctx.pos(bush.screenPos.add(100, -100).add(ctx.rand(0, 1) * 100)),
				ctx.area({ scale: ctx.vec2(0.5), isSensor: true }),
				ctx.anchor("center"),
				ctx.z(0.5),
				ctx.rotate(),
				"apple",
				{
					good,
					onFloor: false,
				},
			]);

			const appleShadow = ctx.add([ctx.z(0), ctx.circle(15), ctx.scale(2, 1), ctx.color(ctx.mulfok.VOID_VIOLET), ctx.opacity(0.4), ctx.pos(), {
				update() {
					if (apple.onFloor) appleShadow.opacity = 0.4;
					else appleShadow.opacity = 0;
					if (!apple.exists()) appleShadow.destroy();

					appleShadow.pos = apple.pos.add(10, 5);
				},
			}]);

			apple.collisionIgnore = ["*"];

			ctx.tween(apple.pos, ctx.vec2(apple.pos.x, trunk.pos.y), ctx.rand(0.2, 0.8) / ctx.speed, (p) => apple.pos = p, ctx.easings.easeOutExpo).onEnd(() => {
				apple.onFloor = true;
				ctx.wait(0.25 / ctx.speed, () => apple.collisionIgnore = [""]);
				const seconds = ctx.rand(0.25, 0.9);
				const newPos = getRandApplePos();
				const dist = ctx.vec2(apple.pos.x - newPos.x, apple.pos.y - newPos.y).unit().len();
				ctx.tween(apple.pos, getRandApplePos(), seconds / dist / ctx.speed, (p) => apple.pos = p, ctx.easings.easeOutQuint);
				ctx.tween(apple.angle, 360, seconds / dist / ctx.speed, (p) => apple.angle = p, ctx.easings.easeOutQuint);
			});
		}

		ctx.onTimeout(() => {
			if (ctx.getResult() != undefined) return;

			// this means you ran out of time to pick up the good apples
			bean.canMove = false;
			bean.sprite = "@beant";
			ctx.setResult("lose");
			ctx.wait(0.5 / ctx.speed, () => ctx.finishGame());

			ctx.get("apple").filter((apple) => apple.good).forEach((apple) => {
				apple.destroy();
				const badapple = ctx.add([ctx.sprite("badapple"), ctx.scale(), ctx.pos(apple.pos.sub(15, 0)), ctx.anchor("center")]);
				ctx.tween(ctx.vec2(1.5), ctx.vec2(1), 0.15 / ctx.speed, (p) => badapple.scale = p, ctx.easings.easeOutQuint);
			});
		});

		for (let i = 0; i < 10; i++) {
			ctx.add([
				ctx.circle(ctx.rand(1, 5)),
				ctx.opacity(ctx.rand(0.1, 0.5)),
				ctx.pos(getRandomPos()),
			]);
		}
	},
});
