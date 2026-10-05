# Prasad Store

Online store for prasad-inspired offerings (Kainchi Dham region, Bhimtal).
React + Vite + Tailwind (client), Node + Express + MongoDB (server), Razorpay payments.

## 1. Run locally

Needs Node 18+ and a free MongoDB Atlas cluster.

```bash
# Server
cd server
cp .env.example .env        # fill MONGO_URI, JWT_SECRET, Razorpay TEST keys, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed                # adds 6 sample products + your admin account
npm run dev                 # http://localhost:5000

# Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Admin panel: http://localhost:5173/admin/login (use ADMIN_EMAIL / ADMIN_PASSWORD from server/.env)

## 2. Things to change first

- `client/src/utils/site.js`: brand name, WhatsApp number, phone, email
- `client/index.html`: page title
- `server/.env`: delivery charge (SHIPPING_FLAT, FREE_SHIPPING_ABOVE)
- Policies text in `client/src/pages/Policies.jsx` (get it reviewed)
- Product photos: in Admin > Products, paste image links (Cloudinary or any image host)

## 3. Razorpay

1. Create account, use **Test mode** keys in `server/.env`.
2. Test with Razorpay test UPI/cards. Full flow: order > pay > Paid in admin.
3. Webhook (important for live): Razorpay Dashboard > Webhooks > add
   `https://YOUR-BACKEND/api/payments/webhook`, events `payment.captured` and `order.paid`,
   set a secret and put the same value in `RAZORPAY_WEBHOOK_SECRET`.
4. For live payments, complete Razorpay KYC and switch to Live keys.

## 4. Deploy

**Database:** MongoDB Atlas free cluster. Network Access: allow `0.0.0.0/0`.

**Backend (Render):** New Web Service, root dir `server`, build `npm install`, start `npm start`.
Add all variables from `.env.example` in Render. Set `CLIENT_URL` to your frontend URL
(comma separate if you have more than one, e.g. with and without www).
After first deploy run `npm run seed` once (Render Shell, or locally with the production MONGO_URI).

**Frontend (Vercel):** Import repo, root dir `client`, framework Vite.
Add env variable `VITE_API_URL` = your backend URL (no trailing slash). Deploy.
`client/vercel.json` already handles page refresh on routes like /shop.

**Domain:** add it in Vercel (frontend) and as `api.yourdomain.in` in Render (backend),
then update `VITE_API_URL` and `CLIENT_URL`.

## 5. Daily routine

1. Admin > Orders: new paid orders appear (you also get an email if SMTP is set).
2. Open order > Copy message for your supplier.
3. Set status PACKED, then create the courier shipment (Shiprocket or India Post).
4. Enter courier + tracking number, set status SHIPPED. Customer gets an email.
5. Mark DELIVERED when done.

## Notes

- Prices are always calculated on the server from the database.
- Email works without SMTP (it prints in the server console). Add SMTP details to send real emails.
- `server/src/services/whatsapp.js` is a placeholder for WhatsApp messages.
- Pincode check accepts any valid pincode. Connect Shiprocket serviceability in `server/src/routes/pincode.js` later.
- Never claim to be the official temple store unless the temple authorises you in writing.
