const { register, login } = require('../services/authService');

async function registerController(req, res, next) {
  try {
    const { name, phoneNumber, password } = req.body;
    const { user, token } = await register({ name, phoneNumber, password });
    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        phoneNumber: user.phoneNumber,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function loginController(req, res, next) {
  try {
    const { phoneNumber, password } = req.body;
    const { user, token } = await login({ phoneNumber, password });
    res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        phoneNumber: user.phoneNumber,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  registerController,
  loginController,
};




