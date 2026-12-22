# Etapa 7 — Controles por toque e partida em rede local

[Como jogar](../../README.md) · [Abrir em modo solo](index.html)

![Partida em tela horizontal com os dois joysticks e o botão Reparar](preview.png)

## Controles

O jogo detecta telas sensíveis ao toque. A opção Toque alterna a interface manualmente. O joystick esquerdo acompanha a direção do movimento e ativa a corrida perto da borda. O direito permite olhar em qualquer direção durante o deslocamento. Ao soltar o direito, o olhar volta a acompanhar o movimento do joystick esquerdo. O botão de ação permite reparar, pausar, pular, derrubar ou quebrar pallets, capturar, pendurar, resgatar, abrir e fugir.

## Sala

O servidor Node.js usa HTTP na porta 8080. Mantém a simulação, valida as ações e envia o estado aos navegadores, que desenham a partida com câmera, visão e áudio individuais. As regras de velocidade e interação são compartilhadas. Cada pessoa ocupa uma vaga fixa durante a rodada. O botão de troca e a tecla Q ficam reservados ao modo solo. Os bots assumem vagas livres. O movimento para após 350 ms sem atualização e a vaga é liberada após 5 segundos. Recarregar a página pode atribuir outro personagem.

A sala é experimental e destinada a uma rede doméstica confiável. Não há autenticação, proteção contra trapaças ou hospedagem pública. O navegador recebe o estado completo da rodada. Se o celular não conectar, confira o endereço da rede local, o isolamento entre dispositivos no roteador e a permissão do servidor na rede privada do Windows.

## Verificação

No Chrome, duas páginas conectadas à mesma sala controlaram S1 por teclado e S2 por toque emulado. Foram conferidos movimento simultâneo, corrida olhando para trás, liberação dos controles, telas 390 × 844 e 844 × 390, reparo e pausa com progresso compartilhado. O modo solo abriu pelo arquivo local e a troca por toque selecionou S2.

Execute `node archive/etapa-7/rede.test.cjs` na raiz para testar a simulação com cinco vagas, bloqueio da sexta, controle do líder, reparos independentes, pausa, movimento do assassino e reinício.

Falta validar em aparelhos físicos, com latência real de Wi-Fi e em uma partida completa com cinco pessoas.
