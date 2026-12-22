# Relatório da etapa 5 — Partida com bots

**Status** Finalizada e testada no Chrome no [mapa Pátio da Fundição](../mapa-4x4/Mapa.md).

## Como jogar

- Abra o [protótipo](index.html), escolha **Sobrevivente** ou **Assassino** e clique em **Iniciar partida**. A partida começa com um assassino e quatro sobreviventes. Os bots controlam os personagens restantes.
- Use **WASD** ou as **setas** para andar, **Shift** para correr, **mouse** para olhar e **E** para interagir. Como sobrevivente, **Q** alterna o controle entre os sobreviventes livres.
- Cinco reparos liberam os dois portões. A primeira fuga encerra a partida com vitória dos sobreviventes. Colocar os quatro no gancho ao mesmo tempo dá a vitória ao assassino.

## Comportamento dos bots

Os sobreviventes distribuem os reparos, fogem quando o assassino se aproxima, usam janelas e pallets, tentam resgatar quem está no gancho e procuram um portão após o quinto reparo. O assassino escolhe quem perseguir, recalcula rotas, quebra pallets que bloqueiam o trajeto, captura sobreviventes e os leva a ganchos livres.

O tempo de reparo inicial é **seis segundos**. É um valor de teste para dar tempo de perseguir ou trocar de objetivo no mapa 4 × 4. A calibragem de duração e dificuldade continua na etapa 6.

## Áudio

- **Sobrevivente.** O batimento acelera e ganha volume conforme o assassino se aproxima. A pista é igual dos dois lados, sem apontar a direção.
- **Assassino.** Geradores em reparo ou já ligados podem ser ouvidos à distância. Um brilho difuso na borda da tela indica um setor aproximado, sem marcar a posição do gerador.
- **Som ligado / Som mudo.** O controle altera o áudio. O brilho de direção continua disponível com o som mudo.

## Verificação

| Cenário | Resultado |
| --- | --- |
| Iniciar como sobrevivente, sem comandar os objetivos | Os bots completaram os cinco reparos, abriram um portão e fugiram em uma simulação da partida com o assassino ativo. |
| Iniciar como assassino, com o jogador parado | Os quatro bots também completaram os cinco reparos e encerraram a partida por fuga. |
| Iniciar a perseguição com um sobrevivente perto do assassino | O assassino bot capturou e enganchou o sobrevivente. Em seguida, outro bot caminhou até o gancho e o resgatou. |
| Aproximar o assassino e testar um gerador audível | O batimento duplo disparou na perspectiva do sobrevivente. Na perspectiva do assassino, o gerador acionou o som e a indicação de direção. |
| Reiniciar e alternar entre sobreviventes | O jogo restaurou os objetivos e a formação de quatro sobreviventes. **Q** percorreu os quatro personagens livres. |

![Partida de teste com os quatro sobreviventes e progresso de geradores feito pelos bots.](print-etapa-5.png)
