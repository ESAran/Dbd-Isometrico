# Relatório da etapa 2 — Campo de visão

**Status** Finalizada e testada no Chrome.

## Entrega

O [protótipo web](index.html) calcula o campo de visão na direção do mouse. O mapa escurece fora desse campo, mas as estruturas e os objetos do cenário continuam legíveis. Os personagens de teste aparecem apenas quando estão dentro do alcance, da abertura e da linha de visão. As paredes interrompem a visão e a abertura da janela deixa a visão passar. A travessia da janela faz parte da etapa de perseguição.

## Como comparar os papéis

- Selecione **Sobrevivente** ou **Assassino** no topo da tela. O seletor muda o campo de visão na posição em que você está.
- Use **WASD** ou as **setas** para andar, **Shift** para correr e o **mouse** para orientar o olhar. Ao sair da área do jogo, o personagem mantém a última direção até o cursor voltar.
- Os personagens de teste ficam parados para que você possa verificar em que ponto cada um aparece ou some.

| Perspectiva | Abertura total | Alcance no mapa |
| --- | ---: | ---: |
| Sobrevivente | 112° | 5,25 unidades do piso |
| Assassino | 162° | 6,85 unidades do piso |

Esses valores são provisórios para o protótipo e podem ser ajustados nos testes de partida.

## Verificação

| Cenário testado | Resultado |
| --- | --- |
| Virar na direção de um personagem e depois olhar para o outro lado | O personagem apareceu ao entrar no campo e sumiu ao sair. |
| Observar a sala por uma parede e pela janela | A parede ocultou o personagem. A janela permitiu vê-lo quando alinhado com a abertura. |
| Alternar entre sobrevivente e assassino na mesma posição | O assassino enxergou pontos fora da abertura e do alcance do sobrevivente. |
| Comparar um ponto do piso dentro e fora do campo | A área fora da visão ficou mais escura e o piso continuou legível. |
| Mover o cursor para fora, correr e voltar | O olhar manteve a direção anterior fora da área e voltou a seguir o mouse ao entrar. |
| Abrir o arquivo local e reduzir a largura para 540 px | O protótipo carregou sem erros de JavaScript, requisições externas ou rolagem horizontal. |

O critério da [etapa 2 do roadmap](../../docs/Roadmap.md) foi atendido. O próximo marco é testar uma rota de perseguição com a janela e o pallet utilizáveis.

## Captura do protótipo em execução

![Campo de visão do sobrevivente, com parte do pátio escurecida e um personagem visível perto das caixas.](print-etapa-2.png)
