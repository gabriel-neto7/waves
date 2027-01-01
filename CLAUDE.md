# Waves

## Testes automatizados e registro de bugs

Vale sempre que uma feature for adicionada (inclusive uma inferida) ou um bug for corrigido.

- Criar um teste automatizado isolado, em ambiente simulado, só da variável, condição ou função em questão.
- Não re-simular o aplicativo inteiro: gasta tokens e pesa no computador.
- Todo bug identificado é registrado em `docs/bugs.md`, com o bug, a metodologia usada para resolver e o resultado concreto. O teste é feito com base nesse registro.
- Os registros servem de contexto para sessões futuras: consultar `docs/bugs.md` antes de corrigir.

Testes: `node --test` (pasta `test/`).

## GitHub: issues e pull requests

O dono quer o processo visível no perfil dele (`gabriel-neto7/waves`, público).

- Todo bug: registrar em `docs/bugs.md` **e** abrir uma issue no GitHub (sintoma, causa, metodologia, resultado).
- Fazer pull request quando for necessário (correção ou feature em branch própria), ligando a issue com `Closes #N`.
- Nada de segredo, cookie ou dado pessoal em issue ou PR. Falha de segurança ainda aberta não vira issue pública: avisar o dono antes.

## Projeto didático

O dono precisa entender toda função e atividade do app. Manter `docs/explicacao.md` a cada etapa e, no final, explicar parte por parte e justificar as decisões tomadas.

## Segurança

O app vai passar por pentest profissional: segurança em camadas independentes é essencial. Antes de mexer em código, seguir `SEGURANCA.md`. Não rodar a skill `/security` a cada tarefa.
