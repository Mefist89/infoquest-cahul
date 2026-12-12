import Phaser from "phaser";

import { playSound } from "@/features/sound/play-sound";
import type { EscapeLocale } from "../escape-lab-copy";
import {
  OFFICE, INITIAL_OFFICE_PROGRESS, advanceOfficeProgress, officeCopy,
  officeInteractionAt, officeInteractionLabel, officeZoneAt,
  type OfficeInteraction, type OfficeProgress,
} from "../office-adventure";

type OfficeCallbacks = {
  onProgress: (progress: OfficeProgress) => void;
  onPrompt: (prompt: string | null) => void;
  onMessage: (message: string) => void;
  onSecret: () => void;
};

/** Office-only scenery and interactions; the other three levels keep their mechanics. */
export class OfficeAdventure {
  progress: OfficeProgress = { ...INITIAL_OFFICE_PROGRESS };
  private interaction: OfficeInteraction | null = null;
  private prompt: string | null = null;
  private battery: Phaser.GameObjects.Container;
  private carriedBattery: Phaser.GameObjects.Text;
  private secretStar: Phaser.GameObjects.Text;
  private secretCover: Phaser.GameObjects.Rectangle;
  private gate: Phaser.GameObjects.Rectangle;
  private circuit: Phaser.GameObjects.Graphics;
  private fans: Phaser.GameObjects.Graphics[] = [];
  private lights: Phaser.GameObjects.Rectangle[] = [];
  private labels: { text: Phaser.GameObjects.Text; key: "hiddenRoom" | "librarySign" | "ventSign" | "powerSign" | "book" | "vent" | "panel" | "lift" | "exit" }[] = [];
  private openedSecret = false;

  constructor(
    private scene: Phaser.Scene,
    private player: Phaser.Physics.Arcade.Sprite,
    private locale: EscapeLocale,
    private callbacks: OfficeCallbacks,
  ) {
    this.drawOffice();
    this.circuit = scene.add.graphics().setDepth(4);
    this.drawCircuit();

    const gate = OFFICE.gate;
    this.gate = scene.add.rectangle(gate.x + gate.w / 2, gate.y + gate.h / 2, gate.w, gate.h, 0xfb7185, 0.85).setDepth(12);
    scene.physics.add.existing(this.gate, true);
    scene.physics.add.collider(player, this.gate);

    // The secret room has solid boundaries; its bookcase is the entrance.
    for (const wall of [{ x: 992, y: 64, w: 8, h: 142 }, { x: 1300, y: 64, w: 8, h: 142 }, { x: 992, y: 64, w: 316, h: 16 }]) {
      const rect = scene.add.rectangle(wall.x + wall.w / 2, wall.y + wall.h / 2, wall.w, wall.h, 0x475569).setDepth(5);
      scene.physics.add.existing(rect, true);
      scene.physics.add.collider(player, rect);
    }
    scene.add.rectangle(1150, 136, 300, 112, 0x302145).setDepth(3);
    this.label(1150, 95, "hiddenRoom", 14);
    this.secretStar = scene.add.text(OFFICE.secretStar.x, OFFICE.secretStar.y, "★", {
      fontSize: "34px", color: "#facc15", stroke: "#92400e", strokeThickness: 3,
    }).setOrigin(0.5).setDepth(16);
    this.secretCover = scene.add.rectangle(1150, 136, 300, 120, 0x172033).setDepth(28);
    scene.add.text(1150, 126, "···", { fontSize: "26px", color: "#64748b" }).setOrigin(0.5).setDepth(29)
      .setName("office-secret-cover-label");

    const batteryArt = scene.add.graphics();
    batteryArt.fillStyle(0xfacc15).fillRoundedRect(-12, -16, 24, 32, 4);
    batteryArt.fillStyle(0xe2e8f0).fillRect(-5, -20, 10, 5);
    batteryArt.fillStyle(0x0f172a).fillRect(-3, -9, 6, 18).fillRect(-8, -3, 16, 6);
    const halo = scene.add.circle(0, 0, 23, 0xfacc15, 0.14);
    this.battery = scene.add.container(OFFICE.battery.x, OFFICE.battery.y, [halo, batteryArt]).setDepth(16);
    scene.tweens.add({ targets: halo, scale: 1.2, alpha: 0.28, duration: 700, yoyo: true, repeat: -1 });
    this.carriedBattery = scene.add.text(0, 0, "⚡", { fontSize: "15px", color: "#facc15" }).setOrigin(0.5).setDepth(24).setVisible(false);
    callbacks.onProgress({ ...this.progress });
  }

