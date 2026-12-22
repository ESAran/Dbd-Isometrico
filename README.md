# DBD Isométrico

Jogo de perseguição no navegador para **1 a 5 pessoas**. No Pátio da Fundição, um assassino enfrenta até quatro sobreviventes. Computadores e celulares podem jogar juntos na mesma rede local. Bots completam as vagas por padrão.

| Quero… | Como começar |
| --- | --- |
| Jogar sozinho ou treinar | Baixe o projeto, extraia o ZIP e abra `index.html` no navegador. |
| Criar uma sala | Execute `python servidor.py`, abra [localhost:8080](http://localhost:8080) e escolha **Multiplayer local**. [Ver passo a passo](#criar-a-sala-com-python). |
| Entrar como convidado | Conecte-se à rede do anfitrião e abra o QR Code ou link de convite. Não precisa baixar o projeto. |

## Como jogar

### Baixar o jogo

Para jogar sozinho ou hospedar uma sala, baixe o ZIP pelo [GitHub](https://github.com/ESAran/Dbd-Isometrico/archive/refs/heads/main.zip) ou pelo [GitLab](https://gitlab.com/jogos9564952/dbd-isometrico/-/archive/main/dbd-isometrico-main.zip). **Extraia a pasta inteira** e mantenha as subpastas juntas. A raiz do projeto é a pasta que contém `index.html`, `servidor.py` e `README.md`. Se o arquivo `servidor.py` estiver ausente, essa cópia é anterior ao modo Python.

Se preferir usar Git, escolha um dos comandos abaixo e execute-o na pasta onde quer guardar o jogo.

**GitHub**

```sh
git clone https://github.com/ESAran/Dbd-Isometrico.git "dbd isométrico"
```

**GitLab**

```sh
git clone https://gitlab.com/jogos9564952/dbd-isometrico.git "dbd isométrico"
```

Depois de clonar, entre na pasta com `cd "dbd isométrico"`.

### Solo e treinamento

Abra o arquivo `index.html` da pasta local. O modo solo funciona offline, sem Node.js.

- **Jogar sozinho** inicia uma partida com bots. Na primeira partida, você começa como sobrevivente.
- **Treinamento** permite explorar o mapa e praticar com janelas e pallets. Para começar uma partida como assassino, selecione **Assassino** no topo e clique em **Iniciar partida**. Trocar de papel durante uma rodada solo reinicia o cenário.
- **Configurações** permite ajustar o som e os controles de toque.

### Multiplayer local

#### Criar a sala com Python

**Só o computador anfitrião precisa do Python 3.9 ou superior.** O servidor usa a biblioteca padrão. Não é preciso instalar Node.js, npm ou pacotes com pip. Quem recebe o convite precisa apenas de um navegador atualizado.

1. Conecte os dispositivos à mesma rede privada. O computador pode usar cabo e os celulares podem usar o Wi-Fi do mesmo roteador. Em rede corporativa, só hospede a sala com autorização da instituição e se a comunicação entre dispositivos for permitida.
2. Abra um terminal na pasta que contém `servidor.py` e `index.html`. No Windows, abra essa pasta no Explorador de Arquivos, digite `cmd` na barra de endereço e pressione Enter.
3. Confira a versão e inicie o servidor.

   ```sh
   python --version
   python servidor.py
   ```

   Se a instalação usa outro nome para o Python 3, tente `py -3 servidor.py` no Windows ou `python3 servidor.py` no macOS ou Linux.

4. No computador que iniciou o servidor, abra **[http://localhost:8080](http://localhost:8080)**. Digite seu apelido e clique em **Multiplayer local**. Entre primeiro pelo endereço local para ativar a sala.
5. Mostre o QR Code do lobby ou use **Copiar endereço**. Você também pode enviar o link completo exibido em **Convites** no terminal. Se houver vários endereços, selecione no lobby o IP da conexão que vocês compartilham.

Exemplo de saída do terminal (o IP varia conforme a rede):

```text
Computador http://localhost:8080
Convites http://192.168.1.42:8080/sala
```

**Mantenha o terminal e a aba do anfitrião abertos.** O Python entrega os arquivos e transmite os comandos pela rede. A aba local executa as regras, a movimentação e os bots em segundo plano. Mantenha essa aba em primeiro plano para evitar pausas do navegador. Fechar ou recarregar a aba do anfitrião interrompe a partida de todos. Para jogar outra rodada, use **Revanche** ou **Voltar ao lobby**. Para desligar o servidor, pressione **Ctrl+C** no terminal.

#### Alternativa com Node.js

Se preferir que a simulação rode no servidor em vez de depender da aba do anfitrião, use [Node.js](https://nodejs.org/) 20 ou superior com npm. As bibliotecas necessárias já estão em `vendor/`. Na raiz, execute:

```sh
npm run dev
```

`npm start` é equivalente. Abra [localhost:8080](http://localhost:8080) e entre em **Multiplayer local**. O convite e os controles são os mesmos. Escolha **apenas um servidor por vez**, pois ambos usam a porta 8080 por padrão.

#### Entrar pelo celular ou por outro computador

1. Conecte-se à mesma rede do anfitrião. Escaneie o QR Code ou abra o endereço de **Convites** no navegador. O link termina em `/sala`. Use o endereço compartilhado pelo anfitrião, pois `localhost` aponta para o seu próprio dispositivo.
2. Digite seu apelido e toque em **Entrar na sala**. O jogo atribui uma vaga automaticamente. Para mudar de papel, toque em **Ocupar vaga** na posição desejada.
3. Se a rodada já começou, aguarde o retorno ao lobby. Para voltar após uma queda de conexão, mantenha a mesma aba aberta.

#### Iniciar a partida e pedir revanche

- A primeira pessoa a entrar recebe a estrela de líder. Em **Configurações da partida**, o líder pode ajustar as vagas, os geradores, os tempos de interação, a velocidade, a visão e o sorteio do assassino. Alterar uma regra cancela as confirmações de todos.
- Com os bots desativados, é preciso ter pelo menos um jogador de cada lado. Para uma partida em dupla, um pode ocupar a vaga de assassino e o outro uma de sobrevivente.
- Todos, inclusive o líder, devem confirmar **Estou pronto**. O líder então seleciona **Iniciar partida**.
- Quem escapar pode assistir aos sobreviventes livres. Use **Próximo** para alternar entre eles quando houver mais de um.
- Após a rodada, o líder pode escolher **Revanche** ou **Voltar ao lobby**. Para revezar o papel de assassino, ative a alternância antes da partida.

A sala funciona sem internet em uma rede local de confiança. Não há senha nem criptografia. Evite redes públicas e não exponha a porta do servidor à internet.

### Objetivos e regras

**Sobrevivente.** Aproxime-se de um gerador e interaja para repará-lo. Outros sobreviventes podem ajudar. Com a configuração padrão, reparem os cinco geradores para liberar os dois portões. Abra um portão e interaja novamente para fugir. Se um aliado estiver no gancho, aproxime-se para resgatá-lo.

**Assassino.** Persiga um sobrevivente e interaja quando aparecer a opção de captura. Leve a vítima a um gancho livre e interaja novamente. Use o som dos geradores para localizar áreas de atividade.

**Perseguição.** O olhar é independente do movimento. Ambos os lados podem pular janelas. Sobreviventes podem derrubar e saltar pallets. O assassino pode quebrá-los ou procurar outro caminho. O batimento cardíaco avisa o sobrevivente quando o assassino está próximo.

**Fim da rodada.** A partida continua enquanto houver alguém livre ou sendo carregado. Quando não houver mais ninguém nessas condições, quem ficou nos ganchos é eliminado. No multiplayer, o placar mostra o resultado de cada sobrevivente, seus resgates e sua participação no total de reparos.

### Controles

| Ação | Teclado e mouse | Celular |
| --- | --- | --- |
| Andar | WASD ou setas | Joystick esquerdo |
| Correr | Segure Shift ao andar | Leve o joystick esquerdo até a borda |
| Olhar | Mova o mouse | Joystick direito |
| Interagir ou pausar uma ação | **Espaço** | Botão contextual, como **Reparar**, **Pular** ou **Pausar** |
| Trocar de sobrevivente livre no solo | Q | **Trocar** |

No celular, experimente a tela horizontal. Para correr olhando para trás, mova os dois joysticks em direções opostas. No multiplayer, cada pessoa controla o próprio personagem.

### Solução de problemas

| Problema | O que verificar |
| --- | --- |
| O terminal não reconhece `python` | Confira se o Python 3 está disponível com `py -3 --version` ou `python3 --version`. Use o mesmo comando antes de `servidor.py`. |
| A tela pede para o anfitrião entrar primeiro | No computador do servidor Python, abra `http://localhost:8080` e clique em **Multiplayer local** antes de abrir o convite no outro aparelho. |
| Aparece “Sem IPv4 de rede privada detectado” | Confira a conexão à rede local e reinicie o servidor. Enquanto só houver endereço de loopback, os testes ficam restritos ao mesmo computador. |
| O terminal não reconhece `node` ou `npm` | Confira a instalação do Node.js com npm e reabra o terminal. |
| O npm não encontra `package.json` | Abra o terminal na pasta extraída que contém esse arquivo. |
| O celular não abre o convite | Use o endereço do QR Code. No celular, `localhost` aponta para o próprio aparelho. Confira se os dispositivos podem se comunicar e se o servidor escolhido (Python ou Node.js) está autorizado na rede privada. |
| O menu pede para iniciar o servidor | Abrir o HTML diretamente serve para solo e treinamento. Para multiplayer, entre pelo endereço do servidor. |
| O botão de iniciar está desabilitado | Confira as confirmações de todos e se alguém está reconectando. |
| A conexão de um convidado caiu | Mantenha a mesma aba aberta. Um bot assume temporariamente e a vaga fica reservada por até 30 segundos após a detecção da queda. Sair pelo botão libera a vaga. |
| A porta 8080 está ocupada | Verifique se outra janela já está executando o servidor. Se estiver, use a sala existente ou encerre essa instância antes de abrir outra. |

## Estrutura do projeto

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Entrada do jogo |
| `servidor.py` | Servidor local em Python e transmissão de mensagens por HTTP |
| `package.json` | Comandos opcionais para Node.js |
| `src/game/` | Simulação, regras, bots, renderização e controles |
| `src/client/` | Menu, lobby, comunicação do navegador e estilos |
| `src/server/` | Regras compartilhadas da sala, simulação no navegador e servidor Node.js com WebSocket |
| `tests/` | Testes de rede e simulações de partida |
| `vendor/` | Bibliotecas WebSocket e QR Code com suas licenças |
| `docs/` | Planejamento, decisões de design e relatório atual |
| `archive/` | Protótipos das etapas 1 a 7 e estudo de mapa, com os registros de cada versão |

## Testes

Para verificar o transporte Python sem instalar pacotes, execute na raiz:

```sh
python -B -m unittest discover -s tests -v
```

Para testar o jogo de ponta a ponta, inicie `python servidor.py`, entre no lobby pelo localhost e abra o convite em outro aparelho. Confira se os dois apelidos aparecem, confirmem **Estou pronto** e iniciem a partida. Ao reparar um gerador, confira se o contador de geradores aumenta para os dois ao concluir o reparo.

Para verificar a alternativa Node.js e as regras compartilhadas, execute o teste de integração com npm. Ele inicia uma sala temporária na porta 18081 e a encerra ao terminar.

```sh
npm test
```

O teste verifica os arquivos entregues pelo servidor, o QR Code, o limite de jogadores, as permissões do líder, os reparos, a reconexão, a revanche e o fim da partida. O teste com celulares físicos continua necessário para avaliar a câmera e a latência do Wi-Fi.

[Ideias de design](docs/design/Ideias.md) · [Roadmap](docs/Roadmap.md) · [Mapa e rotas](archive/mapa-4x4/Mapa.md) · [Relatório do multiplayer](docs/reports/etapa-8.md)
