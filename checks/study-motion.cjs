const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { test } = require('node:test');

const frontend = path.resolve(__dirname, '../source/frontend');
const frontendRequire = createRequire(path.join(frontend, 'package.json'));
const { JSDOM } = frontendRequire('jsdom');
const dom = new JSDOM('<div id="root"></div>');
global.window = dom.window;
global.document = dom.window.document;
global.IS_REACT_ACT_ENVIRONMENT = true;
global.ResizeObserver = class { observe() {} unobserve() {} };

let now = 0;
let nextFrameId = 0;
let reduce = false;
const frames = new Map();
window.matchMedia = () => ({ matches: reduce });
const { transformSync } = frontendRequire('@babel/core');
const React = frontendRequire('react');
const { act } = React;
const { createRoot } = frontendRequire('react-dom/client');
const modules = new Map();

function loadSource(input) {
  const filename = [input, input + '.jsx', input + '.js'].find(file => fs.existsSync(file));
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const code = transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, babelrc: false, configFile: false,
    presets: [[frontendRequire.resolve('@babel/preset-react'), { runtime: 'automatic' }]],
    plugins: [frontendRequire.resolve('@babel/plugin-transform-modules-commonjs')],
  }).code;
  vm.runInNewContext(code, {
    module, exports: module.exports, window,
    performance: { now: () => now },
    requestAnimationFrame: callback => { frames.set(++nextFrameId, callback); return nextFrameId; },
    cancelAnimationFrame: id => frames.delete(id),
    require: name => {
      if (name.endsWith(".css")) return {};
      if (name === '@/lib/game') return { trackUnique() {} };
      if (name === '@/components/shared/Tex') return { Rich: ({ text }) => text };
      if (name === 'framer-motion') return { useReducedMotion: () => reduce };
      if (name.startsWith('@/')) return loadSource(path.join(frontend, 'src', name.slice(2)));
      if (name.startsWith('.')) return loadSource(path.resolve(path.dirname(filename), name));
      return frontendRequire(name);
    },
  }, { filename });
  return module.exports;
}

const { StudyLab } = loadSource(path.join(frontend, 'src/variants/a/StudyLab.jsx'));
const motionCourse = require('../source/backend/curriculum/mechanics/ravnouskorennoe-dvizhenie.json');
const motionLab = motionCourse.lesson.blocks.find(block => block.lab === 'motion');

const fromRest = { ...motionLab, initial: { startSpeed: 0, acceleration: 2 } };
async function withLab(run, reduced = false, block = fromRest) {
  now = 0;
  reduce = reduced;
  const host = document.getElementById('root');
  const root = createRoot(host);
  await act(() => root.render(React.createElement(StudyLab, {
    block,
    lesson: { slug: 'ravnouskorennoe-dvizhenie' },
  })));
  try {
    await run({
      host,
      slider: title => [...host.querySelectorAll('[role="slider"]')].find(thumb =>
        document.getElementById(thumb.getAttribute('aria-labelledby'))?.firstChild.textContent === title),
      readout: title => [...host.querySelectorAll('.lab-motion-readouts > div')]
        .find(row => row.querySelector('dt').textContent === title).querySelector('dd').firstChild.textContent,
      distances: () => [...host.querySelectorAll('.lab-motion-intervals dd')].map(item => item.firstChild.textContent),
      async press(title, key, count = 1) {
        const slider = this.slider(title);
        for (let i = 0; i < count; i++) {
          await act(() => slider.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true })));
        }
      },
      async click(index) { await act(() => host.querySelectorAll('.lab-playback button')[index].click()); },
      async frame(milliseconds) {
        now = milliseconds;
        const scheduled = [...frames.values()];
        frames.clear();
        await act(() => { for (const callback of scheduled) callback(now); });
      },
    });
  } finally {
    await act(() => root.unmount());
    frames.clear();
  }
}

test('motion lab advances, pauses, resumes, holds its final measurement, then restarts', async () => {
  await withLab(async lab => {
    await lab.click(0);
    await lab.frame(100);
    await lab.frame(1100);
    const playingTime = Number(lab.slider('Время').getAttribute('aria-valuenow'));
    assert.equal(playingTime, 2.2, 'the clock advances at twice real time');
    await lab.click(0);
    await lab.frame(2100);
    assert.equal(Number(lab.slider('Время').getAttribute('aria-valuenow')), playingTime);
    await lab.click(0);
    await lab.frame(2600);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '3.2');
    await lab.frame(8000);
    await lab.frame(13000);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '10');
    assert.equal(frames.size, 0);
    await lab.click(0);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '0');
    await lab.frame(13500);
    await lab.press('Время', 'PageUp');
    await lab.frame(14000);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '2', 'manual seeking holds the selected time');
    assert.equal(frames.size, 0);
    await lab.click(1);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '0');
    assert.equal(frames.size, 0);
  });
});

