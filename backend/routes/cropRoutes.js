import express from 'express';
import { getAllCrops, createCrop, placeBid, verifyCropQuality } from '../controllers/cropController.js';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllCrops);
router.post('/', authMiddleware, requireRole('farmer'), createCrop);
router.post('/:id/bid', authMiddleware, requireRole('buyer'), placeBid);
router.post('/:id/verify', authMiddleware, verifyCropQuality);

export default router;
