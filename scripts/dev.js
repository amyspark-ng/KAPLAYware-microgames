import { spawn } from "child_process";

const [AUTHOR = "null", ID = "null", SPEED = 1] = process.argv.slice(2);

spawn("vite", [], {
	shell: true,
	stdio: "inherit",
	env: {
		...process.env,
		AUTHOR,
		ID,
		SPEED,
		MODULE: "TESTER",
	},
});
