const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { test } = require('node:test');
const frontend = path.resolve(__dirname, '../source/frontend');
const req = createRequire(path.join(frontend, 'package.json'));
const { JSDOM } = req('jsdom');
const { transformSync } = req('@babel/core');
const React = req('react');
const { act, createElement, Profiler } = React;
const { createRoot } = req('react-dom/client');
const motionStub = new Proxy({}, { get: (_, tag) => props => createElement(tag, props) });
const { window } = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://trial.test/' });
global.window = window;
global.document = window.document;
global.IS_REACT_ACT_ENVIRONMENT = true;
global.ResizeObserver = class { observe() {} unobserve() {} };

const frames = new Map();
let nextFrame = 0;
let reducedMotion = false;
window.matchMedia = () => ({ matches: reducedMotion });
const modules = new Map();
function source(input) {
  const filename = [input, input + '.jsx', input + '.js'].find(file => fs.existsSync(file));
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const code = transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, babelrc: false, configFile: false,
    presets: [[req.resolve('@babel/preset-react'), { runtime: 'automatic' }]],
    plugins: [req.resolve('@babel/plugin-transform-modules-commonjs')],
  }).code;
  vm.runInNewContext(code, {
    module, exports: module.exports, window, Node: window.Node,
    requestAnimationFrame: callback => { frames.set(++nextFrame, callback); return nextFrame; },
    cancelAnimationFrame: id => frames.delete(id),
    require: name => {
      if (name.endsWith('.css')) return {};
      if (name === 'framer-motion') return { useReducedMotion: () => reducedMotion, motion: motionStub, AnimatePresence: ({ children }) => children, useInView: () => true };
      if (name === '@/components/shared/Tex') return { Tex: () => null, Equation: () => null, Rich: ({ text }) => text };
      if (name.startsWith('@/')) return source(path.join(frontend, 'src', name.slice(2)));
      if (name.startsWith('.')) return source(path.resolve(path.dirname(filename), name));
      return req(name);
    },
  }, { filename });
  return module.exports;
}

const load = name => source(path.join(frontend, 'src/variants/a', name))[name];
const DropComparison = load('DropComparison');
const CollisionBench = source(path.join(frontend, 'src/variants/a/LessonWorkbenches')).CollisionBench;
const PowerLifts = source(path.join(frontend, 'src/variants/a/LessonDemonstrations')).PowerLifts;
const WallPressureTrial = source(path.join(frontend, 'src/variants/a/GasStudies')).WallPressureTrial;
const host = document.getElementById('root');
const nodes = selector => [...host.querySelectorAll(selector)];
const texts = selector => nodes(selector).map(node => node.textContent.replace(/\s+/g, ' '));

async function withTrial(Component, run, reduce = false) {
  frames.clear();
  reducedMotion = reduce;
  const root = createRoot(host);
  let commits = 0;
  await act(() => root.render(createElement(Profiler, { id: 'trial', onRender: () => commits++ }, createElement(Component))));
  try {
    await run({
      commits: () => commits,
      click: selector => act(() => host.querySelector(selector).click()),
      key: (selector, key) => act(() => host.querySelector(selector).dispatchEvent(
        new window.KeyboardEvent('keydown', { key, bubbles: true }),
      )),
      frame: time => act(() => {
        const callbacks = [...frames.values()];
        frames.clear();
        for (const callback of callbacks) callback(time);
      }),
    });
  } finally {
    await act(() => root.unmount());
    assert.equal(frames.size, 0, 'leaving a card cancels the outstanding frame');
  }
}

// Drive the intervening frames when checking a particular instant.
async function advance(trial, from, to) {
  for (let ms = from + 20; ms < to; ms += 20) await trial.frame(ms);
  await trial.frame(to);
}

async function simulate(trial, duration) {
  for (let frame = 0; frame <= duration * 60; frame++) await trial.frame(frame * 1000 / 60);
}

test('fall keeps both balls level and finishes at the original measurement with only phase renders', async t => {
  await withTrial(DropComparison, async trial => {
    await trial.click('.drop-launch');
    const start = trial.commits();
    for (let frame = 0; frame <= 75; frame++) await trial.frame(frame * 1000 / 60);
    const moving = nodes('.drop-ball:not([data-echo])');
    const falling = moving[0].parentElement;
    const pushed = moving[1].parentElement;
    const drop = () => parseFloat(falling.style.transform.slice('translateY('.length));
    assert.equal(moving[0].style.top, moving[1].style.top);
    assert.equal(pushed.parentElement, falling, 'both balls share the vertical movement');
    assert.ok(drop() > 0, 'both balls travel between reports');
    for (let frame = 76; frame <= 150; frame++) await trial.frame(frame * 1000 / 60);
    assert.ok(Math.abs(drop() - 60) < .000001, 'both balls reach the floor');
    assert.deepEqual(texts('.drop-readings dd'), ['0,50 с', '0,00 м', '1,00 м']);
    assert.equal(nodes('.drop-ball[data-echo]:not([hidden])').length, 5);
    const renders = trial.commits() - start;
    t.diagnostic(`${renders} React commits during 151 fall frames`);
    assert.ok(renders <= 2, `${renders} React commits during 151 fall frames`);
    await trial.click('.drop-launch');
    assert.equal(drop(), 0);
    assert.equal(nodes('.drop-ball[data-echo]:not([hidden])').length, 0);
  });
});

