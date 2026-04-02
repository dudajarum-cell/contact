import DOMPurify from 'dompurify';

// Strip all HTML tags — returns plain text only
export const sanitizeInput = (value) => {
  if (typeof value !== 'string') return value;
  return DOMPurify.sanitize(value, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
};

export const sanitizeContact = (data) => ({
  name: sanitizeInput(data.name || ''),
  phone: sanitizeInput(data.phone || ''),
  email: sanitizeInput(data.email || ''),
  address: sanitizeInput(data.address || ''),
});
