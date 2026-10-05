import { SUPPORT_EMAIL, SUPPORT_PHONE, waLink } from '../utils/site.js';

export default function Contact() {
  return (
    <div className="container-page max-w-2xl py-10">
      <h1 className="text-3xl font-bold">Contact us</h1>
      <p className="mt-4 text-ink/80">Questions about an order or a product? Message us. We usually reply within a few hours.</p>
      <dl className="mt-6 space-y-4 text-sm">
        <div><dt className="text-ink/60">WhatsApp</dt><dd><a className="font-semibold text-saffron-dark underline" href={waLink('Hello, I have a question')} target="_blank" rel="noreferrer">{SUPPORT_PHONE}</a></dd></div>
        <div><dt className="text-ink/60">Email</dt><dd><a className="font-semibold text-saffron-dark underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></dd></div>
        <div><dt className="text-ink/60">Location</dt><dd className="font-medium">Bhimtal, Uttarakhand, India</dd></div>
      </dl>
    </div>
  );
}
