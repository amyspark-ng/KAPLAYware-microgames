import { IS_TESTER } from "../../paths.ts";
import Microgame from "../types/microgame.ts";

type MicrogameLoaders = Record<string, () => Promise<{ default: Microgame; }>>;

/**
 * Gets all the loader things for fetching the microgames
 * @returns The loaders
 */
export function createMicrogameLoader(): MicrogameLoaders {
	// Invalid glob import syntax: Could only use literals
	// the path is relative to the file it's done in
	if (IS_TESTER) return import.meta.glob<{ default: Microgame; }>("../../../authors/*/*/main.{js,ts}");
	else {
		if (import.meta.env.ONLY_BASE) {
			return import.meta.glob<{ default: Microgame; }>("../../../../microgames/authors/amyspark-ng/*/main.{js,ts}");
		}
		return import.meta.glob<{ default: Microgame; }>("../../../../microgames/authors/*/*/main.{js,ts}");
	}
}

/**
 * Gets the Microgame's info without actually loading its assets.
 * @param path The path to the microgame (relative to the code)
 * @param loaders The loaders
 * @returns A _promised_ {@link Microgame `Microgame`}
 */
export async function fetchMicrogame(path: string, loaders: MicrogameLoaders): Promise<Microgame> {
	const importer = loaders[path];
	if (!importer) throw new Error(`Microgame not found at ${path}`);

	let microgame: Microgame;
	try {
		microgame = (await importer()).default;
	}
	catch (e) {
		throw new Error(`KAPLAYWARE: Failed to import ${path}`, { cause: e });
	}

	if (!microgame) throw new Error(`KAPLAYWARE: ${path} has no default export. Use "export default createMicrogame({...})"`);

	return microgame;
}
