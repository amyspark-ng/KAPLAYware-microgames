import { defineConfig } from "vite";

export default defineConfig({
	// index.html out file will start with a relative path for script
	base: "./",
	server: {
		port: 4000,
	},
	build: {
		// disable this for low bundle sizes
		sourcemap: true,
	},
	define: {
		"import.meta.env.AUTHOR": JSON.stringify(process.env.AUTHOR ?? ""),
		"import.meta.env.ID": JSON.stringify(process.env.ID ?? ""),
		"import.meta.env.SPEED": process.env.SPEED ?? 1,
		"import.meta.env.MODULE": JSON.stringify(process.env.MODULE),
	},
});
