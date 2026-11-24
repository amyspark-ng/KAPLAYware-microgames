// import { LoadContext } from "../assets/load_microgames";
// import { MicrogameContext } from "./context/game";

import { MicrogameContext } from "./MicrogameContext.ts";

/** The properties and the Microgame Interface */
export default interface Microgame {
	/** Must be the same as the author in metadata.json */
	author: string;
	id: string;
	/** The actual readable name that will show up when your game plays */
	prompt: string;
	urlPrefix: string;
	duration: number;
	bgColor: [number, number, number] | string;
	boss: boolean;
	input: "arrowkeys" | "mouse" | "mouseclick" | "all";
	/** The path where the icon.png is located, has to be loaded sepparately because it needs to exist for gametest screen regardless of if the microgame itself is loaded */
	// iconPath: string;
	// hideCursor: boolean;
	/**
	 * The function where your asset specific games are loaded
	 *
	 * By default, it uses the assets folder, so if you wanted to load circle.png you'd simply do:
	 * ```ts
	 * ctx.loadSprite("circle", "circle.png")
	 * ```
	 */
	// load?: (ctx: LoadContext) => Promise<any>;
	start: (ctx: MicrogameContext) => void;
}
