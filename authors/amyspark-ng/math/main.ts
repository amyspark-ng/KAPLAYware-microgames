import { Frame, Vec2 } from "kaplay";
import { Point, QDollarRecognizer } from "qdollar-super-quick-recognizer";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";
import { EQUAL_TEMPLATE, NUMBERS_TEMPLATES, OPERATORS_TEMPLATES } from "./templates.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "math",
	bgColor: [31, 16, 42],
	displayName: "MATH!",
	duration: 8,
	input: "mouse",
	hideCursor: true,
	urlPrefix: "authors/amyspark-ng/math/",
	credits: "Music: DevkyRD",
	description: "Use your mouse to write and try to solve the equation on the board.",
	gachaProbability: 25,
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("restingchalk", "sprites/restingchalk.png"),
			ctx.loadSprite("writingchalk", "sprites/writingchalk.png"),
			ctx.loadSprite("c", "sprites/c.png"),
			ctx.loadSprite("x", "sprites/x.png"),
			ctx.loadSprite("paper", "sprites/paper.png", { sliceX: 2, sliceY: 1 }),
			ctx.loadSprite("eraser", "sprites/eraserdown.png", { sliceX: 2, sliceY: 1 }),

			ctx.loadSound("erase", "sounds/erase.ogg"),
			ctx.loadSound("press", "sounds/press.ogg"),
			ctx.loadSound("draw", "sounds/draw.ogg"),
			ctx.loadSound("yeah", "sounds/yeah.ogg"),
			ctx.loadSharedSound("bwomp", "bwomp.ogg"),
		]);
	},
	// TODO: could be even more accurate
	start(ctx) {
		const fixedRef = ctx.add([ctx.fixed(), ctx.pos(0, 0)]); // same space as the chalk
		const sceneRef = ctx.add([ctx.pos(0, 0)]); // same space as the strokes

		function getWorldMousePos() {
			const m = ctx.mousePos();
			// fixed-local -> shared world
			const world = fixedRef.transform.transformPoint(m.x, m.y, ctx.vec2());
			// shared world -> scene-local (this undoes the camera zoom and position)
			return sceneRef.transform.inverse.transformPoint(world.x, world.y, ctx.vec2());
		}

		const recognizer = new QDollarRecognizer([]);
		// grabs all of the templates that are imported so the recognizer uses them
		for (const t of NUMBERS_TEMPLATES) {
			recognizer.addGesture(t.name, t.points.map(p => new Point(p.x, p.y, p.id)));
		}

		// converts drawn strokes to points that the recognizer can recognize
		function toPoints(strokes: Vec2[][]) {
			const pts = [] as Point[];
			strokes.forEach((stroke, i) => {
				for (const p of stroke) pts.push(new Point(p.x, p.y, i + 1));
			});
			return pts;
		}

		// checks for distance between points to group them into different digits
		function groupStrokes(strokes: Vec2[][], gapRatio = 0.05) {
			const drawn = strokes.filter(s => s.length > 1);
			if (drawn.length === 0) return [];

			// Horizontal extent of each stroke, sorted left to right
			const items = drawn
				.map(s => {
					const xs = s.map(p => p.x);
					return { stroke: s, minX: Math.min(...xs), maxX: Math.max(...xs) };
				})
				.sort((a, b) => a.minX - b.minX);

			// Allowed gap scales with the size of the whole drawing
			const ys = drawn.flat().map(p => p.y);
			const gap = (Math.max(...ys) - Math.min(...ys)) * gapRatio;

			const groups = [];
			for (const it of items) {
				const g = groups[groups.length - 1];
				if (g && it.minX <= g.maxX + gap) {
					// overlaps (or nearly touches) the current digit: same symbol
					g.strokes.push(it.stroke);
					g.maxX = Math.max(g.maxX, it.maxX);
				}
				else {
					// starts to the right of the current digit: new symbol
					groups.push({ strokes: [it.stroke], maxX: it.maxX });
				}
			}
			return groups.map(g => g.strokes);
		}

		// Recognize each group and join into a string like "10"
		function readNumber(strokes: Vec2[][], minScore = 0.5) {
			return groupStrokes(strokes)
				.map(g => {
					const r = recognizer.recognize(toPoints(g));
					return r.length > 0 && r[0].score >= minScore ? r[0].name : "?";
				})
				.join("");
		}

		// record the numbers
		let recording = false;
		function recordNumbers() {
			recording = true;
			const saved = [] as { name: string; points: Point[]; }[]; // { name, points: [{x, y, id}, ...] }

			// save template
			// ctx.onCharInput((ch) => {
			// 	const pts = toPoints(playerStrokes);
			// 	if (!(playerStrokes.length > 0)) return;
			// 	recognizer.addGesture(ch, pts);
			// 	saved.push({ name: ch, points: pts.map(p => ({ x: p.x, y: p.y, id: p.id })) as Point[] });
			// 	playerStrokes = [];
			// });

			// // record results
			// ctx.onKeyPress("space", () => {
			// 	console.log(JSON.stringify(saved));
			// });

			ctx.add([]).onDraw(() => {
				ctx.drawRect({
					width: 80,
					height: 110,
					pos: ctx.center(),
					anchor: "center",
					color: ctx.mulfok.VOID_VIOLET,
				});
			});
		}

		// checks whether the result of a division is a whole decimal
		const isWholeDecimal = (a: number, b: number) => {
			const result = a / b;
			return Number.isFinite(result) && Math.abs(result - Math.round(result)) < 1e-9;
		};

		// camera stuff
		let camScale = 1.5;
		let camPos = ctx.center().add(0, 65);
		let zoomedIn = true;
		ctx.setCamScale(camScale);
		ctx.setCamPos(camPos);

		// every time you click it stores an array of vec2s
		let playerStrokes = [] as any as Vec2[][];
		const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
		const OPERATIONS = ["+", "-", "x", "/"];

		// grabs the numbers for the operation
		const randomOperation = ctx.choose(OPERATIONS);
		let randomANumber = ctx.choose(NUMBERS);
		while (randomANumber == 0) randomANumber = ctx.choose(NUMBERS);
		let randomBNumber = ctx.choose(NUMBERS);
		while (randomOperation == "/" && (randomBNumber == 0 || !isWholeDecimal(randomANumber, randomBNumber))) randomBNumber = ctx.choose(NUMBERS);
		while (randomOperation == "-" && randomANumber < randomBNumber) {
			randomANumber = ctx.choose(NUMBERS);
		}

		// important
		let resultOfOperation = undefined as unknown as number;
		if (randomOperation == "+") resultOfOperation = randomANumber + randomBNumber;
		else if (randomOperation == "-") resultOfOperation = randomANumber - randomBNumber;
		else if (randomOperation == "x") resultOfOperation = randomANumber * randomBNumber;
		else if (randomOperation == "/") resultOfOperation = randomANumber / randomBNumber;

		// converts points from the template into strokes that can be drawn
		const convertPointsIntoVec2Array = (points: Point[]): Vec2[][] => {
			const strokes = new Map<number, Vec2[]>();
			for (const t of points) {
				if (!strokes.has(t.id)) strokes.set(t.id, []);
				strokes.get(t.id)!.push(ctx.vec2(t.x, t.y));
			}
			return [...strokes.values()];
		};

		// grabs the strokes from the templates so the question can be drawn
		const randomATemplatePoints = ctx.choose(NUMBERS_TEMPLATES.filter((template) => template.name == randomANumber.toString())).points;
		const numberAStrokes = convertPointsIntoVec2Array(randomATemplatePoints as Point[]);
		const randomBTemplatePoints = ctx.choose(NUMBERS_TEMPLATES.filter((template) => template.name == randomBNumber.toString())).points;
		const numberBStrokes = convertPointsIntoVec2Array(randomBTemplatePoints as Point[]);
		const randomOperationPoints = ctx.choose(OPERATORS_TEMPLATES.filter((template) => template.name == randomOperation)).points;
		const operationStrokes = convertPointsIntoVec2Array(randomOperationPoints as Point[]);
		const equalStrokes = convertPointsIntoVec2Array(ctx.choose(EQUAL_TEMPLATE.filter((template) => template.name == "=")).points as Point[]);

		// regular object stuff
		ctx.add([
			ctx.sprite("background"),
		]);

		const chalk = ctx.add([
			ctx.sprite("restingchalk"),
			ctx.pos(),
			ctx.fixed(),
			ctx.anchor("center"),
			ctx.z(1),
			ctx.opacity(1),
		]);

		function chalkParticle(pos: Vec2 = getWorldMousePos()) {
			const particleSpeed = ctx.vec2(0, 100);
			const cData = ctx.getSprite("c")?.data?.frames[0] as Frame;
			const splatter = ctx.add([
				ctx.pos(pos),
				ctx.particles({
					max: 5,
					speed: [particleSpeed.x, particleSpeed.y],
					acceleration: [particleSpeed.scale(2), particleSpeed.scale(2)],
					lifeTime: [2, 4],
					colors: [ctx.mulfok.WHITE],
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

		// eraser stuff
		const eraser = ctx.add([
			ctx.sprite("eraser", { frame: 0 }),
			ctx.pos(528, 433),
			ctx.area(),
			{
				update() {
					if (eraser.isHovering()) {
						chalk.opacity = ctx.lerp(chalk.opacity, 0, 0.5);
						eraser.frame = 1;
						if (ctx.isButtonPressed("click") && playerStrokes.length > 0) {
							playerStrokes.forEach((vec2) => {
								vec2.forEach((p) => chalkParticle(p));
							});
							playerStrokes = [];
							ctx.playSound("erase", { speed: 1.5, detune: ctx.rand(-50, 50) });
						}
					}
					else {
						chalk.opacity = ctx.lerp(chalk.opacity, 1, 0.5);
						eraser.frame = 0;
					}
				},
			},
		]);

		let time = 0;
		let drawing = false;
		let drawSound = ctx.playSound("draw", { paused: true, loop: true });
		ctx.add([]).onUpdate(() => {
			chalk.pos = ctx.mousePos();
			drawSound.detune = ctx.lerp(drawSound.detune, ctx.rand(-100, 100), 0.5);

			const holding = ctx.isButtonDown("click");
			if (!holding && chalk.sprite != "restingchalk") chalk.sprite = "restingchalk";
			else if (holding && chalk.sprite != "writingchalk") chalk.sprite = "writingchalk";

			if (!ctx.isButtonDown("click")) {
				chalk.pos = ctx.mousePos().sub(-9, 9);
				time = 0;
			}
			else {
				chalk.pos = ctx.mousePos().sub(-9, -9);

				time += ctx.dt();
				if (time > 0.1 && ctx.isMouseMoved()) {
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

			// inside onUpdate
			// inside onUpdate: use the screen-space bounds again (the camera doesn't move while you draw)
			const m = ctx.mousePos();
			const withinEdges = m.x > 91 && m.x < 700 && m.y > 170 && m.y < 540;
			if (withinEdges && !ctx.getResult()) {
				if (eraser.isHovering()) return;
				if (ctx.isButtonPressed("click")) {
					ctx.playSound("press", { detune: ctx.rand(-100, 100) });
					playerStrokes.push([]); // starts new stroke
					drawing = true;
				}

				if (drawing) {
					drawSound.paused = false;
					if (ctx.isButtonDown("click")) {
						// record the converted point, not the raw mouse
						if (ctx.isMouseMoved()) playerStrokes[playerStrokes.length - 1].push(getWorldMousePos());
					}
					else drawing = false;
				}
				else {
					drawSound.paused = true;
				}
			}
			else {
				drawing = false;
			}
		});

		ctx.add([]).onDraw(() => {
			playerStrokes.forEach((pts) => {
				ctx.drawLines({
					pts: pts,
					width: 2,
				});
			});

			if (recording) return;
			numberAStrokes.forEach((pts) => {
				ctx.drawLines({
					pos: ctx.vec2(-150, 50),
					pts: pts,
					width: 3,
				});
			});

			operationStrokes.forEach((pts) => {
				ctx.drawLines({
					pos: ctx.vec2(-100, 50),
					pts: pts,
					width: 3,
				});
			});

			numberBStrokes.forEach((pts) => {
				ctx.drawLines({
					pos: ctx.vec2(-50, 50),
					pts: pts,
					width: 3,
				});
			});

			equalStrokes.forEach((pts) => {
				ctx.drawLines({
					pos: ctx.vec2(0, 50),
					pts: pts,
					width: 3,
				});
			});
		});

		ctx.onTimeout(() => {
			if (recording) return;
			const results = readNumber(playerStrokes, 0.3);
			if (results.length > 0 && Number(results) == resultOfOperation) {
				ctx.setResult("win");
			}
			else {
				ctx.setResult("lose");
			}

			zoomedIn = false;

			ctx.wait(0.5 / ctx.speed, () => {
				const paper = ctx.add([
					ctx.sprite("paper", { frame: ctx.getResult() == "win" ? 0 : 1 }),
					ctx.fixed(),
					ctx.pos(ctx.center().x, ctx.height()),
					ctx.anchor("top"),
					ctx.z(999),
				]);
				ctx.tween(paper.pos.y, ctx.height() / 2 + 10, 0.5 / ctx.speed, (p) => paper.pos.y = p, ctx.easings.easeOutQuint);

				// only use if you did bad
				const offsetPos = ctx.vec2(-450, -90);
				let teacherStrokes = [] as Vec2[][];
				resultOfOperation.toString().split("").forEach((ch, idx) => {
					const template = ctx.choose(NUMBERS_TEMPLATES.filter((template) => template.name == ch.toString())).points;
					teacherStrokes = [
						...teacherStrokes,
						...convertPointsIntoVec2Array(template as Point[]).map((point) => {
							point.forEach((p) => {
								p.x += 50 * idx;
							});
							return point;
						}),
					];
				});

				if (ctx.getResult() == "win") ctx.playSound("yeah", { speed: ctx.rand(1.1, 1.4), detune: ctx.rand(-100, -150) });
				else ctx.playSound("bwomp", { detune: ctx.rand(-50, 50) });

				paper.onDraw(() => {
					if (ctx.getResult() == "lose") {
						teacherStrokes.forEach((pts) => {
							ctx.drawSprite({
								sprite: "x",
								pos: ctx.vec2(150, 150),
							});

							ctx.drawLines({
								pos: offsetPos.add(200, -100),
								pts: pts,
								width: 5,
								color: ctx.mulfok.DARK_RED,
							});
						});
					}

					playerStrokes.forEach((pts) => {
						ctx.drawLines({
							pos: offsetPos.add(150, -50),
							pts: pts,
							width: 2,
							color: ctx.mulfok.VOID_VIOLET,
						});
					});

					numberAStrokes.forEach((pts) => {
						ctx.drawLines({
							pos: offsetPos,
							pts: pts,
							width: 3,
							color: ctx.mulfok.VOID_VIOLET,
						});
					});

					operationStrokes.forEach((pts) => {
						ctx.drawLines({
							pos: offsetPos.add(50, 0),
							pts: pts,
							width: 3,
							color: ctx.mulfok.VOID_VIOLET,
						});
					});

					numberBStrokes.forEach((pts) => {
						ctx.drawLines({
							pos: offsetPos.add(100, 0),
							pts: pts,
							width: 3,
							color: ctx.mulfok.VOID_VIOLET,
						});
					});

					equalStrokes.forEach((pts) => {
						ctx.drawLines({
							pos: offsetPos.add(150, 0),
							pts: pts,
							width: 3,
							color: ctx.mulfok.VOID_VIOLET,
						});
					});
				});
			});

			ctx.wait(1.5 / ctx.speed, () => {
				ctx.finishGame();
				ctx.setRoundData({
					timesPlayed: ctx.getRoundData() ? ctx.getRoundData().timesPlayed + 1 : 1,
					numberAStrokes,
					operationStrokes,
					numberBStrokes,
					equalStrokes,
					playerStrokes,
				});
			});
		});
	},
});
