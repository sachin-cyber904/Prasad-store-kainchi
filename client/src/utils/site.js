// Change these to your real details
export const BRAND = 'Himalayan Prasad';
export const WHATSAPP_NUMBER = '919999999999'; // country code + number, no + or spaces
export const SUPPORT_PHONE = '+91 99999 99999';
export const SUPPORT_EMAIL = 'hello@example.in';

export const rupee = (n) => '\u20B9' + Number(n || 0).toLocaleString('en-IN');
export const waLink = (text = 'Hello, I need help with my order') =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
