# DBD Isométrico

Protótipo de perseguição em 2D isométrico. A partida local no Pátio da Fundição tem um assassino e quatro sobreviventes. Você controla um personagem e os bots ocupam os demais papéis.

[Jogar no site](https://dbd-isometrico.duarans03.chatgpt.site)

## Jogar

Para jogar sozinho, abra [etapa-7/index.html](etapa-7/index.html) e clique em **Iniciar partida**. Mantenha os arquivos da pasta juntos. A [etapa 6](etapa-6/index.html) continua disponível como versão anterior.

No celular, arraste o joystick esquerdo para andar e leve-o até a borda para correr. O direito orienta o olhar. O botão de ação muda conforme o objeto próximo. **Trocar** alterna sobreviventes no modo solo. O botão **Toque** mostra ou esconde os controles.

## Computador e celular juntos

1. Conecte os dispositivos à mesma rede privada. No Windows, abra [Jogar em rede.cmd](etapa-7/Jogar%20em%20rede.cmd). Também é possível executar `node etapa-7/servidor.cjs` na pasta do projeto com Node.js 20 ou superior.
2. No computador, abra [a sala local](http://localhost:8080/sala). No celular, abra o endereço **Rede local** exibido na janela do servidor. Se houver vários, use o IP da conexão com o roteador.
3. Escolham os papéis antes do início. O primeiro a entrar é o líder e controla o início e o reinício. Mantenha a janela do servidor aberta enquanto jogam. Ctrl+C encerra a sala.

O servidor oferece uma sala de até cinco pessoas, sem senha. Use somente em rede confiável, sem encaminhar portas para a internet. [Detalhes e testes da etapa 7](etapa-7/Relatorio.md).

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

