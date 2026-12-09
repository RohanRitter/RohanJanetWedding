(() => {
  const intro = document.getElementById("invitation-intro");
  const site = document.getElementById("wedding-site");
  const envelope = document.getElementById("envelope");
  const openButton = document.getElementById("open-invitation");
  const skipButton = document.getElementById("skip-intro");
  let opened = false;

  function revealSite() {
    if (opened) return;
    opened = true;
    envelope.classList.add("is-open");
    window.setTimeout(() => {
      intro.classList.add("is-opening");
      site.classList.add("is-visible");
      site.setAttribute("aria-hidden", "false");
      document.body.classList.add("invitation-open");
    }, 1250);
  }

  openButton.addEventListener("click", revealSite);
  skipButton.addEventListener("click", revealSite);
})();
