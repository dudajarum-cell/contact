const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Avtorizatsiya talab qilinadi' });
  }
  try {
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Token yaroqsiz yoki muddati o\'tgan' });
  }
};

module.exports = { protect };
