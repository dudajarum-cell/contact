import { useEffect, useRef, useState } from 'react';
import { sanitizeContact } from '../utils/sanitize';

const INITIAL = { name: '', phone: '+998 ', email: '', address: '' };

// Auto-format: +998 XX XXX XX XX
const formatPhone = (raw) => {
  const digits = raw.replace(/\D/g, '');
  let local = digits.startsWith('998') ? digits.slice(3) : digits;
  local = local.slice(0, 9);

  let r = '+998';
  if (local.length > 0) r += ' ' + local.slice(0, 2);
  if (local.length > 2) r += ' ' + local.slice(2, 5);
  if (local.length > 5) r += ' ' + local.slice(5, 7);
  if (local.length > 7) r += ' ' + local.slice(7, 9);
  return r;
};

export default function ContactForm({ contact, onSave, onClose, loading }) {
  const [form, setForm] = useState(
    contact
      ? { name: contact.name || '', phone: contact.phone || '+998 ', email: contact.email || '', address: contact.address || '' }
      : INITIAL
  );
  const [errors, setErrors] = useState({});
  const nameRef = useRef();
  const isEdit = !!contact;

  useEffect(() => { nameRef.current?.focus(); }, []);

  const handlePhone = (e) => {
    const raw = e.target.value;
    // Don't let user delete the +998 prefix
    const formatted = raw.length < 5 ? '+998 ' : formatPhone(raw);
    setForm((f) => ({ ...f, phone: formatted }));
    setErrors((er) => ({ ...er, phone: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Ism kiritilishi shart';
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits.length < 12) errs.phone = 'Telefon raqam to\'liq kiritilmagan (12 raqam kerak)';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = 'Noto\'g\'ri email manzil';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    const clean = sanitizeContact(form);
    if (!clean.email) delete clean.email;
    if (!clean.address) delete clean.address;
    await onSave(clean);
  };

  const inputClass = (name) =>
    `input-field ${errors[name] ? 'border-red-400 dark:border-red-500 focus:ring-red-400' : ''}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4
                 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md
                      max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Kontaktni tahrirlash' : 'Yangi kontakt'}
          </h2>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg
                       hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors text-gray-500">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Ism <span className="text-red-500">*</span>
            </label>
            <input
              ref={nameRef}
              type="text"
              value={form.name}
              onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); setErrors((er) => ({ ...er, name: '' })); }}
              placeholder="Ism Familiya"
              className={inputClass('name')}
              autoComplete="off"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Phone — auto-format +998 XX XXX XX XX */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Telefon <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={handlePhone}
              placeholder="+998 90 123 45 67"
              className={inputClass('phone')}
              autoComplete="off"
              inputMode="numeric"
            />
            {errors.phone
              ? <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
              : <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">
                  Format: +998 XX XXX XX XX
                </p>
            }
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setErrors((er) => ({ ...er, email: '' })); }}
              placeholder="example@mail.com"
              className={inputClass('email')}
              autoComplete="off"
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
              Manzil
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="Shahar, ko'cha, uy"
              className="input-field"
              autoComplete="off"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">
              Bekor qilish
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saqlanmoqda...
                </span>
              ) : isEdit ? 'Saqlash' : 'Qo\'shish'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
