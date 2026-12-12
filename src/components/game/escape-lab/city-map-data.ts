export const WORLD_W = 1280;
export const WORLD_H = 860;

// Coordinates are aligned with the delivered neon-city-v1 background artwork.
export const CITY_START = { x: 660, y: 480 };
export const CITY_FOUNTAIN = { x: 660, y: 420, bodySize: 76 };
export const CITY_ROADS = [
  { x: 0, y: 240, w: WORLD_W, h: 68 },
  { x: 0, y: 540, w: WORLD_W, h: 68 },
  { x: 384, y: 0, w: 72, h: WORLD_H },
  { x: 856, y: 0, w: 76, h: WORLD_H },
] as const;

export type MissionId = 1 | 2 | 3 | 4;

export type CityBuilding = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  roofColor: string;
  trimColor: string;
  wallColor: string;
  missionId?: MissionId;
  labelRu?: string;
  labelRo?: string;
};

export type MissionNpc = {
  missionId: MissionId;
  x: number;
  y: number;
  color: string;
  shirt: string;
  nameRu: string;
  nameRo: string;
  titleRu: string;
  titleRo: string;
  shortRu: string;
  shortRo: string;
};

export type StreetStar = {
  id: string;
  x: number;
  y: number;
};

export type TrafficCar = {
  x: number;
  y: number;
  axis: "h" | "v";
  dir: 1 | -1;
  speed: number;
  model: "blue-coupe" | "yellow-taxi" | "white-sedan" | "green-hatchback" | "ambulance";
  w: number;
  h: number;
};

export const CITY_BUILDINGS: readonly CityBuilding[] = [
  // Top-left: Cyber Office (Mission 1)
  {
    id: "office",
    x: 62,
    y: 40,
    w: 290,
    h: 184,
    roofColor: "#172554",
    trimColor: "#38bdf8",
    wallColor: "#0f172a",
    missionId: 1,
    labelRu: "КИБЕР-ОФИС",
    labelRo: "CYBER-BIROU",
  },
  // Top-center clinic, shown with a cutaway interior on the city backdrop.
  {
    id: "clinic",
    x: 496,
    y: 41,
    w: 326,
    h: 182,
    roofColor: "#164e63",
    trimColor: "#67e8f9",
    wallColor: "#083344",
    labelRu: "+ КЛИНИКА",
    labelRo: "+ CLINICĂ",
  },
  // Top-right: Server Station (Mission 2)
  {
    id: "server",
    x: 964,
    y: 41,
    w: 276,
    h: 182,
    roofColor: "#064e3b",
    trimColor: "#34d399",
    wallColor: "#022c22",
    missionId: 2,
    labelRu: "СЕРВЕРНАЯ",
    labelRo: "SERVERE",
  },
  // Mid-left decorative Library
  {
    id: "library",
    x: 62,
    y: 321,
    w: 292,
    h: 199,
    roofColor: "#3b1d5a",
    trimColor: "#f472b6",
    wallColor: "#25113a",
    labelRu: "БИБЛИОТЕКА",
    labelRo: "BIBLIOTECĂ",
  },
  // Mid-right decorative Bank
  {
    id: "bank",
    x: 966,
    y: 321,
    w: 275,
    h: 199,
    roofColor: "#422006",
    trimColor: "#fbbf24",
    wallColor: "#291404",
    labelRu: "БАНК",
    labelRo: "BANCĂ",
  },
  // Bottom-left: Laser Tower (Mission 3)
  {
    id: "laser",
    x: 62,
    y: 625,
    w: 292,
    h: 188,
    roofColor: "#164e63",
    trimColor: "#00d9ff",
    wallColor: "#083344",
    missionId: 3,
    labelRu: "ЛАЗЕР-ПАРК",
    labelRo: "PARC LASER",
  },
  // Bottom-center decorative Arcade
  {
    id: "arcade",
    x: 497,
    y: 625,
    w: 326,
    h: 188,
    roofColor: "#1e293b",
    trimColor: "#38bdf8",
    wallColor: "#0f172a",
    labelRu: "ИГРОВОЙ КЛУБ",
    labelRo: "ARCADE",
  },
  // Bottom-right: Shadow HQ (Mission 4 - Final Boss)
  {
    id: "boss",
    x: 966,
    y: 625,
    w: 275,
    h: 188,
    roofColor: "#4c0519",
    trimColor: "#fb7185",
    wallColor: "#2a030d",
    missionId: 4,
    labelRu: "ШТАБ ТЕНИ",
    labelRo: "BAZA UMBREI",
  },
];

