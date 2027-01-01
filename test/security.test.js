const test = require('node:test');
const assert = require('node:assert');
const { isAllowedUrl, WEB_PREFERENCES, harden } = require('../src/main/security');

test('janelas nascem isoladas', () => {
  assert.strictEqual(WEB_PREFERENCES.sandbox, true);
  assert.strictEqual(WEB_PREFERENCES.contextIsolation, true);
  assert.strictEqual(WEB_PREFERENCES.nodeIntegration, false);
  assert.strictEqual(WEB_PREFERENCES.webSecurity, true);
});

test('permite só os domínios da lista, em https', () => {
  assert.ok(isAllowedUrl('https://music.youtube.com/watch?v=abc'));
  assert.ok(isAllowedUrl('https://accounts.google.com/signin'));
  for (const url of [
    'http://music.youtube.com/',
    'https://music.youtube.com.evil.com/',
    'https://evil.com/?u=https://music.youtube.com',
    'https://accounts.google.com@evil.com/',
    'file:///C:/Windows/win.ini',
    'javascript:alert(1)',
    'nada',
  ]) assert.strictEqual(isAllowedUrl(url), false, url);
});

test('bloqueia navegação, janela nova e permissões', () => {
  const handlers = {};
  let openHandler, permissionHandler, checkHandler;
  harden({
    on: (name, fn) => { handlers[name] = fn; },
    setWindowOpenHandler: (fn) => { openHandler = fn; },
    session: {
      setPermissionRequestHandler: (fn) => { permissionHandler = fn; },
      setPermissionCheckHandler: (fn) => { checkHandler = fn; },
    },
  }, () => {});

  const blocked = (name, url) => {
    let prevented = false;
    handlers[name]({ url, preventDefault: () => { prevented = true; } }, url);
    return prevented;
  };
  assert.strictEqual(blocked('will-navigate', 'https://evil.com/'), true);
  assert.strictEqual(blocked('will-redirect', 'https://evil.com/'), true);
  assert.strictEqual(blocked('will-navigate', 'https://music.youtube.com/'), false);
  assert.deepStrictEqual(openHandler({ url: 'https://music.youtube.com/' }), { action: 'deny' });
  let granted;
  permissionHandler(null, 'media', (v) => { granted = v; });
  assert.strictEqual(granted, false);
  assert.strictEqual(checkHandler(), false);
});
