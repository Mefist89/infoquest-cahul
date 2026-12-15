/**
 * Данные футера — отдельный файл, чтобы клиентский SiteFooter не тащил
 * за собой ни двуязычные строки главной страницы, ни каталог модулей
 * (футер рендерится и на локаль-фиксированных маршрутах модулей).
 */
export type FooterLocale = "ro" | "ru";

export const footerStrings = {
  ro: {
    teamLogo: "Sigla echipei",
    qrCode: "Cod QR",
    projectTeam: "Membrii echipei",
    demo: "Demonstrația jocului",
    projectMaterials: "Materialele proiectului",
    projectMaterialsHint: "Resurse pentru prezentarea echipei și demonstrarea jocului.",
    close: "Închide",
    qrHint: "Scanează pentru a deschide jocul.",
    teamHint: "Membrii echipei InfoQuest.",
    demoHint: "Videoclip demonstrativ în limba română.",
    footerCopyright: "© 2026 InfoQuest. Toate drepturile rezervate.",
    footerHackathon: "Hackathonul Regional pentru coeziune socială și reziliență informațională",
    footerAi: "AI fără granițe",
    footerPrivacy: "Politica de confidențialitate",
    footerTerms: "Termeni și condiții",
    footerAbout: "Despre proiect",
    fundingNoticeOk: "Am înțeles",
    fundingNoticeLabel: "Despre finanțarea proiectului",
    // Official ECOU donor disclaimer (11.12.2026): keep the wording unchanged.
    footerDisclaimer:
      "Acest website a fost elaborat în cadrul proiectului „AI fără granițe: Tineri și femei din comunități diverse conectează Moldova prin inovație”, implementat de Asociația pentru Combaterea Izolării Informaționale „ECOU”, finanțat printr-un grant oferit de Institutul de Raportare despre Război și Pace (IWPR) cu sprijinul Guvernului Regatului Unit. Opiniile, constatările și concluziile aparțin autorilor și nu reflectă neapărat pe cele ale IWPR sau ale Guvernului Regatului Unit. Asociația „ECOU”, IWPR și Guvernul Regatului Unit nu poartă răspundere pentru informațiile publicate pe acest site; responsabilitatea pentru conținut revine echipei care administrează platforma.",
  },
  ru: {
    teamLogo: "Логотип команды",
    qrCode: "QR-код",
    projectTeam: "Команда проекта",
    demo: "Демонстрация игры",
    projectMaterials: "Материалы проекта",
    projectMaterialsHint: "Ресурсы для презентации команды и демонстрации игры.",
    close: "Закрыть",
    qrHint: "Отсканируй, чтобы открыть игру.",
    teamHint: "Участники команды InfoQuest.",
    demoHint: "Демонстрационное видео на русском языке.",
    footerCopyright: "© 2026 InfoQuest. Все права защищены.",
    footerHackathon: "Региональный хакатон по социальной сплоченности и информационной устойчивости",
    footerAi: "ИИ без границ",
    footerPrivacy: "Политика конфиденциальности",
    footerTerms: "Условия использования",
    footerAbout: "О проекте",
    fundingNoticeOk: "Понятно",
    fundingNoticeLabel: "О финансировании проекта",
    footerDisclaimer:
      "Этот сайт создан в рамках проекта «AI fără granițe: Tineri și femei din comunități diverse conectează Moldova prin inovație», который реализует Ассоциация по борьбе с информационной изоляцией «ECOU» на средства гранта Института по освещению войны и мира (IWPR) при поддержке Правительства Соединённого Королевства. Мнения, выводы и заключения принадлежат авторам и не обязательно отражают позицию IWPR или Правительства Соединённого Королевства. Ассоциация «ECOU», IWPR и Правительство Соединённого Королевства не несут ответственности за информацию, размещённую на этом сайте; ответственность за её содержание несёт команда, которая ведёт платформу.",
  },
} as const;

export const teamMembers = {
  ru: ["Икизли Михаил", "Пукал Мария", "Хицюк Елена", "Чебанова Анна", "Бортник Евгений"],
  ro: ["Ichizli Mihail", "Pucal Maria", "Hițiuc Elena", "Cebanova Ana", "Bortnic Eugeniu"],
} as const;
