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

## Modelo

### BUG-000: título curto (data)
- **Sintoma:** o que acontece e em que condição.
- **Causa:** o que foi descoberto.
- **Metodologia:** como se chegou à solução.
- **Correção:** o que mudou e em quais arquivos.
- **Teste:** arquivo e nome do teste que reproduz a condição isolada.
- **Resultado:** saída do teste antes (falha) e depois (passa).
