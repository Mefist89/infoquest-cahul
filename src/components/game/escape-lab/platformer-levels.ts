import type { MissionId } from "./city-map-data";

export type PlatformRect = {
  x: number;
  y: number;
  w: number;
  h: number;
  style?: "floor" | "shelf" | "neon" | "brick";
};

export type MovingPlatform = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  dx: number;
  dy: number;
  speed: number;
  requiresPower?: boolean;
};

export type BounceSpring = {
  x: number;
  y: number;
  w: number;
};

export type LaserHazard = {
  x: number;
  y: number;
  w: number;
  h: number;
  period: number;
  phaseOffset: number;
};

export type PatrolBot = {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
};

export type LevelClue = {
  id: string;
  x: number;
  y: number;
  emoji: string;
  labelRu: string;
  labelRo: string;
};

export type PlatformerSection = {
  x: number;
  titleRu: string;
  titleRo: string;
  tipRu: string;
  tipRo: string;
};

export type PlatformerRouteProgress = { section: number; checkpoints: number };

export type PlatformerLevel = {
  missionId: MissionId;
  worldW: number;
  worldH: number;
  titleRu: string;
  titleRo: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  platformFill: string;
  platformTop: string;
  spawn: { x: number; y: number };
  checkpoint: { x: number; y: number };
  checkpoints?: readonly { x: number; y: number }[];
  sections?: readonly PlatformerSection[];
  npc: {
    x: number;
    y: number;
    nameRu: string;
    nameRo: string;
    shirt: string;
    accent: string;
  };
  platforms: readonly PlatformRect[];
  movingPlatforms: readonly MovingPlatform[];
  springs: readonly BounceSpring[];
  lasers: readonly LaserHazard[];
  bots: readonly PatrolBot[];
  clues: readonly LevelClue[];
};

const WORLD_H = 480;

const floor = (x: number, w: number): PlatformRect => ({ x, y: 416, w, h: 64, style: "floor" });
const ledge = (x: number, y: number, w: number): PlatformRect => ({ x, y, w, h: 20, style: "neon" });
const barrier = (x: number, y: number, w: number): PlatformRect => ({ x, y, w, h: 416 - y, style: "brick" });

