# Etapa 8 — Multiplayer local

Abra [Jogar em rede.cmd](../../Jogar%20em%20rede.cmd) na raiz do projeto no Windows com Node.js 20 ou superior. O computador executa o servidor e abre o navegador. Em outros sistemas, execute `node src/server/servidor.cjs` na raiz do projeto e abra http://localhost:8080. Não é preciso executar npm ou instalar programas nos celulares.

## Entrar na sala

1. No computador, digite um apelido e escolha **Multiplayer local**. A primeira pessoa a entrar lidera a sala.
2. Conecte os demais dispositivos à mesma rede. Use a câmera para ler o QR Code, abra o convite e toque em **Entrar na sala**. Se houver vários endereços, selecione o IP da conexão com o roteador. O QR Code acompanha a seleção.
3. Clique numa vaga para ocupá-la. Se o assassino já estiver ocupado, seu jogador pode liberar a vaga passando a uma posição livre. A estrela identifica o líder.
4. O líder pode ajustar a partida. Trocar um parâmetro cancela as confirmações anteriores. Para reduzir o número de vagas, libere primeiro as posições finais. Desativar o preenchimento com bots exige pelo menos um humano por lado.
5. Cada participante confirma **Estou pronto**. O líder inicia a partida e pode voltar ao lobby. Após o resultado, pode pedir revanche mantendo os jogadores na sala.
6. Mantenha o computador ligado e a janela do servidor aberta. Ctrl+C encerra a sala.

## Regras e funcionamento

O servidor mantém uma única sala em memória. Ele processa comandos e colisões, atualiza bots e envia estados por WebSocket cerca de 30 vezes por segundo. A interface suaviza os movimentos. Cada cliente desenha sua visão e reproduz o áudio. A tela de resultados calcula a participação nos reparos a partir do progresso real, dividido entre os participantes de cada reparo.

Quem escapar pode acompanhar os sobreviventes livres e alternar entre eles. Em desconexões detectadas, um bot assume e o servidor reserva o personagem por até 30 segundos. A reconexão usa a mesma aba e o mesmo endereço. Sair pelo botão libera a vaga. Se o líder desconectar, outro participante conectado pode administrar a sala. Novos jogadores entram no lobby. Não há persistência após o encerramento do servidor.

Use somente em rede privada de confiança. O QR Code contém um endereço local. A conexão não usa senha nem criptografia, e o estado completo é enviado aos clientes. Não exponha a porta 8080 à internet. Caso um aparelho não consiga entrar, verifique a rede de convidados, o isolamento entre dispositivos e a permissão do Node.js para redes privadas no firewall.

## Verificação

Rode `node tests/rede.test.cjs` na raiz. Os testes usam uma sala temporária na porta 18081, cinco clientes WebSocket e simulações de partida. Cobrem a resposta SVG do QR, limite de vagas, permissões, prontidão, reparos simultâneos, pausa, reconexão, sucessão de liderança, resultados, revanche e retorno ao lobby. No Chrome, duas abas testaram a entrada, um reparo pelo cliente com toque emulado e o retorno ao lobby. O modo solo também abriu pelo arquivo local.

Pendente de teste presencial com celulares físicos, leitura pela câmera, Wi-Fi real e cinco pessoas. A publicação no site permanece independente desta versão.

## Componentes incluídos

- ws 8.23.4, licença MIT em vendor/ws/LICENSE.
- qrcode-generator 2.0.4, de Kazuhiko Arase, licença MIT em vendor/qr/LICENSE.

