const { Server } = require('socket.io');
const { socketAuthMiddleware } = require('../middleware/socketAuth');
const { presenceStore, pendingMessageStore } = require('./redis');
const {
  createMessage,
  markMessageStatus,
  MESSAGE_STATUS,
} = require('../services/messageService');
const { setOnlineStatus } = require('../services/userService');

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN,
      methods: ['GET', 'POST'],
    },
  });

  io.use(socketAuthMiddleware);

  io.on('connection', async (socket) => {
    const userId = socket.user.id;
    presenceStore.set(userId, socket.id);
    await setOnlineStatus(userId, true);

    io.emit('userOnline', { userId });

    // Deliver pending messages if any
    const pending = pendingMessageStore.get(userId) || [];
    pending.forEach((msg) => {
      socket.emit('receiveMessage', msg);
    });
    pendingMessageStore.delete(userId);

    // Client joins with their userId (room for personal events if needed)
    socket.on('join', (joinUserId) => {
      if (joinUserId && joinUserId === userId) {
        socket.join(userId);
      }
    });

    // Sending a message
    socket.on('sendMessage', async (payload, callback) => {
      try {
        const { chatId, receiverId, content } = payload;
        const senderId = userId;

        // Save message before emitting
        const receiverOnline = presenceStore.has(receiverId);
        const status = receiverOnline
          ? MESSAGE_STATUS.DELIVERED
          : MESSAGE_STATUS.SENT;

        const message = await createMessage({
          chatId,
          senderId,
          receiverId,
          content,
          status,
        });

        const receiverSocketId = presenceStore.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receiveMessage', message);
          io.to(senderId).emit('messageDelivered', {
            messageId: message.id,
            chatId: message.chatId,
          });
        } else {
          const existing = pendingMessageStore.get(receiverId) || [];
          existing.push(message);
          pendingMessageStore.set(receiverId, existing);
        }

        if (callback) {
          callback({ ok: true, message });
        }
      } catch (err) {
        if (callback) {
          callback({ ok: false, error: err.message });
        }
      }
    });

    // Mark message read
    socket.on('messageRead', async ({ messageId }, callback) => {
      try {
        const updated = await markMessageStatus(
          messageId,
          MESSAGE_STATUS.READ,
          userId
        );
        if (updated) {
          io.to(updated.senderId).emit('messageRead', {
            messageId: updated.id,
            chatId: updated.chatId,
          });
        }
        if (callback) callback({ ok: true });
      } catch (err) {
        if (callback) callback({ ok: false, error: err.message });
      }
    });

    socket.on('disconnect', async () => {
      presenceStore.delete(userId);
      await setOnlineStatus(userId, false);
      io.emit('userOffline', { userId });
    });
  });

  return io;
}

module.exports = { initSocket };




