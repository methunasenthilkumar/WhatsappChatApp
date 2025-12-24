## WPChat – WhatsApp-like Real-time Chat Application

A production-grade, scalable real-time chat application built with Node.js, Express, MongoDB, Socket.IO, and React.

### Features

- ✅ Real-time messaging with Socket.IO
- ✅ JWT authentication (REST + Socket.IO)
- ✅ Message delivery status (SENT / DELIVERED / READ)
- ✅ Online/offline status indicators
- ✅ WhatsApp-like UI with modern design
- ✅ Responsive layout
- ✅ Message persistence with MongoDB
- ✅ Secure API endpoints with authentication

### Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (free tier available at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas))
- npm or yarn

### Quick Start

#### 1. MongoDB Atlas Setup

1. **Create a MongoDB Atlas account** (if you don't have one):
   - Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for a free account

2. **Create a new cluster**:
   - Choose the free tier (M0)
   - Select your preferred cloud provider and region
   - Click "Create Cluster"

3. **Set up database access**:
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create a username and password (save these!)
   - Set user privileges to "Atlas admin" or "Read and write to any database"
   - Click "Add User"

4. **Configure network access**:
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - For development, click "Allow Access from Anywhere" (0.0.0.0/0)
   - For production, add only your server's IP address
   - Click "Confirm"

5. **Get your connection string**:
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string (it looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`)
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `wpchat` (or your preferred database name)

#### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` file:
```env
PORT=5050
MONGO_URI=mongodb+srv://methuna_db_user:methuna123@cluster0.sfeqslf.mongodb.net/wpchat?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_here_change_in_production
CLIENT_ORIGIN=http://localhost:5173
```

**Note:** The connection string includes the database name `/wpchat`. Make sure your IP address is whitelisted in MongoDB Atlas Network Access settings.

Start backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:5050`

#### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env` file:
```env
VITE_API_BASE_URL=http://localhost:5050
VITE_SOCKET_URL=http://localhost:5050
```

Start frontend dev server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

### Usage

1. Open `http://localhost:5173` in your browser
2. Register a new account (or login if you already have one)
3. You'll see a list of contacts (other registered users)
4. Click on a contact to start chatting
5. Messages are delivered in real-time with delivery/read receipts

### Project Structure

```
wpchat/
├── backend/
│   ├── src/
│   │   ├── config/       # Database, Redis, Socket.IO config
│   │   ├── models/       # Mongoose models (User, Chat, Message)
│   │   ├── controllers/  # Request handlers
│   │   ├── services/    # Business logic
│   │   ├── routes/      # API routes
│   │   ├── middleware/  # Auth middleware
│   │   ├── app.js       # Express app setup
│   │   └── server.js    # Server entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/   # React components
    │   ├── context/     # Auth & Socket contexts
    │   ├── pages/       # Page components
    │   ├── services/    # API client
    │   ├── styles/      # CSS files
    │   └── main.jsx     # App entry point
    └── package.json
```

### API Endpoints

**Auth:**
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

**Users:**
- `GET /users/me` - Get current user
- `GET /users/contacts` - Get all contacts

**Chats:**
- `POST /chats` - Create or get existing chat
- `GET /chats/:chatId` - Get chat details

**Messages:**
- `GET /messages/:chatId` - Get messages for a chat
- `POST /messages` - Send message (fallback if socket fails)

### Socket.IO Events

**Client → Server:**
- `join(userId)` - Join user room
- `sendMessage({ chatId, receiverId, content })` - Send message
- `messageRead({ messageId })` - Mark message as read

**Server → Client:**
- `receiveMessage` - New message received
- `messageDelivered` - Message delivered to receiver
- `messageRead` - Message read by receiver
- `userOnline` - User came online
- `userOffline` - User went offline

### Notes

- **MongoDB Atlas**: The app is configured to use MongoDB Atlas (cloud database). No local MongoDB installation required.
- **Connection String**: Make sure your MongoDB Atlas connection string includes the database name (e.g., `/wpchat`).
- **Network Access**: Ensure your IP address is whitelisted in MongoDB Atlas Network Access settings.
- **JWT Secret**: For production, change `JWT_SECRET` to a strong random string (use `openssl rand -base64 32`).
- **In-Memory Stores**: The app uses in-memory stores for presence and pending messages (can be replaced with Redis for production).