test('carts show the impact at its first frame and keep both recorded energies', async t => {
  await withTrial(CollisionBench, async trial => {
    await trial.click('.impact-options button:last-child');
    await trial.click('.impact-launch');
    const start = trial.commits();
    await trial.frame(0);
    const cart = host.querySelector('.impact-rail > g');
    const atRest = cart.getAttribute('transform');
    for (let frame = 1; frame < 30; frame++) await trial.frame(frame * 1000 / 60);
    assert.notEqual(cart.getAttribute('transform'), atRest, 'carts keep moving while the ledger stays unchanged');
    assert.deepEqual(texts('.impact-velocities b'), ['2 м/с', '0 м/с']);
    assert.deepEqual(texts('.impact-ledger td:last-child'), ['1,00', '—', '—']);
    await trial.frame(500);
    assert.deepEqual(texts('.impact-velocities b'), ['1 м/с', '1 м/с']);
    assert.deepEqual(texts('.impact-ledger td:last-child'), ['1,00', '—', '0,50']);
    for (let frame = 31; frame <= 105; frame++) await trial.frame(frame * 1000 / 60);
    assert.equal(frames.size, 0);
    const renders = trial.commits() - start;
    t.diagnostic(`${renders} React commits during 106 cart frames`);
    assert.ok(renders <= 3, `${renders} React commits during 106 cart frames`);

    await trial.click('.impact-options button:first-child');
    assert.deepEqual(texts('.impact-ledger td:last-child'), ['1,00', '—', '0,50']);
    await trial.click('.impact-launch');
    await simulate(trial, 1.75);
    assert.deepEqual(texts('.impact-ledger td:last-child'), ['1,00', '1,00', '0,50']);
  });
});

test('lifts paint continuously and update the slider only when it reaches another step', async t => {
  await withTrial(PowerLifts, async trial => {
    assert.deepEqual(texts('.lift-reading tr:first-child td'), ['2 м', '1 м']);
    await trial.click('.lift-launch');
    const start = trial.commits();
    await trial.frame(0);
    for (let frame = 1; frame <= 16; frame++) await trial.frame(frame * 1000 / 60);
    assert.equal(host.querySelector('.lift-rail').style.getPropertyValue('--lift-height'), String((16 / 60) / 2));
    assert.deepEqual(texts('.lift-reading tr:last-child td'), ['50 Вт', '25 Вт']);
    assert.equal(nodes('.lift-rail')[1].style.getPropertyValue('--lift-height'), String((16 / 60) / 4));
    assert.deepEqual(texts('.lift-clock output'), ['0,2 с']);
    assert.deepEqual(texts('.lift-reading tr:first-child td'), ['0,20 м', '0,10 м']);
    assert.equal(host.querySelector('[role=slider]').getAttribute('aria-valuenow'), '0');
    for (let frame = 17; frame <= 240; frame++) await trial.frame(frame * 1000 / 60);
    assert.deepEqual(texts('.lift-reading tr:nth-child(2) td'), ['100 Дж', '100 Дж']);
    assert.deepEqual(texts('.lift-reading tr:nth-child(3) td'), ['50 Вт', '25 Вт']);
    assert.equal(frames.size, 0);
    const renders = trial.commits() - start;
    t.diagnostic(`${renders} React commits during 241 lift frames`);
    assert.ok(renders <= 18, `${renders} React commits during 241 lift frames`);

    await trial.click('.lift-launch');
    await trial.frame(0);
    await advance(trial, 0, 400);
    await trial.key('[role=slider]', 'ArrowRight');
    assert.equal(frames.size, 0, 'manually moving the slider stops the trial');
    assert.deepEqual(texts('.lift-clock output'), ['0,5 с']);
    assert.deepEqual(texts('.lift-reading tr:first-child td'), ['0,5 м', '0,25 м']);
  });
});

