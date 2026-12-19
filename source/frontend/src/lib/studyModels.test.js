import { circularOrbitComparison, collisionState, fallingSupport, frictionTrial, pendulumArc, rampTrial, ropePull, stopPulse, wheelContact, windingBlind } from "./studyModels";

describe("Мяч на опускающейся книге", () => {
  test.each([
    // ускорение вниз, путь книги, путь мяча, зазор, вес
    [6, 0.12, 0.12, 0, 0.2],
    [10, 0.20, 0.20, 0, 0],
    [14, 0.28, 0.20, 0.08, 0],
  ])("движение за 0,2 с при %d м/с²", (down, book, ball, gap, weight) => {
    const frame = fallingSupport(0.05, 10, down, 0.2);
    expect(frame.book).toBeCloseTo(book, 10);
    expect(frame.ball).toBeCloseTo(ball, 10);
    expect(frame.gap).toBeCloseTo(gap, 10);
    expect(frame.weight).toBeCloseTo(weight, 10);
  });

  test("нулевой вес возможен и в момент касания, и после отрыва", () => {
    const start = fallingSupport(2, 9.81, 12, 0);
    expect(start.gap).toBe(0);
    expect(start.weight).toBe(0);
    const later = fallingSupport(2, 9.81, 12, 0.1);
    expect(later.gap).toBeGreaterThan(0);
    expect(later.weight).toBe(0);
    expect(fallingSupport(2, 9.81, 0, 0.1).weight).toBeCloseTo(19.62);
  });
});

test("спутник и касательная начинаются в одной точке и расходятся по высоте", () => {
  const radius = 6371 + 1600;
  const start = circularOrbitComparison(398600, radius, 0);
  expect(start.orbitX).toBe(start.tangentX);
  expect(start.orbitY).toBe(start.tangentRadius);
  const ten = circularOrbitComparison(398600, radius, 600);
  expect(Math.hypot(ten.orbitX, ten.orbitY)).toBeCloseTo(radius, 8);
  expect(ten.speed).toBeCloseTo(7.07151, 5);
  expect(ten.tangentX).toBeCloseTo(4242.91, 2);
  expect(ten.tangentRadius - 6371).toBeCloseTo(2658.90, 2);
});

describe("Один брусок на горизонтальной поверхности", () => {
  test.each([
    // тяга, уже двигался, сила трения, путь за 0,2 с, конечная скорость
    [5, false, 5, 0, 0],
    [5, true, 5, 0.24, 1.2],
    [7, false, 7, 0, 0],
    [7, true, 5, 0.28, 1.6],
    [8, false, 5, 0.06, 0.6],
    [12, false, 5, 0.14, 1.4],
    [12, true, 5, 0.38, 2.6],
    [0, true, 5, 0.14, 0.2],
  ])("тяга %d Н, уже скользил %s", (pull, moving, friction, x, v) => {
    const frame = frictionTrial(pull, moving, 0.2);
    expect(frame.friction).toBe(friction);
    expect(frame.sliding).toBe(x > 0);
    expect(frame.x).toBeCloseTo(x, 10);
    expect(frame.v).toBeCloseTo(v, 10);
  });

  test("при разгоне из покоя за половину времени проходит четверть пути", () => {
    expect(frictionTrial(8, false, 0.1).x).toBeCloseTo(0.015, 10);
  });
});

test("при спуске знаки скорости и ускорения могут различаться", () => {
  const shallow = rampTrial(20), steep = rampTrial(30);
  expect(shallow.acceleration).toBeCloseTo(-1.28, 2);
  expect(steep.normal).toBeCloseTo(5 * Math.sqrt(3), 10);
  expect(steep.along).toBeCloseTo(5, 10);
  expect(steep.acceleration).toBeCloseTo(0.67, 2);
  expect(rampTrial(Math.atan(0.5) * 180 / Math.PI).acceleration).toBeCloseTo(0, 10);
});

test("подъём верёвки уменьшает трение, но не всегда увеличивает тягу за вычетом трения", () => {
  const flat = ropePull(0), small = ropePull(11), raised = ropePull(30);
  expect(flat.net).toBe(9);
  expect(small.friction).toBeLessThan(flat.friction);
  expect(small.net).toBeGreaterThan(flat.net);
  expect(raised.upward).toBeCloseTo(7.5, 10);
  expect(raised.friction).toBeCloseTo(4.5, 10);
  expect(raised.net).toBeCloseTo(8.49, 2);
});

