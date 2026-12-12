import type { EscapeLocale } from "./escape-lab-copy";

export type OfficeZone = "library" | "ventilation" | "power";
export type OfficeProgress = {
  zone: OfficeZone;
  batteryCollected: boolean;
  powerOn: boolean;
  secretFound: boolean;
};

export const INITIAL_OFFICE_PROGRESS: OfficeProgress = {
  zone: "library", batteryCollected: false, powerOn: false, secretFound: false,
};

export const OFFICE = {
  battery: { x: 850, y: 185 },
  secretStar: { x: 1130, y: 166 },
  gate: { x: 3270, y: -120, w: 28, h: 536 },
  interactions: [
    { id: "secret-enter", x: 1180, y: 396, to: { x: 1040, y: 186 } },
    { id: "secret-exit", x: 1260, y: 186, to: { x: 1220, y: 396 } },
    { id: "vent-enter", x: 1550, y: 396, to: { x: 1670, y: 230 } },
    { id: "vent-back", x: 1670, y: 230, to: { x: 1550, y: 396 } },
    { id: "vent-exit", x: 2540, y: 230, to: { x: 2660, y: 396 } },
    { id: "vent-return", x: 2660, y: 396, to: { x: 2540, y: 230 } },
    { id: "power", x: 3070, y: 396, to: null },
  ],
} as const;

export type OfficeInteraction = (typeof OFFICE.interactions)[number];
export type OfficeEvent = "battery" | "power" | "secret";

export function advanceOfficeProgress(state: OfficeProgress, event: OfficeEvent): OfficeProgress {
  if (event === "battery") return { ...state, batteryCollected: true };
  if (event === "secret") return { ...state, secretFound: true };
  return state.batteryCollected ? { ...state, powerOn: true } : state;
}

export function officeZoneAt(x: number): OfficeZone {
  return x < 1440 ? "library" : x < 2880 ? "ventilation" : "power";
}

export function officeInteractionAt(x: number, y: number, powerOn: boolean): OfficeInteraction | null {
  let nearest: OfficeInteraction | null = null;
  let distance = 62;
  for (const interaction of OFFICE.interactions) {
    if (interaction.id === "power" && powerOn) continue;
    const d = Math.hypot(x - interaction.x, y - interaction.y);
    if (d < distance) { nearest = interaction; distance = d; }
  }
  return nearest;
}

export function canFinishOffice(state: OfficeProgress, clueCount: number) {
  return state.powerOn && clueCount >= 3;
}

