let presenceStore;
let pendingMessageStore;

try {
  // Optional Redis setup can be added here.
  // For now we default to in-memory Map for both presence and pending messages.
  presenceStore = new Map(); // userId -> socketId
  pendingMessageStore = new Map(); // userId -> [messagePayload]
} catch (e) {
  presenceStore = new Map();
  pendingMessageStore = new Map();
}

module.exports = {
  presenceStore,
  pendingMessageStore,
};




