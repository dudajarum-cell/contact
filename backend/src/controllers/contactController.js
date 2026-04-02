const Contact = require('../models/Contact');
const { backupOnNewContact } = require('../services/backupService');

// ── GET /api/contacts ─────────────────────────────────────────────────────────
const getAllContacts = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const base = { userId: req.user._id };
    let filter = base;

    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );
      filter = {
        ...base,
        $or: [{ name: regex }, { phone: regex }, { email: regex }],
      };
    }

    const [contacts, total] = await Promise.all([
      Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      Contact.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: contacts,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/contacts/:id ─────────────────────────────────────────────────────
const getContactById = async (req, res, next) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Kontakt topilmadi' });
    }
    res.json({ success: true, data: contact });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/contacts ────────────────────────────────────────────────────────
const createContact = async (req, res, next) => {
  try {
    const { name, phone, email, address } = req.body;
    const contact = await Contact.create({
      userId: req.user._id,
      name,
      phone,
      email: email || undefined,
      address: address || undefined,
    });

    backupOnNewContact(contact).catch((e) => console.error('Backup xato:', e.message));

    res.status(201).json({ success: true, data: contact });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/contacts/import ─────────────────────────────────────────────────
// Bulk import from device contacts
const importContacts = async (req, res, next) => {
  try {
    const { contacts } = req.body; // Array of { name, phone, email? }
    if (!Array.isArray(contacts) || contacts.length === 0) {
      return res.status(400).json({ success: false, message: 'Kontaktlar ro\'yxati bo\'sh' });
    }

    const docs = contacts.map((c) => ({
      userId: req.user._id,
      name: c.name,
      phone: c.phone,
      email: c.email || undefined,
    }));

    // insertMany with ordered:false continues on duplicate errors
    const result = await Contact.insertMany(docs, { ordered: false });
    res.status(201).json({
      success: true,
      imported: result.length,
      message: `${result.length} ta kontakt import qilindi`,
    });
  } catch (err) {
    // Partial success (some duplicates)
    if (err.writeErrors) {
      const imported = err.result?.nInserted || 0;
      return res.status(207).json({
        success: true,
        imported,
        skipped: err.writeErrors.length,
        message: `${imported} ta qo'shildi, ${err.writeErrors.length} ta mavjud edi`,
      });
    }
    next(err);
  }
};

// ── PUT /api/contacts/:id ─────────────────────────────────────────────────────
const updateContact = async (req, res, next) => {
  try {
    const { name, phone, email, address } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (phone !== undefined) update.phone = phone;
    if (email !== undefined) update.email = email || undefined;
    if (address !== undefined) update.address = address || undefined;

    const contact = await Contact.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      update,
      { new: true, runValidators: true }
    ).lean();

    if (!contact) {
      return res.status(404).json({ success: false, message: 'Kontakt topilmadi' });
    }
    res.json({ success: true, data: contact });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/contacts/:id ──────────────────────────────────────────────────
const deleteContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Kontakt topilmadi' });
    }
    res.json({ success: true, message: 'Kontakt o\'chirildi' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllContacts,
  getContactById,
  createContact,
  importContacts,
  updateContact,
  deleteContact,
};
