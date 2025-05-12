import mongoose from 'mongoose';
import { AI_MODELS } from '../constants/index.js';

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,
    googleId: String,
    profilePicture: { type: String, default: '' },
    apiKey: { type: String, required: false },
    allowedModels: {
      type: [String],
      enum: [
        AI_MODELS.O1,
        AI_MODELS.O3_MINI,
        AI_MODELS.GPT_4O,
        AI_MODELS.GPT_4O_MINI,
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', UserSchema);
