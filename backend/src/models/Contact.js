const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Ism kiritilishi shart'],
      trim: true,
      maxlength: [100, 'Ism 100 ta belgidan oshmasligi kerak'],
    },
    phone: {
      type: String,
      required: [true, 'Telefon raqam kiritilishi shart'],
      trim: true,
      match: [
        /^\+?[0-9\s\-().]{7,25}$/,
        'Noto\'g\'ri telefon raqam formati',
      ],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Noto\'g\'ri email manzil',
      ],
    },
    address: {
      type: String,
      trim: true,
      maxlength: [300, 'Manzil 300 ta belgidan oshmasligi kerak'],
    },
  },
  { timestamps: true }
);

// Compound index: one user can't have duplicate phones
contactSchema.index({ userId: 1, phone: 1 }, { unique: true });
// Fast text search per user
contactSchema.index({ name: 'text', phone: 'text', email: 'text' });

contactSchema.pre('save', function (next) {
  ['name', 'phone', 'email', 'address'].forEach((f) => {
    if (this[f]) this[f] = this[f].replace(/\0/g, '');
  });
  next();
});

module.exports = mongoose.model('Contact', contactSchema);
