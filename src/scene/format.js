const MESSAGES = {
  offline: 'Sem internet. Confira a conexão.',
  login: 'Sua sessão expirou. Entre de novo na janela que abriu.',
  'site-changed': 'O YouTube Music mudou e o Waves precisa de ajuste.',
};
const errorMessage = (code) => MESSAGES[code] ?? 'Algo deu errado. Tente de novo.';

if (typeof module !== 'undefined') module.exports = { errorMessage };
