# Roadmap de produção do DBD Isométrico

O primeiro objetivo é jogar uma partida completa no navegador, localmente e com bots simples. O cenário começa em 2D isométrico, com um único piso e texturas de baixa definição. A imagem conceitual serve de referência para a leitura da cena e do campo de visão.

## 1. Montar a base jogável

- Montar uma área pequena com piso, paredes, corredores e colisões. Usar cores chapadas, texturas simples e sprites provisórios para diferenciar jogador, obstáculos e objetos interativos.
- Implementar a câmera isométrica fixa, o movimento e a mira pelo mouse. O personagem pode olhar para um lado enquanto se move para outro.

**Pronto quando** dá para atravessar a área, contornar paredes e correr em direção à câmera mantendo o olhar para trás.

## 2. Testar o campo de visão

- Usar o olhar do personagem para definir o que aparece. Escurecer áreas fora de vista, mantendo paredes e estruturas legíveis e ocultando personagens. Testar a oclusão atrás de paredes e um campo de visão maior para o assassino.
- Testar a saída e a volta do cursor à área do jogo. Começar pela opção de manter a última direção do olhar enquanto o cursor estiver fora.

**Pronto quando** dá para entender quem está visível ao virar, passar por uma parede ou mover o mouse para fora da área do jogo.

## 3. Montar uma rota de perseguição

- Colocar uma janela que possa ser pulada e um pallet num trecho com um caminho alternativo. Experimentar quem pode usar cada obstáculo e como o pallet afeta a passagem.
- Usar poses e sinais visuais simples para distinguir aproximação, salto e pallet derrubado. Reutilizar os mesmos sprites no restante do mapa.

**Pronto quando** a janela e o pallet mudam a rota da perseguição de forma previsível.

## 4. Fechar o ciclo de fuga e resgate

- Implementar reparo dos geradores, contador de progresso e liberação dos dois portões após o quinto reparo.
- Implementar captura, gancho e resgate por outro sobrevivente. Definir como os portões são abertos e quais condições encerram a partida para cada lado.

**Pronto quando** é possível testar do início ao fim uma fuga e uma captura com resgate, encerrar a partida e reiniciar.

## 4.1. Validar o mapa ampliado antes dos bots

- Testar o [Pátio da Fundição](../archive/mapa-4x4/Mapa.md) em uma grade provisória de 4 × 4 setores do tamanho do pátio anterior, com um único piso.
- Comparar trajetos pelo galpão e pela cabana, incluindo janelas, pallets e o acesso aos dois portões do perímetro.
- Medir o tempo de travessia e rever o tamanho se o deslocamento atrapalhar as perseguições. Experimentar posições aleatórias em uma rodada futura, depois de validar as rotas fixas.

**Pronto quando** as janelas servem de atalho, cada pallet derrubado fecha a passagem de ponta a ponta e o assassino pode quebrá-lo para reabrir o caminho. Os desvios e os objetivos continuam acessíveis com os pallets caídos.

## 5. Jogar uma partida local com bots

- Começar com um assassino e quatro sobreviventes com as mesmas habilidades. Os bots só precisam executar ações básicas para testar a partida, como perseguir, reparar, fugir e resgatar.
- Adicionar batimentos de proximidade para o sobrevivente, sem indicação de direção. Para o assassino, testar o som do gerador a uma distância maior e uma indicação visual difusa da direção, sem minimapa nem marcação da origem exata.

**Pronto quando** dá para jogar, terminar e reiniciar uma partida local no navegador sem acionar regras ou objetivos manualmente.

## 6. Ajustar o ritmo e evoluir a arte

- Começar os testes com quatro sobreviventes e cinco geradores. Observar tempo de reparo, frequência de perseguições e resgates e duração total da partida. Encurtar o reparo e ajustar as quantidades conforme o tamanho do mapa.
- Evoluir as cores chapadas para texturas leves de piso e parede, silhuetas mais legíveis e animações curtas para ações importantes. Manter o contraste entre a área visível e a escurecida.

**Pronto quando** a partida completa funciona no navegador e o jogador consegue reconhecer as rotas, os objetos interativos e as pistas de visão e som durante a perseguição.

O [relatório da etapa 6](../archive/etapa-6/Relatorio.md) registra os tempos escolhidos e a verificação da versão final do MVP.

## Depois do MVP

Avaliar partidas online, mapas com mais de um piso e maior variedade de personagens e habilidades a partir dos testes da versão local.

## 7. Controles por toque e rede local

A [etapa 7](../archive/etapa-7/Relatorio.md) adicionou controles multitoque e uma sala experimental para computador e celular na mesma rede. Ainda falta avaliar o conforto em aparelhos físicos, a latência com vários dispositivos e o balanceamento entre tipos de controle. Partidas públicas pela internet continuam fora desta versão.

## 8. Multiplayer local

A [etapa 8](reports/etapa-8.md) implementa servidor WebSocket local, QR Code, lobby com apelidos e prontidão, regras ajustáveis, bots, reconexão, espectador, placar e revanche. Próxima validação em aparelhos físicos com cinco pessoas na mesma rede.