test('lift readings share a clock and distinguish lifting work from holding a load', async () => {
  await withTrial(PowerLifts, async trial => {
    const row = i => texts('.lift-reading tbody tr:nth-child(' + i + ') td').map(s => parseFloat(s.replace(',', '.')));
    assert.deepEqual(row(4), [0, 25]);
    await trial.click('.lift-launch');
    await trial.frame(0);
    assert.deepEqual(row(4), [0, 0]);
    for (let frame = 1; frame <= 240; frame++) {
      await trial.frame(frame * 1000 / 60);
      const sec = Math.floor(frame / 6) / 10;
      assert.equal(parseFloat(texts('.lift-clock output')[0].replace(',', '.')), sec);
      for (let lane = 0; lane < 2; lane++) {
        const duration = lane ? 4 : 2;
        const height = Math.min(2, 2 * sec / duration);
        const travel = parseFloat(nodes('.lift-rail')[lane].style.getPropertyValue('--lift-height'));
        assert.ok(Math.abs(travel - Math.min(1, frame / (60 * duration))) < 1e-10);
        assert.equal(row(1)[lane], height);
        assert.ok(Math.abs(row(2)[lane] - 50 * height) < 1e-10);
        assert.equal(row(3)[lane], 100 / duration);
        assert.equal(row(4)[lane], sec > 0 && sec < duration ? 100 / duration : 0);
      }
    }
    await trial.click('.lift-launch');
    await trial.frame(0);
    await advance(trial, 0, 639);
    await trial.click('.lift-launch');
    assert.equal(frames.size, 0);
    assert.deepEqual(texts('.lift-clock output'), ['0,6 с']);
    assert.deepEqual(row(1), [.6, .3]);
    assert.deepEqual(row(2), [30, 15]);
    await trial.click('.lift-launch');
    const marker = host.querySelector('[role=slider]');
    assert.equal(marker.getAttribute('aria-valuenow'), '0.6', 'resume keeps the exact paused reading until the next detent');
    assert.equal(marker.getAttribute('aria-describedby'), host.querySelector('.lift-clock output').id);
    await trial.frame(5000);
    await advance(trial, 5000, 5300);
    assert.deepEqual(texts('.lift-clock output'), ['0,9 с']);
    assert.equal(marker.getAttribute('aria-valuenow'), '0.6');
    await advance(trial, 5300, 5400);
    assert.equal(marker.getAttribute('aria-valuenow'), '1');
    await advance(trial, 5400, 6400);
    assert.deepEqual(row(1), [2, 1]);
    assert.deepEqual(row(4), [0, 25]);
    await advance(trial, 6400, 8400);
    assert.equal(frames.size, 0);
    assert.deepEqual(row(4), [0, 0]);
  });
});

test('a late frame cannot skip past a reading or finish the lift in the background', async () => {
  await withTrial(PowerLifts, async trial => {
    await trial.click('.lift-launch');
    const fast = () => +nodes('.lift-rail')[0].style.getPropertyValue('--lift-height');
    await trial.frame(0);
    await trial.frame(30);
    assert.equal(fast(), .015);
    await trial.frame(350);
    assert.equal(fast(), .04);
    await trial.frame(5550);
    assert.equal(fast(), .065);
    assert.deepEqual(texts('.lift-clock output'), ['0,1 с']);
    assert.equal(frames.size, 1);
    await trial.click('.lift-launch');
    assert.equal(frames.size, 0);
  });
});

test('with reduced motion, winches step between rest, first finish and both stopped', async () => {
  await withTrial(PowerLifts, async trial => {
    for (const [seconds, power] of [[4, [0, 0]], [0, [0, 0]], [2, [0, 25]]]) {
      await trial.click('.lift-launch');
      assert.deepEqual(texts('.lift-clock output'), [seconds + ' с']);
      assert.deepEqual(texts('.lift-reading tr:last-child td'), power.map(n => n + ' Вт'));
      assert.equal(frames.size, 0);
    }
  }, true);
});

test('wall counts the first contact exactly and preserves both recorded samples', async t => {
  await withTrial(WallPressureTrial, async trial => {
    await trial.click('.gas-action');
    const start = trial.commits();
    await trial.frame(0);
    await advance(trial, 0, 189);
    assert.deepEqual(texts('.gas-counter b'), ['0']);
    await trial.frame(190);
    assert.deepEqual(texts('.gas-counter b'), ['1']);
    assert.ok(host.querySelector('.gas-trial-particle[data-contact]'));
    for (let frame = 12; frame <= 120; frame++) await trial.frame(frame * 1000 / 60);
    assert.deepEqual(texts('.gas-wall-measures td'), ['6', '—', '6', '—']);
    const renders = trial.commits() - start;
    t.diagnostic(`${renders} React commits during 121 wall frames`);
    assert.ok(renders <= 3, `${renders} React commits during 121 wall frames`);
    await trial.click('.gas-speeds button:last-child');
    await trial.click('.gas-action');
    await simulate(trial, 2);
    assert.deepEqual(texts('.gas-wall-measures td'), ['6', '12', '6', '24']);
  });
});

test('reduced motion presents the exact measurement immediately', async () => {
  await withTrial(DropComparison, async trial => {
    await trial.click('.drop-launch');
    assert.equal(frames.size, 0);
    assert.deepEqual(texts('.drop-readings dd'), ['0,50 с', '0,00 м', '1,00 м']);
  }, true);
});
