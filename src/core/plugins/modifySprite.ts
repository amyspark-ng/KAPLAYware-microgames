import { AreaComp, AreaCompOpt, Asset, Cursor, KAPLAYCtx, SpriteComp, SpriteCompOpt, SpriteData } from "kaplay";
import { assets } from "@kaplayjs/crew";

type Friend = keyof typeof assets | `${keyof typeof assets}-o`;
type AtFriend = `@${Friend}`;

export function modifySpritePlug(k: KAPLAYCtx) {
	const oldSprite = k.sprite;

	return {
		// can't make it so SpriteComp.sprite is also AtFriend
		sprite(spr: AtFriend | SpriteData | Asset<SpriteData>, opt?: SpriteCompOpt): SpriteComp {
			return oldSprite(spr, opt);
		},
	};
}

export default modifySpritePlug;
