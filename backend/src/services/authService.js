const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function register({ name, phoneNumber, password }) {
  // Password validation
  if (!password || password.length < 6) {
    const err = new Error('Password must be at least 6 characters long');
    err.statusCode = 400;
    throw err;
  }

  const existing = await User.findOne({ phoneNumber });
  if (existing) {
    const err = new Error('Phone number already registered');
    err.statusCode = 400;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, phoneNumber, passwordHash });
  const token = createToken(user._id.toString());
  return { user, token };
}

async function login({ phoneNumber, password }) {
  const user = await User.findOne({ phoneNumber });
  if (!user) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  const token = createToken(user._id.toString());
  return { user, token };
}

function createToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

module.exports = {
  register,
  login,
};


