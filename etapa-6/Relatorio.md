# Etapa 6 — Ritmo e arte do MVP

## Ritmo da partida

Os **quatro sobreviventes**, os **cinco geradores** e os **dois portões** continuam no Pátio da Fundição. O reparo individual passou de 6 para **5,5 segundos**. Cada portão agora leva **3 segundos** para abrir. A abertura pode ser pausada com **E** ou ao se afastar, e o progresso fica salvo na rodada.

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
