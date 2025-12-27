import { pool } from '../config/database';
import { Usuario, UsuarioCreate, UsuarioResponse } from '../models/Usuario';
import { hashPassword } from '../utils/bcrypt';
import { NotFoundError, ConflictError } from '../utils/errors';

export class UsuarioService {
  async create(data: UsuarioCreate, familiaId: number): Promise<Usuario> {
    const hashedPassword = await hashPassword(data.senha);
    
    const result = await pool.query(
      `INSERT INTO usuarios (email, senha, nome, push_token, familia_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, nome, push_token as "pushToken", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"`,
      [data.email, hashedPassword, data.nome, data.pushToken || null, familiaId]
    );

    return result.rows[0];
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    const result = await pool.query(
      `SELECT id, email, senha, nome, push_token as "pushToken", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"
       FROM usuarios WHERE email = $1`,
      [email]
    );

    return result.rows[0] || null;
  }

  async findById(id: number): Promise<Usuario | null> {
    const result = await pool.query(
      `SELECT id, email, senha, nome, push_token as "pushToken", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"
       FROM usuarios WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  async updatePushToken(userId: number, pushToken: string): Promise<void> {
    await pool.query(
      'UPDATE usuarios SET push_token = $1, updated_at = NOW() WHERE id = $2',
      [pushToken, userId]
    );
  }

  async checkEmailExists(email: string): Promise<boolean> {
    const result = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1',
      [email]
    );
    return result.rows.length > 0;
  }

  toResponse(usuario: Usuario): UsuarioResponse {
    return {
      id: usuario.id,
      email: usuario.email,
      nome: usuario.nome,
      pushToken: usuario.pushToken,
      familiaId: usuario.familiaId,
    };
  }
}

export default new UsuarioService();
