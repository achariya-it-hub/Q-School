// Optional: push new rows to the Q-School CRM the moment they land in the sheet (instead of waiting for the next CRM visit).
// Setup (2 minutes):
//  1. In the Google Sheet: Extensions → Apps Script. Delete the sample code and paste this whole file.
//  2. Replace PASTE_LEADS_WEBHOOK_KEY below with the LEADS_WEBHOOK_KEY value from your Vercel settings.
//  3. Click the clock icon (Triggers) → Add Trigger → function: syncToCrm · event source: From spreadsheet · event type: On change.
//  4. Add a second trigger: function syncToCrm · Time-driven · Every 5 minutes (safety net).
//  5. Save and approve the permission request once.
var SYNC_URL = "https://erp.theqschool.com/api/integrations/google-sheet/sync";
var KEY = "PASTE_LEADS_WEBHOOK_KEY";

function syncToCrm() {
  var res = UrlFetchApp.fetch(SYNC_URL + "?key=" + encodeURIComponent(KEY), { muteHttpExceptions: true });
  Logger.log(res.getResponseCode() + " " + res.getContentText());
}
