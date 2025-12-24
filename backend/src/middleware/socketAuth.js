const jwt = require('jsonwebtoken');

// Socket.IO authentication using JWT from query or auth header
function socketAuthMiddleware(socket, next) {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.query?.token ||
      extractTokenFromHeader(socket.handshake.headers.authorization);

    if (!token) {
      const err = new Error('Unauthorized');
      err.data = { code: 'UNAUTHORIZED' };
      return next(err);
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = { id: payload.userId };
    return next();
  } catch (err) {
    const error = new Error('Unauthorized');
    error.data = { code: 'UNAUTHORIZED' };
    return next(error);
  }
}

function extractTokenFromHeader(header) {
  if (!header) return null;
  if (header.startsWith('Bearer ')) {
    return header.split(' ')[1];
  }
  return null;
}

module.exports = { socketAuthMiddleware };




