import { describe, expect, it } from "vitest";

import {
  INITIAL_OFFICE_PROGRESS, OFFICE, advanceOfficeProgress, canFinishOffice,
  officeInteractionAt, officeObjective,
} from "../../src/components/game/escape-lab/office-adventure";
import { PLATFORMER_LEVELS } from "../../src/components/game/escape-lab/platformer-levels";

describe("Natalia office adventure", () => {
  it("requires both the battery-powered circuit and all clues to finish", () => {
    const initial = { ...INITIAL_OFFICE_PROGRESS };
    expect(advanceOfficeProgress(initial, "power").powerOn).toBe(false);
    expect(canFinishOffice(initial, 3)).toBe(false);
    const battery = advanceOfficeProgress(initial, "battery");
    const powered = advanceOfficeProgress(battery, "power");
    expect(canFinishOffice(powered, 2)).toBe(false);
    expect(canFinishOffice(powered, 3)).toBe(true);
    expect(initial.batteryCollected).toBe(false);
    expect(battery.powerOn).toBe(false);
  });

  it("keeps the secret optional and preserves the power objective when found", () => {
    const secret = advanceOfficeProgress({ ...INITIAL_OFFICE_PROGRESS }, "secret");
    expect(secret.secretFound).toBe(true);
    expect(officeObjective(secret, "ru")).toContain("батарею");
    const powered = advanceOfficeProgress(advanceOfficeProgress(secret, "battery"), "power");
    expect(powered.secretFound).toBe(true);
    expect(canFinishOffice(powered, 3)).toBe(true);
    expect(canFinishOffice({ ...powered, secretFound: false }, 3)).toBe(true);
  });

  it("lets the player return through either end of the ventilation", () => {
    for (const id of ["vent-enter", "vent-back", "vent-exit", "vent-return"]) {
      const entry = OFFICE.interactions.find((item) => item.id === id)!;
      expect(officeInteractionAt(entry.x, entry.y, false)?.id).toBe(id);
      expect(entry.to).not.toBeNull();
    }
    expect(officeInteractionAt(2540, 396, false)).toBeNull();
    expect(officeInteractionAt(3070, 396, true)).toBeNull();
  });

  it("places every portal destination on a solid floor outside the sealed gate", () => {
    const level = PLATFORMER_LEVELS[1];
    for (const entry of OFFICE.interactions) {
      if (!entry.to) continue;
      const target = entry.to;
      expect(level.platforms.some((platform) => target.x - 12 >= platform.x &&
        target.x + 12 <= platform.x + platform.w && Math.abs(target.y + 20 - platform.y) <= 1)).toBe(true);
      expect(target.x).toBeLessThan(OFFICE.gate.x);
    }
  });

  it("keeps checkpoints on safe floors before the power gate", () => {
    const level = PLATFORMER_LEVELS[1];
    expect(level.checkpoints).toHaveLength(2);
    for (const point of level.checkpoints!) {
      expect(level.platforms.some((platform) => platform.style === "floor" &&
        point.x - 20 >= platform.x && point.x + 20 <= platform.x + platform.w &&
        platform.y === point.y + 52)).toBe(true);
      expect(point.x).toBeLessThan(OFFICE.gate.x);
    }
    expect(level.movingPlatforms.some((platform) => platform.requiresPower)).toBe(true);
    expect(PLATFORMER_LEVELS[2].worldW).toBe(1920);
    expect(PLATFORMER_LEVELS[3].worldW).toBe(1920);
    expect(PLATFORMER_LEVELS[4].worldW).toBe(1920);
  });
});
