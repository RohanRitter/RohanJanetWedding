(() => {
  // Front-end demonstration only. No personal data is transmitted or stored yet.
  const form = document.getElementById("rsvp-form");
  const feedback = document.getElementById("form-feedback");
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    feedback.textContent = "Thank you! The RSVP form is a design preview. We will connect it to the private guest list before launch.";
    form.reset();
  });
})();
