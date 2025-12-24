const express = require('express');
const {
  createOrGetChatController,
  getChatByIdController,
} = require('../controllers/chatController');

const router = express.Router();

router.post('/', createOrGetChatController);
router.get('/:chatId', getChatByIdController);

module.exports = router;




