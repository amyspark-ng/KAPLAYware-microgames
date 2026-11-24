import kaplay from "kaplay";
import { crew } from "@kaplayjs/crew";
import mulfokPlug from "./core/plugins/mulfok.ts";
import confettiPlug from "./core/plugins/confetti.ts";

const k = kaplay({
	plugins: [crew, mulfokPlug, confettiPlug],
});

export default k;
