import { copyFile, mkdir, writeFile } from "node:fs/promises";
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

	console.log(`Created ${filePath} successfully!`);
}
catch (err) {
	console.error("Error:", err);
}
