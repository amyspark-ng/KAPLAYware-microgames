import { AreaComp, AreaCompOpt, Asset, Cursor, KAPLAYCtx, SpriteComp, SpriteCompOpt, SpriteData } from "kaplay";
import { assets } from "@kaplayjs/crew";

type Friend = keyof typeof assets | `${keyof typeof assets}-o`;
type AtFriend = `@${Friend}`;

export function modifyPlug(k: KAPLAYCtx) {
	const oldArea = k.area;
	const oldSprite = k.sprite;

	return {
		area(opt: AreaCompOpt & { clickCursor?: Cursor; }): AreaComp & { area: AreaComp["area"] & { clickCursor: Cursor; }; } {
			const area = oldArea(opt) as AreaComp & { area: AreaComp["area"] & { clickCursor: Cursor; }; };
			area.area.clickCursor = opt?.clickCursor ?? null;
			return area;
		},
		// can't make it so SpriteComp.sprite is also AtFriend
		sprite(spr: AtFriend | SpriteData | Asset<SpriteData>, opt?: SpriteCompOpt): SpriteComp {
			return oldSprite(spr, opt);
		},
	};
}

export default modifyPlug;
