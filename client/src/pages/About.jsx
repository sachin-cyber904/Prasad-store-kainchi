import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold">About us</h1>
      <div className="mt-5 space-y-4 leading-relaxed text-ink/85">
        <p>We are a small team based near Bhimtal, Uttarakhand. Many devotees around India and abroad want to offer something at Kainchi Dham but cannot travel. We try to make that easier.</p>
        <p>We buy offerings from local shopkeepers in the region, check them, pack each box by hand in a sealed carton and send it by courier. Every box shows the packing date.</p>
        <h2 className="pt-2 text-2xl font-bold">What we are and are not</h2>
        <p>We are an independent store. We are <strong>not</strong> run by the temple or any trust, and our boxes are not described as official temple prasad. They are offerings sourced from shops in the Kainchi Dham region.</p>
        <h2 className="pt-2 text-2xl font-bold">How an order works</h2>
        <p>You pay online. We confirm your order, pack it, hand it to the courier and send you the tracking details. You can follow the parcel on the <Link to="/track" className="font-semibold text-saffron-dark underline">Track order</Link> page.</p>
      </div>
    </div>
  );
}
