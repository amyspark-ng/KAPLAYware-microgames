import { ColorComp, GameObj, PosComp, RectComp, RotateComp, ScaleComp, Vec2 } from "kaplay";
import { KAPLAYCtx } from "kaplay";

/**
 * Is a little stage or 'MicroScene' where the structure of the objects simply stand
 */
export interface MicroScene {
	/** The MicroScene will always have a certain width, you can just change the scale */
	scale: Vec2;
	pos: Vec2;
	root: GameObj;
	gameBox: GameObj<RectComp | ColorComp | ScaleComp | PosComp>;
	camera: GameObj<PosComp | ScaleComp | RotateComp | RectComp | { shake: number; }>;
	scene: GameObj<PosComp>;
}

/**
 * Creates a {@link MicroScene}
 * @param k KAPLAYCtx
 * @param parent
 */
export function createMicroScene(k: KAPLAYCtx, width: number, height: number, parent = k.getTreeRoot()) {
	const microScene = {
		pos: k.center(),
		scale: k.vec2(1),
		root: k.add([]),
		gameBox: null as unknown as MicroScene["gameBox"],
		scene: null as unknown as MicroScene["scene"],
		camera: null as unknown as MicroScene["camera"],
	};

	microScene.gameBox = microScene.root.add([
		k.rect(width, height),
		k.color(k.BLUE.lighten(100)),
		k.scale(1),
		k.pos(microScene.pos),
		k.anchor("center"),
	]);

	const maskObj = microScene.gameBox.add([
		k.rect(width, height),
		k.pos(-width / 2, -height / 2),
		k.mask("intersect"),
		k.color(k.RED),
	]);

	const shakeCameraObject = maskObj.add([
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
		maskObj.width = width;
		maskObj.height = height;
		maskObj.pos = k.vec2(-width / 2, -height / 2);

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
