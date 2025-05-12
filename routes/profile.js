import express from 'express';
import {
  getProfile,
  saveApiKey,
  updateProfile,
} from '../controllers/profile.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

router.get('/', isAuthenticated, getProfile);

router.patch('/', isAuthenticated, updateProfile);

router.post('/save-api-key', isAuthenticated, saveApiKey);

export default router;
