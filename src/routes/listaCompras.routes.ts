import { Router } from 'express';
import listaComprasController, { createListaComprasSchema } from '../controllers/listaCompras.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', listaComprasController.getAll);
router.post('/', validate(createListaComprasSchema), listaComprasController.create);
router.patch('/:id/comprado', listaComprasController.toggleComprado);
router.delete('/:id', listaComprasController.delete);

export default router;
