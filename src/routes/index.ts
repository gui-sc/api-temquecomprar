import { Router } from 'express';
import authRoutes from './auth.routes';
import familiaRoutes from './familia.routes';
import produtoRoutes from './produto.routes';
import categoriaRoutes from './categoria.routes';
import listaComprasRoutes from './listaCompras.routes';

const router = Router();

router.use('/', authRoutes);
router.use('/familia', familiaRoutes);
router.use('/produtos', produtoRoutes);
router.use('/categorias', categoriaRoutes);
router.use('/compras', listaComprasRoutes);

export default router;
