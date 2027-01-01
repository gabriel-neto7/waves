// Camadas 1 e 3 do SEGURANCA.md: janelas isoladas e só domínios permitidos.
const ALLOWED_HOSTS = new Set([
  'music.youtube.com',
  'accounts.google.com',
  'accounts.youtube.com', // passo do login que grava a sessão no YouTube
  'consent.youtube.com', // tela de consentimento de cookies
]);

const WEB_PREFERENCES = Object.freeze({
  sandbox: true,
  contextIsolation: true,
  nodeIntegration: false,
  webSecurity: true,
});

function isAllowedUrl(url) {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && ALLOWED_HOSTS.has(hostname);
  } catch {
    return false;
  }
}

function harden(contents, log = console.warn) {
  const guard = (event, url) => {
    if (isAllowedUrl(url)) return;
    event.preventDefault();
    // só o domínio: o resto da URL pode carregar token
    log(`bloqueado: ${URL.canParse(url) ? new URL(url).hostname : 'url inválida'}`);
  };
  contents.on('will-navigate', guard);
  contents.on('will-redirect', guard);
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  contents.session.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  contents.session.setPermissionCheckHandler(() => false);
}

module.exports = { isAllowedUrl, harden, WEB_PREFERENCES };
