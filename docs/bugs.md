# Registro de bugs

### BUG-001: verificação em duas etapas não avança (2027-01-01)
- **Sintoma:** depois de confirmar o número no celular, a tela do app continuou pedindo a verificação.
- **Causa:** não identificada.
- **Metodologia:** o app foi fechado e reaberto registrando só domínio e caminho das páginas.
- **Correção:** nenhuma no código. Ao reabrir, o app carregou `music.youtube.com` já com a conta logada, sem passar pelo Google. Isso indica que o login tinha sido aceito e só a tela não atualizou.
- **Teste:** nenhum ainda: sem a causa, não há condição para simular. Se repetir, registrar o log e criar o teste.
- **Resultado:** contornado ao reabrir o app.

### BUG-002: busca podia voltar vazia antes de a lista carregar (2027-01-01)
- **Sintoma:** a leitura marcava "sem resultado" mesmo com 35 resultados.
- **Causa:** a página tem um elemento de aviso mesmo quando há resultados, e a espera parava ao vê-lo.
- **Metodologia:** uma busca real, comparando o aviso com o número de linhas.
- **Correção:** `src/preload/ytm.js` só conclui que está vazio depois de esperar a lista até o fim.
- **Teste:** `test/preload.test.js`, "BUG-002".
- **Resultado:** falhou antes da correção, passa depois.
- **Em aberto:** não vi uma busca realmente sem resultado (um texto sem sentido trouxe 8), então esse caso só está testado em ambiente simulado.

### BUG-003: visualizações apareciam como artista (2027-01-01)
- **Sintoma:** em vídeos, o artista virava "58 mi de visualizações".
- **Causa:** o leitor pegava o primeiro trecho que não fosse "Música" ou "Vídeo".
- **Metodologia:** linhas reais da busca salvas em `test/fixtures/search.json`.
- **Correção:** `src/main/ytm/parse.js` ignora contagens e durações.
- **Teste:** `test/parse.test.js`, "BUG-003".
- **Resultado:** falhou antes da correção, passa depois.

### BUG-004: "Nada tocando" com a música tocando (2027-01-01)
- **Sintoma:** a música tocava e o painel não mostrava nome, artista nem capa.
- **Causa:** o YouTube Music trocou a barra do player (`ytmusic-player-bar`) por outra (`ytmusic-wiz-player-controls`). O código procurava a antiga.
- **Metodologia:** faixa tocada sem som numa janela escondida, inspecionando os elementos reais.
- **Correção:** `src/preload/ytm.js` lê os dados de mídia (`navigator.mediaSession`), que não dependem do desenho da página. As capas vêm de `yt3.googleusercontent.com`, liberado em `parse.js` e na CSP.
- **Teste:** `test/preload.test.js` e `test/parse.test.js`, "BUG-004".
- **Resultado:** falharam antes, passam depois; no site real o estado mostrou nome, artista, capa e pausa.

### BUG-005: anterior e próxima não faziam nada (2027-01-01)
- **Sintoma:** com uma música escolhida na busca, os botões não respondiam.
- **Causa:** a mesma do BUG-004: os botões procurados não existiam mais. Não era falta de playlist; o site cria uma fila sozinho.
- **Metodologia:** a mesma inspeção.
- **Correção:** `src/preload/ytm.js` usa os botões novos, identificados por número (funciona em qualquer idioma).
- **Teste:** `test/preload.test.js`, "BUG-005" e "comandos usam o vídeo e os botões do player".
- **Resultado:** falharam antes, passam depois; no site real, próxima trocou de música e anterior voltou.

### BUG-006: resultado principal sumia da busca nova (2027-01-01)
- **Sintoma:** em "bohemian rhapsody", a versão oficial do Queen não aparecia no topo.
- **Causa:** o resultado principal vem num cartão separado, que o leitor ignorava.
- **Metodologia:** comparar a busca nova com a antiga no site real.
- **Correção:** `src/main/ytm/parse.js` inclui a música do cartão.
- **Teste:** `test/ytm.test.js`, "BUG-006".
- **Resultado:** falhou antes, passa depois.

**Nota sobre o BUG-002:** a busca deixou de ler a tela, então o código e o teste daquela espera foram removidos.

## Modelo

### BUG-000: título curto (data)
- **Sintoma:** o que acontece e em que condição.
- **Causa:** o que foi descoberto.
- **Metodologia:** como se chegou à solução.
- **Correção:** o que mudou e em quais arquivos.
- **Teste:** arquivo e nome do teste que reproduz a condição isolada.
- **Resultado:** saída do teste antes (falha) e depois (passa).
