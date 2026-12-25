# ARK GLASS

Premium Next.js website and private catalogue dashboard for ARK GLASS.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`.
3. Set the MongoDB, JWT, Cloudinary, WhatsApp and public site values.
4. Start the application: `npm run dev`
5. Create the administrator once through the protected setup API:

```bash
curl -X POST http://localhost:3000/api/admin/setup \
  -H "Content-Type: application/json" \
  -H "x-setup-key: YOUR_ADMIN_SETUP_KEY" \
  -d '{"email":"admin@example.com","password":"A_LONG_SECURE_PASSWORD"}'
```

Open `http://localhost:3000/admin/login`. The setup endpoint rejects additional administrator accounts.

## External configuration

- **MongoDB:** Set `MONGODB_URI`.
- **Cloudinary:** Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`.
- **WhatsApp:** `NEXT_PUBLIC_WHATSAPP_NUMBER` is set to `917073552456` by default.
- **Instagram:** Set `NEXT_PUBLIC_INSTAGRAM_URL` to the verified brand profile.
- **Security:** Generate a long random `ADMIN_JWT_SECRET` and protect `ADMIN_SETUP_KEY`.

The MongoDB connection string included in the original request is sensitive. It must be replaced in `.env.local`, never committed, and should be rotated if it was exposed.

Products support an INR price and a whole-number available quantity. Quantity is displayed as stock information only; this enquiry-based catalogue does not reserve or decrement stock.

## Commands

- Development: `npm run dev`
- Production build: `npm run build`
- Production server: `npm start`
- Lint: `npm run lint`

## Deployment

Deploy on Vercel or another Node.js host. Configure all required environment variables in the provider and set `NEXT_PUBLIC_SITE_URL` to the final HTTPS domain. Preview deployments should remain protected and are not suitable for indexing; verify SEO using the public production domain.
