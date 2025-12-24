const Chat = require('../models/Chat');
const User = require('../models/User');

async function createOrGetChat(currentUserId, otherUserId) {
  if (currentUserId === otherUserId) {
    const err = new Error('Cannot create chat with self');
    err.statusCode = 400;
    throw err;
  }

  const other = await User.findById(otherUserId);
  if (!other) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  let chat = await Chat.findOne({
    isGroup: false,
    participants: { $all: [currentUserId, otherUserId], $size: 2 },
  });

  if (!chat) {
    chat = await Chat.create({
      participants: [currentUserId, otherUserId],
      isGroup: false,
    });
  }

  return populateChat(chat, currentUserId);
}

async function getChatById(chatId, currentUserId) {
  const chat = await Chat.findById(chatId);
  if (!chat) {
    const err = new Error('Chat not found');
    err.statusCode = 404;
    throw err;
  }
  if (!chat.participants.some((p) => p.toString() === currentUserId)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
  return populateChat(chat, currentUserId);
}

async function updateLastMessage(chatId, messageId) {
  await Chat.findByIdAndUpdate(chatId, { lastMessage: messageId });
}

async function populateChat(chat, currentUserId) {
  await chat.populate('participants', 'name phoneNumber isOnline lastSeen');
  return {
    id: chat._id.toString(),
    isGroup: chat.isGroup,
    participants: chat.participants.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      phoneNumber: u.phoneNumber,
      lastSeen: u.lastSeen,
      isOnline: u.isOnline,
    })),
    lastMessageId: chat.lastMessage ? chat.lastMessage.toString() : null,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
  };
}

module.exports = {
  createOrGetChat,
  getChatById,
  updateLastMessage,
};




