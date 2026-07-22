import express from 'express';
import {
  createOrder, getMyOrders, getOrderById, getAllOrders,
  updateOrderStatus, getDashboardStats,
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/dashboard', protect, admin, getDashboardStats);
router.get('/all', protect, admin, getAllOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/status', protect, admin, updateOrderStatus);

export default router;
