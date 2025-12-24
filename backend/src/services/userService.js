const User = require('../models/User');

async function getMe(userId) {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return {
    id: user._id.toString(),
    name: user.name,
    phoneNumber: user.phoneNumber,
    lastSeen: user.lastSeen,
    isOnline: user.isOnline,
  };
}

async function getContacts(currentUserId) {
  const users = await User.find({ _id: { $ne: currentUserId } }).sort({
    name: 1,
  });
  return users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    phoneNumber: u.phoneNumber,
    lastSeen: u.lastSeen,
    isOnline: u.isOnline,
  }));
}

async function setOnlineStatus(userId, isOnline) {
  const update = {
    isOnline,
  };
  if (!isOnline) {
    update.lastSeen = new Date();
  }
  await User.findByIdAndUpdate(userId, update);
}

module.exports = {
  getMe,
  getContacts,
  setOnlineStatus,
};




