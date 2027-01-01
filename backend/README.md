# Rooted in El: backend

NestJS API for the wedding website: registrations, approvals, emailed invitations, check-in, the story and the photos.

## Run it on your computer

```bash
cd backend
npm install
npm run dev        # http://localhost:4000
```

Then copy `frontend/.env.example` to `frontend/.env.local` and run `npm run dev` in `frontend`. The website forwards `/api`
to the address in `BACKEND_URL`.

No accounts are needed for this. Guests and photos are kept in `backend/.data`, emails are off, and the admin password is
`rooted-in-el`. Delete `.data` while the server is stopped to start again from nothing.

To use the real services instead, copy `.env.example` to `.env` and fill it in.

## Put it online

1. **Supabase:** create a project. Copy the **Session pooler** address (Connect) and the project URL and **secret** key
   (Project Settings > API keys). The server makes its own tables and photo storage when it first starts.
2. **Resend:** add your domain, create the DNS records it shows, and wait until it says "Verified". Create an API key.
3. **Render:** New > Blueprint, and choose this repository. It reads `render.yaml` and asks for the values listed in
   `.env.example`. `SESSION_SECRET` is made for you.
4. **Vercel:** in the frontend project, set `BACKEND_URL` to the Render address, such as
   `https://rootedinel-api.onrender.com` (no slash at the end), then redeploy.

Render's free servers sleep after about 15 minutes without visitors, and free Supabase projects pause after about a week.
A free uptime monitor that opens `https://<your Render address>/api/health` every 10 minutes keeps both awake.

## Check it

```bash
npm run lint
npm test           # settings
npm run test:e2e   # the whole API, on a temporary database
```

Set `TEST_DATABASE_URL` to run the API tests on another Postgres. They delete every guest in it, so never use the live one.
