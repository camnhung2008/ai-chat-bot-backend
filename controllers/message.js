import Message from '../models/Message.js';
import Chat from '../models/Chat.js';
import User from '../models/User.js';
import axios from 'axios';

export const sendMessage = async (req, res) => {
  try {
    const chatId = req.params.chatId;
    const { message, model } = req.body;
    const userId = req.user.id;

    // Kiểm tra chat tồn tại và thuộc về user
    const chat = await Chat.findOne({ _id: chatId, userId });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    if (!message || !model)
      return res
        .status(400)
        .json({ message: 'Message and model are required' });

    const user = await User.findById(userId);
    if (!user || !user.apiKey)
      return res.status(403).json({ message: 'No API key found' });

    if (!user.allowedModels || !user.allowedModels.includes(model)) {
      return res
        .status(403)
        .json({ message: 'You do not have access to this AI model' });
    }

    // Lưu tin nhắn của user
    const userMessage = new Message({
      chatId,
      sender: 'user',
      content: message,
    });
    await userMessage.save();

    // Gọi API và lưu response của AI
    const response = await axios.post(
      process.env.CHAT_BASE_URL,
      {
        model,
        messages: [{ role: 'user', content: message }],
      },
      {
        headers: { Authorization: `Bearer ${user.apiKey}` },
      }
    );

    const aiResponse =
      response.data.choices[0]?.message?.content || 'No response';
    const aiMessage = new Message({
      chatId,
      sender: 'ai',
      content: aiResponse,
    });
    await aiMessage.save();

    res.json({ messages: [userMessage, aiMessage] });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Error sending message', error: err.message });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);
    const chat = await Chat.findOne({ _id: message.chatId, userId });

    // if message is not found or user is not owner of the chat that the message belongs to
    if (!message || chat.userId !== userId) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const deletedMessage = await Message.findByIdAndDelete(messageId);

    if (!deletedMessage)
      return res.status(404).json({ message: 'Message not found' });

    res.json({ message: 'Message deleted successfully' });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Error deleting message', error: err.message });
  }
};
