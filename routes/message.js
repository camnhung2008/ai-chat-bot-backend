import express from 'express';
import { isAuthenticated } from '../middleware/auth.js';
import { sendMessage, deleteMessage } from '../controllers/message.js';

const router = express.Router();

router.post('/:chatId', isAuthenticated, sendMessage);

router.delete('/:messageId', isAuthenticated, deleteMessage);

export default router;
