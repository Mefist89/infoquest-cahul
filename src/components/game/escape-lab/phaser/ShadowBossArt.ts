import type Phaser from "phaser";

import shadow from "../../../../../public/game/sprites/shadow-boss-v1.animations.json";

type BossView = "city" | "platformer";

export function preloadShadowBoss(scene: Phaser.Scene) {
  scene.load.atlas(shadow.textureKey, shadow.imageUrl, shadow.atlasUrl);
}

export function shadowBossHeight(view: BossView) {
  return shadow[view].visibleHeight;
}

/** Artwork is anchored to the existing mission trigger's ground position. */
export function addShadowBoss(scene: Phaser.Scene, view: BossView, x: number, feetY: number, depth: number) {
  const pose = shadow[view];
  const animationKey = `${shadow.textureKey}-${view}-idle`;
  if (!scene.anims.exists(animationKey)) {
    scene.anims.create({
      key: animationKey,
      frames: pose.frames.map((frame) => ({ key: shadow.textureKey, frame })),
      frameRate: shadow.frameRate,
      repeat: shadow.repeat,
    });
  }
  scene.add.ellipse(x, feetY - 1, view === "city" ? 40 : 54, 12, 0x020617, 0.45)
    .setDepth(depth - 1);
  return scene.add.sprite(x, feetY, shadow.textureKey, pose.frames[0])
    .setOrigin(shadow.feetOrigin.x, shadow.feetOrigin.y)
    .setDisplaySize(pose.displaySize, pose.displaySize)
    .setDepth(depth)
    .play(animationKey);
}
