import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const [AUTHOR = "null", ID = "null"] = process.argv.slice(2);

const content = `import createMicrogame from "../../../src/core/functions/createMicrogame.ts";

export default createMicrogame({
	authorId: "${AUTHOR}",
	id: "${ID}",
	// Type your prompt here related to the ID, something like "JUMP"!
	displayName: "PROMPT!",
	// Type your game's description here, check the type for ideas
	description: "My game made by me, thanks :)",
	// Is there anyone you want to thank? Add here!
	credits: "I want to thank my mom",
	// Optional, the sprite you'd want to use instead of the prompt, you can animate it yourself :) 
	promptSprite: "prompty",
	bgColor: [31, 16, 42],
	// The input of your game, the possible options are "arrowkeys", "space", "arrowkeys + space", "mouse"
	input: "arrowkeys",
	// Whether the default game's cursor should be hidden while the game is running
	hideCursor: false,
	// The probability of your game unlocking in a gacha-based system
	gachaProbability: 30,
	urlPrefix: "authors/${AUTHOR}/${ID}/",
	duration: 8,
	iconUrl: "sprites/icon.png",
	async load(ctx) {
		return Promise.all([
			// ctx.loadSprite("player", "sprites/player.png"),
			// ctx.loadSound("explosion", "sounds/explosion.png"),
		]);
	},
	start(ctx) {
	},
});
`;

const authorContent = `{
	"id": "${AUTHOR}",
	"displayName": "${AUTHOR}",
	"link": "${AUTHOR}",
	"newgroundsProfile": "undefined"
}
`;

const gameDir = join("authors", AUTHOR, ID);
const filePath = join(gameDir, "main.js");

try {
	// creates the author and ID folders
	await mkdir(gameDir, { recursive: true });

	// creates the assets folders
	await mkdir(join(gameDir, "sprites"), { recursive: true });
	await copyFile("public/shared/sprites/icon.png", join(gameDir, "sprites", "icon.png"));
	await mkdir(join(gameDir, "sounds"), { recursive: true });

	// creates the main file and writes content to it
	await writeFile(filePath, content, "utf8");

	// create author.json if it doesn't exist already
	const authorJsonPath = join("authors", AUTHOR, "author.json");

	try {
		await mkdir(dirname(authorJsonPath), { recursive: true });
		// creates the main file and writes content to it
		await writeFile(authorJsonPath, authorContent, "utf8");
	}
	catch (error) {
		// EEXIST means author.json already exists
		if (error.code !== "EEXIST") {
			console.error("Failed to create author.json:", error);
		}
	}

	console.log(`KAPLAYWARE: Created ${filePath} successfully! Make sure to check your author.json is up-to-date too!`);
}
catch (err) {
	console.error("Error:", err);
}

// TODO: make it check if there's already a microgame with that prompt, just tell the user don't prohibit it
// TODO: make it throw an error if there's already a microgame with that prompt by the same author