export const PLATFORMER_LEVELS: Record<MissionId, PlatformerLevel> = {
  // Mission 1: Cyber Office — bookshelves, desks, springs, UV clues
  1: {
    missionId: 1,
    worldW: 4480,
    worldH: WORLD_H,
    titleRu: "Офис Натальи · Тайна обесточенного архива",
    titleRo: "Biroul Nataliei · Misterul arhivei fără curent",
    bgTop: "#0f172a",
    bgBottom: "#1e1b4b",
    accent: "#38bdf8",
    platformFill: "#1e293b",
    platformTop: "#38bdf8",
    spawn: { x: 70, y: 360 },
    checkpoint: { x: 1360, y: 364 },
    checkpoints: [{ x: 1360, y: 364 }, { x: 2810, y: 364 }],
    npc: {
      x: 4330,
      y: 364,
      nameRu: "Наталья",
      nameRo: "Natalia",
      shirt: "#7c3aed",
      accent: "#38bdf8",
    },
    platforms: [
      { x: 0, y: 416, w: 1430, h: 64, style: "floor" },
      { x: 190, y: 325, w: 170, h: 20, style: "shelf" },
      { x: 390, y: 245, w: 190, h: 20, style: "shelf" },
      { x: 650, y: 320, w: 150, h: 20, style: "shelf" },
      { x: 790, y: 225, w: 120, h: 20, style: "shelf" },
      { x: 1000, y: 206, w: 300, h: 18, style: "shelf" },
      { x: 1500, y: 416, w: 370, h: 64, style: "floor" },
      { x: 1900, y: 270, w: 30, h: 146, style: "brick" },
      { x: 1930, y: 416, w: 830, h: 64, style: "floor" },
      { x: 1630, y: 250, w: 950, h: 18, style: "neon" },
      { x: 1630, y: 154, w: 950, h: 16, style: "neon" },
      { x: 1950, y: 225, w: 65, h: 25, style: "brick" },
      { x: 2360, y: 225, w: 65, h: 25, style: "brick" },
      { x: 2760, y: 416, w: 810, h: 64, style: "floor" },
      { x: 3590, y: 320, w: 140, h: 20, style: "shelf" },
      { x: 3710, y: 215, w: 190, h: 20, style: "shelf" },
      { x: 3650, y: 416, w: 350, h: 64, style: "floor" },
      { x: 4070, y: 416, w: 410, h: 64, style: "floor" },
    ],
    movingPlatforms: [
      { id: "office-powered-lift", x: 3410, y: 398, w: 130, h: 18, dx: 0, dy: -170, speed: 1.25, requiresPower: true },
    ],
    springs: [
      { x: 600, y: 402, w: 44 },
      { x: 3915, y: 402, w: 44 },
    ],
    lasers: [
      { x: 3860, y: 340, w: 12, h: 76, period: 3.2, phaseOffset: 0 },
    ],
    bots: [
      { id: "office-library-bot", x: 1030, y: 392, minX: 990, maxX: 1100, speed: 65 },
      { id: "office-vent-bot", x: 2250, y: 226, minX: 2180, maxX: 2310, speed: 55 },
      { id: "office-power-bot", x: 3520, y: 392, minX: 3480, maxX: 3550, speed: 75 },
    ],
    clues: [
      { id: "c1-1", x: 535, y: 205, emoji: "📝", labelRu: "Записка", labelRo: "Bilețel" },
      { id: "c1-2", x: 2110, y: 210, emoji: "🔦", labelRu: "УФ-фонарик", labelRo: "Lanternă UV" },
      { id: "c1-3", x: 3800, y: 175, emoji: "💾", labelRu: "Флешка", labelRo: "Stick USB" },
    ],
  },

  // Three routes with safe recovery bays between increasingly demanding sectors.
  2: {
    missionId: 2,
    worldW: 4800,
    worldH: WORLD_H,
    titleRu: "Серверная · Экспедиция за тремя чипами",
    titleRo: "Servere · Expediția celor trei cipuri",
    bgTop: "#022c22",
    bgBottom: "#0f172a",
    accent: "#34d399",
    platformFill: "#064e3b",
    platformTop: "#34d399",
    spawn: { x: 70, y: 360 },
    checkpoint: { x: 1550, y: 364 },
    checkpoints: [{ x: 1550, y: 364 }, { x: 3200, y: 364 }, { x: 4410, y: 364 }],
    sections: [
      { x: 0, titleRu: "Серверные стойки", titleRo: "Rackuri de servere",
        tipRu: "Поднимайся по стойкам: синий чип наверху.", tipRo: "Urcă pe rackuri: cipul albastru este sus." },
      { x: 1600, titleRu: "Грузовые лифты", titleRo: "Lifturi de marfă",
        tipRu: "Дождись лифта и доберись до золотого чипа.", tipRo: "Așteaptă liftul și ajungi la cipul auriu." },
      { x: 3200, titleRu: "Резервное ядро", titleRo: "Nucleul de rezervă",
        tipRu: "Зелёный чип на мосту. Затем найди офицера Раду.", tipRo: "Cipul verde este pe pod. Apoi găsește-l pe ofițerul Radu." },
    ],
    npc: { x: 4670, y: 364, nameRu: "Офицер Раду", nameRo: "Ofițer Radu", shirt: "#059669", accent: "#34d399" },
    platforms: [
      // Rack staircase, interrupted floor and the first security corridor.
      floor(0, 480), floor(650, 640), floor(1430, 500),
      ledge(210, 326, 140), ledge(400, 244, 160), ledge(850, 320, 145), barrier(1100, 344, 70),
      // Loading bay: ascending catwalks above two lift crossings.
      floor(2100, 360), floor(2640, 330), floor(3120, 500),
      ledge(1720, 310, 140), ledge(2210, 310, 135), ledge(2380, 214, 170), ledge(2800, 310, 125),
      // Backup core: climb over the bridge, then clear the last cargo barriers.
      floor(3790, 370), floor(4340, 460),
      ledge(3430, 310, 140), ledge(3650, 220, 160), barrier(3990, 338, 70), barrier(4540, 344, 65),
    ],
    movingPlatforms: [
      { id: "m2-rack-shuttle", x: 495, y: 354, w: 110, h: 18, dx: 65, dy: 0, speed: 1.35 },
      { id: "m2-loading-lift", x: 1945, y: 355, w: 115, h: 18, dx: 40, dy: -100, speed: 1.25 },
      { id: "m2-chip-lift", x: 2480, y: 345, w: 110, h: 18, dx: 50, dy: -75, speed: 1.35 },
      { id: "m2-backup-lift", x: 3000, y: 350, w: 105, h: 18, dx: 45, dy: -60, speed: 1.4 },
      { id: "m2-final-shuttle", x: 4180, y: 345, w: 115, h: 18, dx: 60, dy: -45, speed: 1.4 },
    ],
    springs: [{ x: 1180, y: 402, w: 44 }, { x: 2680, y: 402, w: 44 }, { x: 3340, y: 402, w: 44 }],
    lasers: [
      { x: 730, y: 336, w: 12, h: 80, period: 3.2, phaseOffset: 0.4 },
      { x: 1230, y: 336, w: 12, h: 80, period: 3.0, phaseOffset: 1.4 },
      { x: 2160, y: 336, w: 12, h: 80, period: 3.2, phaseOffset: 0.8 },
      { x: 2890, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 1.5 },
      { x: 3510, y: 336, w: 12, h: 80, period: 3.0, phaseOffset: 0 },
      { x: 3890, y: 336, w: 12, h: 80, period: 3.2, phaseOffset: 1.6 },
    ],
    bots: [
      { id: "b2-racks", x: 960, y: 392, minX: 920, maxX: 1050, speed: 90 },
      { id: "b2-loading", x: 1730, y: 392, minX: 1680, maxX: 1810, speed: 100 },
      { id: "b2-cooling", x: 2740, y: 392, minX: 2690, maxX: 2790, speed: 105 },
      { id: "b2-catwalk", x: 3460, y: 286, minX: 3450, maxX: 3545, speed: 75 },
      { id: "b2-core", x: 4090, y: 392, minX: 4080, maxX: 4135, speed: 85 },
    ],
    clues: [
      { id: "c2-1", x: 480, y: 204, emoji: "🔷", labelRu: "Синий чип", labelRo: "Cip albastru" },
      { id: "c2-2", x: 2460, y: 174, emoji: "🟡", labelRu: "Золотой чип", labelRo: "Cip auriu" },
      { id: "c2-3", x: 3730, y: 180, emoji: "🟢", labelRu: "Зелёный чип", labelRo: "Cip verde" },
    ],
  },

  3: {
    missionId: 3,
    worldW: 5280,
    worldH: WORLD_H,
    titleRu: "Лазер-Парк · Маршрут над пропастью",
    titleRo: "Parc Laser · Traseul peste abis",
    bgTop: "#083344",
    bgBottom: "#090d24",
    accent: "#00d9ff",
    platformFill: "#164e63",
    platformTop: "#00d9ff",
    spawn: { x: 70, y: 360 },
    checkpoint: { x: 1490, y: 364 },
    checkpoints: [{ x: 1490, y: 364 }, { x: 2960, y: 364 }, { x: 4750, y: 364 }],
    sections: [
      { x: 0, titleRu: "Световые сады", titleRo: "Grădinile de lumină",
        tipRu: "Собери энергоядро и следи за вспышками лазеров.", tipRo: "Colectează nucleul și urmărește semnalele laserelor." },
      { x: 1760, titleRu: "Подвесные мосты", titleRo: "Poduri suspendate",
        tipRu: "Используй лифты и двойной прыжок над разрывами.", tipRo: "Folosește lifturile și saltul dublu peste goluri." },
      { x: 3520, titleRu: "Портальная аллея", titleRo: "Aleea portalului",
        tipRu: "Возьми заряд на верхнем мосту и пройди к Алине.", tipRo: "Ia bateria de pe podul superior și ajungi la Alina." },
    ],
    npc: { x: 5150, y: 364, nameRu: "Алина", nameRo: "Alina", shirt: "#0284c7", accent: "#00d9ff" },
    platforms: [
      floor(0, 380), floor(540, 340), floor(1040, 560),
      ledge(190, 320, 125), ledge(360, 235, 145), ledge(670, 314, 125),
      ledge(1200, 310, 140), ledge(1410, 245, 140),
      floor(1780, 300), floor(2260, 440), floor(2880, 600),
      ledge(1850, 310, 135), ledge(2280, 305, 135), ledge(2440, 210, 160),
      ledge(3050, 310, 135), ledge(3280, 230, 140),
      floor(3680, 300), floor(4160, 360), floor(4700, 580),
      ledge(3790, 310, 135), ledge(3990, 225, 150), ledge(4270, 305, 130),
      barrier(4350, 336, 70), barrier(5010, 340, 65),
    ],
    movingPlatforms: [
      { id: "m3-garden-shuttle", x: 400, y: 350, w: 110, h: 18, dx: 40, dy: -55, speed: 1.45 },
      { id: "m3-garden-lift", x: 900, y: 350, w: 110, h: 18, dx: 30, dy: -90, speed: 1.5 },
      { id: "m3-bridge-entry", x: 1625, y: 360, w: 110, h: 18, dx: 40, dy: -100, speed: 1.45 },
      { id: "m3-bridge-lift", x: 2100, y: 330, w: 115, h: 18, dx: 35, dy: -95, speed: 1.4 },
      { id: "m3-bridge-exit", x: 2730, y: 330, w: 110, h: 18, dx: 30, dy: -80, speed: 1.55 },
      { id: "m3-portal-shuttle", x: 3510, y: 350, w: 115, h: 18, dx: 45, dy: -60, speed: 1.5 },
      { id: "m3-final-lift", x: 4545, y: 345, w: 115, h: 18, dx: 40, dy: -60, speed: 1.5 },
    ],
    springs: [{ x: 1100, y: 402, w: 44 }, { x: 2630, y: 402, w: 44 }, { x: 3710, y: 402, w: 44 }],
    lasers: [
      { x: 610, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 0 },
      { x: 1130, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 1.4 },
      { x: 1960, y: 336, w: 12, h: 80, period: 3.0, phaseOffset: 0.6 },
      { x: 2330, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 1.4 },
      { x: 3180, y: 336, w: 12, h: 80, period: 2.6, phaseOffset: 0 },
      { x: 3380, y: 336, w: 12, h: 80, period: 2.6, phaseOffset: 1.3 },
      { x: 3770, y: 336, w: 12, h: 80, period: 3.0, phaseOffset: 1.5 },
      { x: 4240, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 0.8 },
      { x: 4890, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 1.4 },
    ],
    bots: [
      { id: "b3-garden", x: 750, y: 392, minX: 700, maxX: 835, speed: 105 },
      { id: "b3-gate", x: 1320, y: 392, minX: 1290, maxX: 1360, speed: 110 },
      { id: "b3-bridge", x: 2500, y: 392, minX: 2420, maxX: 2580, speed: 115 },
      { id: "b3-skywalk", x: 3330, y: 206, minX: 3300, maxX: 3395, speed: 85 },
      { id: "b3-portal", x: 4460, y: 392, minX: 4450, maxX: 4495, speed: 100 },
    ],
    clues: [
      { id: "c3-1", x: 425, y: 195, emoji: "⚡", labelRu: "Энергоядро 1", labelRo: "Nucleu 1" },
      { id: "c3-2", x: 2520, y: 170, emoji: "🛡️", labelRu: "Код щита", labelRo: "Cod scut" },
      { id: "c3-3", x: 4065, y: 185, emoji: "🔋", labelRu: "Заряд портала", labelRo: "Baterie portal" },
    ],
  },

  4: {
    missionId: 4,
    worldW: 5760,
    worldH: WORLD_H,
    titleRu: "Штаб Тени · Три рубежа охраны",
    titleRo: "Baza Umbrei · Trei linii de apărare",
    bgTop: "#2a030d",
    bgBottom: "#09071a",
    accent: "#fb7185",
    platformFill: "#4c0519",
    platformTop: "#fb7185",
    spawn: { x: 70, y: 360 },
    checkpoint: { x: 1830, y: 364 },
    checkpoints: [{ x: 1830, y: 364 }, { x: 3660, y: 364 }, { x: 5390, y: 364 }],
    sections: [
      { x: 0, titleRu: "Внешний периметр", titleRo: "Perimetrul exterior",
        tipRu: "Найди ключ на верхнем ярусе и пройди охрану.", tipRo: "Găsește cheia la etajul superior și treci de pază." },
      { x: 1920, titleRu: "Охранный комплекс", titleRo: "Complexul de securitate",
        tipRu: "Чередуй лифты и прыжки. Пропуск над пропастью.", tipRo: "Alternează lifturile și salturile. Permisul este deasupra abisului." },
      { x: 3840, titleRu: "Цитадель Тени", titleRo: "Citadela Umbrei",
        tipRu: "Забери декодер, преодолей последний рубеж и найди Тень.", tipRo: "Ia decodorul, treci de ultima linie și găsește Umbra." },
    ],
    npc: { x: 5630, y: 364, nameRu: "Босс Тень", nameRo: "Boss Umbra", shirt: "#be123c", accent: "#fb7185" },
    platforms: [
      floor(0, 370), floor(550, 340), floor(1070, 510),
      ledge(210, 326, 130), ledge(390, 240, 150), ledge(690, 315, 130),
      ledge(1210, 310, 135), ledge(1420, 220, 140), barrier(1300, 344, 75),
      floor(1760, 440), floor(2380, 320), floor(2880, 520),
      ledge(1990, 310, 130), ledge(2190, 220, 150),
      ledge(2510, 305, 135), ledge(2735, 220, 150),
      // Return step keeps the pass reachable when revisiting from a later checkpoint.
      ledge(2875, 320, 65), ledge(3100, 210, 140), barrier(3260, 336, 70),
      floor(3590, 520), floor(4310, 320), floor(4810, 330), floor(5320, 440),
      ledge(3860, 315, 145), ledge(4075, 225, 150),
      ledge(4440, 310, 135), ledge(4640, 220, 150),
      barrier(4990, 336, 75), barrier(5510, 344, 70),
    ],
    movingPlatforms: [
      { id: "m4-perimeter", x: 395, y: 350, w: 110, h: 18, dx: 40, dy: -60, speed: 1.5 },
      { id: "m4-security-entry", x: 920, y: 350, w: 110, h: 18, dx: 30, dy: -80, speed: 1.6 },
      { id: "m4-security-lift", x: 1605, y: 345, w: 110, h: 18, dx: 40, dy: -75, speed: 1.5 },
      { id: "m4-watchtower", x: 2225, y: 335, w: 110, h: 18, dx: 35, dy: -80, speed: 1.55 },
      { id: "m4-reactor-lift", x: 2950, y: 370, w: 115, h: 18, dx: 0, dy: -145, speed: 1.25 },
      { id: "m4-citadel-entry", x: 3430, y: 345, w: 115, h: 18, dx: 45, dy: -65, speed: 1.6 },
      { id: "m4-citadel-lift", x: 4140, y: 335, w: 115, h: 18, dx: 40, dy: -80, speed: 1.5 },
      { id: "m4-last-crossing", x: 5160, y: 345, w: 115, h: 18, dx: 40, dy: -55, speed: 1.6 },
    ],
    springs: [{ x: 1140, y: 402, w: 44 }, { x: 2420, y: 402, w: 44 }, { x: 4360, y: 402, w: 44 }],
    lasers: [
      { x: 620, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 0 },
      { x: 1150, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 1.4 },
      { x: 1480, y: 336, w: 12, h: 80, period: 2.6, phaseOffset: 0.8 },
      { x: 2010, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 0 },
      { x: 2450, y: 336, w: 12, h: 80, period: 2.6, phaseOffset: 1.3 },
      { x: 3120, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 0.7 },
      { x: 3350, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 2.1 },
      { x: 3820, y: 336, w: 12, h: 80, period: 2.6, phaseOffset: 1.3 },
      { x: 4020, y: 336, w: 12, h: 80, period: 2.6, phaseOffset: 0 },
      { x: 4400, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 1.4 },
      { x: 4880, y: 336, w: 12, h: 80, period: 2.8, phaseOffset: 0.7 },
    ],
    bots: [
      { id: "b4-perimeter", x: 770, y: 392, minX: 720, maxX: 850, speed: 115 },
      { id: "b4-balcony", x: 1470, y: 196, minX: 1440, maxX: 1535, speed: 90 },
      { id: "b4-security", x: 2120, y: 392, minX: 2070, maxX: 2160, speed: 120 },
      { id: "b4-pass", x: 2580, y: 392, minX: 2540, maxX: 2650, speed: 125 },
      { id: "b4-reactor", x: 3170, y: 392, minX: 3150, maxX: 3225, speed: 110 },
      { id: "b4-citadel", x: 3930, y: 291, minX: 3880, maxX: 3980, speed: 95 },
      { id: "b4-decoder", x: 4530, y: 392, minX: 4500, maxX: 4590, speed: 125 },
    ],
    clues: [
      { id: "c4-1", x: 465, y: 200, emoji: "🔑", labelRu: "Ключ-пазл", labelRo: "Cheie-puzzle" },
      { id: "c4-2", x: 2810, y: 180, emoji: "🪪", labelRu: "Пропуск", labelRo: "Ecuson" },
      { id: "c4-3", x: 4715, y: 180, emoji: "🔴", labelRu: "Декодер лазера", labelRo: "Decodor laser" },
    ],
  },
};
