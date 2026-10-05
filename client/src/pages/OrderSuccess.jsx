import { Link, useParams } from 'react-router-dom';
import { waLink } from '../utils/site.js';

export default function OrderSuccess() {
  const { orderId } = useParams();
  return (
    <div className="container-page max-w-xl py-16 text-center">
      <h1 className="text-3xl font-bold">Thank you. Your order is placed.</h1>
      <p className="mt-4 text-ink/80">Your Order ID is</p>
      <p className="mt-1 font-display text-3xl font-bold text-saffron-dark">{orderId}</p>
      <p className="mt-4 text-sm text-ink/75">
        Save this ID. You will need it with your phone number to track the parcel. If you gave your email, we have sent a confirmation there.
      </p>
      <ol className="mx-auto mt-6 max-w-sm space-y-1 text-left text-sm text-ink/80">
        <li>1. We confirm your payment.</li>
        <li>2. We pack your box and seal it.</li>
        <li>3. The courier picks it up and you get the tracking details.</li>
      </ol>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/track" className="btn-primary">Track order</Link>
        <a href={waLink(`Hello, my order ID is ${orderId}`)} target="_blank" rel="noreferrer" className="btn-outline">Message us on WhatsApp</a>
      </div>
    </div>
  );
}
