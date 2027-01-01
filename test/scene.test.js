const test = require('node:test');
const assert = require('node:assert');
const { errorMessage } = require('../src/scene/format');
const { createScene } = require('../src/scene/scene');

function fakeDom() {
  const make = () => ({
    children: [], listeners: {}, textContent: '', hidden: true, value: '', src: '',
    addEventListener(n, fn) { this.listeners[n] = fn; },
    append(...c) { this.children.push(...c); },
    replaceChildren(...c) { this.children = c; },
    removeAttribute() { this.src = ''; },
    focus() {},
  });
  const byId = {};
  return { getElementById: (id) => (byId[id] ??= make()), createElement: make, addEventListener(n, fn) { this.key = fn; } };
}
function fakeWaves(search) {
  const calls = [];
  const waves = { search, onState: (fn) => { waves.state = fn; } };
  for (const n of ['play', 'toggle', 'next', 'prev', 'setVolume', 'logout']) waves[n] = async (v) => { calls.push([n, v]); return {}; };
  return { waves, calls };
}
const submit = async (dom, text) => {
  dom.getElementById('query').value = text;
  await dom.getElementById('search-form').listeners.submit({ preventDefault() {} });
};

test('cada erro tem sua frase', () => {
  const all = ['offline', 'login', 'site-changed'].map(errorMessage);
  assert.strictEqual(new Set(all).size, 3);
});
test('papéis abrem a busca, Esc fecha sem pausar', () => {
  const dom = fakeDom(); const { waves, calls } = fakeWaves();
  createScene(dom, waves, errorMessage);
  dom.getElementById('papers').listeners.click();
  assert.strictEqual(dom.getElementById('search').hidden, false);
  dom.key({ key: 'Escape' });
  assert.strictEqual(dom.getElementById('search').hidden, true);
  assert.strictEqual(calls.length, 0);
});
test('resultado vira texto e clique toca', async () => {
  const dom = fakeDom(); const { waves, calls } = fakeWaves(async () => ({ data: [{ id: 'abcdefghijk', title: '<img>', artist: 'A' }] }));
  createScene(dom, waves, errorMessage);
  await submit(dom, 'x');
  const button = dom.getElementById('results').children[0];
  assert.strictEqual(button.textContent, '<img> · A');
  button.listeners.click();
  assert.deepStrictEqual(calls, [['play', 'abcdefghijk']]);
});
test('sem resultado e erro aparecem no papel', async () => {
  const dom = fakeDom(); let answer = { data: [] };
  createScene(dom, fakeWaves(async () => answer).waves, errorMessage);
  await submit(dom, 'x');
  assert.strictEqual(dom.getElementById('notice').textContent, 'Nada encontrado.');
  answer = { error: 'offline' };
  await submit(dom, 'x');
  assert.strictEqual(dom.getElementById('notice').textContent, errorMessage('offline'));
});
test('resposta atrasada não substitui a mais nova', async () => {
  const dom = fakeDom(); const pending = [];
  createScene(dom, fakeWaves(() => new Promise((r) => pending.push(r))).waves, errorMessage);
  const a = submit(dom, 'um'); const b = submit(dom, 'dois');
  pending[1]({ data: [{ id: 'b'.repeat(11), title: 'novo', artist: '' }] });
  pending[0]({ data: [{ id: 'a'.repeat(11), title: 'velho', artist: '' }] });
  await Promise.all([a, b]);
  assert.strictEqual(dom.getElementById('results').children[0].textContent, 'novo');
});
test('estado atualiza o painel', () => {
  const dom = fakeDom(); const { waves } = fakeWaves();
  createScene(dom, waves, errorMessage);
  waves.state({ track: { title: 'T', artist: 'A', cover: '' }, playing: true });
  assert.strictEqual(dom.getElementById('title').textContent, 'T');
  assert.strictEqual(dom.getElementById('toggle').textContent, 'Pausar');
});

function liveSetup() {
  const dom = fakeDom(); const asked = []; const timers = new Map(); let n = 0;
  const clock = { setTimeout: (fn, ms) => { timers.set(++n, { fn, ms }); return n; }, clearTimeout: (id) => timers.delete(id) };
  createScene(dom, fakeWaves(async (q) => { asked.push(q); return { data: [] }; }).waves, errorMessage, clock);
  const type = (text) => { dom.getElementById('query').value = text; dom.getElementById('query').listeners.input(); };
  const pause = async () => { for (const [id, t] of [...timers]) { timers.delete(id); await t.fn(); } };
  return { dom, asked, timers, type, pause };
}
test('busca dinâmica: várias letras seguidas geram uma busca só, após meio segundo', async () => {
  const { asked, timers, type, pause } = liveSetup();
  for (const t of ['q', 'qu', 'que', 'quee', 'queen']) type(t);
  assert.deepStrictEqual([...timers.values()].map((t) => t.ms), [500]);
  await pause();
  assert.deepStrictEqual(asked, ['queen']);
});
test('busca dinâmica: menos de 3 letras não busca e limpa a lista', async () => {
  const { dom, asked, type, pause } = liveSetup();
  dom.getElementById('results').append('velho');
  type('queen'); type('qu');
  await pause();
  assert.deepStrictEqual(asked, []);
  assert.strictEqual(dom.getElementById('results').children.length, 0);
});
test('busca dinâmica: Enter busca na hora e não repete depois', async () => {
  const { dom, asked, type, pause } = liveSetup();
  type('queen');
  await dom.getElementById('search-form').listeners.submit({ preventDefault() {} });
  await pause();
  assert.deepStrictEqual(asked, ['queen']);
});
