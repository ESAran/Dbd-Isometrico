# DBD Isométrico

Protótipo de perseguição em 2D isométrico. A partida local no Pátio da Fundição tem um assassino e quatro sobreviventes. Você controla um personagem e os bots ocupam os demais papéis.

## Jogar

Abra [index.html](index.html) em um navegador de desktop e clique em **Iniciar partida**. O jogo roda em um único HTML e funciona offline.

| Controle | Ação |
| --- | --- |
| WASD ou setas | Andar |
| Shift | Correr |
| Mouse | Orientar o olhar |
| E | Interagir com geradores, janelas, pallets, ganchos e portões |
| Q | Trocar entre sobreviventes livres |

Os sobreviventes reparam cinco geradores para liberar dois portões. O assassino captura sobreviventes e os leva aos ganchos. A rodada termina quando os quatro tiverem escapado ou sido eliminados. Se ninguém puder resgatar, quem ficou no gancho é eliminado. O placar mostra os dois totais.

Um reparo solo leva **36 segundos**, ou **28,8** com dois sobreviventes e **24** com três ou quatro. Abrir um portão leva **6 segundos**. Sair de perto pausa a interação e preserva o progresso. Andar para o lado ou para cima tem a mesma velocidade na tela, e o assassino corre cerca de **19% mais rápido** que os sobreviventes. A visão dos dois papéis ganhou **15% de alcance**.

## Projeto

- [Ideias](Ideias.md)
- [Roadmap](Roadmap.md)
- [Planta e rotas de perseguição](mapa-4x4/Mapa.md)
- [Relatório da etapa 6](etapa-6/Relatorio.md)
