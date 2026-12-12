import { describe, expect, it } from "vitest";

import player from "../../public/game/sprites/city-boy-platformer-v1.animations.json";
import { PLATFORMER_LEVELS, type PlatformerLevel, type PlatformRect } from "../../src/components/game/escape-lab/platformer-levels";
import { PLATFORMER_PHYSICS as movement } from "../../src/components/game/escape-lab/platformer-physics";

const BODY_SCALE = player.displaySize / player.logicalFrameSize;
const HALF_BODY = player.body.width * BODY_SCALE / 2;
const BODY_HEIGHT = player.body.height * BODY_SCALE;
const STEP = 1 / 120;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Trace the body, including solid shelf undersides, until its first landing.
 * Lasers have a safe phase; robots can be stomped. Lifts and springs are omitted
 * deliberately: the mandatory clues must also remain reachable on the fixed route.
 */
function canJumpBetween(from: PlatformRect, to: PlatformRect, solids: readonly PlatformRect[]) {
  if (from === to) return true;
  if (from.y - to.y > 192) return false;
  if (Math.max(to.x - from.x - from.w, from.x - to.x - to.w) > 320) return false;
  const targets = [to.x + 24, to.x + to.w / 2, to.x + to.w - 24];
  for (const target of targets) {
    const starts = [from.x + 24, from.x + from.w - 24, clamp(target, from.x + 24, from.x + from.w - 24)];
    // A run-up outside a shelf is essential; jumping directly below it hits its underside.
    for (let x = from.x + 24; x < from.x + from.w - 24; x += 32) starts.push(x);
    for (const start of starts) {
      for (const doubleAt of [Infinity, 0.24, 0.34, 0.38]) {
        let x = start;
        let feet = from.y;
        let velocity = movement.jumpVelocity as number;
        let doubled = false;
        for (let t = STEP; t < 1.8; t += STEP) {
          if (!doubled && t >= doubleAt) {
            velocity = movement.doubleJumpVelocity;
            doubled = true;
          }
          const previousFeet = feet;
          const previousX = x;
          x += clamp(target - x, -movement.moveSpeed * STEP, movement.moveSpeed * STEP);
          velocity += movement.gravity * STEP;
          feet += velocity * STEP;
          let collided = false;
          for (const solid of solids) {
            if (x + HALF_BODY <= solid.x || x - HALF_BODY >= solid.x + solid.w) continue;
            if (velocity > 0 && previousFeet <= solid.y + 0.01 && feet >= solid.y) {
              if (solid === to && x - HALF_BODY >= to.x && x + HALF_BODY <= to.x + to.w) return true;
              collided = true;
              break;
            }
            const overlapsY = feet > solid.y + 0.01 && feet - BODY_HEIGHT < solid.y + solid.h;
            if (overlapsY && (velocity < 0 || Math.abs(previousX - x) > 0)) {
              collided = true;
              break;
            }
          }
          if (collided || feet > 560) break;
        }
      }
    }
  }
  return false;
}

function routeGraph(level: PlatformerLevel) {
  return level.platforms.map((source) => level.platforms.flatMap((target, index) =>
    canJumpBetween(source, target, level.platforms) ? [index] : []));
}

function reachable(graph: number[][], start: number) {
  const visited = new Set([start]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    for (const next of graph[queue[i]]) {
      if (!visited.has(next)) { visited.add(next); queue.push(next); }
    }
  }
  return visited;
}

function floorAt(level: PlatformerLevel, x: number) {
  return level.platforms.findIndex((p) => p.style === "floor" && x - 24 >= p.x && x + 24 <= p.x + p.w);
}

describe.each([2, 3, 4] as const)("expanded platformer mission %i", (id) => {
  const level = PLATFORMER_LEVELS[id];

  it("allows collecting every clue and reaching the NPC, including after any checkpoint", () => {
    const graph = routeGraph(level);
    const goals = [floorAt(level, level.npc.x), ...level.clues.map((clue) =>
      level.platforms.findIndex((p) => clue.x - HALF_BODY >= p.x && clue.x + HALF_BODY <= p.x + p.w && p.y - clue.y === 40))];
    expect(goals.every((index) => index >= 0)).toBe(true);
    for (const start of [level.spawn, ...level.checkpoints!]) {
      const startFloor = floorAt(level, start.x);
      expect(startFloor).toBeGreaterThanOrEqual(0);
      const visited = reachable(graph, startFloor);
      for (const goal of goals) expect(visited.has(goal), `mission ${id}: from ${start.x} to platform ${goal}`).toBe(true);
    }
  });

  it("provides safe respawns and an unobstructed final conversation area", () => {
    for (const point of [level.spawn, ...level.checkpoints!, level.npc]) {
      const ground = level.platforms[floorAt(level, point.x)];
      expect(ground).toBeDefined();
      expect(point.x - ground.x).toBeGreaterThanOrEqual(40);
      expect(ground.x + ground.w - point.x).toBeGreaterThanOrEqual(40);
      for (const laser of level.lasers) expect(Math.abs(point.x - laser.x)).toBeGreaterThan(100);
      for (const bot of level.bots) {
        // An elevated robot cannot damage a detective at the floor checkpoint.
        if (bot.y < 350) continue;
        expect(point.x < bot.minX - 80 || point.x > bot.maxX + 80).toBe(true);
      }
      for (const p of level.platforms.filter((p) => p.style === "brick")) {
        expect(point.x < p.x - 24 || point.x > p.x + p.w + 24).toBe(true);
      }
    }
  });

  it("keeps patrols supported and moving platforms inside the world", () => {
    for (const bot of level.bots) {
      expect(level.platforms.some((p) => p.x <= bot.minX - 13 && p.x + p.w >= bot.maxX + 13 && p.y === bot.y + 24)).toBe(true);
      expect(bot.x).toBeGreaterThanOrEqual(bot.minX);
      expect(bot.x).toBeLessThanOrEqual(bot.maxX);
    }
    for (const p of level.movingPlatforms) {
      expect(Math.min(p.x, p.x + p.dx)).toBeGreaterThanOrEqual(0);
      expect(Math.max(p.x, p.x + p.dx) + p.w).toBeLessThanOrEqual(level.worldW);
      expect(Math.min(p.y, p.y + p.dy)).toBeGreaterThan(100);
    }
    for (const spring of level.springs) {
      expect(level.platforms.some((p) => p.style === "floor" && spring.x >= p.x && spring.x + spring.w <= p.x + p.w)).toBe(true);
    }
  });
});
