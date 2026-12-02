import { Router } from 'express';
import {
  criarLoteHandler,
  listarLotesHandler,
  buscarLoteHandler,
  listarNiveisPendentesHandler,
  atualizarLoteHandler,
  removerItemLoteHandler,
  atualizarOrigemItemLoteHandler,
  cancelarLoteHandler,
  aplicarLoteHandler,
  contarPendentesHandler,
  conflitosAlunosHandler,
} from '../controllers/transferenciaLoteController';
import { tenantMiddleware } from '../middleware/tenant';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Todas as rotas de transferencia de nível requerem tenant + autenticacao
router.use(tenantMiddleware);
router.use(authMiddleware);

router.post('/lotes', criarLoteHandler);
router.get('/lotes', listarLotesHandler);
router.get('/lotes/pendentes/count', contarPendentesHandler);
router.get('/conflitos-alunos', conflitosAlunosHandler);
router.get('/niveis-pendentes', listarNiveisPendentesHandler);
router.get('/lotes/:id', buscarLoteHandler);
router.put('/lotes/:id', atualizarLoteHandler);
router.delete('/lotes/:id/itens/:alunoId', removerItemLoteHandler);
router.post('/lotes/:id/itens/:alunoId/atualizar-origem', atualizarOrigemItemLoteHandler);
router.delete('/lotes/:id', cancelarLoteHandler);
router.post('/lotes/:id/aplicar', aplicarLoteHandler);

export default router;
