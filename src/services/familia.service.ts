import { pool } from '../config/database';
import { Familia, FamiliaCreate, Convite, ConviteCreate } from '../models/Familia';
import { Usuario } from '../models/Usuario';
import { NotFoundError } from '../utils/errors';

export class FamiliaService {
  async create(data: FamiliaCreate): Promise<Familia> {
    const result = await pool.query(
      `INSERT INTO familias (nome)
       VALUES ($1)
       RETURNING id, nome, created_at as "createdAt", updated_at as "updatedAt"`,
      [data.nome]
    );

    return result.rows[0];
  }

  async findById(id: number): Promise<Familia | null> {
    const result = await pool.query(
      `SELECT id, nome, created_at as "createdAt", updated_at as "updatedAt"
       FROM familias WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  async getMembros(familiaId: number): Promise<Usuario[]> {
    const result = await pool.query(
      `SELECT id, email, nome, push_token as "pushToken", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"
       FROM usuarios WHERE familia_id = $1
       ORDER BY created_at ASC`,
      [familiaId]
    );

    return result.rows;
  }

  async createConvite(data: ConviteCreate): Promise<Convite> {
    const result = await pool.query(
      `INSERT INTO convites (familia_id, token, criado_por, expires_at)
       VALUES ($1, $2, $3, $4)
       RETURNING id, familia_id as "familiaId", token, criado_por as "criadoPor", expires_at as "expiresAt", usado_por as "usadoPor", created_at as "createdAt"`,
      [data.familiaId, data.token, data.criadoPor, data.expiresAt]
    );

    return result.rows[0];
  }

  async findConviteByToken(token: string): Promise<Convite | null> {
    const result = await pool.query(
      `SELECT id, familia_id as "familiaId", token, criado_por as "criadoPor", expires_at as "expiresAt", usado_por as "usadoPor", created_at as "createdAt"
       FROM convites 
       WHERE token = $1 AND usado_por IS NULL AND expires_at > NOW()`,
      [token]
    );

    return result.rows[0] || null;
  }

  async markConviteAsUsed(conviteId: number, userId: number): Promise<void> {
    await pool.query(
      'UPDATE convites SET usado_por = $1 WHERE id = $2',
      [userId, conviteId]
    );
  }

  async getConvitesPendentes(familiaId: number): Promise<Convite[]> {
    const result = await pool.query(
      `SELECT id, familia_id as "familiaId", token, criado_por as "criadoPor", expires_at as "expiresAt", usado_por as "usadoPor", created_at as "createdAt"
       FROM convites 
       WHERE familia_id = $1 AND usado_por IS NULL AND expires_at > NOW()
       ORDER BY created_at DESC`,
      [familiaId]
    );

    return result.rows;
  }
}

export default new FamiliaService();
