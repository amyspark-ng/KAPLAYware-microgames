import { AudioPlay, ColorComp, GameObj, RectComp, TimerComp } from "kaplay";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import { MicroScene } from "./MicroScene.ts";
import { gameAPIs } from "../api.ts";
import { mergeWithRef, pickKeysInObj } from "../../utils.ts";
import Microgame from "../types/microgame.ts";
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
	destroy(): void;
	setGame(game: Microgame): void;
	ctx: Pick<PKAPLAYCtx, typeof gameAPIs[number]>;
}

/** Creates a {@link MicroAct} */
export function createMicroAct(k: PKAPLAYCtx, microScene: MicroScene) {
	let _soundsPaused = false;
	let _isEnginePaused = false;

	let author = "";
	let prompt = "";

	const act: MicroAct = {
		microScene: microScene,
		root: microScene.scene.add([k.timer(), k.color(), k.rect(microScene.width, microScene.height), {
			update() {
				act.engine.time += k.dt();
			},
		}]),
		engine: {
			time: 0,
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
		destroy: () => {
			act.root.destroy();
			act.engine.sounds.forEach((sound) => sound.stop());
		},
		setGame(game) {
			author = game.author;
			prompt = game.id;
		},
		ctx: null as unknown as any,
	};

	act.ctx = {
		...pickKeysInObj(k, [...gameAPIs]),
		// modified functions
		add: (comps) => act.root.add(comps),
		get: (tag, opts) => act.root.get(tag, opts),
		width: () => microScene.width,
		height: () => microScene.height,
		center: () => k.vec2(microScene.width / 2, microScene.height / 2),
		opacity(o) {
			const comp = k.opacity(o);
			return {
				...comp,
				fadeOut(time: number, easeFunc = k.easings.linear) {
					return act.root.tween(
						this.opacity,
						0,
						time,
						(a) => this.opacity = a,
						easeFunc,
					);
				},
				fadeIn(time: number, easeFunc = k.easings.linear) {
					return act.root.tween(
						0,
						this.opacity,
						time,
						(a) => this.opacity = a,
						easeFunc,
					);
				},
			};
		},

		getCamRot: () => act.microScene.camera.angle,
		setCamRot: (val: number) => act.microScene.camera.angle = val,
		getCamPos: () => act.microScene.camera.pos,
		setCamPos: (val) => act.microScene.camera.pos = k.vec2(val as any),
		getCamScale: () => act.microScene.camera.scale,
		setCamScale: (val) => act.microScene.camera.scale = k.vec2(val as any),
		shake: (val: number = 12) => act.microScene.camera.shake += val,
		addConfetti: (opt) => {
			const confetti = k.addConfetti(opt);
			if (act.root.exists()) confetti.parent = act.root;
			else confetti.destroy();
			return confetti;
		},
		flash(flashColor, fadeOutTime) {
			const obj = act.root.add([
				act.ctx.rect(act.ctx.width() * 2, act.ctx.height() * 2),
				act.ctx.color(flashColor),
				act.ctx.opacity(),
				act.ctx.z(99999999),
				act.ctx.fixed(),
			]);
			const tween = act.root.tween(1, 0, fadeOutTime, (p) => obj.opacity = p);
			return tween;
		},

		time() {
			return act.engine.time;
		},
		tween: act.root.tween,
		loop: act.root.loop,
		wait: act.root.wait,

		// If spr starts with "@" the ID rule will be ignored
		sprite: (spr, opt) => {
			const id = `${author}-${prompt}`;
			// don't modify spr, keep its value, only change on set
			let realspr = spr;
			if (typeof spr == "string") {
				if (spr.startsWith("@")) realspr = spr.slice(1);
				else realspr = `${id}-${spr}`;
			}

			const spriteComp = k.sprite(realspr, opt);

			return mergeWithRef(spriteComp, {
				get sprite() {
					// @ts-ignore
					return spr;
				},

				set sprite(val: string) {
					if (val.startsWith("@")) spriteComp.sprite = val.slice(1);
					else spriteComp.sprite = `${id}-${val}`;
				},
			});
		},

		getSprite: (name) => k.getSprite(name.startsWith("@") ? name.slice(1) : `${name}-${name}`),

		drawSprite: (opt) => {
			const id = `${author}-${prompt}`;

			return k.drawSprite({
				...opt,
				sprite: typeof opt.sprite == "string" ? (opt.sprite.startsWith("@") ? opt.sprite.slice(1) : `${id}-${opt.sprite}`) : opt.sprite,
			});
		},

		// all the functions that need the game to exist
		play: (src, options) => {
			const id = `${author}-${prompt}`;
			src = typeof src == "string" ? (src.startsWith("@") ? src : `${id}-${src}`) : src;
			const sound = act.engine.play(src, options);
			return sound;
		},
		// # Microgame specific functions here
		// These would not be on the KAPLAYCtx

		// get speed() {
		// 	return 1;
		// 	// return controller.speed;
		// },

		// timeLeft() {
		// 	return 1;
		// 	// return controller.timeLeft;
		// },

		// get lives() {
		// 	return 1;
		// 	// return controller.lives;
		// },
		// setResult(result) {

		// 	// controller.lastGameResult = result;
		// },

		// getResult() {
		// 	return controller.lastGameResult;
		// },

		// onTimeout(action) {
		// 	return controller.onTimeout(action);
		// },

		// finishGame() {
		// 	controller.finished = true;
		// 	controller.finishKEvent.trigger(controller.lastGameResult);
		// },
	};

	return act;
}
