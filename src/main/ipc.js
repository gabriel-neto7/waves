// Camada 2: só a cena chama, e o erro que volta é só um código.
const CODES = new Set(['offline', 'login', 'site-changed']);

function register(ipcMain, sceneContents, handlers) {
  for (const [name, handler] of Object.entries(handlers)) {
    ipcMain.handle(name, async (event, value) => {
      if (event.sender !== sceneContents) return { error: 'denied' };
      try {
        return { data: await handler(value) };
      } catch (error) {
        return { error: CODES.has(error.code) ? error.code : 'unknown' };
      }
    });
  }
}

module.exports = { register };
