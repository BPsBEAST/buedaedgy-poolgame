# Pool v0.1.0 · 18/12/2026
Repo novo BPsBEAST/buedaedgy-poolgame, main. Referências: OS AGENTS.md, START_HERE, GAME_CONTRACT, GAME_UI_STANDARD, DESIGN_SYSTEM, MOTION_SYSTEM, os.css, Wordle e Damas.
- Interface original Obsidian Sapphire com mesa procedimental de madeira escura, feltro verde, esferas numeradas e riscadas, buracos com relevo, sombras, taco, guia de contacto e linha auxiliar, força e ajuste fino. Orientação automática da mesa, som opcional.
- Física 2D determinística (passo de 1/240s, contacto entre bolas, restituição, atrito, tabelas, buracos, replay interpolado), não física real calibrada. Local 1v1 e IA de 3 níveis (nível avançado simula candidatos em worker). Regras da casa documentadas; bola na mão, grupos, bola 8 em buraco indicada.
- Cliente online e motor de sala autoritativo de referência; serviço Supabase e integração com OS pendentes. Replay em vez de transmitir frames; bloqueio temporário de ações após a tacada.
- Testes: node --check; rack, colisões/buracos, repetibilidade das simulações, mira, faltas/colocação, grupos, vitória e derrota com bola 8, IA, autorizações/revisão/replay online e simulação de 28 ações. Passaram.
- Chromium local indisponível: layout, touch, áudio, desempenho em dispositivo físico, multiplayer real e equilíbrio da física/IA ainda não verificados. Próxima ação: validação visual e de jogabilidade com Pinto; ajustar física se necessário; integrar serviço com segurança após aprovação. OS intacto, Pages não configurado. Faltam spin e torneios.

## v0.1.1 — Português de Portugal
Terminologia de bilhar em PT-PT: Dar tacada, embolsar, buraco; interface, regras, mensagens e testes atualizados. Sem alterações à física ou ao OS.

## v0.1.2 — Modo horizontal móvel
Layout exclusivo para ecrãs horizontais baixos: cabeçalho ocultado durante a partida, jogadores compactos no topo, mesa máxima à esquerda e força/mira/tacada/utilitários à direita. Botões, seleção de buraco e mensagens adaptados a alturas pequenas. CSS apenas; motor e JS intactos. Validação visual em dispositivo físico pendente.

## v0.1.3 — Ajuste horizontal e queda das bolas
Altura real do viewport visível, área da mesa isolada, controlos compactados e utilitários num único menu em modo horizontal. A bola agora desloca-se ao centro do buraco e encolhe/desvanece progressivamente por cerca de 220 ms, sem alterar a física. Eventos de bolas embolsadas são preservados na gravação. Testes do replay visual e motor em Node; validação em ecrã físico pendente.

## v0.1.4 — Ajuste após captura iPhone horizontal
A partida horizontal usa um contentor fixo no viewport visível (limites de innerHeight, clientHeight, visualViewport, e lado curto do ecrã). O Canvas é limitado também pelos limites visíveis reais, com 12 px de margem, incluindo ao rodar ou mudar barras do browser. Nenhuma alteração à física, às bolas ou à animação anterior. Testes geométricos em Node e regressão do motor/replay. Validação visual no equipamento do utilizador pendente.
