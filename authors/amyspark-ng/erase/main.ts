import { Frame, Vec2 } from "kaplay";
import { Point } from "qdollar-super-quick-recognizer";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";
import { RANDOM_DOODLES } from "./template.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	credits: "Music: DevkyRD",
	description: "Erase the board by clicking and dragging the eraser across the board, rude to use it and not erase it, isn't it?",
	gachaProbability: 30,
	id: "erase",
	bgColor: [31, 16, 42],
	displayName: "ERASE!",
	duration: 8,
	hideCursor: true,
	input: "mouse",
	urlPrefix: "authors/amyspark-ng/erase/",
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("eraser", "sprites/eraser.png"),
			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("c", "sprites/c.png"),
			ctx.loadSpriteAtlas("sprites/smoke.png", {
				"smoke1": {
					"x": 240,
					"y": 0,
					"width": 128,
					"height": 112,
				},
				"smoke2": {
					"x": 96,
					"y": 0,
					"width": 144,
					"height": 112,
				},
				"smoke3": {
					"x": 0,
					"y": 0,
					"width": 96,
					"height": 96,
				},
			}),
			ctx.loadSprite("sparkle", "sprites/sparkle.png", {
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
			ctx.loadSound("erase", "sounds/erase.ogg"),
			ctx.loadSound("press", "sounds/press.ogg"),
			ctx.loadSound("clean", "sounds/clean.ogg"),
			ctx.loadSound("throw", "sounds/throw.ogg"),
			ctx.loadSound("hit", "sounds/hit.ogg"),
		]);
	},
	start(ctx) {
		function getWorldMousePos() {
			const m = ctx.mousePos();
			const cam = ctx.getCamPos();
			const scale = ctx.getCamScale();
			const center = ctx.center();

			return ctx.vec2(
				cam.x + (m.x - center.x) / scale.x,
				cam.y + (m.y - center.y) / scale.y,
			);
		}

		let camScale = 1.5;
		let camPos = ctx.center().add(0, 65);
		let zoomedIn = true;
		const offsetPosForStoredStrokes = ctx.vec2(-300, 90);
		const storedData = ctx.getRoundData("amyspark-ng:math") ?? undefined;

		// converts points from the template into strokes that can be drawn
		const convertPointsIntoVec2Array = (points: Point[]): Vec2[][] => {
			const strokes = new Map<number, Vec2[]>();
			for (const t of points) {
				if (!strokes.has(t.id)) strokes.set(t.id, []);
				strokes.get(t.id)!.push(ctx.vec2(t.x, t.y));
			}
			return [...strokes.values()];
		};

		const offsetStrokes = (strokes: Vec2[][] = [], offset: Vec2): Vec2[][] => strokes.map((pts) => pts.map((pt) => ctx.vec2(pt.x + offset.x, pt.y + offset.y)));

		let ALL_STROKES: Vec2[][] = [];

		if (storedData) {
			// only the saved strokes from the previous playthrough
			ALL_STROKES = [
				...offsetStrokes(storedData.numberAStrokes, offsetPosForStoredStrokes.add(150, -50)),
				...offsetStrokes(storedData.operationStrokes, offsetPosForStoredStrokes.add(200, -50)),
				...offsetStrokes(storedData.numberBStrokes, offsetPosForStoredStrokes.add(250, -50)),
				...offsetStrokes(storedData.equalStrokes, offsetPosForStoredStrokes.add(300, -50)),
				...offsetStrokes(storedData.playerStrokes, offsetPosForStoredStrokes.add(300, -100)),
			];
		}
		else {
			// screen-space edges (same ones as withinEdges), converted to world space
			const toWorld = (sx: number, sy: number) =>
				ctx.vec2(
					camPos.x + (sx - ctx.center().x) / camScale,
					camPos.y + (sy - ctx.center().y) / camScale,
				);
			const topLeft = toWorld(91, 170).add(0, 100).sub(0, 120);
			const bottomRight = toWorld(700, 540).sub(0, 60);
			const PADDING = 6; // minimum gap between doodles

			const placed: { x1: number; y1: number; x2: number; y2: number; }[] = [];
			const DOODLE_COUNT = ctx.randi(6, 10);

			for (let i = 0; i < DOODLE_COUNT; i++) {
				const doodle = ctx.choose(RANDOM_DOODLES);
				const strokes = convertPointsIntoVec2Array(doodle.points as Point[]);

				// bounding box of the doodle
				const all = strokes.flat();
				const minX = Math.min(...all.map(p => p.x));
				const maxX = Math.max(...all.map(p => p.x));
				const minY = Math.min(...all.map(p => p.y));
				const maxY = Math.max(...all.map(p => p.y));
				const w = maxX - minX;
				const h = maxY - minY;

				// skip doodles bigger than the board
				if (w > bottomRight.x - topLeft.x || h > bottomRight.y - topLeft.y) continue;

				// try random spots, keeping the whole bbox inside the edges (this is the clamp)
				for (let attempt = 0; attempt < 40; attempt++) {
					const x = ctx.rand(topLeft.x, bottomRight.x - w);
					const y = ctx.rand(topLeft.y, bottomRight.y - h);

					const box = { x1: x - PADDING, y1: y - PADDING, x2: x + w + PADDING, y2: y + h + PADDING };
					const overlaps = placed.some(b => box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1);
					if (overlaps) continue;

					placed.push(box);
					// move the doodle so its top-left corner lands on (x, y)
					ALL_STROKES.push(...offsetStrokes(strokes, ctx.vec2(x - minX, y - minY)));
					break;
				}
			}
		}

		const OG_STROKE_LENGTH = ALL_STROKES.length;

		const ERASER_SHAPE_PTS = [
			ctx.vec2(-12, -30),
			ctx.vec2(24, 12),
			ctx.vec2(12, 24),
			ctx.vec2(-24, -12),
		];
		ERASER_SHAPE_PTS.forEach((pt, idx) => ERASER_SHAPE_PTS[idx] = pt.add(25));

		// Ray casting: is point p inside the polygon translated to `center`?
		function inEraser(p: Vec2, center: Vec2) {
			const x = p.x - center.x;
			const y = p.y - center.y;
			let inside = false;
			for (let i = 0, j = ERASER_SHAPE_PTS.length - 1; i < ERASER_SHAPE_PTS.length; j = i++) {
				const a = ERASER_SHAPE_PTS[i];
				const b = ERASER_SHAPE_PTS[j];
				if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) {
					inside = !inside;
				}
			}
			return inside;
		}

		const ERASER_GAP = 15; // roughly half the shape's smallest dimension

		function densify(stroke: Vec2[], maxGap: number) {
			const out = [];
			for (let i = 0; i < stroke.length - 1; i++) {
				const a = stroke[i];
				const b = stroke[i + 1];
				const steps = Math.max(1, Math.ceil(a.dist(b) / maxGap));
				for (let s = 0; s < steps; s++) out.push(a.lerp(b, s / steps));
			}
			out.push(stroke[stroke.length - 1]);
			return out;
		}

		function eraseAt(center: Vec2) {
			const result = [];
			for (const stroke of ALL_STROKES as Vec2[][]) {
				if (stroke.length < 2) continue;
				let piece = [];
				for (const p of densify(stroke, ERASER_GAP)) {
					if (!inEraser(p, center)) {
						piece.push(p);
					}
					else {
						if (piece.length > 1) result.push(piece);
						piece = [];
					}
				}
				if (piece.length > 1) result.push(piece);
			}
			ALL_STROKES = result;
		}

		// regular object stuff
		ctx.add([
			ctx.sprite("background"),
		]);

		ctx.add([ctx.z(1)]).onDraw(() => {
			if (!ctx.isButtonDown("click")) {
				// draw shadow
				if (ctx.getResult() == "lose") return;
				ctx.drawSprite({
					sprite: "eraser",
					color: ctx.BLACK,
					opacity: 0.5,
					pos: eraser.pos.sub(10, 5),
				});
			}
		});

		const eraser = ctx.add([
			ctx.sprite("eraser"),
			ctx.pos(),
			ctx.z(2),
		]);

		function smokeParticle() {
			const smoke = ctx.add([
				ctx.sprite("smoke" + ctx.choose([1, 2, 3])),
				ctx.pos(eraser.pos),
				ctx.z(0.5),
				ctx.anchor("center"),
				ctx.rotate(0),
				ctx.opacity(0.5),
			]);

			const randomDir = ctx.choose([-1, 1]);
			ctx.tween(smoke.pos, smoke.pos.add(100 * randomDir, 0), 3, (p) => smoke.pos = p, ctx.easings.linear);
			ctx.tween(smoke.opacity, 0, 3 / 4, (p) => smoke.opacity = p, ctx.easings.linear);
			ctx.tween(smoke.angle, randomDir * 90, 3 / 4, (p) => smoke.angle = p, ctx.easings.linear);
		}

		function chalkParticle(pos: Vec2 = eraser.pos) {
			const particleSpeed = ctx.vec2(0, 100);
			const cData = ctx.getSprite("c")?.data?.frames[0] as Frame;
			const splatter = ctx.add([
				ctx.pos(pos),
				ctx.particles({
					max: 5,
					speed: [particleSpeed.x, particleSpeed.y],
					acceleration: [particleSpeed.scale(2), particleSpeed.scale(2)],
					lifeTime: [2, 4],
					colors: [ctx.mulfok.WHITE.lerp(ctx.mulfok.VOID_VIOLET, 0.25)],
					opacities: [1.0, 0.0],
					angle: [0, 0],
					scales: [0.25],
					texture: cData.tex,
					quads: [cData.q],
				}, {
					lifetime: 1,
					rate: 0,
					direction: 90,
					spread: 10,
					position: ctx.vec2(),
				}),
			]);

			splatter.emit(ctx.randi(1, 5));
			splatter.onEnd(() => splatter.destroy());
			return splatter;
		}

		// draw strokes
		ctx.add([ctx.z(0)]).onDraw(() => {
			ALL_STROKES.forEach((pts) => ctx.drawLines({ pts, width: 3 }));
		});

		let erasing = false;
		let time = 0;
		let smokeTime = 0;
		let eraseSound = ctx.playSound("erase", { paused: true, loop: true, speed: 0.75 });

		const getRandomPos = () => {
			const center = ctx.center();
			return ctx.rand(ctx.vec2(center.x - 180, center.y - 50), ctx.vec2(center.x + 180, center.y + 50));
		};

		const win = () => {
			ctx.setResult("win");
			ctx.playSound("clean", { detune: ctx.rand(-50, 50), speed: 0.8 });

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

			ctx.wait(2 / ctx.speed, () => ctx.finishGame());
		};

		const topLeft = ctx.vec2(80, 170);
		const bottomRight = ctx.vec2(700, 540);
		ctx.add([]).onUpdate(() => {
			eraseSound.detune = ctx.lerp(eraseSound.detune, ctx.rand(-50, 50), 0.5);
			const mPos = ctx.mousePos();
			const withinEdges = mPos.x > topLeft.x && mPos.x < bottomRight.x && mPos.y > topLeft.y && mPos.y < bottomRight.y;

			if (ctx.isMouseMoved() && ctx.isButtonDown("click") && !ctx.getResult() && withinEdges) eraseSound.paused = false;
			else eraseSound.paused = true;

			// check for edges of board
			const holding = ctx.isButtonDown("click");
			eraser.pos = ctx.lerp(eraser.pos, holding ? getWorldMousePos().sub(11) : getWorldMousePos().add(0, 10), 0.5);

			if (!ctx.isButtonDown("click")) {
				time = 0;
			}
			else {
				smokeTime += ctx.dt();
				time += ctx.dt();
				if (smokeTime > 0.5 && ctx.isMouseMoved() && withinEdges) {
					smokeTime = 0;
					smokeParticle();
				}

				if (time > 0.1 && ctx.isMouseMoved() && withinEdges) {
					time = 0;
					chalkParticle();
				}
			}

			if (!zoomedIn) {
				camScale = ctx.lerp(camScale, 1, 0.1);
				camPos = ctx.lerp(camPos, ctx.center(), 0.25);
			}

			ctx.setCamScale(camScale);
			ctx.setCamPos(camPos);

			// can only draw if inside the board
			erasing = withinEdges && ctx.isButtonDown("click") && !ctx.getResult();

			if (!ctx.getResult()) {
				if (ctx.isButtonPressed("click") && withinEdges) {
					for (let i = 0; i < ctx.randi(1, 2); i++) {
						smokeParticle();
					}

					ctx.playSound("press", { detune: ctx.rand(-50, 50) });
				}

				if (erasing) {
					if (ctx.isButtonDown("click")) {
						if (ctx.isMouseMoved()) eraseAt(eraser.pos);
					}
				}
			}

			// check for win condition
			if (!ctx.getResult() && ALL_STROKES.length < OG_STROKE_LENGTH * 0.1) {
				win();
			}
		});

		ctx.onTimeout(() => {
			if (ctx.getResult()) return;

			if (!ctx.getResult() && ALL_STROKES.length < OG_STROKE_LENGTH * 0.1) {
				win();
			}
			else {
				ctx.setResult("lose");
				eraser.destroy();
				const thrownEraser = ctx.add([
					ctx.sprite("eraser"),
					ctx.pos(eraser.pos),
					ctx.z(2),
					ctx.scale(),
					ctx.anchor("center"),
				]);

				ctx.playSound("throw");

				ctx.tween(thrownEraser.pos, ctx.center(), 1 / ctx.speed, (p) => thrownEraser.pos = p, ctx.easings.easeOutQuint);
				ctx.tween(thrownEraser.scale, ctx.vec2(10), 1 / ctx.speed, (p) => thrownEraser.scale = p, ctx.easings.easeOutQuint).onEnd(() => {
					// TODO: sliding off sound effect
					ctx.tween(thrownEraser.pos.y, ctx.center().y + 1000, 2 / ctx.speed, (p) => thrownEraser.pos.y = p, ctx.easings.easeInQuint).onEnd(() => {
						ctx.finishGame();
					});
				});
				ctx.wait(0.5, () => {
					ctx.playSound("hit");
					ctx.shake(10);
				});
			}
		});
	},
});
