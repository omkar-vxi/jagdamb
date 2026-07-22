import express from 'express';
import {
  getCart, addToCart, updateCartItem, removeFromCart, clearCart, applyCoupon,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getCart);
router.post('/add', addToCart);
router.put('/item/:productId', updateCartItem);
router.delete('/item/:productId', removeFromCart);
router.delete('/clear', clearCart);
router.post('/coupon', applyCoupon);

export default router;
