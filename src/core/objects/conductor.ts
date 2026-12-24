import { GameObj, KEventController } from "kaplay";
import { MicroAct } from "../functions/MicroAct.ts";
import MicrogameContext from "../types/MicrogameContext.ts";

/**
 * Small conductor type for beat counting stuff
 *
 * It's not technically a (game)Object but at the same time yes? Looks better in objects folder anyway
 */
export type Conductor = {
	time: number;
	bpm: number;
	beats: number;
	beatTime: number;
	paused: boolean;
	readonly beatInterval: number;
	destroy(): void;
	/** Function that runs every beat */
	onBeat(action: (beat: number, beatDuration: number) => void): KEventController;
	onUpdate: GameObj["onUpdate"];
};

export type ConductorOpt = {
	bpm?: number;
	parent?: GameObj;
	paused?: boolean;
};

/**
 * Creates a {@link Conductor `Conductor`}
 * @param microAct
 * @param bpm
 * @param parent
 * @param startPaused
 * @returns Conductor
 */
export function createConductor(ctx: MicrogameContext, opt?: ConductorOpt): Conductor {
	opt = opt ?? {};
	let bpm = opt.bpm ?? 140;
	let currentBeat = -1;
	let beatTime = 0;
	let time = 0;
	let beatInterval = 60 / bpm;
	let paused = opt.paused ?? false;
	const obj = ctx.add([]);
	const beatHitController = obj.add([]);

	obj.onUpdate(() => {
		if (paused) return;
		beatInterval = 60 / bpm;
		time = (time + ctx.dt()) % 60;

		beatTime = time / beatInterval;
		const oldBeat = Math.floor(currentBeat);
		currentBeat = Math.floor(beatTime);
		if (currentBeat != oldBeat) {
			beatHitController.trigger("beat", currentBeat, beatInterval);
		}
	});

	return {
		onBeat(action) {
			return beatHitController.on("beat", action);
		},
		get beatTime() {
			return beatTime;
		},
		get beats() {
			return Math.floor(currentBeat);
		},
		set bpm(val: number) {
			bpm = val;
		},
		get bpm() {
			return bpm;
		},
		get beatInterval() {
			return beatInterval;
		},
		get paused() {
			return paused;
		},
		set paused(val: boolean) {
			paused = val;
		},
		set time(val: number) {
			time = 0;
		},
		get time() {
			return time;
		},
		destroy() {
			obj.destroy();
			beatHitController.clearEvents();
		},
		onUpdate: (action) => obj.onUpdate(action),
	};
}
