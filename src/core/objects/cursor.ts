import { GameObj } from "kaplay";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";

// FOR SOME REASON EXPORTING AS DEFAULT CAUSES WEIRD BEHAVIOUR, DO NOT
export let GAME_CURSOR: GameObj<{
	hide: boolean;
}> = null;

export function loadCursor(k: PKAPLAYCtx) {
	k.loadCrew("sprite", "cursor-o", "cursor");
	k.loadCrew("sprite", "pointer-o", "pointer");
	k.loadCrew("sprite", "knock-o", "knock");

	k.onLoad(() => {
		let cursor = k.add([
			k.sprite("cursor"),
			k.pos(k.mousePos()),
			k.anchor("center"),
			k.stay(),
			k.z(999999),
			k.scale(1.5),
			k.opacity(),
			k.fixed(),
			{
				hide: false,
			},
		]);

		cursor.onUpdate(() => {
			cursor.pos = k.mousePos().add(cursor.width / 2, cursor.height / 2);
			cursor.opacity = k.lerp(cursor.opacity, cursor.hide ? 0 : 1, 0.5);
			// TODO: include new logic once misa's PR gets merged #1216
		});

		GAME_CURSOR = cursor;
	});
}
