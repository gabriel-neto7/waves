function createScene(document, waves, errorMessage) {
  const $ = (id) => document.getElementById(id);
  let latest = 0;

  const notify = (message) => { $('notice').textContent = message; };
  const run = async (promise) => {
    const answer = await promise;
    if (answer?.error) notify(errorMessage(answer.error));
    return answer;
  };
  const open = (visible) => { $('search').hidden = !visible; if (visible) $('query').focus(); };

  $('papers').addEventListener('click', () => open(true));
  $('close').addEventListener('click', () => open(false));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') open(false); });

  $('search-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = $('query').value.trim();
    if (!query) return;
    const mine = ++latest;
    notify('Procurando...');
    const answer = await waves.search(query);
    if (mine !== latest || answer.data === null) return;
    if (answer.error) return notify(errorMessage(answer.error));
    notify(answer.data.length ? '' : 'Nada encontrado.');
    $('results').replaceChildren(...answer.data.map((track) => {
      const button = document.createElement('button');
      button.textContent = [track.title, track.artist].filter(Boolean).join(' · ');
      button.addEventListener('click', () => run(waves.play(track.id)));
      return button;
    }));
  });

  for (const name of ['prev', 'toggle', 'next', 'logout']) $(name).addEventListener('click', () => run(waves[name]()));
  $('volume').addEventListener('input', () => run(waves.setVolume(Number($('volume').value))));

  waves.onState(({ track, playing }) => {
    $('title').textContent = track?.title ?? 'Nada tocando';
    $('artist').textContent = track?.artist ?? '';
    if (track?.cover) $('cover').src = track.cover;
    else $('cover').removeAttribute('src');
    $('toggle').textContent = playing ? 'Pausar' : 'Tocar';
  });
}

if (typeof module !== 'undefined') module.exports = { createScene };
else createScene(document, window.waves, errorMessage);
