import express from 'express';
import {
  getStoreReviews, getProductReviews, createReview, getAllReviews, deleteReview,
} from '../controllers/reviewController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/store', getStoreReviews);
router.get('/product/:productId', getProductReviews);
router.post('/', protect, createReview);
router.get('/all', protect, admin, getAllReviews);
router.delete('/:id', protect, admin, deleteReview);

export default router;
