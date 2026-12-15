import { Conductor, createConductor } from "./conductor.ts";
import { MicroAct } from "../functions/MicroAct.ts";
import { GameObj, KEventController, PosComp, SpriteComp } from "kaplay";
import { MicroDirector } from "../functions/MicroDirector.ts";

/** Little game object that explodes :D */
export type Bomb = {
	/** The root GameObj */
	root: GameObj<PosComp>;
	bombSpr: GameObj<SpriteComp>;
	destroy(): void;
	/** Will start a conductor which will explode the bomb in 4 beats (tick, tick, tick, BOOM!) */
	lit(bpm?: number): void;
	/** Turns off the bomb */
	extinguish(): void;
	explode(): void;
	exists(): boolean;
	onExplode(action: () => void): KEventController;
	setSprite(spr: string): void;
	tick(): void;

	readonly isLit: boolean;
	readonly conductor: Conductor;
	readonly hasExploded: boolean;
};

/**
 * Adds a {@link Bomb `GameBomb`} to explode mueheheh.
 * @param microAct
 * @param duration If this exists, it will burn the fuse over an amount of time
 * @returns GameBomb
 */
export function addBomb(microAct: MicroAct, duration?: number): Bomb {
	const ctx = microAct.ctx;
	let isLit = false;

	const BOMB_POS = ctx.vec2(40, ctx.height() - 40);
	let beatsLeft = 3;

	const bomb = microAct.root.add([
		ctx.z(9999),
		ctx.pos(),
		ctx.fixed(),
		"bomb",
		{
			conductor: createConductor(microAct, 140, microAct.root, true),
		},
	]);

	// Have to use # so it ignores game key
	const bombSpr = bomb.add([
		ctx.sprite("#bomb"),
		ctx.pos(BOMB_POS),
		ctx.anchor("center"),
		ctx.scale(),
		ctx.color(),
		ctx.z(999),
		"bombSpr",
	]);

	const cordstart = bomb.add([
		ctx.sprite("#bomb-cord-start"),
		ctx.pos(29, 528),
		ctx.z(998),
	]);

	const cord = bomb.add([
		ctx.sprite("#bomb-cord", { tiled: true, width: ctx.width() / 2 }),
		ctx.pos(69, 528),
		ctx.z(998),
	]);

	const cordtip = cord.add([
		ctx.sprite("#bomb-cord-tip"),
		ctx.pos(cord.width, 24),
		ctx.anchor("center"),
		ctx.opacity(),
		ctx.z(998),
	]);

	const fuse = cordtip.add([
		ctx.sprite("#bomb-fuse"),
		ctx.pos(0, 22),
		ctx.anchor("center"),
		ctx.scale(),
		ctx.opacity(),
		ctx.z(999),
	]);

	let longSizzling = microAct.channel.playSound("bomb-long-sizzling", { volume: 0 });
	let movingFuse = false;
	bomb.onUpdate(() => {
		if (!duration) {
			if (beatsLeft < -1) return;

			const width = microAct.ctx.lerp(cord.width, ((microAct.ctx.width() / 2) / 3) * beatsLeft, 0.75);
			cord.width = width;
			cordtip.pos.x = width + 31;

			if (beatsLeft == 0 && !movingFuse) {
				if (cordstart.exists()) cordstart.destroy();
				fuse.pos.x -= 20;
				cordtip.opacity = 0;
				movingFuse = true;
				microAct.root.tween(fuse.pos.y, fuse.pos.y - 30, bomb.conductor.beatInterval, (p) => fuse.pos.y = p);
			}
		}
		else {
			const width = ctx.map(microAct.ctx.timeLeft(), 0, duration, 0, ctx.width() / 2 + 250);
			cord.width = width;
			cordtip.pos.x = width + 31;

			if (width < (ctx.width() / 2 + 250) / 4 * beatsLeft) {
				tick();
			}
			else if (width == 0 && !hasExploded) {
				// tick one more time...
				explode();
				longSizzling.stop();
				microAct.channel.clearAudio(longSizzling);
			}

			longSizzling.volume = ctx.map(width, 0, ctx.width() / 2 + 250, 1, 0);
			// TODO:
			// move the fuse somehow so it does feel like it's burning
			// add sparkles like chispitas
		}
	});

	function destroy() {
		if (bomb.exists()) bomb.destroy();
		bomb.conductor.destroy();
		// pauseCheckEv.cancel();
	}

	let hasExploded = false;
	// TODO: do a cooler explode function for duration
	function explode() {
		if (hasExploded) return;

		if (!duration) {
			bomb.trigger("explode");
			destroy();
			microAct.ctx.addKaboom(bombSpr.pos, { speed: 1, comps: [microAct.ctx.z(1000)] });
			microAct.channel.playSound("bomb-explosion");
			hasExploded = true;
		}
		else {
			bomb.trigger("explode");
			ctx.setCamScale(1);
			ctx.setCamPos(ctx.center());
			ctx.setCamRot(0);
			// make bomb not fixed
			bomb.fixed = false;

			// zoom to the bomb in the corner
			ctx.tween(ctx.getCamScale(), ctx.vec2(5), 0.35, (p) => ctx.setCamScale(p), ctx.easings.easeOutQuint);
			ctx.tween(ctx.getCamPos(), BOMB_POS.add(-40, 40), 0.35, (p) => ctx.setCamPos(p), ctx.easings.easeOutQuint);
			ctx.wait(0.35, () => {
				ctx.tween(ctx.getCamScale(), ctx.vec2(1), 1.5, (p) => ctx.setCamScale(p), ctx.easings.easeOutQuint);
				ctx.setCamPos(ctx.center());
				let volume = 1;
				destroy();
				ctx.shake(100, 10);
				ctx.loop(0.35, () => {
					volume -= 0.1;
					microAct.channel.playSound("bomb-explosion", { volume: volume, speed: 0.85 });
				}, 10);
			});

			hasExploded = true;
		}
	}

	const numberText = bomb.add([
		ctx.text("", { align: "center" }),
		ctx.pos(bombSpr.pos.sub(5, 40)),
		ctx.color(ctx.BLACK),
		ctx.opacity(0),
		ctx.anchor("center"),
		ctx.scale(),
		ctx.rotate(),
		ctx.z(999),
	]);

	function tick() {
		if (!bombSpr.exists()) return;

		if (beatsLeft > 0) {
			beatsLeft--;
			const tweenMult = 2 - beatsLeft + 1; // goes from 1 to 3;
			microAct.root.tween(ctx.vec2(1).add(0.33 * tweenMult), ctx.vec2(1).add((0.33 * tweenMult) / 2), 0.5 / 3, (p) => bombSpr.scale = p, ctx.easings.easeOutQuint);
			microAct.channel.playSound("bomb-tick", { detune: 25 * 2 - beatsLeft });
			if (beatsLeft == 2) bombSpr.color = ctx.YELLOW;
			else if (beatsLeft == 1) bombSpr.color = ctx.RED.lerp(ctx.YELLOW, 0.5);
			else if (beatsLeft == 0) bombSpr.color = ctx.RED;

			numberText.opacity = 1;
			numberText.color = bombSpr.color;
			numberText.text = (beatsLeft + 1).toString();
			numberText.pos = numberText.pos.sub(1, 0);
			numberText.onUpdate(() => {
				if (beatsLeft <= 1) numberText.angle = ctx.lerp(numberText.angle, ctx.wave(-25, 25, ctx.time() * 15), 0.5);
				if (beatsLeft == 0) numberText.scale = ctx.lerp(numberText.scale, ctx.vec2(1, ctx.wave(0.75, 1.5, ctx.time() * 30)), 0.5);
			});
			microAct.root.tween(ctx.vec2(1).add(0.16 * tweenMult), ctx.vec2(1).add((0.16 * tweenMult) / 2), 0.5 / 3, (p) => numberText.scale = p, ctx.easings.easeOutQuint);
		}
		else explode();
	}

	function lit(bpm = 140) {
		isLit = true;
		bomb.conductor.bpm = bpm;
		bomb.conductor.paused = false;
		bomb.conductor.onBeat((beat, beatDuration) => {
			tick();
			if (beat == 4) destroy();
		});
	}

	function extinguish() {
		// when timeOut and you win, it explodes and since you won it runs extinguish
		// which access fuse, which it shouldn't because when it explodes the parent is destroyed
		if (hasExploded) return;
		if (beatsLeft < 1) return; // if still beats left it's too late to extinguish animation
		isLit = false;
		bomb.conductor.destroy();

		microAct.root.tween(bombSpr.color, ctx.WHITE, bomb.conductor.beatInterval * 0.9, (p) => bombSpr.color = p);
		fuse.fadeOut(bomb.conductor.beatInterval / 3).onEnd(() => fuse.destroy());
		numberText?.fadeOut(bomb.conductor.beatInterval / 3).onEnd(() => numberText.destroy());
		// TODO: make a smoke animation here or something
		microAct.channel.playSound("bomb-extinguish", { detune: ctx.rand(-10, 10) });
		microAct.channel.playSound("bomb-flower", { detune: ctx.rand(-10, 10) });
		cordtip.play("a");
	}

	return {
		/** The root GameObj */
		root: bomb,
		bombSpr,
		destroy,
		lit,
		extinguish,
		explode,
		tick,

		setSprite(spr) {
			bombSpr.sprite = spr;
		},

		exists() {
			return bomb.exists();
		},

		onExplode(action: () => void) {
			return bomb.on("explode", action);
		},

		get isLit() {
			return isLit;
		},

		get conductor() {
			return bomb.conductor;
		},

		get hasExploded() {
			return hasExploded;
		},
	};
}

