(() => {
  // Paste the deployed Google Apps Script Web App URL here after deployment.
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbweJHMfJUuHYNY6swjAd7yNf_2Wwg3dSYZYdu_ZsWmG3JeQAPtw7Mb3YA5s6nrCj-fV/exec";

  const form = document.getElementById("rsvp-form");
  const feedback = document.getElementById("form-feedback");
  const familyContainer = document.getElementById("family-members");
  const addFamilyButton = document.getElementById("add-family-member");
  const submitButton = document.getElementById("rsvp-submit");
  const responseFrame = document.getElementById("rsvp-response-frame");
  const payloadInput = document.getElementById("rsvp-payload");

  let familyMemberCount = 0;
  let waitingForResponse = false;
  let submissionComplete = false;
  let activeResponseToken = null;

  function setFeedback(message, type = "") {
    feedback.textContent = message;
    feedback.className = `form-feedback mt-3 ${type}`.trim();
  }

  function createFamilyMember() {
    familyMemberCount += 1;
    const id = familyMemberCount;
    const card = document.createElement("section");
    card.className = "family-member-card";
    card.dataset.memberId = String(id);
    card.innerHTML = `
      <div class="family-member-heading">
        <span>Family member</span>
        <button type="button" class="remove-family-member" aria-label="Remove this family member">Remove ×</button>
      </div>
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label" for="family-first-${id}">First name</label>
          <input class="form-control family-first" id="family-first-${id}" maxlength="100" required>
        </div>
        <div class="col-md-6">
          <label class="form-label" for="family-surname-${id}">Surname</label>
          <input class="form-control family-surname" id="family-surname-${id}" maxlength="100" required>
        </div>
        <div class="col-12">
          <label class="form-label d-block">Will they be joining us?</label>
          <div class="attendance-options">
            <label class="attendance-option"><input type="radio" name="familyAttendance${id}" value="Attending" required><span>Happily accepts</span></label>
            <label class="attendance-option"><input type="radio" name="familyAttendance${id}" value="Not attending" required><span>Regretfully declines</span></label>
          </div>
        </div>
        <div class="col-12">
          <label class="form-label" for="family-dietary-${id}">Dietary requirements <span class="optional">(optional)</span></label>
          <textarea class="form-control family-dietary" id="family-dietary-${id}" rows="2" maxlength="300"></textarea>
        </div>
      </div>`;

    card.querySelector(".remove-family-member").addEventListener("click", () => {
      card.remove();
    });
    familyContainer.appendChild(card);
    card.querySelector(".family-first").focus();
  }

  addFamilyButton.addEventListener("click", createFamilyMember);

  function collectGuest(card, isMainGuest = false) {
    const firstName = isMainGuest
      ? document.getElementById("first-name").value.trim()
      : card.querySelector(".family-first").value.trim();
    const surname = isMainGuest
      ? document.getElementById("surname").value.trim()
      : card.querySelector(".family-surname").value.trim();
    const attendance = isMainGuest
      ? form.querySelector('input[name="mainAttendance"]:checked')?.value
      : card.querySelector('input[type="radio"]:checked')?.value;
    const dietary = isMainGuest
      ? document.getElementById("main-dietary").value.trim()
      : card.querySelector(".family-dietary").value.trim();

    return { firstName, surname, attendance, dietary };
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (waitingForResponse || submissionComplete) return;

    if (SCRIPT_URL.includes("PASTE_YOUR_APPS_SCRIPT")) {
      setFeedback("The RSVP system is not connected yet. Please try again later.", "is-error");
      return;
    }

    if (!form.reportValidity()) return;

    const mainGuest = collectGuest(null, true);
    const familyMembers = [...familyContainer.querySelectorAll(".family-member-card")]
      .map(card => collectGuest(card));

      const responseToken = window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      activeResponseToken = responseToken;

      const payload = {
        mainGuest: {
          ...mainGuest,
          email: document.getElementById("email").value.trim(),
          phone: document.getElementById("phone").value.trim()
        },
        familyMembers,
        website: document.getElementById("website").value,
        responseToken: responseToken
      };

    payloadInput.value = JSON.stringify(payload);
    form.action = SCRIPT_URL;
    form.method = "POST";
    form.target = "rsvp-response-frame";
    waitingForResponse = true;
    submitButton.disabled = true;
    submitButton.textContent = "Sending your response…";
    setFeedback("Sending your RSVP securely. Please keep this page open…");

    // Native form POST to a hidden iframe avoids browser CORS preflight issues
    // with Google Apps Script web apps.
    HTMLFormElement.prototype.submit.call(form);
  });

  
  window.addEventListener("message", event => {
    if (!event.data || event.data.type !== "wedding-rsvp-result") return;

    // Only accept a response belonging to the current submission.
    if (!activeResponseToken ||
        event.data.responseToken !== activeResponseToken) return;

    // Accept either the expected iframe or a trusted Google response origin.
    const fromExpectedFrame = event.source === responseFrame.contentWindow;

    const trustedGoogleOrigin =
      /^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+\.)*googleusercontent\.com)$/i
        .test(event.origin);

    if (!fromExpectedFrame && !trustedGoogleOrigin) return;

    if (!waitingForResponse) return;

    waitingForResponse = false;

    if (event.data.success) {
      submissionComplete = true;
      submitButton.disabled = true;
      submitButton.innerHTML = 'Response received <span aria-hidden="true">✓</span>';
      form.classList.add("is-submitted");

      form.querySelectorAll("input:not([type=hidden]), textarea, button")
        .forEach(control => {
          control.disabled = true;
        });

      setFeedback(
        event.data.emailSent
          ? "Your response has been successfully received and saved. An acknowledgement email has been sent to your email address. You may safely close this page."
          : "Your response has been successfully received and saved. The acknowledgement email could not be sent, but you do not need to submit again. You may safely close this page.",
        "is-success"
      );

    } else {
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send our response <span aria-hidden="true">♡</span>';

      setFeedback(
        event.data.message || "Something went wrong. Please try again.",
        "is-error"
      );
    }
  });
})();
