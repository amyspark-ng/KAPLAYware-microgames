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
	/**
	 * Current author
	 */
	AUTHOR: import.meta.env.AUTHOR == "null" ? "amyspark-ng" : import.meta.env.AUTHOR,
	/**
	 * Current ID
	 */
	ID: import.meta.env.ID == "null" ? "collect" : import.meta.env.ID,
	/**
	 * Current speed
	 */
	SPEED: import.meta.env.SPEED ?? 1,
};

export default GLOBAL_STATE;
