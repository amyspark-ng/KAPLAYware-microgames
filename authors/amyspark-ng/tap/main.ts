import { Frame, GameObj, PosComp, Vec2 } from "kaplay";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "tap",
	bgColor: [31, 16, 42],
	displayName: "TAP!",
	credits: "Music: lajbel",
	description: "You're the little monkey, they're testing your memory, you'll get banana if you do well, can you do it in time?",
	gachaProbability: 25,
	duration: 8,
	input: "mouse",
	hideCursor: true,
	urlPrefix: "authors/amyspark-ng/tap/",
	iconUrl: "sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("screenframe", "sprites/screenframe.png"),
			ctx.loadSprite("screen", "sprites/screen.png"),
			ctx.loadSprite("hand", "sprites/hand.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("bananas", "sprites/banana.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("monkeysadscreen", "sprites/monkeysadscreen.png"),
			ctx.loadSprite("monkeyscreen", "sprites/monkeyscreen.png"),
			ctx.loadSound("monkey", "sounds/monkey.mp3"),
			ctx.loadSound("monkeysad", "sounds/monkeysad.ogg"),
			ctx.loadSound("tap", "sounds/tap.wav"),
			ctx.loadSharedSprite("dirt", "dirt.png"),
			ctx.loadSharedSound("buzzer", "buzzer.mp3"),
			ctx.loadSharedSound("bite2", "bite2.ogg"),
			ctx.loadMusic("music", "sounds/music.wav"),
		]);
	},
	start(ctx) {
		ctx.playMusic("music", { speed: ctx.speed, loop: true });
		const screen = ctx.add([ctx.sprite("screen"), ctx.color(ctx.mulfok.VOID_PURPLE)]);
		const screenframe = ctx.add([ctx.sprite("screenframe"), ctx.pos(ctx.center()), ctx.anchor("center")]);
		const hand = ctx.add([ctx.sprite("hand"), ctx.pos(), ctx.z(2)]);

		const timesPlayed = ctx.getRoundData() ?? 1;
		const finishGame = () => {
			ctx.setRoundData(timesPlayed + 1);
			ctx.finishGame();
		};

		let numbers = [] as number[];
		if (timesPlayed == 1 || timesPlayed > 2) numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
		else numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

		const numbersHit: number[] = [];
		let lost = false;

		function generateGrid(rows = 8, cols = 6) {
			const grid: Vec2[] = [];

			for (let row = 0; row < rows; row++) {
				for (let col = 0; col < cols; col++) {
					const v = ctx.vec2(row * 90, col * 80);
					v.x += 75;
					v.y += 80;
					grid.push(v);
				}
			}

			return grid;
		}

		function monkeyWrong() {
			lost = true;
			ctx.setResult("lose");
			ctx.playSound("monkeysad", { detune: ctx.rand(-50, 50) });
			ctx.get("number").forEach((n) => n.destroy());
			ctx.tween(ctx.mulfok.DARK_RED, ctx.mulfok.VOID_VIOLET, 0.5 / ctx.speed, (p) => screen.color = p, ctx.easings.easeOutQuint);
			const monkey = ctx.add([ctx.sprite("monkeysadscreen"), ctx.opacity(0), ctx.pos(ctx.center()), ctx.anchor("center")]);
			ctx.tween(0, 0.25, 0.5 / ctx.speed, (p) => monkey.opacity = p, ctx.easings.easeOutQuint);
			ctx.playSound("buzzer", { detune: ctx.rand(-50, 50) });
			ctx.wait(1 / ctx.speed, () => finishGame());
		}

		function monkeyGood() {
			ctx.setResult("win");
			ctx.playSound("monkey", { detune: ctx.rand(50, 100) });
			ctx.tween(ctx.mulfok.BEAN_GREEN, ctx.mulfok.VOID_PURPLE, 0.5 / ctx.speed, (p) => screen.color = p, ctx.easings.easeOutQuint);
			const monkey = ctx.add([ctx.sprite("monkeyscreen"), ctx.opacity(0), ctx.pos(ctx.center()), ctx.anchor("center")]);
			ctx.tween(0, 0.25, 0.5 / ctx.speed, (p) => monkey.opacity = p, ctx.easings.easeOutQuint);
			ctx.wait(1.5 / ctx.speed, () => finishGame());
			ctx.add([ctx.z(0)]).onDraw(() => {
				const h = ctx.vec2(banana.pos.y, ctx.height() + 50).dist(banana.pos); // height
				const w = ctx.map(h, 0, ctx.height(), 5, 10); // amplitude
				const f = ctx.mapc(banana.pos.y, 0, ctx.height() / 2, 100, 0); // frequency
				const pos = ctx.vec2(banana.pos);
				const angle = 0;

				ctx.drawCurve(t => ctx.vec2(w * Math.cos(f * t), t * -h).rotate(angle), {
					color: ctx.mulfok.VOID_VIOLET,
					width: 20,
					pos: pos.add(50, 10),
				});
			});

			const banana = ctx.add([
				ctx.sprite("bananas", { frame: 0 }),
				ctx.anchor("center"),
				ctx.scale(0.5),
				ctx.rotate(0),
				ctx.pos(ctx.center().x, -500),
				ctx.z(1),
			]);

			banana.onUpdate(() => {
				const wave = ctx.wave(ctx.center().x - 100, ctx.center().x + 100, ctx.time() * 2);
				banana.pos.x = ctx.lerp(banana.pos.x, wave, 0.25);
			});

			ctx.wait(0.75 / ctx.speed, () => {
				banana.frame = 1;
				ctx.playSound("bite2");
				ctx.shake(10);

				const particleSpeed = ctx.vec2(0, 500).scale(ctx.speed);
				const dirtData = ctx.getSprite("dirt")?.data?.frames[0] as Frame;
				const splatter = ctx.add([
					ctx.pos(banana.pos),
					ctx.particles({
						max: 10,
						speed: [particleSpeed.x, particleSpeed.y],
						acceleration: [particleSpeed.scale(2), particleSpeed.scale(2)],
						lifeTime: [3, 4],
						colors: [ctx.mulfok.YELLOW],
						opacities: [1.0, 0.0],
						angle: [0, 0],
						scales: [1.5, 2],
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

			ctx.tween(-200, ctx.center().y, 1 / ctx.speed, (p) => banana.pos.y = p, ctx.easings.easeOutBounce);
			ctx.tween(0, ctx.rand(-20, 20), 2 / ctx.speed, (p) => banana.angle = p, ctx.easings.easeOutQuint);
		}

		ctx.add([]).onUpdate(() => {
			const holding = ctx.isButtonDown("click");
			hand.pos = holding ? ctx.mousePos().sub(0, 30) : ctx.mousePos();
			hand.frame = holding ? 1 : 0;
		});

		const grid = generateGrid();
		if (timesPlayed == 1) {
			let squaresDestroyed = 0;
			for (let i = 0; i < numbers.length; i++) {
				const cellPos = ctx.choose(grid);
				grid.splice(grid.indexOf(cellPos), 1);

				const square = ctx.add([
					ctx.rect(50, 50),
					ctx.area(),
					ctx.outline(4, ctx.WHITE),
					ctx.opacity(0.25),
					ctx.anchor("center"),
					ctx.pos(cellPos),
					ctx.z(0),
				]);

				square.onUpdate(() => {
					if (square.isHovering()) square.opacity = ctx.lerp(square.opacity, 0.5, 0.5);
					else square.opacity = ctx.lerp(square.opacity, 0.25, 0.5);
				});

				square.onClick(() => {
					if (lost) return;

					square.destroy();
					squaresDestroyed++;
					ctx.playSound("tap", { detune: squaresDestroyed * 10 });
					const flash = ctx.add([ctx.rect(50, 50), ctx.opacity(), ctx.anchor("center"), ctx.pos(square.pos)]);
					flash.fadeOut(0.35 / ctx.speed, ctx.easings.easeOutQuint).onEnd(() => {
						flash.destroy();
					});

					if (squaresDestroyed == numbers.length) monkeyGood();
				});
			}
		}
		else {
			for (let i = 0; i < numbers.length - 1; i++) {
				const cellPos = ctx.choose(grid);
				grid.splice(grid.indexOf(cellPos), 1);

				const num = i + 1;
				const number = ctx.add([
					ctx.rect(50, 60),
					ctx.area(),
					ctx.opacity(0),
					ctx.anchor("center"),
					ctx.pos(cellPos),
					ctx.z(1),
					"number",
					{
						n: num,
					},
				]);

				number.onUpdate(() => {
					if (number.isHovering()) number.opacity = ctx.lerp(number.opacity, 0.1, 0.5);
					else number.opacity = ctx.lerp(number.opacity, 0, 0.5);
				});

				number.onClick(() => {
					if (lost) return;
					if (number.n == numbers[numbersHit.length]) {
						numbersHit.push(number.n);
						number.destroy();
						ctx.playSound("tap", { detune: ctx.map(numbersHit.length, 0, numbers.length, 0, 100) });
						const flash = ctx.add([ctx.rect(50, 60), ctx.opacity(), ctx.anchor("center"), ctx.pos(number.pos)]);
						flash.fadeOut(0.35 / ctx.speed, ctx.easings.easeOutQuint).onEnd(() => {
							flash.destroy();
						});

						const nextNumber = ctx.get("number").find((newNumber) => newNumber.n == number.n + 1) as GameObj<PosComp>;
						if (nextNumber) {
							const arrow = ctx.add([
								ctx.text(">"),
								ctx.pos(number.pos),
								ctx.anchor("center"),
								ctx.rotate(nextNumber.pos.angle(number.pos)),
								ctx.opacity(1),
								ctx.z(1),
							]);

							arrow.fadeOut(1, ctx.easings.easeOutQuint);

							ctx.tween(arrow.pos, nextNumber.pos, 0.5 / ctx.speed, (p) => arrow.pos = p, ctx.easings.easeOutQuint).onEnd(() => arrow.destroy());
						}
					}
					else {
						if (ctx.getResult() != undefined) return;
						monkeyWrong();
					}

					if (numbersHit.length == numbers.length - 1) {
						if (ctx.getResult() != undefined) return;
						monkeyGood();
					}
				});

				number.onDraw(() => {
					ctx.drawText({
						text: num.toString(),
						color: ctx.WHITE,
						anchor: "center",
						size: 60,
					});
				});
			}
		}

		ctx.onTimeout(() => {
			if (ctx.getResult() != undefined) return;
			if (numbersHit.length < numbers.length + 1) monkeyWrong();
		});
	},
});
