import { AnchorComp, AreaComp, ColorComp, GameObj, PosComp, SpriteComp, ZComp } from "kaplay";
import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "amyspark-ng",
	id: "connect",
	bgColor: [31, 16, 42],
	displayName: "CONNECT!",
	duration: 8,
	input: "mouse",
	credits: "Music: DevkyRD",
	description: "Use your mouse to click and drag the plugs to the sockets to restore the light in your house. Make sure they're in the correct order.",
	gachaProbability: 30,
	hideCursor: false,
	urlPrefix: "authors/amyspark-ng/connect/",
	loadIcon: async (ctx) => ctx.loadSprite("icon", "sprites/icon.png"),
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("background", "sprites/background.png"),
			ctx.loadSprite("cables1", "sprites/cables1.png"),
			ctx.loadSprite("cables2", "sprites/cables2.png"),
			ctx.loadSprite("cables3", "sprites/cables3.png"),

			ctx.loadSprite("sidestory", "sprites/sidestory.png"),
			ctx.loadSprite("light", "sprites/light.png"),
			ctx.loadSprite("plug", "sprites/plug.png"),
			ctx.loadSprite("socket", "sprites/socket.png"),
			ctx.loadSprite("spark", "sprites/spark.png"),
			ctx.loadSprite("sparkles", "sprites/sparkles.png", {
				sliceX: 3,
				sliceY: 1,
				anims: {
					"a": { from: 0, to: 2, loop: true, speed: 2 },
				},
			}),

			ctx.loadSound("lightsoff", "sounds/lightsoff.ogg"),
			ctx.loadSound("plug", "sounds/plug.ogg"),
			ctx.loadSound("unplug", "sounds/unplug.mp3"),
			ctx.loadSound("harp", "sounds/harp.mp3"),
			ctx.loadSound("lighthum", "sounds/lighthum.mp3"),
		]);
	},
	start(ctx) {
		ctx.add([
			ctx.sprite("background"),
		]);

		const finishGame = () => {
			ctx.finishGame();
			ctx.setRoundData(!ctx.getRoundData() ? 1 : ctx.getRoundData() + 1);
		};

		const timesPlayed = ctx.getRoundData();
		const numbers = [1, 2, 3];
		const firstCable = ctx.choose(numbers);
		numbers.splice(numbers.indexOf(firstCable), 1);
		ctx.add([ctx.sprite(`cables${firstCable}`, { flipX: Math.random() < 0.5, flipY: Math.random() < 0.5 })]);
		const cursor = ctx.add([ctx.pos(), ctx.area({ isSensor: true }), ctx.rect(1, 1), "cursor", {
			update() {
				cursor.pos = ctx.mousePos();
			},
		}]);

		const allColors = [
			ctx.Color.fromHex("#cc425e"),
			ctx.Color.fromHex("#ffb879"),
			ctx.Color.fromHex("#fcef8d"),
			ctx.Color.fromHex("#6bc96c"),
			ctx.Color.fromHex("#5ba675"),
			ctx.Color.fromHex("#8db7ff"),
			ctx.Color.fromHex("#ee8fcb"),
			ctx.Color.fromHex("#834dc4"),
		];

		const COLOR_AMOUNT = timesPlayed > 2 ? 4 : 3;
		const gameColors = ctx.chooseMultiple(allColors, COLOR_AMOUNT);

		type SocketObj = GameObj<SpriteComp | ColorComp | PosComp | AreaComp | { plug: PlugObj | null; expectedPlug: PlugObj | null; }>;
		type PlugObj = GameObj<
			SpriteComp | ColorComp | PosComp | AreaComp | AnchorComp | ZComp | string | { originX: number; dragging: boolean; getSocket(): SocketObj | undefined; }
		>;

		const getDraggingPlug = () => ctx.get("plug").find((plug) => plug.dragging) as PlugObj | undefined;

		const isSocketCorrect = (socket: SocketObj) => socket.plug === socket.expectedPlug;

		const letters = ["X", "Y", "Z", "W"];
		gameColors.forEach((color, idx) => {
			const socketObj = ctx.add([
				ctx.sprite("socket"),
				ctx.color(color),
				ctx.pos(0, 0),
				ctx.area({ scale: ctx.vec2(0.75, 1.25), isSensor: true }),
				ctx.anchor("top"),
				ctx.z(3),
				"socket",
				{
					expectedPlug: null as PlugObj | null,
					plug: null as PlugObj | null,
					draw() {
						ctx.drawText({
							text: letters[idx],
							anchor: "center",
							pos: ctx.vec2(0, 110),
							size: 35,
						});
					},
				},
			]) as SocketObj;

			const plugObj = ctx.add([
				ctx.sprite("plug"),
				ctx.color(color),
				ctx.pos(ctx.center().x, ctx.height()),
				ctx.area({ scale: ctx.vec2(0.75, 0.5), offset: ctx.vec2(0, 50), isSensor: true }),
				ctx.anchor("top"),
				ctx.z(2),
				"plug",
				{
					originX: socketObj.pos.x,
					dragging: false,
					getSocket() {
						return ctx.get("socket").find((socket) => socket.plug == this) as SocketObj | undefined;
					},
					draw() {
						ctx.drawText({
							text: letters[idx],
							anchor: "center",
							pos: ctx.vec2(0, 100),
							size: 35,
						});
					},
				},
			]) as PlugObj;

			// kaplay issue
			plugObj.onHover(() => {
				ctx.setCursor("pointer");
			});

			plugObj.onClick(() => {
				ctx.setCursor("down");
				const ev = ctx.onButtonRelease("click", () => {
					ctx.setCursor("pointer");
					ev.cancel();
				});
			});

			plugObj.onHoverEnd(() => {
				ctx.setCursor("cursor");
			});

			plugObj.pos.y = ctx.height() - plugObj.height;
			socketObj.expectedPlug = plugObj;

			let plugOrigin = plugObj.pos.add(0, plugObj.height - 15);
			let h = ctx.vec2(plugObj.originX, ctx.height() + 50).dist(plugOrigin);
			let w = ctx.map(h, 0, ctx.height(), 5, 10);
			let f = ctx.mapc(plugObj.pos.y, ctx.height(), 119, 5, 100);
			let pos = ctx.vec2(plugObj.originX, ctx.height() + 50);
			let angle = pos.angle(plugOrigin) - 90;

			let shadowOpacity = 0;
			ctx.add([ctx.z(1)]).onDraw(() => {
				plugOrigin = plugObj.pos.add(0, plugObj.height - 15);
				h = ctx.vec2(plugObj.originX, ctx.height() + 50).dist(plugOrigin); // height
				w = ctx.map(h, 0, ctx.height(), 5, 10); // amplitude
				f = ctx.mapc(plugObj.pos.y, ctx.height(), 119, 5, 100); // frequency
				pos = ctx.vec2(plugObj.originX, ctx.height() + 50);
				angle = pos.angle(plugOrigin) - 90;

				ctx.drawCurve(t => ctx.vec2(w * Math.cos(f * t), t * -h).rotate(angle), {
					color: ctx.mulfok.VOID_VIOLET.lerp(plugObj.color, 0.1),
					width: 20,
					pos: pos,
				});
			});

			ctx.add([ctx.z(0)]).onDraw(() => {
				shadowOpacity = ctx.lerp(shadowOpacity, plugObj.dragging ? 0.5 : 0, 0.5);
				ctx.drawSprite({
					sprite: "plug",
					pos: ctx.vec2(ctx.mousePos().x, ctx.mousePos().y - plugObj.height / 2).add(20),
					anchor: "top",
					color: ctx.BLACK,
					opacity: shadowOpacity,
				});

				ctx.drawCurve(t => ctx.vec2(w * Math.cos(f * t), t * -h).rotate(angle), {
					color: ctx.BLACK,
					width: 20,
					pos: pos.add(20),
					opacity: shadowOpacity,
				});
			});

			plugObj.onUpdate(() => {
				// if the socket has the right plug don't check anything else
				if (plugObj.getSocket() == socketObj && socketObj.is("right")) return;

				// this sets draggging
				if (plugObj.isClicked()) {
					plugObj.dragging = true;

					// if no socket has this plug don't do anything anything
					const socketWithThisPlug = ctx.get("socket").find((socket) => socket.plug == plugObj) as SocketObj | undefined;
					if (!socketWithThisPlug) return;
					socketWithThisPlug.plug = null;
					socketWithThisPlug.untag("right");
					ctx.playSound("unplug", { detune: ctx.rand(-100, 100) });
				}

				// this only runs if dragging
				if (!plugObj.dragging) return;
				plugObj.pos = ctx.vec2(ctx.mousePos().x, ctx.mousePos().y - plugObj.height / 2);
				if (ctx.isButtonReleased("click")) plugObj.dragging = false;
			});

			socketObj.onUpdate(() => {
				plugObj.pos.x = ctx.clamp(plugObj.pos.x, 0, ctx.width());
				plugObj.pos.y = ctx.clamp(plugObj.pos.y, 0, ctx.height());

				if (socketObj.plug) {
					socketObj.plug.pos.x = socketObj.pos.x;
					socketObj.plug.pos.y = socketObj.pos.y + socketObj.height / 2 + 35;
				}

				if (socketObj.plug == plugObj) {
					// this causes win flag condition
					if (!socketObj.is("right")) socketObj.tag("right");
				}
				else {
					if (socketObj.is("right")) socketObj.untag("right");
				}
			});

			// conection flag
			socketObj.onCollide("cursor", () => {
				const draggingPlug = getDraggingPlug();
				const condition = draggingPlug && socketObj.isColliding(draggingPlug) && !socketObj.plug;
				if (!condition) return;
				draggingPlug.dragging = false;
				socketObj.plug = draggingPlug;
				ctx.playSound("plug", { detune: ctx.rand(-100, 100) });
			});

			if (timesPlayed > 2) {
				socketObj.plug = ctx.get("plug").find((plug) => plug != plugObj && !plug.getSocket()) as PlugObj;
			}
		});

		// this code mixes them up
		const socketWidth = ctx.getSprite("socket")?.data?.width as number;
		const plugWidth = ctx.getSprite("plug")?.data?.width as number;
		const socketGap = (ctx.width() - socketWidth * ctx.get("socket").length) / (ctx.get("socket").length + 1);
		let socketX = socketGap;
		ctx.get("socket").forEach((socket) => {
			socket.pos.x = socketX;
			socketX += socketGap + socket.width;
		});

		const plugArr = ctx.get("plug").sort(() => Math.random() - 0.5); // shuffled arr, then they get moved according to their order in array
		const sourceGap = (ctx.width() - plugWidth * plugArr.length) / (plugArr.length);
		let sourceX = sourceGap;
		plugArr.forEach((plug) => {
			plug.originX = sourceX;
			plug.pos.x = sourceX;
			sourceX += sourceGap + plug.width;
		});

		const light = ctx.add([
			ctx.sprite("light"),
			ctx.opacity(timesPlayed > 2 ? 0.9 : 0.75),
			ctx.pos(),
			ctx.color(ctx.mulfok.VOID_VIOLET),
			ctx.anchor("center"),
			ctx.z(100),
			ctx.scale(),
			{
				update() {
					if (!ctx.getResult()) light.pos = ctx.mousePos();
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

		const checkWin = ctx.add([]).onUpdate(() => {
			const sockets = ctx.get("socket") as SocketObj[];
			if (sockets.length === 0 || ctx.getResult()) return;

			if (sockets.every(isSocketCorrect)) {
				checkWin.cancel();
				ctx.tween(light.pos, ctx.center(), 1 / ctx.speed, (p) => light.pos = p, ctx.easings.easeOutQuint);
				ctx.tween(light.scale, ctx.vec2(5), 1 / ctx.speed, (p) => light.scale = p, ctx.easings.easeOutQuint);
				ctx.setResult("win");
				ctx.playSound("harp");
				ctx.playSound("lighthum");
				ctx.wait(1.5 / ctx.speed, () => finishGame());
				ctx.add([ctx.rect(ctx.width(), ctx.height()), ctx.color(ctx.mulfok.VOID_VIOLET), ctx.opacity(0.5), ctx.z(998)]).fadeIn(1, ctx.easings.easeOutQuint);
				const panel = ctx.add([
					ctx.sprite("sidestory"),
					ctx.pos(ctx.width(), 0),
					ctx.z(999),
				]);
				ctx.tween(panel.pos.x, ctx.width() - panel.width, 0.75, (p) => panel.pos.x = p, ctx.easings.easeOutQuint);
			}
		});

		ctx.onTimeout(() => {
			if (ctx.getResult()) return;
			const sockets = ctx.get("socket") as SocketObj[];
			const wrongSockets = sockets.filter((socket) => !isSocketCorrect(socket));

			if (wrongSockets.length > 0) {
				ctx.setResult("lose");
				ctx.playSound("lightsoff");

				wrongSockets.forEach((socket) => {
					socket.add([
						ctx.anchor("center"),
						ctx.pos(0, 150),
						ctx.sprite("sparkles", { anim: "a", animSpeed: 15 }),
						ctx.z(200),
					]);
				});

				ctx.wait(0.5, () => {
					ctx.add([
						ctx.rect(ctx.width(), ctx.height()),
						ctx.color(ctx.mulfok.VOID_VIOLET),
						ctx.z(300),
					]);

					ctx.wait(0.75, () => {
						finishGame();
					});
				});
			}
		});
	},
});
