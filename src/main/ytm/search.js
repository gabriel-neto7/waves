// Busca numa janela própria, para não recarregar a que está tocando.
const { parseResults, isQuery, fail } = require('./parse');

function createSearch(win, read) {
  let latest = 0;
  return async function search(query) {
    if (!isQuery(query)) return [];
    const mine = ++latest;
    try {
      await win.loadURL(`https://music.youtube.com/search?q=${encodeURIComponent(query.trim())}`);
    } catch {
      if (mine !== latest) return null;
      throw fail('offline');
    }
    if (mine !== latest) return null;
    const page = await read();
    if (mine !== latest) return null;
    if (!page?.loggedIn) throw fail('login');
    const found = parseResults(page.rows);
    if (!found.length && !page.empty) throw fail('site-changed');
    return found;
  };
}

module.exports = { createSearch };
