// A task names two things: the theory card to open (lessonBlock) and the tasks
// that train the same thing (practiceTopic, by default the card). Splitting a
// lesson into finer cards moves the first and must not regroup the second.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { test } = require('node:test');

const root = path.resolve(__dirname, '../source/backend/curriculum');
const frontend = path.resolve(__dirname, '../source/frontend');
const req = createRequire(path.join(frontend, 'package.json'));

// Load the trainer’s kinship rules without loading the catalog transport.
function kinship() {
  const filename = path.join(frontend, 'src/lib/nav.js');
  const { code } = req('@babel/core').transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, babelrc: false, configFile: false, plugins: [req.resolve('@babel/plugin-transform-modules-commonjs')],
  });
  const module = { exports: {} };
  vm.runInNewContext(code, { module, exports: module.exports, URLSearchParams, require: () => ({}) }, { filename });
  return module.exports;
}

function lessons() {
  return fs.readdirSync(root, { recursive: true }).filter(name => name.endsWith('.json')).sort().map(name => {
    try { return JSON.parse(fs.readFileSync(path.join(root, name), 'utf8')); }
    catch (error) { throw new Error(`${name}: ${error.message}`); }
  });
}

const number = task => Number(task.id.split(':t')[1]);

// Sibling groups by task number as they were before the theory of these lessons
// was split into finer cards (commit 5e27144), and how many tasks can be followed
// by another one after a mistake (TrainerA nextPractice).
const REWRITTEN = {
  'zakony-nyutona-i-plotnost': { groups: [[1, 5], [2, 4, 6]], followUps: 5 },
  'dvizhenie-po-okruzhnosti': { groups: [[1, 4], [2, 5], [3, 6]], followUps: 6 },
  'pervyj-zakon-i-teplovye-dvigateli': { groups: [[1, 7, 8], [2, 4], [3, 5, 6]], followUps: 4 },
  'kolebatelnyj-kontur-i-peremennyj-tok': { groups: [[1, 2, 4, 5, 6, 7]], followUps: 0 },
  'elektromagnitnye-volny': { groups: [[1, 3, 4, 5, 6]], followUps: 0 },
};

test('every task opens a theory card of its own lesson', () => {
  const missing = [];
  for (const { lesson, tasks } of lessons()) {
    const cards = new Set(lesson.blocks.filter(block => block.kind !== 'check').map(block => block.id));
    for (const task of tasks) {
      for (const key of ['lessonBlock', 'lessonConsultationBlock']) {
        if (task[key] !== undefined && !cards.has(task[key])) missing.push(`${task.id} ${key}=${task[key]}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test('rewritten lessons keep the practice siblings they had before their cards were split', () => {
  const { sharesPracticeTopic, sharesPracticeRule } = kinship();
  const course = new Map(lessons().map(row => [row.lesson.slug, row.tasks]));
  for (const [slug, expected] of Object.entries(REWRITTEN)) {
    const tasks = course.get(slug);
    assert.ok(tasks, slug);
    const groups = new Map();
    let followUps = 0;
    for (const task of tasks) {
      const siblings = tasks.filter(other => sharesPracticeTopic(task, other));
      if (siblings.length) groups.set(Math.min(number(task), ...siblings.map(number)), [task, ...siblings].map(number).sort((a, b) => a - b));
      if (siblings.some(other => sharesPracticeRule(task, other) || (!task.practiceGroup && !other.practiceGroup))) followUps++;
    }
    assert.deepEqual([...groups.keys()].sort((a, b) => a - b).map(first => groups.get(first)), expected.groups, slug);
    assert.equal(followUps, expected.followUps, slug);
  }
});
