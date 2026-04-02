const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const getGoogleClientIds = () =>
  (process.env.GOOGLE_CLIENT_ID || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

const googleClient = new OAuth2Client();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Bu email allaqachon ro\'yxatdan o\'tgan',
      });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({ success: true, token, user: userResponse(user) });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Email yoki parol noto\'g\'ri',
      });
    }

    const token = signToken(user._id);
    res.json({ success: true, token, user: userResponse(user) });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/google
const googleLogin = async (req, res, next) => {
  try {
    const clientIds = getGoogleClientIds();
    if (!clientIds.length) {
      return res.status(500).json({
        success: false,
        message: 'Google login sozlanmagan. GOOGLE_CLIENT_ID ni kiriting.',
      });
    }

    const { credential } = req.body;
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientIds,
    });

    const payload = ticket.getPayload();
    if (!payload?.sub || !payload?.email || !payload?.email_verified) {
      return res.status(401).json({
        success: false,
        message: 'Google akkaunti tasdiqlanmadi',
      });
    }

    let user = await User.findOne({
      $or: [{ googleId: payload.sub }, { email: payload.email }],
    });

    if (!user) {
      user = await User.create({
        googleId: payload.sub,
        name: payload.name || payload.email.split('@')[0],
        email: payload.email,
      });
    } else {
      let changed = false;

      if (!user.googleId) {
        user.googleId = payload.sub;
        changed = true;
      }

      if (!user.name && payload.name) {
        user.name = payload.name;
        changed = true;
      }

      if (changed) {
        await user.save();
      }
    }

    const token = signToken(user._id);
    res.json({ success: true, token, user: userResponse(user) });
  } catch (err) {
    if (err.message === 'Token used too late' || err.message === 'Wrong recipient, payload audience != requiredAudience') {
      return res.status(401).json({ success: false, message: 'Google token yaroqsiz' });
    }

    next(err);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: userResponse(req.user) });
};

module.exports = { register, login, googleLogin, getMe };
