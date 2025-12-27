import { Router } from 'express';
import authController, { loginSchema, registerSchema, tokenSchema, acceptInviteSchema } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { z } from 'zod';

const router = Router();

const pushTokenSchema = z.object({
  pushToken: z.string().min(1, 'Push token é obrigatório'),
});

router.post('/login', validate(loginSchema), authController.login);
router.post('/register', validate(registerSchema), authController.register);
router.post('/token', validate(tokenSchema), authController.refreshToken);
router.get('/convite/:token/validar', authController.validateInvite);
router.post('/convite/:token/aceitar', validate(acceptInviteSchema), authController.acceptInvite);
router.post('/usuarios/token-push', authMiddleware, validate(pushTokenSchema), authController.updatePushToken);

export default router;
