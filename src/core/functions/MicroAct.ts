import { AudioChannel, ColorComp, GameObj, OpacityComp, RectComp, TimerComp, Vec2, ZComp } from "kaplay";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import { MicroScene } from "./MicroScene.ts";
import { MicrogameContext } from "../types/MicrogameContext.ts";

/**
 * Is the ACT that manages events, timers and sounds created by the microgame or function inside
 *
 * It's like a mini KAPLAY engine
 *
 * NEEDS a {@link MicroScene `MicroScene`} to exist
 */
export interface MicroAct {
	microScene: MicroScene;
	/**
	 * The root object of this MicroAct, child of the {@link MicroAct.microScene `microScene`}.
	 *
	 * Gets re-created every time you do {@link MicroAct.reset `MicroAct.reset()`}
	 */
	root: GameObj<TimerComp | ColorComp | RectComp | OpacityComp | ZComp>;
	/**
	 *  The equivalent to {@link PKAPLAYCtx.time() `time()`}
	 */
	time: number;
	/**
	 * Exists because if not will continue to return the actual one even tho it's paused
	 */
	mousePos: Vec2;
	/**
	 * Whether the engine is paused or not
	 */
	paused: boolean;
	/**
	 * The {@link AudioChannel `AudioChannel`} to handle audio in general
	 */
	channel: AudioChannel;
	/**
	 * Resets the whole act.
	 *
	 * 1. Resets gravity and camera
	 * 2. Removes all objects, re-creates the root
	 * 3. Removes all sounds
	 */
	reset(): void;
	/**
	 * Destroys the whole act.
	 */
	destroy(): void;
	/**
	 * The {@link MicrogameContext `MicrogameContext`}
	 */
	ctx: MicrogameContext;
}

/** Creates a {@link MicroAct} */
export function createMicroAct(k: PKAPLAYCtx, microScene: MicroScene) {
	let paused = false;

	function createRoot() {
		return microScene.scene.add([k.timer(), k.z(0), k.opacity(), k.color(k.mulfok.PINK), k.rect(microScene.width, microScene.height), k.layer("microgame"), {
			update() {
				// no need to check if paused, root will be paused so onUpdate won't run
				act.time += k.dt();
				act.mousePos = k.mousePos();
			},
		}]);
	}

	const masterChannel = k.createChannel(Math.random().toString(36));
	masterChannel.createChannel("sfx");
	masterChannel.createChannel("music");

	const act: MicroAct = {
		microScene: microScene,
		root: createRoot(),
		time: 0,
		mousePos: k.mousePos(),
		channel: masterChannel,
		ctx: null as unknown as any,
		get paused() {
			return paused;
		},
		// draw events won't be paused, they're needed
		set paused(v: boolean) {
			paused = v;
			act.root.paused = paused;
			act.channel.paused = paused;
		},
		reset() {
			if (act.ctx) {
				act.ctx.setGravity(0);
				act.ctx.setCamPos(act.ctx.center());
				act.ctx.setCamScale(act.ctx.vec2(1));
				act.ctx.setCamRot(0);
			}
			act.time = 0;
			// this also restarts all of the events
			act.root.destroy();
			act.microScene.fixedObj.removeAll();
			act.root = createRoot();
			// and audios
			act.channel.clearAll();
			// so the newly created things stay paused
			act.paused = paused;
		},
		destroy() {
			// also deletes the root of the microAct
			act.microScene.root.destroy();
			act.channel.destroy();
		},
	};

	return act;
}
