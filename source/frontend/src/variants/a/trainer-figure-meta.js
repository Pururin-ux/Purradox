const questionFigures = {
  "izmereniya-i-vektory:t1": { kind: "Dynamometer", tone: "sand" },
  "izmereniya-i-vektory:t3": { kind: "CoordinateSlope", tone: "mint" },
  "izmereniya-i-vektory:t6": { kind: "WalkRoute", tone: "mint" },
  "ravnomernoe-dvizhenie:t6": { kind: "TrainTrack" },
  "zakony-nyutona-i-plotnost:t6": { kind: "CoupledBlocks" },
  "uprugost-i-trenie:t3": { kind: "FrictionForces" },
  "impuls-i-stolknoveniya:t5": { kind: "OpposingCarts", tone: "sand" },
  "rabota-moshchnost-i-energiya:t1": { kind: "WorkProjection", tone: "sand" },
  "rabota-moshchnost-i-energiya:t6": { kind: "SpringRunway", tone: "scene" },
  "mehanicheskie-volny:t5": { kind: "CrestIntervals", tone: "mint", props: { distance: 12 } },
  "gazovye-zakony:t1": { kind: "Isobar", tone: "sand" },
  "gazovye-zakony:t3": { kind: "Isochores", tone: "sand" },
  "tok-i-soprotivlenie:t2": { kind: "ResistorLine", tone: "mint" },
  "soedineniya-provodnikov:t3": { kind: "BranchCircuit", props: { disabledBranch: true } },
  "soedineniya-provodnikov:t6": { kind: "MeterCircuit" },
  "magnitnyj-potok-i-indukciya:t6": { kind: "MovingRail", tone: "mint" },
  "prelomlenie-i-polnoe-otrazhenie:t6": { kind: "GlassPath", tone: "mint" },
  "svet-i-otrazhenie:t6": { kind: "ShadowRays", tone: "sand" },
};

const hintFigures = {
  "ravnomernoe-dvizhenie:t2": { kind: "PathHintAxis", tone: "plain" },
};

const solutionFigures = {
  "izmereniya-i-vektory:t1": { kind: "Dynamometer", tone: "sand", caption: "Выделен промежуток между нулём и ближайшим штрихом." },
  "izmereniya-i-vektory:t6": { kind: "WalkRoute", tone: "mint", caption: "Конец маршрута на 5 м восточнее старта и на 12 м севернее него." },
  "ravnouskorennoe-dvizhenie:t7": { kind: "AreaUnderVelocity",
    caption: "Закрашен участок от 0 до 4 с. Высота его левой стороны 2 м/с, правой 10 м/с." },
  "zakony-nyutona-i-plotnost:t6": { kind: "CoupledBlocks" },
  "uprugost-i-trenie:t3": { kind: "FrictionForces" },
  "impuls-i-stolknoveniya:t5": { kind: "OpposingCarts", tone: "sand", caption: "Ось направлена вправо, по движению тележки 4 кг." },
  "rabota-moshchnost-i-energiya:t1": { kind: "WorkProjection", tone: "sand",
    caption: "Короткая стрелка у ящика показывает 5 Н вдоль пути." },
  "rabota-moshchnost-i-energiya:t6": { kind: "EnergyTransfer", tone: "sand" },
  "ravnovesie-i-prostye-mehanizmy:t6": { kind: "RodBalance", tone: "sand" },
  "davlenie-i-arhimed:t3": { kind: "VesselColumns", props: { mixed: true }, tone: "mint", caption: "Высоты 25 и 20 см отложены от одного уровня." },
  "mehanicheskie-kolebaniya:t2": { kind: "PendulumLengths", props: { compared: true, symbolic: true }, tone: "sand",
    caption: "За период короткого маятника длинный проходит только половину своего." },
  "mehanicheskie-kolebaniya:t6": { kind: "SpringEnergyLedger", props: { elastic: 9, kinetic: 16 }, tone: "sand",
    caption: "Груз в 0,3 м от положения равновесия." },
  "mehanicheskie-kolebaniya:t7": { kind: "QuarterTurn",
    caption: "Дуга показывает изменение фазы. Сам груз движется вдоль прямой." },
  "mehanicheskie-volny:t3": { kind: "EchoPair", tone: "mint" },
  "mehanicheskie-volny:t5": { kind: "CrestIntervals", tone: "mint", props: { distance: 12 } },
  "gazovye-zakony:t3": { kind: "Isochores", tone: "sand", caption: "При температуре T* давление на первой изохоре втрое выше. При той же температуре и том же количестве газа давление выше у меньшего объёма." },
  "potencial-i-rabota-polya:t3": { kind: "MidpointContributions", tone: "sand" },
  "soedineniya-provodnikov:t3": { kind: "BranchComparison" },
  "sila-lorenca:t2": { kind: "LorentzDirections" },
  "prelomlenie-i-polnoe-otrazhenie:t6": { kind: "GlassPath", tone: "mint" },
  "svet-i-otrazhenie:t3": { kind: "MirrorTurn",
    caption: "Бледный пунктир отмечает исходное положение. Меньшая дуга соединяет нормали, большая — направления отражённого луча." },
  "svet-i-otrazhenie:t6": { kind: "ShadowRays", tone: "sand" },
  "sfericheskie-zerkala:t6": { kind: "RealMirrorGap", tone: "mint",
    caption: "Оба расстояния отсчитаны от одного зеркала. Скоба отмечает промежуток между предметом и изображением." },
  "tonkie-linzy:t2": { kind: "VirtualImage", tone: "mint", caption: "Пунктир показывает продолжения лучей со стороны предмета." },
  "stroenie-atoma-i-postulaty-bora:t3": { kind: "PhotonTransitions" },
  "yadernye-reakcii:t1": { kind: "NuclearLedger" },
};

