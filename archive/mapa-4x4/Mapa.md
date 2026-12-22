# Pátio da Fundição — estudo de mapa 4 × 4

O protótipo usa **16 setores de 12 × 9 unidades**, com dimensões totais de **48 × 36**. Cada setor tem a área do pátio anterior. A circulação acontece em um único piso e a câmera acompanha o personagem mantendo o ângulo isométrico.

![Planta revisada do Pátio da Fundição. Seis janelas em ciano e quatro pallets em âmbar, com ampliações das quatro áreas de perseguição.](planta-mapa-4x4.png)

## Organização dos setores

| Setor | 1 · Oeste | 2 | 3 | 4 · Leste |
| --- | --- | --- | --- | --- |
| A · Norte | Ruínas e gerador | Pátio de pedra | Passagem norte e gerador | Máquinas |
| B | Portão oeste e cobertura | Entrada oeste do galpão | Galpão e gerador central | Pilhas e desvios |
| C | Ruínas baixas | Saída e aproximação do galpão | Corredor sul com pallet | Portão leste |
| D · Sul | Cabana e gerador externo | Saída da cabana e área de carga | Clareira de passagem | Chapas e gerador |

- **Galpão central — PL1 e janelas J1/J2.** O pallet cobre toda a porta sul. As janelas leste e sul cortam caminho. As entradas norte e oeste continuam como rotas externas.
- **Cabana sudoeste — PL2 e janela J3.** O pallet fecha a saída sul entre os batentes. A janela oeste e a porta norte oferecem saídas alternativas.
- **Máquinas — PL3 e janela J4.** O pallet atravessa a brecha na parede sul. A janela oeste oferece um atalho e as pontas da parede permitem contornar a passagem.
- **Ruínas — PL4 e janela J5.** O pallet fecha uma passagem leste–oeste. A janela na parede sul e o contorno pela ponta oferecem caminhos diferentes. A janela J6 fica na área das chapas, no sudeste.
- **Portões.** Duas saídas em lados opostos do perímetro. Cada uma tem um painel próprio. Após os cinco reparos, **E** abre o portão junto ao painel e **E** novamente conclui a fuga.
- **Distribuição.** Cinco geradores se espalham entre o galpão e o perímetro. Seis ganchos reduzem o deslocamento para levar alguém a um gancho nessa escala inicial.

## Inspiração e decisões de teste

Coal Tower, do cenário MacMillan Estate, serviu de referência para o marco industrial central. A revisão se baseia na lógica de perseguição do tutorial de DBD. A janela vira atalho e o pallet derrubado cria uma barreira física. O sobrevivente pode saltá-lo. O assassino pode quebrá-lo ou contornar o obstáculo. [Gameplay de Dead by Daylight — Behaviour Interactive](https://deadbydaylight.com/game/?category=survivor) · [Tutorial do jogo — Dead by Daylight Wiki](https://deadbydaylight.wiki.gg/wiki/In-Game_Tutorial)

No protótipo, use **E** perto da passagem. O sobrevivente derruba ou salta um pallet. O assassino quebra o pallet caído em **1,15 segundo**, valor provisório de teste. Os dois papéis saltam janelas, com tempos diferentes. No **Treino livre**, trocar de papel preserva a posição e os pallets para testar os dois lados do mesmo obstáculo.

O **4 × 4 é provisório**. O primeiro teste serve para medir o tempo de travessia, a distribuição dos objetivos e a utilidade dos desvios. A distribuição inicial é fixa. Mais adiante podemos variar a posição dos geradores, ganchos, pallets ou portões e experimentar outros tamanhos.

## Verificação

No Chrome, testei o salto das seis janelas e, em cada um dos quatro pallets, a passagem em pé, o bloqueio de ponta a ponta após a queda, o salto do sobrevivente, a quebra pelo assassino e a reabertura. Testei também o perseguidor de teste quebrando um pallet e retomando a perseguição. Os 16 setores, os cinco geradores, os dois portões e os seis ganchos continuam acessíveis com todos os pallets derrubados.

O [protótipo local](index.html) mantém a partida de teste da etapa 4. A validação do tamanho e das rotas vem antes dos bots da [etapa 5](../../docs/Roadmap.md).
