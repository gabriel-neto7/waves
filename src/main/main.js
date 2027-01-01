// Task 1: prova de login e de reprodução com a janela escondida.
const { app, BrowserWindow } = require('electron');
const { harden, WEB_PREFERENCES } = require('./security');

const HIDE_TEST_MS = 3 * 60 * 1000;

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: { ...WEB_PREFERENCES, partition: 'persist:waves', backgroundThrottling: false },
  });
  harden(win.webContents);

  // Ctrl+H esconde a janela por 3 minutos, para conferir se o som continua.
  win.webContents.on('before-input-event', (_event, input) => {
    if (input.type === 'keyDown' && input.control && input.key.toLowerCase() === 'h') {
      win.hide();
      setTimeout(() => win.show(), HIDE_TEST_MS);
    }
  });

  win.loadURL('https://music.youtube.com/');
});

app.on('window-all-closed', () => app.quit());
