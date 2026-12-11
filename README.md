# Ranjus Beauty Splash

Bridal makeup & mehendi website for Ranjani. React + TypeScript + Vite + Tailwind CSS v4, with `supabase-js` called directly from the browser (protected by Row Level Security).

The site works **without Supabase** (sample content, forms run in demo mode). Connect Supabase to save bookings and use the admin panel.

## Run locally

```bash
npm install
cp .env.example .env     # then fill in the values
npm run dev
```

## Connect Supabase

1. Supabase Dashboard > **SQL Editor**: paste and run [supabase/schema.sql](supabase/schema.sql). This creates the tables, RLS policies, the `media` storage bucket and dummy seed data (prices in INR).
2. Dashboard > **Project Settings > API Keys**: copy the project URL and the `anon` / publishable key into `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Never use the `service_role` key in this app.
3. Dashboard > **Authentication > Users > Add user**: create the artist's login (email + password).
4. Authorise that email as admin (SQL Editor): `insert into admins (email) values ('her@email.com');`
5. Put her WhatsApp number in `.env` as `VITE_WHATSAPP_NUMBER` (country code + digits, e.g. `919876543210`), plus optional `VITE_PHONE_DISPLAY` and `VITE_CONTACT_EMAIL`.

Restart `npm run dev` after editing `.env`.

## Features

- Home: hero, about, packages, process, portfolio, mehendi, Instagram, CTA
- Services & price list with add-ons, trial charges and booking policy
- Portfolio gallery (Bridal / Mehendi / Party) with lightbox
- Mehendi catalogue with Bridal / Arabic / Simple / Kids filter
- Booking with availability calendar and trial booking
- Enquiry form; every form ends with a prefilled WhatsApp message
- Dark (default) and light mode
- `/admin`: bookings with status tracking (pending / confirmed / completed / cancelled), WhatsApp confirm and reminders (reminders due within 3 days are highlighted), enquiries, **site photos (hero and about)**, and editing of packages, add-ons, portfolio, mehendi, Instagram posts and blocked dates. Images upload to Supabase Storage; replacing or deleting an image also deletes the old file from storage.

Visitors can only insert bookings/enquiries; only emails listed in `admins` can read or edit anything.

## Spam and abuse protection

- Booking and enquiry forms have a hidden honeypot field, a minimum fill time and a 30 second cooldown.
- The database enforces field length limits, valid event dates and rate limits (max 5 requests per phone number per day, 60 per hour overall). These come from `supabase/schema.sql`, so re-run that file after pulling changes (it is safe to run again).
- In Supabase turn off public sign-ups: **Authentication > Sign In / Providers > Email > disable "Allow new users to sign up"**. Create the admin user manually, then turn on MFA for your Supabase dashboard account.

## Keep the free Supabase project awake

Free Supabase projects are paused after about a week of very low activity. The workflow [.github/workflows/supabase-keepalive.yml](.github/workflows/supabase-keepalive.yml) reads one row every day to prevent that.

1. GitHub repo > **Settings > Secrets and variables > Actions > New repository secret**. Add `SUPABASE_URL` (`https://<project-ref>.supabase.co`) and `SUPABASE_ANON_KEY` (the publishable key).
2. **Actions** tab > **Supabase keep-alive** > **Run workflow** once to confirm it shows a green tick (HTTP 200).
3. GitHub disables scheduled workflows after 60 days without any repository activity. If that happens, open the Actions tab and click **Enable workflow**, or push any small change.

If a project does get paused, restore it from the Supabase dashboard (**Restore project**).

## Deploy on Vercel

1. Push the project to GitHub and import it at https://vercel.com/new (framework: Vite is detected automatically).
2. **Settings > Environment Variables**: add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_WHATSAPP_NUMBER` (and optionally `VITE_PHONE_DISPLAY`, `VITE_CONTACT_EMAIL`), then redeploy.
3. [vercel.json](vercel.json) already adds page routing and security headers (HSTS, CSP, no-framing, referrer and permissions policies) and long-term caching for built assets.
4. The CSP only allows images, API calls and fonts from your own site, `*.supabase.co` and Google Fonts. If you later add other services (analytics, embeds), add them to the policy in `vercel.json`.

`npm run build` produces `dist/` locally.
