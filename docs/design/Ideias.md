# Ideias do projeto DBD Isométrico

## Proposta

Jogo web de perseguição assimétrica inspirado em Dead by Daylight. A câmera isométrica mostra um cenário 2D de um único piso, com visibilidade limitada pelo olhar do personagem, como em Project Zomboid.

## Decisões do MVP

**Partida**. O primeiro protótipo roda localmente no navegador, com bots simples para testar as mecânicas. A configuração inicial tem um assassino e quatro sobreviventes com as mesmas habilidades.

**Controles**. O primeiro teste usa o mouse para orientar o olhar. O campo de visão acompanha a mira enquanto o personagem pode se mover em outra direção.

**Visibilidade**. Fora do campo de visão, a cena escurece. Paredes e outras estruturas continuam legíveis, mas os personagens ficam ocultos. A regra vale para os dois lados, com um campo de visão maior para o assassino.

**Som**. Sem minimapa. Para o assassino, testar um alcance maior para ouvir geradores e um efeito visual difuso que indica a direção aproximada do som, sem marcar a origem exata. O sobrevivente ouve o próprio batimento quando o assassino está perto, sem indicação de direção.

**Fuga e resgate**. Consertar cinco geradores habilita dois portões de saída. O assassino pode capturar um sobrevivente e colocá-lo num gancho. Os outros sobreviventes podem resgatá-lo.

**Perseguição**. Janelas dão atalhos aos dois papéis. O sobrevivente derruba o pallet entre paredes para fechar a passagem e pode saltá-lo. O assassino escolhe entre quebrar o pallet e liberar a passagem ou procurar um desvio. O mapa de teste fica em um único piso.

## Mapa de teste

O [Pátio da Fundição](../../archive/mapa-4x4/Mapa.md) começa como uma grade de **4 × 4 setores**. Cada setor mede 12 × 9 unidades, o tamanho do pátio anterior. A área jogável tem 48 × 36 unidades em um único piso. O layout tem um galpão central, uma cabana com janela e pallet, coberturas espalhadas e dois portões em lados opostos do perímetro.

O tamanho é provisório e pode mudar depois de medir travessias e perseguições. Os objetivos e obstáculos têm posições fixas nesta rodada. Mais adiante podemos experimentar distribuição aleatória de geradores, ganchos, pallets e portões, preservando conexões e alternativas de percurso.

Vamos testar o mapa antes de implementar os bots da etapa 5.

## Testes e pontos em aberto

**Mira e borda da tela**. Testar sair da área do jogo e voltar. Uma opção é manter a última direção do olhar até o cursor retornar. Testar também correr em direção à câmera enquanto se olha para trás.

**Calibragem da partida**. Começar com quatro sobreviventes e cinco geradores. Ajustar essas quantidades ao tamanho do mapa e testar reparos mais curtos, sem fixar uma duração por enquanto.

**Regras a definir**. Definir como as paredes bloqueiam a visão, como cada lado usa janelas e pallets, como se abre cada portão e o que conta como vitória para cada lado.
