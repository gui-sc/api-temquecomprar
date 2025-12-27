export interface Produto {
  id: number;
  nome: string;
  marca?: string;
  categoria?: string;
  quantidadeAtual: number;
  quantidadeMinima: number;
  familiaId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProdutoCreate {
  nome: string;
  marca?: string;
  categoria?: string;
  quantidadeAtual: number;
  quantidadeMinima: number;
}

export interface ProdutoUpdate {
  nome?: string;
  marca?: string;
  categoria?: string;
  quantidadeAtual?: number;
  quantidadeMinima?: number;
}
