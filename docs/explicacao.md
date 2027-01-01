# Como o Waves funciona e por quê

Atualizado a cada etapa. No final, vira a explicação completa, parte por parte.

## Etapa 1: a prova de login
- **`src/main/main.js`**: a primeira coisa que o Electron roda. Cria a janela e abre o YouTube Music. A partição `persist:waves` é uma "gaveta" própria onde a sessão fica guardada entre uma abertura e outra. `backgroundThrottling: false` impede que o app desacelere a janela escondida.
- **`src/main/security.js`**: `WEB_PREFERENCES` isola a página do seu computador. `isAllowedUrl` só aceita `https` e domínios da lista. `harden` bloqueia navegação para fora, janelas novas e pedidos de permissão (câmera, microfone etc.).
- **`test/security.test.js`**: testa essas regras com uma janela falsa, sem abrir o app.
- **Por que Electron:** é um app de desktop feito com HTML, CSS e JavaScript, que é o que você quer aprender.
- **Por que lista de permitidos, e não de proibidos:** não dá para listar todo site ruim; dá para listar os poucos necessários.

## Etapa 2: busca, player e tela
Caminho de um clique: **cena** → `preload/scene.js` → `ipc.js` → `search.js` ou `player.js` → janela escondida do YouTube Music → `preload/ytm.js`.

- **`src/main/main.js`** agora cria três janelas: a cena, uma que toca e outra que busca. Duas, porque buscar na que toca trocaria a página e pararia a música.
- **`src/preload/scene.js`**: a única porta da tela para o resto do app. Só existem os comandos listados ali.
- **`src/main/ipc.js`**: confere se quem chamou foi a cena e devolve só um código de erro, sem detalhes internos.
- **`src/main/ytm/search.js`**: monta o endereço da busca, descarta busca antiga e separa os erros (sem internet, login, site mudou).
- **`src/main/ytm/player.js`**: tocar, pausar, próxima, anterior e volume.
- **`src/main/ytm/parse.js`**: confere e limpa tudo que vem do site.
- **`src/preload/ytm.js`**: lê a tela do YouTube Music e aperta os botões dele. Se o site mudar, é aqui que se conserta.
- **`src/scene/`**: o que você vê. `scene.js` reage aos cliques; `format.js` tem as frases de erro; o visual ainda é provisório.
- **Por que testes com objetos falsos:** testam uma condição em milissegundos, sem abrir o app.
- **Lição do BUG-004:** teste com objeto falso prova a nossa lógica, não que o site continua igual. Por isso, o que depende do YouTube Music é conferido uma vez no site real.
- **Busca enquanto digita** (`scene.js`): cada letra cancela a espera anterior; depois de 300 milissegundos parado, busca uma vez. Isso se chama *debounce*. O mínimo de 3 letras e a espera evitam recarregar o site a cada tecla.

## A busca rápida
- **Antes:** cada busca recarregava a página de resultados e lia a tela (1,1 a 1,5 s).
- **Agora:** a janela de busca carrega o site uma vez e, a cada busca, pede só os dados (cerca de 0,3 s), como o próprio site faz.
- **Custo:** usa uma parte interna do YouTube Music, sem garantia. Se mudar, aparece "O YouTube Music mudou".
- **Segurança:** o seu texto é convertido com `JSON.stringify` antes de ir para a página, então nunca é executado. Há um teste desse abuso.
