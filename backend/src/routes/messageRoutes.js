const express = require('express');
const {
  getMessagesController,
  postMessageController,
} = require('../controllers/messageController');

const router = express.Router();

router.get('/:chatId', getMessagesController);
router.post('/', postMessageController);

module.exports = router;




