const { getMe, getContacts } = require('../services/userService');

async function getMeController(req, res, next) {
  try {
    const me = await getMe(req.user.id);
    res.json(me);
  } catch (err) {
    next(err);
  }
}

async function getContactsController(req, res, next) {
  try {
    const contacts = await getContacts(req.user.id);
    res.json(contacts);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMeController,
  getContactsController,
};




