# Relatório da etapa 1 — Base jogável

**Status** Finalizada e testada no Chrome.

## Entrega

O [protótipo](index.html) abre diretamente no navegador. Ele usa Canvas 2D, uma câmera isométrica fixa e um pátio de um piso com corredores e colisões. O chão tem textura simples e o personagem, o gerador, o pallet e a janela usam formas e cores provisórias para facilitar a leitura. Nesta etapa, a janela, o pallet e o gerador servem como referências visuais no mapa.

## Como jogar

- **WASD ou setas** para andar.
- **Shift** enquanto se move para correr.
- **Mouse** para orientar o olhar. O traço verde mostra a direção. Se o cursor sair da área do jogo, o personagem mantém a última direção até o cursor voltar.
- **Reiniciar** para voltar ao ponto inicial.

## Verificação

| Cenário testado no navegador | Resultado |
| --- | --- |
| Abrir o HTML local | O cenário carregou sem requisições externas ou erros de JavaScript. |
| Andar e correr em direção à câmera olhando para trás | As teclas controlaram o deslocamento, o mouse manteve o olhar na outra direção e Shift aumentou a velocidade. |
| Encostar na parede e contornar a ponta | A parede bloqueou a passagem, e o personagem pôde deslizar pela lateral até contorná-la. |
| Colidir com o gerador e com a borda | O personagem ficou fora do objeto e dentro dos limites do mapa. |
| Sair com o cursor e reiniciar | A última direção foi mantida fora da área do jogo. Reiniciar restaurou a posição inicial. |
| Reduzir a largura da janela | A página se ajustou a 540 px sem rolagem horizontal. |

O critério da [etapa 1 do roadmap](../../docs/Roadmap.md) foi atendido. A próxima etapa é usar a direção do olhar para calcular o campo de visão, com áreas escurecidas e oclusão pelas paredes.

## Captura do protótipo em execução

![Print da etapa 1 no Chrome, com o pátio isométrico e o personagem voltado para a direção indicada pelo traço verde.](print-etapa-1.png)
