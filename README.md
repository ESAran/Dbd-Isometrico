# DBD Isométrico

Um assassino persegue até quatro sobreviventes no Pátio da Fundição. Jogue sozinho com bots ou reúna até cinco pessoas na mesma rede, combinando computadores e celulares.

| Quero jogar… | Por onde começo |
| --- | --- |
| Sozinho ou em treinamento | Abra [index.html](index.html) no navegador do computador. |
| Com amigos, como anfitrião | Execute `npm run dev` na raiz do projeto. [Ver passo a passo](#criar-a-sala-no-computador). |
| Como convidado | Conecte-se à rede do anfitrião e escaneie o QR Code do lobby. |

Se você baixou um ZIP, **extraia a pasta inteira** antes de abrir o jogo. A raiz do projeto é a pasta que contém `package.json`, `index.html` e este README. Mantenha as subpastas no lugar.

## Como jogar

### Solo e treinamento

1. Abra `index.html` e selecione **Jogar sozinho** para disputar uma partida com bots. Escolha **Treinamento** para explorar o mapa e praticar o uso de obstáculos sem iniciar a rodada.
2. A partida solo começa como sobrevivente. Para jogar do outro lado, selecione **Assassino** no topo da tela e clique em **Iniciar partida**. Mudar de papel durante uma partida solo reinicia a rodada.
3. Em **Configurações**, ajuste o som e os controles de toque. O modo solo funciona offline e dispensa o servidor.

### Multiplayer local

#### Criar a sala no computador

**Preparação no computador do anfitrião**

1. Instale o [Node.js](https://nodejs.org/) com o npm. Use uma versão LTS do Node.js a partir da 20. Quem entra como convidado precisa apenas do navegador.
2. Abra um terminal na pasta que contém `package.json`. No Windows, abra essa pasta no Explorador de Arquivos, digite `cmd` na barra de endereço e pressione Enter.
3. Confira se os dois comandos abaixo mostram as versões instaladas.

   ```sh
   node --version
   npm --version
   ```

   Se algum comando não for reconhecido, confira a instalação e abra um novo terminal. As bibliotecas do jogo já estão em `vendor/`. Você pode pular `npm install` e jogar sem internet.

**A cada sessão**

1. Conecte o computador e os convidados à mesma rede privada. O computador pode usar cabo e os celulares podem usar o Wi-Fi do mesmo roteador.
2. Na raiz do projeto, inicie o servidor.

   ```sh
   npm run dev
   ```

3. Quando o terminal mostrar **Computador** e **Convites**, abra [http://localhost:8080](http://localhost:8080) no navegador do anfitrião. Digite seu apelido e clique em **Multiplayer local**. A primeira pessoa a entrar recebe a estrela de líder.
4. Mostre o QR Code do lobby ou use **Copiar endereço**. O endereço de **Convites** no terminal também funciona. Se aparecerem vários endereços, selecione no lobby o IP da conexão com o roteador.
5. Mantenha o terminal aberto durante as partidas. Para encerrar a sala, pressione **Ctrl+C** nele.

`npm start` também inicia o servidor. Use apenas um dos dois comandos por vez.

#### Entrar pelo celular ou por outro computador

1. Conecte-se ao mesmo Wi-Fi do anfitrião. No celular, escaneie o QR Code com a câmera e abra o link. Também é possível colar o endereço compartilhado no navegador.
2. Digite seu apelido e toque em **Entrar na sala**. Os convidados só precisam do navegador.
3. Escolha uma vaga de sobrevivente ou de assassino. Para liberar a sua vaga, selecione outra disponível.

#### Iniciar a partida e pedir revanche

- O líder pode abrir **Configurações da partida** para ajustar vagas, quantidade de geradores, tempos de interação, velocidade, visão e sorteio do assassino. Alterar uma regra cancela as confirmações anteriores.
- Por padrão, bots ocupam as vagas livres. Com o preenchimento desativado, é preciso ter pelo menos uma pessoa de cada lado.
- Todos, inclusive o líder, devem clicar em **Estou pronto**. O líder então seleciona **Iniciar partida**.
- Quem escapar pode assistir aos sobreviventes livres. Use **Próximo** para alternar entre eles quando houver mais de um.
- Ao final, o líder pode escolher **Revanche** ou **Voltar ao lobby**. Para revezar o papel de assassino, ative a alternância antes da partida.

### Objetivos e regras

**Sobrevivente.** Aproxime-se de um gerador e interaja para repará-lo. Outros sobreviventes podem ajudar. Com a configuração padrão, reparem os cinco geradores para liberar os dois portões. Abra um portão e interaja novamente para fugir. Se um aliado estiver no gancho, aproxime-se para resgatá-lo.

**Assassino.** Persiga um sobrevivente e interaja quando aparecer a opção de captura. Leve a vítima a um gancho livre e interaja novamente. Use o som dos geradores para localizar áreas de atividade.

**Perseguição.** O olhar é independente do movimento. Ambos os lados podem pular janelas. Sobreviventes podem derrubar e saltar pallets. O assassino pode quebrá-los ou procurar outro caminho. O batimento cardíaco avisa o sobrevivente quando o assassino está próximo.

**Fim da rodada.** A primeira fuga mantém a partida em andamento. Quando ninguém está livre ou sendo carregado, os sobreviventes que continuam nos ganchos são eliminados. O placar mostra fugas, eliminações e a contribuição de cada sobrevivente.

### Controles

| Ação | Teclado e mouse | Celular |
| --- | --- | --- |
| Andar | WASD ou setas | Joystick esquerdo |
| Correr | Segure Shift ao andar | Leve o joystick esquerdo até a borda |
| Olhar | Mova o mouse | Joystick direito |
| Interagir ou pausar uma ação | E | Botão contextual, como **Reparar**, **Pular** ou **Pausar** |
| Trocar de sobrevivente livre no solo | Q | **Trocar** |

No celular, experimente a tela horizontal. Para correr olhando para trás, mova os dois joysticks em direções opostas. No multiplayer, cada pessoa controla o próprio personagem.

### Solução de problemas

| Problema | O que verificar |
| --- | --- |
| O celular não abre o convite | Use o endereço do QR Code. No celular, `localhost` aponta para o próprio aparelho. Confira se a rede de convidados isola dispositivos e se o firewall permite Node.js na rede privada. |
| O menu pede para iniciar o servidor | Abrir o HTML diretamente serve para solo e treinamento. Para multiplayer, entre pelo endereço do servidor. |
| O botão de iniciar está desabilitado | Confira as confirmações de todos e se alguém está reconectando. |
| A conexão caiu | Mantenha a mesma aba aberta. Um bot assume temporariamente e a vaga fica reservada por até 30 segundos após a detecção da queda. Sair pelo botão libera a vaga. |
| A porta 8080 está ocupada | Verifique se outra janela já está executando o servidor. Se estiver, use a sala existente ou encerre essa instância antes de abrir outra. |

A sala local usa uma rede de confiança, sem senha ou criptografia. Evite redes públicas e não exponha a porta do servidor à internet.

## Estrutura do projeto

| Caminho | Conteúdo |
| --- | --- |
| `index.html` e `package.json` | Entrada do jogo e comandos npm |
| `src/game/` | Simulação, regras, bots, renderização e controles |
| `src/client/` | Menu, lobby, comunicação do navegador e estilos |
| `src/server/` | Servidor HTTP e WebSocket, convites e gerenciamento da sala |
| `tests/` | Testes de rede e simulações de partida |
| `vendor/` | Bibliotecas WebSocket e QR Code com suas licenças |
| `docs/` | Planejamento, decisões de design, imagens e relatório atual |
| `archive/` | Protótipos das etapas 1 a 7 e estudo de mapa, com os registros de cada versão |

## Testes

Na raiz, execute o teste de integração com Node.js. Ele inicia uma sala temporária na porta 18081 e a encerra ao terminar.

```sh
npm test
```

O teste verifica os arquivos entregues pelo servidor, o QR Code, o limite de jogadores, as permissões do líder, os reparos, a reconexão, a revanche e o fim da partida. O teste com celulares físicos continua necessário para avaliar a câmera e a latência do Wi-Fi.

[Ideias de design](docs/design/Ideias.md) · [Roadmap](docs/Roadmap.md) · [Mapa e rotas](archive/mapa-4x4/Mapa.md) · [Relatório do multiplayer](docs/reports/etapa-8.md)
