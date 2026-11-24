import kaplay from "kaplay";
import mulfokPlug from "./core/plugins/mulfok.ts";
import { confettiPlug } from "./core/plugins/confetti.ts";

const k = kaplay({
	plugins: [mulfokPlug, confettiPlug],
});

export default k;
