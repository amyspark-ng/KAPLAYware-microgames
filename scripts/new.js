import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [AUTHOR = "null", ID = "null"] = process.argv.slice(2);

const content = `import createMicrogame from "../../../src/core/functions/createMicrogame";

export default createMicrogame({
	author: "${AUTHOR}",
	id: "${ID}",
	bgColor: [31, 16, 42],
	prompt: Type your prompt here related to the ID, something like "JUMP"!,
	duration: 8,
	input: "arrowkeys",
	urlPrefix: "authors/${AUTHOR}/${ID}/",
	async load(ctx) {
		return Promise.all([
			ctx.loadSprite("icon", "sprites/icon.png"),
		]);
	},
	start(ctx) {
	},
});
`;

const gameDir = join("authors", AUTHOR, ID);
const filePath = join(gameDir, "main.js");

try {
	// creates the author and ID folders
	await mkdir(gameDir, { recursive: true });

	// creates the assets folders
	await mkdir(gameDir + "/sprites", { recursive: true });
	await copyFile("public/shared/sprites/icon.png", gameDir + "/sprites/icon.png");
	await mkdir(gameDir + "/sounds", { recursive: true });

	// creates the main file and writes content to it
	await writeFile(filePath, content, "utf8");

	// updates the metadata json
	try {
		const fileContent = await readFile("authors_metadata.json", "utf8");
		const data = JSON.parse(fileContent);

		// make sure that the key for that author exists
		if (!data["authors"][AUTHOR]) {
			data["authors"][AUTHOR] = {
				displayName: AUTHOR,
				link: "CHANGE YOUR LINK HERE",
				games: [ID],
			};
		}
		// if the key already exists
		else {
			data["authors"][AUTHOR]["games"].push(ID);
		}

		await writeFile("authors_metadata.json", JSON.stringify(data, null, 2), "utf8");
	}
	catch (error) {
		console.error("Failed to update JSON file:", error);
	}

	console.log(`Created ${filePath} successfully! Updated 'authors_metadata.json' too!`);
}
catch (err) {
	console.error("Error:", err);
}
