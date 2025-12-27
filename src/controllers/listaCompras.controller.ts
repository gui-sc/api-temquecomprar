import { Response, NextFunction } from 'express';
import { z } from 'zod';
import listaComprasService from '../services/listaCompras.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { UnauthorizedError } from '../utils/errors';

export const createListaComprasSchema = z.object({
  produtoId: z.number().min(1, 'ID do produto é obrigatório'),
  quantidade: z.number().min(1, 'Quantidade deve ser maior que 0'),
});

export class ListaComprasController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const items = await listaComprasService.findByFamilia(req.user.familiaId);

      res.json({
        status: 'success',
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const item = await listaComprasService.create(req.body, req.user.familiaId, req.user.userId);

      res.status(201).json({
        status: 'success',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  async toggleComprado(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const id = Number.parseInt(req.params.id, 10);
      const item = await listaComprasService.toggleComprado(id, req.user.familiaId);

      res.json({
        status: 'success',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const id = Number.parseInt(req.params.id, 10);
      await listaComprasService.delete(id, req.user.familiaId);

      res.json({
        status: 'success',
        message: 'Item removido com sucesso',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ListaComprasController();
