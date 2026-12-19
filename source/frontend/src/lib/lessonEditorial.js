// Visual and editorial material is independent of the assessment revision.
// A lesson can put its artwork in the opening or beside a specific card.
const illustration = (name, alt) => ({
  src: `/art/lesson-hooks/${name}-v1.webp`,
  compact: `/art/lesson-hooks/${name}-v1-768.webp`,
  thumbnail: `/art/lesson-hooks/${name}-v1-264.webp`,
  width: 1536,
  height: 1024,
  alt,
});

const compassBeforeTurn = illustration("kompas-u-magnita", "Двухцветный прямоугольный магнит лежит слева от латунного компаса. Красный конец стрелки направлен вправо.");
const photonReceivers = illustration("dva-puchka-odnogo-cveta", "Два красных луча оставляют пятна на экране. Нижнее пятно ярче.");

export const lessonEditorial = {
  "izmereniya-i-vektory": {
    title: "Что можно узнать с помощью измерений",
    composition: "spread",
    art: illustration("chashka-i-luzha", "Кот тянется к чашке на мокром столе. Девушка следит за его лапой."),
    cardFigures: {
      measure: { kind: "cup-scale", afterParagraph: 3 },
      error: { kind: "rounding-scale", afterParagraph: 0 },
      graphs: { kind: "water-readings", afterParagraph: 1 },
      arrow: { kind: "cat-displacement", stage: "first", afterParagraph: 1 },
      vectors: { kind: "cat-displacement", afterParagraph: 0 },
    },
  },
  "ravnomernoe-dvizhenie": {
    title: "Относительно чего движется тело?",
    composition: "window",
    art: illustration("fonar-za-oknom", "Кот сидит у окна вагона и смотрит на фонарь на платформе."),
    tryInLesson: { kind: "frame", label: "Вагон и фонарь" },
    cardFigures: { reference: { kind: "train-frames", afterParagraph: 0 } },
  },
  "srednyaya-i-otnositelnaya-skorost": {
    title: "Какую скорость показывает спидометр?",
    composition: "window",
    crop: "high",
    art: illustration("dva-velosipedista", "Два велосипедиста едут вдоль мокрой набережной в одном направлении."),
    tryInLesson: { kind: "cycles", label: "Два велосипедиста" },
  },
  "ravnouskorennoe-dvizhenie": {
    title: "Как трогается электричка",
    composition: "window",
    crop: "departure",
    art: illustration("platforma-razgon", "Электричка у мокрой платформы. В вагонах горит свет, на перрон падает отблеск фары."),
    figure: { kind: "platform-departure" },
  },
  "svobodnoe-padenie": {
    title: "Почему брошенное тело летит по дуге",
    composition: "plate",
    art: illustration("busina-padaet", "Оранжевая бусина уже оторвалась от края стола. Кот смотрит ей вслед."),
    tryInLesson: { kind: "fall", label: "Два шарика в полёте" },
    cardArt: {
      model: { ...illustration("molotok-i-pero", "Каменный грунт Луны. Молоток и соколиное перо ещё в воздухе, над своими тенями."), afterParagraph: 2 },
    },
  },
  "dvizhenie-po-okruzhnosti": {
    title: "Как меняется скорость в повороте",
    composition: "plate",
    art: illustration("metka-na-plastinke", "На вращающейся пластинке видна одна розовая метка возле края."),
    cardFigures: {
      direction: { kind: "tangent-release", afterParagraph: 0 },
      acceleration: { kind: "velocity-turn", afterParagraph: 1 },
    },
  },
  "zakony-nyutona-i-plotnost": {
    title: "Откуда берётся ускорение",
    composition: "plate",
    art: illustration("derevo-i-stal", "На столе лежат два одинаковых по размеру куба: светлый деревянный и тёмный стальной."),
    cardFigures: {
      push: { kind: "push-and-coast", afterParagraph: 4 },
      mass: { kind: "cube-inertia", afterParagraph: 1 },
      hollow: { kind: "steel-sections", afterParagraph: 0 },
      frame: { kind: "braking-train", afterParagraph: 0 },
      cart: { kind: "cart-run", afterParagraph: 0 },
      coupled: { kind: "coupled-blocks", afterParagraph: 1 },
      third: { kind: "book-forces", afterParagraph: 2, keepBlockFigure: true },
    },
    cardArt: {
      inertia: { ...illustration("penal-v-vagone", "В вагоне кот смотрит на пенал, лежащий у левого края стола."), afterParagraph: 0 },
    },
  },
  "tyagotenie-ves-i-nevesomost": {
    title: "Почему на орбите весы покажут ноль?",
    composition: "window",
    art: illustration("sputnik-nad-zemlej", "Спутник с двумя солнечными панелями летит над освещённым краем Земли."),
    tryInLesson: { kind: "orbit", label: "Орбита и касательная" },
    cardArt: {
      gravity: {
        src: "/art/mechanics/study/torsion-balance-v1.webp",
        compact: "/art/mechanics/study/torsion-balance-v1-768.webp",
        width: 1536, height: 1024, afterParagraph: 0,
        alt: "Модель крутильных весов. На концах подвешенного коромысла два маленьких шара. Тяжёлые шары стоят по разные стороны коромысла. Деления у концов позволяют заметить поворот.",
      },
    },
    cardFigures: {
      weight: {
        kind: "elevator-scale", afterParagraph: 1,
        art: illustration("vesy-v-lifte", "Ученик в бордовых кедах стоит на кремовых весах в кабине лифта."),
        caption: "Стрелка показывает направление ускорения. Сдвинь ползунок влево до конца, чтобы увидеть показание при свободном падении. Здесь масса 50 кг, ускорение свободного падения 10 м/с².",
      },
      satellite: {
        kind: "orbit-comparison", afterParagraph: 0,
        caption: "У обеих меток одна начальная скорость. Золотая точка движется вместе со спутником. Белое кольцо показывает, где он оказался бы без притяжения.",
      },
    },
  },
  "uprugost-i-trenie": {
    title: "От полки с книгами до бруска на столе",
    composition: "spread",
    art: illustration("brusok-na-nazhdake", "Деревянный брусок стоит на наждачной бумаге; закреплённая на нём нить натянута вправо."),
  },
  "impuls-i-stolknoveniya": {
    title: "Можно ли рассчитать результат удара?",
    composition: "window",
    art: illustration("dve-telezhki", "Две тележки на рельсе сблизились резиновыми буферами."),
    tryInLesson: { kind: "track", label: "Два удара тележек" },
    cardArt: {
      reactive: {
        src: "/art/lesson-plates/orbital-release.webp", width: 1376, height: 688, afterParagraph: 0,
        alt: "Аппарат над планетой выбрасывает струю газа влево и получает импульс вправо.",
      },
    },
  },
  "rabota-moshchnost-i-energiya": {
    title: "Откуда у заводной игрушки энергия",
    searchAliases: ["Сравнить лебёдки"],
    composition: "plate",
    art: illustration("zavodnaya-telezhka", "Заводная тележка с латунным ключом стоит на наклонной доске носом к подъёму."),
    tryInLesson: { kind: "lift", label: "Две лебёдки" },
    cardArt: {
      potential: {
        ...illustration("zavodnaya-pruzhina", "Увеличенная модель заводной пружины. Стальная лента закручена в спираль вокруг оси. Рядом ключ, за ним та же тележка."),
        afterParagraph: 0,
      },
    },
    cardFigures: {
      power: {
        kind: "power-lifts", afterParagraph: 0,
        caption: "Сравни показания через 2 и 4 с. Высоту считываем по низу гири. Среднюю мощность считаем только за время её подъёма.",
      },
    },
  },
  "ravnovesie-i-prostye-mehanizmy": {
    title: "Как горшок уравновесил кота",
    composition: "plate",
    art: illustration("kot-na-rychage", "На коротком плече рычага сидит кот, на длинном стоит горшок."),
    cardFigures: {
      "incline-efficiency": {
        kind: "incline-choice", afterParagraph: 0,
        caption: "Тяга направлена вдоль доски. Трения нет, скорость постоянна. Сравни работу тяги на двух скатах.",
      },
    },
  },
  "davlenie-i-arhimed": {
    title: "На что опирается поплавок",
    searchAliases: ["поплавка"],
    composition: "spread",
    art: illustration("poplavok", "Оранжевый поплавок частично погружён в воду. Кот смотрит на него через стенку сосуда."),
    tryInLesson: { kind: "depth", label: "Два датчика" },
    cardFigures: {
      hydrostatic: {
        kind: "depth",
        afterParagraph: 1,
        caption: "В обоих сосудах вода, поверхности открыты воздуху. Опусти датчики с 2 до 4 м и сравни показания. В модели $g=10\\,\\text{м/с}^2$.",
      },
    },
  },
  "mehanicheskie-kolebaniya": {
    title: "Что считать одним колебанием",
    composition: "plate",
    art: illustration("latunnyj-mayatnik", "Латунный грузик отклонён вправо на нити. Кот выглядывает из-за стола и следит за ним."),
    tryInLesson: { kind: "spring", label: "Грузик и график" },
    cardArt: {
      driving: {
        ...illustration("kachayu-kacheli", "Девушка подталкивает пустые качели. Кот сидит в стороне и следит за доской."),
        afterParagraph: 0,
      },
    },
  },
  "mehanicheskie-volny": {
    title: "Как движение передаётся на расстояние",
    composition: "plate",
    art: illustration("lenta-v-sadu", "Оранжевая лента привязана к верёвке. Сейчас она находится на гребне бегущего импульса."),
  },
  "idealnyj-gaz-i-mkt": {
    title: "От отдельных молекул к свойствам газа",
    composition: "plate",
    art: illustration("gaz-pod-kolpakom", "На условном рисунке частицы воздуха под стеклянным колпаком показаны светлыми точками."),
    tryInLesson: { kind: "molecules", label: "Удары о стенку" },
  },
  "temperatura-i-rasshirenie": {
    title: "Что измеряет термометр",
    composition: "window",
    art: illustration("zazor-v-relse", "На солнце виден зазор в стыке двух стальных рельсов."),
    tryInLesson: { kind: "expansion", label: "Отверстие при нагреве" },
    cardArt: {
      equilibrium: {
        ...illustration("termometr-v-stakane", "Девушка и кот смотрят на красный столбик термометра, закреплённого в стакане с водой."),
        afterParagraph: 0,
      },
    },
  },
  "gazovye-zakony": {
    title: "Какие данные нужны, чтобы описать газ",
    composition: "instrument",
    art: illustration("latunnyj-porshen", "В стеклянном цилиндре газ занимает пространство между глухим торцом слева и латунным поршнем."),
    figure: { kind: "gas-piston" },
  },
  "vnutrennyaya-energiya-i-rabota-gaza": {
    title: "Как газ получает и отдаёт энергию",
    composition: "spread",
    art: illustration("nagrevanie-kolby", "Круглая стеклянная колба на маленьком нагревателе. Над горлышком видны светлые капли тумана."),
    cardFigures: {
      transfer: { kind: "heat-or-compression", afterParagraph: 0 },
    },
    cardArt: {
      internal: { ...illustration("kolba-na-polke", "Девушка переставляет закрытую колбу с газом на верхнюю полку."), afterParagraph: 0 },
      "heat-transfer": { ...illustration("lozhka-v-chae", "Ложка погружена в горячий чай. Верхняя часть металлической ручки остаётся над чашкой."), afterParagraph: 0 },
    },
  },
  "pervyj-zakon-i-teplovye-dvigateli": {
    title: "Куда уходит энергия при нагревании газа",
    searchAliases: ["Маховик сделал оборот"],
    composition: "plate",
    art: illustration("mahovik-teplovogo-dvigatelya", "Крупный план небольшого теплового двигателя. Шатун соединяет поршень со спицевым маховиком."),
    cardFigures: {
      signs: { kind: "gas-energy-budget", mode: "compression", heat: -15, work: -40, afterParagraph: 2 },
      special: { kind: "gas-energy-budget", mode: "fixed", heat: 100, work: 0, afterParagraph: 1 },
      adiabatic: { kind: "process-boundary", afterParagraph: 2 },
      isothermal: { kind: "gas-energy-budget", mode: "bath", heat: 40, work: 40, afterParagraph: 1 },
      isobaric: { kind: "isobaric-energy", pressure: 100, change: 0.4, heat: 100, afterParagraph: 3 },
      carnot: { kind: "kelvin-scale", hot: 600, cold: 300, afterParagraph: 2 },
    },
  },
  "teplovoj-balans-i-fazovye-perehody": {
    title: "Почему при нагревании температура иногда не растёт",
    composition: "plate",
    art: illustration("lyod-u-okna", "Кусок льда тает в блюдце, вокруг него собралась вода. На краю кадра видна кошачья лапа."),
    tryInLesson: { kind: "melting", label: "Сколько льда растаяло" },
    cardFigures: {
      warming: { kind: "heat-capacity", afterParagraph: 0 },
      balance: { kind: "ice-balance", afterParagraph: 0 },
    },
  },
  "par-i-vlazhnost": {
    title: "Откуда берётся вода на стекле",
    composition: "window",
    art: illustration("kapli-na-okne", "Капли на холодном оконном стекле, за ним заснеженная улица."),
    tryInLesson: { kind: "vapor", label: "Пар под поршнем" },
    cardFigures: {
      saturation: {
        kind: "vapor-balance", afterParagraph: 1,
        caption: "Поршень вдвое уменьшает объём уже насыщенного пара. Сравни обмен сразу после сжатия и после установления равновесия. Температура постоянна, числа условные.",
      },
    },
  },
  "zaryad-i-zakon-kulona": {
    title: "Почему бумага тянется к шарику",
    composition: "spread",
    art: illustration("sharik-i-bumaga", "Рука держит бордовый воздушный шарик над столом. Несколько обрывков бумаги тянутся к нему."),
    tryInLesson: { kind: "coulomb", label: "Раздвинуть заряды" },
  },
  "elektricheskoe-pole": {
    title: "Как описать электрическое поле",
    composition: "instrument",
    art: illustration("shar-i-proba", "Большой латунный шар расположен рядом с маленьким пробным шариком на нити."),
    figure: { kind: "point-field" },
    tryInLesson: { kind: "field", label: "Сложить поля в точке" },
    cardFigures: {
      addition: { kind: "field-addition", beforeText: true, caption: "Выбери «Оба», чтобы увидеть вторую стрелку. Затем выбери «Сумма» и проследи диагональ прямоугольника." },
    },
    cardArt: {
      patterns: {
        ...illustration("krupinki-mezhdu-elektrodami", "В стеклянной чашке крупинки в масле образуют прямую цепочку и две дуги между круглыми электродами."),
        afterParagraph: 0,
      },
    },
  },
  "potencial-i-rabota-polya": {
    title: "Зачем нужна разность потенциалов",
    composition: "window",
    crop: "garden",
    art: illustration("dve-dorogi", "От одних ворот к беседке наверху ведут прямая лестница и извилистая дорожка."),
    tryInLesson: { kind: "routes", label: "Два пути для заряда" },
    cardFigures: {
      work: {
        kind: "potential-routes",
        afterParagraph: 0,
        caption: "Вертикальный пунктир отмечает линии равного потенциала. Пройденный путь показан сплошной линией.",
      },
    },
  },
  "kondensatory": {
    title: "Где хранится электрическая энергия",
    composition: "plate",
    art: illustration("latunnye-obkladki", "Две параллельные латунные обкладки на керамических опорах. Между дисками виден зазор."),
  },
  "tok-i-soprotivlenie": {
    title: "Чем отличаются ток и напряжение",
    composition: "instrument",
    art: illustration("dva-rezistora", "Два керамических резистора, сиреневый и абрикосовый, лежат на рабочем коврике."),
    tryInLesson: { kind: "slope", label: "От напряжения к току" },
  },
  "soedineniya-provodnikov": {
    title: "Как ток распределяется в цепи",
    composition: "window",
    crop: "branch-board",
    art: illustration("dve-lampy-na-plate", "Две лампы горят. Каждая лампа отдельно соединена с обеими шинами, к которым подключена батарея."),
    figure: { kind: "branch" },
    tryInLesson: { kind: "switch", label: "Разомкнуть одну ветвь" },
  },
  "polnaya-cep-i-eds": {
    title: "Почему под нагрузкой напряжение падает",
    composition: "instrument",
    art: illustration("napryazhenie-bez-nagruzki", "Первый замер. Вольтметр соединён с обеими клеммами батарейки, а резистор пока лежит рядом."),
    figure: { kind: "source-circuit" },
  },
  "rabota-i-moshchnost-toka": {
    title: "Два чайника и один литр воды",
    composition: "spread",
    art: illustration("dva-chajnika", "Рядом стоят коралловый и синий чайники. У синего уже видно белое облачко над носиком."),
  },
  "magnitnoe-pole-i-sila-ampera": {
    title: "Что показывает стрелка компаса",
    composition: "plate",
    art: compassBeforeTurn,
    cardFigures: {
      field: {
        kind: "compass-turn", afterParagraph: 0,
        initial: compassBeforeTurn,
        turned: illustration("kompas-razvorot", "Магнит развёрнут южным полюсом к компасу. Красный конец стрелки смотрит влево, к магниту."),
        caption: "Сначала компас ближе к северному полюсу, после разворота — к южному. Стрелка ориентируется по местному полю. Здесь поле магнита гораздо сильнее земного.",
      },
    },
    exampleFigures: {
      ex1: {
        kind: "wire-projection", afterStep: 1,
        caption: "I — ток в проводе длиной 25 см, B — поле. Пунктир показывает поперечную проекцию. Сравни 30° из условия с 0° и 90°.",
      },
    },
  },
  "sila-lorenca": {
    title: "Почему светящийся след изгибается",
    composition: "window",
    crop: "trace",
    art: illustration("trubka-i-puchok", "Внутри стеклянной колбы электронный пучок оставляет тонкий бирюзовый след в форме кольца. Снаружи видна медная катушка."),
    tryInLesson: { kind: "helix", label: "След с двух сторон" },
    cardFigures: {
      orbit: {
        kind: "spiral-in-field", afterParagraph: 0,
        caption: "Один оборот длится 1 с. На виде с торца метка за это время возвращается в исходную точку.",
      },
    },
  },
  "magnitnyj-potok-i-indukciya": {
    title: "Как получить ток с помощью магнита",
    composition: "window",
    art: illustration("magnit-i-katushka", "Рука подносит двухцветный магнит к открытому торцу медной катушки."),
    cardFigures: {
      induction: [
        { kind: "magnet-coil", afterParagraph: 0, caption: "Сравни направление поля внутри катушки при приближении и удалении магнита. После остановки показано состояние, когда ток уже затух." },
        { kind: "moving-loop", afterParagraph: 3,
          caption: "Рамка 30 × 20 см, поле 0,5 Тл. Ползунок задаёт положение рамки при входе." },
      ],
    },
  },
  "samoindukciya": {
    title: "Когда катушка действует сама на себя",
    composition: "instrument",
    art: illustration("mednaya-obmotka", "На катушке видны витки медной проволоки."),
    figure: { kind: "inductor" },
    tryInLesson: { kind: "trace", label: "Ток после замыкания" },
    cardFigures: {
      energy: { kind: "inductor-trace", afterParagraph: 0 },
    },
    cardArt: {
      linkage: {
        ...illustration("vitki-i-serdechnik", "Начало обмотки крупным планом. Медная проволока виток за витком огибает тёмный сердечник."),
        afterParagraph: 0,
      },
    },
  },
  "kolebatelnyj-kontur-i-peremennyj-tok": {
    title: "Почему ток продолжается после разряда",
    composition: "window",
    crop: "contour",
    art: illustration("katushka-i-plastiny", "Медная катушка и две латунные пластины конденсатора. Два провода замыкают контур."),
    cardFigures: {
      period: { kind: "lc-periods", afterParagraph: 0 },
      damping: { kind: "lc-damping", afterParagraph: 0 },
      resonance: { kind: "lc-resonance", afterParagraph: 0 },
      generator: { kind: "lc-generator", afterParagraph: 1 },
      transformer: { kind: "lc-transformer", afterParagraph: 0 },
      line: { kind: "lc-power-line", afterParagraph: 3 },
      ac: {
        kind: "equal-heating", afterParagraph: 1,
        caption: "Площадь под графиком мощности равна выделенной теплоте. Кривая относится к переменному току, горизонтальная линия на уровне 16 Вт к постоянному. Сдвинь метку к началу периода: за первую восьмую секунды теплоты разные. За полный период, 1 с, обе равны 16 Дж.",
      },
    },
  },
  "elektromagnitnye-volny": {
    title: "От передающей антенны до приёмника",
    composition: "window",
    crop: "tall",
    art: illustration("radio-na-podokonnike", "Девушка настраивает маленький радиоприёмник. Кот сидит на подоконнике, за стеклом видна антенна на крыше."),
    cardFigures: {
      speed: { kind: "radio-delay", afterParagraph: 0, caption: "Запусти сигнал. Светлая точка отмечает, как далеко он успел дойти. Время на шкале дано в микросекундах." },
    },
  },
  "svet-i-otrazhenie": {
    title: "Когда свет можно изобразить лучом",
    composition: "plate",
    practiceCard: "mirror",
    art: illustration("lampa-v-zerkale", "Девушка смотрит на отражение настольной лампы в плоском зеркале на столе."),
  },
  "sfericheskie-zerkala": {
    title: "Почему в ложке изображение перевёрнуто",
    composition: "plate",
    practiceCard: "rays",
    art: illustration("kot-v-lozhke", "В вогнутой чаше ложки видно перевёрнутое отражение кота."),
  },
  "prelomlenie-i-polnoe-otrazhenie": {
    title: "Как увидеть предмет под водой",
    composition: "spread",
    art: illustration("karandash-u-granitsy", "Через стекло видно, как у самой поверхности смещается и кажется шире погружённая часть прямого карандаша."),
    tryInLesson: { kind: "fronts", label: "Свет на границе воды" },
    cardFigures: {
      snell: {
        kind: "refraction-fronts", afterParagraph: 2,
        caption: "Каждая линия отмечает гребень волны. Выбери 0° и сравни расстояния между линиями. При 60° проследи, где гребни сходятся на границе.",
      },
    },
    cardArt: {
      total: {
        ...illustration("svet-na-konce-volokna", "Изогнутое оптическое волокно заканчивается над листом. Под его кончиком видно маленькое янтарное пятно."),
        afterParagraph: 2,
      },
    },
  },
  "tonkie-linzy": {
    title: "Как линза собирает изображение",
    composition: "window",
    practiceCard: "rays",
    art: illustration("strelka-na-ekrane", "Слева светится стрелка вверх. Справа за линзой на бумажном экране её изображение направлено вниз."),
    tryInLesson: { kind: "rays", label: "Построить изображение" },
  },
  "glaz-i-korrekciya-zreniya": {
    title: "Почему глаз видит и вблизи, и вдали",
    composition: "plate",
    art: illustration("kot-za-ochkami", "Кот выглядывает из-за стола поверх круглых очков."),
    tryInLesson: { kind: "gaze", label: "Фокус вблизи и вдаль" },
    cardFigures: {
      eye: {
        kind: "accommodation",
        afterParagraph: 0,
        near: illustration("vzglyad-kartochka", "Девушка смотрит на треугольник перед собой. Его края резкие; огонёк на доме за окном виден расплывчато."),
        far: illustration("vzglyad-okno", "Девушка смотрит мимо карточки на далёкий дом. Огонёк виден отчётливо, края треугольника расплываются."),
      },
    },
  },
  "interferenciya-i-difrakciya": {
    title: "Откуда на диске цветные полосы",
    composition: "window",
    crop: "tall",
    art: illustration("raduga-na-diske", "На рабочей стороне компакт-диска виден широкий цветной блик. Остальная поверхность отражает более тусклый свет."),
    cardArt: {
      interference: {
        ...illustration("polosy-na-plenke", "В латунном кольце натянута мыльная плёнка. Верх почти прозрачен, ниже видны янтарная, розовая и мятная полосы."),
        afterParagraph: 3,
      },
    },
  },
  "otnositelnost-i-energiya-pokoya": {
    title: "Мяч и свет в движущемся вагоне",
    composition: "window",
    crop: "train",
    art: illustration("kot-v-vagone", "Кот сидит на сиденье ночного вагона. За большим окном видны полосы света."),
    cardFigures: {
      addition: {
        kind: "train-speeds", afterParagraph: 1,
        art: {
          src: "/art/lesson-hooks/myach-i-fonarik-v1.webp", compact: "/art/lesson-hooks/myach-i-fonarik-v1-720.webp",
          width: 1440, height: 720, alt: "Мефистофель следит за летящим мячом. Фонарик светит в ту же сторону.",
        },
      },
      proper: { kind: "muon-path", afterParagraph: 3, caption: "Сравни две оценки пути при одной скорости. Поправка учитывает замедление времени по земным часам. У каждого отдельного мюона путь до распада свой." },
      energy: { kind: "particle-energy", afterParagraph: 1, caption: "Энергия покоя пылинки 12 Дж. Сплошная часть полосы показывает энергию покоя, заштрихованная показывает прибавку от движения: кинетическую энергию, о ней следующая карточка." },
    },
  },
  "foton": {
    cover: {
      title: "Фотон",
      subtitle: "Энергия и импульс света",
      src: "/art/lesson-hooks/priemnik-fotonov-v1-1600.webp",
      compact: "/art/lesson-hooks/priemnik-fotonov-v1-800.webp",
    },
    title: "Как свет передаёт энергию",
    composition: "instrument",
    art: photonReceivers,
    figure: { kind: "photon-count", observation: photonReceivers },
    cardFigures: {
      quantum: { kind: "photon-energy-share", afterParagraph: 1 },
    },
  },
  "fotoeffekt": {
    title: "Почему яркости света бывает недостаточно",
    composition: "plate",
    art: illustration("plastina-v-fotoelemente", "В стеклянной колбе видны изогнутая серебристая пластина и отдельная тонкая петля перед ней."),
  },
  "stroenie-atoma-i-postulaty-bora": {
    title: "Что можно узнать об атоме по его свету",
    composition: "window",
    crop: "top",
    art: illustration("linii-vodoroda", "Девушка смотрит на четыре цветные линии видимого спектра водорода."),
    tryInLesson: { kind: "spectrum", label: "Четыре линии водорода" },
  },
  "atomnoe-yadro-i-energiya-svyazi": {
    title: "Что удерживает частицы в ядре",
    composition: "plate",
    art: illustration("dve-fishki", "Две фишки для модели ядра на раскрытой тетради. Янтарная обозначает протон, синяя обозначает нейтрон."),
    tryInLesson: { kind: "reaction", label: "Три изотопа водорода" },
  },
  "yadernye-reakcii": {
    title: "Как узнать, какая частица появилась в реакции",
    composition: "atlas",
    art: illustration("razvilka-sledov", "Девушка рассматривает учебную иллюстрацию. К одной точке подходит светлый след, а от неё расходятся два других."),
    figure: { kind: "nuclear-balance" },
    tryInLesson: { kind: "reaction", label: "Восстановить частицу" },
    cardFigures: {
      conservation: { kind: "reaction-ledger", afterParagraph: 1 },
      "fission-fusion": { kind: "reaction-energy-change", afterParagraph: 0 },
    },
    cardArt: {
      "fission-fusion": { ...illustration("kraj-solnca", "Над ярким краем Солнца видна короткая петля протуберанца на фоне тёмного неба."), afterParagraph: 1 },
    },
  },
  "radioaktivnost-i-poluraspad": {
    title: "Закономерность в случайных событиях",
    composition: "window",
    art: illustration("sledy-v-kamere", "В темноте внутри камеры видны два светлых следа заряженных частиц."),
    closingArt: {
      src: "/art/lesson-hooks/kot-i-kniga-v1.webp", compact: "/art/lesson-hooks/kot-i-kniga-v1-720.webp",
      width: 1440, height: 600, alt: "Чашка из первой темы теперь на блюдце. Мефистофель спит на закрытой книге.",
    },
    tryInLesson: { kind: "decay", label: "Что остаётся в ядре" },
  },
};
