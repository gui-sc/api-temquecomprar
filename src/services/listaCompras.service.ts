import { pool } from '../config/database';
import { ListaCompras, ListaComprasCreate, ListaComprasResponse } from '../models/ListaCompras';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export class ListaComprasService {
  async create(data: ListaComprasCreate, familiaId: number, userId: number): Promise<ListaCompras> {
    const result = await pool.query(
      `INSERT INTO lista_compras (produto_id, quantidade, adicionado_por, familia_id, comprado)
       VALUES ($1, $2, $3, $4, false)
       RETURNING id, produto_id as "produtoId", quantidade, adicionado_por as "adicionadoPor", comprado, familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"`,
      [data.produtoId, data.quantidade, userId, familiaId]
    );

    return result.rows[0];
  }

  async findById(id: number): Promise<ListaCompras | null> {
    const result = await pool.query(
      `SELECT id, produto_id as "produtoId", quantidade, adicionado_por as "adicionadoPor", comprado, familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"
       FROM lista_compras WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  async findByFamilia(familiaId: number): Promise<ListaComprasResponse[]> {
    const result = await pool.query(
      `SELECT 
        lc.id, 
        lc.produto_id as "produtoId", 
        lc.quantidade, 
        lc.adicionado_por as "adicionadoPor", 
        lc.comprado, 
        lc.familia_id as "familiaId", 
        lc.created_at as "createdAt", 
        lc.updated_at as "updatedAt",
        p.nome as "produtoNome",
        p.marca as "produtoMarca",
        u.nome as "adicionadoPorNome"
       FROM lista_compras lc
       LEFT JOIN produtos p ON lc.produto_id = p.id
       LEFT JOIN usuarios u ON lc.adicionado_por = u.id
       WHERE lc.familia_id = $1
       ORDER BY lc.comprado ASC, lc.created_at DESC`,
      [familiaId]
    );

    return result.rows;
  }

  async toggleComprado(id: number, familiaId: number): Promise<ListaCompras> {
    const item = await this.findById(id);
    
    if (!item) {
      throw new NotFoundError('Item não encontrado');
    }

    if (item.familiaId !== familiaId) {
      throw new ForbiddenError('Você não tem permissão para modificar este item');
    }

    const result = await pool.query(
      `UPDATE lista_compras 
       SET comprado = NOT comprado, updated_at = NOW()
       WHERE id = $1
       RETURNING id, produto_id as "produtoId", quantidade, adicionado_por as "adicionadoPor", comprado, familia_id as "familiaId", created_at as "createdAt", updated_at as "updatedAt"`,
      [id]
    );

    return result.rows[0];
  }

  async delete(id: number, familiaId: number): Promise<void> {
    const item = await this.findById(id);
    
    if (!item) {
      throw new NotFoundError('Item não encontrado');
    }

    if (item.familiaId !== familiaId) {
      throw new ForbiddenError('Você não tem permissão para excluir este item');
    }

    await pool.query('DELETE FROM lista_compras WHERE id = $1', [id]);
  }
}

export default new ListaComprasService();
