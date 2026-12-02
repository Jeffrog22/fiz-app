# Changelog - Fiz! App

## [v3.10.5] - 2026-12-02
### Fix
- **Filtros multisseleção por coluna no grid de Alunos (Nível e Horário)**
  - `columnFilters` migrado de seleção única (`Record<string, string>`) para **multisseleção** (`Record<string, Set<string>>`) — um único mecanismo de filtro passa a valer para todas as colunas (o Horário já tinha multisseleção via `HorarioFiltroModal`, agora unificado)
  - Novo componente **`ColunaFiltroMulti`**: dropdown inline no header com checkboxes, "Selecionar todos (N)", "Limpar", contador no botão (ex.: `Nível (2)`) e aplicação **ao vivo** a cada marcação/desmarcação
  - `Nível` e `Horário` agora usam o dropdown multisseleção (`thFiltroMulti`); `Turma`, `Professor` e `Categoria` mantêm `<select>` único, adaptado ao novo tipo
  - Filtro em `processed` unificado: itera `columnFilters` com `vals.has(getFilterValue(a, col))` (antes: igualdade exata + bloco separado de horário)
  - Removidos `HorarioFiltroModal`, `ColunaFiltroMultiModal` (órfão) e os estados/auxiliares do modal de horário (`horariosSelecionados`, `modalHorarioAberto`, `selecaoHorarioRascunho`, `toggleRascunhoHorario`)
  - Helper `mudarFiltroColuna` apaga a chave quando a seleção fica vazia — `temFiltro` e "Limpar filtros" seguem corretos

## [v3.10.4] - 2026-12-02
### Fix
- **Duplo clique no aluno na página Alunos agora abre a aula correta do aluno** (não a primeira do dia)
  - O efeito que aplica o índice da turma da URL em `Chamadas.tsx` voltou cedo quando `aplicadoUrlRef` já tinha o valor, pulando a definição do índice e do aluno destacado — abria o índice 0/1 em vez da aula do aluno
  - Removida a guarda antecipada: o índice e `alunoDestacado` são sempre aplicados quando a turma da URL é encontrada
  - Removida a variável órfã `aplicadoUrlRef`

## [v3.10.3] - 2026-12-02
### Fix
- **Duplo clique no aluno na página Alunos leva à chamada correspondente** (`onDoubleClick` nativo na `<tr>`: navega para `/chamadas?turma=…&aluno=…`; clique único mantém a edição do modal; não navega em modos de seleção/alocação/rematrícula nem para visitante; aluno sem turma mostra toast)
- **Ícone do filtro trocado para `FilterX` (lucide-react)** no botão "Limpar filtros e ordenação"
- **Fix do scroll ao destacar aluno na chamada** (`DataGrid.tsx`: o `useEffect` do `alunoDestacado` agora depende também de `alunos`, re-executando quando as linhas carregam)

## [v3.10.2] - 2026-12-02
### Fix
- **Bloqueio de lotação removido da aplicação de lotes de transferência de nível** (a lotação será resolvida internamente pelo professor — novas transferências manuais ou aceite da lotação)
  - **Migration 037**: removido o bloco que marcava o item como `erro` com `Lotacao excedida na turma destino (X/Y)` quando a ocupação projetada da turma destino excedia a capacidade — o único erro de item restante é `conflito` (origem alterada desde a programação)
  - **Migration 039 (nova)**: reabilita os 3 itens já marcados `erro` por lotação (Kamilly `jefqs04→jeftq01`, Luisa `danqs04→jeftq07`, Mateus `danqs04→jeftq07`) — devolve os itens para `pendente` e os 3 lotes de `aplicado` para `programado`, permitindo reaplicá-los pela interface
  - Frontend inalterado: a projeção de lotação (⚠ na Visão geral e no modal) continua informativa; nenhum botão era desabilitado por lotação
  - **Re-executar as migrations 037 e 039 no Supabase SQL Editor** após o deploy; depois, reaplicar os 3 lotes e o lote da Laura (`dantq02`, lotação 9/8) em Transferência → Lotes pendentes
  - Teste de regressão invertido: `aplica mesmo com lotação excedida no destino (bloqueio removido)` (backend, mock da RPC atualizado)

## [v3.10.1] - 2026-12-02
### Fix
- **RPC `aplicar_transferencia_lote` sempre recusava o lote** (`Lote nao esta disponivel para aplicacao` mesmo com status `programado`)
  - Causa raiz: `EXECUTE ... INTO` **não altera** a variável `FOUND` (PostgreSQL, manual §41.5.5) — `FOUND` nasce `false` em toda chamada, então o `IF NOT FOUND` disparava incondicionalmente após o `UPDATE` dinâmico
  - O bug era mascarado pelo erro `column reference "status" is ambiguous` (que estourava antes); a migration 037 v3.10.0 corrigiu a ambiguidade e revelou esta segunda falha
  - Correção: ler o resultado via `GET DIAGNOSTICS v_rows_affected = ROW_COUNT` (mecanismo documentado que funciona com `EXECUTE`) e checar `= 0`
  - **Re-executar a migration 037 no Supabase SQL Editor** para o fix valer em produção

## [v3.10.0] - 2026-12-02
### Feat
- **Transferência de nível: correção de itens desatualizados no app**
  - Novo endpoint `POST /transferencias-nivel/lotes/:id/itens/:alunoId/atualizar-origem`: atualiza a origem de um item pendente para a turma vigente do aluno (período de matrícula aberto), com validações de lote ativo, item pendente, aluno ativo e bloqueio quando o aluno já está na turma de destino (orienta a retirada)
  - Grid de itens do lote ganha **badges de divergência**: Excluído, Já no destino, Sem turma, Origem divergente (com a turma atual ao lado da origem programada)
  - Botão 🔄 **Atualizar origem** nos itens com origem divergente (oculto no Modo Visitante); ao atualizar, a visão geral e os movimentos são recalculados
  - Helper puro `statusDivergenciaItem` (frontend) classifica cada item pendente: ok, excluido, sem-turma, ja-no-destino, origem-divergente
- **RPC `aplicar_transferencia_lote` (migration 037)**
  - pragma `#variable_conflict use_column` + qualificações em todas as queries — corrige o erro `column reference "status" is ambiguous`
  - `GREATEST(data_inicio, data_efetiva - 1)` no fechamento do período de matrícula — evita período invertido quando a transferência manual começou no mesmo dia da data efetiva

## [v3.9.9] - 2026-11-19
### Fix
- Tutorial mantém o progresso entre páginas, com destaques que acompanham o carregamento, blur e barra de progresso.

## [v3.9.8] - 2026-11-19
### Fix
- Contadores de transferências recebidas em Vagas no menu e na subaba Transferências substituem o aviso flutuante.

## [v3.9.7] - 2026-11-19
### Fix
- Remove o push de nova intenção e restringe o aviso de recebidas à página Vagas.

## [v3.9.6] - 2026-11-19
### Fix
- Adiciona avisos de intenção de transferência entre unidades.

## [v3.9.5] - 2026-11-19
### Fix
- Preserva o fechamento do banner de atualização entre recarregamentos.

## [v3.9.4] - 2026-11-18
### Fix
- Atualiza as notas publicadas da versão v3.9.3.

## [v3.9.3] - 2026-11-12
### Fix
- **Badge "Última alteração" e cache de versão**: sincroniza `changelog.json` com a versão real (`v3.9.3`) — o card Atualizações mostrava `v3.7.0` (primeira entrada do `CHANGELOG.md`) enquanto `__APP_VERSION__` e `version.json` já eram `v3.9.3`
- Confirma headers `Cache-Control: no-cache` para `/sw.js`, `/version.json`, `/changelog.json` e `/index.html` em `public/_headers`
- Confirma rotas `NetworkOnly` do service worker para `/version.json` e `/changelog.json` (excluídos do precache)

## [v3.9.2] - 2026-11-12
### Fix
- Ajustes internos e correções de estabilidade no deploy

## [v3.9.1] - 2026-11-12
### Fix
- Ajustes internos e correções de estabilidade no deploy

## [v3.9.0] - 2026-11-12
### Feat
- Ajustes internos e melhorias de estabilidade no deploy

## [v3.8.0] - 2026-11-12
### Feat
- Ajustes internos e melhorias de estabilidade no deploy

## [v3.7.0] - 2026-11-12
### Feat
- **Rematrícula: todos os ativos aparecem no grid** e a efetivação ocorre após o término da janela
  - No modo Rematrículas (grid de Alunos), todos os alunos ativos são listados, independentemente do `par_q`; o checkbox funciona como confirmação de rematrícula
  - Novo botão **“Efetivar rematrícula”** grava `par_q: true` + `par_q_data` + `acao: 'rematricula'` nos alunos selecionados
  - O botão só fica ativo **após o fim da janela de rematrícula** (`hoje > fim`); dentro da janela ou sem janela configurada fica desabilitado, com tooltip explicativo
  - Feedback visual: ícone de check na linha dos alunos já efetivados; seleção é limpa após a efetivação

## [v3.6.0] - 2026-11-12
### Feat
- **Transferência de nível em bloco**
  - Programação de trocas de turma de vários alunos (inclusive entre professores) com data efetiva futura, aplicadas mediante confirmação manual
  - Migrations **036** (`transferencia_lote` / `transferencia_lote_item`) e **037** (RPC `aplicar_transferencia_lote`) executadas em produção em 12/11/2026
  - Fluxo: seleção no grid de Alunos → modal de destino (professor → turma/horário, nível, data efetiva, projeção de lotação) → lote pendente → revisão e aplicação a partir da data efetiva
  - Proteção contra aplicação concorrente/repetida, revalidação de nível vigente e bloqueio de proposta conflitante

## [v3.5.0] - 2026-11-12
### Feat
- **Transferência de nível — três ajustes** (Prévia navegável, Listagem prévia e mudança de nível da turma)
- **1. Prévia de chamada com botões “‹ Voltar / Próxima ›”**: percorre a sequência de turmas do professor na **ordem do grid oficial de Chamadas**
  - Sequência: **blocos de dias primeiro** (`sortLabels`/`LABEL_ORDER` → **Ter/Qui antes de Qua/Sex**) e, dentro de cada bloco, **horários em ordem crescente** — todos os horários do bloco são percorridos antes de passar ao seguinte
  - Ao navegar, sincroniza os filtros **Turma** e **Horário** (novo) e grava a seleção na preferência existente (`tf_previa:<unidade>:<professor>`); botões **desabilitados nos limites**; trocar o professor reposiciona na primeira turma
  - A composição projetada e as células de frequência seguem **somente leitura**
- **2. Nova subaba “Listagem prévia”** (ordem: **Visão geral | Prévia de chamada | Lotes pendentes | Listagem prévia**)
  - Uma linha por aluno da **composição projetada (híbrida) de todas as turmas** da unidade — inclui quem **permanece** e quem **entra**; o aluno com transferência programada aparece **somente na turma de destino**
  - Colunas: **Aluno, Turma, Horário, Nível** (nível **projetado**) + Professor; badge “entra” nos que chegam
  - **Filtros no padrão do Fis!** (`SearchInput` + `<select>` de uniques no header, como em Alunos): nome, professor, turma, horário e nível; paginação de 50 linhas
  - **Exportar CSV** e **Imprimir / salvar em PDF** com **todas** as linhas filtradas (não só a página). CSV com **BOM UTF-8** e separador **`;`** (abre com acentos no Excel pt-BR). A impressão mostra **competência + filtros aplicados** + total
  - A listagem acompanha a programação, edição, aplicação, cancelamento de lotes e a retirada de aluno pela lixeira
- **3. Programar mudança de nível da turma** (no “Programar transferência”)
  - **Confirmação do escopo**: o campo existente “Nível de destino” define o nível **somente dos alunos do lote** (é gravado em `alunos.nivel`/`enrollment_period.nivel` na aplicação) → **preservado** e rotulado como tal; o **novo controle é diferenciado**, logo abaixo
  - Novo controle explícito **“Programar mudança de nível da turma”** + campo **“Novo nível da turma”**, mostrando **nível atual**, **nível previsto**, **data efetiva** e o aviso de que a mudança abrange **toda a turma** (atuais e os que chegam). A escolha é explícita (checkbox desmarcado = nenhuma mudança)
  - **Persistência como pendência** da turma de destino e da data efetiva, **vinculada ao lote que a confirma**: `transferencia_nivel_pendencia` (compartilhada) + `transferencia_nivel_pendencia_lote` (dependências N:N)
    - Mesma turma + data + **mesmo nível** → **reutiliza** a programação existente
    - Mesma turma + data com **nível diferente** → proposta marcada como **conflito** e **aplicação bloqueada** até a revisão
    - Cancelar o lote ou retirar o **último aluno** → a mudança que dependia só dele é retirada; se **outro lote ainda depender**, a programação é preservada e a UI mostra **em qual confirmação** ela será aplicada
  - **Projeções mostram o nível novo antes da confirmação**: Visão geral (coluna Nível `atual → projetado`), Prévia de chamada (banner) e Listagem prévia (coluna Nível). **Até a confirmação o nível oficial segue vigente**
  - **Aplicação em uma única transação** (RPC `aplicar_transferencia_lote`): transferência + mudança de nível, com confirmação manual que mostra **turma, nível atual, novo nível e data**. Revalida **unidade, permissões, data, nível vigente** (mudou desde a programação → exige revisão) e **pendências relacionadas** (conflito → bloqueia). A proteção contra **aplicação concorrente/repetida** foi preservada
  - **Identificador da turma preservado** (`grupo_id` não muda) e **vigência do nível registrada** em `turma_nivel_vigencia` — assim Chamadas, exportações e o histórico do aluno recuperam o **nível válido na data consultada**. `alunos.nivel` e o `enrollment_period` **aberto** ficam coerentes a partir da vigência; **períodos anteriores preservados**
- **Nível por data nas consultas**: `GET /turmas?nivel_data=YYYY-MM-DD` resolve o nível vigente na data; grid de Chamadas usa o **1º dia da competência**; XLSX de Frequência (nome da aba e célula “Nível:”) e histórico do aluno passam a consultar a vigência
- **Testes**: backend `turmaNivelService.test.ts` (novo, 13 casos), `transferenciaLoteService.test.ts` (+9 casos de mudança de nível); frontend `transferenciasUtils.test.ts` (+6 casos de sequência/projeção) e `csv.test.ts` (novo, 5 casos)
- **Migrations aplicadas em produção** (Supabase, ordem `036 → 037 → 038`, confirmado em 12/11/2026): **038** (nova: `turma_nivel_vigencia`, `transferencia_nivel_pendencia`, `transferencia_nivel_pendencia_lote`, colunas do lote e backfill da vigência) e **037** (RPC atualizada com a lógica de nível) — a mudança de nível opera em produção

## [v3.4.0] - 2026-11-12
### Feat
- **Transferência de nível — "Lotes pendentes" vira aba interna**: a aba temporária passa a ter **3 abas internas** — *Visão geral* | *Prévia de chamada* | *Lotes pendentes* (a lista de lotes deixa de ficar sempre visível abaixo da visão geral)
  - **`?aba=visao|previa|lotes`** na URL: permite abrir a aba correta por link (o guia visual "Veja o que mudou" agora aponta para `/transferencias-nivel?aba=lotes`, garantindo que o alvo `lote-aprovar` exista em tela)
- **Últimos filtros persistidos por professor + unidade** (`localStorage`, chave `tf_<tipo>:<unidade>:<professor>`):
  - **Programar** (`TransferenciaLoteReviewModal`): destino **professor → turma/horário** é restaurado ao reabrir o modal (validado contra as opções existentes: professor ou turma removidos → limpa o campo dependente)
  - **Prévia de chamada** (`PreviaChamada`): **professor → turma** e a **competência** (mês/ano) manual são restaurados
- **Retirar o último aluno de um lote cancela o lote automaticamente** (`backend/src/services/transferenciaLoteService.ts`):
  - Antes de remover, o serviço **bloqueia por lote** (lê o status sem filtro) e **revalida** que o lote está em `STATUS_ATIVOS` — remoção em lote já aplicado/cancelado/em processo é rejeitada com 400
  - Depois de remover, conta os itens **pendentes** restantes; se zerar, **cancela o lote** com update revalidando `.in('status', STATUS_ATIVOS)` (protege contra aplicação concorrente)
  - **`DELETE /api/transferencias-nivel/lotes/:id/itens/:alunoId`** agora responde **200** com `{ status, itensRestantes, canceladoAutomaticamente }` (antes 204) — o front usa a resposta do servidor em vez do estado local (que ainda estaria defasado logo após o `setLotes`)
- **Badge do menu atualizado na hora**: evento `transferencias:contagem-mudou` disparado após aplicar/cancelar lote, editar lote e retirar aluno → `App.tsx` recarrega `/transferencias-nivel/lotes/pendentes/count` (antes só no polling de 30s)
- **Testes**: backend `transferenciaLoteService.test.ts` (+8 casos: auto-cancelamento, revalidação de status, concorrência, retorno do serviço); frontend `transferenciaPreferencias.test.ts` (novo, 7 casos: round-trip, isolamento por professor/unidade, valor corrompido)
- **Sem migration** e **sem breaking change** de contrato (o DELETE apenas passa a devolver corpo JSON)

## [v3.3.0] - 2026-11-12
### Feat
- **Guia visual único**: o tour de boas-vindas e o guia de novidades passam a usar um **cartão próprio** (estilo do protótipo `tour-visual-fiz.html`) em vez do tooltip padrão do react-joyride
  - **Cartão do guia**: eyebrow de progresso ("Veja o que mudou · 1 de 4"), título, frase curta e botões **Pular / Voltar / Próximo** (vira **Concluir** no último) + fechar (✕ / Esc). Posicionado **à direita do alvo** quando há espaço, **abaixo** do alvo se não couber à direita e no **canto inferior direito** como fallback; no **celular (<768px)** fica fixo na parte inferior
  - **Recorte iluminado** continua a cargo do react-joyride (dependência mantida): contorno azul `#77bcff`, camada escura `rgba(10,23,61,.53)`, blur leve **apenas na camada escura** (o alvo permanece nítido) e cartão acima da camada (`z-[1001]`)
  - **Demonstrações fictícias** (`components/guia/DemosGuia.tsx`): quando o alvo real não existe na tela (ex.: "Escolher destino" sem seleção, "Aprovar e aplicar" sem lote pendente), o cartão mostra uma **réplica estática** com dados fictícios — sem handlers, sem criar/editar/programar/aplicar nada
  - **Guia de novidades "Veja o que mudou"** (4 passos) sobre a Transferência de nível: *Selecione no próprio grid → Escolha a turma de destino → Confira a formação das turmas → Aplique após a virada*. Elegível por versão (`v3.0.0`), de abertura **manual** (entrada discreta "Veja o que mudou" na tela inicial + botões na Central de Ajuda)
  - **Central de Ajuda**: nova seção **"Guias visuais"** com "Conheça o Fiz!" e "Veja o que mudou" (sem guia de novidades elegível, abre as notas de versão resumidas)
  - **Novo contexto** `GuiaVisualContext` + hook `useGuiaVisual` (guia aberto, índice, chave de remontagem, consulta de transferências pendentes, flags de visualização)
  - **`data-tour` novos**: `botao-transferir` (grid de Alunos), `botao-escolher-destino` (action bar da transferência) e `lote-aprovar` (aba Transferência); `grade-alunos` e `filtros-chamada` adicionados
  - **Teclado**: `←` / `→` navegam entre os passos, `Esc` fecha **sem** marcar como visto, `Tab` fica preso no cartão (inclusive quando o foco escapa para a página)
  - **Armazenamento**: sequência de novidades em `tutorial_seq_<id>_<unidade>_<professor>`; o guia de boas-vindas continua usando a flag `tutorial_tour_<unidade>_<professor>` (quem já viu o tour não o vê de novo)
  - **Arquivos removidos** (substituídos pelo novo sistema): `components/common/TourGuiado.tsx`, `data/tourSteps.ts` e `hooks/useTutorial.ts`
  - **Sem migration** e **sem mudança de API**; backend inalterado

## [v3.2.0] - 2026-11-12
### Feat
- **Ícones do menu recolhido ampliados novamente**: de 36px para **48px (×2,4 sobre os 20px originais)** — `CLASSE_ICONE_GRANDE` passa de `w-9 h-9` (2.25rem) para `w-12 h-12` (3rem = 48px exatos), mantendo o **rem-based** (acompanha o zoom de acessibilidade)
  - **Trilho do menu recolhido alargado**: `w-14` (56px) → `w-16` (64px) para acomodar 8 + 48 + 8 = 64px de ícone com folga de 8px de cada lado
  - Linhas do menu recolhido: `py-1.5` → `py-1` (48 + 8 = 56px por linha) para conter a altura extra
  - Emoji "Instalar App": `text-[2.25rem]` → `text-[3rem]` (48px) no recolhido, `text-lg` no expandido
  - Badge de contagem mantém `absolute -top-1 -right-1` → borda a 60px, dentro do trilho de 64px ✓
  - **Sem alteração** no menu expandido (20px), nos cards da tela inicial (20px) e na barra superior

