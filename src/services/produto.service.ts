import { pool } from '../config/database';
import { Produto, ProdutoCreate, ProdutoUpdate } from '../models/Produto';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export class ProdutoService {
  async create(data: ProdutoCreate, familiaId: number): Promise<Produto> {
    const result = await pool.query(
      `INSERT INTO produtos (nome, marca, categoria, quantidade_atual, quantidade_minima, familia_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, nome, marca, categoria, quantidade_atual as "quantidadeAtual", quantidade_minima as "quantidadeMinima", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"`,
      [data.nome, data.marca || null, data.categoria || null, data.quantidadeAtual, data.quantidadeMinima, familiaId]
    );

    return result.rows[0];
  }

  async findById(id: number): Promise<Produto | null> {
    const result = await pool.query(
      `SELECT id, nome, marca, categoria, quantidade_atual as "quantidadeAtual", quantidade_minima as "quantidadeMinima", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"
       FROM produtos WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  async findByFamilia(familiaId: number): Promise<Produto[]> {
    const result = await pool.query(
      `SELECT id, nome, marca, categoria, quantidade_atual as "quantidadeAtual", quantidade_minima as "quantidadeMinima", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"
       FROM produtos 
       WHERE familia_id = $1
       ORDER BY nome ASC`,
      [familiaId]
    );

    return result.rows;
  }

  async findAlertasByFamilia(familiaId: number): Promise<Produto[]> {
    const result = await pool.query(
      `SELECT id, nome, marca, categoria, quantidade_atual as "quantidadeAtual", quantidade_minima as "quantidadeMinima", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"
       FROM produtos 
       WHERE familia_id = $1 AND quantidade_atual <= quantidade_minima
       ORDER BY nome ASC`,
      [familiaId]
    );

    return result.rows;
  }

  async update(id: number, data: ProdutoUpdate, familiaId: number): Promise<Produto> {
    const produto = await this.findById(id);
    
    if (!produto) {
      throw new NotFoundError('Produto não encontrado');
    }

    if (produto.familiaId !== familiaId) {
      throw new ForbiddenError('Você não tem permissão para editar este produto');
    }

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.nome !== undefined) {
      updates.push(`nome = $${paramCount++}`);
      values.push(data.nome);
    }
    if (data.marca !== undefined) {
      updates.push(`marca = $${paramCount++}`);
      values.push(data.marca);
    }
    if (data.categoria !== undefined) {
      updates.push(`categoria = $${paramCount++}`);
      values.push(data.categoria);
    }
    if (data.quantidadeAtual !== undefined) {
      updates.push(`quantidade_atual = $${paramCount++}`);
      values.push(data.quantidadeAtual);
    }
    if (data.quantidadeMinima !== undefined) {
      updates.push(`quantidade_minima = $${paramCount++}`);
      values.push(data.quantidadeMinima);
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE produtos SET ${updates.join(', ')}
       WHERE id = $${paramCount}
       RETURNING id, nome, marca, categoria, quantidade_atual as "quantidadeAtual", quantidade_minima as "quantidadeMinima", familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"`,
      values
    );

    return result.rows[0];
  }

  async delete(id: number, familiaId: number): Promise<void> {
    const produto = await this.findById(id);
    
    if (!produto) {
      throw new NotFoundError('Produto não encontrado');
    }

    if (produto.familiaId !== familiaId) {
      throw new ForbiddenError('Você não tem permissão para excluir este produto');
    }

    await pool.query('DELETE FROM produtos WHERE id = $1', [id]);
  }

  async getCategorias(familiaId: number): Promise<string[]> {
    const result = await pool.query(
      `SELECT DISTINCT categoria 
       FROM produtos 
       WHERE familia_id = $1 AND categoria IS NOT NULL
       ORDER BY categoria ASC`,
      [familiaId]
    );

    return result.rows.map(row => row.categoria);
  }
}

export default new ProdutoService();
