// =========================================================
// DIALÓGUSOK ÉS SZÖVEGEK — ITT ÍRHATSZ ÁT MINDENT!
// Csak az idézőjelek ("...") közötti részeket írd át nyugodtan.
// =========================================================

const GAME_TEXT = {
  TITLE: "BENI PC-ÉPÍTŐ KALANDJA",
  SUBTITLE: "Karácsonyi Kiadás",
  STEAM_GAME_NAME: "[IDE ÍRD A STEAM JÁTÉK NEVÉT!]", // <-- Ezt írd át a megvett játék nevére!
  CHRISTMAS_MESSAGE: "Boldog Karácsonyt, Beni! A pendrive-on (és a Steamen) ott vár a játék!",

  // -------------------------------------------------------
  // 1. INTRO (Beni szobája)
  // -------------------------------------------------------
  INTRO: [
    "Beni: *ásít* Fúú... végre felkeltem.",
    "Beni: Na jó, elegem van ebből a régi gépből. Ma összerakok egy brutális új PC-t!",
    "Beni: Csak sajnos az összes alkatrészt eldugták kint a városban... ráadásul őrzik is őket.",
    "Beni: Szerencsére a telefonomban benne van az összes haverom száma! Ha baj van, csak felhívom őket.",
    "(Irányítás: WASD / Nyilak = Séta | SPACE / ENTER = Interakció | T = Telefon)"
  ],

  BED_INTERACT: [
    "Beni: Az ágyam. Kicsit pihentem, a haverok is feltöltődtek a telefonban! (Mindenki HP-ja maxon!)"
  ],

  DESK_NOT_READY: (collected, total) => [
    `Beni: Itt fog állni az új atomerőművem! De még csak ${collected}/${total} alkatrészem van meg.`,
    "Beni: Előbb meg kell szereznem az összeset kint!"
  ],

  ALL_PARTS_REMINDER: [
    "Beni: MEGVAN MIND A 6 ALKATRÉSZ! Irány vissza a szobámba a PC-asztalhoz, építsük össze a gépet!"
  ],

  // -------------------------------------------------------
  // 2. A 6 BARÁT (Beni telefonjában lévő "Pokémonok")
  // -------------------------------------------------------
  FRIENDS: {
    alex: {
      name: "Alex",
      role: "Spam Fighter",
      specialtyPart: "Videókártya",
      color: "#ef4444",
      sprite: "battle_alex.png",
      maxHp: 110,
      atk: 16,
      callIn: "Alex: Csá Beni! Mi a helyzet? Na várj, ezt most szétspamelem!",
      basicName: "Van ez a horror film",
      basicDesc: "2–4 gyors ütés egymás után (Spam!)",
      basicLine: "Alex elkezdett áradozni egy horrorfilmről — megállíthatatlan spam!",
      specialName: "Szerver némítás",
      specialDesc: "Elnémítja az ellenfelet (1 kör bénítás + sebzés)",
      specialLine: "Alex rányomta a SZERVER NÉMÍTÁST! Az ellenfél meg sem tud szólalni!",
      faintLine: "Alex elnémította saját magát és kilépett a hívásból..."
    },
    gordon: {
      name: "Gordon",
      role: "Emotional Damage / Healer",
      specialtyPart: "RAM",
      color: "#3b82f6",
      sprite: "battle_gordon.png",
      maxHp: 115,
      atk: 18,
      callIn: "Gordon: Szia Beni! Nyugi, itt vagyok, intézem a Steam Family-t!",
      basicName: "Kiteszlek a Steam Familyből",
      basicDesc: "Érzelmi sebzés + csökkenti az ellenfél támadását",
      basicLine: "Gordon: 'Kiteszlek a Steam Familyből!' — BRUTÁLIS érzelmi sebzés!",
      specialName: "Guys vettem egy új játékot a Steam Familybe",
      specialDesc: "Gyógyítja Gordont és az egész csapatot!",
      specialLine: "Gordon: 'Guys, vettem egy új játékot a Steam Familybe!' — Mindenki feléledt!",
      faintLine: "Gordonnak elment a nete és ledobta a Steam..."
    },
    ivan: {
      name: "Iván",
      role: "Heavy Attacker",
      specialtyPart: "CPU",
      color: "#a855f7",
      sprite: "battle_ivan.png",
      maxHp: 110,
      atk: 24,
      callIn: "Iván: Na mi van, gitár a kézben, jöhet a zúzás!",
      basicName: "Erről írok egy számot",
      basicDesc: "Nagyon erős nehéz támadás",
      basicLine: "Iván: 'Erről írok egy számot!' — Kemény rifffel sújtott le!",
      specialName: "Nagyon menő gitárszóló",
      specialDesc: "Hatalmas sebzés + felerősíti a következő ütését",
      specialLine: "Iván eltolt egy NAGYON MENŐ GITÁRSZÓLÓT! Mindenki csak néz!",
      faintLine: "Ivánnak elszakadt a húrja, most hangolnia kell..."
    },
    balint: {
      name: "Bálint",
      role: "Random Output Fighter",
      specialtyPart: "Gépház",
      color: "#f59e0b",
      sprite: "battle_balint.png",
      extraSprite: "battle_balint_csaj.png",
      maxHp: 115,
      atk: 20,
      callIn: "Bálint: Jóóó, hát ez nagyon vicces lesz, nézd mit csinálok!",
      basicName: "Jooo ez nagyon vicces lenne megcsinalni",
      basicDesc: "Teljesen random sebzés (óriási crit vagy vicces flop)",
      basicLine: "Bálint: 'Jooo ez nagyon vicces lenne megcsinalni!'",
      basicCritLine: "Bálint ötlete VALAHOGY ZSENIÁLISAN MŰKÖDÖTT! Óriási találat!",
      basicFlopLine: "Bálint terve kicsit félrement... de azért megütötte az ellenfelet!",
      specialName: "Szerez egy csajt (50/50)",
      specialDesc: "50% esély: jön egy extra healer (nagy heal + pajzs)! 50%: nem jött össze.",
      specialSuccessLine: "Bálintnak BEJÖTT az 50/50! Megérkezett az extra healer és mindenkit felgyógyított!",
      specialFailLine: "Bálint megpróbált csajozni... sajnos most ghostolták. (0 hatás)",
      faintLine: "Bálint elment egy újabb őrült ötletet megvalósítani..."
    },
    orsi: {
      name: "Orsi",
      role: "Confuser / Mimic",
      specialtyPart: "Alaplap",
      color: "#ec4899",
      sprite: "battle_orsi.png",
      maxHp: 105,
      atk: 17,
      callIn: "Orsi: Szia Beni! Nyugi, teljesen összezavarom ezt a figurát!",
      basicName: "Uuu ne nézzétek meg a diákomat",
      basicDesc: "Megzavarja az ellenfelet (lehet, hogy magát üti meg!)",
      basicLine: "Orsi: 'Uuu ne nézzétek meg a diákomat!' — Az ellenfél teljesen összezavarodott!",
      specialName: "Tessék??",
      specialDesc: "Lemásolja és visszadobja az ellenfél előző támadását!",
      specialLine: "Orsi: 'Tessék??' — Tökéletesen lemásolta az ellenfél előző támadását!",
      faintLine: "Orsi: 'Tessék??' — és inkább elsétált a harcból..."
    },
    adi: {
      name: "Ádi",
      role: "Straight Damager / Stealth",
      specialtyPart: "SSD",
      color: "#10b981",
      sprite: "battle_adi.png",
      maxHp: 105,
      atk: 22,
      callIn: "Ádi: *katt* Oké, egy gyors kör Valorant között megoldom.",
      basicName: "Pro Valorant player",
      basicDesc: "Pontos, megbízható sebzés headshot crit eséllyel",
      basicLine: "Ádi előkapta a Vandalt — tiszta Pro Valorant player lövés!",
      specialName: "*bent van a hívásban lesüketítve órákon keresztül*",
      specialDesc: "Stealth: kikerüli a következő ütést + lopakodó nagy sebzés!",
      specialLine: "Ádi órák óta lesüketítve van a hívásban... majd a semmiből lecsapott!",
      faintLine: "Ádi teljesen AFK lett a hívásban..."
    }
  },

  // -------------------------------------------------------
  // 3. A 6 BOSS (ALKATRÉSZ-ŐRZŐK)
  // -------------------------------------------------------
  BOSSES: {
    bruinsma: {
      id: "bruinsma",
      name: "Bruinsma tanárúr",
      partId: "ram",
      partName: "RAM",
      recommendedFriend: "gordon",
      isFinalBoss: false,
      owSprite: "ow_bruinsma.png",
      battleSprite: "battle_bruinsma.png",
      itemSprite: "item_ram.png",
      color: "#2563eb",
      maxHp: 120,
      atk: 15,
      preBattle: [
        "Bruinsma tanárúr: Álljon meg, Beni! Ez a RAM itt az iskola tulajdona!",
        "Bruinsma tanárúr: Csak akkor kaphatja meg, ha kiállja a feleltetést!"
      ],
      beniHint: "Beni: Aah, ebben pont Gordon tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Röpdolgozat", power: 14, line: "Bruinsma tanárúr kiosztott egy váratlan röpdolgozatot!" },
        { name: "Szigorú pillantás", power: 19, line: "Bruinsma tanárúr lesújtó, szigorú pillantást vetett rád!" }
      ],
      defeatLine: "Bruinsma tanárúr: Rendben, Beni... ez most ötös. Vigye a RAM-ot!",
      pickupLine: "Megszerezted a RAM-ot! (1/6 közelebb a PC-hez!)"
    },

    ranger: {
      id: "ranger",
      name: "Ranger",
      partId: "cpu",
      partName: "CPU",
      recommendedFriend: "ivan",
      isFinalBoss: false,
      specialRangerWhiten: true,
      owSprite: "ow_ranger.png",
      owDefeatedSprite: "ow_ranger_feher.png",
      battleSprite: "battle_ranger.png",
      battleDefeatedSprite: "battle_ranger_feher.png",
      itemSprite: "item_cpu.png",
      color: "#7c3aed",
      maxHp: 130,
      atk: 16,
      preBattle: [
        "Ranger: Hé Beni! A processzor nálam van, nem adom ingyen!",
        "Ranger: Készülj, mert engem nem lehet csak úgy kiütni!"
      ],
      beniHint: "Beni: Aah, Ranger ellen pont Iván tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Ranger ütés", power: 15, line: "Ranger lendületből támadott!" },
        { name: "Túlhúzott támadás", power: 20, line: "Ranger max fordulatszámon rontott neked!" }
      ],
      defeatLine: "Ranger nem halt meg... egyszerűen csak teljesen FEHÉR lett! Közben elejtette a CPU-t.",
      pickupLine: "Megszerezted a CPU-t! (Ranger pedig békésen kifehéredve maradt.)"
    },

    strasszanna: {
      id: "strasszanna",
      name: "Strasszanna",
      partId: "gephaz",
      partName: "Gépház",
      recommendedFriend: "balint",
      isFinalBoss: false,
      owSprite: "ow_strasszanna.png",
      battleSprite: "battle_strasszanna.png",
      itemSprite: "item_gephaz.png",
      color: "#d97706",
      maxHp: 125,
      atk: 15,
      preBattle: [
        "Strasszanna: Ezt a gépházat keresed, Beni? Haha, próbáld csak elvenni!",
        "Strasszanna: Lássuk, kit mersz idehívni ellenem!"
      ],
      beniHint: "Beni: Aah, ebben pont Bálint tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Csillogó csapás", power: 15, line: "Strasszanna vakító csapást mért rád!" },
        { name: "Drámai monológ", power: 19, line: "Strasszanna elindított egy megállíthatatlan monológot!" }
      ],
      defeatLine: "Strasszanna: Jó, jó, vigyed a gépházat, ez már nekem is sok volt!",
      pickupLine: "Megszerezted a Gépházat! Már van mibe belerakni a cuccokat!"
    },

    kontroller: {
      id: "kontroller",
      name: "Driftelő Kontroller",
      partId: "alaplap",
      partName: "Alaplap",
      recommendedFriend: "orsi",
      isFinalBoss: false,
      owSprite: "ow_kontroller.png",
      battleSprite: "battle_kontroller.png",
      itemSprite: "item_alaplap.png",
      color: "#db2777",
      maxHp: 120,
      atk: 16,
      preBattle: [
        "Driftelő Kontroller: *bzzzzz... balra húz magától*",
        "Beni: Ne már, egy elátkozott driftelő kontroller őrzi az alaplapot!"
      ],
      beniHint: "Beni: Aah, ebben pont Orsi tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Balra Drift", power: 14, line: "A Driftelő Kontroller magától félrerántotta a kamerát!" },
        { name: "Beragadt X gomb", power: 20, line: "A kontroller eszeveszetten spammelte az X gombot!" }
      ],
      defeatLine: "A Driftelő Kontroller végre lemerült és elengedte az alaplapot!",
      pickupLine: "Megszerezted az Alaplapot!"
    },

    csoport_no: {
      id: "csoport_no",
      name: "Egy csoport nő",
      partId: "ssd",
      partName: "SSD",
      recommendedFriend: "adi",
      isFinalBoss: false,
      owSprite: "ow_csoport_no.png",
      battleSprite: "battle_csoport_no.png",
      itemSprite: "item_ssd.png",
      color: "#059669",
      maxHp: 125,
      atk: 16,
      preBattle: [
        "Egy csoport nő: *kuncognak és Beni felé néznek*",
        "Beni: Úristen... náluk van az SSD! Ide valami profi kell!"
      ],
      beniHint: "Beni: Aah, ebben pont Ádi tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Kínos szemkontaktus", power: 15, line: "Egy csoport nő egyszerre nézett rád — kritikus kínosság!" },
        { name: "Közös nevetés", power: 19, line: "Egy csoport nő összenézett és felnevetett!" }
      ],
      defeatLine: "Egy csoport nő: Na jó, cuki volt, itt az SSD-d, sziaa!",
      pickupLine: "Megszerezted az SSD-t! Villámgyors lesz a gép!"
    },

    gonosz_beni: {
      id: "gonosz_beni",
      name: "Gonosz Beni",
      partId: "gpu",
      partName: "Videókártya",
      recommendedFriend: "alex",
      isFinalBoss: true,
      owSprite: "ow_gonosz_beni.png",
      battleSprite: "battle_gonosz_beni.png",
      itemSprite: "item_gpu.png",
      color: "#dc2626",
      maxHp: 170,
      atk: 20,
      lockedLines: (have) => [
        "Gonosz Beni: Haha, még túl gyenge vagy hozzám, Beni!",
        `Gonosz Beni: Előbb szerezd meg a többi 5 alkatrészt! (Jelenleg megvan: ${have}/5)`
      ],
      preBattle: [
        "Gonosz Beni: Szóval megszerezted az összes többi alkatrészt...",
        "Gonosz Beni: De a Videókártyát SOHA nem adom oda! Én vagyok a te gonosz klónod!"
      ],
      beniHint: "Beni: Aah, Gonosz Beni ellen pont Alex tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Sötét FPS Drop", power: 18, line: "Gonosz Beni 10 FPS-re rontotta a valóságot!" },
        { name: "Gonosz Kékhalál", power: 24, line: "Gonosz Beni megidézett egy hatalmas KÉKHALÁLT!" }
      ],
      defeatLine: "Gonosz Beni: Neee! Legyőztél... tessék a Videókártya... de vigyázz, hogyan rakod össze a gépet...",
      pickupLine: "MEGSZEREZTED A VIDEÓKÁRTYÁT! Megvan mind a 6 alkatrész!"
    }
  },

  // -------------------------------------------------------
  // 4. FINÁLÉ (PC-építés, robbanás, pendrive!)
  // -------------------------------------------------------
  FINALE_BUILD: [
    "Beni: Na végre! Megvan a RAM, CPU, Gépház, Alaplap, SSD és a Videókártya is!",
    "Beni: Ideje összerakni életem legjobb PC-jét! Ez nem lehet olyan nehéz...",
    "Beni: Hmm... vajon ezt a kábelt ide kell dugni, vagy oda? Áh, belefér ez erővel is!",
    "Beni: Kész is! Nyomjuk meg a bekapcsoló gombot! 3... 2... 1..."
  ],
  FINALE_EXPLOSION: [
    "*BZZZZT — KATT — SZIKRÁK — BÚÚÚÚÚM!!!*",
    "Beni: *köhög* AÚÚÚ! Az egész gép felrobbant!!",
    "Beni: Minden alkatrésznek annyi... füstöl az egész szobám..."
  ],
  FINALE_PENDRIVE: [
    "Beni: Várjunk csak... mi csillog ott a romok között?!",
    "Beni: Egy sértetlen PENDRIVE! Valami rá van írva...",
    "Beni: Úristen, egy Steames játék van rajta!! Akkor mégsem volt hiába ez az egész!"
  ]
};