const configuredKinds = {
  "boat-velocity": "BoatVelocity",
  "train-overtake": "TrainOvertake",
  "lens-screen-lengths": "LensScreenLengths",
  "reading-lens": "ReadingLens",
  "slit-first-minima": "SlitFirstMinima",
  "ionization-budget": "IonizationBudget",
  "deuteron-mass-subtraction": "DeuteronMassSubtraction",
  "decay-timeline": "DecayTimeline",
  "fission-work": "FissionWork",
  "signed-velocity": "SignedVelocityPlot",
  "horizontal-drop": "HorizontalDrop",
  "rotation-acceleration-ratio": "RotationAccelerationRatio",
  "gravity-distance": "GravityDistance",
  "gravity-pair": "GravityPair",
  "lift-forces": "LiftForceComparison",
  "friction-limit": "FrictionLimit",
  "wave-boundary": "WaveBoundary",
  "wave-echo-pair": "EchoPair",
  "wave-crests": "CrestIntervals",
  "wave-harmonics": "StringHarmonics",
  "gas-readings": "GasReadings",
  "gas-state-pair": "GasStatePair",
  "gas-work-path": "TrainerGasWork",
  "thermal-overflow": "ThermalOverflow",
  "thermal-energy-stages": "EnergyStageBars",
  "electric-force-balance": "ElectricForceBalance",
  "electric-field-sum": "FieldSumDiagram",
};

// Keep selection and review sizing available before the artwork module is requested.
export function trainerFigureDefinition(task, phase, figureId = task.id, fallbackToQuestion = false) {
  const showSolution = phase === "solution";
  const config = showSolution || (phase === "question" && task.solutionFigure?.showInQuestion) ? task.solutionFigure : null;
  if (config && Object.hasOwn(configuredKinds, config.kind)) {
    return { kind: configuredKinds[config.kind], caption: showSolution ? config.caption : null, tone: config.tone, props: config.study };
  }
  const figures = phase === "hint" ? hintFigures : showSolution ? solutionFigures : questionFigures;
  if (Object.hasOwn(figures, figureId)) return figures[figureId];
  return fallbackToQuestion && Object.hasOwn(questionFigures, figureId) ? questionFigures[figureId] : null;
}

export const trainerPlateHeights = {
  BoatVelocity: 223,
  MeterCircuit: 221,
  MovingRail: 169,
  ResistorLine: 173,
  RodBalance: 147,
  TrainTrack: 173,
};