describe("Метка на шине", () => {
  test("в точке контакта качение и пробуксовка дают разные скорости", () => {
    expect(wheelContact(0, false).horizontalSpeed).toBe(0);
    expect(wheelContact(0, true).horizontalSpeed).toBe(-1);
  });

  test.each([true, false])("показания следуют за положением метки, пробуксовка %s", slipping => {
    const x = t => wheelContact(t, slipping).travel - Math.sin(t * Math.PI / 180);
    const delta = 0.001;
    for (const t of [-72, -30, 0, 30, 72]) {
      const expected = (x(t + delta) - x(t - delta)) / (2 * delta * Math.PI / 180);
      expect(wheelContact(t, slipping).horizontalSpeed).toBeCloseTo(expected, 8);
    }
    const distance = x(30) - x(-30);
    expect(distance).toBeCloseTo(slipping ? -1 : Math.PI / 3 - 1, 8);
  });
});

describe("Остановка тележки", () => {
  test.each([[0.2, 40], [0.4, 20]])("удар длительностью %d с", (duration, peak) => {
    const at = part => stopPulse(duration * part, duration, peak);
    expect(at(0).impulse).toBeCloseTo(0);
    expect(at(.25).impulse).toBe(-.5);
    expect(at(.5)).toEqual({ force: -peak, impulse: -2 });
    expect(at(.75).impulse).toBeCloseTo(-3.5);
    expect(at(1).impulse).toBe(-4);
    expect(at(2).impulse).toBe(-4);
    expect(at(2).force).toBeCloseTo(0);
  });
});

describe("Удар подвешенных шаров", () => {
  test("подъём левого шара перед пуском равен 7,2 см", () => {
    const arc = pendulumArc(-1.2, .24, 10);
    expect(arc.at(0)).toBeCloseTo(0);
    expect(arc.at(arc.duration)).toBeLessThan(0);
    expect(.24 * (1 - Math.cos(arc.at(arc.duration)))).toBeCloseTo(.072, 7);
  });

  test.each([
    [.1, .1, 0, 1.2],
    [.2, .1, .4, 1.6],
    [.1, .2, -.4, .8],
  ])("при массах %d и %d кг сохраняются импульс пары и энергия", (m1, m2, u, v) => {
    const { v1, v2, initialEnergy, finalEnergy, momentum, finalMomentum } = collisionState(m1, m2, 1.2, 0, 1);
    expect(v1).toBeCloseTo(u);
    expect(v2).toBeCloseTo(v);
    expect(finalEnergy).toBeCloseTo(initialEnergy);
    expect(m1 * v1 + m2 * v2).toBeCloseTo(momentum);
    expect(finalMomentum).toBeCloseTo(m1 * u + m2 * v);
    const left = pendulumArc(v1, .24, 10);
    const right = pendulumArc(v2, .24, 10);
    // Расстояние между подвесами равно диаметру. За 0,2 с нет второго удара.
    for (let ms = 1; ms <= 200; ms++) {
      const a = left.at(ms / 1000), b = right.at(ms / 1000);
      expect(Math.sin(b)).toBeGreaterThan(Math.sin(a));
      expect(Math.sign(a)).toBe(Math.sign(u));
    }
  });
});

describe("Штора и работа переменной силы", () => {
  test.each([
    // Подъём нижнего края в метрах, натяжение в ньютонах, работа в джоулях.
    [0,20,0], [0.5,15,8.75], [1,10,15], [1.5,5,18.75], [2,0,20],
  ])("поднято на %s м", (s, force, area) => {
    const { tension, work } = windingBlind(20, 2, s);
    expect(tension).toBeCloseTo(force, 10);
    expect(work).toBeCloseTo(area, 10);
  });

  test("площадь под прямой совпадает с подъёмом центра масс всей ткани", () => {
    for (const [weight, length] of [[20, 2], [12, 1.6]]) {
      for (let i = 0; i <= 100; i++) {
        const s = i * length / 100;
        const hanging = length - s;
        const centreBelowRoller = hanging / length * (hanging / 2);
        expect(windingBlind(weight, length, s).work).toBeCloseTo(weight * (length / 2 - centreBelowRoller), 10);
      }
    }
    expect(windingBlind(20, 2, -1)).toEqual(windingBlind(20, 2, 0));
    expect(windingBlind(20, 2, 3)).toEqual(windingBlind(20, 2, 2));
  });
});
