# Tools+ for jimyass.com

Premium freemium tools section with Stripe monetization.

Repository: https://github.com/faissalness/jimyass-tools-plus

## What's included
- Next.js 15 + TypeScript foundation
- Prisma schema (users, subscriptions, credits, usage)
- Auth.js setup
- Stripe webhook handler (checkout, subscription updates, invoices)
- Freemium gates and daily usage tracking
- Pricing page
- Tools+ home page
- QR Code Generator
- Image Resizer & Converter
- Additional tool pages being added

## To make it live on jimyass.com
1. Clone this repo into your existing jimyass project or deploy it separately.
2. Add environment variables (DATABASE_URL, Stripe keys, price IDs).
3. Run `npm install && npx prisma db push`.
4. Deploy and set the Stripe webhook to your live URL + `/api/webhooks/stripe`.
5. Add a Tools+ link in the main navigation of jimyass.com.

All money flow logic is ready. Files stay client-side where possible.