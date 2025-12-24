const express = require('express');
const {
  getMeController,
  getContactsController,
} = require('../controllers/userController');

const router = express.Router();

router.get('/me', getMeController);
router.get('/contacts', getContactsController);

module.exports = router;




