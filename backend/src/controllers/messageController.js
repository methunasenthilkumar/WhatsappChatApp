const {
  getMessages,
  createMessage,
  MESSAGE_STATUS,
} = require('../services/messageService');

async function getMessagesController(req, res, next) {
  try {
    const { chatId } = req.params;
    const messages = await getMessages(chatId, req.user.id);
    res.json(messages);
  } catch (err) {
    next(err);
  }
}

// Fallback REST message send if socket fails
async function postMessageController(req, res, next) {
  try {
    const { chatId, receiverId, content } = req.body;
    const senderId = req.user.id;
    const message = await createMessage({
      chatId,
      senderId,
      receiverId,
      content,
      status: MESSAGE_STATUS.SENT,
    });
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMessagesController,
  postMessageController,
};




