import { Router } from 'express';
import familiaController from '../controllers/familia.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', familiaController.getFamilia);
router.post('/convite', familiaController.criarConvite);

export default router;
