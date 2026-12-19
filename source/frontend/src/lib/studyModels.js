export function gasState(T, volumeLitres, moles = 1) {
  return { pressureKpa: moles * 8.31 * T / volumeLitres, densityMoles: moles / (volumeLitres / 1000) };
}

export function thermalChange(initialSize, coefficient, deltaTemperature) {
  return initialSize * (coefficient * deltaTemperature);
}

export function thermometerTemperature(initial, water, time, responseTime) {
  return initial + (water - initial) * -Math.expm1(-time / responseTime);
}

export function circuitState(voltage, r1, r2, parallel, secondBranchClosed = true) {
  if (parallel && !secondBranchClosed) {
    const current = voltage / r1;
    return { resistance: r1, current, i1: current, i2: 0, u1: voltage, u2: 0 };
  }
  const resistance = parallel ? r1 * r2 / (r1 + r2) : r1 + r2;
  const current = voltage / resistance;
  return { resistance, current, i1: parallel ? voltage / r1 : current, i2: parallel ? voltage / r2 : current,
    u1: parallel ? voltage : current * r1, u2: parallel ? voltage : current * r2 };
}
export function lensState(focal, distance) {
  if (Math.abs(distance - focal) < 1e-9) return { atFocus: true, b: null, magnification: null };
  const b = focal * distance / (distance - focal);
  return { atFocus: false, b, magnification: -b / distance };
}
export function waveState(speed, frequency) { return { wavelength: speed / frequency, period: 1 / frequency }; }
export function motionState(v0, accel, t) { return { v: v0 + accel * t, x: v0 * t + accel * t * t / 2 }; }

// Две серии на одной поверхности. Масса 1 кг, N = 10 Н.
// За первые 0,2 с даже без тяги скользящий брусок ещё не успевает остановиться.
export const sandpaper = { limit: 7, sliding: 5, maxPull: 12, duration: 0.2 };

export function frictionTrial(pull, inMotion, seconds) {
  const sliding = inMotion || pull > sandpaper.limit;
  const friction = sliding ? sandpaper.sliding : pull;
  const net = pull - friction;
  const t = Math.min(sandpaper.duration, Math.max(0, seconds));
  return { sliding, friction, net, ...motionState(inMotion ? 1.2 : 0, net, t) };
}

// Ящик из примера: m = 3 кг, тяга 15 Н под углом от 0 до 30°, g = 10 м/с².
export function ropePull(degrees) {
  const angle = degrees * Math.PI / 180;
  const forward = 15 * Math.cos(angle);
  const upward = 15 * Math.sin(angle);
  const friction = 0.2 * (30 - upward);
  return { forward, upward, friction, net: forward - friction };
}

// В обеих пробах скорость точки на внешнем крае шины относительно оси равна 1 м/с.
// Отсчёт угла от нижней точки по часовой стрелке. Сдвиг оси в радиусах.
export function wheelContact(degrees, slipping) {
  const angle = degrees * Math.PI / 180;
  const centreSpeed = slipping ? 0 : 1;
  return { travel: slipping ? 0 : angle, horizontalSpeed: centreSpeed - Math.cos(angle) };
}

// Тот же брусок скользит вниз. Ось x направлена вдоль спуска.
export function rampTrial(degrees) {
  const angle = degrees * Math.PI / 180;
  const along = 10 * Math.sin(angle);
  const normal = 10 * Math.cos(angle);
  const friction = sandpaper.sliding / 10 * normal;
  return { along, normal, friction, acceleration: along - friction };
}

// Sphere with gravitational parameter mu. All distances use the same unit.
export function circularOrbitComparison(mu, radius, time) {
  const speed = Math.sqrt(mu / radius);
  const tangentX = speed * time;
  const angle = tangentX / radius;
  return {
    speed, angle, tangentX,
    orbitX: radius * Math.sin(angle),
    orbitY: radius * Math.cos(angle),
    tangentRadius: Math.hypot(radius, tangentX),
  };
}

// Loose ball on a horizontal support. Both start from rest, down is positive.
// A support can push up, but cannot pull the ball down faster than free fall.
export function fallingSupport(mass, gravity, down, seconds) {
  const ballDown = Math.min(down, gravity);
  const book = motionState(0, down, seconds).x;
  const ball = motionState(0, ballDown, seconds).x;
  return { book, ball, gap: book - ball, weight: mass * (gravity - ballDown) };
}

// Quasi-static winding of a uniform blind. Only the hanging part pulls on
// the roller. Work is the area of a trapezoid on the force-distance plot.
export function windingBlind(weight, length, travel) {
  const raised = Math.max(0, Math.min(travel, length));
  const tension = weight * (length - raised) / length;
  return { raised, tension, work: raised * (weight + tension) / 2 };
}

// Ideal uniform lift. The elapsed time may extend past the end of the lift.
export function uniformLift(weight, targetHeight, duration, time) {
  const height = targetHeight * Math.min(1, Math.max(0, time / duration));
  return { height, work: weight * height, averagePower: weight * targetHeight / duration };
}

// The oscillator is released at +amplitude with zero velocity.
export function harmonicState(amplitude, period, time) {
  const angularSpeed = 2 * Math.PI / period;
  const phase = angularSpeed * time;
  return { x: amplitude * Math.cos(phase), v: -amplitude * angularSpeed * Math.sin(phase) };
}

