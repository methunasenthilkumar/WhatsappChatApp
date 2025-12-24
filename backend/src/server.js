const http = require('http');
const dotenv = require('dotenv');

// Load environment variables FIRST before requiring other modules
dotenv.config();

const app = require('./app');
const { connectDB } = require('./config/db');
const { initSocket } = require('./config/socket');

const PORT = process.env.PORT || 5050;

async function start() {
  await connectDB();

  const server = http.createServer(app);

  // Initialize Socket.IO with JWT auth
  initSocket(server);

  server.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', err);
  process.exit(1);
});


