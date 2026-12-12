import { GameObj } from "kaplay";
import PKAPLAYCtx from "../types/pluggedKaplay.ts";

// TODO: make a more robust and modulable cursor, so it also works in KAPLAYware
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
		});

		GAME_CURSOR = cursor;
	});
}

// for clicking stuff mouse
// pointerTxt.onClick(() => {
//     const oc = pointerTxt.area.cursor;
//     pointerTxt.area.cursor = "crosshair";
//     pointerTxt.onMouseRelease(() => pointerTxt.area.cursor = oc);
// });
