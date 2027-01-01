// Busca numa janela própria, que carrega o site uma vez e depois só pede os dados.
const { parseResults, rowsFromData, isQuery, fail } = require('./parse');

const HOME = 'https://music.youtube.com/';

// Esta função é enviada como texto e roda dentro da página do YouTube Music.
async function pageSearch(query) {
  const response = await fetch('/youtubei/v1/search?prettyPrint=false&key=' + ytcfg.get('INNERTUBE_API_KEY'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ context: ytcfg.get('INNERTUBE_CONTEXT'), query }),
  });
  return { loggedIn: ytcfg.get('LOGGED_IN'), status: response.status, data: response.status === 200 ? await response.json() : null };
}

function createSearch(win) {
  let latest = 0;
  let home = null;
  const reset = () => { home = null; };

  const load = () => (home ??= win.loadURL(HOME));
  const warm = () => load().then(() => {}, reset);

  async function ask(query) {
    try {
      await load();
      // JSON.stringify transforma o texto digitado num literal: nunca vira código.
      return await win.webContents.executeJavaScript(`(${pageSearch})(${JSON.stringify(query)})`);
    } catch {
      reset();
      throw fail('offline');
    }
  }

  async function search(query) {
    if (!isQuery(query)) return [];
    const mine = ++latest;
    try {
      const page = await ask(query.trim());
      if (mine !== latest) return null;
      if (!page?.loggedIn || page.status === 401 || page.status === 403) throw fail('login');
      return parseResults(rowsFromData(page.data));
    } catch (error) {
      if (mine !== latest) return null;
      reset();
      throw error;
    }
  }

  return Object.assign(search, { reset, warm });
}

module.exports = { createSearch };
