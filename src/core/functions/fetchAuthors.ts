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