## [v3.1.1] - 2026-11-12
### Fix
- **Correção do alvo da ampliação dos ícones**: a v3.1.0 havia ampliado em 80% os ícones do **menu lateral (expandido)** e dos **cards da tela inicial** — o pedido real era ampliar **somente os ícones do menu recolhido**, e apenas quando ele recolhe
  - `IconsColoridos.tsx`: tamanho **dinâmico** — padrão volta a 20px (`w-5 h-5`) e a nova prop `grande` aplica 36px (`w-9 h-9`); 12 componentes com `grande?: boolean` e `CLASSE_ICONE` / `CLASSE_ICONE_GRANDE` (determinístico, sem depender da ordem do CSS)
  - `Sidebar.tsx`: os arrays `links` / `linkTransferencia` / `configLinks` passam a ser montados **dentro do componente** (precisam do estado `collapsed`) com `useMemo` → `icon: <ChamadaIcon grande={collapsed} />`; menu **expandido** volta a 20px, **recolhido** usa 36px
  - Ícone "Instalar App": `text-lg` (18px) expandido / `text-[2.25rem]` (36px) recolhido, acompanhando os ícones do trilho
  - `Home.tsx`: **revertido** ao layout original — cards com `p-8` (sem `gap-2`) e "Mais Opções" com `grid-cols-2 sm:grid-cols-4 gap-3` e `p-4`
  - **Mantido do v3.1.0** (necessário para o ícone de 36px no trilho de 56px): badge em `absolute -top-1 -right-1` com `relative` no `NavLink`, menu principal com `min-h-0 overflow-y-auto` e scrollbar oculta (a lista rola em vez de ser cortada) e `py-1.5` no modo recolhido
  - Textos preservados; barra superior inalterada

## [v3.1.0] - 2026-11-12
### Feat
- **Ícones do menu lateral e dos cards da tela inicial ampliados em 80%** (20px → **36px**, ou seja, ×1,8)
  - `IconsColoridos.tsx`: os 13 ícones SVG passam de `w-5 h-5` para `w-9 h-9` (2.25rem = 36px exatos), com a constante compartilhada `CLASSE_ICONE` — como o componente é usado **somente** na Sidebar e na Home, os dois alvos são cobertos de uma vez
  - Tamanhos **rem-based**: o zoom de acessibilidade do app (`useZoom` altera o `font-size` da raiz) continua escalando os ícones junto com o resto da interface
  - **Barra lateral**: `py-1.5` no modo recolhido (compensa a altura extra dos ícones; expandida mantém `py-2`); badge das notificações/lotes reposicionado para `absolute -top-1 -right-1` (canto do ícone, dentro do trilho de 56px); `NavLink` com `relative`
  - **Barra lateral (rolagem)**: o menu principal passa a ter `min-h-0 overflow-y-auto` com scrollbar oculta — em telas baixas a lista rola em vez de ser cortada pelo `overflow-hidden` do `<aside>` (antes Configurações/Ajuda/Instalar App podiam sumir)
  - **Cards da tela inicial**: cards principais com `gap-2` entre o ícone maior e o rótulo; "Mais Opções" com `grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4` (1 coluna abaixo de 420px para o rótulo não ficar espremido), `gap-2 sm:gap-3` e `p-3 sm:p-4`
  - Ícone de "Instalar App" na sidebar: `text-lg` → `text-[2rem] leading-none`
  - **Textos preservados** em toda a interface (`text-lg`/`text-sm`/`text-xs`/`text-base`) e **barra superior inalterada** (decisão do usuário)

## [v3.0.1] - 2026-11-12
### Fix
- **Modal de escolha do destino da transferência corrigido** (estava translúcido e não funcional): o `TransferenciaLoteReviewModal` usava um **backdrop separado** (`absolute inset-0 bg-black/60 backdrop-blur-sm`) como irmão do painel. Pela ordem de pintura do CSS, um elemento posicionado é desenhado **por cima** do painel (que é estático) — o overlay escuro com blur cobria o modal (aparência translúcida) e capturava todos os cliques, que caíam no `onClose` do backdrop e fechavam o modal imediatamente
  - Corrigido para o **padrão do projeto** (igual a `AlunoModal`, `CardBO`, `CardAula`, `JustificativaModal`, `AnotacoesModal`, `TurmaModal` e `RestoreModal`): overlay único `fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 dark:bg-black/60` com `onClick={onClose}` e `stopPropagation` no painel
  - `z-[60]` para o modal ficar acima do `DevPanel` (`z-50`, renderizado depois de `main`), que em Modo Dev cobria o canto inferior direito do modal
  - Removido o `backdrop-blur-sm` (opção A) para manter o visual idêntico ao dos demais modais do app
  - Verificado em `grep`: este era o **único** modal do projeto com o padrão de backdrop separado

## [v3.0.0] - 2026-11-12
### Feat (MAJOR)
- **Transferência de nível em bloco — fluxo completo no grid de Alunos + aba "Transferência"**
  - **Grid de Alunos (inline)**: o botão "Transferir" agora **ativa o modo seleção no próprio grid** (sem trocar de rota): checkboxes por linha, "selecionar todos", contador, "Limpar" e "Sair". Alocar / Transferir / Rematrículas são **mutuamente exclusivos** (ativar um desliga os outros). A seleção da transferência usa um `Set` próprio (`selecaoTransferencia`), independente da seleção de Alocação/Rematrícula. No modo Transferência o grid filtra apenas alunos **com matrícula vigente** (sem turma não é transferível).
  - **Modal de destino (inline sobre o grid)**: `TransferenciaLoteReviewModal` repurposeado como "Escolher destino da transferência" — professor destino → turma/horário (filtrada), nível de destino (read-only da turma), data efetiva (padrão: 1º dia do mês seguinte em **America/Sao_Paulo**) e tabela de **origens** (aluno, turma de origem, nível de origem — somente leitura, sempre a matrícula vigente). Projeção de **lotação**: atual − saídas + entradas (do bloco e de outros lotes pendentes), com capacidade e vagas restantes.
  - **Aba "Transferência" (`/transferencias-nivel`)** com duas visões internas:
    - **Visão geral**: tabela das turmas afetadas agrupada por professor — professor, turma, horário, papel (Origem / Destino / Origem e destino), lotação atual, **lotação projetada**, e as colunas **Entra / Sai / Permanece** (projeção desconta saídas e soma entradas de todos os lotes pendentes).
    - **Prévia de chamada**: filtros Professor → Turma (→ Horário), mês/ano da competência e **grid somente leitura** (`DataGrid` com `somenteLeitura`) da turma selecionada, com a **composição projetada** (entra/sai) e período sintético de matrícula para quem entra na data efetiva (antes dela a célula fica bloqueada, como na chamada real). Eventos do calendário são respeitados.
  - **Lista de lotes pendentes**: revisão, edição (turma de destino + data efetiva), retirada de aluno, cancelamento e **"Aprovar e aplicar"** — o botão só habilita **a partir da data efetiva**, com confirmação explícita (data efetiva, destino e quantidade de alunos).
  - **Roteamento**: a rota sem lotes pendentes **redireciona para `/chamadas`**; a página `/transferencias-nivel/novo` foi **removida** (tudo acontece no grid + aba temporária). O botão "Programar transferência" leva para `/alunos?modo=transferencia` (abre o grid já em modo seleção).
  - **Sidebar**: link renomeado para **"Transferência"**, posicionado imediatamente após "Bloco de notas", exibido **somente quando há lotes pendentes**, mantendo o badge roxo com o contador.
- **Fix**
  - **Duplo `/api/api/`** corrigido nas chamadas restantes: `TransferenciasNivel.tsx` (`/api/turmas?grupo_id=`), `TransferenciaLoteReviewModal.tsx` (`/api/professores`, `/api/turmas`) e `TransferenciasNivelNovo.tsx` (`/api/alunos`) — o `baseURL` do axios já inclui `/api`.
- **Backend**
  - `criarLote`: **elegibilidade** (aluno sem matrícula vigente é rejeitado com 400) e **duplicidade ampliada** — aluno com lote ativo em **outra** data efetiva também é bloqueado (409), além do caso de mesma data.
  - `aplicarLote`: **aplicação bloqueada antes da data efetiva** (400) no serviço; a RPC `aplicar_transferencia_lote` (migration 037) também valida `data_efetiva <= CURRENT_DATE` — falha reverte a transação inteira e o lote permanece pendente (sem movimentação parcial).
  - Comparação de datas por **string YYYY-MM-DD** (data local do servidor), eliminando o off-by-one do `new Date('YYYY-MM-DD')` (UTC) na validação de "data efetiva no passado".
- **Testes**: frontend `transferenciasUtils.test.ts` (10 casos: datas em SP, movimentos, composição, visão geral, projeção de lotação); backend `transferenciaLoteService.test.ts` (+3 casos: elegibilidade, duplicidade em outra data, bloqueio de aplicação antes da data efetiva) — 162/162 backend, 136/136 frontend
- **Pendências**: migrations **036** e **037** continuam **pendentes de execução no Supabase** (requerem autorização explícita); sem elas a funcionalidade de transferência não opera em produção.

### Breaking changes
- A rota **`/transferencias-nivel/novo` foi removida** — o fluxo de programação de transferências passa a ser feito **no grid de Alunos** (botão "Transferir" → seleção → "Escolher destino") e a revisão ocorre na aba **"Transferência"** (`/transferencias-nivel`).
- A aplicação de lotes agora é **bloqueada antes da data efetiva** (antes dependia apenas da UI).
- Alunos **sem matrícula vigente** não podem mais ser incluídos em um lote de transferência.

## [v2.96.3] - 2026-11-11
### Fix
- **Correção duplo /api/api/ nas chamadas da API**: removido o prefixo `/api` das chamadas `api.get/post/delete('/transferencias-nivel/...')` no frontend, pois o `baseURL` do axios já inclui `/api` via `VITE_API_URL`. Isso corrigia 404 em todas as rotas de transferências-nivel e alunos.
- **Sidebar condicional**: o link "Transferências de nível" agora aparece **apenas quando há lotes pendentes** (`lotesPendentes > 0`) e é posicionado **após o Bloco de Notas**, não entre Alunos e Turmas.
- **Botão Transferir no grid**: confirmação final de que não ativa mais checkboxes/modo antigo; navega diretamente para `/transferencias-nivel/novo`.

## [v2.96.1] - 2026-11-11
### Fix
- **Correção aba Transferências de Nível e botão Transferir no grid**
  - Removido código morto do `modoTransferencia` no `Alunos.tsx` (estados `professorTransferir`, `turmaTransferir`, `transferindo`, `turmaOrigemFiltro`, `handleTransferir`, filtro de origem, bloco JSX de checkboxes) que mantinha o comportamento antigo de ativação de checkboxes no grid
  - Botão "Transferir" agora navega direto para `/transferencias-nivel/novo` (sem ativar modo de seleção no grid)
  - `columnFilters` restaurado (filtros por coluna do grid de Alunos)
  - Sidebar: badge de lotes pendentes (`lotesPendentes`) no link "Transferências de nível", carregado via `/api/transferencias-nivel/lotes/pendentes/count` com polling de 30s
  - App.tsx: estado `lotesPendentes` e useEffect de carregamento

## [v2.95.0] - 2026-11-11
### Feat
- **Programação de transferências de nível em bloco** — planeja trocas de turma de vários alunos (inclusive entre professores da mesma unidade) com data efetiva futura, aplicadas mediante confirmação manual, sem alterar a chamada nem a documentação do mês atual até a aplicação
  - **Migration 036** (`036_create_transferencia_lote.sql`): tabelas `transferencia_lote` (lote com tenant, responsável, destino, data efetiva, status) e `transferencia_lote_item` (aluno, origem, destino, status do item), com índices de isolamento e unicidade; RLS desabilitado
  - **Migration 037** (`037_apply_transferencia_lote_fn.sql`): função PL/pgSQL `aplicar_transferencia_lote` executada em **uma única transação**; protege contra confirmação concorrente/repetida (marca 'aplicando' apenas se 'programado'/'revisao'), revalida origem de cada aluno, valida lotação do destino, fecha período anterior no dia anterior à data efetiva e insere o novo período na data efetiva com motivo `transferencia`
  - **Backend**: `transferenciaLoteService` (criar/listar/buscar/atualizar/remover-item/cancelar/aplicar), `transferenciaLoteController`, `transferenciaLoteRoutes` montado em `/api/transferencias-nivel` sob `tenantMiddleware` + `authMiddleware`; visitante bloqueado (403)
  - **Frontend**: página `/transferencias-nivel` (lista de lotes com status, contagem pendentes, aplicar a partir da data efetiva), página `/transferencias-nivel/novo` (seleção de alunos do grid, modal de revisão com origem da matrícula atual, seletor professor→turma/horário, nível automático, data efetiva default = 1º dia do mês seguinte America/Sao_Paulo, projeção de lotação), link na Sidebar (somente não-visitante), rotas no App.tsx
  - **Exportação**: `gerarFrequenciaXLSX` corrigida para associar marcações à turma em que o aluno estava na data via `enrollment_period` (não `aluno.turma_id`, que muda após transferência), preservando a chamada oficial histórica
  - **Grid de Alunos**: o botão "Transferir" agora programa um lote pendente (não aplica imediatamente); a origem de cada aluno deriva da matrícula atual
  - Testes: backend `transferenciaLoteService.test.ts` (15 casos: criação com múltiplas origens, duplicidade, data no passado, atualização, remoção de item, cancelamento, aplicação atômica, aplicação repetida, conflito de origem alterada, lotação excedida)
  - Typecheck: backend 0 erros, frontend 0 erros; testes backend 159/159, frontend 126/126; build frontend limpo
  - Migrations 036 e 037 **pendentes de executar no Supabase** (aguardando autorização explícita)

## [v2.94.0] - 2026-11-10
### Feat
- **Bloco de notas** — notas pessoais do professor (texto livre e listas de tarefas), persistidas no Supabase e isoladas por unidade + professor
  - **Migration 035** (`035_create_bloco_de_notas.sql`): tabela `bloco_de_notas` (id, tenant_id, professor_id, titulo, conteudo, tipo, itens JSONB, cor, fixada, criado_em, atualizado_em) com índices de isolamento `(professor_id)`, `(tenant_id, professor_id)`, `(professor_id, fixada, atualizado_em)`; sem RLS — isolamento aplicado no serviço por `tenant_id` + `professor_id` em todas as queries, incluindo operações por ID
  - **Backend**: `blocoDeNotasService` (listar/criar/atualizar/fixar/remover, todos filtrados por `tenant_id` + `professor_id`), `blocoDeNotasController`, `blocoDeNotasRoutes` montado em `/api/bloco-de-notas` sob `tenantMiddleware` + `authMiddleware`; Modo Visitante não tem acesso (não está na `podeAcessarVisitante` allowlist) e admin vê apenas as próprias notas (filtrado por `professor_id` do JWT)
  - **Frontend**: página `/bloco-de-notas` (`RotaVisitante` + `ProtectedLayout`), link na Sidebar (somente não-visitante), cartões em seções **Fixadas** e **Outras notas**, cinco cores (amarelo/azul/verde/rosa/lilas), busca por título/texto/conteúdo dos itens via `normalizeSearch` (sem acento/case) combinada com filtros **Todas/Textos/Listas**, fixar/desafixar, excluir com confirmação (`window.confirm`), marcar/desmarcar tarefas direto no cartão, modal de criar/editar que preserva `concluido` dos itens que continuam na lista, estados de carregamento, lista vazia, busca sem resultado e erro ao salvar com conteúdo preservado para nova tentativa
  - Sem compartilhamento, notificações, anexos, vínculo com turmas/alunos nem importação de notas de exemplo (fora do escopo da v1)
  - Testes: backend `blocoDeNotasService.test.ts` (8 casos: isolamento por professor, isolamento por unidade, criar grava tenant/professor, atualizar afeta só o próprio, preserva concluido ao editar lista, fixar/desafixar, remover isolado, atualizar de outro professor 404); frontend `blocoDeNotasUtils.test.ts` (6 casos: busca sem acento/case, busca em conteúdo e itens, filtros Textos/Listas, busca+filtro combinados)
- Typecheck: backend 0 erros, frontend 0 erros; testes backend 144/144, frontend 126/126; build frontend limpo
- Migration 035 **pendente de executar no Supabase** (aguardando autorização explícita)

## [v2.93.0] - 2026-11-09
### Feat
- **Modo Visitante (Ctrl+Alt+V)** — acesso somente leitura por 2 horas, sem PIN, com escolha de unidade autorizada na whitelist (bela-vista, sao-matheus, vila, parque)
  - **Backend**: `visitanteLoginService` emite JWT com claim `visitante: true` e TTL 7200s; `POST /api/auth/visitante-login` (rateLimiter + tenantMiddleware); `authMiddleware` guarda por allowlist (método + `originalUrl`) permitindo apenas GET em alunos, alunos/enrollment, turmas, professores, chamadas/periodo, chamadas/clima, card-aula/daily/:data e calendario; bloqueia escritas e rotas sensíveis (anotacoes, app-settings, transferencias, relatorios, exportacoes, planejamento, notificacoes, chamadas/:data); sanitizadores de resposta ocultam nomes reais, data_nascimento, genero, contato, par_q, atestado_medico, hash, nome_documento, descricao, motivo, tipo_ocorrencia, tipo_select, compromete_dia, mantendo IDs reais
  - **Frontend**: sessao visitante em `sessionStorage` com expiracao por token; `api.ts` prioriza token visitante e X-Tenant-ID da sessao visitante; atalho Ctrl+Alt+V + seletor de unidade no Login (fluxo sem PIN); `isVisitante`/`visitanteLogin` no AuthContext; badge "Modo Visitante" no TopBar (sem seletor de unidade); Sidebar/Home filtram rotas (só Inicio/Chamadas/Alunos/Turmas + Ajuda); App.tsx bloqueia rotas nao permitidas via `RotaVisitante`, pula `/transferencias/aceites/nao-vistos`, desativa push notifications e esconde Tour/Ajuda/DevPanel; Alunos/Turmas/Chamadas/ChamadaFilters/DataGrid/CardAula/CardBO/AnotacoesModal/JustificativaModal em leitura apenas (colunas/acoes de escrita ocultas, CardAula read-only, CardBO inacessivel)
  - Sem migration: pseudonimizacao deterministica via HMAC (`tenantId + id`) com `JWT_SECRET`, consistente entre endpoints
- Testes: backend `visitante.test.ts` (12 casos), frontend `visitante.test.ts` (7 casos) + `jwt.test.ts` (4 casos)
- Typecheck: backend 0 erros, frontend 0 erros; testes backend 136/136, frontend 120/120; build frontend limpo

## [v2.92.5] - 2026-11-08
### Fix
- **Unidade 3ª Idade removida definitivamente do app**
  - **Backend**: nova whitelist `backend/src/config/tenants.ts` com as 4 unidades ativas (`bela-vista`, `sao-matheus`, `vila`, `parque`); `tenantMiddleware` bloqueia `X-Tenant-ID`, `Host`, `Origin` e `Referer` da 3ª Idade com **403** e rejeita qualquer tenant fora da whitelist; `authMiddleware` rejeita **tokens já emitidos** para a unidade desativada; `loginService`, `primeiroAcessoService`, `adminLoginService` e `clearDataService` também validam a whitelist (defesa em profundidade)
  - **Transferências**: `criar`/`criarLote` só aceitam destino da whitelist; `3aidade` removida de `TENANT_NOMES`
  - **Exportação**: `3aidade` removida de `TENANT_LOCAL` (não gera mais “Piscina 3ª Idade”)
  - **Frontend**: `3aidade` removida de `DOMAIN_TENANT_MAP`, `TENANTS` e `getTenantNome`; `getTenantId()` não aceita mais override da unidade desativada e retorna vazio no domínio antigo (sem cair em `bela-vista`); `TenantContext` valida o override salvo; `api.ts` não envia `X-Tenant-ID` vazio; nova tela **Unidade desativada** (`UnidadeDesativada.tsx`) renderizada antes dos providers quando o host é `chamada3aidade.pages.dev`; `Transferencias.tsx` valida o destino no envio; limpeza automática de chaves locais residuais (`tenant_override`, `3aidade_professor`, `tutorial_tour_3aidade_*`)
  - **Config**: `PIN_3AIDADE` removido do `.env.example` (e do `.env` local, não versionado)
