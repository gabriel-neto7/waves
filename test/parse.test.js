const test = require('node:test');
const assert = require('node:assert');
const { parseResults, toState, isQuery, isVideoId, isVolume } = require('../src/main/ytm/parse');

const row = { href: 'https://music.youtube.com/watch?v=abcdefghijk&list=x', title: 'Faixa', subtitle: 'Música • Artista • Álbum • 3:21' };

test('lê uma linha de resultado', () => {
  assert.deepStrictEqual(parseResults([row]), [{ id: 'abcdefghijk', title: 'Faixa', artist: 'Artista', cover: 'https://i.ytimg.com/vi/abcdefghijk/mqdefault.jpg' }]);
});
test('ignora linha sem id válido, sem título ou repetida', () => {
  const rows = [null, { ...row, href: 'https://music.youtube.com/browse/x' }, { ...row, href: 'watch?v=<script>' }, { ...row, title: '' }, row, row];
  assert.strictEqual(parseResults(rows).length, 1);
});
test('formato inesperado vira site-changed', () => {
  assert.throws(() => parseResults({}), { code: 'site-changed' });
});
test('corta texto gigante vindo do site', () => {
  assert.strictEqual(parseResults([{ ...row, title: 'a'.repeat(5000) }])[0].title.length, 200);
});
test('estado: sem música e com música', () => {
  assert.deepStrictEqual(toState(null), { track: null, playing: false });
  const s = toState({ title: 'T', artist: 'A • Álbum', cover: 'https://lh3.googleusercontent.com/x', paused: false });
  assert.deepStrictEqual(s, { track: { title: 'T', artist: 'A', cover: 'https://lh3.googleusercontent.com/x' }, playing: true });
});
test('estado: capa de domínio de fora é descartada', () => {
  assert.strictEqual(toState({ title: 'T', cover: 'https://rastreador.com/x.png' }).track.cover, '');
});
test('validação do que a cena manda', () => {
  assert.ok(isQuery('abc') && isVideoId('abcdefghijk') && isVolume(0) && isVolume(100));
  for (const q of ['', '   ', 'a'.repeat(201), 5, null]) assert.strictEqual(isQuery(q), false);
  for (const id of ['abc', 'abcdefghij&', 7]) assert.strictEqual(isVideoId(id), false);
  for (const v of [-1, 101, 1.5, '50', NaN]) assert.strictEqual(isVolume(v), false);
});
test('BUG-003: visualizações não viram nome do artista (linhas reais)', () => {
  assert.deepStrictEqual(parseResults(require('./fixtures/search.json')).map((t) => t.artist), ['Queen', '']);
});
test('BUG-004: capa do servidor yt3 é aceita e liberada na CSP da cena', () => {
  const cover = 'https://yt3.googleusercontent.com/x';
  assert.strictEqual(toState({ title: 'T', cover }).track.cover, cover);
  assert.match(require('node:fs').readFileSync('src/scene/index.html', 'utf8'), /img-src[^;]*https:\/\/yt3\.googleusercontent\.com/);
});
