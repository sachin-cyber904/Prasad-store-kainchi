// Change these to your real details
export const BRAND = 'Himalayan Prasad';
export const WHATSAPP_NUMBER = '917579191410'; // country code + number, no + or spaces
export const SUPPORT_PHONE = '+91 9528740410';
export const SUPPORT_EMAIL = 'sachinbhatt865@gmail.com';

export const rupee = (n) => '\u20B9' + Number(n || 0).toLocaleString('en-IN');
export const waLink = (text = 'Hello, I need help with my order') =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
