JANET & ROHAN WEDDING WEBSITE UPDATE

Included files
- index.html
- css/style.css
- js/main.js

INSTALLATION
1. Make a backup of your current website folder or GitHub repository.
2. Replace index.html with the included index.html.
3. Replace css/style.css with the included css/style.css.
4. Replace js/main.js with the included js/main.js.
5. Commit and push the changes to GitHub Pages.

IMPORTANT: Your HTML links to css/style.css. Keep that exact folder and filename. If your current stylesheet is named styles.css (with an extra "s"), either rename it to style.css or update the stylesheet link in index.html.

DO NOT REPLACE
- Code.gs (Google Apps Script backend)
- js/petals.js (keep your working petal animation and resize fix)
- js/envelope.js (the supplied version does not need changes)
- Petals/ image folder

WHAT CHANGED
- Afrikaans is the first-visit default language.
- AFR / ENG selector is available in the navigation. The selection is remembered in localStorage.
- The RSVP labels, dynamic family-member fields, and submission status messages switch language too.
- The ceremony and reception are shown as two distinct venues, each with its own Google Maps search link.
- The timetable explicitly asks guests to stay at the church for confetti and group photographs before travelling to Goedgeleven.
- Three nearby accommodation suggestions and their websites are included.

RSVP BACKEND
The existing Apps Script URL, response token, trusted-origin / iframe message checks, native form POST, and success handling have been retained in js/main.js. No Code.gs or Google Sheets changes are required.
