import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api.js';
import { useLang } from '../context/LangContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

const faqs = [
  ['How long does delivery take?', 'Usually 4 to 7 working days within India. Hill areas can take a little longer.'],
  ['Is this the official temple prasad?', 'No. We are an independent store. We buy offerings from local shops in the Kainchi Dham region and pack them ourselves. We are not run by the temple or any trust.'],
  ['How do I track my order?', 'After payment you get an Order ID like PRS-2026-0001. Enter it with your mobile number on the Track order page. Once the parcel ships, the courier name and tracking number appear there too.'],
  ['Can I return my order?', 'Food and offerings cannot be returned. If your parcel arrives damaged or wrong, message us within 48 hours with a photo and we will make it right.'],
  ['Do you ship outside India?', 'Not yet. We deliver within India only for now.'],
];

const steps = [
  ['Choose your box', 'Pick a prasad box or offering from the shop.'],
  ['Pay online', 'UPI, card or netbanking. You get an Order ID.'],
  ['We pack it in Bhimtal', 'Sealed box with the packing date written on it.'],
  ['Courier delivers', 'Track the parcel with your Order ID and phone number.'],
];

export default function Home() {
  const { t } = useLang();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api('/products').then(setProducts).catch(() => {});
  }, []);

  const categories = [...new Set(products.map((p) => p.category))];
  const trust = [
    ['trust.pay.title', 'trust.pay.text'],
    ['trust.track.title', 'trust.track.text'],
    ['trust.pack.title', 'trust.pack.text'],
  ];

  return (
    <>
      <section className="container-page grid items-center gap-10 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">{t('hero.title')}</h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/80">{t('hero.sub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-primary">{t('hero.cta')}</Link>
            <Link to="/track" className="btn-outline">{t('nav.track')}</Link>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-md">
          {/* Replace /baba.jpg in client/public with a photo you have the right to use */}
          <img
            src="/baba.jpg"
            alt="Neem Karoli Baba"
            className="aspect-[4/5] w-full rounded-t-[220px] rounded-b-2xl object-cover object-[40%_center] ring-4 ring-saffron/40"
          />
          <figcaption className="mt-3 text-center text-sm text-ink/70">Blessed offerings from the Kainchi Dham region</figcaption>
        </figure>
      </section>

      <section className="border-y border-maroon/10 bg-cream-deep/60">
        <div className="container-page grid gap-6 py-8 md:grid-cols-3">
          {trust.map(([title, text]) => (
            <div key={title}>
              <h2 className="text-lg font-semibold">{t(title)}</h2>
              <p className="mt-1 text-sm text-ink/75">{t(text)}</p>
            </div>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="container-page pt-14">
          <h2 className="text-2xl font-bold md:text-3xl">Shop by type</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c}
                to={`/shop?category=${encodeURIComponent(c)}`}
                className="rounded-2xl bg-maroon px-6 py-8 font-display text-xl font-semibold text-cream hover:bg-maroon-dark"
              >
                {c}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-page py-14">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold md:text-3xl">{t('home.featured')}</h2>
          <Link to="/shop" className="text-sm font-semibold text-saffron-dark hover:underline">{t('home.viewAll')}</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      <section className="border-y border-maroon/10 bg-cream-deep/60">
        <div className="container-page py-12">
          <h2 className="text-2xl font-bold md:text-3xl">How it works</h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon font-semibold text-cream">{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-ink/75">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page max-w-3xl py-14">
        <h2 className="text-2xl font-bold md:text-3xl">{t('story.title')}</h2>
        <p className="mt-4 leading-relaxed text-ink/85">{t('story.text')}</p>
      </section>

      <section className="container-page max-w-3xl pb-14">
        <h2 className="text-2xl font-bold md:text-3xl">{t('faq.title')}</h2>
        <div className="mt-5 divide-y divide-maroon/15 border-y border-maroon/15">
          {faqs.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="cursor-pointer list-none font-medium text-maroon">{q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
