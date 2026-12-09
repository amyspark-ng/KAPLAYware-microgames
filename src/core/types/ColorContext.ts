import MicrogameContext from "./MicrogameContext.ts";
import PKAPLAYCtx from "./pluggedKaplay.ts";

/**
 * Small modified context for choosing a color for your game's background.
 */
export type ColorContext = {
	readonly speed: MicrogameContext["speed"];
	readonly lives: MicrogameContext["lives"];
	rgb: PKAPLAYCtx["rgb"];
	mulfok: PKAPLAYCtx["mulfok"];
};
