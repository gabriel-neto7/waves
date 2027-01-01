const test = require('node:test');
const assert = require('node:assert');
const { createSearch } = require('../src/main/ytm/search');
const { createPlayer } = require('../src/main/ytm/player');

const vm = require('node:vm');
const col = (t) => ({ musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: t }] } } });
const item = (id, ...cols) => ({ musicResponsiveListItemRenderer: { playlistItemData: { videoId: id }, flexColumns: cols.map(col) } });
const results = (...contents) => ({ contents: { tabbedSearchResultsRenderer: { contents } } });
const ok = { loggedIn: true, status: 200, data: results(item('abcdefghijk', 'F', 'Música • A • 1:00')) };

function fake({ load = async () => {}, answer = ok } = {}) {
  const calls = [];
  const scripts = [];
  const webContents = {
    send: (...a) => calls.push(a),
    executeJavaScript: async (code) => { scripts.push(code); if (answer instanceof Error) throw answer; return answer; },
  };
  return { calls, scripts, win: { loadURL: (url) => { calls.push(url); return load(url); }, webContents } };
}

test('busca carrega o site uma vez só e pede os dados a cada vez', async () => {
  const f = fake(); const search = createSearch(f.win);
  await search('um'); const found = await search('dois');
  assert.deepStrictEqual(f.calls, ['https://music.youtube.com/']);
  assert.strictEqual(f.scripts.length, 2);
  assert.deepStrictEqual([found[0].title, found[0].artist], ['F', 'A']);
});
test('abuso: o texto digitado chega ao site como texto, nunca como código', async () => {
  const f = fake(); const evil = '"); globalThis.hacked = true; ("\u2028</script>`${x}';
  await createSearch(f.win)(evil);
  let body;
  const page = { ytcfg: { get: () => 'k' }, fetch: async (_u, o) => { body = JSON.parse(o.body); return { status: 200, json: async () => ({}) }; } };
  await vm.runInNewContext(f.scripts[0], page);
  assert.strictEqual(body.query, evil.trim());
  assert.strictEqual(page.hacked, undefined);
});
test('busca vazia não carrega nada', async () => {
  const f = fake();
  assert.deepStrictEqual(await createSearch(f.win)('  '), []);
  assert.strictEqual(f.calls.length, 0);
});
test('busca antiga é descartada quando chega outra', async () => {
  const search = createSearch(fake().win);
  const [first, second] = await Promise.all([search('um'), search('dois')]);
  assert.strictEqual(first, null);
  assert.strictEqual(second.length, 1);
});
for (const [name, options, code] of [
  ['sem internet ao carregar', { load: async () => { throw new Error('x'); } }, 'offline'],
  ['sem internet no pedido', { answer: new Error('Failed to fetch') }, 'offline'],
  ['sessão expirada', { answer: { ...ok, loggedIn: false } }, 'login'],
  ['pedido recusado', { answer: { ...ok, status: 401 } }, 'login'],
  ['site mudou', { answer: { ...ok, data: { outra: 1 } } }, 'site-changed'],
]) {
  test(`busca: ${name}`, async () => {
    await assert.rejects(createSearch(fake(options).win)('x'), { code });
  });
}
test('busca sem resultado devolve lista vazia', async () => {
  assert.deepStrictEqual(await createSearch(fake({ answer: { ...ok, data: results() } }).win)('x'), []);
});
test('depois de sair da conta ou de um erro, o site é recarregado', async () => {
  const f = fake(); const search = createSearch(f.win);
  await search('a'); search.reset(); await search('b');
  assert.strictEqual(f.calls.length, 2);
});
test('itens de um cartão de artista herdam o nome dele', async () => {
  const card = { musicCardShelfRenderer: { title: { runs: [{ text: 'Queen' }] }, subtitle: { runs: [{ text: 'Artista • 1 mi' }] }, contents: [item('abcdefghijk', 'F', 'Música • 5:55', 'Tocou 2 bi vezes')] } };
  const found = await createSearch(fake({ answer: { ...ok, data: results(card) } }).win)('queen');
  assert.strictEqual(found[0].artist, 'Queen');
});
test('player: comandos válidos chegam à janela, inválidos não', async () => {
  const f = fake();
  const player = createPlayer(f.win);
  await player.play('abcdefghijk');
  player.toggle(); player.next(); player.prev(); player.setVolume(30);
  player.play('../x'); player.setVolume(500);
  assert.deepStrictEqual(f.calls, ['https://music.youtube.com/watch?v=abcdefghijk', ['ytm:command', 'toggle'], ['ytm:command', 'next'], ['ytm:command', 'prev'], ['ytm:command', 'volume', 30]]);
});
test('BUG-006: o resultado principal (cartão de música) aparece em primeiro', async () => {
  const card = { musicCardShelfRenderer: { title: { runs: [{ text: 'Principal', navigationEndpoint: { watchEndpoint: { videoId: 'zzzzzzzzzzz' } } }] }, subtitle: { runs: [{ text: 'Música • Queen • 5:55' }] }, contents: [item('abcdefghijk', 'F', 'Música • A')] } };
  const found = await createSearch(fake({ answer: { ...ok, data: results(card) } }).win)('x');
  assert.deepStrictEqual(found.map((t) => [t.title, t.artist]), [['Principal', 'Queen'], ['F', 'A']]);
});
test('site é carregado ao abrir o app, antes da primeira busca', async () => {
  const f = fake(); const search = createSearch(f.win);
  await search.warm(); await search('x');
  assert.deepStrictEqual(f.calls, ['https://music.youtube.com/']);
});
test('abrir o app sem internet não quebra', async () => {
  await createSearch(fake({ load: async () => { throw new Error('x'); } }).win).warm();
});
