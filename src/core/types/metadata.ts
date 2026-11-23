import MicrogameAuthor from "./author.ts";

export default interface MicrogamesMetadata {
	authors: Record<string, MicrogameAuthor>;
}
