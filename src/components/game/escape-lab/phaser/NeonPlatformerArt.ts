import Phaser from "phaser";

import backgrounds from "../../../../../public/game/backgrounds/neon-platformer-v1.json";
import type { MissionId } from "../city-map-data";
import type { MovingPlatform, PlatformerLevel, PlatformRect } from "../platformer-levels";

type Theme = keyof typeof backgrounds;
const THEMES: Record<MissionId, Theme> = { 1: "office", 2: "server", 3: "lab", 4: "shadow" };

export function preloadNeonPlatformerArt(scene: Phaser.Scene, mission: MissionId) {
  const themes: Theme[] = mission === 1 ? ["office", "server"] : [THEMES[mission]];
  for (const theme of themes) {
    const art = backgrounds[theme];
    scene.load.image(art.textureKey, art.imageUrl);
  }
}

/** Environment artwork only. Collision bodies are created separately by PlatformerScene. */
export class NeonPlatformerArt {
  private powerShade: Phaser.GameObjects.Rectangle | null = null;
  private powerOn = false;
  private accent: number;

  constructor(private scene: Phaser.Scene, private level: PlatformerLevel) {
    this.accent = Number.parseInt(level.accent.slice(1), 16);
  }

  drawBackground() {
    const { worldW, worldH, missionId } = this.level;
    if (missionId === 1) {
      this.drawRoom(0, 1440, "office");
      this.drawRoom(1440, 1440, "server");
      this.drawRoom(2880, worldW - 2880, "server");
      this.powerShade = this.scene.add.rectangle(2880, 0, worldW - 2880, worldH, 0x030713, 0.4)
        .setOrigin(0).setDepth(1);
    } else {
      this.drawRoom(0, worldW, THEMES[missionId]);
    }

    // Keep distant equipment subdued behind the player's running/jumping plane.
    this.scene.add.rectangle(0, 286, worldW, 194, 0x020617, 0.16).setOrigin(0).setDepth(1);
    const structure = this.scene.add.graphics().setDepth(2);
    for (let x = 0; x < worldW; x += 480) {
      structure.fillStyle(0x080e18).fillRect(x, 0, 14, 416);
      structure.lineStyle(1, 0x64748b, 0.35).lineBetween(x + 13, 0, x + 13, 416);
      for (let y = 24; y < 416; y += 72) {
        structure.fillStyle(0x7b8796, 0.65).fillCircle(x + 7, y, 1.5);
      }
      const glow = this.scene.add.ellipse(x + 250, 155, 200, 140, this.accent, 1)
        .setAlpha(0.025).setBlendMode(Phaser.BlendModes.ADD).setDepth(1);
      this.scene.tweens.add({ targets: glow, alpha: 0.065, duration: 2200 + x % 900, yoyo: true, repeat: -1 });
    }
  }

  private drawRoom(startX: number, width: number, theme: Theme) {
    const key = backgrounds[theme].textureKey;
    const image = this.scene.textures.get(key).getSourceImage();
    const scale = this.level.worldH / image.height;
    const tileWidth = image.width * scale;
    for (let x = 0, index = 0; x < width; x += tileWidth, index++) {
      // Alternating mirrored panels join like wall bays without distorting the art.
      this.scene.add.image(startX + x, 0, key).setOrigin(0).setScale(scale)
        .setFlipX(index % 2 === 1).setDepth(0);
    }
  }

  setPowerOn(on: boolean) {
    if (on === this.powerOn) return;
    this.powerOn = on;
    if (this.powerShade) this.scene.tweens.add({ targets: this.powerShade, alpha: on ? 0 : 1, duration: 650 });
  }

  drawPlatform(g: Phaser.GameObjects.Graphics, p: PlatformRect, color = this.accent) {
    const floor = p.style === "floor";
    g.fillStyle(0x000000, 0.4).fillRect(p.x + 2, p.y + 5, p.w, p.h);
    g.fillGradientStyle(0x364353, 0x364353, 0x101722, 0x101722, 1);
    g.fillRect(p.x, p.y, p.w, p.h);
    g.fillStyle(0x080e17).fillRect(p.x + 3, p.y + 6, Math.max(1, p.w - 6), Math.max(1, p.h - 9));

    const panelWidth = floor ? 64 : 28;
    for (let x = p.x + 4; x < p.x + p.w - 4; x += panelWidth) {
      const width = Math.min(panelWidth - 3, p.x + p.w - x - 3);
      g.fillStyle(0x263140).fillRect(x, p.y + 7, width, Math.max(1, p.h - 12));
      g.lineStyle(1, 0x94a3b8, 0.14).lineBetween(x + 1, p.y + 8, x + width - 1, p.y + p.h - 5);
      if (floor) {
        g.fillStyle(0x8795a5, 0.6).fillCircle(x + 4, p.y + 12, 1.3);
        g.fillStyle(0x8795a5, 0.45).fillCircle(x + width - 4, p.y + p.h - 9, 1.3);
      }
    }
    g.fillStyle(0xa6b5c7, 0.65).fillRect(p.x + 1, p.y, p.w - 2, 1);
    g.fillStyle(color, 0.95).fillRect(p.x + 2, p.y + 1, p.w - 4, 3);
    g.fillStyle(color, 0.12).fillRect(p.x + 2, p.y + p.h, p.w - 4, 4);
    g.fillStyle(0x64748b).fillRect(p.x, p.y + 4, 3, Math.max(1, p.h - 5));
    g.fillRect(p.x + p.w - 3, p.y + 4, 3, Math.max(1, p.h - 5));
  }

  createLiftArt(platform: MovingPlatform) {
    const g = this.scene.add.graphics().setDepth(8);
    this.drawPlatform(g, { x: -platform.w / 2, y: -platform.h / 2, w: platform.w, h: platform.h }, 0xfbbf24);
    for (const x of [-platform.w / 2 + 6, platform.w / 2 - 18]) {
      g.fillStyle(0xfbbf24).fillRect(x, -platform.h / 2 + 6, 12, platform.h - 9);
      g.lineStyle(2, 0x111827).lineBetween(x + 2, -1, x + 7, platform.h / 2 - 4);
    }
    return g.setPosition(platform.x + platform.w / 2, platform.y + platform.h / 2);
  }
}
