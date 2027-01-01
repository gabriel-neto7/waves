// Camada 5: tudo que vem do site é conferido aqui antes de chegar à cena.
const COVER_HOSTS = new Set(['lh3.googleusercontent.com', 'yt3.googleusercontent.com', 'i.ytimg.com']);
const KINDS = new Set(['música', 'vídeo', 'song', 'video']);
const NOT_ARTIST = /visualizaç|^tocou |views$|plays$|^[\d:]+$/i;

const fail = (code) => Object.assign(new Error(code), { code });
const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 200) : '');
const artistOf = (v) => text(v).split('•').map((p) => p.trim()).find((p) => p && !KINDS.has(p.toLowerCase()) && !NOT_ARTIST.test(p)) ?? '';

const isQuery = (q) => typeof q === 'string' && q.trim().length > 0 && q.length <= 200;
const isVideoId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id);
const isVolume = (v) => Number.isInteger(v) && v >= 0 && v <= 100;

function coverUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && COVER_HOSTS.has(u.hostname) ? u.href : '';
  } catch {
    return '';
  }
}

function parseResults(rows) {
  if (!Array.isArray(rows)) throw fail('site-changed');
  const found = new Map();
  for (const row of rows) {
    const id = /[?&]v=([A-Za-z0-9_-]{11})(?:&|$)/.exec(row?.href ?? '')?.[1];
    const title = text(row?.title);
    if (!id || !title || found.has(id)) continue;
    found.set(id, { id, title, artist: artistOf(row.subtitle), cover: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` });
  }
  return [...found.values()].slice(0, 30);
}

function toState(raw) {
  const title = text(raw?.title);
  if (!title) return { track: null, playing: false };
  return { track: { title, artist: artistOf(raw.artist), cover: coverUrl(raw.cover) }, playing: raw.paused === false };
}

module.exports = { parseResults, toState, isQuery, isVideoId, isVolume, fail };