export const officeCopy = {
  ru: {
    zones: { library: "Библиотека", ventilation: "Вентиляция", power: "Зона питания" },
    objectiveBattery: "Найди батарею на верхней книжной полке. Она нужна для электрощитка.",
    objectiveVent: "Пройди через вентиляцию к электрощитку. По пути ищи улики и тайники.",
    objectivePower: "Подойди к электрощитку и вставь батарею, чтобы открыть проход и запустить лифт.",
    objectiveFinish: "Питание включено! Собери все три улики и доберись до Натальи.",
    battery: "Батарея", power: "Питание", secret: "Тайник", yes: "Есть", no: "Не найдено", on: "Вкл", off: "Выкл",
    interact: "Действие", enterSecret: "Потянуть необычную книгу", exitSecret: "Выйти из тайной комнаты",
    enterVent: "Войти в вентиляцию", exitVent: "Выйти из вентиляции", insertBattery: "Вставить батарею",
    batteryFound: "Батарея найдена! Донеси её до электрощитка в правой части офиса.",
    needBattery: "Электрощиток обесточен. Батарея осталась на верхней книжной полке в библиотеке.",
    powered: "Питание включено! Защитная дверь открылась, грузовой лифт заработал.",
    secretOpened: "За книжным шкафом — тайная комната! Поищи награду и выход справа.",
    secretFound: "Тайник найден! Звезда исследователя и полное восстановление сердец.",
    ventEntered: "Ты в вентиляции! Иди вправо, перепрыгивай ящики. Выход — у решётки.",
    ventLeft: "Ты выбрался из вентиляции. Электрощиток находится дальше справа.",
    hintBattery: "Ищи батарею на высокой полке справа от первой улики. До неё можно допрыгнуть через полки.",
    hintPower: "Донеси батарею до щитка справа от вентиляции. Нажми E или кнопку действия рядом с ним.",
    hiddenRoom: "ТАЙНАЯ КОМНАТА", librarySign: "АРХИВ · КНИЖНЫЕ ПОЛКИ", ventSign: "ТЕХНИЧЕСКИЙ КОРИДОР", powerSign: "ЭЛЕКТРОЩИТОВАЯ",
    book: "Необычная книга", vent: "Вентиляция", panel: "Электрощиток", lift: "ГРУЗОВОЙ ЛИФТ", exit: "Выход",
  },
  ro: {
    zones: { library: "Bibliotecă", ventilation: "Ventilație", power: "Zona de alimentare" },
    objectiveBattery: "Găsește bateria pe raftul de sus. Ai nevoie de ea la tabloul electric.",
    objectiveVent: "Treci prin ventilație spre tabloul electric. Caută indicii și ascunzători pe drum.",
    objectivePower: "Apropie-te de tabloul electric și introdu bateria pentru a deschide ușa și a porni liftul.",
    objectiveFinish: "Curentul este pornit! Adună cele trei indicii și ajungi la Natalia.",
    battery: "Baterie", power: "Curent", secret: "Ascunzătoare", yes: "Găsită", no: "Negăsită", on: "Pornit", off: "Oprit",
    interact: "Acțiune", enterSecret: "Trage cartea neobișnuită", exitSecret: "Ieși din camera secretă",
    enterVent: "Intră în ventilație", exitVent: "Ieși din ventilație", insertBattery: "Introdu bateria",
    batteryFound: "Ai găsit bateria! Du-o la tabloul electric din partea dreaptă a biroului.",
    needBattery: "Tabloul nu are curent. Bateria este pe raftul de sus din bibliotecă.",
    powered: "Curentul este pornit! Ușa de siguranță s-a deschis și liftul funcționează.",
    secretOpened: "În spatele bibliotecii este o cameră secretă! Caută recompensa și ieșirea din dreapta.",
    secretFound: "Ascunzătoare găsită! Steaua exploratorului și toate inimile refăcute.",
    ventEntered: "Ești în ventilație! Mergi la dreapta și sari peste cutii. Ieșirea este lângă grilaj.",
    ventLeft: "Ai ieșit din ventilație. Tabloul electric este mai departe în dreapta.",
    hintBattery: "Caută bateria pe raftul înalt, în dreapta primului indiciu. Urcă sărind pe rafturi.",
    hintPower: "Du bateria la tabloul din dreapta ventilației. Apasă E sau butonul de acțiune lângă el.",
    hiddenRoom: "CAMERA SECRETĂ", librarySign: "ARHIVĂ · RAFTURI DE CĂRȚI", ventSign: "CORIDOR TEHNIC", powerSign: "TABLOUL ELECTRIC",
    book: "Carte neobișnuită", vent: "Ventilație", panel: "Tablou electric", lift: "LIFT DE MARFĂ", exit: "Ieșire",
  },
} as const;

export function officeObjective(state: OfficeProgress, locale: EscapeLocale) {
  const copy = officeCopy[locale];
  if (state.powerOn) return copy.objectiveFinish;
  if (!state.batteryCollected) return copy.objectiveBattery;
  return state.zone === "power" ? copy.objectivePower : copy.objectiveVent;
}

export function officeInteractionLabel(interaction: OfficeInteraction, locale: EscapeLocale) {
  const copy = officeCopy[locale];
  if (interaction.id === "secret-enter") return copy.enterSecret;
  if (interaction.id === "secret-exit") return copy.exitSecret;
  if (interaction.id === "vent-back" || interaction.id === "vent-exit") return copy.exitVent;
  if (interaction.id === "power") return copy.insertBattery;
  return copy.enterVent;
}
