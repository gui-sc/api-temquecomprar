export interface Usuario {
  id: number;
  email: string;
  senha: string;
  nome: string;
  pushToken?: string;
  familiaId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UsuarioCreate {
  email: string;
  senha: string;
  nome: string;
  pushToken?: string;
}

export interface UsuarioResponse {
  id: number;
  email: string;
  nome: string;
  pushToken?: string;
  familiaId: number;
}
