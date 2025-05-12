import express from 'express';
import Chat from '../models/Chat.js';
import { isAuthenticated } from '../middleware/auth.js';
import {
  createChat,
  getAllChat,
  getChat,
  updateChatTitle,
  deleteChat,
} from '../controllers/chat.js';

const router = express.Router();

router.post('/', isAuthenticated, createChat);

router.get('/', isAuthenticated, getAllChat);

router.get('/:chatId', isAuthenticated, getChat);

router.put('/:chatId', isAuthenticated, updateChatTitle);

router.delete('/:chatId', isAuthenticated, deleteChat);

export default router;
