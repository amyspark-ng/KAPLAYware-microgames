import Microgame from "../types/microgame.ts";

type Loaders = Record<string, () => Promise<{ default: Microgame; }>>;

// TODO:
// import.meta.glob<{ default: Microgame; }>("../authors/*/*/main.{js,ts}");
// necessary for microgames to load, path is a parameter since in KAPLAYWARE microgames will be in a different path
export function createMicrogameLoader(path: string): Loaders {
	return import.meta.glob<{ default: Microgame; }>("../authors/*/*/main.{js,ts}");
}
// do the same for authors (createAuthorsLoader)

/**
 * Gets the Microgame's info without actually loading its assets.
 * @param author
 * @param id
 * @returns A _promised_ {@link Microgame `Microgame`}
 */
export async function fetchMicrogame(path: string, loaders: Loaders): Promise<Microgame> {
	const importer = loaders[path];
	if (!importer) throw new Error(`Microgame not found at ${path}`);

	let microgame: Microgame;
	try {
		microgame = (await importer()).default;
	}
	catch (e) {
		throw new Error(`Failed to import ${path}`, { cause: e });
	}

	if (!microgame) throw new Error(`${path} has no default export. Use "export default createMicrogame({...})"`);

	return microgame;
}
