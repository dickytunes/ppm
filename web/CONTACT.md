# Portfolio contact form

Edit `src/portfolio/contact.json` before deploying to GitHub Pages.

- Set `formspreeId` to the ID after `/f/` in the endpoint shown in [Formspree](https://formspree.io/forms). Check the recipient in the dashboard.
- Optionally set `publicEmail` to an address suitable for publication. Visitors can use this link even if the form provider is down.

Both values are public. Keep credentials out of this file. Build environments can override these settings with `PUBLIC_FORMSPREE_ID` and `PUBLIC_CONTACT_EMAIL`. The Pages workflow uses the checked-in file by default.

Run `npm run build` and `npm run preview`. Follow the preview URL to `#contact`. With only an email configured, the footer shows an email link. With neither value, the footer explains that the form is unavailable.

The form posts directly to Formspree. A successful response shows an inline receipt. A failed request keeps the draft editable. Only a live submission and a check of the destination inbox can verify email delivery.
