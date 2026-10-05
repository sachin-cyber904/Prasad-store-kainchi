import { waLink } from '../utils/site.js';

export default function WhatsAppButton() {
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-20 right-4 z-30 rounded-full bg-[#1E8E4E] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#166C3B] md:bottom-6"
    >
      WhatsApp
    </a>
  );
}