  setLocale(locale: EscapeLocale) {
    this.locale = locale;
    for (const label of this.labels) label.text.setText(officeCopy[locale][label.key]);
    this.prompt = null;
  }

  get hintTarget() {
    if (!this.progress.batteryCollected) return OFFICE.battery;
    if (!this.progress.powerOn) return OFFICE.interactions.find((point) => point.id === "power")!;
    return null;
  }

  hint() {
    const copy = officeCopy[this.locale];
    if (!this.progress.powerOn) this.callbacks.onMessage(this.progress.batteryCollected ? copy.hintPower : copy.hintBattery);
  }

  interact() {
    // Re-check range here so a delayed mouse/touch click cannot use an old prompt.
    const interaction = officeInteractionAt(this.player.x, this.player.y, this.progress.powerOn);
    if (!interaction) return;
    const copy = officeCopy[this.locale];
    if (interaction.id === "power") {
      if (!this.progress.batteryCollected) {
        this.callbacks.onMessage(copy.needBattery);
        playSound("wrong");
        return;
      }
      this.progress = advanceOfficeProgress(this.progress, "power");
      (this.gate.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      this.scene.tweens.add({ targets: this.gate, alpha: 0, duration: 450 });
      this.drawCircuit();
      for (const light of this.lights) light.setFillStyle(0xbbf7d0, 0.85);
      this.callbacks.onProgress({ ...this.progress });
      this.callbacks.onMessage(copy.powered);
      playSound("correct");
      return;
    }
    if (interaction.id === "secret-enter" && !this.openedSecret) {
      this.openedSecret = true;
      this.scene.tweens.add({ targets: this.secretCover, alpha: 0, duration: 400 });
      const coverLabel = this.scene.children.getByName("office-secret-cover-label") as Phaser.GameObjects.Text | null;
      coverLabel?.setVisible(false);
      this.callbacks.onMessage(copy.secretOpened);
    } else if (interaction.id === "vent-enter" || interaction.id === "vent-return") {
      this.callbacks.onMessage(copy.ventEntered);
    } else if (interaction.id === "vent-exit") {
      this.callbacks.onMessage(copy.ventLeft);
    }
    const target = interaction.to;
    if (target) {
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      // Reset the previous physics position too, otherwise a portal's displacement
      // can be treated as movement through the room walls during separation.
      body.reset(target.x, target.y);
      playSound("correct");
    }
  }

  update(dt: number) {
    const x = this.player.x;
    const y = this.player.y;
    const copy = officeCopy[this.locale];
    const zone = officeZoneAt(x);
    if (zone !== this.progress.zone) {
      this.progress = { ...this.progress, zone };
      this.callbacks.onProgress({ ...this.progress });
    }
    if (!this.progress.batteryCollected && Math.hypot(x - OFFICE.battery.x, y - OFFICE.battery.y) < 34) {
      this.progress = advanceOfficeProgress(this.progress, "battery");
      this.battery.setVisible(false);
      this.callbacks.onProgress({ ...this.progress });
      this.callbacks.onMessage(copy.batteryFound);
      playSound("correct");
    }
    if (this.openedSecret && !this.progress.secretFound && Math.hypot(x - OFFICE.secretStar.x, y - OFFICE.secretStar.y) < 35) {
      this.progress = advanceOfficeProgress(this.progress, "secret");
      this.secretStar.setVisible(false);
      this.callbacks.onProgress({ ...this.progress });
      this.callbacks.onMessage(copy.secretFound);
      this.callbacks.onSecret();
      playSound("correct");
    }
    this.carriedBattery.setVisible(this.progress.batteryCollected && !this.progress.powerOn).setPosition(x, y - 42);
    this.interaction = officeInteractionAt(x, y, this.progress.powerOn);
    const prompt = this.interaction ? officeInteractionLabel(this.interaction, this.locale) : null;
    if (prompt !== this.prompt) {
      this.prompt = prompt;
      this.callbacks.onPrompt(prompt);
    }
    for (const fan of this.fans) fan.rotation += dt * 2.2;
  }

  private label(x: number, y: number, key: OfficeAdventure["labels"][number]["key"], size = 16) {
    const text = this.scene.add.text(x, y, officeCopy[this.locale][key], {
      fontFamily: "system-ui, sans-serif", fontSize: `${size}px`, fontStyle: "bold", color: "#cbd5e1",
      stroke: "#0f172a", strokeThickness: 3,
    }).setOrigin(0.5).setDepth(7);
    this.labels.push({ text, key });
  }

  private drawOffice() {
    const scene = this.scene;
    const g = scene.add.graphics().setDepth(2);
    for (const [x, w, color] of [[0, 1440, 0x182136], [1440, 1440, 0x162b35], [2880, 1600, 0x191c32]]) {
      g.fillStyle(color).fillRect(x, 0, w, 416);
      g.lineStyle(1, 0x94a3b8, 0.1);
      for (let px = x; px < x + w; px += 80) g.lineBetween(px, 0, px, 416);
      g.fillStyle(0x334155).fillRect(x, 390, w, 8);
    }
    this.label(650, 36, "librarySign", 22);
    this.label(2140, 36, "ventSign", 22);
    this.label(3640, 36, "powerSign", 22);

    // Tall shelves, distinct colored books, desks and lamps establish the office.
    const shelves = scene.add.graphics().setDepth(3);
    const bookColors = [0x60a5fa, 0xa78bfa, 0xfbbf24, 0x34d399, 0xf472b6];
    for (const [x, top, width] of [[190, 285, 170], [390, 205, 190], [650, 280, 150], [790, 185, 120], [1110, 264, 150]]) {
      shelves.fillStyle(0x50352e).fillRect(x - 7, top - 8, width + 14, 416 - top);
      shelves.fillStyle(0x1b1728).fillRect(x, top, width, 410 - top);
      for (let sy = top; sy < 390; sy += 54) {
        shelves.fillStyle(0x976547).fillRect(x, sy + 38, width, 7);
        for (let bx = 0; bx < width - 15; bx += 16) {
          shelves.fillStyle(bookColors[(bx / 16 + Math.floor(sy / 54)) % bookColors.length]);
          shelves.fillRect(x + bx + 3, sy + 5 + (bx % 3), 11, 32 - (bx % 3));
        }
      }
    }
    for (const x of [55, 3030, 4170]) {
      g.fillStyle(0x80563b).fillRoundedRect(x, 350, 100, 12, 3);
      g.fillStyle(0x475569).fillRect(x + 8, 362, 7, 54).fillRect(x + 85, 362, 7, 54);
      g.fillStyle(0x111827).fillRoundedRect(x + 31, 313, 42, 30, 3);
      g.fillStyle(0x38bdf8, 0.6).fillRect(x + 35, 317, 34, 21);
    }
    this.label(1180, 245, "book", 13);
    for (const x of [1550, 2660]) {
      g.fillStyle(0x334155).fillRoundedRect(x - 25, 336, 50, 80, 5);
      g.lineStyle(3, 0x94a3b8);
      for (let y = 347; y < 405; y += 10) g.lineBetween(x - 17, y, x + 17, y);
      this.label(x, 319, "vent", 13);
    }
    // The duct's metal wall stays behind the playable corridor.
    g.fillStyle(0x263d4e).fillRect(1630, 170, 950, 80);
    g.lineStyle(2, 0x64748b);
    for (let x = 1630; x <= 2580; x += 95) {
      g.lineBetween(x, 170, x, 250);
      g.fillStyle(0x94a3b8).fillCircle(x + 6, 176, 2).fillCircle(x + 6, 243, 2);
    }
    for (const x of [1830, 2460]) {
      scene.add.circle(x, 191, 18, 0x0f172a).setStrokeStyle(2, 0x94a3b8).setDepth(3);
      const fan = scene.add.graphics().setPosition(x, 191).setDepth(4);
      fan.fillStyle(0x64748b).fillEllipse(0, 0, 29, 8).fillEllipse(0, 0, 8, 29);
      this.fans.push(fan);
    }
    this.label(2535, 133, "exit", 12);
    this.label(3070, 294, "panel", 14);
    this.label(3475, 180, "lift", 13);
    g.lineStyle(3, 0x475569).lineBetween(3410, 210, 3410, 416).lineBetween(3540, 210, 3540, 416);
    for (const x of [3000, 3330, 3660, 3990, 4320]) {
      this.lights.push(scene.add.rectangle(x, 82, 82, 9, 0x64748b, 0.35).setDepth(3));
    }
  }

  private drawCircuit() {
    const g = this.circuit;
    g.clear();
    const color = this.progress.powerOn ? 0x4ade80 : 0xfb7185;
    g.lineStyle(4, color, 0.75);
    g.lineBetween(3070, 330, 3070, 112);
    g.lineBetween(3070, 112, 3475, 112);
    g.lineBetween(3475, 112, 3475, 220);
    g.fillStyle(0x334155).fillRoundedRect(3047, 318, 46, 88, 5);
    g.fillStyle(color).fillCircle(3070, 335, 6);
    g.fillStyle(this.progress.powerOn ? 0xfacc15 : 0x0f172a).fillRoundedRect(3058, 354, 24, 36, 3);
  }
}
