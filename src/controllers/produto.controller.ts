import { Response, NextFunction } from 'express';
import { z } from 'zod';
import produtoService from '../services/produto.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { UnauthorizedError } from '../utils/errors';

export const createProdutoSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  marca: z.string().optional(),
  categoria: z.string().optional(),
  quantidadeAtual: z.number().min(0, 'Quantidade atual deve ser maior ou igual a 0'),
  quantidadeMinima: z.number().min(0, 'Quantidade mínima deve ser maior ou igual a 0'),
});

export const updateProdutoSchema = z.object({
  nome: z.string().min(1).optional(),
  marca: z.string().optional(),
  categoria: z.string().optional(),
  quantidadeAtual: z.number().min(0).optional(),
  quantidadeMinima: z.number().min(0).optional(),
});

export class ProdutoController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const produtos = await produtoService.findByFamilia(req.user.familiaId);

      res.json({
        status: 'success',
        data: produtos,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAlertas(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const produtos = await produtoService.findAlertasByFamilia(req.user.familiaId);

      res.json({
        status: 'success',
        data: produtos,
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

      const produto = await produtoService.create(req.body, req.user.familiaId);

      res.status(201).json({
        status: 'success',
        data: produto,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const id = parseInt(req.params.id, 10);
      const produto = await produtoService.update(id, req.body, req.user.familiaId);

      res.json({
        status: 'success',
        data: produto,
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

      const id = parseInt(req.params.id, 10);
      await produtoService.delete(id, req.user.familiaId);

      res.json({
        status: 'success',
        message: 'Produto excluído com sucesso',
      });
    } catch (error) {
      next(error);
    }
  }

  async getCategorias(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      const categorias = await produtoService.getCategorias(req.user.familiaId);

      res.json({
        status: 'success',
        data: categorias,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ProdutoController();
