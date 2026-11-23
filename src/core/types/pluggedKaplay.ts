import { KAPLAYCtx } from "kaplay";
import mulfokPlug from "../plugins/mulfok";
import { confettiPlug } from "../plugins/confetti";

type MulfokPlug = ReturnType<typeof mulfokPlug>;
type ConfettiPlug = ReturnType<typeof confettiPlug>;

/** A modification of {@link KAPLAYCtx `KAPLAYCtx`} with plugins */
type PKAPLAYCtx = KAPLAYCtx & MulfokPlug & ConfettiPlug;

export default PKAPLAYCtx;