- **Migration 034** (`034_remove_3aidade_tenant.sql`): remove os **323 alunos**, a transferência cancelada (origem Bela Vista → 3aidade) e eventuais registros residuais em todas as tabelas por tenant; limpa a chave `3aidade` de `app_settings.extrapolacao_restrita`; bloco condicional para `logs_acesso` (tabela ausente em produção) e verificação final que aborta se sobrar aluno/transferência — **pendente de executar no Supabase**
### Testes
- Backend: `tenant.test.ts` (+6 casos: header bloqueado, tenant fora da whitelist, Origin/Referer/Host do domínio antigo, domínio válido, normalização) · `auth.test.ts` (+2: token 3aidade e token fora da whitelist) · `config/__tests__/tenants.test.ts` (novo — 6 casos)
- Frontend: `utils/__tests__/tenant.test.ts` (novo — 9 casos)
### Notas
- O domínio `chamada3aidade.pages.dev` deve ser desativado no Cloudflare Pages e removido das variáveis de CORS/`FRONTEND_URL` no Render; até lá, a tela de unidade desativada e o bloqueio de Origin/Referer no backend protegem o acesso
- Sem execução automática da migration 034 — os 323 alunos continuam no banco até o SQL ser rodado manualmente

## [v2.92.4] - 2026-11-08
### Fix
- **Aluno restaurado deixa de ficar bloqueado no grid de Chamadas**
  - **Causa**: ao restaurar pela opção padrão **"Turma original"** do modal de Exclusões, `restaurar` chamava `iniciarPeriodoService` com `turma_id || null` → o novo `enrollment_period` era gravado com `turma_id = NULL`, enquanto `alunos.turma_id` continuava preenchido. Como o grid exige `enrollment_period.turma_id = turma exibida`, todos os dias viravam `fora_periodo` (célula vazia + clique bloqueado), mesmo com aluno `ativo = true` e `par_q = true`
  - **Correção**: `restaurar` lê `turma_id, nivel` do aluno após o update e usa `turmaFinal = turma_id || aluno.turma_id || null` no período — restauração sem turma explícita agora mantém a turma original; restauração com turma escolhida continua usando a informada
- **Migration 033** (`033_fix_reativacao_turma_id.sql`): repara os períodos ativos de `reativacao`/`transferencia_externa` gravados com `turma_id` NULL para alunos ativos que hoje têm turma — corrige os 4 registros existentes (Thiago, Samuel, Alana e Ana Clara); **pendente de executar no Supabase**
### Testes
- Backend: `exclusoesService.test.ts` (novo — 4 casos: turma implícita do aluno, turma explícita, aluno sem turma e motivo `transferencia_externa`)
### Notas
- Sem mudança de frontend e sem alteração da regra de período (dias anteriores à restauração continuam fora do período, por design)
- O `nivel` do período continua vindo de `alunos.nivel` (comportamento pré-existente)

## [v2.92.3] - 2026-11-05
### Fix
- **Chamadas respeitam o período de matrícula antes de qualquer status**
  - A célula agora segue a ordem **matrícula → evento → aluno → turma**: aluno fora do período da turma exibida fica com célula vazia e bloqueada, mesmo em dia com feriado/ponte/reunião/evento
  - Todos os eventos do calendário voltam a aparecer no cabeçalho da data (badge com o tipo; tooltip com a descrição), sem depender do status da célula
  - Anotações e justificativas de registros individuais de outro período não aparecem nem contam no destaque do nome/ícone
  - Justificativa, atestado com dias e "Limpar este dia/tudo" só alcançam os dias em que o aluno estava matriculado na turma atual
  - `GET /api/alunos/enrollment?ids=...` retorna os períodos dos alunos em lote (até 100 por consulta) e o grid passa a carregá-los — antes a chamada caía em 404 e o bloqueio nunca ativava
- **Configurações → Atualizações → "ver detalhes"**: o modal resumido oculta as seções **Testes** e **Notas**; versões sem seção visível mostram "Sem correções registradas nesta versão." (o "ver novidades" do banner continua completo)
### Testes
- Backend: `tsc --noEmit` 0 erros · 107/107 passam (103 + 4 novos em `enrollment_periodo.test.ts`: vazio/deduplicação/tenant/ordem, lotes de 100, erro)
- Frontend: `tsc --noEmit` 0 erros · 101/101 passam (86 + 15 novos: `alunoEstavaNaTurma`/`resolverStatusCelula` + filtro de seções) · `npm run build` limpo
### Notas
- Sem migration: a origem do período continua em `enrollment_period`; `chamadas_log` não ganhou `turma_id`
- Exportação XLSX de Frequência não foi alterada nesta rodada
- Limitação conhecida: no dia exato da transferência, o período antigo e o novo podem coincidir; como o log individual não tem `turma_id`, o registro pode aparecer na turma nova

## [v2.92.1] - 2026-11-05
### Fix
- **Grid de Chamadas: nome do aluno deixa de ficar azul por motivo de CardBO** (`temAnotacao` em `DataGrid.tsx`)
  - **Causa**: qualquer registro de `chamadas_log` com `motivo` e `status !== 'justificado'` era tratado como anotação individual — os **clones por aluno** criados pelo CardBO via_2 (cancelamento pessoal com `forcar`, `grupo_id` = UUID do aluno) e **registros legados de BO** (com `tipo_ocorrencia` e status `presente`/`falta`/`null`) pintavam o nome em azul
  - **Correção**: novo helper puro **`ehAnotacaoIndividual`** (`chamadaUtils.ts`) usado em `temAnotacao` e no tooltip "Anotação:" — anotação só vale com `motivo`, sem `justificado`/`cancelado` e **sem marcadores de BO** (`tipo_ocorrencia`/`tipo_select`); o "C" na célula continua indicando o cancelamento
  - Evidência (Supabase): 309 registros de nível aluno com `motivo` e `status != justificado` → 257 clones BO (cancelado + ambos marcadores), 26 legados com `tipo_ocorrencia`, **31 anotações reais sem marcador**; 0 clones sem marcador
### Testes
- Frontend: `tsc --noEmit` 0 erros · 86/86 passam (77 + 9 novos em `chamadaUtils.test.ts`) · `npm run build` limpo
### Notas
- Sem migration e sem mudança de backend — só frontend; destaque de `anotacoes_alunos` (modal) não é afetado

## [v2.92.0] - 2026-10-28
### Feat
- **Extrapolação restrita por professor (toggle admin por unidade)**: resolve o vazamento do CardAula/clima e do BO Geral entre professores do mesmo label quando atendem em piscinas físicas diferentes (cenário real: reforma do Parque — Fernanda em São Matheus, Duda e Júnior em unidade nova; os 3 seguem no tenant Parque)
  - **Toggle**: novo card **🚧 Extrapolação restrita** em Configurações (**visível/editável só para admin** — mesmo padrão do card Logs de Clima); valor global em `app_settings` chave `extrapolacao_restrita` com objeto por unidade (`{ "parque": true }`) — sem migration de tabela; GET liberado a autenticados (CardBO lê o estado), **PUT exige `professorId === 'admin'`** (403 para professor comum; allowlist `ALLOWED_KEYS` ganhou a chave)
  - **Ligado**: CardAula (clima/piscina), limpeza `AULA_NORMAL`, BO via_1 (Geral) e Limpar BO afetam **apenas as turmas do professor que registrou** (`professorIdFilter` nos wrappers de `extrapolarService` + filtro em `limparExtrapolacaoNormal`/`cancelarBO`); via_2 (Pessoal) inalterado (já era por professor)
  - **Desligado / erro de leitura / migration pendente**: fail-open → comportamento atual exato (extrapolação ampla do label)
  - **Leitura do card do dia separada**: `GET /chamadas/card-aula/daily/:data` com toggle on retorna só os cards do professor logado — professor sem card próprio no dia recebe `[]` (não cai no fallback compartilhado que mostraria o card de outro professor)
  - **Governante da limpeza também filtrado**: card climático de outro professor na mesma aula não decide mais se o idx é limpo/protegido (e, com migration 032 pendente, a query refaz sem filtro degradando para o comportamento atual)
  - **UI**: CardBO ganha aviso condicional — via_1 com toggle on exibe "Apenas as turmas deste professor serão afetadas (via_1, extrapolação restrita ativa)" e o hint do checkbox vira "Só as turmas deste professor"
- **Migration 032** (`backend/src/migrations/032_card_aula_professor.sql`): `card_aula.professor_id TEXT` (nullable) + unique index `(tenant_id, data, indice_aula, professor_id)` substituindo o antigo `(tenant_id, data, indice_aula)` — **linhas antigas com `professor_id` NULL não conflitam** (unique no Postgres ignora NULLs) e cards gravados com toggle desligado continuam NULL → dados 100% intactos; **pendente de executar no Supabase** (até lá só a extrapolação já funciona; cards seguem compartilhados com degradação graciosa)
### Testes
- Backend: `tsc --noEmit` 0 erros · 103/103 passam (81 + 22 novos em `extrapolacao_restrita.test.ts`: toggle por unidade + fail-open, extrapolação com/sem filtro, limpeza filtrada + governante por professor, salvarCardBO via_1/via_2, cancelarBO on/off, obterCardAula filtrado sem vazamento de fallback, controller 403/404/admin/GET)
- Frontend: `tsc --noEmit` 0 erros · 77/77 passam (vitest) · `npm run build` limpo
### Notas
- Pós-deploy: **executar migration 032 no Supabase**; depois ligar o toggle em Configurações → Extrapolação restrita para a unidade afetada (admin)
- Escopo da separação dos cards é por `(data, indice, professor)` — o índice da grid é por label+professor, então professores com aulas no mesmo horário deixam de colidir no `card_aula`

## [v2.91.1] - 2026-10-22
### Fix
- **Turmas: coluna Lotação contava alunos excluídos/ocultados** (`ativo=false`): turma com 6 ativos + 4 inativos exibia `10/6` no grid de Turmas, enquanto o grid de Chamadas, Vagas e Relatórios mostravam corretamente `6/6`
  - **Causa**: `Turmas.tsx` buscava `GET /alunos` sem filtro e contava todo aluno com `turma_id` preenchido — alunos removidos/ocultados (`removerAlunoService`) mantêm o `turma_id` e eram somados à lotação
  - **Correção**: busca trocada para `GET /alunos?ativo=true` (mesmo padrão de `Alunos.tsx` e `Chamadas.tsx`); contagem, ordenação e cores do badge inalteradas
  - Evidência (produção): `vanqs03` = 6 ativos + 4 inativos = 10 (case reportado); 59 alunos inativos com `turma_id` em 36 turmas — todos deixam de inflar a coluna
### Testes
- Frontend: `tsc --noEmit` 0 erros · 77/77 passam (vitest) · `npm run build` limpo
### Notas
- Sem migration e sem mudança de backend — 1 linha em `Turmas.tsx`; Vagas/Relatórios/export/grid de Chamadas já filtravam `.eq('ativo', true)`

## [v2.91.0] - 2026-10-16
### Feat
- **Tour guiado de boas-vindas (react-joyride)**: tour sequencial pelas principais telas, ativado automaticamente na **primeira vez** que cada professor abre o app (flag `tutorial_tour_<tenant>_<professor>` no localStorage — quem já usava o app vê o tour 1x ao atualizar)
  - 9 passos: boas-vindas → menu lateral (spotlight) → Chamadas (P/F/J) → CardAula (2 cliques na data) → CardBO → Alunos → Relatórios → Configurações → conclusão; passos de página **navegam sozinhos** para a rota antes de aparecerem
  - **Mobile (<768px)**: todos os passos viram cards centralizados (sem spotlight ancorado); desktop usa spotlight no menu lateral
  - Botão **"Pular"** em todo passo (também ✕ e ESC encerram); fim/pular marca o tour como visto
  - **Reativação**: botão "🚀 Fazer tour de boas-vindas" no novo card Ajuda & Tutorial de Configurações
- **Guia de novidades por versão**: após atualizar, quem já fez o tour vê um mini-tour curto (2 passos) se houver entradas em `NOVIDADES_POR_VERSAO` entre a última versão vista e a atual — versão vista persistida por professor (`tutorial_versao_<tenant>_<professor>`); entrada inicial cobre a própria v2.91.0 (Central de Ajuda + Tour)
- **Central de Ajuda (modal carrossel)**: novo `AjudaModal` acessível por **❓ Ajuda no menu lateral** (ao lado de Configurações) e pelo card Ajuda & Tutorial
  - **Tela inicial**: busca em tempo real (reutiliza `SearchInput` + `normalizeSearch`) sobre títulos, tags e textos de slides → resultados "Tópico › Slide" abrem o carrossel **naquele slide**; grade de 10 tópicos; **8 perguntas frequentes** em acordeão
  - **Carrossel**: título + "X de N" + pontos de progresso + slide (texto + caixa "💡 Dica") + Anterior/Próximo/Concluir; swipe lateral no celular; ESC/backdrop fecham; padrão dos modais existentes (z-50, max-h-[90vh], dark mode)
  - Conteúdo estático em `frontend/src/data/ajuda.ts` (fácil de editar): Primeiros passos, Chamadas, CardAula, CardBO, Alunos, Turmas, Vagas+Transferências, Relatórios, Calendário, Configurações
- **Configurações**: novo card **❓ Ajuda & Tutorial** (Central de Ajuda + Fazer tour); link ❓ Ajuda na sidebar (seção secundária); attrs `data-tour` nos links da sidebar para o spotlight
### Testes
- Frontend: `tsc --noEmit` 0 erros · 77/77 passam (+14: `tutorialStorage.test.ts` 3 — flag por professor/tenant, versão; `ajuda.test.ts` 11 — invariantes dos tópicos/FAQ/tour, buscarAjuda vazia/título/slide/tag/sem acento/limite 30) · `npm run build` limpo
### Notas
- Sem migration e sem mudança de backend — 100% frontend (localStorage + dados estáticos)
- Dep nova: `react-joyride@3.2.0` (MIT, ~30KB); tooltip custom com Tailwind + dark mode
- Eventos window `abrir-ajuda` e `tutorial:iniciar` (mesmo padrão de `auth:logout`) conectam Sidebar/Configurações ↔ ProtectedLayout
- Ainda no planejamento (fora do escopo): gerar vídeos explicativos em PT com Gemini Notebook/NotebookLM a partir do conteúdo de `ajuda.ts` + prints

## [v2.90.1] - 2026-10-15
### Fix
- **CardAula "Aula Normal" em aula posterior não esvazia mais as aulas anteriores** (regressão da limpeza cross-índice da v2.87.1): registrar o log climático da aula 1 (ex.: água fria → "J" extrapolado para as turmas do label) e depois salvar a aula 4/5 como **Aula Normal** (caixas vazias) apagava o "J"/"C" da aula 1 e o grid regressava para vazio nas aulas anteriores
  - **Causa**: `limparExtrapolacaoNormal` (disparada pelo ramo `AULA_NORMAL` de `salvarCardAula`) deletava `origem='extrapolado'` + `status IN ('cancelado','justificado')` em **todos os índices** do label sem distinguir de qual card aquela linha veio
  - **Correção**: cada linha passa a ser decidida pelo **card governante** — o último `card_aula` com `indice <= indice_aula` da linha (mesma semântica de propagação já usada pelo CardAula e pela migration 020): governante `AULA_CANCELADA`/`FALTA_JUSTIFICADA` → **protegido** (estado de outra aula); governante `AULA_NORMAL`/ausente → removido. Assim a aula 4 Normal limpa só as aulas 4+ e preserva o que a aula 1 propagou para as aulas 1-3
  - **Regressão v2.87.1 preservada**: se o próprio card da aula 1 virou NORMAL, ele governa todos os índices → tudo é limpo (inclusive índices anteriores); bônus: um card climático **posterior** (ex.: aula 5 com J) também deixa de ser apagado pela limpeza da aula 4
  - **Fallback**: se `card_aula` não puder ser lido (tabela inexistente), limpa apenas `indice_aula >= índice do card` (comportamento protetor)
  - `limparExtrapolacaoNormal(tenantId, data, grupoId, indiceAula?)` ganhou o 4º parâmetro; delete agora filtra `.in('indice_aula', [...])` (índices calculados) e o log de auditoria registra `indice_aula` + `indices_limpos`
### Testes
- Backend: `tsc --noEmit` 0 erros · 81/81 passam (+3 em `limpar_extrapolacao.test.ts`: aula 1 J sobrevive à Normal da aula 4; regressão v2.87.1 limpa todos os índices com card único; aula 5 J sobrevive à limpeza da aula 4; mock ganhou tabela `card_aula`)
- Frontend: `tsc --noEmit` 0 erros (nenhum arquivo alterado — `salvar`/grid nunca deletam cross-índice)
### Notas
- Sem migration e sem mudança de API/UI; só o escopo da limpeza climática mudou
- Limitações conhecidas (aceitas): `card_aula` é global por `(tenant, data, indice)` — dois labels no mesmo dia compartilham cards; e um card cancel que sobrescreveu linha de card anterior mantém o status antigo nos índices protegidos (sem re-derivação — exigiria re-extrapolação com limite superior)

## [v2.90.0] - 2026-10-05
### Feat
- **Configurações → badge "Última alteração" com "ver detalhes"**: no card 🔄 Atualizações, ao lado de "Versão atual", um badge (pill `rounded-full`) mostra a **primeira entrada do `changelog.json`** (ex.: `Última alteração: v2.89.0 · 05/10/2026`) com link **"ver detalhes"** que abre o `ReleaseNotesModal` já existente (mesmo modal do "ver novidades" do banner — "Novidades desde a sua versão" + anteriores)
  - Badge busca `buscarChangelog()` no mount; sem `changelog.json` (ex.: dev) ou em erro, **não renderiza** (sem ruído)
  - Fetch é o mesmo no-store/SW NetworkOnly — sempre fresco, sem cache velho
### Testes
- Frontend: `tsc --noEmit` 0 erros · 63/63 passam · `npm run build` limpo (`dist/changelog.json` com 30 versões, 1ª = v2.89.0)
### Notas
- Sem migration e sem mudança de backend; componente novo nenhum (reutiliza `ReleaseNotesModal`)
- Sem comparativo nova-vs-atual no badge (decisão do usuário) — isso continua no botão "Verificar atualizações" e no banner

## [v2.89.0] - 2026-10-05
### Feat
- **Nome no documento nos XLSX (campo "Professor" dos relatórios)**: novo `professores.nome_documento` — o nome formal (ex.: "Eduarda Carvas") impresso nos documentos, sem afetar o nome de login/interface ("Duda")
  - **Migration 031**: `ALTER TABLE professores ADD COLUMN IF NOT EXISTS nome_documento TEXT` (nullable, sem UNIQUE) — **executar no Supabase**
  - **Backend**: `GET /professores` retorna `nome_documento`; novo `PATCH /professores/:id` atualiza **só** `nome_documento` (trim, `string|null`, máx 80 chars; próprio professor ou `admin`, 403 caso contrário)
  - **Export**: helper puro **`montarProfMap()`** (prioriza `nome_documento?.trim() || nome`) + **`buscarProfessoresDocumento(tenantId)`** usados nos 3 pontos — Frequência (célula `B3`), Cancelamentos e Vagas passam a imprimir o nome formal; a busca **tolera a migration 031 ainda não executada** (erro de coluna inexistente → retry sem `nome_documento` → nome de login, sem 500 no export)
  - **Lista de Alunos (print/PDF/XLSX)**: `Alunos.tsx` monta `professorMapDoc` (`nome_documento || nome`) e passa ao `ImpressaoListaModal`; grid/filtros continuam com `p.nome`
  - **UI**: na Configurações → Exportar → Frequência, input "Nome no documento" + "Salvar nome" (pré-carrega ao trocar o professor, placeholder = nome de login, nota de que vale para todas as exportações)
### Testes
- Backend: `tsc --noEmit` 0 erros · 78/78 passam (+11 `professores_nome_documento.test.ts`: montarProfMap fallback/trim, PATCH 204/403/400/admin/limpar e busca com/sim sem migration 031)
- Frontend: `tsc --noEmit` 0 erros · 63/63 passam · `npm run build` limpo
### Notas
- `professores.nome` segue imutável: login por nome, JWT, TopBar, filtros, dashboards (`relatoriosService`) e grids continuam mostrando o apelido — `nome_documento` só entra onde há documento
- Vazio/null → comportamento anterior (nome de login); decisões do usuário: campo salvo na aba Exportar, vale para todos os XLSX, UI não muda

