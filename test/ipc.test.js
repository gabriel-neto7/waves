const test = require('node:test');
const assert = require('node:assert');
const { register } = require('../src/main/ipc');

test('só a cena pode chamar, e erros viram código', async () => {
  const handlers = {};
  const scene = {};
  const calls = [];
  register({ handle: (name, fn) => { handlers[name] = fn; } }, scene, {
    'waves:next': () => calls.push('next'),
    'waves:search': async () => { throw Object.assign(new Error('x'), { code: 'offline' }); },
    'waves:play': async () => { throw new Error('caminho C:/segredo'); },
  });
  assert.deepStrictEqual(await handlers['waves:next']({ sender: {} }), { error: 'denied' });
  assert.strictEqual(calls.length, 0);
  await handlers['waves:next']({ sender: scene });
  assert.strictEqual(calls.length, 1);
  assert.deepStrictEqual(await handlers['waves:search']({ sender: scene }, 'a'), { error: 'offline' });
  assert.deepStrictEqual(await handlers['waves:play']({ sender: scene }, 'a'), { error: 'unknown' });
});