/**
 * Sets up the timer at the start of a microgame to explode the bomb
 * @param microAct
 * @param microDirector
 * @param duration When passed, it will activate an alt behaviour. This makes it so at half time, the bomb appears, divides its duration into 4 and at every fourth it ticks()
 * @returns A function that will return the bomb when it exists. smart eh?
 */
export function setupExplosive(microAct: MicroAct, microDirector: MicroDirector, duration?: number) {
	let bomb: Bomb = null;
	let hasSetResult = false;
	let timeAtBombAppear = undefined as number;
	let tick = 4;

	microAct.ctx.add([]).onUpdate(() => {
		if (microDirector.finished) return;

		if (duration < 60) {
			// 140 IT'S THE HARDCODED BPM
			const beatInterval = 60 / (140 * microDirector.speed);
			const beatsLeft = microDirector.timeLeft / (60 / (140 * microDirector.speed));

			// if by the time the bomb is supposed to be added there's already a result don't add, it will end anyways
			if (beatsLeft <= 4 && bomb == null && microDirector.lastGameResult == undefined) {
				timeAtBombAppear = microDirector.timeLeft;
				bomb = addBomb(microAct);
				bomb.bombSpr.sprite = microDirector.currentBombSprite;
				bomb.root.pos = microAct.ctx.vec2(0, 70);
				const ctx = microAct.ctx;
				microAct.root.tween(
					bomb.root.pos,
					ctx.vec2(0, -10),
					beatInterval,
					(p) => bomb.root.pos = p,
					ctx.easings.easeOutQuint,
				);
			}

			if (beatsLeft <= 3 && bomb && !bomb.isLit) {
				bomb.lit(140 * microDirector.speed);
			}

			// check when lastGameResult changes to know when to clear the bomb
			if (microDirector.lastGameResult && !hasSetResult) {
				hasSetResult = true;
				if (bomb?.exists() && microDirector.lastGameResult == "win") bomb.extinguish();
			}
		}
		else {
			if (microDirector.timeLeft / duration <= 0.5 && bomb == null && microDirector.lastGameResult == undefined) {
				timeAtBombAppear = microDirector.timeLeft;
				// bomb handles ticking behaviour there
				bomb = addBomb(microAct, microDirector.timeLeft);
				bomb.bombSpr.sprite = microDirector.currentBombSprite;
				bomb.root.pos = microAct.ctx.vec2(0, 70);
				const ctx = microAct.ctx;
				microAct.root.tween(
					bomb.root.pos,
					ctx.vec2(0, -10),
					60 / (140 * microDirector.speed),
					(p) => bomb.root.pos = p,
					ctx.easings.easeOutQuint,
				);
			}
		}
	});

	return () => {
		return bomb;
	};
}
