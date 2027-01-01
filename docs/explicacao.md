# Como o Waves funciona e por quê

Atualizado a cada etapa. No final, vira a explicação completa, parte por parte.

## Etapa 1: a prova de login
- **`src/main/main.js`**: a primeira coisa que o Electron roda. Cria a janela e abre o YouTube Music. A partição `persist:waves` é uma "gaveta" própria onde a sessão fica guardada entre uma abertura e outra. `backgroundThrottling: false` impede que o app desacelere a janela escondida.
- **`src/main/security.js`**: `WEB_PREFERENCES` isola a página do seu computador. `isAllowedUrl` só aceita `https` e domínios da lista. `harden` bloqueia navegação para fora, janelas novas e pedidos de permissão (câmera, microfone etc.).
- **`test/security.test.js`**: testa essas regras com uma janela falsa, sem abrir o app.
- **Por que Electron:** é um app de desktop feito com HTML, CSS e JavaScript, que é o que você quer aprender.
- **Por que lista de permitidos, e não de proibidos:** não dá para listar todo site ruim; dá para listar os poucos necessários.
