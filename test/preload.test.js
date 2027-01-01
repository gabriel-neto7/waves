const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const fs = require('node:fs');

function load(document) {
  const on = {};
  const sent = [];
  vm.runInNewContext(fs.readFileSync('src/preload/ytm.js', 'utf8'), {
    require: () => ({ ipcRenderer: { on: (n, fn) => { on[n] = fn; }, send: (...a) => sent.push(a) } }),
    document, setInterval: () => {}, setTimeout,
  });
  return { on, sent };
}
const el = (extra) => ({ textContent: '', querySelector: () => null, ...extra });

test('comandos usam o vídeo e os botões do player', () => {
  const done = [];
  const video = { paused: true, play: () => done.push('play'), pause: () => done.push('pause') };
  const { on } = load({ querySelector: (s) => (s === 'video' ? video : el({ click: () => done.push(s) })) });
  on['ytm:command']({}, 'toggle');
  on['ytm:command']({}, 'next');
  on['ytm:command']({}, 'volume', 40);
  assert.deepStrictEqual(done, ['play', 'ytmusic-player-bar .next-button']);
  assert.strictEqual(video.volume, 0.4);
});
test('página sem vídeo não quebra', () => {
  const { on } = load({ querySelector: () => null });
  for (const name of ['toggle', 'next', 'prev', 'volume']) on['ytm:command']({}, name, 10);
});
test('BUG-002: aviso escondido na página não encerra a espera pela lista', async () => {
  let looks = 0;
  const row = { querySelector: () => ({ href: 'watch?v=abcdefghijk', textContent: 'F' }) };
  const vmDocument = { querySelector: (s) => (s.includes('message') ? el() : null), querySelectorAll: () => (++looks < 3 ? [] : [row]) };
  const { on, sent } = load(vmDocument);
  on['ytm:read']();
  await new Promise((r) => setTimeout(r, 800));
  assert.strictEqual(sent.at(-1)[1].rows.length, 1);
});
