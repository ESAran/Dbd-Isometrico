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

Os sobreviventes reparam cinco geradores para liberar dois portões. O assassino captura sobreviventes e os leva aos ganchos. A partida termina quando todos os sobreviventes estiverem fora ou nos ganchos. O placar mostra quantos escaparam.

Na versão atual, um reparo solo leva **24 segundos**. A ajuda de outros sobreviventes acelera o reparo até o mínimo de **16 segundos**. O assassino corre **15% mais rápido** que o sobrevivente. Abrir um portão leva 3 segundos. Sair de perto pausa a interação e preserva o progresso. O resumo final mostra o tempo da rodada, as fugas, as capturas e os resgates.

## Projeto

- [Ideias](Ideias.md)
- [Roadmap](Roadmap.md)
- [Planta e rotas de perseguição](mapa-4x4/Mapa.md)
- [Relatório da etapa 6](etapa-6/Relatorio.md)
