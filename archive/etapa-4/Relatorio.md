# Relatório da etapa 4 — Fuga e resgate

**Status** Finalizada e testada no Chrome.

## Entrega

O [protótipo web](index.html) fecha o ciclo local de partida. Cinco geradores liberam dois portões. O assassino pode capturar um sobrevivente, carregá-lo e colocá-lo num dos dois ganchos. O outro sobrevivente pode resgatá-lo. Janela, pallet e visão de proximidade continuam disponíveis.

## Regras do protótipo

- A partida usa **dois sobreviventes** para testar o resgate. No papel de sobrevivente, **Q** alterna entre os que estão livres. Se o personagem controlado for capturado, o controle passa para o parceiro livre.
- Perto de um gerador, **E** inicia o reparo. Andar ou pressionar **E** novamente pausa a ação e mantém o progresso. O tempo inicial é de cerca de **1,8 segundo** por gerador.
- Depois do quinto reparo, **E** abre um portão. Pressione **E** novamente junto ao portão aberto para sair. A primeira fuga dá a vitória aos sobreviventes.
- Como assassino, use **E** perto de um sobrevivente para capturá-lo e **E** perto de um gancho livre para colocá-lo nele. O assassino vence se os dois sobreviventes estiverem no gancho ao mesmo tempo.
- Como sobrevivente, aproxime-se de um gancho ocupado e pressione **E** para resgatar. O botão **Reiniciar** refaz a partida e restaura os objetivos, as posições e o pallet.

## Verificação no navegador

| Cenário | Resultado |
| --- | --- |
| Alternar para o segundo sobrevivente, reparar e caminhar | O reparo iniciou com E e pausou com o movimento, mantendo o progresso. |
| Testar os cinco geradores e os dois portões | Os portões permaneceram trancados antes de completar a meta. Depois do quinto reparo, os dois abriram individualmente. Sair pelo portão encerrou a partida com vitória dos sobreviventes. |
| Esperar uma captura com o perseguidor ativo e executar um resgate | O assassino levou o primeiro sobrevivente ao gancho, o controle passou ao segundo e o resgate liberou o parceiro. |
| Controlar o assassino e concluir duas capturas | Os sobreviventes foram levados a ganchos separados e a partida terminou com vitória do assassino. |
| Verificar colisão, reinício e abertura local | O pallet derrubado bloqueou a captura através da passagem. Reiniciar restaurou os estados. O HTML abriu sem requisições externas nem erros de JavaScript. |

O teste de fuga isolou os objetivos com o perseguidor pausado e posições controladas. O teste de captura e resgate rodou com a perseguição ativa. A próxima etapa do [roadmap](../../docs/Roadmap.md) é a partida local com bots simples, com a formação inicial de quatro sobreviventes.

## Captura do protótipo em execução

![Cinco geradores ligados e os dois portões abertos, com o sobrevivente junto à saída.](print-etapa-4.png)
