import { Author } from "./core/types/author.ts";
import Microgame from "./core/types/microgame.ts";

// TODO: type properly
export const GLOBAL_STATE = {
	loadedMicrogames: [] as string[],
	microgames: [] as Microgame[],
	authors: {} as Record<string, Author>,
};

export default GLOBAL_STATE;
