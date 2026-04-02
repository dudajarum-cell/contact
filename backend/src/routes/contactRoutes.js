const express = require('express');
const router = express.Router();
const {
  getAllContacts,
  getContactById,
  createContact,
  importContacts,
  updateContact,
  deleteContact,
} = require('../controllers/contactController');
const {
  createContactRules,
  updateContactRules,
  handleValidationErrors,
} = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');

// All contact routes require authentication
router.use(protect);

router.get('/', getAllContacts);
router.get('/:id', getContactById);
router.post('/', createContactRules, handleValidationErrors, createContact);
router.post('/import', importContacts);
router.put('/:id', updateContactRules, handleValidationErrors, updateContact);
router.delete('/:id', deleteContact);

module.exports = router;
