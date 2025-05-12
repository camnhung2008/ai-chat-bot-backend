import User from '../models/User.js';
import { AVAILABLE_MODELS } from '../constants/index.js';
import axios from 'axios';

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, email, allowedModels } = req.body;
    const updateFields = {};

    if (name) updateFields.name = name;
    if (email) updateFields.email = email;

    if (allowedModels) {
      if (
        !Array.isArray(allowedModels) ||
        !allowedModels.every((model) => AVAILABLE_MODELS.includes(model))
      ) {
        return res.status(400).json({ message: 'Invalid AI model selection' });
      }
      updateFields.allowedModels = allowedModels;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      {
        new: true,
        runValidators: true,
      }
    ).select('-password');

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const saveApiKey = async (req, res) => {
  try {
    const { apiKey } = req.body;
    if (!apiKey)
      return res.status(400).json({ message: 'API key is required' });

    let updatedUser;
    // 1. check if the API key is valid
    const response = await axios.get(process.env.GET_ALL_MODELS_URL, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json, text/plain, */*',
      },
    });

    // 2. if API key is  not valid -> return error
    if (response.status !== 200) {
      return res.json({ valid: false, message: 'API key is invalid' });
    }
    // 3. if it's valid => use it to get all AI models
    else if (response.data.data) {
      const modelNames = response.data.data.map((model) => model.id);

      // 4. update allowedModels and apiKey of user
      updatedUser = await User.findByIdAndUpdate(
        req.user.id,
        { apiKey, allowedModels: modelNames },
        { new: true }
      ).select('-password');
      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }
    }

    res.json({
      message: 'API key saved successfully',
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error saving API key' });
  }
};
