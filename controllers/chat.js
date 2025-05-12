import Chat from '../models/Chat.js';
import Message from '../models/Message.js';

export const createChat = async (req, res) => {
  try {
    const userId = req.user.id;
    const newChat = new Chat({ userId, title: 'New chat' });
    await newChat.save();
    res.status(201).json(newChat);
  } catch (err) {
    res.status(500).json({ message: 'Error creating chat' });
  }
};

export const getAllChat = async (req, res) => {
  try {
    const userId = req.user.id;
    const chatsList = await Chat.find({ userId }).sort({ createdAt: -1 });

    res.json(chatsList);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching chats' });
  }
};

export const getChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findOne({ _id: chatId, userId });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    const messages = await Message.find({ chatId }).sort({ createdAt: 1 });
    res.json({ chat, messages });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching chat' });
  }
};

export const updateChatTitle = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { title } = req.body;
    const userId = req.user.id;

    if (!title) return res.status(400).json({ message: 'Title is required' });

    const chat = await Chat.findOne({ _id: chatId, userId });
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    const updatedChat = await Chat.findByIdAndUpdate(
      chatId,
      { title },
      { new: true }
    ).lean();

    res.json({ ...updatedChat });
  } catch (err) {
    res.status(500).json({ message: 'Error updating chat' });
  }
};

export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;
    // Tìm chat và kiểm tra quyền
    const chat = await Chat.findOne({ _id: chatId, userId });
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    await Chat.findByIdAndDelete(chatId);
    await Message.deleteMany({ chatId });

    res.json({ message: 'Chat deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting chat' });
  }
};
