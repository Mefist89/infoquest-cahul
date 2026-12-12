import { describe, expect, it } from "vitest";

import {
  CITY_BUILDINGS, CITY_FOUNTAIN, CITY_ROADS, CITY_START, MISSION_NPCS,
  STREET_STARS, WORLD_H, WORLD_W, createInitialCars, hitsBuilding,
} from "../../src/components/game/escape-lab/city-map-data";

const STEP = 8;
const PLAYER_RADIUS = 12;

function reachableFromSpawn() {
  const blocked = (x: number, y: number) => hitsBuilding(x, y, PLAYER_RADIUS)
    || (Math.abs(x - CITY_FOUNTAIN.x) < CITY_FOUNTAIN.bodySize / 2 + PLAYER_RADIUS
      && Math.abs(y - CITY_FOUNTAIN.y) < CITY_FOUNTAIN.bodySize / 2 + PLAYER_RADIUS);
  const key = (x: number, y: number) => `${Math.round(x / STEP)},${Math.round(y / STEP)}`;
  const start = {
    x: Math.round(CITY_START.x / STEP) * STEP,
    y: Math.round(CITY_START.y / STEP) * STEP,
  };
  const seen = new Set<string>();
  const queue = [start];
  for (let index = 0; index < queue.length; index++) {
    const { x, y } = queue[index];
    if (seen.has(key(x, y)) || blocked(x, y)) continue;
    seen.add(key(x, y));
    for (const [dx, dy] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx <= WORLD_W && ny >= 0 && ny <= WORLD_H
        && !seen.has(key(nx, ny))) queue.push({ x: nx, y: ny });
    }
  }
  return (x: number, y: number) => seen.has(key(x, y));
}

describe("neon city gameplay geometry", () => {
  it("keeps every mission approach and street star reachable around buildings and the fountain", () => {
    const reachable = reachableFromSpawn();
    expect(reachable(CITY_START.x, CITY_START.y)).toBe(true);
    for (const star of STREET_STARS) {
      expect(reachable(star.x, star.y), `Unreachable star: ${star.id}`).toBe(true);
      expect(Math.hypot(star.x - CITY_START.x, star.y - CITY_START.y),
        `Star collected at spawn: ${star.id}`).toBeGreaterThan(32);
    }
    for (const npc of MISSION_NPCS) {
      const standOff = npc.missionId === 4 ? 24 : 72;
      const approachY = npc.y + (npc.y < 400 ? standOff : -standOff);
      expect(reachable(npc.x, approachY), `Unreachable mission: ${npc.missionId}`).toBe(true);
    }
  });

  it("keeps the full width of each moving vehicle inside its road corridor", () => {
    for (const car of createInitialCars()) {
      const onRoad = CITY_ROADS.some((road) => car.axis === "h"
        ? road.w === WORLD_W && car.y - car.h / 2 >= road.y
          && car.y + car.h / 2 <= road.y + road.h
        : road.h === WORLD_H && car.x - car.w / 2 >= road.x
          && car.x + car.w / 2 <= road.x + road.w);
      expect(onRoad, `Vehicle outside road: ${car.model}`).toBe(true);
    }
  });

  it("keeps building collision boxes outside the traffic corridors", () => {
    for (const building of CITY_BUILDINGS) {
      for (const road of CITY_ROADS) {
        const overlap = building.x < road.x + road.w && building.x + building.w > road.x
          && building.y < road.y + road.h && building.y + building.h > road.y;
        expect(overlap, `Building blocks traffic: ${building.id}`).toBe(false);
      }
    }
  });
});
