const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { createRequire } = require('node:module');
const { sourceModule, frontend, dom, act, tick, enter } = require('./learning-load.cjs');
const req = createRequire(path.join(frontend, 'package.json'));
const React = req('react');
const { createRoot } = req('react-dom/client');
const { MemoryRouter } = req('react-router-dom');
const { QueryClient, QueryClientProvider } = req('@tanstack/react-query');
const { api } = sourceModule(path.join(frontend, 'src/lib/hooks.js'));
const CuteTrainer = sourceModule(path.join(frontend, 'src/style-lab/CuteTrainer.jsx')).default;
const data = { title: 'Равноускоренное движение', grade: 9, tasks: [
  { id: 't1', code: 'А1', part: 'A', kind: 'choice', text: 'Сколько метров?', options: ['10 м', '20 м'], level: 1 },
  { id: 't2', code: 'В1', part: 'B', kind: 'number', text: 'Введите скорость', unit: 'м/с', level: 1 },
] };
const saved = () => Object.keys(dom.window.localStorage).sort().map(k => [k, dom.window.localStorage.getItem(k)]);

async function withPreview(run) {
  dom.window.localStorage.clear();
  dom.window.localStorage.setItem('kvant_game_v1', '{"joules":345,"owned":["watch"]}');
  dom.window.localStorage.setItem('learning_draft_sentinel', '{"cardId":"idea","guess":"7"}');
  const before = saved();
  const host = document.getElementById('root');
  const root = createRoot(host);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, gcTime: Infinity } } });
  const state = { posts: [], fail: false, hold: false, release: null };
  api.defaults.adapter = async config => {
    if (config.method !== 'post') return { data, status: 200, config, headers: {} };
    const body = JSON.parse(config.data);
    state.posts.push(body);
    if (state.hold) await new Promise(resolve => { state.release = resolve; });
    if (state.fail) throw Object.assign(new Error('HTTP503'), { response: { status: 503 } });
    return { data: { correct: body.answer === 2 || body.answer === '7', answer: body.id === 't1' ? 2 : 7, solution: [{ text: 'Подставим данные', tex: 'v=7' }] }, status: 200, config, headers: {} };
  };
  const flush = () => act(async () => { await tick(); });
  const wait = async predicate => { for (let n=0;n<35;n++) { await flush(); if(predicate())return; } assert.ok(predicate(), 'Expected UI state: '+host.textContent); };
  const q = id => { const e=host.querySelector('[data-testid="'+id+'"]'); assert.ok(e, 'Missing control '+id); return e; };
  const click = async id => { await act(() => q(id).click()); await flush(); };
  try {
    await act(async () => { root.render(React.createElement(QueryClientProvider,{client},React.createElement(MemoryRouter,{initialEntries:['/style-lab'],future:{v7_startTransition:true,v7_relativeSplatPath:true}},React.createElement(CuteTrainer))));await tick(); });
    await wait(() => host.querySelector('[data-testid="cute-answer-opt-1"]'));
    await run({host,state,q,click,flush,wait});
    assert.deepEqual(saved(), before, 'Style preview must not write game or learning drafts');
  } finally { await act(() => root.unmount());client.clear(); }
}

test('real answer pending guard also prevents page navigation and duplicate sends; result stays with its task', async () => {
  await withPreview(async h => {
    assert.equal(h.q('cute-answer-check-btn').disabled,true);
    await h.click('cute-answer-opt-2');h.state.hold=true;
    await act(() => { h.q('cute-answer-check-btn').click();h.q('cute-answer-check-btn').click();h.q('cute-next').click(); });
    assert.equal(h.state.posts.length,1);assert.equal(h.q('cute-task-code').textContent,'А1');
    assert.equal(h.q('cute-next').disabled,true);
    await act(async () => { h.state.hold=false;h.state.release();await tick(); });
    await h.wait(() => h.host.querySelector('[data-testid="cute-result"]'));
    assert.match(h.q('cute-result').textContent,/Верно/);
    await h.click('cute-next');assert.equal(h.q('cute-task-code').textContent,'В1');
    await h.click('cute-prev');assert.equal(h.q('cute-task-code').textContent,'А1');
    assert.match(h.q('cute-result').textContent,/Верно/);assert.equal(h.state.posts.length,1);
  });
});

test('transport failure preserves the selected answer and offers deliberate retry', async () => {
  await withPreview(async h => {
    await h.click('cute-answer-opt-2');h.state.fail=true;await h.click('cute-answer-check-btn');
    await h.wait(() => h.host.querySelector('[data-testid="cute-answer-error"]'));
    assert.equal(h.q('cute-answer-opt-2').getAttribute('aria-pressed'),'true');
    h.state.fail=false;await h.click('cute-answer-check-btn');
    await h.wait(() => h.host.querySelector('[data-testid="cute-result"]'));
    assert.equal(h.state.posts.length,2);assert.deepEqual(h.state.posts[0],h.state.posts[1]);
  });
});

test('unsubmitted numeric draft survives backward/forward navigation; a wrong result can be edited and checked again', async () => {
  await withPreview(async h => {
    await h.click('cute-answer-opt-1');await h.click('cute-next');await enter(h.q('cute-answer-input'),'-');
    assert.equal(h.q('cute-answer-check-btn').disabled,true);
    await h.click('cute-prev');assert.equal(h.q('cute-answer-opt-1').getAttribute('aria-pressed'),'true');
    await h.click('cute-next');assert.equal(h.q('cute-answer-input').value,'-');
    await enter(h.q('cute-answer-input'),'3');await h.click('cute-answer-check-btn');
    await h.wait(() => h.host.querySelector('[data-testid="cute-result"]'));
    await h.click('cute-retry-answer');assert.equal(h.q('cute-answer-input').value,'3');
    await enter(h.q('cute-answer-input'),'7');await h.click('cute-answer-check-btn');
    await h.wait(() => /Верно/.test(h.host.querySelector('[data-testid="cute-result"]')?.textContent||''));
    assert.deepEqual(h.state.posts.map(p=>p.answer),['3','7']);
  });
});
