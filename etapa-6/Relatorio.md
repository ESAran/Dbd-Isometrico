# Etapa 6 — Ritmo e arte do MVP

## Ritmo da partida

Os **quatro sobreviventes**, os **cinco geradores** e os **dois portões** continuam no Pátio da Fundição. Na primeira versão da etapa 6, o reparo individual passou de 6 para **5,5 segundos**. Cada portão passou a levar **3 segundos** para abrir. A abertura pode ser pausada com **E** ou ao se afastar, e o progresso fica salvo na rodada.

A corrida do assassino controlado pelo jogador ficou mais rápida. O perseguidor automático ganha terreno em linha reta, enquanto os sobreviventes podem interromper a perseguição usando janelas, pallets e desvios. O fim da partida mostra o tempo, as capturas e os resgates para ajudar nos próximos ajustes.

## Leitura do cenário

O piso da cabana ganhou tábuas. O galpão usa placas de concreto e os corredores externos têm marcas de desgaste. As paredes têm rodapés e juntas. Ajustei as silhuetas dos dois papéis e os movimentos de reparo, salto, quebra de pallet e abertura de portão. As pistas de visão e som continuam visíveis no cenário escurecido.

![Cena de teste no galpão, com o novo piso e o campo de visão durante uma perseguição.](print-etapa-6.jpg)

## Verificação

| Cenário de teste | Resultado |
| --- | --- |
| Partida simulada com o assassino bot ativo | Os sobreviventes escaparam em 48,7 segundos. Houve duas capturas e dois resgates. |
| Partida simulada com o assassino humano parado | Os bots repararam os cinco geradores, abriram um portão e escaparam em 25,3 segundos. |
| Abertura controlada de portão | A abertura pausou a 40%, retomou do mesmo ponto e liberou a saída ao concluir. |
| Captura e resgate em cenário controlado | Um sobrevivente foi colocado no gancho e um bot o resgatou. |
| Vitória do assassino com quatro sobreviventes | Quatro capturas e quatro ganchos distintos encerraram a partida com vitória do assassino. |
| Abertura do jogo no Chrome | O jogo iniciou com áudio, cenário e bots. A interface também se ajustou a uma janela de 540 px. |

Os tempos são de cenários reproduzíveis no navegador e servem como referência inicial para partidas jogadas por pessoas.

## Revisão após o teste do jogador

Na primeira revisão, o reparo solo passou a levar **12 segundos**. Com dois sobreviventes, levava **9,6 segundos**. Com três ou quatro, levava **8 segundos**. A ajuda conta tanto para o jogador como para os bots, e interromper o reparo mantém o progresso.

Na primeira revisão, o sobrevivente corria a **4,2 unidades por segundo** e o assassino a **4,62**, uma vantagem de **10%** para o assassino controlado pelo jogador ou pelo bot. O assassino desacelera ao carregar alguém.

No Chrome, medi as velocidades, os tempos de reparo e a pausa. As partidas simuladas também chegaram ao fim. Com o assassino bot ativo, a fuga aconteceu em 83,8 segundos, com três capturas e dois resgates. Com o assassino humano parado, a fuga aconteceu em 38,2 segundos. Esses valores são uma base para a próxima rodada de testes.

### Reparo dobrado

Na revisão anterior, o reparo chegou a **24 segundos** com um sobrevivente, **19,2 segundos** com dois e **16 segundos** com três ou quatro. Os ganhos de trabalhar em equipe mantiveram a mesma proporção.

A vantagem de corrida do assassino havia passado a **15%**, com jogador ou bot no controle.

### Encerramento da partida

A primeira fuga conta no placar e os demais sobreviventes continuam jogando. Se o personagem controlado escapar, o controle passa para outro sobrevivente livre. Quem está no gancho ainda pode ser resgatado. Quando já não houver sobreviventes livres ou sendo carregados, quem ficou nos ganchos é eliminado. A rodada fecha quando os quatro tiverem um destino final, e o placar mostra fugas e eliminações.

### Revisão anterior do ritmo

O reparo foi dobrado para **48 segundos** solo, **38,4 segundos** com dois e **32 segundos** com três ou quatro. A abertura de cada portão leva **6 segundos** e mantém o progresso quando é pausada.

As velocidades-base caíram **20%** e passaram a usar o deslocamento na tela. Andar na horizontal, na vertical ou na diagonal tem o mesmo ritmo projetado. O assassino corre **25% mais rápido** que os sobreviventes, com a mesma regra para jogadores e bots.

Conferi os três tempos de reparo, a pausa do portão aos três segundos e a igualdade de velocidade na tela. Testei os finais de quatro fugas, quatro eliminações e resultado misto. Nas simulações sem intervenção humana, o assassino bot eliminou os quatro em 68 segundos e, com o assassino humano parado, os quatro bots escaparam em 119,7 segundos.

### Ajustes de reparo, velocidade e visão

O reparo leva **36 segundos** solo, **28,8 segundos** com dois sobreviventes e **24 segundos** com três ou quatro. Os sobreviventes ganharam **5% de velocidade**. Com a velocidade do assassino preservada, ele corre cerca de **19% mais rápido**. O alcance frontal e o de proximidade aumentaram **15%** para os dois papéis.

No Chrome, verifiquei os três tempos de reparo e a vantagem de velocidade. As três primeiras fugas mantiveram a partida ativa e a resolução do quarto sobrevivente encerrou a rodada. Também testei a vitória do assassino com quatro sobreviventes nos ganchos e simulei partidas completas nas duas perspectivas.
