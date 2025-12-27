-- Criação do banco de dados
-- Execute manualmente: CREATE DATABASE temquecomprar;

-- Conectar ao banco temquecomprar antes de executar os comandos abaixo

-- Tabela de famílias
CREATE TABLE IF NOT EXISTS familias (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  nome VARCHAR(255) NOT NULL,
  push_token TEXT,
  familia_id INTEGER NOT NULL REFERENCES familias(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para usuários
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_familia_id ON usuarios(familia_id);

-- Tabela de convites
CREATE TABLE IF NOT EXISTS convites (
  id SERIAL PRIMARY KEY,
  familia_id INTEGER NOT NULL REFERENCES familias(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  criado_por INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  usado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índices para convites
CREATE INDEX IF NOT EXISTS idx_convites_token ON convites(token);
CREATE INDEX IF NOT EXISTS idx_convites_familia_id ON convites(familia_id);

-- Tabela de produtos
CREATE TABLE IF NOT EXISTS produtos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  marca VARCHAR(255),
  categoria VARCHAR(255),
  quantidade_atual INTEGER NOT NULL DEFAULT 0,
  quantidade_minima INTEGER NOT NULL DEFAULT 1,
  familia_id INTEGER NOT NULL REFERENCES familias(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para produtos
CREATE INDEX IF NOT EXISTS idx_produtos_familia_id ON produtos(familia_id);
CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos(categoria);
CREATE INDEX IF NOT EXISTS idx_produtos_alerta ON produtos(familia_id, quantidade_atual, quantidade_minima);

-- Tabela de lista de compras
CREATE TABLE IF NOT EXISTS lista_compras (
  id SERIAL PRIMARY KEY,
  produto_id INTEGER NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  quantidade INTEGER NOT NULL DEFAULT 1,
  adicionado_por INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  comprado BOOLEAN DEFAULT FALSE,
  familia_id INTEGER NOT NULL REFERENCES familias(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para lista de compras
CREATE INDEX IF NOT EXISTS idx_lista_compras_familia_id ON lista_compras(familia_id);
CREATE INDEX IF NOT EXISTS idx_lista_compras_produto_id ON lista_compras(produto_id);
CREATE INDEX IF NOT EXISTS idx_lista_compras_comprado ON lista_compras(comprado);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para atualizar updated_at
CREATE TRIGGER update_familias_updated_at BEFORE UPDATE ON familias
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_produtos_updated_at BEFORE UPDATE ON produtos
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lista_compras_updated_at BEFORE UPDATE ON lista_compras
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comentários nas tabelas
COMMENT ON TABLE familias IS 'Armazena informações das famílias (grupos de usuários)';
COMMENT ON TABLE usuarios IS 'Armazena informações dos usuários do sistema';
COMMENT ON TABLE convites IS 'Armazena tokens de convite para novos membros';
COMMENT ON TABLE produtos IS 'Armazena os produtos do estoque da família';
COMMENT ON TABLE lista_compras IS 'Armazena os itens da lista de compras da família';
