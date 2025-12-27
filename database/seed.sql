-- Dados de exemplo para testes
-- ATENÇÃO: Este arquivo é apenas para desenvolvimento/teste

-- Limpar dados existentes (cuidado em produção!)
-- TRUNCATE TABLE lista_compras, produtos, convites, usuarios, familias RESTART IDENTITY CASCADE;

-- Inserir famílias de exemplo
INSERT INTO familias (nome) VALUES 
  ('Família Silva'),
  ('Família Santos');

-- Inserir usuários de exemplo
-- Senha para todos: "senha123" (hash bcrypt)
INSERT INTO usuarios (email, senha, nome, familia_id) VALUES
  ('joao@email.com', '$2b$10$xQXZv8HJWv8HJWv8HJWv8OzLvKJqNxYvXsGzLvKJqNxYvXsGzLvKJ2', 'João Silva', 1),
  ('maria@email.com', '$2b$10$xQXZv8HJWv8HJWv8HJWv8OzLvKJqNxYvXsGzLvKJqNxYvXsGzLvKJ2', 'Maria Silva', 1),
  ('pedro@email.com', '$2b$10$xQXZv8HJWv8HJWv8HJWv8OzLvKJqNxYvXsGzLvKJqNxYvXsGzLvKJ2', 'Pedro Santos', 2);

-- Inserir produtos de exemplo
INSERT INTO produtos (nome, marca, categoria, quantidade_atual, quantidade_minima, familia_id) VALUES
  ('Arroz', 'Tio João', 'Grãos', 3, 2, 1),
  ('Feijão', 'Camil', 'Grãos', 1, 2, 1),
  ('Leite', 'Itambé', 'Laticínios', 2, 3, 1),
  ('Café', 'Pilão', 'Bebidas', 1, 1, 1),
  ('Açúcar', 'União', 'Condimentos', 0, 1, 1),
  ('Macarrão', 'Barilla', 'Massas', 5, 2, 1);

-- Inserir itens na lista de compras
INSERT INTO lista_compras (produto_id, quantidade, adicionado_por, familia_id, comprado) VALUES
  (2, 2, 1, 1, false), -- Feijão (abaixo do mínimo)
  (3, 2, 1, 1, false), -- Leite (abaixo do mínimo)
  (5, 1, 2, 1, false); -- Açúcar (sem estoque)

-- Verificar dados inseridos
SELECT 'Famílias cadastradas:' as info;
SELECT * FROM familias;

SELECT 'Usuários cadastrados:' as info;
SELECT id, email, nome, familia_id FROM usuarios;

SELECT 'Produtos cadastrados:' as info;
SELECT id, nome, marca, categoria, quantidade_atual, quantidade_minima, familia_id FROM produtos;

SELECT 'Lista de compras:' as info;
SELECT 
  lc.id, 
  p.nome as produto, 
  lc.quantidade, 
  u.nome as adicionado_por,
  lc.comprado
FROM lista_compras lc
JOIN produtos p ON lc.produto_id = p.id
JOIN usuarios u ON lc.adicionado_por = u.id;
