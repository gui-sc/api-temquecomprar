import { AuthRequest } from './auth.middleware';
import { Response, NextFunction } from 'express';
import { ForbiddenError } from '../utils/errors';

export const checkFamiliaOwnership = (resourceFamiliaId: number) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new ForbiddenError('Usuário não autenticado');
    }

    if (req.user.familiaId !== resourceFamiliaId) {
      throw new ForbiddenError('Você não tem permissão para acessar este recurso');
    }

    next();
  };
};
