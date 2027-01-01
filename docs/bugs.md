# Registro de bugs

### BUG-001: verificação em duas etapas não avança (2027-01-01)
- **Sintoma:** depois de confirmar o número no celular, a tela do app continuou pedindo a verificação.
- **Causa:** não identificada.
- **Metodologia:** o app foi fechado e reaberto registrando só domínio e caminho das páginas.
- **Correção:** nenhuma no código. Ao reabrir, o app carregou `music.youtube.com` já com a conta logada, sem passar pelo Google. Isso indica que o login tinha sido aceito e só a tela não atualizou.
- **Teste:** nenhum ainda: sem a causa, não há condição para simular. Se repetir, registrar o log e criar o teste.
- **Resultado:** contornado ao reabrir o app.

## Modelo

### BUG-000: título curto (data)
- **Sintoma:** o que acontece e em que condição.
- **Causa:** o que foi descoberto.
- **Metodologia:** como se chegou à solução.
- **Correção:** o que mudou e em quais arquivos.
- **Teste:** arquivo e nome do teste que reproduz a condição isolada.
- **Resultado:** saída do teste antes (falha) e depois (passa).
