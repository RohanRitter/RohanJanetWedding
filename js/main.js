(() => {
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
  let currentLanguage = "af";
  let feedbackMessageKey = null;
  let feedbackType = "";

  const translations = {
    af: {
      introLabel: "Maak julle trou-uitnodiging oop", openInvite: "Maak die trou-uitnodiging oop", languageSelector: "Kies taal",
      skipIntro: "Slaan inleiding oor", togetherFamilies: "Saam met ons families", introInstruction: "Daar wag iets besonders op jou",
      youAreInvited: "Jy is genooi", celebrateWedding: "OM ONS TROUE TE VIER", tapSeal: "Tik op die wasseël om oop te maak",
      toggleNav: "Maak navigasie oop", navStory: "Ons verhaal", navDay: "Die groot dag", navRsvp: "RSVP",
      heroEyebrow: "Met liefde en vreugde in ons harte", heroScript: "gaan trou", heroDate: "SATERDAG · 1 MEI 2027", ourStoryButton: "Ons verhaal",
      storyEyebrow: "’n Bietjie oor ons", storyHeading: "Elke liefdesverhaal het ’n begin", storyIntro: "En ons kan nie wag om ons s’n met julle te deel nie.",
      photoOne: "Julle gunstelingfoto saam", photoTwo: "’n Herinnering uit ons reis", photoThree: "Die groot vraag", photoFour: "’n Foto van ons twee",
      chapterOne: "HOOFSTUK I", chapterTwo: "HOOFSTUK II", chapterThree: "HOOFSTUK III", chapterFour: "HOOFSTUK IV",
      chapterOneTitle: "Hoe ons ontmoet het", chapterOneText: "Elke mooi reis begin iewers. Dit is waar ons s’n begin het — ’n oomblik wat die begin van iets besonders sou wees.",
      chapterTwoTitle: "Die reis", chapterTwoText: "Deur klein avonture, gedeelde lag en alledaagse oomblikke het ons ’n verhaal gebou wat soos tuiskom voel.",
      chapterThreeTitle: "Die vraag", chapterThreeText: "Een vraag, een antwoord en ’n belofte om mekaar telkens weer te kies — vandag, môre en altyd.",
      chapterFourTitle: "Ons vir altyd begin", chapterFourText: "Nou, omring deur die mense vir wie ons lief is, vier ons die volgende hoofstuk. Ons sal dit baie graag saam met julle wil deel.",
      dayEyebrow: "DIE GROOT DAG", dayHeading: "’n Dag om te onthou", dayIntro: "Ons sien daarna uit om hierdie spesiale dag saam met julle te vier.", weddingOf: "Die troue van", when: "WANNEER", dateValue: "Saterdag<br>1 Mei 2027",
      twoLocations: "TWEE VERSKILLENDE LOKALE", venueHeading: "Let asseblief op die twee liggings", venueIntro: "Die seremonie en onthaal vind nie by dieselfde plek plaas nie. Maak asseblief seker jy navigeer na die regte ligging.",
      ceremonyLabel: "SEREMONIE", churchName: "Moedergemeente Durbanville", churchTime: "Saterdag 1 Mei · Deure open 14:00 · Seremonie 15:00", churchMap: "Maak oop in Google Maps ↗",
      receptionLabel: "ONTHAAL", receptionTime: "Verwelkomingsdrankies vanaf ongeveer 16:20", receptionMap: "Maak oop in Google Maps ↗",
      venueWarning: "Belangrik: Bly asseblief ná die seremonie by die kerk vir konfetti- en groepfoto’s. Ons vertrek eers daarna saam na Goedgeleven.",
      timelineEyebrow: "DIE VERLOOP VAN DIE DAG", timelineHeading: "Ons dag saam", timelineIntro: "Hier is ’n oorsig van die dag se belangrikste oomblikke.",
      tDoors: "Deure open", tDoorsText: "Gaste arriveer by Moedergemeente Durbanville.", atChurch: "Moedergemeente Durbanville", tCeremony: "Huwelikseremonie", tCeremonyText: "Die seremonie begin.",
      tSigning: "Afsluiting en ondertekening", tSigningText: "Die seremonie eindig en die register word onderteken.", tPhotos: "Konfetti en groepfoto’s", tPhotosText: "Bly asseblief by die kerk! Ons neem eers konfetti- en groepfoto’s voordat ons na die onthaal vertrek.",
      tTravel: "Vertrek na Goedgeleven", tTravelText: "Ná die groepfoto’s vertrek gaste na die onthaal. Die rit neem ongeveer 15–20 minute.", fromChurch: "Vanaf Moedergemeente Durbanville",
      tDrinks: "Verwelkomingsdrankies en happies", tDrinksText: "Kom ontspan en geniet iets te drinke en te ete.", atVenue: "Goedgeleven", tSeated: "Gaste neem sitplekke in", tSeatedText: "Vind asseblief julle tafels en neem sitplekke in.",
      tEntrance: "Groot intog en toesprake", tEntranceText: "Ons vier die pasgetroude paartjie saam.", tDinner: "Aandete word bedien", tCake: "Koek sny en eerste dans", tDance: "Dansvloer open", tDanceText: "Kom dans en vier saam met ons!", tLastSong: "Laaste liedjie en laaste drankies", tEnd: "Die einde van ’n onvergeetlike aand",
      stayEyebrow: "VIR ONS GASTE VAN VER AF", stayHeading: "Verblyf naby Goedgeleven", stayIntro: "Hier is ’n paar verblyfopsies in en om Durbanville wat julle kan oorweeg.", closestStay: "Op dieselfde plaas",
      aloText: "’n Gerieflike plaasverblyfopsie op Lichtenburg Farm, waar Goedgeleven ook geleë is.", fourPalmsText: "’n Gastehuis in Durbanville Hills met kamers en ontbytgeriewe.", evertsdalText: "’n Gastehuis in Eversdal met verskeie kameropsies.", stayWebsite: "Besoek webwerf ↗", stayNote: "Verblyf is onderhewig aan beskikbaarheid. Bespreek asseblief direk by die verblyfverskaffer en reël vervoer na en van die trou-lokale.",
      rsvpEyebrow: "Laat weet ons asseblief", rsvpHeading: "Kom vier jy saam met ons?", rsvpIntro: "Dit sal vir ons baie beteken om hierdie dag saam met jou te vier.", contactHeading: "Jou kontakbesonderhede", firstName: "Naam", surname: "Van", email: "E-posadres", phone: "Kontaknommer", optional: "(opsioneel)",
      yourResponse: "Jou antwoord", attendanceHelp: "Laat weet ons asseblief of jy saam met ons gaan feesvier.", accepts: "Ja, met graagte", declines: "Ongelukkig nie", familyHeading: "Familielede", familyHelp: "Voeg enige familielede by wat saam met jou antwoord. Elke persoon kan afsonderlik antwoord.", addFamily: "+ Voeg familielid by", dietary: "Jou dieetvereistes", dietaryPlaceholder: "Laat weet ons asseblief van enige dieetvereistes...", formNote: "Jy kan familielede byvoeg of verwyder voordat jy indien. Hierdie vorm bevestig dat ons jou antwoord ontvang het; dit is nog nie ’n amptelike bevestiging van bywoning nie.", sendResponse: "Stuur ons antwoord", withLove: "Met liefde,", copyright: "Met liefde gemaak, vir die mense vir wie ons lief is.",
      familyMember: "Familielid", remove: "Verwyder", removeFamily: "Verwyder hierdie familielid", willJoin: "Sal hierdie persoon saam met ons wees?", dietaryFamily: "Dieetvereistes",
      notConnected: "Die RSVP-stelsel is nog nie gekoppel nie. Probeer asseblief later weer.", sending: "Stuur tans jou antwoord…", sendingNote: "Jou RSVP word veilig gestuur. Hou asseblief hierdie bladsy oop…", responseReceived: "Antwoord ontvang", successEmail: "Jou antwoord is suksesvol ontvang en gestoor. ’n Ontvangsbevestiging is na jou e-posadres gestuur. Jy kan hierdie bladsy veilig toemaak.", successNoEmail: "Jou antwoord is suksesvol ontvang en gestoor. Die e-posbevestiging kon nie gestuur word nie, maar jy hoef nie weer in te dien nie. Jy kan hierdie bladsy veilig toemaak.", sendError: "Iets het verkeerd geloop. Probeer asseblief weer."
    },
    en: {
      introLabel: "Open your wedding invitation", openInvite: "Open the wedding invitation", languageSelector: "Choose language",
      skipIntro: "Skip introduction", togetherFamilies: "Together with our families", introInstruction: "A little something has been waiting for you",
      youAreInvited: "You are invited", celebrateWedding: "TO CELEBRATE OUR WEDDING", tapSeal: "Tap the wax seal to open",
      toggleNav: "Open navigation", navStory: "Our story", navDay: "The big day", navRsvp: "RSVP",
      heroEyebrow: "With love and joy in our hearts", heroScript: "are getting married", heroDate: "SATURDAY · 1 MAY 2027", ourStoryButton: "Our story",
      storyEyebrow: "A little about us", storyHeading: "Every love story has a beginning", storyIntro: "And ours is one we cannot wait to share with you.",
      photoOne: "Your favourite photo together", photoTwo: "A memory from the journey", photoThree: "The big question", photoFour: "A photograph of the two of us",
      chapterOne: "CHAPTER I", chapterTwo: "CHAPTER II", chapterThree: "CHAPTER III", chapterFour: "CHAPTER IV",
      chapterOneTitle: "How we met", chapterOneText: "Every beautiful journey starts somewhere. This is where ours began — a moment that would become the start of something extraordinary.",
      chapterTwoTitle: "The journey", chapterTwoText: "Through little adventures, shared laughter and life's everyday moments, we built a story that feels like home.",
      chapterThreeTitle: "The question", chapterThreeText: "One question, one answer, and a promise to keep choosing each other — today, tomorrow and always.",
      chapterFourTitle: "Our forever begins", chapterFourText: "Now, surrounded by the people we love, we get to celebrate the next chapter. And we would love for you to be part of it.",
      dayEyebrow: "THE BIG DAY", dayHeading: "A day to remember", dayIntro: "We look forward to celebrating this special day with you.", weddingOf: "The wedding of", when: "WHEN", dateValue: "Saturday<br>1 May 2027",
      twoLocations: "TWO DIFFERENT LOCATIONS", venueHeading: "Please take note of both locations", venueIntro: "The ceremony and reception are at different venues. Please make sure you navigate to the correct location.",
      ceremonyLabel: "CEREMONY", churchName: "Moedergemeente Durbanville", churchTime: "Saturday 1 May · Doors open 14:00 · Ceremony 15:00", churchMap: "Open in Google Maps ↗",
      receptionLabel: "RECEPTION", receptionTime: "Welcome drinks from approximately 16:20", receptionMap: "Open in Google Maps ↗",
      venueWarning: "Important: Please remain at the church after the ceremony for confetti and group photographs. We will only leave for Goedgeleven afterwards.",
      timelineEyebrow: "THE ORDER OF THE DAY", timelineHeading: "Our day together", timelineIntro: "Here is an overview of the day's main moments.",
      tDoors: "Doors open", tDoorsText: "Guests arrive at Moedergemeente Durbanville.", atChurch: "Moedergemeente Durbanville", tCeremony: "Wedding ceremony", tCeremonyText: "The ceremony begins.",
      tSigning: "Signing and conclusion", tSigningText: "The ceremony concludes and the register is signed.", tPhotos: "Confetti and group photos", tPhotosText: "Please stay at the church! We will take confetti and group photos before leaving for the reception.",
      tTravel: "Depart for Goedgeleven", tTravelText: "After the group photos, guests will travel to the reception. The drive takes approximately 15–20 minutes.", fromChurch: "From Moedergemeente Durbanville",
      tDrinks: "Welcome drinks and canapés", tDrinksText: "Relax and enjoy something to eat and drink.", atVenue: "Goedgeleven", tSeated: "Guests take their seats", tSeatedText: "Please find your tables and take your seats.",
      tEntrance: "Grand entrance and speeches", tEntranceText: "Let's celebrate the newlyweds together.", tDinner: "Dinner is served", tCake: "Cake cutting and first dance", tDance: "Dance floor opens", tDanceText: "Come dance and celebrate with us!", tLastSong: "Last song and final drinks", tEnd: "The end of an unforgettable evening",
      stayEyebrow: "FOR OUR OUT-OF-TOWN GUESTS", stayHeading: "Accommodation near Goedgeleven", stayIntro: "Here are a few accommodation options in and around Durbanville to consider.", closestStay: "On the same farm",
      aloText: "A convenient farm-stay option on Lichtenburg Farm, where Goedgeleven is also located.", fourPalmsText: "A guesthouse in Durbanville Hills offering rooms and breakfast facilities.", evertsdalText: "A guesthouse in Eversdal with a range of room options.", stayWebsite: "Visit website ↗", stayNote: "Accommodation is subject to availability. Please book directly with the establishment and arrange transport to and from the wedding venues.",
      rsvpEyebrow: "KINDLY RESPOND", rsvpHeading: "Will you join us?", rsvpIntro: "It would mean the world to celebrate this day with you.", contactHeading: "Your contact details", firstName: "First name", surname: "Surname", email: "Email address", phone: "Contact number", optional: "(optional)",
      yourResponse: "Your response", attendanceHelp: "Please let us know whether you will be joining us.", accepts: "Happily accepts", declines: "Regretfully declines", familyHeading: "Family members", familyHelp: "Add anyone responding with you. Each person can answer separately.", addFamily: "+ Add family member", dietary: "Your dietary requirements", dietaryPlaceholder: "Please let us know about any dietary requirements...", formNote: "You can add or remove family members before submitting. This form records your response; it is not yet an official confirmation of attendance.", sendResponse: "Send our response", withLove: "With love,", copyright: "Made with love, for the people we love.",
      familyMember: "Family member", remove: "Remove", removeFamily: "Remove this family member", willJoin: "Will this person be joining us?", dietaryFamily: "Dietary requirements",
      notConnected: "The RSVP system is not connected yet. Please try again later.", sending: "Sending your response…", sendingNote: "Sending your RSVP securely. Please keep this page open…", responseReceived: "Response received", successEmail: "Your response has been successfully received and saved. An acknowledgement email has been sent to your email address. You may safely close this page.", successNoEmail: "Your response has been successfully received and saved. The acknowledgement email could not be sent, but you do not need to submit again. You may safely close this page.", sendError: "Something went wrong. Please try again."
    }
  };

  function t(key) {
    return translations[currentLanguage][key] || translations.af[key] || key;
  }

  function applyTranslations() {
    document.documentElement.lang = currentLanguage;
    document.querySelectorAll("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;
      if (translations[currentLanguage][key] !== undefined) {
        element.innerHTML = translations[currentLanguage][key];
      }
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
      const key = element.dataset.i18nPlaceholder;
      if (translations[currentLanguage][key] !== undefined) {
        element.placeholder = translations[currentLanguage][key];
      }
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(element => {
      const key = element.dataset.i18nAria;
      if (translations[currentLanguage][key] !== undefined) {
        element.setAttribute("aria-label", translations[currentLanguage][key]);
      }
    });
    document.querySelectorAll(".language-button").forEach(button => {
      const active = button.dataset.language === currentLanguage;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.title = currentLanguage === "af" ? "Janet & Rohan | Ons Troue" : "Janet & Rohan | Our Wedding";
    if (waitingForResponse) submitButton.innerHTML = `<span>${t("sending")}</span>`;
    if (submissionComplete) submitButton.innerHTML = `<span>${t("responseReceived")}</span> <span aria-hidden="true">✓</span>`;
    if (feedbackMessageKey) setFeedback(t(feedbackMessageKey), feedbackType, feedbackMessageKey);
  }

  function setLanguage(language) {
    if (!translations[language]) return;
    currentLanguage = language;
    try { localStorage.setItem("wedding-language", language); } catch (_) {}
    applyTranslations();
    if (feedback.textContent) feedback.textContent = "";
  }

  document.querySelectorAll(".language-button").forEach(button => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });

  try {
    const savedLanguage = localStorage.getItem("wedding-language");
    if (savedLanguage && translations[savedLanguage]) currentLanguage = savedLanguage;
  } catch (_) {}
  applyTranslations();

  function setFeedback(message, type = "", messageKey = null) {
    feedback.textContent = message;
    feedback.className = `form-feedback mt-3 ${type}`.trim();
    feedbackMessageKey = messageKey;
    feedbackType = type;
  }

  function createFamilyMember() {
    familyMemberCount += 1;
    const id = familyMemberCount;
    const card = document.createElement("section");
    card.className = "family-member-card";
    card.dataset.memberId = String(id);
    card.innerHTML = `
      <div class="family-member-heading">
        <span data-i18n="familyMember">${t("familyMember")}</span>
        <button type="button" class="remove-family-member" aria-label="${t("removeFamily")}" data-i18n="remove" data-i18n-aria="removeFamily">${t("remove")} ×</button>
      </div>
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label" for="family-first-${id}" data-i18n="firstName">${t("firstName")}</label>
          <input class="form-control family-first" id="family-first-${id}" maxlength="100" required>
        </div>
        <div class="col-md-6">
          <label class="form-label" for="family-surname-${id}" data-i18n="surname">${t("surname")}</label>
          <input class="form-control family-surname" id="family-surname-${id}" maxlength="100" required>
        </div>
        <div class="col-12">
          <label class="form-label d-block" data-i18n="willJoin">${t("willJoin")}</label>
          <div class="attendance-options">
            <label class="attendance-option"><input type="radio" name="familyAttendance${id}" value="Attending" required><span data-i18n="accepts">${t("accepts")}</span></label>
            <label class="attendance-option"><input type="radio" name="familyAttendance${id}" value="Not attending" required><span data-i18n="declines">${t("declines")}</span></label>
          </div>
        </div>
        <div class="col-12">
          <label class="form-label" for="family-dietary-${id}"><span data-i18n="dietaryFamily">${t("dietaryFamily")}</span> <span class="optional" data-i18n="optional">${t("optional")}</span></label>
          <textarea class="form-control family-dietary" id="family-dietary-${id}" rows="2" maxlength="300"></textarea>
        </div>
      </div>`;

    card.querySelector(".remove-family-member").addEventListener("click", () => card.remove());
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
      setFeedback(t("notConnected"), "is-error", "notConnected");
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
      responseToken
    };

    payloadInput.value = JSON.stringify(payload);
    form.action = SCRIPT_URL;
    form.method = "POST";
    form.target = "rsvp-response-frame";
    waitingForResponse = true;
    submitButton.disabled = true;
    submitButton.innerHTML = `<span>${t("sending")}</span>`;
    setFeedback(t("sendingNote"), "", "sendingNote");
    HTMLFormElement.prototype.submit.call(form);
  });

  window.addEventListener("message", event => {
    if (!event.data || event.data.type !== "wedding-rsvp-result") return;
    if (!activeResponseToken || event.data.responseToken !== activeResponseToken) return;

    const fromExpectedFrame = event.source === responseFrame.contentWindow;
    const trustedGoogleOrigin = /^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+\.)*googleusercontent\.com)$/i.test(event.origin);
    if (!fromExpectedFrame && !trustedGoogleOrigin) return;
    if (!waitingForResponse) return;

    waitingForResponse = false;
    if (event.data.success) {
      submissionComplete = true;
      submitButton.disabled = true;
      submitButton.innerHTML = `<span>${t("responseReceived")}</span> <span aria-hidden="true">✓</span>`;
      form.classList.add("is-submitted");
      form.querySelectorAll("input:not([type=hidden]), textarea, button").forEach(control => { control.disabled = true; });
      setFeedback(event.data.emailSent ? t("successEmail") : t("successNoEmail"), "is-success", event.data.emailSent ? "successEmail" : "successNoEmail");
    } else {
      submitButton.disabled = false;
      submitButton.innerHTML = `<span data-i18n="sendResponse">${t("sendResponse")}</span> <span aria-hidden="true">♡</span>`;
      if (event.data.message) setFeedback(event.data.message, "is-error");
      else setFeedback(t("sendError"), "is-error", "sendError");
    }
  });
})();
