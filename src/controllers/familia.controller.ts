import { Response, NextFunction } from 'express';
import familiaService from '../services/familia.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { generateInviteToken } from '../utils/jwt';
import { config } from '../config';
import { NotFoundError } from '../utils/errors';

export class FamiliaController {
  async getFamilia(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new NotFoundError('Usuário não autenticado');
      }

      const familia = await familiaService.findById(req.user.familiaId);
      if (!familia) {
        throw new NotFoundError('Família não encontrada');
      }

      const membros = await familiaService.getMembros(req.user.familiaId);
      const convitesPendentes = await familiaService.getConvitesPendentes(req.user.familiaId);

      res.json({
        status: 'success',
        data: {
          familia: {
            id: familia.id,
            nome: familia.nome,
          },
          membros: membros.map(m => ({
            id: m.id,
            nome: m.nome,
            email: m.email,
          })),
          convitesPendentes: convitesPendentes.map(c => ({
            token: c.token,
            expiresAt: c.expiresAt,
            createdAt: c.createdAt,
          })),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async criarConvite(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new NotFoundError('Usuário não autenticado');
      }

      const token = generateInviteToken();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + config.invite.expiryHours);

      const convite = await familiaService.createConvite({
        familiaId: req.user.familiaId,
        token,
        criadoPor: req.user.userId,
        expiresAt,
      });

      res.status(201).json({
        status: 'success',
        data: {
          token: convite.token,
          expiresAt: convite.expiresAt,
          link: `${req.protocol}://${req.get('host')}/api/familia/entrar/${convite.token}`,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new FamiliaController();
