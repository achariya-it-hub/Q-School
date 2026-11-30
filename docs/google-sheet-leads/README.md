# Google Sheet → CRM (Instagram / Facebook lead form)

The sheet **“Q School – Parent Qualification Questions (MCQ) for Insta Form”** is connected to **Leads & Pipeline**.
Every new row becomes a lead at stage **Enquiry**, auto-assigned to a counsellor.

## How it works
- The CRM reads the sheet as a CSV (Google Sheet → *Share → Anyone with the link → Viewer*). Keep that sharing on.
- **Each row is imported once.** Syncing again never creates repeats.
- A parent who is already a lead (same phone or email) is **merged** into that lead and a “Re-enquired via Instagram Lead Form” line is added to the timeline — never a second card.
- Meta's **“test lead: dummy data”** rows and rows with no phone *and* no email are skipped.
- Row → lead mapping:

| Sheet column | CRM |
|---|---|
| `full_name`, `phone_number` (the `p:` prefix is removed), `email` | Name, phone, email |
| `created_time` | Lead date |
| `platform` (`ig` / `fb`) | Source: *Instagram Lead Form* / *Facebook Lead Form* |
| `campaign_name` / `ad_name`, `form_name` | Campaign, form |
| centre question | Location / centre (pins the lead to that branch) |
| child's age, biggest challenge, skills wanted, interest level, brain-mapping answer | Lead details (“Child age”, “Biggest challenge”, …) and the lead's note |
| `id` | Same id the Meta webhook uses, so a lead is never duplicated if both reach the CRM |

## When it syncs
1. **Automatically** whenever someone opens Leads & Pipeline (at most once every 3 minutes).
2. **Admin → Lead Sources → Meta Ads card → “Sync Google Sheet”** for an immediate pull.
3. **Instant (optional):** paste [sheet-to-crm.gs](sheet-to-crm.gs) into the sheet's Apps Script and add an *On change* trigger. It calls
   `https://erp.theqschool.com/api/integrations/google-sheet/sync?key=<LEADS_WEBHOOK_KEY>` each time the sheet changes.

## Settings (all optional — the defaults already point at this sheet)
| Variable | Meaning |
|---|---|
| `LEADS_SHEET_ID` | Sheet id (the long part of the sheet URL). Default: the Insta Form sheet |
| `LEADS_SHEET_GID` | Tab id (`gid=` in the URL). Default `0` |
| `LEADS_SHEET_CSV_URL` | Use this CSV link instead (for example *File → Share → Publish to web → CSV*) |
| `LEADS_SHEET_AUTO` | `false` turns off the automatic pull when the CRM is opened |
| `LEADS_WEBHOOK_KEY` | Secret used by the Apps Script / scheduler call (already used by your other webhooks) |

## If it doesn't work
| Message | Fix |
|---|---|
| “Google refused the sheet…” | Share the sheet as **Anyone with the link → Viewer** |
| 401 on the `?key=` call | `key` doesn't match `LEADS_WEBHOOK_KEY` in Vercel |
| Leads don't appear | Click **Sync Google Sheet** and read the toast; see **Lead Sources → last error** |
| Column renamed in the sheet | Keep `id`, `created_time`, `full_name`, `phone_number`, `email` headers as Meta exports them |
