import Microgame from "./core/types/microgame.ts";

/**
 * Returns a copy of the object where it'll only have the keys you pass as param
 * @param obj The object
 * @param keys The keys you want to maintain in the object
 * @returns The new object with only those keys
 */
export function pickKeysInObj<T extends any, R extends keyof T>(obj: T, keys: R[]) {
	return keys.reduce((result: Pick<T, R>, prop) => {
		result[prop] = obj[prop];
		return result;
	}, {} as Pick<T, R>);
}

/**
 * Returns a copy of the object without the keys you pass as param
 * @param obj The object
 * @param keys The keys you want to remove from the object
 * @returns The new object with those keys removed
 */
export function omitKeysInObj<T extends object, R extends keyof T>(obj: T, keys: R[]): Omit<T, R> {
	const result = { ...obj };
	for (const key of keys) delete result[key];
	return result;
}

/** Merge 2 objects and returns a proper cool reference to both, also typed
 * @param obj1
 * @param obj2
 * @returns A merged object with proper typing
 */
export function mergeWithRef<T extends any, R extends any>(obj1: T, obj2: R) {
	// some crazy code to merge them together
	const result = {} as T & R;

	Object.defineProperties(result, {
		...Object.getOwnPropertyDescriptors(obj1),
		...Object.getOwnPropertyDescriptors(obj2),
	});

	return result;
}

/**
 * Does the thing where if the number is below then goes to top and visceversa
 * @param index The current index
 * @param change The change between the indexes
 * @param totalAmount The total amounts of elements
 */
export function scrollIndex(index: number, change: number, totalAmount: number) {
	if (totalAmount == 0) throw new Error("totalAmount cannot be 0");
	// why was this so hard to figure out??
	if (change > 0) {
		if (index + change > totalAmount - 1) index = 0;
		else index += change;
	}
	else if (change < 0) {
		if (index - Math.abs(change) < 0) index = totalAmount - 1;
		else index -= Math.abs(change);
	}

	return index;
}

/**
 * Gets the unique key to find a microgame.
 * @param game The Microgame.
 * @returns The key as a "string".
 */
export function getGameKey(game: Microgame): string {
	return `${game.authorId}:${game.id}`;
}

/**
 * Gets the base url for loading an asset in a microgame, takes into account wheter you're running it from the module "TESTER" or "GAME"
 */
export function getLoadingRoot(microgame: Microgame) {
	return import.meta.env.MODULE == "TESTER" ? `./${microgame.urlPrefix}` : `../microgames/${microgame.urlPrefix}`;
}
