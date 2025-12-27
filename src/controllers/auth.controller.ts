import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import usuarioService from '../services/usuario.service';
import familiaService from '../services/familia.service';
import { comparePassword } from '../utils/bcrypt';
import { generateToken, generateRefreshToken, verifyRefreshToken, generateInviteToken } from '../utils/jwt';
import { UnauthorizedError, BadRequestError, ConflictError } from '../utils/errors';
import { AuthRequest } from '../middlewares/auth.middleware';
import { config } from '../config';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  nomeFamilia: z.string().min(2, 'Nome da família deve ter no mínimo 2 caracteres'),
  conviteToken: z.string().optional(),
});

export const tokenSchema = z.object({
  refreshToken: z.string(),
});

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, senha } = req.body;

      const usuario = await usuarioService.findByEmail(email);
      if (!usuario) {
        throw new UnauthorizedError('Credenciais inválidas');
      }

      const isPasswordValid = await comparePassword(senha, usuario.senha);
      if (!isPasswordValid) {
        throw new UnauthorizedError('Credenciais inválidas');
      }

      const token = generateToken({
        userId: usuario.id,
        email: usuario.email,
        familiaId: usuario.familiaId,
      });

      const refreshToken = generateRefreshToken({
        userId: usuario.id,
        email: usuario.email,
        familiaId: usuario.familiaId,
      });

      res.json({
        status: 'success',
        data: {
          token,
          refreshToken,
          usuario: usuarioService.toResponse(usuario),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, senha, nome, nomeFamilia, conviteToken } = req.body;

      const emailExists = await usuarioService.checkEmailExists(email);
      if (emailExists) {
        throw new ConflictError('Email já cadastrado');
      }

      let familiaId: number;

      if (conviteToken) {
        const convite = await familiaService.findConviteByToken(conviteToken);
        if (!convite) {
          throw new BadRequestError('Token de convite inválido ou expirado');
        }
        familiaId = convite.familiaId;

        const usuario = await usuarioService.create({ email, senha, nome }, familiaId);
        await familiaService.markConviteAsUsed(convite.id, usuario.id);

        const token = generateToken({
          userId: usuario.id,
          email: usuario.email,
          familiaId: usuario.familiaId,
        });

        const refreshToken = generateRefreshToken({
          userId: usuario.id,
          email: usuario.email,
          familiaId: usuario.familiaId,
        });

        res.status(201).json({
          status: 'success',
          data: {
            token,
            refreshToken,
            usuario: usuarioService.toResponse(usuario),
          },
        });
      } else {
        const familia = await familiaService.create({ nome: nomeFamilia });
        const usuario = await usuarioService.create({ email, senha, nome }, familia.id);

        const token = generateToken({
          userId: usuario.id,
          email: usuario.email,
          familiaId: usuario.familiaId,
        });

        const refreshToken = generateRefreshToken({
          userId: usuario.id,
          email: usuario.email,
          familiaId: usuario.familiaId,
        });

        res.status(201).json({
          status: 'success',
          data: {
            token,
            refreshToken,
            usuario: usuarioService.toResponse(usuario),
          },
        });
      }
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;

      const decoded = verifyRefreshToken(refreshToken);
      
      const usuario = await usuarioService.findById(decoded.userId);
      if (!usuario) {
        throw new UnauthorizedError('Usuário não encontrado');
      }

      const newToken = generateToken({
        userId: usuario.id,
        email: usuario.email,
        familiaId: usuario.familiaId,
      });

      res.json({
        status: 'success',
        data: {
          token: newToken,
        },
      });
    } catch (error: any) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        next(new UnauthorizedError('Refresh token inválido ou expirado'));
      } else {
        next(error);
      }
    }
  }

  async updatePushToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { pushToken } = req.body;

      if (!req.user) {
        throw new UnauthorizedError('Usuário não autenticado');
      }

      await usuarioService.updatePushToken(req.user.userId, pushToken);

      res.json({
        status: 'success',
        message: 'Push token atualizado com sucesso',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