## [v2.88.0] - 2026-10-03
### Feat
- **Export Frequência — Observações anota escopo Pessoal/Professor do BO**: linha de BO com `tipo_select='pessoal'` ganha o sufixo `;Pessoal/Professor` (ex.: `5 - Manutenção/Incidente: vazamento no filtro;Pessoal/Professor`)
  - **Backend (persistência)**: `salvarMetadadosBO` agora grava `tipo_select` (insert **e** update) — antes só os cancelamentos extrapolados levavam o campo; BOs que **não** cancelam a aula (ex.: `Manutenção/Incidente` sem o checkbox) perdiam o escopo escolhido no CardBO. `salvarCardBO` deriva `pessoal`/`geral` da `via` (via_2/via_1)
  - **Export**: `montarLinhasBO` anexa o sufixo apenas para `tipo_select='pessoal'`; `Geral` e linhas antigas sem `tipo_select` ficam sem sufixo; `tipo_select` entrou na chave de dedupe (BOs pessoal/geral do mesmo dia não colapsam)
### Testes
- Backend: `tsc --noEmit` 0 erros · 67/67 passam (+2 `exportacao_bo` sufixo/dedupe, +2 `cardBO` persistência via_2/via_1)
- Frontend inalterado: `npm run build` limpo
### Notas
- Sem migration (`chamadas_log.tipo_select` já existe); sem mudança de API — `via` já era enviada pelo CardBO
- BOs antigos (coluna nula) continuam sem sufixo (decisão do usuário)

## [v2.87.1] - 2026-10-03
### Fix
- **CardAula "Aula Normal" não limpava o "C" propagado por cloro/temperatura (duas causas)**
  - **Backend — limpeza parcial**: ao salvar CardAula com `AULA_NORMAL`, a exclusão dos logs extrapolados filtrava `indice_aula` único, mas o cancelamento climático grava `cancelado` em **todos os índices** das turmas do label → as demais turmas/índices mantinham "C". Nova `chamadasService.limparExtrapolacaoNormal(tenantId, data, grupoId)` remove em **todos os índices**, com `.in('status', ['cancelado','justificado'])` (não apaga mais extrapolação de presença `presente`), mantendo `origem='extrapolado'` + `tipo_ocorrencia IS NULL` (BOs e clones por aluno intactos)
  - **Frontend — cache local**: `carregarLogs` só percorria o que o servidor devolvia; linhas apagadas no banco **nunca saíam do estado local** → célula continuava "C" e `handleCellClick` bloqueava o clique. Merge extraído para `utils/logsMerge.ts` (`mesclarLogsServidor`): base = servidor; entrada local ausente do servidor só é mantida se `origem === 'manual'` (escrita otimista pendente)
  - Por que "Falta Justificada" funcionava: lá o servidor **atualiza** a linha (chave existe → overwrite), enquanto `AULA_NORMAL` **deleta** (chave some → local órfão ficava)
### Testes
- Backend: `tsc --noEmit` 0 erros · 63/63 passam (+3 `limpar_extrapolacao.test.ts`)
- Frontend: `tsc --noEmit` 0 erros · 63/63 passam (+5 `logsMerge.test.ts`) · `npm run build` limpo
### Notas
- Sem migration; sem mudança de API (mesmo endpoint `POST /chamadas/card-aula`)

## [v2.87.0] - 2026-10-03
### Feat
- **Export Frequência: bloco "Observações" lista os BOs do mês**
  - O bloco "Observações" do rodapé de cada folha (turma) agora recebe uma linha por CardBO do mês solicitado, no formato `dd - tipo: motivo` (ex.: `5 - Manutenção/Incidente: vazamento no filtro`); sem descrição, só `dd - tipo`
  - Fonte: próprios `chamadas_log` do mês (`tipo_ocorrencia` + `motivo`) — nenhuma query nova
  - Escopo: apenas a turma da folha (`grupo_id`) — cobre metadados BO (`status=null`) e linhas de cancelamento; clones por UUID de aluno ficam de fora
  - Dedupe por `data + tipo + motivo` (um cancelamento gera N linhas, uma por índice de aula) e ordenação por data ascendente
  - Sem BO no mês → nenhuma linha (bloco continua vazio, como hoje)
### Testes
- Backend: `tsc --noEmit` 0 erros · 60/60 passam (jest, +4 novos `exportacao_bo.test.ts`)
### Notas
- Frontend inalterado; sem migration

## [v2.86.1] - 2026-10-01
### Fix
- **Impressão da lista de Alunos: menos informação, mais compacta**
  - Linha **"Filtros: ..."** removida de todo o fluxo de impressão: portal de impressão/PDF, subtítulo do XLSX e cabeçalho do modal (`filtrosResumo` e `ROTULOS_FILTRO` removidos de `Alunos.tsx` — ficariam órfãos); Unidade/Turma/Professor/Horário/Emissão continuam
  - **Coluna numerador `#`** removida da tabela (some do preview e do papel; o XLSX nunca teve)
  - Tabela sai de `w-full` → **largura natural do conteúdo** — colunas encostadas no conteúdo, sem grandes espaçamentos entre informações na página (preview do modal = impressão)
### Testes
- Frontend: `tsc --noEmit` 0 erros · 58/58 passam (vitest) · `npm run build` limpo
### Notas
- Backend inalterado (o payload do XLSX já não recebia a coluna `#`; o subtítulo agora vem de `linhasContexto` sem a linha Filtros); sem migration

## [v2.86.0] - 2026-10-01
### Feat
- **Sair desliga o Modo Dev**
  - `logout()` (Sair, HARD RESET e troca de unidade) despacha evento `auth:logout`; `DevContext` escuta e desliga o modo — antes o `dev_mode` ficava no `localStorage` para sempre e o checkbox voltava marcado no próximo login
### Fix
- **Propagação do CardAula volta a exibir no grid (célula vazia mascarava o status da turma)**
  - Causa raiz: linhas aluno-level com `status=null, origem='manual'` (criadas por Desfazer/ciclagem de cliques) tinham prioridade em `getStatus` sobre o fallback da turma — 14 células de 23/09 (bela-vista, Jefferson 15:15/16:00) e 30 linhas no Parque (8 datas) ficavam vazias mesmo com a linha da turma `justificado`/`cancelado` existente
  - `getStatus`: linha aluno só vence se tiver `status` truthy; `null` cai no fallback da turma — resolve **sem SQL de limpeza** (as linhas null existentes ficam inofensivas); Limpar dia/tudo continua esvaziando (anula também a linha da turma)
- **Ciclo de clique usa o status próprio do aluno**
  - Antes: célula com linha manual null podia reenviar `status:null` sem efeito visível; agora linha manual null → próximo clique = `presente`
- **Clique em `fora_periodo` é bloqueado**
  - Células de aluno fora do período na data aceitavam clique + POST mas a marca nunca exibia (`getStatus` retorna `fora_periodo` antes de ler logs) — "aceita mas não permanece"; agora clique bloqueado com o mesmo tooltip da célula `—`
- **Export Frequência (XLSX) com paridade ao grid**
  - Linha aluno com `status` null mascarava o fallback da turma no lookup (`exportacaoService.ts`) — linha aluno só vence se tiver status; senão usa a linha da turma
- **Inserção em data passada: persistência + feedback + fuso local**
  - `retroativo` agora é persistido em `sessionStorage` (mesmo padrão de label/professor/mês/ano) — deixa de zerar a cada visita à página
  - Data passada com retroativo desligado mostra tooltip "Ative o Lançamento retroativo para marcar esta data" + `cursor: not-allowed` (antes o clique era ignorado silenciosamente)
  - Guarda passa a usar `isDataPassada()` (data local) em vez de `toISOString()` — após 21h BRT o dia atual deixava de ser tratado como passado
### Testes
- Frontend: `tsc --noEmit` 0 erros · 58/58 passam (vitest) · `npm run build` limpo
- Backend: `tsc --noEmit` 0 erros · 56/56 passam (jest)
### Notas
- Sem migration; relatórios backend inafetados (contam a linha da turma separadamente)
- Opcional (dados): Alana (`62151830`) tem período de 03/09 sem `turma_id` → célula `—` permanece; SQL sugerido: `UPDATE enrollment_period SET turma_id='jefqs05' WHERE aluno_id='62151830-e6d5-4c2b-a0e5-eefcc347f927' AND data_inicio='2026-09-03' AND (turma_id IS NULL OR turma_id='');`

## [v2.85.1] - 2026-09-30
### Fix
- **Redimensionamento de colunas (Alunos) agora funciona em paisagem no celular**
  - Causa raiz: o gate do recurso era `isMobile = matchMedia('(max-width: 767px)')` — em paisagem o viewport passa de 767px (ex.: 844px), o gate desligava e handles + botão "↺ Larguras padrão" sumiam mesmo com Modo Dev ligado
  - Novo hook `useIsTouchDevice` (`matchMedia('(pointer: coarse)')` com listener) substitui `useIsMobile` (deletado, era usado só por este recurso) — detecção por dispositivo touch, independente de orientação; desktop com mouse continua fora; tablet passa a valer (Modo Dev obrigatório)
  - `editandoCols = isTouch && devEnabled` · `fixarLayout = isTouch && largurasCols !== null` — layout fixo também estável ao girar o celular
- **Handle de resize visível em touch**
  - Antes: fundo só no `hover` (inexistente no celular) — sem pista onde arrastar; agora fundo sutil permanente + indicador `⋮⋮` quando em modo dev
- **Arraste robusto em navegadores mobile**
  - `pointermove`/`pointerup`/`pointercancel` movidos do JSX para `window` durante o drag (padrão do CloroSlider) — funciona mesmo se `setPointerCapture` falhar; cleanup no unmount
### Testes
- 58/58 passam (vitest) · `tsc --noEmit` 0 erros · `npm run build` limpo
### Notas
- Backend inalterado; sem migration
- Diagnóstico: Modo Dev estava ligado corretamente (checkbox marcado no login do celular) — só o gate por largura falhava em paisagem

## [v2.85.0] - 2026-09-30
### Feat
- **Banner de atualização: botão discreto "ver novidades" com síntese do que mudou**
  - Ao lado de "Atualizar agora" no alerta âmbar, link pequeno `ver novidades` abre o modal `ReleaseNotesModal` (opcional — não altera o fluxo de atualizar/dispensar)
  - Modal mostra **"Novidades desde a sua versão"** (versões > `__APP_VERSION__`, com selo "nova") e **"Versões anteriores"** colapsadas (`<details>`) — para quem quiser saber mais
  - Conteúdo: versão + data + seções (Feat/Fix/...) com títulos e sub-bullets — síntese automática do CHANGELOG, sem manutenção duplicada
  - Fetch lazy (`/changelog.json` só carrega no clique), ESC/backdrop fecham, dark mode, estados de loading/erro
- **`changelog.json` autogerado no build**
  - Novo plugin `changelogJsonPlugin` no `vite.config.ts` parseia `CHANGELOG.md` (últimas 30 versões) → `dist/changelog.json` `{ version, versions: [{version, date, secoes[{titulo, itens[{titulo, detalhes[]}]}]}] }`
  - Parser tolerante em `frontend/src/utils/changelog.ts` (`## [vX] - data` / `### Seção` / `- **título**` + sub-bullets; bullets simples viram itens; seção default "Alterações")
  - Frescor mesmo padrão do version.json: `NetworkOnly` no SW para `/changelog.json` + fora do precache + `Cache-Control: no-cache` no `_headers`
### Testes
- `changelog.test.ts` (novo, vitest): fixture cobrindo versões/seções/títulos/detalhes/limite + leitura do CHANGELOG real do repo com invariantes estruturais — 58/58 passam
### Notas
- Backend inalterado; sem migration
- Frontend: `tsc --noEmit` 0 erros · build limpo · `dist/changelog.json` gerado (30 versões) · precache 6 entradas sem os JSONs

## [v2.84.0] - 2026-09-29
### Feat
- **Alunos: lista de impressão (papel/PDF) + download XLSX**
  - Novo botão "🖨️ Imprimir" na toolbar de Alunos abre modal `ImpressaoListaModal` com a lista **exatamente como exibida no grid** (WYSIWYG: herda busca, filtros de coluna e modos ativos)
  - Colunas selecionáveis por checkbox (ordem fixa): Nome, Whatsapp, Data Nasc., Idade, Categoria, Gênero, Nível, Turma, Horário, Professor — coluna `#` de numeração sempre emitida; "Nome" é a única obrigatória
  - Preview da tabela no modal + cabeçalho com Unidade, Turma/Professor/Horário (quando únicos), Filtros ativos, Emissão (data) e total de alunos
  - **Imprimir / Salvar PDF**: `window.print()` com cópia renderizada via portal em `<body class="print-lista">` + CSS `@media print` (esconde todo o app, força preto/branco, bordas pretas, `@page margin 1.5cm`) — paginação natural em múltiplas páginas
  - **Baixar XLSX**: novo `POST /api/exportar/lista-alunos` (auth+tenant) com `{ titulo, subtitulo[], colunas[{key,label}], linhas[] }` — mesmas linhas/colunas do print (print, PDF e XLSX idênticos); ExcelJS com título, subtítulos, header com fill, bordas e larguras automáticas
- **Alunos: filtro por coluna Professor** (faltava — a coluna só era ordenável): `thFilter('professor', 'Professor')` no header + opção em `getFilterValue`/`uniqueValues` (nome do professor via `professorMap`, `-` sem turma); o resumo dos filtros ativos acompanha o modal de impressão
### Arquivos
- `frontend/src/components/modals/ImpressaoListaModal.tsx` (novo)
- `frontend/src/pages/Alunos.tsx` (botão Imprimir, `filtrosResumo`, filtro Professor no header, render do modal)
- `frontend/src/index.css` (primeiro bloco `@media print` do projeto + `@page`)
- `backend/src/services/exportacaoService.ts` (+`gerarListaAlunosXLSX`)
- `backend/src/controllers/exportacaoController.ts` (+`exportarListaAlunos`)
- `backend/src/index.ts` (+rota `POST /api/exportar/lista-alunos`)
### Testes
- Backend: `tsc --noEmit` 0 erros · 56/56 passam · Frontend: `tsc --noEmit` 0 erros · build limpo · 54/54 passam
### Notas
- Migration 030 (`app_settings`) executada no Supabase e `VITE_ALLOW_DEV_MODE=true` configurado no build (itens que eram pendentes da v2.83.0) — arraste de colunas agora plenamente ativo em produção

## [v2.83.0] - 2026-09-29
### Feat
- **Alunos: arraste de colunas no mobile (modo dev) com larguras salvas globalmente**
  - Handles de redimensionamento nas bordas das colunas da tabela de Alunos, ativos **somente em viewport mobile (≤767px) e com "Modo Dev" ligado** (`DevContext.enabled`) — desktop e usuários sem modo dev não veem handles
  - Arraste via Pointer Events (`setPointerCapture` + `touch-action: none`): funciona com toque e mouse; larguras mínimas 48px (Ações 64px); 1º arraste mede as colunas atuais no DOM para semear a configuração
  - Larguras salvas no **backend global** (`app_settings`, sem `tenant_id`): valem para **todos os usuários mobile, em qualquer dispositivo e qualquer unidade** (leitura aplicada com `table-layout: fixed` + `<colgroup>` + `truncate` nas células); edição continua restrita ao modo dev
  - Botão "↺ Larguras padrão" (somente modo dev + mobile) restaura o layout automático (`PUT {}`)
  - Migration `030_create_app_settings.sql` (tabela global `app_settings` — **executar no Supabase**) + endpoints `GET/PUT /api/app-settings/:key` (allowlist de keys, auth) + `appSettingsService`
  - Novo hook `useIsMobile` (`matchMedia '(max-width: 767px)'` com listener de mudança)
### Testes
- `appSettingsService.test.ts` (novo, Supabase mockado): get inexistente → null, upsert roundtrip, sobrescrita e isolamento entre chaves
### Notas
- Em build de produção o Modo Dev só ativa com `VITE_ALLOW_DEV_MODE=true` no build do Cloudflare; sem a flag (ou sem a migration executada) o app segue exatamente como antes (layout automático)

## [v2.82.0] - 2026-09-29
### Feat
- **CardBO: afastamento multi-dia cancela todas as turmas do professor (todos os labels)**
  - `extrapolarCancelamentoPessoalMultiLabel` agora percorre **todas** as turmas do professor em **todos** os labels: cada dia da janela é testado com `parseDiasFromLabel` de cada label — professor com label "Ter/Qui" e "Qua/Sex" afastado 4 dias cancela 22, 23 e 24/09
  - No modo multi-dia o "Escopo" é ignorado (sempre todos os índices da turma): radio `Compromete a aula/dia` fica desabilitado no modal quando "Qtd. dias" ≥ 1, com explicação
  - Aviso vermelho do CardBO mostra o intervalo e o alcance: "Afastamento de 4 dias — de 22/09 a 25/09: todas as turmas do professor serão canceladas nesse período"
  - Label sem aula na janela não é pulado por causa do índice de origem (índice fora da faixa do label destino é ignorado — o modo multi-dia usa todos os índices)
- **Cancelamento via_2 agora sobrescreve presença já marcada (linhas por aluno)**
  - `extrapolarPorLabel` cria, quando `forcar && status='cancelado'`, uma linha de `chamadas_log` por aluno (`grupo_id` = UUID) além da linha da turma — célula com P marcado vira "C" na hora (o merge do `carregarLogs` passou a priorizar `status='cancelado'` do servidor)
  - via_1 (Geral/Manutenção) segue **sem** linhas por aluno (só a turma)
  - `cancelarBO` (botão X "Limpar BO") remove no dia: linha de turma + linhas por aluno (turmas do professor + alunos vinculados), usando `tipo_select`/`tipo_ocorrencia` lidos **antes** do delete
- **Relatórios e exports sem contagem dupla das novas linhas por aluno**
  - `frequenciaAluno` e `frequenciaTurma`: ignoram linhas `status='cancelado'` com `grupo_id` UUID (a linha da turma já distribui o cancelamento entre os alunos da turma)
  - Dashboard `cancelamentos`: `total` e `registros` contam apenas linhas cujo `grupo_id` é turma conhecida (linhas por aluno ficam de fora)
  - Export Cancelamentos XLSX: linhas filtradas por turma conhecida (`logsFiltrados`)
### Fix
- **Botão "Limpar" agora limpa de verdade: presença + motivo + ocorrência**
  - `Limpar este dia` / `Limpar tudo` enviam `motivo: null` nos alunos e, na linha da turma do dia/início focado, `status + motivo + tipo_ocorrencia + tipo_select: null` — nome do aluno deixa de ficar azul (anotação órfã) e o chip "BO de Cancelamento" some
  - X "Limpar justificativa" também envia `motivo: null`
  - Escopo: turma atual apenas (labels vizinhas são limpas ao navegar até elas)
  - Undo "Desfazer" restaura motivo e a linha da turma (snapshot `turmaAntiga`/`turmasAntigas` por data)
  - Texto de confirmação: "limpar os registros (presença, motivo e ocorrência)"
### Testes
- `cardBO_afastamento.test.ts` +5 casos: linhas por aluno (via_2), via_1 sem linhas por aluno, label diferente do professor com índice de origem fora da faixa, `cancelarBO` removendo linhas por aluno e `frequenciaAluno` sem duplicação (mock ganhou `in`/`gte`/`lte`, delete com retorno e tabelas `alunos`/`professores`)

## [v2.81.2] - 2026-09-29
### Fix
- **CardBO "Atestado / Afastamento" não cancelava e não propagava (regressão da v2.80.0)**
  - `'Atestado / Afastamento'` adicionado ao `CANCELAMENTO_TIPOS` do backend (`chamadasService.ts`): o tipo só existia no frontend, então `salvarCardBO` caía em metadados puros e retornava antes de qualquer extrapolação — nenhum cancelamento e nenhuma propagação dos "Qtd. dias"
  - Novo parâmetro `forcar` em `extrapolarPorLabel` / `extrapolarCancelamentoPessoal(MultiLabel)`: o afastamento explícito do professor (via_2) agora sobrescreve logs com `origem: 'manual'` ou `tipo_ocorrencia` já preenchido — corrige o caso em que o log diário do dia já tinha sido registrado por outro professor (dia 22 permanecia sem "C")
  - CardBO: feedback de erro visível no modal (antes apenas `console.error` silencioso)
- **Teste de regressão** `backend/src/services/__tests__/cardBO_afastamento.test.ts` (Supabase mockado): cancela e sobrescreve o log manual do dia 22, propaga para 24/09 (label Ter/Qui), ignora 23 e 25/09 e não afeta turmas de outros professores (via_2)

