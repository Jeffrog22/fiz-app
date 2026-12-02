-- Migration 039: Reabilita itens de lote que falharam por lotacao
--
-- Contexto: a migration 037 (versao de 02/12/2026) deixou de bloquear a
-- aplicacao por lotacao — a capacidade das turmas e resolvida internamente
-- pelo professor (transferencias manuais ou aceite da lotacao).
--
-- Esta migration reverte os itens marcados como 'erro' por lotacao em lotes
-- ja aplicados para 'pendente' e devolve esses lotes para 'programado',
-- permitindo reaplica-los pela interface (Transferencia > Lotes pendentes).
--
-- Escopo: somente lotes 'aplicado' que possuam pelo menos um item 'erro'.
-- Itens em lotes cancelados permanecem como estao (lote cancelado nao
-- reaplica).
--
-- Execucao manual no Supabase SQL Editor apos executar a 037 atualizada.

-- 1. Devolve os lotes aplicados com itens em erro para 'programado'
UPDATE transferencia_lote l
SET status = 'programado',
    confirmado_em = NULL,
    confirmado_por = NULL,
    atualizado_em = NOW()
WHERE l.status = 'aplicado'
  AND EXISTS (
    SELECT 1 FROM transferencia_lote_item i
    WHERE i.lote_id = l.id
      AND i.status = 'erro'
  );

-- 2. Devolve os itens 'erro' desses lotes para 'pendente'
UPDATE transferencia_lote_item i
SET status = 'pendente',
    erro_mensagem = NULL
WHERE i.status = 'erro'
  AND EXISTS (
    SELECT 1 FROM transferencia_lote l
    WHERE l.id = i.lote_id
      AND l.status = 'programado'
  );
