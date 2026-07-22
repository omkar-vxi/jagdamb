import express from 'express';
import { getStoreInfo, updateStoreInfo } from '../controllers/storeController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getStoreInfo);
router.put('/', protect, admin, updateStoreInfo);

export default router;
