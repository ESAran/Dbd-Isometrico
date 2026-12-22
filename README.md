# DBD Isométrico

Partida de perseguição no Pátio da Fundição para até cinco jogadores em uma rede local. O servidor completa as vagas livres com bots por padrão.

## Jogar

Para jogar sozinho ou treinar, abra [etapa-8/index.html](etapa-8/index.html). Mantenha a pasta completa. [Versão publicada no site](https://dbd-isometrico.duarans03.chatgpt.site) · [Etapa 7 anterior](etapa-7/index.html)

No celular, use o joystick esquerdo para andar e leve-o à borda para correr. O direito orienta o olhar. O botão de ação muda conforme o objeto próximo.

## Computador e celular juntos

1. Conecte os dispositivos à mesma rede privada. No Windows, execute [Jogar em rede.cmd](etapa-8/Jogar%20em%20rede.cmd) na pasta baixada. Outra opção é executar `node etapa-8/servidor.cjs` com Node.js 20 ou superior e abrir http://localhost:8080.
2. Digite um apelido e escolha **Multiplayer local**. Convide os demais pelo QR Code do lobby.
3. Escolham as vagas, ajustem as regras e confirmem **Estou pronto**. O líder inicia a partida. Para encerrar o servidor, pressione Ctrl+C na janela do servidor.

A sala funciona sem internet e sem senha. Use uma rede de confiança. [Instruções, limites e testes](etapa-8/Relatorio.md).

## Teclado e mouse

| Controle | Ação |
| --- | --- |
| WASD ou setas | Andar |
| Shift | Correr |
| Mouse | Orientar o olhar |
| E | Interagir com geradores, janelas, pallets, ganchos e portões |
| Q | Trocar entre sobreviventes livres no modo solo |

Os sobreviventes reparam cinco geradores para liberar dois portões. O assassino captura sobreviventes e os leva aos ganchos. A rodada termina quando os quatro tiverem escapado ou sido eliminados. Se ninguém puder resgatar, quem ficou no gancho é eliminado. O placar mostra os dois totais.

Um reparo solo leva **36 segundos**, ou **28,8** com dois sobreviventes e **24** com três ou quatro. Abrir um portão leva **6 segundos**. Sair de perto pausa a interação e preserva o progresso. Andar para o lado ou para cima tem a mesma velocidade na tela, e o assassino corre cerca de **19% mais rápido** que os sobreviventes. A visão dos dois papéis ganhou **15% de alcance**.

## Projeto

- [Ideias](Ideias.md)
- [Roadmap](Roadmap.md)
- [Planta e rotas de perseguição](mapa-4x4/Mapa.md)
- [Relatório da etapa 6](etapa-6/Relatorio.md)