test('braking then reversing stays inside the track, with a zero and a signed velocity', async () => {
  await withLab(async lab => {
    await lab.press('Начальная скорость', 'ArrowRight', 10);
    await lab.press('Ускорение', 'ArrowLeft', 8);
    await lab.press('Время', 'PageUp', 5);
    assert.equal(lab.readout('Координата'), '25');
    assert.equal(lab.readout('Весь путь'), '25');
    assert.equal(lab.readout('Проекция скорости'), '0');
    const point = lab.host.querySelector('.lab-point');
    const plot = point.ownerSVGElement;
    const turningX = Number(point.getAttribute('cx'));
    assert.ok(turningX > 0 && turningX < Number(plot.getAttribute('viewBox').split(' ')[2]));
    assert.equal(plot.querySelector('.lab-direction').getAttribute('visibility'), 'hidden', 'zero velocity has no visible arrow');
    const labels = [...lab.host.querySelectorAll('.lab-motion-time-label')].map(label => label.textContent);
    assert.ok(labels.includes('0 и 10'), 'one label groups seconds spent at the same coordinate');
    await lab.press('Время', 'ArrowRight', 10);
    assert.equal(lab.readout('Координата'), '24');
    assert.equal(lab.readout('Весь путь'), '26');
    assert.equal(lab.readout('Проекция скорости'), '-2');
    const arrow = plot.querySelector('.lab-direction');
    assert.match(arrow.getAttribute('d'), /^M[\d.]+ 72H[\d.]+m10 -6l-10 6 10 6$/);
    assert.ok(Number(point.getAttribute('cx')) < turningX);
  });
});

test('small nonzero velocities show their sign alongside the arrow', async () => {
  await withLab(async lab => {
    await lab.press('Начальная скорость', 'ArrowRight');
    await lab.press('Ускорение', 'ArrowLeft', 7);
    await lab.press('Время', 'ArrowRight', 7);
    assert.equal(lab.readout('Проекция скорости'), '-0,05');
    assert.ok(lab.host.querySelector('.lab-direction'));
  });
});

test('the braking example runs immediately and explains a reversal even if playback skips the stop', async () => {
  await withLab(async lab => {
    const status = () => lab.host.querySelector('.lab-caption[role=status]').textContent;
    assert.equal(lab.host.querySelector('.lab-prediction'), null);
    assert.equal(lab.slider('Начальная скорость').getAttribute('aria-valuenow'), '10');
    assert.equal(lab.slider('Ускорение').getAttribute('aria-valuenow'), '-2');
    await lab.click(0);
    await lab.frame(2400);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '4.8');
    assert.match(status(), /движется вправо/);
    await lab.frame(3100);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '6.2');
    assert.match(status(), /5\s*с.*25\s*м.*убывает/);
    await lab.press('Ускорение', 'ArrowRight', 4);
    assert.match(status(), /постоянна/);
    assert.doesNotMatch(status(), /остановилась/);
    await act(() => lab.host.querySelector('.lab-restore').click());
    assert.equal(lab.slider('Ускорение').getAttribute('aria-valuenow'), '-2');
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '0');
    assert.equal(frames.size, 0, 'returning to the example cancels the previous clock');
  }, false, motionLab);
});

test('the ruler keeps all ticks and labels the selected whole seconds', async () => {
  await withLab(async lab => {
    const plot = lab.host.querySelector('svg[role="img"]');
    const ticks = [...plot.querySelectorAll('.lab-tick')].map(tick => tick.getAttribute('cx'));
    const labels = [...lab.host.querySelectorAll('.lab-motion-time-label')];
    assert.equal(ticks.length, 11);
    assert.deepEqual(labels.map(label => Number(label.textContent)), [0, 1, 2, 3, 5, 10]);
    for (const label of labels) assert.ok(ticks.includes(label.parentElement.dataset.markX));
  });
});

test('second-by-second path adds both legs of a reversal and remains positive moving left', async () => {
  await withLab(async lab => {
    assert.deepEqual(lab.distances(), ['1', '3', '5']);
    await lab.press('Начальная скорость', 'ArrowRight');
    await lab.press('Ускорение', 'ArrowLeft', 8);
    assert.deepEqual(lab.distances(), ['0,5', '2', '4']);
    await lab.press('Начальная скорость', 'Home');
    assert.deepEqual(lab.distances(), ['1', '3', '5']);
    await lab.press('Ускорение', 'ArrowRight', 4);
    assert.deepEqual(lab.distances(), ['0', '0', '0']);
  });
});

test('reduced motion retains manual measurements and reset', async () => {
  await withLab(async lab => {
    assert.equal(lab.host.querySelector('.lab-playback button').disabled, true);
    await lab.press('Время', 'PageUp');
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '1');
    assert.equal(lab.readout('Координата'), '1');
    await lab.click(1);
    assert.equal(lab.slider('Время').getAttribute('aria-valuenow'), '0');
    assert.equal(frames.size, 0);
  }, true);
});
