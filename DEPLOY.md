# Putting the website online

A step-by-step guide for someone who has not done this before. It takes about an hour.
You need: this code on GitHub, an email address, and a phone for WhatsApp.

The site runs on **Vercel** (hosting, free plan is enough to start) and **Supabase**
(the database that keeps booking requests and gallery photos, free plan is enough to start).

---

## 1. Before you start: replace the placeholders

Open these files on GitHub (click the file, then the pencil icon to edit) or on your computer.

| What | Where |
| --- | --- |
| Business name, phone, WhatsApp number, address, hours, social links | `src/config/site.ts` |
| Equipment brands and models, once you know them (set `confirmed: true`) | `src/data/equipment.ts` |
| Kurunegala photo (wide, misty, Ethagala with the lake and palms) | add as `public/images/kurunegala.jpg` |
| Logo, if you have one | add to `public/images/` and set `logo` in `src/config/site.ts` |

Leave `detailsAreReal: false` in `src/config/site.ts` until the name, address, phone and hours
are all real. Then set it to `true`: only then do search engines get the business details.

**WhatsApp number format:** country code and number, digits only. A Sri Lankan mobile
`077 123 4567` becomes `94771234567`.

---

## 2. Create the database (Supabase)

1. Go to <https://supabase.com>, sign up, and click **New project**.
   - Name: anything, for example `detailing-site`.
   - Database password: click **Generate**, and save it in your password manager.
   - Region: **Southeast Asia (Singapore)** or **South Asia (Mumbai)**, the closest to Sri Lanka.
2. Wait until the project is ready (a minute or two).
3. In the left menu open **SQL Editor**, click **New query**.
4. Open `supabase/migrations/20261221000000_bookings.sql` from this project, copy everything,
   paste it into the editor and click **Run**. It should say *Success*.
   This creates the tables, the security rules and the `gallery` storage bucket.
5. Check: left menu **Storage**: a bucket called `gallery` should be there, marked *Public*.
   If it is not, click **New bucket**, name it `gallery`, switch on **Public bucket**, and save.
6. Left menu **Project Settings**, then **API** (or **Data API** / **API Keys**). Copy and keep:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **anon / public** key (newer projects call it the **publishable** key)
   - **service_role** key (newer projects: a **secret** key). This one is secret: it can read and change everything.
     Never put it in the code, in a message or in a screenshot.

**Booking limits** (bookings per day, per time of day, closed weekdays, how far ahead people can
book) are set later from the admin pages. They start at 4 per day, 2 per time of day, closed on
Sundays, and 90 days ahead.

---

## 3. Make two secrets

You need a password for the admin pages and a long random "session secret".

- **Admin password:** at least 12 characters. A short sentence works well, for example
  `blue-lorry-polish-morning-47`. Do not reuse a password from elsewhere.
- **Session secret:** a long random string. If you have Node.js on your computer, run:

  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

  Otherwise use a password manager to generate a random password of 64 characters.

---

## 4. Put the site online (Vercel)

1. Go to <https://vercel.com> and sign up **with your GitHub account**.
2. Click **Add New… → Project**, find this repository and click **Import**.
3. Leave the build settings as they are (Vercel detects Next.js).
4. Open **Environment Variables** and add these, one by one:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | your address, for example `https://yourbrand.lk` (no `/` at the end). Use the Vercel address for now if you have no domain yet. |
   | `SUPABASE_URL` | the Project URL from step 2 |
   | `SUPABASE_ANON_KEY` | the anon / public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | the service_role key |
   | `ADMIN_PASSWORD` | your admin password from step 3 |
   | `SESSION_SECRET` | your session secret from step 3 |

5. Choose the branch **main** for production (Settings → Git → Production Branch, if asked).
6. Click **Deploy**. After a few minutes you get an address like `https://your-project.vercel.app`.

After changing an environment variable later, open **Deployments**, click the three dots on the
newest one, and choose **Redeploy**: changes only apply to a new deployment.

---

## 5. Check that it works

1. Open the site on your phone. Scroll through: the car should move with the scroll.
2. Make a test booking with your own phone number. WhatsApp should open with the details and a
   reference such as `K7Q2MD`.
3. Open `https://your-address/admin`, sign in with the admin password. The test booking should be
   listed. Set it to **Cancelled** so it does not take a place.
4. In **Days and limits**, set your real limits and add holidays as closed dates.
5. In **Gallery**, add a real before-and-after pair and tick **Show on the website now**.
   The placeholder is replaced. Only use photos of your own work, with the owner's permission,
   and hide number plates.
6. Try `https://your-address/si` and `https://your-address/ta`.

---

## 6. Your own domain (optional)

1. Buy a domain (for example a `.lk` domain from LK Domain Registry, or a `.com` anywhere).
2. In Vercel: your project → **Settings → Domains → Add**, type the domain, and follow the
   instructions it shows (it tells you which DNS records to add at your domain seller).
3. When the domain works, change `NEXT_PUBLIC_SITE_URL` to it and redeploy.

---

## 7. Be found on Google

1. Set `detailsAreReal: true` in `src/config/site.ts` once all details are real (see step 1).
2. Go to <https://search.google.com/search-console>, add your domain, and follow the steps to
   prove it is yours.
3. In Search Console open **Sitemaps** and submit `sitemap.xml`.
4. Create or claim your free **Google Business Profile** at <https://business.google.com> with the
   same name, address, phone and hours as on the site. This matters most for local searches.

---

## 8. Before you tell customers

- [ ] All placeholders in `src/config/site.ts` replaced, `detailsAreReal: true`
- [ ] Sinhala and Tamil text read by fluent speakers (see the top of
      `src/i18n/dictionaries/si.ts` and `ta.ts`), then `review.status` set to `"reviewed"`
- [ ] Equipment: only real brands and models, `confirmed: true`. No "official", "certified" or
      "partner" wording unless you have it in writing
- [ ] Kurunegala photo added (your own, or one you have the right to use)
- [ ] At least one real before-and-after pair in the gallery
- [ ] Test booking made and cancelled; WhatsApp message arrives on the business phone
- [ ] Privacy notice (`/privacy`) still matches how you handle details

---

## Day to day

- **New bookings:** you get the WhatsApp message. The admin page lists every request with its
  reference. Reply on WhatsApp, then set the booking to **Confirmed**. Set it to **Done** after
  the visit, or **Cancelled** to free the place.
- **Holidays:** add them under **Days and limits** before people try to book them.
- **Changing text:** edit `src/i18n/dictionaries/en.ts` (and the Sinhala and Tamil files) on
  GitHub. Vercel puts the change online by itself a few minutes after you save it on `main`.

## If something goes wrong

| Problem | What to check |
| --- | --- |
| The form says online booking is not working | `SUPABASE_URL` and `SUPABASE_ANON_KEY` in Vercel, then redeploy. Step 2.4 must have run. |
| Admin says it is not set up | `ADMIN_PASSWORD` (12+ characters) and `SESSION_SECRET` (32+ characters) and `SUPABASE_SERVICE_ROLE_KEY` in Vercel, then redeploy |
| Gallery upload fails | The `gallery` bucket exists and is public (step 2.5) |
| Someone may have seen the service_role key | Supabase → Project Settings → API → reset the key, then update Vercel and redeploy |
| Forgot the admin password | Set a new `ADMIN_PASSWORD` in Vercel and redeploy |

## Backups

Supabase keeps daily backups on paid plans only. On the free plan, export bookings now and then:
Supabase → **Table Editor** → `bookings` → **Export to CSV**.
