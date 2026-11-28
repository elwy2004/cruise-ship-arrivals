# Before launch: details and integrations needed

## Business details (owner to supply)
- Legal company name, registered address and licensing (e.g. Egyptian tourism licence), for the About page, footer and privacy notice.
- Verified contact email, phone and WhatsApp Business number (`.env`).
- Office hours and typical response time (Contact page currently says these are confirmed before launch).
- Confirmed excursion inventory: routes, sites, timings, meals and inclusions for each of the 9 sample itineraries, then set `status: "confirmed"`.
- Validated durations and minimum time ashore per excursion (`duration`, `requiredTimeAshoreHours`).
- Pricing, if you want prices shown (otherwise "Request a Quote" stays).
- Port pickup procedure per port and terminal, and how guides are identified.
- Policies: payment methods and deposit, cancellation, ship delay or changed schedule, child pricing, accessibility arrangements (wheelchairs, vehicles).
- Any real testimonials (with permission). The site has no testimonial section until real ones exist.
- Own photography, if available, to replace or add to the Unsplash images.
- Privacy notice reviewed by someone qualified for the markets you serve.

## Integrations
- Enquiry delivery: a webhook URL (CRM, Zapier, Make) or a Resend account with a verified sending domain.
- Domain and hosting (e.g. Vercel). Set `NEXT_PUBLIC_SITE_URL` and, on the live site only, `NEXT_PUBLIC_SITE_ENV=production`.
- Optional: privacy-friendly analytics (do not send form contents or personal data), stronger shared rate limiting (e.g. Upstash) or a CAPTCHA if spam appears, Google Search Console.
