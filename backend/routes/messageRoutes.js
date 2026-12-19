import express from 'express';
import { sendMessage, getMessages, getChatPartners } from '../controllers/messageController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All message endpoints require authentication
router.use(authMiddleware);

router.post('/', sendMessage);
router.get('/', getMessages);
router.get('/partners', getChatPartners);

export default router;