export const MISSION_NPCS: readonly MissionNpc[] = [
  {
    missionId: 1,
    x: 200,
    y: 235,
    color: "#38bdf8",
    shirt: "#7c3aed",
    nameRu: "Наталья",
    nameRo: "Natalia",
    titleRu: "Запертый кабинет",
    titleRo: "Biroul încuiat",
    shortRu: "Поиск вещей и код-замок",
    shortRo: "Obiecte ascunse și cod",
  },
  {
    missionId: 2,
    x: 1100,
    y: 235,
    color: "#34d399",
    shirt: "#059669",
    nameRu: "Офицер Раду",
    nameRo: "Ofițer Radu",
    titleRu: "Серверная ловушка",
    titleRo: "Camera serverelor",
    shortRu: "Пазл-провода и логика",
    shortRo: "Puzzle cabluri și logică",
  },
  {
    missionId: 3,
    x: 205,
    y: 615,
    color: "#00d9ff",
    shirt: "#0284c7",
    nameRu: "Алина",
    nameRo: "Alina",
    titleRu: "Лазерный коридор",
    titleRo: "Coridorul laser",
    shortRu: "Экшен: сбивай вирусы!",
    shortRo: "Acțiune: oprește virușii!",
  },
  {
    missionId: 4,
    x: 1100,
    y: 615,
    color: "#fb7185",
    shirt: "#be123c",
    nameRu: "Босс Тень",
    nameRo: "Boss Umbra",
    titleRu: "Главная дверь Тени",
    titleRo: "Ușa finală a Umbrei",
    shortRu: "Финал: 3 замка выхода!",
    shortRo: "Final: 3 lacăte spre ieșire!",
  },
];

export const STREET_STARS: readonly StreetStar[] = [
  { id: "s1", x: 370, y: 120 },
  { id: "s2", x: 840, y: 120 },
  { id: "s3", x: 660, y: 350 },
  { id: "s4", x: 540, y: 420 },
  { id: "s5", x: 780, y: 420 },
  { id: "s6", x: 660, y: 515 },
  { id: "s7", x: 370, y: 740 },
  { id: "s8", x: 840, y: 740 },
];

export function createInitialCars(): TrafficCar[] {
  return [
    { x: 120, y: 260, axis: "h", dir: 1, speed: 120, model: "blue-coupe", w: 50, h: 26 },
    { x: 1080, y: 286, axis: "h", dir: -1, speed: 110, model: "yellow-taxi", w: 50, h: 26 },
    { x: 240, y: 560, axis: "h", dir: 1, speed: 130, model: "white-sedan", w: 50, h: 26 },
    { x: 960, y: 586, axis: "h", dir: -1, speed: 115, model: "green-hatchback", w: 48, h: 26 },
    { x: 408, y: 140, axis: "v", dir: 1, speed: 105, model: "ambulance", w: 28, h: 56 },
    { x: 432, y: 700, axis: "v", dir: -1, speed: 115, model: "blue-coupe", w: 26, h: 50 },
    { x: 882, y: 180, axis: "v", dir: 1, speed: 125, model: "yellow-taxi", w: 26, h: 50 },
    { x: 906, y: 660, axis: "v", dir: -1, speed: 100, model: "white-sedan", w: 26, h: 50 },
  ];
}

export function hitsBuilding(x: number, y: number, radius: number): boolean {
  if (x - radius < 20 || x + radius > WORLD_W - 20 || y - radius < 20 || y + radius > WORLD_H - 20) {
    return true;
  }
  for (const b of CITY_BUILDINGS) {
    if (
      x + radius > b.x &&
      x - radius < b.x + b.w &&
      y + radius > b.y &&
      y - radius < b.y + b.h
    ) {
      return true;
    }
  }
  return false;
}
