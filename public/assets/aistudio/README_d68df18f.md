# diverse: storefront

Open `index.html` in a browser to preview. To take payments it must be deployed (see below).

- `js/config.js`: YOUR settings: Paystack public key, WhatsApp number, delivery options and fees, stock per size
- `js/app.js`: products and prices (`P`), product pages, cart, checkout
- `css/style.css`: styling; `images/`: product photos
- `api/`: server code that runs on Vercel (confirms payments, receives Paystack webhooks)
- `api/_catalog.js`: server copy of prices and delivery fees. Keep it in sync with `js/app.js` and `js/config.js`

## Go live
1. Put this folder in a GitHub repo (or run `npx vercel` inside the folder).
2. Vercel > Add New > Project > import it. No build settings needed.
3. Vercel > Settings > Environment Variables: add `PAYSTACK_SECRET_KEY` (see `.env.example`), then redeploy.
4. Paystack dashboard > Settings > API Keys & Webhooks: copy the PUBLIC key into `js/config.js`; set the Webhook URL to `https://YOURDOMAIN/api/webhook`.
5. Test with Paystack test keys (`pk_test_`, `sk_test_`) first, then switch to live keys.
6. Vercel > Settings > Domains: add your domain and follow the DNS steps.
