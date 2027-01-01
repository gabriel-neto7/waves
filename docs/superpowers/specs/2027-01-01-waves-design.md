# Waves: briefing

## Intenção
Ouvir música usando a assinatura do YouTube Music, que já é paga, dentro de um cantinho aconchegante próprio, e aprender um pouco de programação no caminho. A interface do YouTube Music não aparece no uso do dia a dia.

## A cena
Uma única tela: só o canto de uma casa.

- Mesinha de canto com toca-discos e abajur.
- Prateleira com livros: A Metamorfose (Franz Kafka), A Biblioteca da Meia-Noite, Em Busca de Sentido. Títulos nas lombadas.
- Planta e quadros na parede.
- Bagunça de "cientista louco": bloco de notas, papéis sobrepostos e ligados entre si, canetas espalhadas.
- Boneco do Homem-Aranha de suéter natalino: a foto que está na pasta, recortada do fundo. Uso só pessoal; sai se o app for compartilhado.

## Como se usa
1. Na primeira vez, uma janela do Google pede o login. Quem digita a senha é o dono da conta. Depois disso ela não volta, a não ser que a sessão expire.
2. Clicar nos papéis da mesa abre o menu de busca.
3. Escolher uma música faz ela tocar.
4. Fechar a busca não para a música.
5. Perto do bloco de notas fica o painel: tocar/pausar, anterior, próxima, volume, nome e artista.
6. O disco gira enquanto toca e mostra a capa.

## Objetivos da primeira versão
Login, busca de músicas, tocar, painel de controle, cena completa, app de desktop para Windows.

## Fora da primeira versão (proposta)
Playlists e biblioteca pessoal, letras, mini player, outros temas ou cenas. Bloco de notas clicável para escrever.

## O que seria um fracasso
Aparecer a tela do YouTube Music no uso normal; ou a cena parecer um player comum com fundo decorado.

## Caminhos considerados
- **A. Tema no Pear Desktop:** rápido, mas a tela continua sendo a do YouTube Music.
- **B. App próprio com tema sobre o site:** mais simples, mesma limitação.
- **C. Interface própria, YouTube Music escondido como motor (escolhido):** único que permite a cena. Dá mais trabalho e pode quebrar quando o Google mudar o site.

## Como será feito (escolhas do Claude)
- Electron, com HTML, CSS e JavaScript.
- Duas janelas: a cena (visível) e o YouTube Music (escondida, sem ser pausada por estar escondida).
- Um módulo só conversa com o YouTube Music (buscar, tocar, ler o que está tocando). A cena não sabe como ele funciona por dentro, então uma mudança do site se conserta num lugar só.
- Quando algo falhar (sessão expirada, sem internet, site mudou), a cena avisa num papel na mesa.

## Riscos a testar antes de desenhar
1. O Google pode bloquear o login dentro do app. Não verificado.
2. Tocar com a janela escondida e buscar a partir dela. Não verificado.

Se o teste 1 falhar, paramos e conversamos sobre alternativas.

## Em aberto
O estilo do desenho (ilustração, pixel art ou 3D), decidido com amostras antes de montar a cena.
