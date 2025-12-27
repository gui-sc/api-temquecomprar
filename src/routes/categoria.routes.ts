import { Router } from 'express';
import produtoController from '../controllers/produto.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', produtoController.getCategorias);

export default router;
