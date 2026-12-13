import { Author } from "./core/types/author.ts";
import Microgame from "./core/types/microgame.ts";

/**
 * Information that has to exist across the entire project
 */
export const GLOBAL_STATE = {
	/**
	 * Game keys of all the microgames that are loaded
	 */
	loadedMicrogames: [] as string[],
	/**
	 * All of the games that exist, they're not necessarily loaded
	 */
	microgames: [] as Microgame[],
	/**
	 * Information about the authors
	 */
	authors: {} as Record<string, Author>,
};

export default GLOBAL_STATE;
