// Q-School: Meta lead → this Google Sheet → CRM, automatically.
//
// ONE-TIME SETUP (about 3 minutes)
//  1. In this Google Sheet: Extensions → Apps Script. Delete the sample code, paste this whole file.
//  2. Replace PASTE_SHEET_SYNC_KEY below with the SHEET_SYNC_KEY value you set in Vercel.
//  3. Press Save, then in the function list pick  installTriggers  and press Run.
//  4. Approve the permission request once ("Advanced → Go to project → Allow").
//  Done: from now on the CRM is told every time a row is added (and every 5 minutes as a safety net).
//
// To test: pick  syncToCrm  and press Run, then open View → Logs. You should see 200 and a short summary.

var SYNC_URL = "https://erp.theqschool.com/api/integrations/google-sheet/sync";
var KEY = "PASTE_SHEET_SYNC_KEY";

/** Asks the CRM to import any new rows. Safe to run as often as you like: each row is imported once. */
function syncToCrm() {
  var res = UrlFetchApp.fetch(SYNC_URL + "?key=" + encodeURIComponent(KEY), { muteHttpExceptions: true });
  Logger.log(res.getResponseCode() + " " + res.getContentText());
  if (res.getResponseCode() === 401) {
    throw new Error("The CRM refused the key. Check SHEET_SYNC_KEY in Vercel matches KEY in this script.");
  }
}

/** Run once: creates the two triggers (on sheet change, and every 5 minutes). */
function installTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "syncToCrm") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("syncToCrm").forSpreadsheet(SpreadsheetApp.getActive()).onChange().create();
  ScriptApp.newTrigger("syncToCrm").timeBased().everyMinutes(5).create();
  Logger.log("Triggers installed. Running one sync now…");
  syncToCrm();
}
