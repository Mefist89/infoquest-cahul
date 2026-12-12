import Phaser from "phaser";

import cityBoyAnimations from "../../../../../public/game/sprites/city-boy-topdown-v1.animations.json";
import cityTeamSprites from "../../../../../public/game/sprites/city-team-topdown-v1.json";
import cityTrafficSprites from "../../../../../public/game/sprites/city-traffic-v1.json";
import { playSound } from "@/features/sound/play-sound";
import {
  CITY_BUILDINGS,
  CITY_FOUNTAIN,
  CITY_ROADS,
  MISSION_NPCS,
  STREET_STARS,
  WORLD_H,
  WORLD_W,
  createInitialCars,
  type MissionId,
  type MissionNpc,
} from "../city-map-data";
import { escapeLabCopy, type EscapeLocale } from "../escape-lab-copy";
import { ensureEscapePhaserTextures } from "./phaser-textures";
import { addShadowBoss, preloadShadowBoss, shadowBossHeight } from "./ShadowBossArt";

export type CityBridge = {
  locale: EscapeLocale;
  initialPos: { x: number; y: number };
  completedMissions: ReadonlySet<MissionId>;
  collectedStars: ReadonlySet<string>;
  bossUnlocked: boolean;
  onNearbyNpcChange: (npc: MissionNpc | null) => void;
  onPlayerMove: (pos: { x: number; y: number }) => void;
  onCollectStar: (starId: string) => void;
  onStartMission: (id: MissionId) => void;
  onBossLockedHit: () => void;
};

type CarSpriteEntry = {
  sprite: Phaser.Physics.Arcade.Image;
  headlights: Phaser.GameObjects.Ellipse;
  axis: "h" | "v";
  dir: 1 | -1;
  speed: number;
};

type NpcVisualEntry = {
  npc: MissionNpc;
  sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;
  ring: Phaser.GameObjects.Arc;
  badgeBg: Phaser.GameObjects.Rectangle;
  badgeTxt: Phaser.GameObjects.Text;
  nameTxt: Phaser.GameObjects.Text;
};

type CityCharacter = keyof typeof cityTeamSprites.characters;
type CityCharacterEntry = {
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
};

const MISSION_CHARACTERS: Partial<Record<MissionId, CityCharacter>> = {
  1: "woman-purple",
  2: "man-green",
  3: "woman-navy",
};

const PLAYER_SPEED = 220;
const NPC_INTERACT_DIST = 82;
const NEON_CITY_TEXTURE = "neon-city-v1";

type PlayerDirection = keyof typeof cityBoyAnimations.directions;

