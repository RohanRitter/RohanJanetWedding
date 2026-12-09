# Janet & Rohan — Royal Vintage Wedding Website

Mobile-first wedding invitation website with a dynamic family RSVP form.

## Website files
- `index.html` — page structure and RSVP form
- `css/style.css` — styling
- `js/envelope.js` — envelope interaction
- `js/petals.js` — falling petals
- `js/main.js` — dynamic family RSVP and Apps Script connection
- `Code.gs` — Google Apps Script backend to paste into the bound Apps Script project

## Before testing
1. Update the Google Sheet headers to the exact lists below.
2. Paste `Code.gs` into the bound Apps Script project and save.
3. Deploy the Apps Script as a Web App (execute as you; access for anyone) and copy its `/exec` URL.
4. Paste that URL into `SCRIPT_URL` at the top of `js/main.js`.
5. Test using fictional guest details before sharing the website.

### Google Sheet headers
`RSVP_Submissions` row 1:
`SubmissionID | MainGuestFirstName | MainGuestSurname | ContactEmail | ContactNumber | SubmittedAt`

`RSVP_Guests` row 1:
`SubmissionID | FirstName | Surname | Attendance | DietaryRequirements`

Keep the spreadsheet private. Never put the spreadsheet URL, ID, or guest data in the public GitHub repository.

## RSVP behaviour
- Main guest enters contact details and attendance response.
- Additional family members can be added and removed dynamically.
- Each person has an individual attendance response and optional dietary requirements.
- Every submission gets a unique ID, shared by its guest rows.
- An acknowledgement email confirms receipt only, not approval.
- The website uses a normal HTML form POST to a hidden iframe to avoid relying on cross-origin `fetch()` from GitHub Pages to Apps Script.

The wedding website is static; Apps Script handles spreadsheet writes and acknowledgement emails. GitHub Pages itself does not send emails.
