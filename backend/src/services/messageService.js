const Chat = require('../models/Chat');
const { Message, MESSAGE_STATUS } = require('../models/Message');
const { updateLastMessage } = require('./chatService');

async function ensureUserInChat(chatId, userId) {
  const chat = await Chat.findById(chatId);
  if (!chat) {
    const err = new Error('Chat not found');
    err.statusCode = 404;
    throw err;
  }
  if (!chat.participants.some((p) => p.toString() === userId)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
  return chat;
}

async function getMessages(chatId, userId) {
  await ensureUserInChat(chatId, userId);
  const messages = await Message.find({ chatId })
    .sort({ createdAt: 1 })
    .lean();
  return messages.map((m) => ({
    id: m._id.toString(),
    chatId: m.chatId.toString(),
    senderId: m.senderId.toString(),
    receiverId: m.receiverId.toString(),
    content: m.content,
    status: m.status,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  }));
}

async function createMessage({ chatId, senderId, receiverId, content, status }) {
  await ensureUserInChat(chatId, senderId);

  const message = await Message.create({
    chatId,
    senderId,
    receiverId,
    content,
    status: status || MESSAGE_STATUS.SENT,
  });
  await updateLastMessage(chatId, message._id);
  return {
    id: message._id.toString(),
    chatId: message.chatId.toString(),
    senderId: message.senderId.toString(),
    receiverId: message.receiverId.toString(),
    content: message.content,
    status: message.status,
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
  };
}

async function markMessageStatus(messageId, status, userId) {
  const message = await Message.findById(messageId);
  if (!message) return null;

  await ensureUserInChat(message.chatId, userId);

  message.status = status;
  await message.save();
  return {
    id: message._id.toString(),
    chatId: message.chatId.toString(),
    senderId: message.senderId.toString(),
    receiverId: message.receiverId.toString(),
    content: message.content,
    status: message.status,
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
  };
}

module.exports = {
  getMessages,
  createMessage,
  markMessageStatus,
  MESSAGE_STATUS,
};




