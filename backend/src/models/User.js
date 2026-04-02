const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Ism kiritilishi shart'],
      trim: true,
      maxlength: [100, 'Ism 100 ta belgidan oshmasligi kerak'],
    },
    email: {
      type: String,
      required: [true, 'Email kiritilishi shart'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Noto\'g\'ri email manzil'],
    },
    password: {
      type: String,
      required: [
        function passwordRequired() {
          return !this.googleId;
        },
        'Parol kiritilishi shart',
      ],
      minlength: [6, 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak'],
    },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.password || !this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