function hexNum(hex: string): number {
  return Number.parseInt(hex.replace("#", ""), 16);
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export class CityScene extends Phaser.Scene {
  private bridge: CityBridge;
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private playerDirection: PlayerDirection = "down";
  private compass!: Phaser.GameObjects.Image;
  private targetRing!: Phaser.GameObjects.Arc;
  private walkTarget: { x: number; y: number } | null = null;
  private dpad = { dx: 0, dy: 0 };
  private keys!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private cars: CarSpriteEntry[] = [];
  private starSprites = new Map<string, Phaser.Physics.Arcade.Image>();
  private npcVisuals: NpcVisualEntry[] = [];
  private cityCharacters: CityCharacterEntry[] = [];
  private buildingGraphics!: Phaser.GameObjects.Graphics;
  private neonPools: Phaser.GameObjects.Ellipse[] = [];
  private streetLabels: { text: Phaser.GameObjects.Text; ru: string; ro: string }[] = [];
  private buildingLabels: {
    labelRu?: string;
    labelRo?: string;
    trimColor: string;
    text: Phaser.GameObjects.Text;
  }[] = [];
  private fountainRipple!: Phaser.GameObjects.Arc;
  private radarGraphics!: Phaser.GameObjects.Graphics;
  private radarTitle!: Phaser.GameObjects.Text;
  private nearbyNpcId: MissionId | null = null;
  private bumpCooldown = 0;
  private elapsed = 0;
  private ready = false;

  constructor(bridge: CityBridge) {
    super({ key: "CityScene" });
    this.bridge = bridge;
  }

  preload() {
    preloadShadowBoss(this);
    this.load.image(NEON_CITY_TEXTURE, "/game/maps/neon-city-v1.webp");
    this.load.atlas(
      cityBoyAnimations.textureKey,
      "/game/sprites/city-boy-topdown-v1.png",
      "/game/sprites/city-boy-topdown-v1.json",
    );
    for (const character of Object.values(cityTeamSprites.characters)) {
      this.load.atlas(character.textureKey, character.imageUrl, character.atlasUrl);
    }
    for (const car of Object.values(cityTrafficSprites.models)) {
      this.load.image(car.textureKey, car.imageUrl);
    }
  }

  create() {
    const initialCars = createInitialCars();
    ensureEscapePhaserTextures(this);

    this.physics.world.setBounds(20, 20, WORLD_W - 40, WORLD_H - 40);

    // 1. Detailed nighttime city, aligned with the shared collision geometry.
    this.drawCityGround();

    // Animated fountain water ripple
    this.fountainRipple = this.add.circle(CITY_FOUNTAIN.x, CITY_FOUNTAIN.y, 10, 0x000000, 0);
    this.fountainRipple.setStrokeStyle(2.5, 0x7dd3fc, 0.85);
    this.fountainRipple.setDepth(5);

    // 2. Invisible Arcade Physics static colliders for buildings + fountain
    const colliders = this.physics.add.staticGroup();
    for (const b of CITY_BUILDINGS) {
      const zone = this.add.rectangle(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, 0x000000, 0);
      this.physics.add.existing(zone, true);
      colliders.add(zone);
    }
    const fountainBox = this.add.rectangle(
      CITY_FOUNTAIN.x, CITY_FOUNTAIN.y, CITY_FOUNTAIN.bodySize, CITY_FOUNTAIN.bodySize, 0x000000, 0,
    );
    this.physics.add.existing(fountainBox, true);
    colliders.add(fountainBox);

    // 3. Tap-to-walk target marker
    this.targetRing = this.add.circle(0, 0, 12, 0x00d9ff, 0.15);
    this.targetRing.setStrokeStyle(2.5, 0x00d9ff, 0.9);
    this.targetRing.setVisible(false);
    this.targetRing.setDepth(8);

    // 4. Collectible Street Stars (Phaser Arcade Physics + Tweens)
    const starsGroup = this.physics.add.staticGroup();
    for (const st of STREET_STARS) {
      if (this.bridge.collectedStars.has(st.id)) continue;
      const spr = this.physics.add.staticImage(st.x, st.y, "star-gold");
      spr.setDepth(14);
      spr.setData("starId", st.id);
      starsGroup.add(spr);
      this.starSprites.set(st.id, spr);

      this.tweens.add({
        targets: spr,
        y: st.y - 5,
        angle: 360,
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    // 5. Top-down traffic: source sprites face up; rotate them into their lane.
    const carsGroup = this.physics.add.group({ allowGravity: false });
    initialCars.forEach((c) => {
      const model = cityTrafficSprites.models[c.model];
      const spr = this.physics.add.image(c.x, c.y, model.textureKey);
      spr.setDisplaySize(c.axis === "h" ? c.h : c.w, c.axis === "h" ? c.w : c.h);
      spr.setAngle(c.axis === "h" ? (c.dir === 1 ? 90 : -90) : (c.dir === 1 ? 180 : 0));
      spr.setDepth(18);
      spr.setImmovable(true);
      carsGroup.add(spr);
      // Arcade bodies do not rotate with their sprite. Size the centered body
      // in world axes and convert back to the scaled texture's coordinates.
      spr.setBodySize((c.w - 4) / spr.scaleX, (c.h - 4) / spr.scaleY, true);
      const headlights = this.add.ellipse(c.x, c.y, 24, 38, 0xfef3c7, 0.15)
        .setAngle(spr.angle).setBlendMode(Phaser.BlendModes.ADD).setDepth(17);
      this.cars.push({ sprite: spr, headlights, axis: c.axis, dir: c.dir, speed: c.speed });
    });

    // 6. Mission NPCs with pulsing halos, badges & click handlers
    for (const npc of MISSION_NPCS) {
      const ring = this.add.circle(npc.x, npc.y, npc.missionId === 4 ? 34 : 26, hexNum(npc.color), 0.12);
      ring.setStrokeStyle(3, hexNum(npc.color), 0.85);
      ring.setDepth(15);

      const character = MISSION_CHARACTERS[npc.missionId];
      const sprite = character
        ? this.addCityCharacter(character, npc.x, npc.y)
        : addShadowBoss(this, "city", npc.x, npc.y, 33 + npc.y / WORLD_H);
      sprite.setInteractive({ useHandCursor: true });
      sprite.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y);
        if (dist <= NPC_INTERACT_DIST + 18) {
          this.tryTriggerNpc(npc);
        } else {
          this.guideToNpc(npc.missionId);
        }
      });

      const badgeY = npc.y - (character ? 84 : shadowBossHeight("city") + 16);
      const badgeBg = this.add.rectangle(npc.x, badgeY, 26, 22, 0xfacc15, 1);
      badgeBg.setStrokeStyle(2, 0x0f172a, 1);
      badgeBg.setDepth(42);

      const badgeTxt = this.add
        .text(npc.x, badgeY, "!", {
          fontFamily: "system-ui, sans-serif",
          fontSize: "14px",
          fontStyle: "900",
          color: "#0f172a",
        })
        .setOrigin(0.5)
        .setDepth(43);

      const nameTxt = this.add
        .text(npc.x, npc.y + 24, this.bridge.locale === "ro" ? npc.nameRo : npc.nameRu, {
          fontFamily: "system-ui, sans-serif",
          fontSize: "12px",
          fontStyle: "800",
          color: "#f8fafc",
          backgroundColor: "#090f20",
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(43);

      this.tweens.add({
        targets: [badgeBg, badgeTxt],
        y: badgeY - 6,
        duration: 850,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      this.npcVisuals.push({ npc, sprite, ring, badgeBg, badgeTxt, nameTxt });
    }

    // A schoolmate outside the school, alongside the three mission mentors.
    this.addCityCharacter("schoolgirl", 740, 420);

    // 7. Animated city boy, with a fixed ground footprint under his feet.
    for (const [direction, animation] of Object.entries(cityBoyAnimations.directions)) {
      const key = `city-boy-walk-${direction}`;
      if (!this.anims.exists(key)) {
        this.anims.create({
          key,
          frames: animation.walk.map((frame) => ({ key: cityBoyAnimations.textureKey, frame })),
          frameRate: animation.frameRate,
          repeat: animation.repeat,
        });
      }
    }

    this.playerShadow = this.add
      .ellipse(this.bridge.initialPos.x, this.bridge.initialPos.y - 2, 26, 10, 0x020617, 0.4)
      .setDepth(23);
    this.player = this.physics.add.sprite(
      this.bridge.initialPos.x,
      this.bridge.initialPos.y,
      cityBoyAnimations.textureKey,
      cityBoyAnimations.directions.down.idle,
    );
    this.player.setOrigin(cityBoyAnimations.feetOrigin.x, cityBoyAnimations.feetOrigin.y);
    this.player.setDisplaySize(
      cityBoyAnimations.recommendedDisplayHeight,
      cityBoyAnimations.recommendedDisplayHeight,
    );
    this.player.setDepth(24);
    this.player.setCollideWorldBounds(true);
    // Body coordinates are unscaled atlas pixels (256 px displayed at 64 px).
    this.player.setCircle(48, 80, 180);

    // Orbiting Mission Compass Arrow
    this.compass = this.add.image(this.player.x, this.player.y - 34, "compass-arrow");
    this.compass.setDepth(45);

    // Collisions & Overlaps
    this.physics.add.collider(this.player, colliders, () => {
      this.walkTarget = null;
      this.targetRing.setVisible(false);
    });

    this.physics.add.overlap(this.player, starsGroup, (_p, starObj) => {
      const spr = starObj as Phaser.Physics.Arcade.Image;
      const starId = spr.getData("starId") as string | undefined;
      if (!starId || !spr.active) return;
      const sx = spr.x;
      const sy = spr.y;
      spr.destroy();
      this.starSprites.delete(starId);
      playSound("correct");
      this.spawnSparks(sx, sy, 0xffd166, 14);
      this.floatText(sx, sy - 10, "+1 ★", "#ffd166");
      this.bridge.onCollectStar(starId);
    });

    this.physics.add.overlap(this.player, carsGroup, (_p, carObj) => {
      if (this.bumpCooldown > 0) return;
      const car = this.cars.find((c) => c.sprite === carObj);
      if (!car) return;
      this.bumpCooldown = 0.7;
      this.walkTarget = null;
      this.targetRing.setVisible(false);

      const pushX = car.axis === "v" ? (this.player.x >= car.sprite.x ? 28 : -28) : 0;
      const pushY = car.axis === "h" ? (this.player.y >= car.sprite.y ? 28 : -28) : 0;
      this.player.setPosition(
        clamp(this.player.x + pushX, 34, WORLD_W - 34),
        clamp(this.player.y + pushY, 34, WORLD_H - 34),
      );

      this.cameras.main.shake(150, 0.006);
      this.spawnSparks(this.player.x, this.player.y, 0xfb7185, 12);
      playSound("wrong");
      this.floatText(
        this.player.x,
        this.player.y - 24,
        this.bridge.locale === "ro" ? "Atenție!" : "Осторожно!",
        "#fb7185",
      );
    });

    // 8. Localized neon signs and mission-state outlines above the painted map.
    this.buildingGraphics = this.add.graphics();
    this.buildingGraphics.setDepth(32);

    for (const b of CITY_BUILDINGS) {
      const label = this.bridge.locale === "ro" ? b.labelRo : b.labelRu;
      const text = this.add
        .text(b.x + b.w / 2, b.y + b.h - 17, label ?? "", {
          fontFamily: "system-ui, sans-serif",
          fontSize: "14px",
          fontStyle: "900",
          color: b.trimColor,
          backgroundColor: "#020617dd",
          padding: { x: 8, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(36)
        .setShadow(0, 0, b.trimColor, 8, true, true);

      this.buildingLabels.push({
        labelRu: b.labelRu,
        labelRo: b.labelRo,
        trimColor: b.trimColor,
        text,
      });
    }

    // 9. GTA-Style Screen-Fixed Corner Mini-Map Radar
    this.radarGraphics = this.add.graphics();
    this.radarGraphics.setScrollFactor(0).setDepth(90);
    this.radarTitle = this.add
      .text(0, 0, escapeLabCopy[this.bridge.locale].city.radarTitle, {
        fontFamily: "system-ui, sans-serif",
        fontSize: "11px",
        fontStyle: "900",
        color: "#7dd3fc",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(91);

    // 10. Camera smoothly tracks detective
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.applyResponsiveZoom();
    this.scale.on("resize", this.applyResponsiveZoom, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", this.applyResponsiveZoom, this);
    });

    // 11. Keyboard & Pointer Tap-to-Walk
    const kb = this.input.keyboard;
    if (kb) {
      this.keys = {
        up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };
    }

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      if (currentlyOver.length > 0) return;
      const wx = clamp(pointer.worldX, 32, WORLD_W - 32);
      const wy = clamp(pointer.worldY, 32, WORLD_H - 32);
      this.walkTarget = { x: wx, y: wy };
      this.targetRing.setPosition(wx, wy).setVisible(true);
    });

    this.ready = true;
    this.refreshVisualLabels();
  }

  public syncBridge(next: Partial<CityBridge>) {
    this.bridge = { ...this.bridge, ...next };
    if (this.ready) {
      // Remove any stars already collected
      for (const id of this.bridge.collectedStars) {
        const spr = this.starSprites.get(id);
        if (spr) {
          spr.destroy();
          this.starSprites.delete(id);
        }
      }
      this.refreshVisualLabels();
    }
  }

  public setDpad(dx: number, dy: number) {
    this.dpad = { dx, dy };
    if (dx !== 0 || dy !== 0) {
      this.walkTarget = null;
      if (this.targetRing) this.targetRing.setVisible(false);
    }
  }

  public guideToNpc(missionId: MissionId) {
    const npc = MISSION_NPCS.find((n) => n.missionId === missionId);
    if (!npc || !this.ready) return;
    const standOff = 72;
    const offsetY = npc.y < 400 ? standOff : -standOff;
    this.walkTarget = { x: npc.x, y: npc.y + offsetY };
    this.targetRing.setPosition(npc.x, npc.y + offsetY).setVisible(true);
    playSound("correct");
  }

  public triggerNearbyMission() {
    if (!this.nearbyNpcId) return;
    const npc = MISSION_NPCS.find((n) => n.missionId === this.nearbyNpcId);
    if (npc) this.tryTriggerNpc(npc);
  }

  private tryTriggerNpc(npc: MissionNpc) {
    if (npc.missionId === 4 && !this.bridge.bossUnlocked) {
      playSound("wrong");
      this.cameras.main.shake(140, 0.005);
      this.bridge.onBossLockedHit();
      return;
    }
    playSound("correct");
    this.bridge.onPlayerMove({ x: this.player.x, y: this.player.y });
    this.bridge.onStartMission(npc.missionId);
  }

  private updatePlayerAnimation(ix: number, iy: number, moving: boolean) {
    if (moving) {
      this.playerDirection = Math.abs(ix) > Math.abs(iy)
        ? (ix < 0 ? "left" : "right")
        : (iy < 0 ? "up" : "down");
      this.player.play(`city-boy-walk-${this.playerDirection}`, true);
    } else {
      const idleFrame = cityBoyAnimations.directions[this.playerDirection].idle;
      if (this.player.anims.isPlaying || this.player.frame.name !== idleFrame) {
        this.player.stop();
        this.player.setFrame(idleFrame);
      }
    }
    this.playerShadow.setPosition(this.player.x, this.player.y - 2);
    // Feet determine overlap order above the painted city backdrop.
    this.player.setDepth(33 + this.player.y / WORLD_H);
  }

  private addCityCharacter(character: CityCharacter, x: number, y: number) {
    const asset = cityTeamSprites.characters[character];
    this.add.ellipse(x, y - 2, character === "schoolgirl" ? 24 : 28, 10, 0x020617, 0.3)
      .setDepth(16);
    const sprite = this.add.image(x, y, asset.textureKey, "down")
      .setOrigin(cityTeamSprites.feetOrigin.x, cityTeamSprites.feetOrigin.y)
      .setDisplaySize(asset.displaySize, asset.displaySize)
      .setDepth(33 + y / WORLD_H);
    this.cityCharacters.push({ x, y, sprite });
    return sprite;
  }

  private refreshVisualLabels() {
    const loc = this.bridge.locale;
    this.radarTitle.setText(escapeLabCopy[loc].city.radarTitle);
    for (const label of this.streetLabels) label.text.setText(label[loc]);

    for (const nv of this.npcVisuals) {
      const done = this.bridge.completedMissions.has(nv.npc.missionId);
      const locked = nv.npc.missionId === 4 && !this.bridge.bossUnlocked;
      const ringCol = done ? 0x22c55e : locked ? 0xfb7185 : hexNum(nv.npc.color);
      nv.ring.setStrokeStyle(3, ringCol, 0.85);
      nv.badgeBg.setFillStyle(done ? 0x16a34a : locked ? 0xbe123c : 0xfacc15, 1);
      nv.badgeTxt.setText(done ? "✓" : locked ? "🔒" : "!");
      nv.badgeTxt.setColor(done || locked ? "#ffffff" : "#0f172a");
      nv.nameTxt.setText(loc === "ro" ? nv.npc.nameRo : nv.npc.nameRu);
    }
  }

  private drawCityGround() {
    this.add.image(0, 0, NEON_CITY_TEXTURE)
      .setOrigin(0).setDisplaySize(WORLD_W, WORLD_H).setDepth(1);

    // Text remains separate from the artwork so both supported locales stay crisp.
    for (const street of [
      { x: 660, y: 274, angle: 0, ru: "ПРОСПЕКТ НЕОН", ro: "BULEVARDUL NEON" },
      { x: 660, y: 574, angle: 0, ru: "МЕДИА-АВЕНЮ", ro: "BULEVARDUL MEDIA" },
      { x: 420, y: 426, angle: -90, ru: "УЛИЦА ОРИОН", ro: "STRADA ORION" },
      { x: 894, y: 426, angle: -90, ru: "УЛИЦА АВРОРА", ro: "STRADA AURORA" },
    ]) {
      const text = this.add.text(street.x, street.y, street[this.bridge.locale], {
        fontFamily: "system-ui, sans-serif",
        fontSize: "10px",
        fontStyle: "700",
        color: "#cbd5e1",
        stroke: "#0f172a",
        strokeThickness: 3,
      }).setOrigin(0.5).setAngle(street.angle).setAlpha(0.72).setDepth(3);
      this.streetLabels.push({ text, ru: street.ru, ro: street.ro });
    }

    for (const building of CITY_BUILDINGS) {
      const pool = this.add.ellipse(
        building.x + building.w / 2,
        building.y + building.h + 12,
        140, 42, hexNum(building.trimColor), 1,
      ).setAlpha(0.06).setBlendMode(Phaser.BlendModes.ADD).setDepth(2);
      this.neonPools.push(pool);
    }
  }

  private spawnSparks(x: number, y: number, color: number, count: number) {
    const emitter = this.add.particles(x, y, "spark", {
      speed: { min: 60, max: 180 },
      scale: { start: 1, end: 0 },
      lifespan: 450,
      tint: color,
      emitting: false,
    });
    emitter.setDepth(60);
    emitter.explode(count);
    this.time.delayedCall(520, () => emitter.destroy());
  }

  private floatText(x: number, y: number, msg: string, color: string) {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: "system-ui, sans-serif",
        fontSize: "16px",
        fontStyle: "900",
        color,
        stroke: "#020617",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(70);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 950,
      ease: "Cubic.easeOut",
      onComplete: () => txt.destroy(),
    });
  }

  update(_time: number, delta: number) {
    if (!this.ready) return;
    const dt = Math.min(0.05, delta / 1000);
    this.elapsed += dt;
    if (this.bumpCooldown > 0) this.bumpCooldown = Math.max(0, this.bumpCooldown - dt);

    // Fountain ripple animation
    this.fountainRipple.setRadius(8 + ((this.elapsed * 18) % 20));

    // 1. Movement input (keyboard + mobile D-pad + tap-to-walk)
    let ix = this.dpad.dx;
    let iy = this.dpad.dy;
    if (this.keys) {
      if (this.keys.left.isDown || this.keys.a.isDown) ix -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown) ix += 1;
      if (this.keys.up.isDown || this.keys.w.isDown) iy -= 1;
      if (this.keys.down.isDown || this.keys.s.isDown) iy += 1;

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.e) ||
        Phaser.Input.Keyboard.JustDown(this.keys.space) ||
        Phaser.Input.Keyboard.JustDown(this.keys.enter)
      ) {
        this.triggerNearbyMission();
      }
    }

    if (ix !== 0 || iy !== 0) {
      this.walkTarget = null;
      this.targetRing.setVisible(false);
    } else if (this.walkTarget) {
      const dx = this.walkTarget.x - this.player.x;
      const dy = this.walkTarget.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) {
        this.walkTarget = null;
        this.targetRing.setVisible(false);
      } else {
        ix = dx / dist;
        iy = dy / dist;
        this.targetRing.setScale(1 + Math.sin(this.elapsed * 6) * 0.18);
      }
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 0.01) {
      this.player.setVelocity((ix / mag) * PLAYER_SPEED, (iy / mag) * PLAYER_SPEED);
    } else {
      this.player.setVelocity(0, 0);
    }
    this.updatePlayerAnimation(ix, iy, mag > 0.01);

    // 2. Move traffic cars along avenues
    for (const c of this.cars) {
      if (c.axis === "h") {
        c.sprite.x += c.dir * c.speed * dt;
        if (c.dir === 1 && c.sprite.x > WORLD_W + 60) c.sprite.x = -60;
        if (c.dir === -1 && c.sprite.x < -60) c.sprite.x = WORLD_W + 60;
      } else {
        c.sprite.y += c.dir * c.speed * dt;
        if (c.dir === 1 && c.sprite.y > WORLD_H + 60) c.sprite.y = -60;
        if (c.dir === -1 && c.sprite.y < -60) c.sprite.y = WORLD_H + 60;
      }
    }

    for (const car of this.cars) {
      const offset = car.sprite.displayHeight / 2 + 8;
      car.headlights.setPosition(
        car.sprite.x + (car.axis === "h" ? car.dir * offset : 0),
        car.sprite.y + (car.axis === "v" ? car.dir * offset : 0),
      );
    }

    // 3. NPC Proximity + Halo Pulse
    for (const character of this.cityCharacters) {
      const dx = this.player.x - character.x;
      const dy = this.player.y - character.y;
      const direction = Math.hypot(dx, dy) < 150
        ? Math.abs(dx) > Math.abs(dy)
          ? (dx < 0 ? "left" : "right")
          : (dy < 0 ? "up" : "down")
        : "down";
      if (character.sprite.frame.name !== direction) character.sprite.setFrame(direction);
    }
    let closestNpc: MissionNpc | null = null;
    let closestDist = NPC_INTERACT_DIST;
    for (const nv of this.npcVisuals) {
      nv.ring.setScale(1 + Math.sin(this.elapsed * 4.5 + nv.npc.missionId) * 0.14);
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, nv.npc.x, nv.npc.y);
      if (d < closestDist) {
        closestDist = d;
        closestNpc = nv.npc;
      }
    }
    const nextNpcId = closestNpc ? closestNpc.missionId : null;
    if (nextNpcId !== this.nearbyNpcId) {
      this.nearbyNpcId = nextNpcId;
      this.bridge.onNearbyNpcChange(closestNpc);
    }

    // 4. Mission Compass Arrow pointing to nearest unfinished unlocked NPC
    let targetNpc: MissionNpc | null = null;
    let bestD = Infinity;
    for (const npc of MISSION_NPCS) {
      if (this.bridge.completedMissions.has(npc.missionId)) continue;
      if (npc.missionId === 4 && !this.bridge.bossUnlocked) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y);
      if (d < bestD) {
        bestD = d;
        targetNpc = npc;
      }
    }
    if (targetNpc && bestD > 95) {
      const ang = Math.atan2(targetNpc.y - this.player.y, targetNpc.x - this.player.x);
      this.compass
        .setVisible(true)
        .setPosition(this.player.x + Math.cos(ang) * 34, this.player.y + Math.sin(ang) * 34)
        .setRotation(ang)
        .setTint(targetNpc.missionId === 4 ? 0xfb7185 : 0xffd166);
    } else {
      this.compass.setVisible(false);
    }

    // 5. Animate neon accents and mission-state signs.
    this.updateBuildingLights();

    // 6. Render GTA-Style Top-Right Mini-Map Radar
    this.drawMiniMapRadar();
  }

  private updateBuildingLights() {
    const g = this.buildingGraphics;
    g.clear();

    CITY_BUILDINGS.forEach((b, index) => {
      const done = b.missionId ? this.bridge.completedMissions.has(b.missionId) : false;
      const locked = b.missionId === 4 && !this.bridge.bossUnlocked;
      const color = done ? 0x22c55e : hexNum(b.trimColor);

      // Only accent the artwork; solid procedural roofs would hide the clinic.
      g.lineStyle(1, color, 0.22);
      g.strokeRect(b.x, b.y, b.w, b.h);
      if (done || locked) {
        g.lineStyle(3, locked ? 0xfb7185 : 0x22c55e,
          0.35 + Math.sin(this.elapsed * (locked ? 4 : 2)) * 0.12);
        g.strokeRoundedRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 4);
      }

      const label = this.buildingLabels[index];
      if (label) {
        const raw = this.bridge.locale === "ro" ? label.labelRo : label.labelRu;
        label.text.setText(raw ? (done ? `✓ ${raw}` : locked ? `🔒 ${raw}` : raw) : "");
        label.text.setColor(done ? "#4ade80" : label.trimColor);
      }
    });

    this.neonPools.forEach((pool, index) => {
      pool.setAlpha(0.055 + Math.sin(this.elapsed * 1.4 + index * 0.8) * 0.015);
    });
  }

  private applyResponsiveZoom() {
    this.cameras.main.setZoom(Math.max(1, this.scale.width / WORLD_W, this.scale.height / WORLD_H));
  }

  private drawMiniMapRadar() {
    const cam = this.cameras.main;
    const g = this.radarGraphics;
    g.clear();
    // Keep the radar in screen pixels when a wide fullscreen view zooms the city.
    const inverseZoom = 1 / cam.zoom;
    const offsetX = cam.width / 2 * (1 - inverseZoom);
    const offsetY = cam.height / 2 * (1 - inverseZoom);
    g.setScale(inverseZoom).setPosition(offsetX, offsetY);
    this.radarTitle.setScale(inverseZoom);

    const mapW = cam.width < 520 ? 114 : 152;
    const mapH = Math.round((mapW * WORLD_H) / WORLD_W);
    const mx = cam.width - mapW - 12;
    const my = 12;
    const sx = mapW / WORLD_W;
    const sy = mapH / WORLD_H;

    // Frame
    g.fillStyle(0x060d1e, 0.88);
    g.fillRoundedRect(mx - 4, my - 4, mapW + 8, mapH + 22, 10);
    g.lineStyle(2, 0x00d9ff, 0.65);
    g.strokeRoundedRect(mx - 4, my - 4, mapW + 8, mapH + 22, 10);

    // Roads
    g.fillStyle(0x334155, 1);
    for (const road of CITY_ROADS) {
      g.fillRect(mx + road.x * sx, my + road.y * sy, road.w * sx, road.h * sy);
    }

    // Buildings
    for (const b of CITY_BUILDINGS) {
      const col = b.missionId
        ? this.bridge.completedMissions.has(b.missionId)
          ? 0x22c55e
          : hexNum(b.trimColor)
        : 0x475569;
      g.fillStyle(col, b.missionId ? 0.85 : 0.45);
      g.fillRect(mx + b.x * sx, my + b.y * sy, b.w * sx, b.h * sy);
    }

    // Uncollected street stars
    g.fillStyle(0xffd166, 1);
    for (const st of STREET_STARS) {
      if (this.bridge.collectedStars.has(st.id)) continue;
      g.fillRect(mx + st.x * sx - 1.5, my + st.y * sy - 1.5, 3, 3);
    }

    // Pulsing mission NPC blips
    for (const npc of MISSION_NPCS) {
      const done = this.bridge.completedMissions.has(npc.missionId);
      const locked = npc.missionId === 4 && !this.bridge.bossUnlocked;
      const r = done ? 3 : 3.8 + Math.sin(this.elapsed * 6) * 0.9;
      g.fillStyle(done ? 0x4ade80 : locked ? 0xfb7185 : 0xfacc15, 1);
      g.fillCircle(mx + npc.x * sx, my + npc.y * sy, r);
    }

    // Player cyan dot
    g.fillStyle(0x00d9ff, 1);
    g.lineStyle(1.5, 0xffffff, 1);
    g.fillCircle(mx + this.player.x * sx, my + this.player.y * sy, 4);
    g.strokeCircle(mx + this.player.x * sx, my + this.player.y * sy, 4);

    this.radarTitle.setPosition(
      offsetX + (mx + mapW / 2) * inverseZoom,
      offsetY + (my + mapH + 10) * inverseZoom,
    );
  }
}
