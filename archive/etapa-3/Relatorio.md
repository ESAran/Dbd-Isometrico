# Relatório da etapa 3 — Rota de perseguição

**Status** Finalizada e testada no Chrome.

## Entrega

O [protótipo web](index.html) tem uma janela jogável, um pallet que fecha a passagem e um oponente para ensaiar a perseguição. Com o corredor livre, o perseguidor usa a rota direta. Se o sobrevivente derruba o pallet, o bloqueio vale para os dois lados e o perseguidor recalcula o caminho pelo desvio externo.

A janela pode ser atravessada pelos dois lados. Os tempos provisórios de salto são **0,34 s** para o sobrevivente e **0,64 s** para o assassino. O pallet só pode ser derrubado pelo sobrevivente, quando a área de queda estiver livre. O botão **Reiniciar** recoloca o pallet em pé.

### Visão de proximidade

Os dois papéis enxergam em **360° até 1,45 unidade do piso**. Isso revela personagens próximos ao lado ou atrás de quem está olhando. A uma distância maior, vale o campo frontal, que continua mais amplo e mais longo para o assassino. Paredes bloqueiam a visão mesmo de perto. O alcance de proximidade é um valor de teste.

## Como jogar

- Selecione **Sobrevivente** ou **Assassino**. Como sobrevivente, o oponente persegue você. Como assassino, ele corre pelo pátio.
- Use **WASD** ou as **setas** para andar, **Shift** para correr e o **mouse** para olhar.
- Clique em **Iniciar perseguição** para movimentar o oponente. Use **E** perto da janela ou do pallet conforme a indicação em tela. Ao haver contato, o ensaio registra que o sobrevivente foi alcançado.

## Verificação

| Cenário testado | Resultado |
| --- | --- |
| Iniciar com o pallet em pé | O perseguidor avançou pelo corredor direto. |
| Derrubar o pallet e iniciar a perseguição | A colisão fechou o corredor e o perseguidor chegou pelo desvio sem atravessar obstáculos. |
| Acionar o pallet com a área de queda ocupada ou como assassino | O pallet ficou em pé. |
| Atravessar a janela com **E** | O sobrevivente pulou nos dois sentidos. O assassino também atravessou com o tempo de salto mais longo. |
| Aproximar um personagem pelo lado ou por trás e afastá-lo | O personagem apareceu dentro do alcance curto e sumiu ao sair dele. Uma parede entre os dois impediu a visão mesmo a curta distância. |
| Reiniciar, alternar papéis e abrir o HTML local | A posição e o pallet foram restaurados. O jogo abriu sem erros de JavaScript ou requisições externas. |

O critério da [etapa 3 do roadmap](../../docs/Roadmap.md) foi atendido. A etapa seguinte é fechar o ciclo de geradores, fuga e resgate.

## Capturas

- [Vídeo da visão de proximidade e da perseguição gravada no Chrome](video-etapa-3.mp4)

![O sobrevivente ao lado do pallet derrubado, com o oponente iniciando o desvio.](print-etapa-3.png)
