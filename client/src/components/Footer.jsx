import { Link } from 'react-router-dom';
import { BRAND, SUPPORT_EMAIL, SUPPORT_PHONE } from '../utils/site.js';

export default function Footer() {
  return (
    <footer className="mt-16 bg-maroon text-cream">
      <div className="container-page grid gap-8 py-10 md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-bold">{BRAND}</p>
          <p className="mt-2 text-sm text-cream/80">
            An independent store. We are not affiliated with any temple or trust unless we say so in writing.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Help</p>
          <ul className="space-y-1 text-cream/80">
            <li><Link to="/track" className="hover:text-white">Track order</Link></li>
            <li><Link to="/policies" className="hover:text-white">Shipping, refund and privacy</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact us</Link></li>
          </ul>
        </div>
        <div className="text-sm text-cream/80">
          <p className="mb-2 font-semibold text-cream">Contact</p>
          <p>{SUPPORT_PHONE}</p>
          <p>{SUPPORT_EMAIL}</p>
          <p className="mt-2">Bhimtal, Uttarakhand</p>
        </div>
      </div>
      <p className="border-t border-cream/20 py-4 text-center text-xs text-cream/70">
        {new Date().getFullYear()} {BRAND}. All rights reserved.
      </p>
    </footer>
  );
}
