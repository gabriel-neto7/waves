const test = require('node:test');
const assert = require('node:assert');
const { createSearch } = require('../src/main/ytm/search');
const { createPlayer } = require('../src/main/ytm/player');

const row = { href: 'watch?v=abcdefghijk', title: 'F', subtitle: 'A' };
function fake({ load = async () => {}, page = { loggedIn: true, rows: [row], empty: false } } = {}) {
  const calls = [];
  return {
    calls,
    win: { loadURL: (url) => { calls.push(url); return load(url); }, webContents: { send: (...a) => calls.push(a) } },
    read: async () => page,
  };
}

test('busca codifica o texto na URL', async () => {
  const f = fake();
  const found = await createSearch(f.win, f.read)('a&b #1');
  assert.strictEqual(f.calls[0], 'https://music.youtube.com/search?q=a%26b%20%231');
  assert.strictEqual(found.length, 1);
});
test('busca vazia não carrega nada', async () => {
  const f = fake();
  assert.deepStrictEqual(await createSearch(f.win, f.read)('  '), []);
  assert.strictEqual(f.calls.length, 0);
});
test('busca antiga é descartada quando chega outra', async () => {
  const f = fake();
  const search = createSearch(f.win, f.read);
  const [first, second] = await Promise.all([search('um'), search('dois')]);
  assert.strictEqual(first, null);
  assert.strictEqual(second.length, 1);
});
for (const [name, options, code] of [
  ['sem internet', { load: async () => { throw new Error('ERR_INTERNET_DISCONNECTED'); } }, 'offline'],
  ['sessão expirada', { page: { loggedIn: false, rows: [], empty: false } }, 'login'],
  ['site mudou', { page: { loggedIn: true, rows: [], empty: false } }, 'site-changed'],
]) {
  test(`busca: ${name}`, async () => {
    const f = fake(options);
    await assert.rejects(createSearch(f.win, f.read)('x'), { code });
  });
}
test('busca sem resultado devolve lista vazia', async () => {
  const f = fake({ page: { loggedIn: true, rows: [], empty: true } });
  assert.deepStrictEqual(await createSearch(f.win, f.read)('x'), []);
});
test('player: comandos válidos chegam à janela, inválidos não', async () => {
  const f = fake();
  const player = createPlayer(f.win);
  await player.play('abcdefghijk');
  player.toggle(); player.next(); player.prev(); player.setVolume(30);
  player.play('../x'); player.setVolume(500);
  assert.deepStrictEqual(f.calls, ['https://music.youtube.com/watch?v=abcdefghijk', ['ytm:command', 'toggle'], ['ytm:command', 'next'], ['ytm:command', 'prev'], ['ytm:command', 'volume', 30]]);
});
