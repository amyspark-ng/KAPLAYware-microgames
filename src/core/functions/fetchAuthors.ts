import { Author } from "../types/author.ts";

/**
 * Discovers and fetches all the authors
 * @returns A _promised_ Record<string, {@link Author `Author`}>
 */
export async function fetchAuthors(authorFiles: Record<string, Author>): Promise<Record<string, Author>> {
	const authors: Record<string, Author> = {};

	for (const [path, author] of Object.entries(authorFiles)) {
		if (!author.id) throw new Error(`KAPLAYWARE: ${path} is missing "id"`);
		if (authors[author.id]) throw new Error(`KAPLAYWARE: duplicate author id "${author.id}" (in ${path})`);
		authors[author.id] = author;
	}

	return authors;
}

/**
 * @param type Gets the path depending on if you're running from submodule or game
 * @returns The loaders for the contents of the .json files
 */
export function createAuthorsLoader(type: "submodule" | "game") {
	if (type == "submodule") return import.meta.glob<Author>("../../../authors/*/author.json", { eager: true, import: "default" });
	else return null; // TODO: when game is being done do this
}
