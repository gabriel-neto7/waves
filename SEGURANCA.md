# Segurança do Waves

Versão enxuta da skill `/security`, adaptada a este app. O Waves vai passar por um **pentest profissional**. Cada camada tem que segurar sozinha, como se o código fosse público.

## Camadas independentes
1. **Processo:** todas as janelas com `sandbox`, `contextIsolation`, sem `nodeIntegration`, `webSecurity` ligado.
2. **Ponte (IPC):** só canais nomeados; o processo principal confere quem enviou e valida tipo, formato e tamanho (busca: até 200 caracteres; id: `^[A-Za-z0-9_-]{11}$`; volume: inteiro de 0 a 100).
3. **Navegação:** lista de domínios permitidos (`music.youtube.com`, `accounts.google.com` e o que o login provar precisar, cada um anotado aqui); janelas novas e permissões negadas por padrão.
4. **Cena:** arquivos locais, CSP restrita, sem script externo, texto só por `textContent`.
5. **Dados do site:** tudo que vem do YouTube Music é tratado como não confiável e validado antes de chegar à cena.
6. **Sessão:** a senha nunca passa pelo nosso código; cookies cifrados no disco (fuse `EnableCookieEncryption`); existe um "Sair" que apaga a sessão; nada de cookie ou token em log.
7. **Pacote:** fuses desligando `RunAsNode`, `NODE_OPTIONS` e `--inspect`; carregar só do `asar` com verificação de integridade; DevTools desligado no instalador.
8. **Dependências:** lockfile, o mínimo de pacotes e checagem de CVE.

## Portão (em cada feature ou correção)
- Antes: anotar no plano como um atacante abusaria da mudança e escrever o teste desse abuso.
- Depois: rodar `node --test` inteiro. Não enfraquecer defesa nem teste para passar.
- No relatório: uma linha com o que foi testado, o que segurou e o que foi corrigido.

## CVEs (antes de cada entrega)
`npm audit`, mais conferência das versões (Electron em especial) no OSV e no CISA KEV, consultados na hora. CVE no KEV bloqueia; outra CVE aberta só passa com o ok do Gabriel.

## Decisões
- 2027-01-01: o dono liberou as capas das músicas vindas dos servidores do Google (`lh3.googleusercontent.com`, `yt3.googleusercontent.com`, `i.ytimg.com`; o `yt3` entrou com o BUG-004, é onde ficam as capas da faixa que está tocando), só esses domínios, na CSP.

## Registro de achados
| Data | Achado | Severidade | Correção | Teste que prova |
|---|---|---|---|---|
