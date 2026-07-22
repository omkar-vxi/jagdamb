import express from 'express';
import {
  getProducts, getProductById, getProductBySlug, getRelatedProducts,
  createProduct, updateProduct, deleteProduct, getLowStockProducts,
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/auth.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/low-stock', protect, admin, getLowStockProducts);
router.get('/slug/:slug', getProductBySlug);
router.get('/:id/related', getRelatedProducts);
router.get('/:id', getProductById);
router.post('/', protect, admin, upload.array('images', 5), createProduct);
router.put('/:id', protect, admin, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

export default router;
