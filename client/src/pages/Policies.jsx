export default function Policies() {
  const S = ({ title, children }) => (
    <section className="mt-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-ink/85">{children}</div>
    </section>
  );
  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold">Policies</h1>
      <p className="mt-2 text-xs text-ink/60">These are starting templates. Have them reviewed and update them for your business before you go live.</p>

      <S title="Shipping">
        <p>We ship within India only. Orders are packed within 1 to 2 working days after payment and usually arrive in 4 to 7 working days. Remote and hill areas can take longer. You receive the tracking details once the parcel is shipped.</p>
        <p>Delivery is free above the amount shown in your cart. Below that a flat delivery charge applies.</p>
      </S>
      <S title="Cancellation and refund">
        <p>You can cancel before the order is packed. Message us on WhatsApp with your Order ID and we will refund the amount to your original payment method in 5 to 7 working days.</p>
        <p>Food and offerings cannot be returned once shipped. If your parcel arrives damaged, opened or with the wrong item, send us a photo within 48 hours and we will replace it or refund you.</p>
      </S>
      <S title="Privacy">
        <p>We collect your name, phone number, email and address only to deliver your order and to send you order updates. We do not sell your data. Payments are handled by Razorpay and we never see or store your card or UPI details.</p>
      </S>
      <S title="Terms">
        <p>We are an independent store and are not affiliated with any temple or trust unless we say so in writing. Product photos and descriptions are as accurate as we can make them. Prices can change without notice, but the price you paid for a confirmed order does not.</p>
      </S>
    </div>
  );
}
