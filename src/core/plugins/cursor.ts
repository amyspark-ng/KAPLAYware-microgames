// bomb and conductor are added and deleted within the same scope, cursor is needed all throughout the game, that is why it's a plugin
import { GameObj, KAPLAYCtx, PosComp, SpriteComp } from "kaplay";

/**
 * The cursor for the entire game, just a small sprite with some features
 */
type GameCursor = GameObj<
	| PosComp
	| SpriteComp
	| {
		followMouse: boolean;
		outline: boolean;
		hide: boolean;
		/**
		 * Set the sprite of the cursor.
		 * @param spr
		 */
		setSprite(spr: "cursor" | "pointer" | "down" | "like"): void;
	}
>;

/**
 * Cursor plugin
 */
export function cursorPlug(k: KAPLAYCtx) {
	let cursor: GameCursor = null;
	let followMouse = true;
	let followingLerpiness = 1;

	return {
		loadCursor(url: string) {
			return k.loadSpriteAtlas(url, {
				"cursor": {
					"x": 0,
					"y": 0,
					"sliceX": 1,
					"sliceY": 2,
					"width": 28,
					"height": 64,
				},
				"pointer": {
					"x": 28,
					"y": 0,
					"sliceX": 1,
					"sliceY": 2,
					"width": 28,
					"height": 64,
				},
				"down": {
					"x": 56,
					"y": 0,
					"sliceX": 1,
					"sliceY": 2,
					"width": 28,
					"height": 64,
				},
				"like": {
					"x": 84,
					"y": 0,
					"sliceX": 1,
					"sliceY": 2,
					"width": 28,
					"height": 64,
				},
			});
		},
		createCursor() {
			const c = k.add([
				k.sprite("cursor"),
				k.pos(k.mousePos()),
				k.anchor("center"),
				k.stay(),
				k.layer("cursor"),
				k.scale(1.5),
				k.opacity(),
				k.fixed(),
				{
					hide: false,
					outline: false,
					set followMouse(v) {
						if (v == followMouse) return;
						followMouse = v;
						if (followMouse) {
							k.tween(0, 1, 0.75, (p) => followingLerpiness = p, k.easings.easeInSine);
						}
					},
					get followMouse() {
						return followMouse;
					},
					setSprite(spr) {
					},
					drawInspect() {
						k.drawCircle({
							radius: 5,
							color: k.BLUE,
						});
					},
				},
			]);

			let userSetSprite = "cursor";
			let isDown = false;
			const changeSprite = () => c.sprite = isDown ? "down" : userSetSprite;
			c.setSprite = (name: string) => {
				userSetSprite = name;
				changeSprite();
			};

			c.onButtonPress("click", () => {
				isDown = true;
				changeSprite();
			});

			c.onButtonRelease("click", () => {
				isDown = false;
				changeSprite();
			});

			c.onUpdate(() => {
				if (followMouse) {
					const pos = k.mousePos().add(c.width / 2, c.height / 2);
					c.pos = k.lerp(c.pos, pos, followingLerpiness);
				}
				c.opacity = k.lerp(c.opacity, c.hide ? 0 : 1, 0.5);
				c.frame = c.outline ? 1 : 0;
			});

			cursor = c;
			return cursor;
		},
		getGameCursor() {
			return cursor;
		},
	};
}
