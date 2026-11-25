import { KAPLAYCtx } from "kaplay";
import mulfokPlug from "../plugins/mulfok.ts";
import { confettiPlug } from "../plugins/confetti.ts";
import { crew } from "@kaplayjs/crew";
import k from "../../kaplay.ts";

type MulfokPlug = ReturnType<typeof mulfokPlug>;
type ConfettiPlug = ReturnType<typeof confettiPlug>;
type CrewPlug = ReturnType<typeof crew>;

/** A modification of {@link KAPLAYCtx `KAPLAYCtx`} with plugins */
type PKAPLAYCtx = typeof k & MulfokPlug & ConfettiPlug & CrewPlug;

export default PKAPLAYCtx;
