import { AnchorComp, ColorComp, GameObj, MaskComp, PosComp, RectComp, RotateComp, ScaleComp, Vec2 } from "kaplay";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";

/**
 * Is the stage where the structure of the objects simply stand
 */
export interface MicroScene {
	readonly width: number;
	readonly height: number;
	/** The scenery will always have a certain width, you can just change the scale */
	scale: Vec2;
	pos: Vec2;
	root: GameObj;
	gameBox: GameObj<RectComp | ColorComp | ScaleComp | PosComp>;
	maskObj: GameObj<RectComp | PosComp | MaskComp | ColorComp>;
	fixedObj: GameObj;
	camera: GameObj<PosComp | ScaleComp | RotateComp | RectComp | { shake: number; }>;
	scene: GameObj<PosComp>;
}

/**
 * Creates a {@link MicroScene}
 * @param k
 * @param parent
 * @param width
 * @param height
 */
export function createMicroScene(k: PKAPLAYCtx, parent = k.getTreeRoot(), width = 800, height = 600) {
	const microScene: MicroScene = {
		get width() {
			return width;
		},
		get height() {
			return height;
		},
		pos: k.center(),
		scale: k.vec2(1),
		root: parent.add([]),
		gameBox: null as unknown as any,
		maskObj: null as unknown as any,
		fixedObj: null as unknown as any,
		scene: null as unknown as any,
		camera: null as unknown as any,
	};

	microScene.gameBox = microScene.root.add([
		k.rect(width, height),
		k.color(k.BLUE),
		k.scale(1),
		k.pos(microScene.pos),
		k.anchor("center"),
	]);

	microScene.maskObj = microScene.gameBox.add([
		k.rect(width, height),
		k.pos(-width / 2, -height / 2),
		k.mask("intersect"),
		k.color(k.RED),
	]);

	microScene.fixedObj = microScene.maskObj.add([]);

	const shakeCameraObject = microScene.maskObj.add([
		k.pos(),
	]);

	microScene.camera = shakeCameraObject.add([
		k.rect(width, height, { fill: false }),
		k.pos(width / 2, height / 2),
		k.rotate(0),
		k.anchor("center"),
		k.scale(1),
		k.color(k.GREEN),
		{
			shake: 0,
		},
	]);

	microScene.scene = microScene.camera.add([
		k.pos(-microScene.camera.width / 2, -microScene.camera.height / 2),
	]);

	microScene.root.onUpdate(() => {
		// gamebox stuff
		microScene.gameBox.pos = microScene.pos;
		microScene.gameBox.scale = microScene.scale;

		// mask obj stuff
		microScene.maskObj.width = width;
		microScene.maskObj.height = height;
		microScene.maskObj.pos = k.vec2(-width / 2, -height / 2);

		// camera obj stuff
		microScene.camera.width = width;
		microScene.camera.height = height;
		microScene.camera.pos = k.vec2(width / 2, height / 2);
		microScene.camera.shake = k.lerp(microScene.camera.shake, 0, 5 * k.dt());
		let posShake = k.Vec2.fromAngle(k.rand(0, 360)).scale(microScene.camera.shake);
		shakeCameraObject.pos = k.vec2().add(posShake);

		// scene stuff
		microScene.scene.pos = k.vec2(-microScene.camera.width / 2, -microScene.camera.height / 2);
	});

	return microScene;
}

export default createMicroScene;
