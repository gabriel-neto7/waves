// Roda dentro do YouTube Music. Só lê a tela e aperta botões; nunca expõe nada à página.
const { ipcRenderer } = require('electron');

const $ = (selector, root = document) => root?.querySelector(selector) ?? null;
const textOf = (selector, root) => $(selector, root)?.textContent ?? '';
const loggedIn = () => !$('a[href*="accounts.google.com/ServiceLogin"]') && !$('.sign-in-link');

// O número identifica o botão em qualquer idioma (36840 anterior, 36841 próxima).
const controlButton = (type) => $(`ytmusic-wiz-player-controls [client-ve-type="${type}"] button`);

ipcRenderer.on('ytm:command', (_event, name, value) => {
  const video = $('video');
  if (name === 'toggle' && video) video.paused ? video.play() : video.pause();
  if (name === 'volume' && video) video.volume = value / 100;
  if (name === 'next') controlButton(36841)?.click();
  if (name === 'prev') controlButton(36840)?.click();
});

// Espera a lista aparecer (até 10 s) e devolve o texto cru de cada linha.
ipcRenderer.on('ytm:read', () => {
  let tries = 0;
  const look = () => {
    const rows = [...document.querySelectorAll('ytmusic-responsive-list-item-renderer')].map((row) => ({
      href: $('a[href*="watch?v="]', row)?.href ?? '',
      title: textOf('.title', row),
      subtitle: textOf('.secondary-flex-columns', row),
    }));
    const empty = !!$('ytmusic-search-page ytmusic-message-renderer');
    if (!rows.length && ++tries < 40) return setTimeout(look, 250);
    ipcRenderer.send('ytm:page', { loggedIn: loggedIn(), rows, empty });
  };
  look();
});

// Os dados de mídia (os mesmos que o Windows mostra) não dependem do desenho da página.
setInterval(() => {
  const media = navigator.mediaSession.metadata;
  ipcRenderer.send('ytm:state', {
    title: media?.title ?? '',
    artist: media?.artist ?? '',
    cover: media?.artwork?.at(-1)?.src ?? '',
    paused: $('video')?.paused ?? true,
    loggedIn: loggedIn(),
  });
}, 1000);
