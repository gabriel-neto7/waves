// Liga as três janelas: a cena (visível) e duas do YouTube Music (escondidas).
const path = require('node:path');
const { app, BrowserWindow, ipcMain, session } = require('electron');
const { harden, WEB_PREFERENCES } = require('./security');
const { register } = require('./ipc');
const { createSearch } = require('./ytm/search');
const { createPlayer } = require('./ytm/player');
const { toState, fail } = require('./ytm/parse');

const PARTITION = 'persist:waves';
const HOME = 'https://music.youtube.com/';
const preload = (name) => path.join(__dirname, '..', 'preload', name);
let quitting = false;

function createWindow(options, webPreferences) {
  const win = new BrowserWindow({ width: 1200, height: 800, autoHideMenuBar: true, ...options, webPreferences: { ...WEB_PREFERENCES, ...webPreferences } });
  harden(win.webContents);
  return win;
}

function createHidden() {
  const win = createWindow({ show: false }, { partition: PARTITION, preload: preload('ytm.js'), backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' });
  // sem isto o site pode impedir a troca de página
  win.webContents.on('will-prevent-unload', (event) => event.preventDefault());
  // fechar só esconde: a janela vive até o app encerrar
  win.on('close', (event) => { if (!quitting) { event.preventDefault(); win.hide(); } });
  return win;
}

function readPage(win) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => done(() => reject(fail('site-changed'))), 15000);
    const onPage = (event, page) => { if (event.sender === win.webContents) done(() => resolve(page)); };
    const done = (finish) => { clearTimeout(timer); ipcMain.removeListener('ytm:page', onPage); finish(); };
    ipcMain.on('ytm:page', onPage);
    win.webContents.send('ytm:read');
  });
}

app.whenReady().then(() => {
  const scene = createWindow({}, { preload: preload('scene.js') });
  const playing = createHidden();
  const searching = createHidden();
  const search = createSearch(searching, () => readPage(searching));
  const player = createPlayer(playing);
  const askLogin = () => { if (!playing.isVisible()) { playing.show(); playing.loadURL(HOME).catch(() => {}); } };

  register(ipcMain, scene.webContents, {
    'waves:search': (q) => search(q).catch((error) => { if (error.code === 'login') askLogin(); throw error; }),
    'waves:play': (id) => player.play(id),
    'waves:toggle': () => player.toggle(),
    'waves:next': () => player.next(),
    'waves:prev': () => player.prev(),
    'waves:volume': (v) => player.setVolume(v),
    'waves:logout': async () => { await session.fromPartition(PARTITION).clearStorageData(); askLogin(); },
  });

  // a janela de login some sozinha quando a conta entra
  let waitingLogin = false;
  ipcMain.on('ytm:state', (event, raw) => {
    if (event.sender !== playing.webContents || scene.isDestroyed()) return;
    if (!raw?.loggedIn) { waitingLogin = true; playing.show(); } else if (waitingLogin) { waitingLogin = false; playing.hide(); }
    scene.webContents.send('waves:state', toState(raw));
  });

  scene.on('closed', () => app.quit());
  scene.loadFile(path.join(__dirname, '..', 'scene', 'index.html'));
  playing.loadURL(HOME).catch(() => {});
});

app.on('before-quit', () => { quitting = true; });
