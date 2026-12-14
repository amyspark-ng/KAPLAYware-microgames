import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	credits: "Music: DevkyRD, Art: Misanthrope",
	description: "Run and jump little dino! Use the up key or space to jump, or down to crouch, keep at it until the wifi is back",
	id: "jump",
	bgColor: [255, 255, 255],
	displayName: "JUMP!",
	gachaProbability: 30,
	duration: 8,
	input: "arrowkeys",
	urlPrefix: "authors/amyspark-ng/jump/",
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),

	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("dino", "sprites/dino.png", { sliceX: 5, sliceY: 1 }),
			ctx.loadSprite("ptero", "sprites/ptero.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("overlay", "sprites/overlay.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("comet", "sprites/comet.png", { sliceX: 2, sliceY: 1 }),

			ctx.loadSprite("cactus1", "sprites/cactus1.png"),
			ctx.loadSprite("cactus2", "sprites/cactus2.png"),
			ctx.loadSprite("cactus3", "sprites/cactus3.png"),
			ctx.loadSprite("cactus4", "sprites/cactus4.png"),
			ctx.loadSprite("cactus5", "sprites/cactus5.png"),
			ctx.loadSprite("cloud", "sprites/cloud.png"),
			ctx.loadSprite("gameover", "sprites/gameover.png"),
			ctx.loadSprite("ground", "sprites/ground.png"),
			ctx.loadSprite("kaboom", "sprites/kaboom.png"),
			ctx.loadSprite("sand", "sprites/sand.png"),
			ctx.loadSprite("wifi", "sprites/wifi.png"),

			ctx.loadSound("jump", "sounds/dino-jump.wav"),
			ctx.loadSound("wifi", "sounds/wifi.ogg"),
			ctx.loadSound("explosion", "sounds/explosion.ogg"),
		]);
	},
	start(ctx) {
		const finishGame = () => {
			ctx.finishGame();
			ctx.setRoundData(!ctx.getRoundData() ? 1 : ctx.getRoundData() + 1);
		};

		ctx.setGravity(3500);
		const game = ctx.add([ctx.rect(ctx.width(), ctx.height()), ctx.color(ctx.WHITE)]);
		const overlay = ctx.add([ctx.sprite("overlay"), ctx.z(1)]);

		const timesPlayed = ctx.getRoundData() ?? 1;

		const isDarkMode = ctx.getRoundData() > 2 && ctx.chance(0.5);
		const SPEED = ctx.speed * 2.25;
		const DARK_COLOR = ctx.Color.fromHex("#4b3153");
		const GROUND_Y = 370;
		// 1.5 base, (1, 3) randomness
		const frequencyChanger = () => 1.5 + ctx.rand(1, 3) * (timesPlayed / 2) / 2;

		let frame = 0;
		let cloudTimer = 3;
		let sandTimer = 1.5;
		let cactusTimer = 1;
		let pteroTimer = 0.5;

		const dino = game.add([
			ctx.sprite("dino"),
			ctx.pos(85, GROUND_Y + 30),
			ctx.area({ scale: ctx.vec2(0.35, 1), isSensor: true }),
			ctx.body(),
			ctx.anchor("bot"),
			ctx.z(1),
			ctx.color(DARK_COLOR),
			"primary",
			{
				cJump() {
					dino.jump(1100);
					ctx.playSound("jump", { detune: ctx.rand(-50, 50) });
				},
			},
		]);

		// https://github.com/MaxRohowsky/chrome-dinosaur/blob/master/main.py

		const ground = game.add([
			ctx.rect(ctx.width(), 100, { fill: false }),
			ctx.area({ offset: ctx.vec2(0, 30), isSensor: true }),
			ctx.pos(0, GROUND_Y),
			ctx.body({ isStatic: true }),
			ctx.color(DARK_COLOR),
			"primary",
		]);

		let groundX = 0;
		ground.onDraw(() => {
			ctx.drawSprite({
				sprite: "ground",
				pos: ctx.vec2(groundX, 0),
				width: ctx.width(),
				height: 11,
				color: ground.color,
			});

			ctx.drawSprite({
				sprite: "ground",
				pos: ctx.vec2(groundX + ctx.width(), 0),
				width: ctx.width(),
				height: 11,

				color: ground.color,
			});
		});

		ctx.add([]).onUpdate(() => {
			if (game.paused || !game.exists()) return;

			groundX -= 250 * SPEED * ctx.dt();
			if (groundX <= -ctx.width()) groundX = 0;

			frame = Math.round(ctx.time() * 5 % 1);
			if (ctx.isButtonDown("down")) {
				if (dino.isGrounded()) dino.frame = 2 + frame;
				dino.area.scale.y = 0.5;
				dino.gravityScale = 2;
			}
			else {
				if (dino.isGrounded()) dino.frame = frame;
				dino.area.scale.y = 1;
				dino.gravityScale = 1;
			}

			cloudTimer += ctx.dt();
			if (cloudTimer >= ctx.rand(3, 5)) {
				cloudTimer = 0;
				const cloud = game.add([
					ctx.sprite("cloud"),
					ctx.pos(ctx.width() + 25, ctx.rand(120, 260)),
					ctx.anchor("center"),
					ctx.opacity(0.5),
					ctx.z(0),
					ctx.color(isDarkMode ? ctx.WHITE : DARK_COLOR),
					ctx.scale(ctx.rand(0.8, 1)),
					"primary",
				]);

				let xSpeed = ctx.rand(70, 140);

				cloud.onUpdate(() => {
					cloud.pos.x -= xSpeed * SPEED * ctx.dt();
					if (cloud.pos.x < -50) cloud.destroy();
				});
			}

			sandTimer += ctx.dt();
			if (sandTimer >= ctx.rand(1.5, 3.5)) {
				sandTimer = 0;
				const sand = game.add([
					ctx.sprite("sand", { flipX: ctx.choose([true, false]), flipY: ctx.choose([true, false]) }),
					ctx.pos(ctx.width() + 50, 400),
					ctx.color(isDarkMode ? ctx.WHITE : DARK_COLOR),
					ctx.anchor("center"),
					ctx.scale(ctx.rand(0.9, 1)),
					"primary",
				]);

				sand.onUpdate(() => {
					sand.pos.x -= 250 * SPEED * ctx.dt();
					if (sand.pos.x < -100) sand.destroy();
				});
			}

			// obstacles
			// check if there's no obstacles to add a new one or check length depending on difficulty
			cactusTimer += ctx.dt();
			if (cactusTimer >= ctx.rand(2, 4.5) / frequencyChanger()) {
				cactusTimer = 0;
				const cactus = game.add([
					ctx.sprite("cactus" + ctx.choose([1, 2, 3, 4, 5]).toString(), { flipX: ctx.choose([true, false]) }),
					ctx.pos(ctx.width(), ctx.rand(390, 400)),
					ctx.color(isDarkMode ? ctx.WHITE : DARK_COLOR),
					ctx.anchor("bot"),
					ctx.area({ scale: ctx.vec2(0.75), isSensor: true }),
					ctx.scale(ctx.rand(1, 1.2)),
					"primary",
					"obstacle",
				]);

				cactus.onUpdate(() => {
					cactus.pos.x -= 250 * SPEED * ctx.dt();
					if (cactus.pos.x < -50) cactus.destroy();
				});

				if (timesPlayed > 2 && ctx.chance(0.5)) {
					cactus.scale.x = 1.5;
					cactus.area.scale.x = 1.5;
					cactus.onDraw(() => {
						ctx.drawSprite({
							sprite: "cactus",
							scale: ctx.vec2(0.5),
							pos: ctx.vec2(-35, -45),
							color: cactus.color,
						});

						ctx.drawSprite({
							sprite: "cactus",
							scale: ctx.vec2(0.5),
							pos: ctx.vec2(20, -45),
							color: cactus.color,
						});
					});
				}
			}

			// ptero stuff
			pteroTimer += ctx.dt();
			if (pteroTimer >= ctx.rand(3, 5) / frequencyChanger() && timesPlayed > 2) {
				// top middle and bottom respectively
				const pteroYs = [220, 295, 360];
				let pteroY = ctx.choose(pteroYs);

				// if the timing is right, but the conditions aren't
				// hold on to it until they are
				const obstaclesFar = ctx.get("obstacle").some((obs) => ctx.width() - obs.pos.x < 800);
				if (!obstaclesFar && cactusTimer < 1) return;

				pteroTimer = 0;
				const ptero = game.add([
					ctx.sprite("ptero"),
					ctx.pos(ctx.width(), pteroY),
					ctx.color(isDarkMode ? ctx.WHITE : DARK_COLOR),
					ctx.anchor("center"),
					ctx.area({ scale: ctx.vec2(0.75, 0.6), isSensor: true }),
					"primary",
					"obstacle",
				]);

				// if no cactus or at least one, add ptero on top
				// if 2 cactus on screen add on middle or top

				// determine the Y pos based on the current obstacles

				let pteroSpeed = ctx.rand(270, 290);
				ptero.onUpdate(() => {
					ptero.frame = frame;
					ptero.pos.x -= pteroSpeed * SPEED * ctx.dt();
					if (ptero.pos.x < -50) ptero.destroy();
				});
			}
		});

		if (isDarkMode) {
			overlay.frame = 1;

			ctx.tween(ctx.WHITE, DARK_COLOR, 0.25 / ctx.speed, (p) => game.color = p);
			game.get("primary").forEach((obj) => ctx.tween(obj.color, ctx.WHITE, 0.25 / ctx.speed, (p) => obj.color = p));
			game.get("secondary").forEach((obj) => ctx.tween(obj.color, DARK_COLOR, 0.25 / ctx.speed, (p) => obj.color = p));
		}

		const input = ctx.add([]);
		input.onButtonPress(["space", "up"], () => {
			if (dino.isGrounded()) dino.cJump();
		});

		dino.onCollide("obstacle", () => {
			game.paused = true;
			dino.frame = 4;
			ctx.setResult("lose");
			ctx.playSound("jump", { detune: -500, speed: 0.5 });
			ctx.add([ctx.sprite("gameover"), ctx.color(isDarkMode ? ctx.WHITE : DARK_COLOR)]);
			ctx.wait(2 / ctx.speed, () => finishGame());
			const comet = ctx.add([
				ctx.sprite("comet", { frame: isDarkMode ? 1 : 0 }),
				ctx.pos(700, 200),
				ctx.anchor("center"),
			]);

			ctx.tween(comet.pos, dino.pos, 0.25 / ctx.speed, (p) => comet.pos = p).onEnd(() => {
				ctx.playSound("explosion");
				const kaboom = ctx.add([
					ctx.sprite("kaboom"),
					ctx.pos(dino.pos),
					ctx.scale(),
					ctx.color(dino.color),
					ctx.anchor("center"),
				]);

				ctx.tween(kaboom.scale, ctx.vec2(4.5), 0.5 / ctx.speed, (p) => kaboom.scale = p, ctx.easings.easeOutQuint).onEnd(() => {
					finishGame();
				});
			});
		});

		ctx.onTimeout(() => {
			if (game.paused) return;
			ctx.setResult("win");

			game.destroy();
			ctx.add([
				ctx.rect(ctx.width(), ctx.height()),
				ctx.z(0),
				ctx.color(isDarkMode ? DARK_COLOR : ctx.WHITE),
			]);
			game.destroy();
			ctx.playSound("wifi");
			ctx.add([ctx.sprite("wifi"), ctx.color(isDarkMode ? ctx.WHITE : DARK_COLOR)]);
			ctx.wait(1 / ctx.speed, () => finishGame());
		});
	},
});
