import { Router } from 'express';
import produtoController, { createProdutoSchema, updateProdutoSchema } from '../controllers/produto.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', produtoController.getAll);
router.get('/alerta', produtoController.getAlertas);
router.post('/', validate(createProdutoSchema), produtoController.create);
router.put('/:id', validate(updateProdutoSchema), produtoController.update);
router.delete('/:id', produtoController.delete);

export default router;
