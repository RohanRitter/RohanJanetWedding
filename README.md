# Janet & Rohan — Royal Vintage Wedding Website

A mobile-first wedding invitation website starter.

## Run locally
Open `index.html` in a browser. For a better development experience, use the VS Code **Live Server** extension.

## Included
- Bootstrap 5.3.3 CDN for responsive layout utilities
- Custom burgundy, ivory, blush and antique-gold styling
- Animated envelope and wax seal opening
- Skip-intro control
- Lightweight falling-petal canvas with pointer/touch scattering
- Our story, celebration details and RSVP page sections
- Reduced-motion support

## Before publishing
1. Replace placeholder story text and photo blocks with your own content and compressed photos.
2. Confirm wedding date, venue wording, times, dress code and contact details.
3. Connect the RSVP form to the Google Apps Script Web App and Google Sheet.
4. Test on iPhone and Android, including the intro skip button and reduced-motion settings.
5. Publish the static files through GitHub Pages.

## Important RSVP note
The current RSVP form is a visual front-end preview. It does **not** send, store or email submissions. Do not collect real guest details until the private Google Sheets / Apps Script backend is connected and tested.

## Project structure
- `index.html` — complete page structure
- `css/style.css` — theme and responsive styling
- `js/envelope.js` — opening interaction
- `js/petals.js` — falling petals and pointer interaction
- `js/main.js` — RSVP preview behaviour
