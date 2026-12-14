interface ImportMetaEnv {
	/** The imported author of the microgame */
	readonly AUTHOR: string;
	/** The imported ID of the microgame */
	readonly ID: string;
	/** The SPEED of the microgames */
	readonly SPEED: number;
	/** Whether an asset function is being run in the actual game or the tester, used for calculating paths */
	readonly MODULE: "TESTER" | "GAME";
}