## [v2.78.0] - 2026-09-04
### Feat
- **CardBO: campo "Qtd. dias" para ausência multi-dia do professor**
  - Campo numérico visível apenas para tipos pessoais (Médico pessoal, Médico trabalho, Particular, Reunião, Secretaria)
  - Quando preenchido (≥ 1), propaga cancelamento para os dias subsequentes que batem com os dias da label da turma
  - Backend itera de `data` até `data + dias - 1`, filtrando por `parseDiasFromLabel(label)`
  - Warning visual atualizado mostrando quantos dias serão cancelados
  - Reset do campo ao trocar de tipo ou alternar Pessoal/Geral

## [v2.75.1] - 2026-09-02
### Feat
- **Export Vagas XLSX: novo layout coluna única (portrait)**
  - Reescrita completa de `gerarVagasXLSX` para novo template vertical com 6 colunas (A-F)
  - Layout: header azul por horário (Lotação total) → turmas (nivel, ocup/cap, professor) → Vagas/Excesso inline → separator
  - Orientação portrait (A4), larguras de coluna fiéis ao template (A=11.14, B=11.14, C=8.43, D=8.43, E=11.29, F=7.29)
  - Bordas finas em todas as células, bg azul claro (#B4C6E7) no header row
  - Texto vagas: "1 vaga" / "X vagas" / "-" (plural/singular/vazio)
- **Export Frequência XLSX: orientação landscape**
  - Corrigido de portrait para landscape (frequência sempre horizontal)

## [v2.73.1] - 2026-09-02
### Fix
- **Transferências: coluna Nível usa nivel do aluno + snapshot para cross-tenant**
  - Removido `nivel_sugerido` (campo redundante) de todos os fluxos — display, backend service, controller e tipos
  - Removido `turma_nivel` do JSONB `dados_aluno` — substituído por `nivel` (mais limpo)
  - Re-adicionado `nivel` ao snapshot `dados_aluno` (exibição read-only para transferências cross-tenant)
  - Fila e Recebidas: `alunoMap.get(aluno_id).nivel || dados_aluno.nivel` (lookup direto + fallback snapshot)
  - Modal Visualizar: nivel duplicado consolidado em uma única linha com mesmo fallback
  - AceitarTransferenciaModal: removido "Nivel sugerido" — nivel vem da turma selecionada no destino
  - Backend `aceitar()`: nivel agora usa apenas `nivel || null` (turma selecionada é a fonte)
  - Investigação contato: código está correto (capturado no snapshot + inserido no aceitar). Grid de Alunos não exibe coluna Contato — dado salvo mas não visível no grid (visível no AlunoModal)
### Feat
- **Transferências: checkbox "Só ativos" na aba Alunos**
  - Checkbox marcado por padrão — filtra apenas alunos com `ativo !== false`
  - Desmarcando, mostra todos os alunos (ativos e inativos)
  - Limpa seleção ao alternar o checkbox (evita selecionados órfãos)
- **Modal Visualizar: ajustes de texto**
  - "Genero" → "Gênero" (acentuação correta)
  - Horário truncado para HH:MM (padrão do app, antes mostrava HH:MM:SS)

## [v2.73.0] - 2026-09-02
### Feat
- **Transferência entre Unidades: fila de intenção + importação de cadastro**
  - Nova tabela `transferencia_unidade` com snapshot JSONB dos dados do aluno (nome, nascimento, gênero, contato, ParQ, atestado, turma origem)
  - Backend: service, controller e routes para criar, criar em lote, listar enviadas/recebidas/histórico, aceitar e cancelar transferências
  - Frontend: página Transferências com 3 abas — **Fila** (selecionar alunos + unidade destino), **Recebidas** (intenções de outras unidades), **Histórico** (processadas)
  - Modal AceitarTransferenciaModal com cascata Professor→Turma (mesmo padrão do RestoreModal)
  - Seleção múltipla de alunos na grade + dropdown de unidade destino
  - Sidebar com link 🔀 Transferências + rota `/transferencias`
  - Migration 028: `transferencia_unidade` com índices em `tenant_id` e `tenant_destino`, RLS desabilitado

## [v2.72.0] - 2026-08-31
### Feat
- **Export Frequência: "Exclusão" / "Transferência" na coluna Anotações**
  - Query `enrollment_period` agora busca campo `motivo`
  - Quando aluno foi excluído (`motivo='exclusao'`) ou transferido (periodo fechado + novo periodo em outro grupo com `motivo='transferencia'`), coluna Anotações mostra `Exclusão` ou `Transferência`, suprimindo anotações e justificativas

## [v2.71.4] - 2026-08-31
### Fix
- **Export Frequência: linhas pré-dispostas abaixo de Observações removidas**
  - Removidas 5 linhas vazias com borda abaixo do header "Observações"
- **Export Frequência: motivos repetidos comprimidos na coluna Anotações**
  - Justificativas agrupadas por motivo: dias repetidos comprimidos (ex: `4,13-Questão de saúde|6-Atestado` em vez de `4-Questão de saúde|6-Atestado|13-Questão de saúde`)

## [v2.71.3] - 2026-08-31
### Fix
- **502 Bad Gateway na exportação frequência** — OOM/explosão O(N²)
  - Causa raiz: `alunoPeriodosPorData` iterava dia-a-dia de `data_inicio` até `data_fim`; com `data_fim=NULL` (matrícula ativa), fallback `9999-12-31` causava ~2.9M iterações síncronas por matrícula → OOM/proxy timeout
  - Substituído loop dia-a-dia por interval-based lookup (comparação de strings YYYY-MM-DD, sem iteração)
  - Query `enrollment_period` filtrada por sobreposição com período do relatório
  - Pré-indexação de logs, eventos, anotações e justificativas em Maps (elimina `.find()` O(N) em loops O(students × days))
  - Removido `exportacaoRoutes.ts` (dead code, nunca importado)

## [v2.69.3] - 2026-08-26
### Fix
- **Export Frequência: alunos excluídos e transferidos agora aparecem no relatório**
  - Removido filtro `.eq('ativo', true)` da query de alunos — excluídos (`ativo = false`) mantêm `turma_id` preservado e agora são incluídos
  - Adicionada query de `enrollment_period` para reconstruir histórico de turmas — alunos transferidos mid-month aparecem na turma antiga E na nova
  - Filtro da folha por turma reescrito: inclui aluno se `turma_id === grupoId` OU se tem enrollment ativo com esse `grupoId` no período

## [v2.69.2] - 2026-08-26
### Fix
- **Export Frequência: campo "Local" sempre mostrava "Piscina Bela Vista"** independente da unidade
  - `exportacaoService.ts`: mapeamento `TENANT_LOCAL` (tenantId → nome do local), substitui valor hardcoded — ex.: `parque` → `Piscina Parque`, `sao-matheus` → `Piscina São Matheus`

## [v2.69.1] - 2026-08-26
### Fix
- **CardAula: TempWheels de temperatura compactos e menos sensíveis**:
  - Layout flex row lado a lado (Externa | Piscina) em vez de empilhados — ocupa metade da altura vertical
  - Botões +/− reduzidos de 40px para 32px (`w-8 h-8`), label encurtado (`text-xs`)
  - Wheel throttle: `accumDelta` só reagir quando deltaY acumulado ≥ 30px (antes reagia a cada tick)
  - Touch threshold: 15px → 25px (evita acionamento acidental ao rolar o modal)
  - CSS: `touch-none` → `touch-manipulation` (permite scroll nativo do modal ao arrastar sobre o wheel)
- **Scroll mobile corrigido em 4 modais** — adicionado `max-h-[90vh] overflow-y-auto` no container:
  - `TurmaModal` (antes sem scroll — formulário longo ficava inacessível em telas pequenas)
  - `PlanningModal`
  - `JustificativaModal`
  - `RestoreModal`

## [v2.69.0] - 2026-08-26
### Feat
- **Ordenação por coluna nos grids de Frequência por Aluno e Frequência por Turma**: headers clicáveis com ciclo ASC → DESC → remover, indicador ▲/▼, ordenação numérica para % e string para Nome/Turma/Horário
  - `TabFrequenciaAluno.tsx`: ordenável por Nome (default ASC), Turma e %
  - `TabFrequenciaTurma.tsx`: ordenável por Turma (default ASC), Horário e %

### Fix
- **Banner "Nova versão disponível" nunca aparecia**: `version.json` gerado com chave `version` mas `version.ts` lia `data.versao` (undefined) — `buscarUltimaVersao()` sempre retornava null
  - `version.ts`: `data.versao` → `data.version` (+ interface `VersaoInfo` atualizada)

## [v2.68.0] - 2026-08-26
### Feat
- **Card de Aula: inputs de temperatura com scroll wheel e slider de cloro colorido**
  - Novo componente `TempWheel`: `[−] 26.0 [+]` com step 0.5, scroll wheel no desktop (`onWheel`) e arraste vertical no mobile (`onTouchMove` com threshold 15px), range configurável (exterior ±10–50°C, piscina 15–40°C)
  - Novo componente `CloroSlider`: slider customizado com thumb branco + track dinâmico — cor muda conforme faixa: cinza (0–0.5), 3 tons de amarelo (1–3), abóbora/laranja claro (3.5–5), laranja escuro (5.5–7). Valor exibido acima do slider em cor correspondente
  - Removidos `tempExternaInput`/`tempPiscinaInput` (estados string), `parseDecimal`, `<input type="text">` e `<input type="range">`
  - Sem migration

## [v2.67.5] - 2026-08-26
### Fix
- **Propagação de card_aula entre índices preservava temperaturas incorretamente** (reportado por São Matheus): ao re-salvar um índice anterior (ex: Aula 1), seu `criado_em` ficava mais recente, e a lógica de leitura passava a propagar os dados do índice anterior em vez do próprio índice
  - `CardAula.tsx`: lógica reescrita — busca primeiro registro com `indice_aula === indiceAula` (match exato); só propaga de índice anterior (`< indiceAula`, maior índice) se não existir registro próprio
  - `cardAulaService.ts`: separado insert/update — `criado_em` só é definido no insert, preservado no update (antes era sobrescrito toda vez, quebrando propagação de outros índices)
  - Sem migration

## [v2.67.4] - 2026-08-20
### Fix
- **Banner "Nova versão disponível" não aparecia**: o `version.json` é gerado dentro de `dist/` e, portanto, entrava no **precache do service worker** (`precacheAndRoute(self.__WB_MANIFEST)`). O SW antigo em controle servia o `version.json` antigo do seu cache, então `buscarUltimaVersao()` (versão nova do servidor) nunca era vista — `cache: 'no-store'` não adianta porque a requisição é interceptada pelo SW
  - `sw.ts`: `version.json` **excluído do precache** (filtro no `__WB_MANIFEST`) e ganhou rota `NetworkOnly` dedicada — a checagem de atualização sempre busca a versão no servidor
  - Sem migration

## [v2.67.2] - 2026-08-20
### Fix
- **Categoria do aluno agora usa a idade do ano de nascimento, não a idade real**: a categoria era calculada pela idade exata (com ajuste de mês/dia do aniversário), fazendo alunos com mesmo ano de nascimento mas datas próximas de aniversário caírem na mesma categoria — ex.: Jorge (09/10/2015) e Carlos (03/05/2016), ambos com 10 anos reais em 20/08/2026, ficavam em `Mirim II`; pela regra da idade do ano Jorge (2026−2015=11) é `Petiz I` e Carlos (2026−2016=10) é `Mirim II`
  - `frontend/src/utils/formatters.ts`: novo helper `calcIdadeDoAno(dataNascimento?)` = `anoAtual − ano de nascimento` (sem ajuste de mês/dia); `calcIdade` (idade real) mantido para a coluna Idade do grid
  - `Alunos.tsx` (filtro/sort/display de Categoria) e `AlunoModal.tsx`: categoria calculada via `calcCategoria(calcIdadeDoAno(...))`
  - `backend/src/utils/categoria.ts` (novo, módulo puro): `calcularCategoria` passa a usar a idade do ano; `alunosService.ts` importa/re-exporta de lá (era definida inline com a lógica de idade real)
  - `relatoriosService.ts` (`demografico`): categoria recalculada on-the-fly via `calcularCategoria(a.data_nascimento)` em vez do valor congelado `a.categoria` armazenado no banco
  - Novos testes `formatters.test.ts` (`calcIdadeDoAno` + cenário Jorge/Carlos) e `backend/src/utils/__tests__/categoria.test.ts`
  - Sem migration

## [v2.67.0] - 2026-08-11
### Feat
- **Justificativa com motivo "Outro" e campo de texto livre**: ao abrir o modal de justificativa com um motivo que não pertence à lista padrão (motivo custom salvo em registro anterior), o select passa a apresentar "Outro" com o texto já preenchido
  - `JustificativaModal.tsx`: novo helper `ehOutroCustom` (motivo de fora de `MOTIVOS` → "Outro"), estado `outroTexto` + input "Outro (descreva)" (`maxLength 30`) renderizado quando `motivo === 'Outro'`; `handleSave` registra o texto digitado como motivo (`outroTexto.trim() || 'Outro'`); `useEffect` de reset ao abrir/alterar data/motivo
  - Sem migration

## [v2.66.3] - 2026-08-11
### Fix
- **Faixa etária "maior de 16" agora aceita todas as variantes no motor climático**: a lógica de cancelamento/justificativa só reconhecia `+ 16 anos`, `+16 anos` e `+16`; outras grafias (`>16`, `> 16 anos`, `16+`, `16 + anos`, case-insensitive) faziam alunos maiores de 16 receberem cancelamento (em vez de justificativa) na faixa de 23-25°C
  - `climateEngine.ts` (frontend + backend): novo helper exportado `isFaixaEtariaMaior16(faixa?)` que normaliza a string (lowercase, remove espaços e "ano(s)") e aceita `+16`, `>16` e `16+`
  - `climateEngine.ts`: `getTempPiscinaSugestao` usa o helper (remove as comparações hardcoded)
  - `extrapolarService.ts`: `extrapolarPorLabel` usa o helper nos 3 pontos (isMaior16, motivoMenores, motivoMaiores16)
  - Novos testes `climateEngine.test.ts` (frontend + backend): variantes de +16/>16/16+ e a exceção 23-25°C
  - `.gitignore`: + `relatorio_mensal_preview*.xlsx` (artefatos de preview)
  - Sem migration

## [v2.66.2] - 2026-08-07
### Fix
- **Coluna "Anotações" do relatório de Frequência sem espaçamento**: itens separados por `|` agora sem espaços (`4-Questão de saúde|6-Atestado`), inclusive quando há anotações + justificativas misturadas
  - `exportacaoService.ts` (`gerarFrequenciaXLSX`): `.join('|')` no lugar de `.join(' | ')`
  - Sem migration

## [v2.66.1] - 2026-08-07
### Fix
- **Coluna "Anotações" do relatório de Frequência exclui justificativas extrapoladas (log da piscina)**: o motor climático extrapola presença para as turmas do label quando a piscina está fria, criando logs `chamadas_log` com `status: 'justificado'` e `origem: 'extrapolado'` (ex.: "Água muito fria") — essas entradas automáticas apareciam na coluna Anotações junto com as justificativas reais
  - `exportacaoService.ts` (`gerarFrequenciaXLSX`): o filtro de justificativas da célula Anotações agora exige `l.origem === 'manual'` — a coluna mostra apenas anotações de `anotacoes_alunos` do mês e justificativas registradas manualmente (JustificativaModal/afastamento), sem alterar grid/modal do app
  - Sem migration

## [v2.66.0] - 2026-08-07
### Feat
- **Coluna "Anotações" do relatório de Frequência (Configurações → Exportar Frequência) agora é preenchida com anotações do aluno e justificativas dentro do mês**: antes a célula mostrava apenas a primeira anotação do `anotacoes_alunos` (sem filtro de mês) e ignorava justificativas
  - `exportacaoService.ts` (`gerarFrequenciaXLSX`): célula Anotações montada como `[...anotacoesMes, ...justifLinhas].join(' | ')`
  - **Justificativas**: derivadas de `chamadas_log` (já filtrado pelo mês) com `status === 'justificado'` e `grupo_id` igual a `aluno.id` ou `aluno.turma_id`; dedupe por `data` (mesmo critério do lookup de status), ordenadas por data; formato compacto `${dia}-${motivo}` (dia sem zero à esquerda, ex.: `4-Consulta médica | 10-Atestado`)
  - **Anotações**: filtradas por `criado_em` no mês/ano do relatório e agregadas **todas** (não só a primeira); anotações inline de `chamadas_log.motivo` em dias de P/F **não** entram (escopo: apenas `anotacoes_alunos`)
  - Célula vazia quando não há anotação nem justificativa no mês; estilo mantido (`size 8 italic`)
  - Sem migration

## [v2.65.1] - 2026-08-06
### Fix
- **Atestado não retroage mais a datas anteriores no modal de justificativa**: o `JustificativaModal` era aberto com `data = primeiroDiaJustificado(aluno.id)`, que quando o aluno não tinha `J` no mês caía no fallback `dias[0]` — o **primeiro dia letivo do mês** (ex.: 04/08), anterior a hoje. Ao aplicar "Atestado" com N dias, o `aplicarAfastamento` marcava `J` a partir dessa data antiga, sobrescrevendo presenças reais de dias passados e enchendo a lista "Justificativas do mês" com datas anteriores
  - `DataGrid.tsx`: novo helper `diaFocoJustificativa()` que ancora o modal no **dia em foco** — `selectedDate` (coluna clicada) se for dia letivo do período; senão o primeiro dia letivo `>= hoje`; senão o último dia do período. Removido `primeiroDiaJustificado`
  - `DataGrid.tsx`: `indiceAula={indiceAtual}` no modal em vez do `0` hardcoded (header "Aula X" correto)
  - Sem migration

## [v2.65.0] - 2026-08-06
### Feat
- **Total de alunos na página Alunos reage aos filtros**: label discreto (`text-xs text-gray-400`) à direita do campo de busca exibindo `X alunos` — com busca/filtro de coluna ou modo ativo mostra `X de Y alunos`. Baseado no array `processed` (já filtrado), então responde a busca, filtros de coluna e modos de alocação/transferência/rematrícula
  - `Alunos.tsx`: `temFiltro` computado + SearchInput em container `flex items-center justify-between` com o contador

## [v2.64.1] - 2026-08-05
### Fix
- **Scheduler de notificações usa o fuso local (BRT), não UTC**: `notificationScheduler.ts` comparava `horarios`/`dias_semana` de `notificacoes_config` (hora local do professor) contra o relógio UTC do servidor Render — a notificação configurada para 06:00 disparava às 06:00 UTC = 03:00 BRT (e após 21:00 BRT o dia em UTC já era o próximo, pulando o match de `dias_semana`). Agora `getCurrentHorario()`/`getCurrentDiaSemana()` calculam hora/dia via `Intl.DateTimeFormat` no fuso `NOTIF_TIMEZONE` (env, default `America/Sao_Paulo`) — independe do TZ do servidor
  - `notificationScheduler.ts`: `getPartIntl` (Intl + `formatToParts`), `NOTIF_TIMEZONE` de env, log de diagnóstico no startup (`fuso`, `horaLocal`, `dia`, `horaUTC`)
  - `.env.example`: adicionado `NOTIF_TIMEZONE=America/Sao_Paulo`
  - Sem migration

## [v2.64.0] - 2026-08-05
### Feat
- **Clear button (X) nas justificativas do mês**: cada item da lista "Justificativas do mês" no `JustificativaModal` agora tem um botão `X` à direita que remove aquela justificativa (`status` volta para vazio, `origem: 'manual'`), com undo (Desfazer reaplica o J). O item some da lista ao vivo, sem fechar o modal
  - `Chamadas.tsx`: novo `handleLimparJustificativa(alunoId, data)` (guarda se o log é `justificado`, empilha undo tipo `presenca` com `statusAntigo: 'justificado'`, remove do `logs`, `agendarSalvamento` com `status: null`) + prop `onClearJustificativa` ao `DataGrid`
  - `DataGrid.tsx`: prop `onClearJustificativa?.(alunoId, data)` repassada ao `JustificativaModal`
  - `JustificativaModal.tsx`: prop `onClearJustificativa?` + botão `X` em cada `<li>` (hover vermelho, `title`/`aria-label`)

## [v2.63.1] - 2026-08-05
### Fix
- **Lista "Justificativas do mês" mais limpa**: o item de justificativa deixou de exibir o badge `J` e o separador `—`, ficando apenas `04/08 Consulta médica` (data + motivo) no modal de justificativa

## [v2.63.0] - 2026-08-05
### Feat
- **Justificativa com Atestado aplica J por dias corridos + novas opções de motivo**
  - `JustificativaModal`: ao selecionar **Atestado**, aparece o input "Qtd. de dias (afastamento)" — ao salvar com valor ≥ 1, o sistema conta os dias corridos **a partir da data em foco** e aplica `J` (justificado) nos dias de aula (dias da semana da label), com motivo `Atestado` (as células aparecem na lista "Justificativas do mês")
  - **Novas opções de motivo**: `Consulta médica`, `Atestado`, `Problema familiar`, `Questão de saúde`, `Falta de transporte`, `Trabalho`, `Outro` (removidos `Médico`, `Falta justificada pelo responsável` e `Condição climática`; default = `Consulta médica`)
  - `Chamadas.tsx`: extraído helper `aplicarAfastamento(alunoId, dataInicial, dias, motivo?)` (núcleo do cálculo de dias corridos + undo via case `'afastamento'` + `agendarSalvamento`); `handleAfastamento` das anotações passa a chamá-lo a partir de hoje; `handleSaveJustificativa` ganhou o parâmetro `dias?` e chama o helper quando Atestado com dias
  - `DataGrid.tsx`: prop `onSaveJustificativa` repassa `dias?` ao salvar
  - Sem migration (não toca no banco)

## [v2.62.0] - 2026-08-05
### Feat
- **Justificativa via ações sem destaque no nome + registro no modal + ícone destacado** (`DataGrid.tsx` + `JustificativaModal.tsx`)
  - `temAnotacao` ignora logs com `status === 'justificado'` — registrar justificativa pelas ações **não deixa mais o nome do aluno azul**; anotações reais (AnotacoesModal) e anotações inline continuam destacando em azul
  - Novos helpers `listarJustificativas(alunoId)` (todas as `{ data, motivo }` com `status 'justificado'` do aluno no período, ordenadas por dia) e `temJustificativa(alunoId)`
  - **Ícone Justificativa (StickyNote) da coluna Ações destacado** quando o aluno tem registro: fundo amarelo + `ring` (claro/escuro); sem registro mantém o estilo atual — identificação visual de que há justificativa salva
  - **JustificativaModal**: nova seção "Justificativas do mês" lista **todas** as justificativas do aluno no período (`J dd/mm — motivo`), com scroll (`max-h-32`); quando não há registros, mostra "Nenhuma justificativa registrada neste mês." Selector de motivo permanece para registrar/editar

## [v2.61.2] - 2026-08-05
### Fix
- **CardAula — inputs de temperatura sem "0" preso**: os campos de Temperatura Externa/Piscina trocaram de `<input type="number">` controlado (que dessincronizava o display — ex.: editar 22 para 16 mostrava `016`, embora o valor salvo ficasse certo) para `type="text"` + `inputMode="decimal"` com estado de display em string e parse numérico (`parseDecimal`, aceitando vírgula pt-BR). `onBlur` normaliza o display a partir do número (vazio/inválido → último valor válido)
- **Clima atual, real no CardAula e WeatherWidget**: a URL da Open-Meteo em `backend/src/utils/weather.ts` agora inclui `current=temperature_2m,weather_code,is_day,precipitation`; `obterClima()` (`chamadasService`) passa a retornar `temperatura`/`weatherCode` **do clima atual** (fallback para o daily do dia se `current` indisponível). O `raw.daily` é preservado (Calendário continua funcionando) e o cache segue em **2h** (decisão do usuário)

## [v2.61.0] - 2026-08-05
### Fix
- **Atualização de versão confiável e sem tela branca** (Configurações → Atualizações + banner)
  - `sw.ts`: `self.skipWaiting()` removido do install — o SW novo fica em `waiting` (detecção por `reg.waiting` volta a funcionar) e "Atualizar agora" ativa via `SKIP_WAITING`; sem a ativação forçada no meio da sessão, a tela branca após atualizar some
  - `sw.ts`: navegações (`request.mode === 'navigate'`) trocadas de `CacheFirst` → `NetworkFirst` (cacheName `html-cache`, timeout 3s) e registradas **antes** de `precacheAndRoute` — o `index.html`/rotas SPA passam a ser buscados do servidor a cada abertura, então o app abre sempre na última versão mesmo sem banner
  - `sw.ts`: `CacheFirst` mantido apenas para `style/script/font` (assets com hash, imutáveis)
  - `vite.config.ts`: plugin `closeBundle` gera `dist/version.json` com `{ version: __APP_VERSION__ }` no build; `navigateFallback: '/index.html'` no VitePWA (SPA offline)
  - Novo `utils/version.ts`: `buscarUltimaVersao()` (fetch `/version.json` com `cache: 'no-store'`) + `compararVersoes()` (semver)
  - `Configuracoes.tsx`: `verificarAtualizacoes` agora compara `__APP_VERSION__` com o `version.json` do deploy (determinístico, independente de SW — não "mente" mais "versão mais recente"); fallback SW se `version.json` indisponível; mostra a versão nova detectada
  - `useUpdateChecker.ts`: banner passa a usar a mesma checagem de `version.json` (mount + 30min + `visibilitychange`) — alerta consistente
  - `public/_headers` (novo): `Cache-Control: no-cache` para `/sw.js`, `/version.json` e `/index.html` no Cloudflare Pages
  - `usePushNotifications.ts`: registro do SW independente de `'PushManager' in window` — PWA/banner/offline funcionam mesmo sem suporte a push
  - `README.md`: build command do Cloudflare Pages documentado com `git fetch --tags --unshallow` (versão correta via `git describe --tags`)

## [v2.60.0] - 2026-08-01
### Feat
- **Export Frequência → Relatório Mensal**: polimento de estilos no `relatorioMensal.xlsx`
  - `wrapText` removido de todas as células do relatório (headers, status sugerido, anotações) — texto não quebra mais linha
  - Header do grid: coluna B (espaçador) agora recebe a mesma cor dos demais headers (`FF1F4E79`)
  - Header do clima (grupo 2): cor `FF1F4E79` estendida em todas as colunas até a última do grupo 1 (coluna Anotações) — antes só até a coluna Status Sugerido
  - Header "Observações" (grupo 3): cor `FF2E75B6` estendida em todas as colunas até a última do grupo 1
  - Status Sugerido: conteúdo alinhado à esquerda (header permanece centralizado)

## [v2.59.0] - 2026-08-01
### Feat
- **Export Frequência → Relatório Mensal detalhado** (`relatorioMensal.xlsx` como referência): cada folha de turma agora usa o layout novo do template
  - Colunas `Nome | (vazia) | Whatsapp | parQ | Data Nasc. | dias | Anotações` (antes: Nome/Whatsapp/parQ/Aniversário/dias/Anotações)
  - Cabeçalho com `Nível:` e `Mês:` reposicionados (E/F), merges `D1:M1`/`D2:M2` dinâmicos conforme nº de dias letivos
  - **Tabela diária de clima** no rodapé de TODAS as folhas: `Dia | Piscina °C | Externa °C | Cloro ppm | Clima | Sensação | Status Sugerido` (uma linha por dia letivo), alimentada de `card_aula` (fallback `chamadas_log`)
  - Piscina < 25°C exibe `❄` + linha de legenda `❄ = água < 25°C (água muito fria)`
  - Status Sugerido: evento do calendário (`Ponte`/`Feriado`/etc.) > `Aula NORMAL` > `JUSTIFICADA — {motivo}` > `CANCELADA — {motivo}`

## [v2.58.0] - 2026-08-01
### Feat
- **Janela de Rematrículas**: novo botão "Rematrículas" ao lado de "Período Letivo" (Calendário) abre modal com `rematricula_inicio`/`rematricula_fim`; intervalo exibido na barra de período; `calendarioService.salvarPeriodo` agora persiste a janela (com `null` para datas vazias)
- **Modo "Rematrículas" no grid de Alunos**: disponível **só dentro da janela configurada** (botão desabilitado fora dela, com tooltip do intervalo). Filtra alunos sem ParQ, checkboxes + "Rematricular selecionados" → `par_q=true` + `par_q_data=hoje` via `PUT /alunos/:id { acao: 'rematricula' }`
- **Rematrícula NÃO mexe em `enrollment_period`** — preserva a progressão de nível do aluno; case `rematricula` no `alunosController` só passa pelo update de aluno
- `par_q_data` (data da assinatura do ParQ) registrado também ao marcar ParQ = Sim no AlunoModal
- Migration `026_rematricula_parq.sql`: `alunos.par_q_data DATE` + `periodos_letivos.rematricula_inicio/fim DATE` (**executar no Supabase**)

## [v2.57.0] - 2026-08-01
### Feat
- **Bloqueio de presença sem ParQ**: aluno com `par_q !== true` (vazio ou "Não") não alterna mais P/F/J no grid de chamada — `handleCellClick` retorna cedo, célula ganha `cursor-not-allowed` + tooltip "ParQ pendente — registre o ParQ do aluno" e o nome recebe destaque âmbar com tooltip "ParQ pendente — aluno sem aptidão (ParQ) para participar"
- Prioridade visual no nome: atestado (vermelho) > ParQ (âmbar) > anotação (azul)
- Alocação e cadastro de ParQ (AlunoModal) permanecem liberados; sem migration

## [v2.56.0] - 2026-07-31
### Feat
- CardBO: **"Raios e Trovões"** agora é tipo de cancelamento (extrapola `cancelado` para todas as turmas do label, via_1)
- CardBO: checkbox **"Cancelar aula na matriz"** exclusivo para **"Manutenção/Incidente"** (padrão desmarcado) — marcado, extrapola cancelamento; desmarcado, mantém comportamento atual (só metadados BO)
- Backend `salvarCardBO` aceita `cancelar_aula`; `CANCELAMENTO_TIPOS` sincronizado (frontend + backend)

## [v2.55.1] - 2026-07-31
### Fix
- Motor de clima: para faixa etária "+ 16 anos" com água entre 23°C e 25°C, o motivo passou de "Água fria para maiores de 16" para **"Água muito fria"** (status `FALTA_JUSTIFICADA` inalterado) — alinha `frontend` e `backend/src/utils/climateEngine.ts` ao caminho manual do `extrapolarService.ts` (que já usava "Água muito fria")

## [v2.55.0] - 2026-07-31
### Feat
- **Aviso automático de atualização**: novo hook `useUpdateChecker.ts` detecta nova versão via service worker (no mount, a cada 30 min e ao voltar à aba); novo `UpdateBanner.tsx` (banner âmbar fixo no topo com "Atualizar agora" + X dispensável por sessão), renderizado no `ProtectedLayout` abaixo do `ConnectionBanner`

## [v2.54.0] - 2026-07-31
### Feat
- Login expira em **7 dias** (antes 24h): `JWT_EXPIRES_IN = 604800` exportado no `authService.ts`; cookies `httpOnly` (login, primeiro acesso, admin) usam `JWT_EXPIRES_IN * 1000` — fonte única de verdade
- **Sessão expirada**: `AuthContext` decodifica `exp` do JWT no mount (`isTokenExpirado`), força logout e marca `sessionExpirada` se vencido; `api.ts` dispara `auth:session-expired` no 401 (exceto `/auth/*`); banner âmbar dismissível no `Login.tsx`
- **Alerta de sem conexão**: novo hook `useOnlineStatus.ts` (`navigator.onLine` + listeners) e `ConnectionBanner.tsx` (banner vermelho fixo, não-dispensável, some ao reconectar) renderizados no `ProtectedLayout` e no `Login`

## [v2.53.4] - 2026-07-31
### Removed
- Pasta `documentação/` (kit replicável) removida do repositório — extraída para uso em novos projetos

## [v2.53.0] - 2026-07-31
### Feat
- `Alunos.tsx`: coluna Ações — emojis `✏️`/`↔️`/`🗑️` → ícones `lucide-react` `Pencil`/`Unlink`/`Trash2` (16px) com tooltips

## [v2.53.2] - 2026-07-31
### Docs
- `init-projeto.{sh,ps1}`: modo raiz — roda na raiz do projeto (sem subpasta), com detecção automática (raiz vazia → git init + hooksPath; projeto existente → adiciona só o que falta, preserva README/código). Flags `--forcar`/`-Forcar`
- `documentação/README.md`: documenta os dois fluxos (do zero e aperfeiçoar)

## [v2.51.0] - 2026-07-31
### Feat
- Colunas de ação com ícones `lucide-react` (antes botões de texto):
  - `Turmas.tsx`: Editar/Remover → `Pencil`/`Trash2` com tooltip
  - `Exclusoes.tsx`: Restaurar/Ocultar → `RotateCcw`/`EyeOff` com tooltip
  - `DataGrid.tsx`: Just/Hist/Del → `StickyNote`/`History`/`Trash2` (coluna `min-w` 90→70px)
  - `TabFrequenciaAluno.tsx`: Ver → `Eye` com tooltip
- Todos os botões com `title`/`aria-label` e classes `dark:` preservadas

## [v2.48.6] - 2026-07-29
### Fix
- `DataGrid.getStatus`: `alunoLog?.status !== undefined` prioriza `null` explícito do aluno sobre fallback turma-level (CardAula/BO não sobrepõe célula limpa)
- Grid exibe célula vazia após "Limpar este dia/tudo" mesmo com logs turma-level ativos

## [v2.48.5] - 2026-07-29
### Fix
- Restaura optimistic update (`setLogs` deleta entries) + `await carregarLogs()` no final
- Merge do `carregarLogs` funciona: entradas deletadas localmente → server adiciona log `null`
- Extrapolação (`origem: 'extrapolado'`) não interfere

## [v2.48.4] - 2026-07-29
### Fix
- Tenta estratégia server-first: remove `setLogs` optimistic, `carregarLogs` sync
- Revertido em v2.48.5 (merge não sobrescreve `origem: 'manual'`)

## [v2.48.3] - 2026-07-29
### Fix
- `handleLimparDia`: usa `dateHeaderClickData || dias[0]` (respeita data selecionada no grid)
- Modal: data em formato BR (`toLocaleDateString('pt-BR')`)
- `handleLimparDia`/`handleLimparTudo`: async, `filaSalvamento` direto + `await processarFila()` antes de fechar modal

## [v2.48.2] - 2026-07-29
### Fix
- Dropdown "Limpar": `e.stopPropagation()` no botão + `setTimeout(0)` — impedia dropdown de abrir (fechava na hora pelo listener do window)

## [v2.48.1] - 2026-07-29
### Fix
- "Invalid Date" nas anotações: `new Date(a.criado_em + 'Z')` → `new Date(a.criado_em)` (criado_em já vem com timezone do Supabase)

## [v2.48.0] - 2026-07-29
### Feat
- Anotação "afast X dias" / "atest X dias" / "afastamento X dias" / "atestado X dias" auto-aplica "J" (justificado) nos dias de aula do período
- `handleAfastamento`: parseia label (Ter/Qui → [2,4]), itera N dias corridos de hoje, justifica cada dia de aula
- Undo: `{ type: 'afastamento' }` restaura todos os status de uma vez
- `parseDiasFromLabel` exportado de `chamadaUtils.ts`

## [v2.47.0] - 2026-07-29
### Feat
- AnotacoesModal: remove auto-save (debounce 800ms); salva **só no Enter** (sem Shift) ou ao **fechar** com texto pendente
- DataGrid: **clique simples** na data seleciona a coluna (`selectedDate`, highlight `bg-blue-50`), **clique duplo** abre CardAula
- `onDateHeaderDoubleClick` + `selectedDate` prop em DataGrid e Chamadas.tsx

## [v2.46.1] - 2026-07-29
### Fix
- Migration 024: `ALTER TABLE anotacoes_alunos DISABLE ROW LEVEL SECURITY` (causava 500 ao criar anotação)

## [v2.46.0] - 2026-07-29
### Feat
- Botão "Limpar" → split dropdown com duas opções: **🗓️ Limpar este dia** (só data selecionada) e **🧹 Limpar tudo** (todos os dias do período)
- `handleLimparDia` / `handleLimparTudo` com undo próprio
- `MAX_UNDO`: 10 → 20
- `UndoAction.type`: `'limpar_dia'` | `'limpar_tudo'`

## [v2.45.3] - 2026-07-29
### Fix
- Sidebar começa recolhida em mobile: `useState(() => window.innerWidth < 768)` em vez de `false` fixo

## [v2.45.2] - 2026-07-29
### Fix
- Admin mode mobile: 6 toques rápidos (1.5s) no título "Fiz! App" ativa o painel admin (além do `Ctrl+Alt+A` para desktop)

## [v2.45.1] - 2026-07-29
### Fix
- HARD RESET: "Não há desfazer" → "Não há como desfazer."; botão "Executar HARD RESET" → "EXECUTAR"

## [v2.45.0] - 2026-07-29
### Feat
- Admin login via `POST /auth/admin-login`: valida `adminKey` contra env var, retorna JWT com `professorId: 'admin'`
- `AuthContext.adminLogin()`: guarda sessão admin no localStorage com `isAdmin: true`
- Login.tsx: botão `🔑 Entrar como Admin` no painel Ctrl+Alt+A
- `AuthState.isAdmin` opcional

## [v2.44.2] - 2026-07-29
### Fix
- AnotacoesModal: Enter salva imediatamente + flush ao fechar
- AnotacoesModal: refatora fluxo verificar-atestados — alerta de atestado direto no modal (remove endpoint separado)
- Tooltip do aluno no grid: prioridade alerta atestado > anotação azul > normal
- Card Atualizações em Configurações com verificar versão e hard refresh

## [v2.44.1] - 2026-07-29
### Fix
- CardAula e CardBO: `max-h-[90vh] overflow-y-auto` para scroll em telas pequenas

## [v2.44.0] - 2026-07-29
### Feat
- `formatarNomeMobile` com resolução de colisão (nome curto + primeira letra do sobrenome)
- Aplicado em DataGrid, Alunos, Exclusoes, TabFrequenciaAluno (apenas mobile: `sm:hidden`)

## [v2.43.0] - 2026-07-29
### Feat
- Rollback (DELETE professor) em `primeiroAcessoService` quando CSV falha
- `clearDataService` expandido: deleta 12+ tabelas (alunos, turmas, professores, chamadas, anotações, planejamentos, calendário, logs, card_aula, notificações, períodos letivos, logs_acesso)
- HARD RESET em Configurações > Atualizações (visível apenas em modo dev com `💀`)

## [v2.42.2] - 2026-07-29
### Refactor
- Remove fluxo `verificar-atestados` do backend; alerta de atestado direto no AnotacoesModal
- Tabela `atestados` removida do serviço

## [v2.42.1] - 2026-07-29
### Fix
- Logs de erro no fluxo `verificar-atestados` + chamada no AnotacoesModal

## [v2.42.0] - 2026-07-29
### Feat
- Endpoint `GET /alunos/verificar-atestados` centralizado para buscar alunos com atestado próximo ao vencimento
- Chamado em Chamadas (grid) e Alunos (lista)

## [v2.41.0] - 2026-07-29
### Feat
- Card "Atualizações" em Configurações: botão "Verificar versão" + "Hard refresh" (recarrega service worker + limpa cache)

## [v2.40.1] - 2026-07-29
### Fix
- Tooltip do aluno: `alunosComAtestadoAnotacao` prop, prioridade no nome cell
- Anotação `[Atestado]` incluída no `getTooltipText` do DataGrid

## [v2.40.0] - 2026-07-29
### Feat
- Cria anotação `[Atestado]` automaticamente quando atestado vence em ≤ 60 dias
- Gatilho: ao carregar grid de Chamadas ou lista de Alunos

## [v2.39.1] - 2026-07-29
### Feat
- Alerta de atestado no grid — nome do aluno fica `bg-red-50 text-red-700` quando atestado vence em ≤ 60 dias, com tooltip "Alerta: atestado vence em N dias"
- Prioridade: alerta de atestado > anotação azul > normal

## [v2.38.2] - 2026-07-29
### Fix
- Swipe sidebar: troca touch handlers de JSX inline para `document.body` listeners via `useEffect` com `{ passive: true }`
- Aumenta margem da borda para 40px (compensa safe area iOS)

## [v2.38.1] - 2026-07-29
### Fix
- `useZoom`: `ZOOM_MAX` 150, default portrait 150 / landscape 90, `resetar()` orientado
- `Configuracoes.tsx`: `flex-wrap` no container dos botões de zoom para evitar overflow

## [v2.38.0] - 2026-07-29
### Feat
- Finger slide na sidebar em mobile: fixed overlay com slide `translate-x`, swipe left fecha, backdrop fecha ao tap
- `Sidebar.tsx`: mobile mode `fixed top-[57px]`, `z-40`, swipe-to-close
- `App.tsx`: `mobileOpen` state, `isMobile` detection, touch handlers, backdrop

## [v2.37.1] - 2026-07-29
### Fix
- Exportação XLSX de cancelamentos: remove colunas **Dia**, **Comp. Dia** e **Origem**
- Reordena colunas: Data → Motivo → Horário → Turma → Nível → Professor → Tipo
- Data no formato brasileiro (dd/mm/aaaa)

## [v2.37.0] - 2026-07-29
### Feat
- Dashboard de cancelamentos na aba Cancelamentos dos Relatórios
- 4 stat cards: Total, Motivo + Frequente, Nível + Cancelado, Mês Crítico
- 3 novos gráficos: Evolução Mensal (linha), Por Nível (barra), Por Turno (barra)
- Filtros: Motivo + Nível dropdown + "Limpar filtros"
- Grid de ocorrências intacto (mesmo sort, mesmas colunas)
- Backend: `nivel` adicionado ao select de turmas e retorno de `CancelamentoRegistro`

## [v2.36.0] — 2026-07-28
### Feat
- Duplicar cadastro de aluno em outra turma
- UX refinements no grid de Alunos: remove coluna Status, remove sufixo 'anos', ícones nas ações
- Exportar cancelamentos XLSX (Configurações > Exportar)
- Suporte PWA completo: manifest, instalação, cache offline, push unificado
- Modo escuro completo: ThemeContext + dark: classes em 25+ arquivos
- Histórico do aluno modal com nós de progressão e retenção total

### Fix
- Reautenticação via PIN quando hash ausente/inválido
- Notificações: formatos horário/dias/frequência, solicitação permissão, gerenciamento dispositivos
- Remove restrição de orientação no manifest PWA (portrait)
- `viewport-fit: contain` em vez de `cover` (evita sobreposição de ícones do sistema)
- Dark mode: contraste inputs, calendário grade/dots
- Corrige bloqueio do checkbox 'permitir lançamento retroativo'
- Datas do período letivo em formato PT-BR (dd/mm/aaaa)
- Remove duplicação Nível no nó de progressão
- Mantém turma_label em bold escuro, nível+professor em cinza menor
- Histórico aluno: busca logs por turma (grupo_id) além de UUID; corrige primeiraData; `range()` para +1000 registros

### Refactor
- Simplifica filtros de exportação de cancelamentos para apenas ano + tipo
- Unifica `parseDiasFromLabel`/`gerarDiasLetivos`/`formatMesAno`/`LABEL_ORDER` em `chamadaUtils` (front+back)
- Adiciona professor no nó de progressão do histórico em fonte menor cinza

## [v2.29.8] - 2026-07-27
### Fix
- Fonte export: `C` bold, `j` italic, `*` cinza, `p`/`f` preto padrão
- `cell.font`/`cell.alignment` separados (compatibilidade exceljs)

## [v2.29.7] - 2026-07-27
### Fix
- Export considera eventos do calendário (feriado/ponte/reuniao/evento → `*`)
- Prioridade: calendário > chamada_log em cada célula

## [v2.29.6] - 2026-07-27
### Fix
- Log lookup no export: 1º `aluno.id` (UUID), fallback `aluno.turma_id` (grupo_id)

## [v2.29.5] - 2026-07-27
### Fix
- `@types/*` movidos para dependencies (Render com NODE_ENV=production ignorava devDependencies)
- Build passa no Render

## [v2.29.2] - 2026-07-27
### Fix
- Export: horário HH:MM, STATUS_MAP corrigido, `cancelado` → `C`

## [v2.29.0] - 2026-07-27
### Feat
- Seletor de unidade no login + PIN por unidade no primeiro acesso

## [v2.28.8] - 2026-07-27
### Fix
- Sheet name do Frequência XLSX continha caracteres ilegais para o exceljs (`/`, `:`, `[`, `]`), causando 500. Sanitizado com regex `/[/\\?*\[\]:]/g`

## [v2.28.7] - 2026-07-27
### Docs
- Registra sessão 27/07/2026 na AGENTS.md e CHANGELOG.md

## [v2.28.6] - 2026-07-27
### Fix
- Exportação de Vagas e Frequência: `Configuracoes.tsx` usava `value={p.hash}` (SHA-256) em vez de `value={p.id}` (código de 3 letras), causando "Nenhuma turma encontrada"
- Botão Exportar Frequência desabilitado quando "Todas as turmas" selecionado (removido `!label` do `disabled`)

### Adicionado
- Exportação XLSX de Vagas e Frequência via `POST /api/exportar/vagas` e `POST /api/exportar/frequencia`
- `LABEL_ORDER` para ordenar labels (Ter/Qui antes de Qua/Sex) no frontend e backend
- Label opcional na Frequência — se omitida, exporta todas as labels do professor
- `GET /api/debug/routes` para diagnóstico de rotas Express
- Request logger (`[REQ]`) e log de exportação (`[EXPORT]`) para debug

### Alterado
- Rotas de exportação movidas de router separado para inline no `index.ts`

## [v2.0.0] - 2026-07-10
### Removido
- Página e API de Relatórios (BREAKING CHANGE)

## [v1.10.0] - 2026-07-08
### Adicionado
- **Frequência**: página Relatórios reescrita em 8 componentes modulares com FrequencyMetrics (diasDeAula/aulasDadas + TimeFilterToggle Semana/Mês/Ano), ClassTimelineChart (barras empilhadas horizontais por horário), GridAnalítico (4 quadrantes + 2 rankings) e CancelamentoDashboard (4 KPIs + 4 gráficos recharts)
- **Histórico**: 5 cards de resumo (Total/Ativos/Inativos/Retenção média/Frequência média) + modal detalhado com linha do tempo vertical de EnrollmentPeriods
- **Exportar**: endpoint `POST /relatorios/exportar-cancelamentos` com template .xlsx (exceljs)
- **Backend**: `GET /relatorios/metricas`, `GET /relatorios/timeline`
- **Dependências**: `exceljs` (backend), `jspdf` + `html2canvas` (frontend)

### Alterado
- **Versionamento**: post-commit agora segue SemVer (Conventional Commits): `feat:` → MINOR, `fix:` → PATCH, BREAKING CHANGE → MAJOR
- **Tag v1.9.39** deletada e recriada como **v1.10.0** (MINOR — Vagas agrupadas por horário)

### Corrigido
- `relatoriosService`: `porNivel`/`porMotivo`/etc agora retornam arrays (não Records), `distribuicaoMotivo` inclui cores, adicionado `porPeriodo` em cancelamentos e frequência

### Arquivos novos
- `frontend/src/components/reports/` — 8 componentes (CardIndicadorRelatorio, BarraProgressoRelatorio, TimeFilterToggle, FrequencyMetrics, ClassTimelineChart, GridAnalitico, HistoricoAluno, CancelamentoDashboard)
- `backend/scripts/gerar-template-cancelamentos.ts`
- `backend/src/templates/relatorioCancelamentos.xlsx`

### Arquivos alterados
- `frontend/src/pages/Relatorios.tsx` — reescrito de 576 → ~120 linhas (orquestrador)
- `frontend/src/types/index.ts` — tipos de relatório adicionados
- `backend/src/services/relatoriosService.ts` — metricas, timeline, exportXLSX, melhorias
- `backend/src/controllers/relatoriosController.ts` — novos handlers
- `backend/src/routes/relatoriosRoutes.ts` — novas rotas
- `backend/src/types/index.ts` — tipos de relatório adicionados
- `.githooks/post-commit` — SemVer com Conventional Commits

## [v1.9.5] - 2026-07-05
### Corrigido
- **Extrapolação não chegava ao frontend**: PostgREST limitava a 1000 rows (max-rows default do free plan). Aumentado para 1000000 no Supabase Dashboard + `.limit()` → `.range()` no código
- **Versionamento automático quebrado**: post-commit agora auto-incrementa patch + pula tags conflitantes (orphan tag fora da master)
- **Erros logEngine/notifications no console**: migration 018 cria tabelas faltantes (logs_operacoes, notificacoes_config, notificacoes_subscriptions)

### Adicionado
- **Migration 017**: `chamadas_log.grupo_id` passa de UUID para TEXT, permitindo armazenar `jeftq01` (grupo_id da turma) para extrapolação
- **Migration 018**: tabelas `logs_operacoes`, `notificacoes_config`, `notificacoes_subscriptions`
- `core.hooksPath` fixo em `.githooks` via `prepare` script (package.json)

### Arquivos alterados
- `backend/src/migrations/017_chamadas_log_grupo_id_text.sql` (novo)
- `backend/src/migrations/018_create_missing_tables.sql` (novo)
- `.githooks/post-commit` — auto-incremento + skip conflito
- `backend/src/services/chamadasService.ts` — .limit(100000) → .range(0, 1000000)

## [v1.9.0] - 2026-07-04
### Corrigido
- **Grid mostrava status errado ao navegar entre turmas** — `logs` state mudou de 2D `[alunoId][data]` para 3D `[alunoId][data][indice_aula]`, permitindo que cada slot de aula tenha seu próprio status independente
- **Extrapolação só afetava um grupo_id** — `extrapolarService` reescrito: descobre o `label` da turma origem e aplica o CardAula a TODAS as turmas do mesmo label (todos professores, todos horários), com `maxIndices` dinâmico por grupo
- **Versão incorreta no build Cloudflare** — adicionado `git fetch --tags --unshallow` ao build command para garantir que `git describe --tags` funcione mesmo em clone shallow
- **Lotação de Turmas sempre 0** — lookup usava `t.id` (UUID) mas `alunos.turma_id` agora armazena `grupo_id` (texto). Corrigido para `t.grupo_id`
- **Testes**: 41/41 frontend, 25/25 backend

### Adicionado
- **Coluna "Faixa Etária"** na página Turmas, entre Nível e Professor

### Arquivos alterados
- `backend/src/services/extrapolarService.ts` — reescrito (label-based)
- `backend/src/utils/logEngine.ts` — tipos Operacao estendidos
- `frontend/src/pages/Chamadas.tsx` — logs 3D, todos callbacks atualizados
- `frontend/src/components/grid/DataGrid.tsx` — indiceAtual prop, lookups 3D
- `frontend/src/pages/Turmas.tsx` — fix lotação (t.grupo_id) + coluna Faixa Etária

## [v1.8.1] - 2026-07-04
### Corrigido
- **CardAula não persistia sem tabela `card_aula`** — `obterCardAula` agora tem fallback para `chamadas_log` quando a tabela não existe ou está vazia
- **JustificativaModal abria ao clicar em 'J'** — célula 'J' agora cicla normalmente (P→F→J→vazio); justificativa movida para botão "Just" na coluna Ações
- **CardBO não recarregava logs após salvar** — `onClose` do CardBO nunca chamava `carregarLogs()`; após salvar um BO com cancelamento, o grid permanecia desatualizado até o usuário recarregar manualmente
- **Logs extrapolados poluíam o grid** — `carregarLogs` indexava logs por `(alunoId, data)` ignorando `indice_aula`. Extrapolações em índices N + 1..N+11 sobrescreviam o status do índice atual, fazendo o grid exibir 'J' ou 'C' incorretamente no índice de aula corrente
- **Lotação de Turmas desatualizada** — `Turmas.tsx` só carregava dados no mount; alocações feitas via Alunos/AlunoModal não eram refletidas sem refresh manual da página

### Alterado
- **DataGrid.tsx** — `handleCellClick` não intercepta mais 'justificado'; botão "Anot" substituído por "Just" que abre JustificativaModal no primeiro dia com status `justificado` do aluno (ou `dias[0]` se não houver)
- **ChiCardBO.onClose em Chamadas.tsx** — agora chama `carregarLogs()` após fechar o modal, refletindo imediatamente cancelamentos/BOs no grid
- **carregarLogs** — adicionado filtro `if (log.indice_aula !== indiceAtual) continue` e dependência `indiceAtual` no `useCallback`. Ao paginar entre turmas, os logs corretos são carregados automaticamente
- **Turmas.tsx** — adicionado listener `visibilitychange` que re-executa `carregar()` ao retornar à aba, atualizando lotação em tempo real

### Arquivos alterados
- `frontend/src/components/grid/DataGrid.tsx` — remove intercept de 'J', troca Anot por Just
- `backend/src/services/cardAulaService.ts` — fallback para chamadas_log
- `frontend/src/pages/Chamadas.tsx` — CardBO.onClose chama carregarLogs; carregarLogs filtra por indiceAtual
- `frontend/src/pages/Turmas.tsx` — visibilitychange listener para refresh automático

## [v1.8.0] - 2026-07-03
### Adicionado
- **cardAulaService** — novo serviço dedicado com `salvarCardAula` (upsert em `card_aula` + propagação para `chamadas_log` por `indice_aula`) e `obterCardAula` (leitura por tenant+data, sem necessidade de índice)
- **Clima no header do DataGrid** — badge com `condicao_clima` (ex: "parcialmente nublado") exibido abaixo da data quando CardAula já foi registrado
- **CardAula forçado no primeiro P/F/J** — ao tentar registrar a primeira presença do dia na turma, CardAula abre automaticamente; após salvar, a ação pendente é executada

### Alterado
- **CardAula.tsx** — carregamento migrado de `GET /chamadas/card-aula/:data?indice_aula=...` para `GET /chamadas/card-aula/daily/:data` (sem índice), usando `card_aula` como fonte primária
- **Chamadas.tsx** — adicionado `pendingToggle` para fila de ação pós-CardAula; `cardAulaData` buscado para todos os dias letivos
- **DataGrid.tsx** — nova prop `cardAulaData`; `getCondicaoClima` checa `cardAulaData` antes de `logs`

### Arquivos alterados
- `backend/src/services/cardAulaService.ts` (novo)
- `backend/src/controllers/chamadasController.ts` — delega para cardAulaService
- `backend/src/routes/chamadasRoutes.ts` — nova rota `GET /card-aula/daily/:data`
- `frontend/src/components/modals/CardAula.tsx` — load via daily endpoint
- `frontend/src/pages/Chamadas.tsx` — pendingToggle, cardAulaData fetch
- `frontend/src/components/grid/DataGrid.tsx` — cardAulaData prop, climate badge

## [v1.7.0] - 2026-07-03
### Corrigido
- **CardAula não salvava sem logs existentes** — `salvarCardAula` fazia apenas UPDATE (0 linhas se não houvesse chamadas). Agora faz UPSERT criando linhas com `status: null` para todos os alunos ativos
- **CardAula não restaurava dados salvos** — ao abrir, agora chama `GET /chamadas/card-aula/:data` primeiro; se houver dados prévios, restaura; senão, fallback para API de clima
- **`temperatura_externa` ignorada no backend** — controller não destruturava o campo; service não aceitava o parâmetro. Agora salva em `temperatura_ext`

### Alterado
- **Escalas de temperatura** — externa: step 0.1 → **1°C**; piscina: step 0.1 → **0.5°C**

### Adicionado
- **Migration 013** — colunas `sensacao` (TEXT[]), `status_sugerido` (TEXT), `motivo_sugerido` (TEXT) em `chamadas_log`

### Arquivos alterados
- `frontend/src/components/modals/CardAula.tsx` — restaura dados salvos, steps 1°C e 0.5°C
- `backend/src/controllers/chamadasController.ts` — destrutura `temperatura_externa` e demais campos
- `backend/src/services/chamadasService.ts` — `salvarCardAula` aceita todos os campos, cria linhas se não existirem; `obterCardAula` retorna `temperatura_ext` e novos campos
- `backend/src/migrations/013_add_card_aula_columns.sql` (novo)

## [v1.6.2] - 2026-07-03
### Corrigido
- **FK constraint bloqueia salvamento** — `chamadas_log.grupo_id` tinha FK constraint adicionada acidentalmente via dashboard, violada ao salvar (UUID do aluno != grupo_id). Migration 012 remove a constraint

### Adicionado
- **Migration 012** — `DROP CONSTRAINT IF EXISTS chamadas_log_grupo_id_fkey`

### Arquivos alterados
- `backend/src/migrations/012_drop_grupo_id_fk.sql` (novo)

## [v1.6.1] - 2026-07-03
### Corrigido
- **Erro 500 ao salvar chamadas** — colunas `origem` e `compromete_dia` faltando em produção causavam falha em SELECT (`eq('origem', 'calendario')`) e UPSERT. Migration 011 adiciona as colunas; `aplicarEventoCalendario` agora checa por `status` em vez de `origem`; fallback no `salvar` remove campos inexistentes automaticamente
- **Persistência do índice da turma no grid** — `indiceAtual` salvo/restaurado via `sessionStorage`, mantendo exata posição visual ao navegar entre páginas

### Adicionado
- **Migration 011** — `ADD COLUMN IF NOT EXISTS origem` e `compromete_dia` em `chamadas_log`
- **Log de erro no processarFila** — `console.error` com detalhes do erro de salvamento no frontend

### Arquivos alterados
- `frontend/src/pages/Chamadas.tsx` — persistência de `indiceAtual`, reset condicional no mount inicial, log de erro no catch
- `backend/src/services/chamadasService.ts` — verificação de eventos por `status` em vez de `origem`, fallback removendo colunas inexistentes, erro do Supabase incluído na resposta
- `backend/src/migrations/011_add_missing_columns.sql` (novo)

## [v1.6.0] - 2026-07-03
### Corrigido
- **Feriado não bloqueia células** — `DataGrid.getStatus` agora checa `eventos` do calendário antes de `logs`, bloqueando cliques em qualquer índice de aula
- **Erro 500 ao salvar chamadas** — removido `.select().single()` do `Promise.all` (lançava exceção sem captura). `upsert` agora usa `onConflict` com unique constraint para UPDATE correto em vez de INSERT duplicado
- **Erro 500 ao verificar chamadas existentes** — adicionado `console.error` detalhado em `aplicarEventoCalendario` e `extrapolarPresenca` para diagnóstico

### Adicionado
- **Migration 010** — unique constraint `(tenant_id, data, grupo_id, indice_aula)` em `chamadas_log` + cleanup de duplicatas
- **Persistência de filtros em Chamadas** — `labelSelecionada`, `professorId`, `mes`, `ano` salvos em `sessionStorage` e restaurados ao retornar à página

### Arquivos alterados
- `frontend/src/components/grid/DataGrid.tsx` — `getStatus` checa eventos antes de logs
- `frontend/src/pages/Chamadas.tsx` — persistência via sessionStorage
- `backend/src/services/chamadasService.ts` — upsert com onConflict, remove .single(), add error logging
- `backend/src/migrations/010_add_unique_chamadas.sql` (novo)

## [v1.5.0] - 2026-07-02
### Adicionado
- **Grid Mensal de Chamadas** — matriz alunos × dias com datas futuras desabilitadas, tri-state (P/F/J/C), formatação de nome mobile, capacity bar colorida
- **Climate Engine** — motor de decisão com 3 filtros hierárquicos (clima WMO, piscina, cloro); sugestão final AULA_NORMAL/FALTA_JUSTIFICADA
- **CardAula** — integração Open-Meteo, temperatura externa/piscina, slider cloro, chips sensação, fallback climático, botão "Abrir BO" condicional
- **CardBO** — checkbox Pessoal/Professor, radio compromete aula/dia, tipos de cancelamento (Médica, Manutenção, Raios, Incidente), extrapolação 12 índices
- **AnotacoesModal** — texto por aluno/dia, auto-save debounce 800ms, exclusão, destaque azul no nome quando há anotação
- **JustificativaModal** — 8 motivos pré-definidos, salva status + motivo via callback
- **Undo (10 ações)** — desfaz presença, anotação e limpar com pilha de até 10 ações
- **Auto-save** — debounce de 1000ms, indicador visual (bolinha verde/cinza/vermelha com auto-hide 3s)
- **Botão "Limpar"** — batch limpa status de todos os alunos no índice atual, desfazível
- **logEngine** — `registrarOperacao`, `auditarAcesso`, `calcularOcupacao` para auditoria
- **Capacity Bar** — barra visual verde/amarelo/vermelho com texto dinâmico (vagas/lotado/excedente)
- **Upload de Planejamento** — upload/download/remoção de arquivos (PDF/TXT/CSV/XLS/XLSX) via multer + disco local
- **Professor no AlunoModal** — select "Professor(a)" filtra turmas; relação bidirecional (trocar professor limpa turma)
- **Persistência de Sessão** — `lastSession` mantém Gênero/Turma/Professor/Nível entre cadastros de novos alunos
- **Migration 006** — tabelas `calendario` e `periodos_letivos`
- **Migration 007** — tabela `anotacoes_alunos`
- **Migration 008** — tabela `planejamento_arquivos`
- **Migration 009** — converte `alunos.turma_id` de UUID para `turmas.grupo_id` (chave tríplice)

### Alterado
- `ChamadaFilters.tsx` reescrito — cascata label→professor→horário (labels únicos, grid só renderiza com grupo_id completo)
- `Chamadas.tsx` — estado `labelSelecionada`, `grupoId` computado de label+professorId+horario
- `DataGrid.tsx` — capacity bar, anotacao modal, justificativa modal, intercept de clique em 'J'
- `relatoriosService.ts` — removido JOIN sem FK (causava 500); merge manual no frontend
- `Alunos.tsx` — `turmaMap` key por `t.grupo_id`; `handleAlocar` e dropdowns usam grupo_id
- `AlunoModal.tsx` — todos os lookups/selects de turma por `t.grupo_id`
- `professor_id` em turmas mapeado via `Map<professorId, nome>` no frontend
- Ativo badge substitui checkbox editável (read-only)

### Corrigido
- Fallback de `getCondicaoFromWeatherCode` normalizado para lowercase (combinava com WMO_MAP)
- `CardAula.tsx` — `.catch` e `useState` usam `'parcialmente nublado'` (minúsculo)
- Backend `condicoes` em `chamadasService.ts` normalizado para lowercase
- Reverse mapping `getWeatherCode()` completo — 9 entradas WMO faltantes adicionadas

### Arquivos alterados
- `frontend/src/utils/climateEngine.ts` (novo + modificado)
- `frontend/src/utils/chamadaUtils.ts` (novo)
- `frontend/src/utils/formatters.ts` (+normalizeSearch)
- `frontend/src/components/grid/ChamadaFilters.tsx` (reescrito)
- `frontend/src/components/grid/DataGrid.tsx` (reescrito)
- `frontend/src/components/grid/GridPagination.tsx`
- `frontend/src/components/modals/CardAula.tsx` (reescrito)
- `frontend/src/components/modals/CardBO.tsx` (reescrito)
- `frontend/src/components/modals/AnotacoesModal.tsx` (novo)
- `frontend/src/components/modals/JustificativaModal.tsx` (novo)
- `frontend/src/components/modals/AlunoModal.tsx` (+professorId, +lastSession, +resetCounter, +grupo_id)
- `frontend/src/pages/Chamadas.tsx` (reescrito)
- `frontend/src/pages/Alunos.tsx` (checkboxes, action bar, grupo_id)
- `frontend/src/pages/Turmas.tsx` (lotação via GET /alunos)
- `frontend/src/pages/Calendario.tsx` (upload real)
- `frontend/src/types/index.ts` (+Aluno.turma, +EnrollmentPeriod, +ChamadaLog, +AnotacaoAluno)
- `backend/src/utils/idGenerator.ts` (+generateGrupoId, gerarLabelFromDias)
- `backend/src/utils/logEngine.ts` (novo)
- `backend/src/utils/weather.ts`
- `backend/src/services/chamadasService.ts` (reescrito + logs + audit)
- `backend/src/services/alunosService.ts`
- `backend/src/services/enrollmentService.ts` (logs)
- `backend/src/services/calendarioService.ts` (logs)
- `backend/src/services/relatoriosService.ts` (fix merge)
- `backend/src/services/planejamentoService.ts` (novo)
- `backend/src/services/anotacoesService.ts` (novo)
- `backend/src/controllers/chamadasController.ts` (+compromete_dia)
- `backend/src/controllers/planejamentoController.ts` (novo)
- `backend/src/controllers/anotacoesController.ts` (novo)
- `backend/src/routes/planejamentoRoutes.ts` (novo)
- `backend/src/routes/anotacoesRoutes.ts` (novo)
- `backend/src/index.ts` (+rotas)
- `backend/src/types/index.ts` (+ChamadaLog.compromete_dia, +AnotacaoAluno)
- `backend/src/migrations/006_create_calendario_tables.sql` (novo)
- `backend/src/migrations/007_create_anotacoes_alunos.sql` (novo)
- `backend/src/migrations/008_create_planejamento_arquivos.sql` (novo)
- `backend/src/migrations/009_convert_turma_id_to_grupo_id.sql` (novo)

## [v1.4.0] - 2026-07-02
### Adicionado
- **Componente `SearchInput`** — input com lupa (SVG) à esquerda + botão X de limpar à direita; reutilizado em Alunos, Turmas, Chamadas, Relatorios e Exclusões
- **Busca por nome em Exclusões** — campo de texto com live filter, `normalizeSearch()`, `useMemo`
- **Seleção automática de texto** — `onFocus select()` em todos os campos de busca (agiliza nova consulta)
- **Migration 005** — `ALTER TABLE enrollment_period DISABLE ROW LEVEL SECURITY`

### Alterado
- **Busca padronizada** — todas as páginas usam `normalizeSearch()` (acentos + maiúsculas ignorados) + `useMemo` para performance
- **Horário do grid Alunos** — truncado para HH:MM (removido segundos)
- **Categoria no AlunoModal** — corrigido parsing de data (DD/MM/YYYY → ISO via `formatDateISO`)
- **Fechamento do AlunoModal** — agora fecha ao clicar no backdrop ou pressionar ESC
- **Logs do enrollmentService** — agora mostram o erro real do Supabase em vez de engolir

### Corrigido
- Erro 500 "relation enrollment_period does not exist" — logs agora expõem a causa real

### Arquivos alterados
- `frontend/src/components/SearchInput.tsx` (novo)
- `backend/src/migrations/005_disable_rls_enrollment_period.sql` (novo)
- `backend/src/services/enrollmentService.ts` (logs)
- `frontend/src/utils/formatters.ts` (+normalizeSearch)
- `frontend/src/pages/Alunos.tsx` (SearchInput + normalize + horário truncado)
- `frontend/src/pages/Turmas.tsx` (SearchInput + normalize + useMemo)
- `frontend/src/pages/Chamadas.tsx` (SearchInput)
- `frontend/src/pages/Relatorios.tsx` (SearchInput + normalize + useMemo)
- `frontend/src/pages/Exclusoes.tsx` (SearchInput + filtro nome + useMemo)
- `frontend/src/components/modals/AlunoModal.tsx` (categoria + backdrop + ESC)

## [v1.3.0] - 2026-07-01
### Adicionado
- **Chave Tríplice nas Turmas** — unicidade garantida por (label + horário + professor_id) via índice no banco
- **Grupo ID automático** — formato `{professorId}{dias}{seq}` (ex: `jeftq01`); gerado na criação da turma
- **Chips de dias da semana** — `Seg|Ter|Qua|Qui|Sex` com seleção múltipla; label auto-gerado (ex: "Ter/Qui")
- **Coluna Lotação** — exibe `alunos/capacidade` com cores (amarelo = lotado, vermelho = excedente)
- **Tooltip no label da turma** — exibe `grupo_id` ao passar o mouse
- **Busca de turmas extendida** — agora cobre grupo_id, horário, nível e professor
- **Validação de unicidade** — backend rejeita duplicatas na criação e edição (HTTP 409)

### Alterado
- `TurmaModal` reescrito: campo `label` substituído por chips de dias + label auto-gerado (disabled)
- `listarTurmasService` agora retorna `alunos_count` (subquery) para a coluna Lotação
- `criarTurmaService` aceita `dias[]` em vez de `label` cru; gera label, grupo_id e valida chave tríplice

### Corrigido
- Teste `calcIdade` — evitava timezone inconsistency ao usar `toISOString()`

### Arquivos alterados
- `backend/src/migrations/003_triple_key.sql` (novo)
- `backend/src/utils/idGenerator.ts` (+generateGrupoId, gerarLabelFromDias, parseDiasFromLabel)
- `backend/src/services/turmasService.ts` (reescrito)
- `backend/src/types/index.ts` (Turma.grupo_id, alunos_count)
- `frontend/src/types/index.ts` (Turma.grupo_id, alunos_count)
- `frontend/src/components/modals/TurmaModal.tsx` (reescrito)
- `frontend/src/pages/Turmas.tsx` (reescrito)
- `frontend/src/utils/__tests__/formatters.test.ts` (fix calcIdade)

## [v1.2.0] - 2026-07-01
### Adicionado
- **Grid de Alunos refatorado** — novas colunas na ordem: Nome, Nível, Turma, Horário, Professor, Idade, Categoria, Gênero, Status
- **Coluna Status** — exibe badge "Pendente" quando o aluno não possui turma associada (`turma_id` nulo)
- **Tooltip no Nome** — "clique para editar" ao passar o mouse; clique abre modal
- **Modal com dois modos** — view (todos campos desabilitados) e edição (habilitados após clicar "Editar")
- **Chips condicionais "Correção" e "Transferência"** — aparecem apenas no modo edição para alunos existentes
- **Fluxo de Correção** — atualiza dados pessoais do aluno sem alterar turma; registra período com motivo 'correcao'
- **Fluxo de Transferência** — move aluno para nova turma com seletor dedicado; encerra período ativo e inicia novo na turma de destino
- **Tabela `enrollment_period`** — novo schema + endpoints para rastrear histórico de matrículas (matricula_inicial, correcao, transferencia)
- **Join turmas na listagem de alunos** — backend retorna dados aninhados da turma (label, horario, nivel, professor_id) junto com cada aluno
- **Tabela de categorias oficial** — ranges de Pré-Mirim (0-8) até M80+ (80+)

### Alterado
- `calcularCategoria` unificada (backend + frontend) com a tabela oficial
- Busca global agora cobre Nível, Turma, Horário e Professor
- `AlunoModal` reescrito com estados distintos de visualização/edição

### Arquivos alterados
- `backend/src/services/alunosService.ts` (join + categoria)
- `backend/src/types/index.ts` (Aluno fields + EnrollmentPeriod)
- `backend/src/migrations/002_enrollment_period.sql` (novo)
- `backend/src/services/enrollmentService.ts` (novo)
- `backend/src/controllers/enrollmentController.ts` (novo)
- `backend/src/routes/enrollmentRoutes.ts` (novo)
- `backend/src/index.ts` (rota enrollment)
- `frontend/src/types/index.ts` (Aluno.turma, EnrollmentPeriod, SavePayload)
- `frontend/src/utils/formatters.ts` (calcIdade, calcCategoria)
- `frontend/src/pages/Alunos.tsx` (reescrito)
- `frontend/src/components/modals/AlunoModal.tsx` (reescrito)

## [v1.1.0] - 2026-07-01
### Adicionado
- Label "Piscina:" no header antes do nome da unidade
- Indicador visual de status do banco (bullet verde/amarelo/cinza) com polling via `/health`
- Versão do app (`v1.0.0`) injetada no build via `git describe` e exibida no header e na tela de login
- Hook `useDbStatus` para verificação periódica da conectividade do backend
- **Sistema híbrido de versionamento**: `post-commit` hook cria tag automática a partir do CHANGELOG.md; build fallback para CHANGELOG quando `git describe` falha (CI)

### Corrigido
- `useDbStatus` usava `fetch('/health')` direto, quebrando em produção (Cloudflare) — agora usa `api.defaults.baseURL` para alcançar `https://chamadas-backend.onrender.com/health`
- `vite.config.ts`: `git describe` falhava em CI sem tags — adicionado fallback para `'dev'`
- Acentuação corrompida em `DevPanel.tsx`, `WeatherWidget.tsx`, `AccessibilityToolbar.tsx`, `Sidebar.tsx`, `CardAula.tsx`
- Versão hardcoded `v0.1.0` na tela de login substituída por `__APP_VERSION__` dinâmico + indicador de DB
- Contraste da versão no TopBar (`text-gray-300` → `text-gray-500`)

### Arquivos alterados
- `.githooks/post-commit` (novo — auto-tag via CHANGELOG)
- `package.json` (raiz — script `prepare` para `core.hooksPath`)
- `frontend/vite.config.ts` (define + fallback versão + CHANGELOG fallback)
- `frontend/src/vite-env.d.ts` (declaração `__APP_VERSION__`)
- `frontend/src/hooks/useDbStatus.ts` (novo)
- `frontend/src/components/common/TopBar.tsx` (Piscina + versão + DB + contraste)
- `frontend/src/pages/Login.tsx` (versão dinâmica + DB indicator)
- `frontend/src/components/common/WeatherWidget.tsx`
- `frontend/src/components/common/AccessibilityToolbar.tsx`
- `frontend/src/components/common/Sidebar.tsx`
- `frontend/src/components/dev/DevPanel.tsx`
- `frontend/src/components/modals/CardAula.tsx`

## [v1.0.0] - 2026-06-30
### Grid de Chamadas Aprimorado
- Sistema de Notas por Aluno - destaque azul no nome quando houver anotações; gatilho via clique no nome (PRD 5.3.8)
- Action Column - botões por aluno: Histórico (📊) e Exclusão condicional (aparece após 3 faltas no mês) (PRD 5.3.7)
- Capacity Counter - rodapé "Lotação/capacidade (da turma): X/Y" (PRD 5.3.7)

### Filtros e Busca
- Clear All Filters Trigger - botão "✕ Limpar filtros" no grid quando filtro ativo (PRD 2.5)
- Fuzzy Search - live search insensível a acentos no grid de chamadas (PRD 2.4)

### Calendário com Clima
- Integração Open-Meteo - temperatura e alerta de chuva nos dias do calendário (PRD 6.2)

### CardAula Engine de Sugestão
- Filtro 1: clima/sensação (frio, veto absoluto WMO, clima dinâmico)
- Filtro 2: temperatura da piscina (< 26°C muito fria, < 28°C fria)
- Filtro 3: cloro (slider 0-7, fora de 1-5 ppm = falta justificada)
- Cálculo instantâneo a cada alteração conforme PRD 5.3.2

### Painel Admin
- Reset de Hashes - botão no painel admin (PRD 1.1.3)
- Resetar Banco de Dados - com alerta severo e dupla confirmação (PRD 1.1.3)

### Relatórios com Recharts
- Gráfico de Rosca - distribuição de presença (PRD 8.1.1)
- Gráfico de Barras - frequência por nível (PRD 8.1.1)
- Gráfico de Linha - evolução mensal de cancelamentos (PRD 8.1.1)
- Rankings - Top 5 maior presença e Top 5 mais faltas (PRD 8.1.3)

### Histórico do Aluno
- Busca por nome com lista de alunos (PRD 8.2)
- Taxa de assiduidade com barra de progresso
- Linha do tempo vertical com níveis e presenças

### Testes e Build
- 59 testes totais (25 backend + 34 frontend) - 100% passando
- Build frontend: 0 erros TypeScript, produção (696 módulos, 216 KB gzip)

## [v0.7.1] - 2026-06-29
### Testes Frontend
- Vitest configurado com jsdom e Testing Library
- 34 testes unitários para `formatters.ts` (18) e `validators.ts` (16)
- Scripts `npm test` e `npm run test:watch` no frontend

### Documentação
- README.md expandido: setup, variáveis de ambiente, deploy (Render + Cloudflare Pages), testes, troubleshooting

### Manutenção & Tech Debt
- `console.log` de debug convertidos para `console.info` (alunosController, authController)
- `console.log` removido do `TenantContext.tsx`
- `.env.example` atualizado com `CORS_ORIGINS`, removido `RATE_LIMIT_*` e `ADMIN_KEY` obsoletos
- `strict: true` já ativo no tsconfig do frontend
- Load test script criado (`load-tests/scenario.js` para k6)

### Correções
- `formatarNomeMobile` — corrigida regra de nome composto (ex: "João Pedro Soares dos Santos" → "João Pedro dos Santos")
- `mascaraTelefone` — corrigida máscara para números de 10 dígitos (landline)
- Testes ajustados para corresponder ao comportamento real de sanitização

## [v0.7.0] - 2026-06-29
### Segurança
- Hash validation: login agora verifica SHA256 do professor contra o hash armazenado
- JWT secret unificado entre auth middleware e controller com validação em produção
- Logs de auditoria em `logs_acesso` registram tentativas de login (sucesso/falha)

### Novas Páginas
- `Home.tsx` — tela inicial com menu temático de ícones grandes + atalhos para "Mais Opções"
- Rota `/home` adicionada ao App.tsx; login agora redireciona para `/home`

### Utilitários Frontend
- `formatters.ts` — `formatarNomeMobile`, `calcIdade`, `calcCategoria`, máscaras de data/hora/telefone, `getWeatherIcon`
- `validators.ts` — validação client-side de nome, CSV, data, hora, telefone, sanitização de input

### Database
- `database/init.sql` — schema completo com DDL de todas as tabelas (professores, turmas, alunos, chamadas_log, logs_acesso, calendario, periodos_letivos, exclusoes) + índices + trigger de categoria

### Manutenção
- `middleware/rateLimiter.ts` removido (versão duplicada; a ativa está em `utils/validators.ts`)
- Empty catch blocks substituídos por `console.warn` com contexto
- Ajuste no teste `auth.test.ts` para usar o JWT_SECRET unificado

## [v0.6.0] - 2026-06-29
### Adicionado (Fase 5 - Regras Avançadas)
- `WeatherWidget` — widget climático no TopBar com ícone dinâmico, temperatura e condição
- Rota `/api/chamadas/clima` — endpoint de clima com fallback e cache de 2h
- Mapa de códigos WMO para condições climáticas em português

### Adicionado (Fase 6 - Dev, Calendário e Exclusões)
- `DevContext` — contexto global do modo Dev com logs, requisições, erros e console
- `DevPanel` — painel flutuante multi-abas (Estado, Logs, Sincronia, Requisições, Erros, Console)
- `useDevLog` — hook de logging de eventos e ações do usuário
- `useZoom` — hook de controle de zoom (80%-200%) com persistência em localStorage
- `AccessibilityToolbar` — botões A-/Padrão/A+ no TopBar
- `Calendário` — página completa com grid mensal, navegação, eventos (feriado/ponte/reunião), período letivo e upload de planejamento
- `Exclusões` — página completa com lista, restauração com opção de turma e exclusão definitiva

### Adicionado (Fase 7 - Relatórios e Vagas)
- `Relatórios` — página com abas de frequência (cards, barras por nível/período/professor), cancelamentos (por motivo/evolução mensal) e histórico
- `Vagas` — página com cards de totais, grid de turmas expandível, indicadores de lotação/vagas/excedente
- Endpoints: `GET /relatorios/vagas`, `GET /relatorios/cancelamentos`

### Adicionado (Fase 8 - Segurança e Auditoria)
- Logs de auditoria em `logs_acesso` no login (sucesso e falha) e primeiro acesso
- Rate limiter por IP (5 tentativas/min)
- Interceptor global de requisições para o painel Dev

### Corrigido
- Validação `validateProfessorNome` refatorada para validação inline no controller
- Erro de sintaxe no interceptor de resposta do axios

## [v0.1.0] - 2026-06-27
### Adicionado
- Estrutura inicial do projeto (documentação, backend e frontend)
- Autenticação de professores via JWT
- Middleware de identificação de tenant (X-Tenant-ID)
- Conexão com banco Supabase (modelos iniciais)
- CRUD de alunos e turmas (controllers, routes, services)
- Páginas frontend: Login, Alunos, Turmas, Chamadas, Calendário, Exclusões, Relatórios, Vagas
- Contextos: AuthContext, TenantContext
- Hooks: useAuth, useTenant

### Corrigido
- Imports quebrados no `App.tsx` (sintaxe inválida)
- Dependências duplicadas no `package.json` raiz
- Version string incorreta no health check (`0.3.0` → `0.1.0`)
- Template literals com emojis soltos no `backend/src/index.ts`
- Caracteres inválidos em `chamadasRoutes.ts`
- Tipagem do `expiresIn` no JWT e do `.map()` em `authController.ts`
- Nome do método em rota de chamadas (`listar` → `listarPorData`)

### Adicionado (UI)
- `TopBar` — barra superior com unidade, professor e logout
- `Sidebar` — navegação lateral com links para todas as páginas
- `DataGrid` — grid alunos × dias com tri-state de presença e anotações
- `GridFilters` — filtros de data e turma
- `GridPagination` — navegação entre índices de aula
- `AlunoModal` — modal de criação/edição de alunos
- `TurmaModal` — modal de criação/edição de turmas

### Integrado (Fase 2)
- Login com AuthContext (login, primeiro acesso, CSV, acesso rápido, admin mode)
- CRUD de alunos via API com AlunoModal e tabela
- CRUD de turmas via API com TurmaModal e tabela
- Grid de chamadas com DataGrid, filtros e paginação
- Layout protegido com TopBar + Sidebar para todas as páginas

### Testado (Fase 3)
- Testes unitários de utils (25 testes): idGenerator, validators, weather
- Testes de middleware: tenant (3) e auth (4)
- Jest + ts-jest configurado no backend
- `npm test` passa 5 suites, 25 testes, 0 falhas

### Correção — Contadores de transferências recebidas
- Avisos flutuantes substituídos por contadores em Vagas no menu e na subaba Transferências.

### Correção — Continuidade do guia visual
- Tutorial preserva o progresso ao navegar entre páginas.
- Destaques acompanham elementos carregados e redimensionados, com blur, barra de progresso e transições suaves.
