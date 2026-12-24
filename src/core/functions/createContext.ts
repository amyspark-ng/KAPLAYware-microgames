import { SoundData, TimerComp } from "kaplay";
import { getGameKey, mergeWithRef, pickKeysInObj } from "../../utils.ts";
import { gameAPIs } from "../api.ts";
import Microgame from "../types/microgame.ts";
import { MicrogameContext } from "../types/MicrogameContext.ts";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";
import { MicroAct } from "./MicroAct.ts";
import { MicroDirector } from "./MicroDirector.ts";
import { MicroScene } from "./MicroScene.ts";
import { ConductorOpt, createConductor } from "../objects/conductor.ts";

/**
 * Returns a {@link MicrogameContext `MicrogameContext`}
 * @param k
 * @param microScene
 * @param microAct
 * @param game Can be undefined, undefined when using the context for transitions
 * @returns
 */
export function createMicrogameContext(k: PKAPLAYCtx, microScene: MicroScene, microAct: MicroAct, microDirector: MicroDirector, game?: Microgame): MicrogameContext {
	const gameKey = game ? getGameKey(game) : undefined;
	return {
		...pickKeysInObj(k, [...gameAPIs]),
		// modified functions
		getTreeRoot: () => microAct.root,
		add: (comps) => microAct.root.add(comps),
		// @ts-ignore
		get: (tag, opts) => [...microAct.root.get(tag, opts), ...microScene.fixedObj.get(tag, opts)],
		width: () => microScene.width,
		height: () => microScene.height,
		center: () => k.vec2(microScene.width / 2, microScene.height / 2),
		opacity(o) {
			const comp = k.opacity(o);
			return {
				...comp,
				fadeOut(time: number, easeFunc = k.easings.linear) {
					return microAct.root.tween(
						this.opacity,
						0,
						time,
						(a) => this.opacity = a,
						easeFunc,
					);
				},
				fadeIn(time: number, easeFunc = k.easings.linear) {
					return microAct.root.tween(
						0,
						this.opacity,
						time,
						(a) => this.opacity = a,
						easeFunc,
					);
				},
			};
		},

		fixed(fixed = true) {
			return {
				add() {
					if (fixed) this.parent = microScene.fixedObj;
					else this.parent = microAct.root;
				},
				set fixed(val: boolean) {
					fixed = val;
					if (fixed) this.parent = microScene.fixedObj;
					else this.parent = microAct.root;
				},
				get fixed() {
					return fixed;
				},
				serialize() {
					return {
						fixed,
					};
				},
			};
		},

		timer: (maxLoopsPerFrame) => microAct.root.add([k.timer(maxLoopsPerFrame)]).c("timer") as TimerComp,
		nextFrame: (action) => microAct.root.wait(0, () => action()),
		createConductor: (opt: ConductorOpt) => createConductor(this, opt),

		getCamRot: () => microAct.microScene.camera.angle,
		setCamRot: (val: number) => microAct.microScene.camera.angle = val,
		getCamPos: () => microAct.microScene.camera.pos,
		setCamPos: (val) => microAct.microScene.camera.pos = k.vec2(val as any),
		getCamScale: () => microAct.microScene.camera.scale,
		setCamScale: (val) => microAct.microScene.camera.scale = k.vec2(val as any),
		shake: (val: number = 12) => microAct.microScene.camera.shake += val,
		addConfetti: (opt) => {
			const confetti = k.addConfetti(opt);
			if (microAct.root.exists()) confetti.parent = microAct.root;
			else confetti.destroy();
			return confetti;
		},
		addKaboom: (pos, opt) => {
			const kaboom = k.addKaboom(pos, opt);
			kaboom.parent = microAct.microScene.root;
			return kaboom;
		},
		flash(flashColor, fadeOutTime) {
			const obj = microAct.ctx.add([
				microAct.ctx.rect(microAct.ctx.width() * 2, microAct.ctx.height() * 2),
				microAct.ctx.color(flashColor),
				microAct.ctx.opacity(),
				microAct.ctx.z(99999999),
				microAct.ctx.fixed(),
			]);
			const tween = microAct.root.tween(1, 0, fadeOutTime, (p) => obj.opacity = p);
			return tween;
		},

		time: () => microAct.time,
		mousePos: () => microAct.mousePos,
		// @ts-ignore
		onButtonPress: (...args) => microAct.root.onButtonPress(...args),
		// @ts-ignore
		onButtonDown: (...args) => microAct.root.onButtonDown(...args),
		// @ts-ignore
		onButtonRelease: (...args) => microAct.root.onButtonRelease(...args),

		tween: microAct.root.tween,
		loop: microAct.root.loop,
		wait: microAct.root.wait,

		// If spr starts with "@" the ID rule will be ignored
		sprite: !game ? k.sprite : (spr, opt) => {
			// don't modify spr, keep its value, only change on set
			const initialSpr = spr;

			// @ is for "crew sprites", they're prefixed with @
			// # is to ignore game prefix (eg: bomb)
			if (typeof spr == "string") {
				if (spr.startsWith("#")) spr = spr.slice(1);
				else if (!spr.startsWith("@")) spr = `${gameKey}-${spr}`;
			}
			const spriteComp = k.sprite(spr, opt);

			return mergeWithRef(spriteComp, {
				get sprite() {
					if (spriteComp.sprite.startsWith(`${gameKey}-`)) return spriteComp.sprite.replace(`${gameKey}-`, "");
					else return spriteComp.sprite;
				},

				set sprite(val: string) {
					if (val.startsWith("#")) spriteComp.sprite = val.slice(1);
					else if (!val.startsWith("@")) spriteComp.sprite = `${gameKey}-${val}`;
					else spriteComp.sprite = val;
				},
			});
		},

		getSprite: !game ? k.getSprite : (name) => k.getSprite(name.startsWith("@") ? name.slice(1) : `${gameKey}-${name}`),

		drawSprite: !game ? k.drawSprite : (opt) => {
			return k.drawSprite({
				...opt,
				sprite: typeof opt.sprite == "string" ? !opt.sprite.startsWith("@") ? `${gameKey}-${opt.sprite}` : opt.sprite : opt.sprite,
			});
		},

		// # is to ignore game prefix
		// (eg: bomb runs on the game's microact, that's why the !game condition doesn't work)
		playSound: !game
			? (src, options) => {
				// @ts-ignore
				return microAct.channel.getChannel("sfx").playSound(src, options);
			}
			: (src, options) => {
				// if typeof src is string and it doesn't start with "@" then prefix the gamekey
				src = typeof src == "string" ? (src.startsWith("#") ? src.slice(1) : `${gameKey}-${src}`) : src as string | SoundData;
				const sound = microAct.channel.getChannel("sfx").playSound(src, options);
				return sound;
			},

		// # is to ignore game prefix
		playMusic: !game
			? (src, options) => {
				return microAct.channel.getChannel("music").playMusic(src, options);
			}
			: (src, options) => {
				// if typeof src is string and it doesn't start with "@" then prefix the gamekey
				src = typeof src == "string" ? (src.startsWith("#") ? src : `${gameKey}-${src}`) : src;
				const music = microAct.channel.getChannel("music").playMusic(src, options);
				return music;
			},

		setData(key, data) {
			return k.setData(`${gameKey}-${key}`, data);
		},

		getData(key, def) {
			return k.getData(`${gameKey}-${key}`, def);
		},

		// # Microgame specific functions here
		// These would not be on the KAPLAYCtx

		get speed() {
			return microDirector.speed;
		},

		get lives() {
			return microDirector.lives;
		},

		get score() {
			return microDirector.score;
		},

		timeLeft() {
			return microDirector.timeLeft;
		},

		setResult(result) {
			microDirector.lastGameResult = result;
		},

		getResult() {
			return microDirector.lastGameResult;
		},
		onTimeout(action) {
			return microDirector.onTimeout(action);
		},

		finishGame() {
			microDirector.finish();
		},

		setRoundData(data) {
			microDirector.gamesData[gameKey] = data;
		},

		getRoundData(key = gameKey) {
			return microDirector.gamesData[key];
		},

		setBombSprite(spr) {
			// only stores the currentBombSprite, when bomb is instantiated it will look up this value
			microDirector.currentBombSprite = spr;
		},

		setCursor(spr) {
			k.getGameCursor().setSprite(spr);
		},

		getCursor() {
			return k.getGameCursor().sprite;
		},
	} as MicrogameContext;
}

export default createMicrogameContext;
