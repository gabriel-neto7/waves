// A única parte que manda na janela que toca.
const { isVideoId, isVolume, fail } = require('./parse');

function createPlayer(win) {
  const command = (...args) => win.webContents.send('ytm:command', ...args);
  return {
    async play(id) {
      if (!isVideoId(id)) return;
      try {
        await win.loadURL(`https://music.youtube.com/watch?v=${id}`);
      } catch {
        throw fail('offline');
      }
    },
    toggle: () => command('toggle'),
    next: () => command('next'),
    prev: () => command('prev'),
    setVolume: (v) => { if (isVolume(v)) command('volume', v); },
  };
}

module.exports = { createPlayer };