export function stringPendulumPeriod(length, gravity = 9.8) {
  return 2 * Math.PI * Math.sqrt(length / gravity);
}

// Steady response of a lightly damped linear oscillator to a sinusoidal force.
// The static deflection and natural frequency describe the same swing in every run.
export function drivenSwingAmplitude(frequency) {
  const ratio = frequency / 0.5;
  return 2.4 / Math.hypot(1 - ratio ** 2, 2 * 0.12 * ratio);
}

// One-dimensional projections in a box of unit width; no intermolecular collisions.
// One normal-speed round trip takes two seconds. Each phase offsets the first right-wall hit.
const gasWallPhases = [0.19, 0.47, 0.81, 1.13, 1.49, 1.77];

export function gasWallTrial(time, speed) {
  const elapsed = time * speed;
  const particles = gasWallPhases.map(firstHit => {
    const fromHit = elapsed - firstHit;
    const hits = Math.floor(fromHit / 2) + 1;
    const phase = fromHit - 2 * Math.floor(fromHit / 2);
    return { position: Math.abs(phase - 1), hits, onWall: fromHit >= 0 && phase < 0.07 * speed };
  });
  const hits = particles.reduce((total, p) => total + p.hits, 0);
  return { particles, hits, transfer: hits * speed };
}

// One-dimensional impact. Velocities are signed along the track; e is the restitution coefficient.
export function collisionState(m1, m2, u1, u2, e) {
  const momentum = m1 * u1 + m2 * u2;
  const centerVelocity = momentum / (m1 + m2);
  const relativeAfter = e * (u1 - u2);
  const v1 = centerVelocity - (m2 / (m1 + m2)) * relativeAfter;
  const v2 = centerVelocity + (m1 / (m1 + m2)) * relativeAfter;
  return {
    v1, v2, momentum,
    finalMomentum: m1 * v1 + m2 * v2,
    initialEnergy: (m1 * u1 ** 2 + m2 * u2 ** 2) / 2,
    finalEnergy: (m1 * v1 ** 2 + m2 * v2 ** 2) / 2,
  };
}

// F_x(t) is a triangular braking pulse. peak is the positive magnitude in N.
export function stopPulse(time, duration, peak) {
  const part = Math.max(0, Math.min(1, time / duration));
  const triangle = peak * duration / 2;
  const fraction = part <= 0.5 ? 2 * part ** 2 : 1 - 2 * (1 - part) ** 2;
  return { force: -2 * peak * Math.min(part, 1 - part), impulse: -triangle * fraction };
}

// Outward arc, starting at the bottom. Store angles once with a 0.25 ms
// velocity-Verlet step. The incoming arc is the time reversal of this one.
export function pendulumArc(velocity, length, gravity) {
  const step = 0.00025;
  const acceleration = angle => -gravity / length * Math.sin(angle);
  const angles = [0];
  let angle = 0;
  let omega = velocity / length;
  if (velocity ** 2 >= 2 * gravity * length) throw new RangeError("The bob must turn below its pivot");
  while (omega * velocity > 0) {
    const half = omega + acceleration(angle) * step / 2;
    angle += half * step;
    omega = half + acceleration(angle) * step / 2;
    angles.push(angle);
  }
  const last = angles.length - 1;
  return {
    duration: last * step,
    at(seconds) {
      const index = Math.min(last, Math.max(0, seconds / step));
      const i = Math.floor(index);
      return angles[i] + (index - i) * (angles[Math.min(i + 1, last)] - angles[i]);
    },
  };
}

// Initially unenergized ideal inductor and resistor in series with a DC source.
export function rlStep(voltage, resistance, inductance, t) {
  const tau = inductance / resistance;
  const exponent = -t / tau;
  return {
    current: -(voltage / resistance) * Math.expm1(exponent),
    emfMagnitude: voltage * Math.exp(exponent),
  };
}

// Angles in degrees, with air approximated by n = 1.
export function prismAngles(incidence, index) {
  const degree = Math.PI / 180;
  const apex = 60;
  const inside = Math.asin(Math.sin(incidence * degree) / index) / degree;
  const exitSine = index * Math.sin((apex - inside) * degree);
  if (exitSine > 1) return { inside, exit: null, deviation: null };
  const exit = Math.asin(exitSine) / degree;
  return { inside, exit, deviation: incidence + exit - apex };
}

// Energies in eV and frequencies in units of 10¹⁴ Hz for the photoelectric figures.
export const photoPlanck = .414;
export const photoWorkFunctions = [2.3, 3.1];

export function motionTrack(v0, accel, duration) {
  const turn = accel === 0 ? null : -v0 / accel;
  const positionAt = t => motionState(v0, accel, t).x;
  const end = positionAt(duration);
  const extreme = turn > 0 && turn < duration ? positionAt(turn) : 0;
  return {
    min: Math.min(0, end, extreme),
    max: Math.max(0, end, extreme),
    distance(from, to) {
      const start = positionAt(from);
      const end = positionAt(to);
      if (turn !== null && from < turn && turn < to) {
        const reversal = positionAt(turn);
        return Math.abs(reversal - start) + Math.abs(end - reversal);
      }
      return Math.abs(end - start);
    },
  };
}
