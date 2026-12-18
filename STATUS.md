# Pool v0.1.0 · 18/12/2026
Repo novo BPsBEAST/buedaedgy-poolgame, main. Referências: OS AGENTS.md, START_HERE, GAME_CONTRACT, GAME_UI_STANDARD, DESIGN_SYSTEM, MOTION_SYSTEM, os.css, Wordle e Damas.
- Interface original Obsidian Sapphire com mesa procedimental de madeira escura, feltro verde, esferas numeradas e riscadas, caçapas com relevo, sombras, taco, guia de contacto e linha auxiliar, força e ajuste fino. Orientação automática da mesa, som opcional.
- Física 2D determinística (passo de 1/240s, contacto entre bolas, restituição, atrito, tabelas, caçapas, replay interpolado), não física real calibrada. Local 1v1 e IA de 3 níveis (nível avançado simula candidatos em worker). Regras da casa documentadas; bola na mão, grupos, bola 8 em caçapa indicada.
- Cliente online e motor de sala autoritativo de referência; serviço Supabase e integração com OS pendentes. Replay em vez de transmitir frames; bloqueio temporário de ações após a tacada.
- Testes: node --check; rack, colisões/caçapas, repetibilidade das simulações, mira, faltas/colocação, grupos, vitória e derrota com bola 8, IA, autorizações/revisão/replay online e simulação de 28 ações. Passaram.
- Chromium local indisponível: layout, touch, áudio, desempenho em dispositivo físico, multiplayer real e equilíbrio da física/IA ainda não verificados. Próxima ação: validação visual e de jogabilidade com Pinto; ajustar física se necessário; integrar serviço com segurança após aprovação. OS intacto, Pages não configurado. Faltam spin e torneios.

## Melhorias visuais — rotação e caçapas
- Rotação esférica visual por quaterniões (distância/raio, eixo perpendicular à trajetória), medallhões e riscas projetados na esfera, reflexos fixos; orientação preservada entre tacadas. Ponto discreto na branca para tornar o movimento legível. Sprites pequenos em cache, sem WebGL nem dependências.
- Animação de caçapa em duas fases: aproximação ao centro e queda acelerada sob o rebordo, com redução de tamanho, escurecimento e desaparecimento tardio. Replay prolongado até ao fim da queda, margem de bloqueio online correspondente; regras e motor físico intactos.
- Mantida a interface landscape existente. Testes automatizados de continuidade, rotação e queda; validação em iPhone físico pendente.

## Correções landscape — cabeçalho e força
- Fundo contínuo no documento, área da partida e cabeçalho, com cor do Chrome/Safari alinhada. Layout de jogo sem transformação de entrada.
- Barra de força com captura de pointer, fallback touch não passivo para WebKit, clique direto e suporte ao input nativo/teclado. Controlos à frente do Canvas e painel sem scroll; compactação segundo altura visível medida.
- Testes de coordenadas, eventos táteis, estado desativado e viewport. Validação num iPhone físico ainda pendente.

## Correção de hit-testing horizontal
- Removido o posicionamento fixo do main, a compensação manual de offset do visualViewport e o segundo ajuste de posição/tamanho do canvas. O jogo ocupa uma única grelha no fluxo normal; a altura visível apenas limita o tamanho. Sem transformações dos botões durante toque horizontal.
- Conversão de apontar usa o retângulo real e proporção exata do backing store do canvas, sem misturar coordenadas do ecrã/viewport. Retrato e motor de jogo mantidos.
- Testes de coordenadas fracionárias, offsets Safari e dimensões; validação WebKit em dispositivo físico pendente.

## Cabeçalho e opções landscape
- Cabeçalho buedaedgy restaurado em linha compacta de 32px, no fluxo normal; área de jogo com linhas explícitas de grid e limite svh/dvh para reservar espaço ao cabeçalho, aos controlos e à zona inferior do ecrã.
- Opções horizontais passam a painel lateral no fluxo, sem diálogo nativo/overlay para o menu. X é botão normal; regras e histórico mantêm diálogo sem transformações de entrada no landscape.
- Física, replay e slider de força mantidos. Testes automatizados executados; confirmação visual iPhone pendente.
