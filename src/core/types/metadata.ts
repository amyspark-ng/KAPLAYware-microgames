import MicrogameAuthor from "./author.ts";

// TODO should make it so game's also have info so you can credit individual people in your microgame
export default interface MicrogamesMetadata {
	authors: Record<string, MicrogameAuthor>;
}
