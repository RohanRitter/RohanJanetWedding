/**
 * Janet & Rohan Wedding RSVP
 * Bound to the private wedding Google Sheet.
 */

function getWeddingSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getWeddingSheet(sheetName) {
  const sheet = getWeddingSpreadsheet().getSheetByName(sheetName);
  if (!sheet) throw new Error("Could not find sheet: " + sheetName);
  return sheet;
}

function testSheetSetup() {
  const expected = {
    RSVP_Submissions: ["SubmissionID", "MainGuestFirstName", "MainGuestSurname", "ContactEmail", "ContactNumber", "SubmittedAt"],
    RSVP_Guests: ["SubmissionID", "FirstName", "Surname", "Attendance", "DietaryRequirements"]
  };
  Object.keys(expected).forEach(function(name) {
    const sheet = getWeddingSheet(name);
    const actual = sheet.getRange(1, 1, 1, expected[name].length).getValues()[0];
    expected[name].forEach(function(header, i) {
      if (actual[i] !== header) throw new Error("Incorrect header in " + name + " column " + (i + 1) + ". Expected " + header);
    });
    Logger.log(name + " structure is correct.");
  });
  Logger.log("Wedding RSVP database is ready!");
}

function cleanText(value, fieldName, required, maxLength) {
  const cleaned = String(value == null ? "" : value).trim();
  if (required && !cleaned) throw new Error(fieldName + " is required.");
  if (cleaned.length > (maxLength || 100)) throw new Error(fieldName + " is too long.");
  return /^[=+\-@]/.test(cleaned) ? "'" + cleaned : cleaned;
}

function cleanAttendance(value) {
  const attendance = String(value || "").trim();
  if (attendance !== "Attending" && attendance !== "Not attending") {
    throw new Error("Please select an attendance response for every person.");
  }
  return attendance;
}

function processRsvp(data) {
  if (!data || !data.mainGuest) throw new Error("Missing main guest information.");

  const firstName = cleanText(data.mainGuest.firstName, "First name", true, 100);
  const surname = cleanText(data.mainGuest.surname, "Surname", true, 100);
  const email = String(data.mainGuest.email || "").trim();
  const phone = cleanText(data.mainGuest.phone, "Contact number", false, 40);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new Error("Please provide a valid email address.");
  }

  const familyMembers = data.familyMembers || [];
  if (!Array.isArray(familyMembers) || familyMembers.length > 20) {
    throw new Error("Please contact us if you need to submit more than 20 family members.");
  }

  const guests = [{
    firstName: firstName,
    surname: surname,
    attendance: cleanAttendance(data.mainGuest.attendance),
    dietary: cleanText(data.mainGuest.dietary, "Dietary requirements", false, 300)
  }];

  familyMembers.forEach(function(member) {
    guests.push({
      firstName: cleanText(member.firstName, "Family member first name", true, 100),
      surname: cleanText(member.surname, "Family member surname", true, 100),
      attendance: cleanAttendance(member.attendance),
      dietary: cleanText(member.dietary, "Dietary requirements", false, 300)
    });
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  const submissionId = Utilities.getUuid();
  const submittedAt = new Date();

  try {
    const submissionSheet = getWeddingSheet("RSVP_Submissions");
    const guestSheet = getWeddingSheet("RSVP_Guests");
    submissionSheet.appendRow([submissionId, firstName, surname, email, phone, submittedAt]);
    const rows = guests.map(function(guest) {
      return [submissionId, guest.firstName, guest.surname, guest.attendance, guest.dietary];
    });
    guestSheet.getRange(guestSheet.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
  } finally {
    lock.releaseLock();
  }

  let emailSent = false;
  try {
    const guestLines = guests.map(function(guest) {
      return "- " + guest.firstName + " " + guest.surname + ": " + guest.attendance;
    }).join("\n");
    MailApp.sendEmail({
      to: email,
      subject: "We received your wedding RSVP!",
      name: "Janet & Rohan",
      body: "Hello " + firstName + ",\n\nThank you for submitting your RSVP. We have received the following responses:\n\n" + guestLines + "\n\nPlease note that this email confirms receipt of your response, not official confirmation of attendance. We will be in touch with further wedding details.\n\nWith love,\nJanet & Rohan"
    });
    emailSent = true;
  } catch (mailError) {
    console.error("Acknowledgement email failed: " + mailError.message);
  }

  return { success: true, submissionId: submissionId, guestsSaved: guests.length, emailSent: emailSent };
}

function iframeResponse(result) {
  const safeResult = JSON.stringify({
    type: "wedding-rsvp-result",
    success: Boolean(result.success),
    emailSent: Boolean(result.emailSent),
    message: result.message || ""
  });
  const html = "<!doctype html><html><body><script>window.parent.postMessage(" + safeResult + ", '*');</script></body></html>";
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  try {
    if (!e || !e.parameter || !e.parameter.payload) throw new Error("No RSVP information was received.");
    const data = JSON.parse(e.parameter.payload);

    // Quietly discard automated form submissions caught by the honeypot.
    if (data.website) return iframeResponse({ success: true, emailSent: false });

    const result = processRsvp(data);
    return iframeResponse(result);
  } catch (error) {
    console.error(error.message);
    return iframeResponse({ success: false, message: error.message });
  }
}
