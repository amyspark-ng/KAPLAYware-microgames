import { AudioPlay, ColorComp, GameObj, RectComp, TimerComp } from "kaplay";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import { MicroScene } from "./MicroScene.ts";
import { gameAPIs } from "../api.ts";
import { mergeWithRef, pickKeysInObj } from "../../utils.ts";
import Microgame from "../types/microgame.ts";
import { MicrogameContext } from "../types/MicrogameContext.ts";
import createMicrogameContext from "./createContext.ts";
import { MicroDirector } from "./MicroDirector.ts";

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
	/** Changes the microgame and resets the whole act */
	setGame(game: Microgame): void;
	ctx: MicrogameContext;
}

/** Creates a {@link MicroAct} */
export function createMicroAct(k: PKAPLAYCtx, game: Microgame, microScene: MicroScene, microDirector: MicroDirector) {
	let _soundsPaused = false;
	let _isEnginePaused = false;

	const act: MicroAct = {
		microScene: microScene,
		root: microScene.scene.add([k.timer(), k.color(), k.rect(microScene.width, microScene.height), {
			update() {
				act.engine.time += k.dt();
			},
		}]),
		engine: {
			time: 0,
			// TODO: migrate all the sounds gist to channels when they get merged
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

			pauseEverything(val) {
				_isEnginePaused = val;
				act.root.paused = _isEnginePaused;
				act.engine.setSoundsPaused(_isEnginePaused);
			},
		},
		setGame(game) {
			// remove all the children from the root
			// get rid of all the events
			// recreate the context
			act.root.removeAll();
			act.engine.sounds.forEach((sound) => sound.stop());
			act.engine.disabledSounds.forEach((sound) => sound.stop());
			act.ctx = createMicrogameContext(k, game, microScene, act, microDirector);
		},
		ctx: null as unknown as any,
	};

	return act;
}
