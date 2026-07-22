import express from 'express';
import {
  getOffers, getBannerOffers, getAllOffers,
  createOffer, updateOffer, deleteOffer, validateCoupon,
} from '../controllers/offerController.js';
import { protect, admin } from '../middleware/auth.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/', getOffers);
router.get('/banners', getBannerOffers);
router.post('/validate', validateCoupon);
router.get('/all', protect, admin, getAllOffers);
router.post('/', protect, admin, upload.single('image'), createOffer);
router.put('/:id', protect, admin, upload.single('image'), updateOffer);
router.delete('/:id', protect, admin, deleteOffer);

export default router;
