/* ==========================================================================
   ScaNoa contact form → Google Sheet

   This script lives inside our Google Sheet (Extensions → Apps Script) and is
   published as a "web app", which gives it its own web address. The website's
   contact form sends each message to that address, and this script saves it
   as a new row in the "Messages" tab.

   It runs on Google's servers, so the website itself doesn't need a server.
   ========================================================================== */

const SHEET_NAME = "Messages";

// The form fields we save, in the order of the sheet's columns.
// These must match the name="" attributes of the inputs in index.html.
const FIELDS = ["name", "store", "email", "phone", "message"];
const HEADINGS = ["Date", "Name", "Store", "Email", "Phone", "Message"];


// Google runs doPost automatically every time the form sends a message.
// e.parameter holds the form fields, e.g. e.parameter.email
function doPost(e) {
  // If two people send a message at the same moment, the lock makes the
  // second one wait, so neither row overwrites the other.
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const fields = (e && e.parameter) || {};

    // The website already checks this, but someone could send data to the
    // web address directly, so we check again here
    if (!fields.name || !fields.email) {
      return reply({ result: "error", message: "Name and email are required." });
    }

    const row = [new Date()].concat(FIELDS.map((field) => cleanText(fields[field])));
    getSheet().appendRow(row);

    return reply({ result: "success" });
  } catch (error) {
    return reply({ result: "error", message: String(error) });
  } finally {
    lock.releaseLock();
  }
}


// Find the "Messages" tab, or create it with a heading row the first time
function getSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADINGS);
    sheet.getRange(1, 1, 1, HEADINGS.length).setFontWeight("bold");
    sheet.setFrozenRows(1); // the heading row stays visible when scrolling
  }

  return sheet;
}


// Make a form value safe to put in the sheet:
// - trim spaces and limit the length so nobody can paste a huge essay
// - text starting with = + - or @ would be run as a spreadsheet formula,
//   so we put an apostrophe in front, which makes Sheets show it as plain text
function cleanText(value) {
  let text = String(value || "").trim().slice(0, 2000);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return text;
}


// Send a small JSON answer back to the website, e.g. {"result":"success"}
function reply(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
