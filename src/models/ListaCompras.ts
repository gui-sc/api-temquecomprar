export interface ListaCompras {
  id: number;
  produtoId: number;
  quantidade: number;
  adicionadoPor: number;
  comprado: boolean;
  familiaId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListaComprasCreate {
  produtoId: number;
  quantidade: number;
}

export interface ListaComprasResponse extends ListaCompras {
  produtoNome?: string;
  produtoMarca?: string;
  adicionadoPorNome?: string;
}
