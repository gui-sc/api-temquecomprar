export interface Familia {
  id: number;
  nome: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FamiliaCreate {
  nome: string;
}

export interface Convite {
  id: number;
  familiaId: number;
  token: string;
  criadoPor: number;
  expiresAt: Date;
  usadoPor?: number;
  createdAt: Date;
}

export interface ConviteCreate {
  familiaId: number;
  criadoPor: number;
  token: string;
  expiresAt: Date;
}
