import { AudioPlay, ColorComp, GameObj, RectComp, TimerComp } from "kaplay";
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
	root: GameObj<TimerComp | ColorComp | RectComp>;
	engine: {
		time: number;
		play: PKAPLAYCtx["play"];
		sounds: AudioPlay[];
		disabledSounds: AudioPlay[];
		isPaused(): boolean;
		pauseEverything(val: boolean): void;
		setSoundsPaused(newPause: boolean): void;
		getSoundsPaused(): boolean;
	};
	/**
	 * Resets the whole act
	 */
	reset(): void;
	ctx: MicrogameContext;
}

/** Creates a {@link MicroAct} */
export function createMicroAct(k: PKAPLAYCtx, microScene: MicroScene) {
	let _soundsPaused = false;
	let _isEnginePaused = false;

	function createRoot() {
		return microScene.scene.add([k.timer(), k.color(), k.rect(microScene.width, microScene.height), k.layer("microgame"), {
			update() {
				act.engine.time += k.dt();
			},
		}]);
	}

	const act: MicroAct = {
		microScene: microScene,
		root: createRoot(),
		// TODO: remove engine, put time at micro act, add a soundchannel per microact and make paused a setter
		engine: {
			time: 0,
			// TODO: migrate all the sounds gist to channels when they get merged
			// maybe use that branch instead of master for now......
			sounds: [],
			disabledSounds: [],

			isPaused() {
				return _isEnginePaused;
			},

			getSoundsPaused() {
				return _soundsPaused;
			},

			setSoundsPaused(val: boolean) {
				_soundsPaused = val;

				if (act.engine.getSoundsPaused() == true) {
					act.engine.sounds.forEach((sound) => {
						// if it's already paused it's being managed by the actual game
						if (sound.paused) return;

						// sound is intended to play but sounds were disabled
						act.engine.disabledSounds.push(sound);
						sound.paused = true;
					});
				}
				else if (act.engine.getSoundsPaused() == false) {
					// have to do this because modifying the array while it's doing a forEach
					// it's not a good idea
					let newArray = [...act.engine.disabledSounds];
					act.engine.disabledSounds.forEach((sound, index) => {
						// re enable the good sounds
						newArray.splice(index, 1)[0];
						sound.paused = false;
					});
					act.engine.disabledSounds = newArray;
				}
			},

			play: (src, options) => {
				const sound = k.play(src, options);

				// this is for sounds that start paused
				if (options && options.paused) sound.paused = true;

				// if sounds are currently paused by the engine, pause it and add it to disabled sounds
				if (act.engine.getSoundsPaused() && sound.paused == false) {
					sound.paused = true;
					act.engine.disabledSounds.push(sound);
				}

				act.engine.sounds.push(sound);

				sound.onEnd(() => {
					act.engine.sounds.splice(act.engine.sounds.indexOf(sound), 1);
					if (act.engine.disabledSounds.includes(sound)) act.engine.disabledSounds.splice(act.engine.disabledSounds.indexOf(sound), 1);
				});

				return sound;
			},

			// TODO: handle the intricancies of pausing draw events, if you pause them important things within the game won't be drawn, important
			pauseEverything(val) {
				_isEnginePaused = val;
				act.root.paused = _isEnginePaused;
				act.engine.setSoundsPaused(_isEnginePaused);
			},
		},
		reset() {
			if (act.ctx) {
				act.ctx.setGravity(0);
				act.ctx.setCamPos(act.ctx.center());
				act.ctx.setCamScale(act.ctx.vec2(1));
				act.ctx.setCamRot(0);
			}
			// this also restarts all of the events
			act.root.destroy();
			act.microScene.fixedObj.removeAll();
			act.root = createRoot();
			act.root.paused = _isEnginePaused;

			act.engine.sounds.forEach((sound) => {
				sound.stop();
				act.engine.sounds.splice(act.engine.sounds.indexOf(sound, 1));
			});
			act.engine.disabledSounds.forEach((sound) => {
				sound.stop();
				act.engine.disabledSounds.splice(act.engine.disabledSounds.indexOf(sound, 1));
			});
		},
		ctx: null as unknown as any,
	};

	return act;
}
