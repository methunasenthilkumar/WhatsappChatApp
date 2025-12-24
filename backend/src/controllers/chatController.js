const { createOrGetChat, getChatById } = require('../services/chatService');

async function createOrGetChatController(req, res, next) {
  try {
    const { receiverId } = req.body;
    const chat = await createOrGetChat(req.user.id, receiverId);
    res.status(201).json(chat);
  } catch (err) {
    next(err);
  }
}

async function getChatByIdController(req, res, next) {
  try {
    const { chatId } = req.params;
    const chat = await getChatById(chatId, req.user.id);
    res.json(chat);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrGetChatController,
  getChatByIdController,
};




