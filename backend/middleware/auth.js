const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication invalid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'your_default_secret');
    req.user = { userId: payload.userId, username: payload.username };
    next();
  } catch (error) {
    res.status(401).json({ message: 'Authentication invalid' });
  }
};

module.exports = auth;
