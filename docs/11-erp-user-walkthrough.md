# Q-School ERP — complete user walkthrough

From the first enquiry to the student in class, the fee in the bank and the number in your report.
For **admins, centre heads / managers, counsellors and front-desk staff**. (Partners have their own guide.)

> Console address: **https://erp.theqschool.com** (opens the sign-in page). Use a laptop or tablet for the best view.

---

## 1. The whole journey on one page

| # | Step | Where you do it | What the system does for you |
|---|---|---|---|
| 1 | **Lead arrives** | Landing page, website forms, ads, partner app, phone, or you add it | Creates the lead, removes duplicates (same phone), assigns an owner |
| 2 | **Enquiry → Contacted** | **Leads & Pipeline** | Logs every call / note on the lead timeline |
| 3 | **BMIT assessment** | **Events** (parent books a slot, you mark attendance) | Moves the lead to **BMIT** automatically |
| 4 | **Negotiation** | **Leads & Pipeline** | Pipeline value updates |
| 5 | **Admission form** | Parent fills the online admission form | Lead → **Application**; a **Pending** student is created, linked to the same lead |
| 6 | **First fee payment** | **Students** or **Fees & Receivables** | Receipt + GST invoice generated; lead → **Admitted**; student → **Active** |
| 7 | **Part / balance payments** | Same place, or a payment link to the parent | Each payment gets its own receipt and invoice; status Partly Paid → Paid |
| 8 | **Student in class** | **Students**, **Progress Tracker**, **Schedule** | Fee status and balance shown on the student |
| 9 | **Numbers & checks** | **Dashboard**, **Reports**, **Audit Trail** | Everything above rolls up automatically |

**Golden rule:** a lead becomes **Admitted only when the first fee payment is recorded.** Dragging a card to *Admitted* before any payment does nothing.

---

## 2. Signing in and getting around

1. Open **erp.theqschool.com** and sign in with your **work email and password**.
2. Admins see everything. **Centre heads / managers** see their own branch and do *not* see: Campaign Calendar, Lead Sources, WhatsApp, Staff Tasks, Payroll, Audit Trail, Settings.
3. **Centre staff / counsellors** get their own login from **Admin → Staff Tasks → Staff logins** (centre login name, email, password of at least 8 characters). They see only their centre's students and can record fees there.

**Left menu**

| Group | Pages |
|---|---|
| Overview | **Dashboard** |
| CRM | **Leads & Pipeline**, Campaign Calendar, **Events**, **Partners & Referrals**, **Follow-ups**, Lead Sources, WhatsApp |
| Academics | **Students**, **Progress Tracker**, Users, Courses, Live sessions, Schedule |
| Finance | **Fees & Receivables**, **Invoices**, **Payments**, **Receipts**, Expenses |
| ERP | HR & Staff, Staff Tasks, Payroll, Inventory |
| Insights & setup | **Reports**, **Audit Trail**, Settings |

> Tip: if the page says *Please sign in again*, your session ended. Sign in once more; nothing is lost.

---

## 3. Step 1 — Capture leads

Leads reach **Leads & Pipeline** from many doors, all into one list:

| Source | How it arrives |
|---|---|
| **Admissions landing page** (`/admissions`) | Parent submits the enquiry form → lead appears at once |
| **Website forms** | Demo / BMIT assessment booking forms |
| **Ads (Meta / Google), JustDial etc.** | Automatic webhook; each source can have its own key (see Lead Sources) |
| **Partner app** | A partner's admission creates a lead tagged *Partner: name (code)* |
| **Phone system** | Call events and notes are attached to the lead |
| **You** | **New lead** button (one lead) or **Bulk Upload Leads** (CSV / pasted spreadsheet, template provided) |

**What happens automatically**
- The same phone number never makes two cards. A repeat enquiry is **merged** into the existing lead and logged on its timeline.
- Every lead gets an **owner** and a **centre**.
- A lead that gets no follow-up within the SLA shows a warning marker.

**To add a lead by hand:** *Leads & Pipeline → New lead* → name, phone, location / centre, interested in, source, stage → **Save**.

---

## 4. Step 2 — Work the pipeline

The board has these stages: **Enquiry → Contacted → BMIT → Negotiation → Application → Admitted** (and **Dropped**).

- **Drag a card** to the next stage, or change *Stage* inside the lead.
- Open a lead to see its **timeline** (calls, notes, bookings, payments), **owner**, **source** and details.
- Use **Follow-ups** to see open and overdue tasks and fee collections due.
- Use filters (Source, Owner, Location, Stage), select several leads at once, or search by name / phone.

**Which moves happen by themselves**

| Event | The lead moves to |
|---|---|
| Parent books a BMIT slot (public register form) | **BMIT** |
| Parent submits the admission form | **Application** |
| First fee payment is recorded (any route) | **Admitted** |

Use **Dropped** for families who decline; add a note why so the reports stay meaningful.

---

## 5. Step 3 — BMIT assessment (Events)

1. **Admin → Events → Create New Event**: name, type, code / slug, capacity, venue / platform, target audience.
2. Share the event's registration link. Parents register with **parent name, phone, email, profession**.
3. Each registration appears under the event and on the lead's timeline; the lead moves to **BMIT**.
4. On the day, mark who **attended**. Attendance also shows on the lead.
5. The event cards show **Total registrations, Actual footfall and Turnout rate**; **Export CSV** if you need the list.

> A registration with a junk phone number is refused; ask for a 10-digit mobile.

---

## 6. Step 4 — Negotiation and the admission form

1. After BMIT, talk through the programme and fee. Move the lead to **Negotiation**.
2. Send the parent the **admission form** link (`/admission`). The parent fills in student details, parent details, centre and programme.
3. On submit:
   - the form **joins the same lead** (no duplicate card),
   - the lead moves to **Application**,
   - a student is created in **Students** with status **Pending**, priced from the programme fee (for example Divya Yoga ₹63,000, Divya Mantra ₹70,000).
4. No money has been collected yet, so the student stays **Pending** and the lead stays **Application**.

---

## 7. Step 5 — Collect the fee

You can collect from **Students** (recommended) or from a fee plan in **Fees & Receivables**. Never record the same money in both places.

### A. From the Students page
1. **Admin → Students**. Find the student (search, or filter by status / centre).
2. Open the student → **Collect fee (Full or Part Payment)**.
3. Fill in:
   - **Amount paid now** (part payment is fine),
   - **Payment mode** (Cash, UPI, Card, Bank transfer, Cheque),
   - **Receipt / UTR ref no.** (optional; one is generated if you leave it blank),
   - **Note** (optional).
4. Save. You immediately get a **Receipt and GST tax invoice** to print or send.

### B. From a fee plan
1. **Fees & Receivables → New fee plan**: student name, phone, centre, class / programme, section / batch, **fee basis / installments**, **total fee (incl. GST and kit)**, **first due date**.
2. Use **Collect** against an installment: amount, method, reference. A part payment **splits** the installment: the paid part is recorded and the remainder becomes a new installment due a month later.

### C. Send a payment link to the parent
1. Open the student → **Send payment link**.
2. Choose how to collect (Easebuzz / Razorpay / GrayQuest), enter the **amount** and what it is **for**.
3. **Copy link** or share by **WhatsApp**. When the parent pays online, the system records the payment, receipt and invoice **by itself** (once only, even if the bank confirms twice).
4. Not sure it went through? Click **Check payment status**.

**Safety rules built in**
- You cannot collect **more than the balance due**, and you cannot take a payment on a **fully paid** student.
- The same receipt number cannot be used twice for a student.
- An identical payment saved twice within 30 seconds is blocked (double-click protection).
- The total fee cannot be lowered below what has already been received.

**What changes on the first payment:** student **Pending → Active**, lead **Application → Admitted**, and the payment appears on the lead timeline with the fee status (Partly Paid / Paid).

---

## 8. Step 6 — Receipts and invoices

- Every payment gets its **own numbered receipt** and **GST tax invoice** (18%, shown as CGST 9% + SGST 9%). Numbers are unique and run in sequence.
- After saving a payment, a window offers **Print / Save PDF**, and buttons to **send the receipt or the invoice** to the parent. Sending is a **manual choice**: nothing is sent unless you press it.
- Find them later under **Finance → Receipts / Invoices / Payments**. Click a receipt number to reopen and print it.
- Statuses you will see: **Partly Paid** (balance remains), **Paid** (balance zero), **Pending**, **Overdue**, **Refunded**.
- The receipts for a student always add up to the fee collected.

---

## 9. Step 7 — Students list and daily academics

- **Students** shows every admission with **Pending / Partly Paid / Active (Paid)** status, **total fee, paid and balance**, centre, and the linked lead / source.
- **Add student** (single) or **Import CSV** (bulk).
- Open a student to **print the receipt and tax invoice**, collect fees, send a payment link, or **move to another centre** (admin only).
- **Progress Tracker** records each child's progress; **Schedule** and **Live sessions** manage classes.
- A centre login can only see and work on its **own centre's** students.

---

## 10. Step 8 — Dashboard, Reports and Audit

**Dashboard:** today's snapshot of leads, admissions, fees collected, outstanding and overdue.

**Reports** (pick a *Report* tab and a *Period*, then **Export CSV**):

| Report tab | What it shows |
|---|---|
| **Overview** | New leads, fees collected, outstanding now, live registrations, where leads come from |
| **Admissions** | Pipeline by stage and value; funnel (BMIT stage or later → **Admitted (fee paid)** → fully paid; Dropped); leads by owner; source performance; **centre-wise admissions & fees** |
| **Students & fees** | Student-wise fees, paid amounts and balances, and the payments register |
| **Finance** | Fees collected over the last 12 months, net cash in the period (collections vs expenses), outstanding and overdue by age |
| **Courses** | Course-level numbers |
| **Live sessions** | Live-session registrations and numbers |

**Audit Trail** (admin): who did what and when. Stage changes, enrolments, every payment (with receipt and invoice numbers), fee changes, corrections and removals are all logged.

---

## 11. Fixing mistakes (admin)

| Mistake | Fix |
|---|---|
| A payment was recorded for **more than was actually received** (fee-plan payment) | **Payments → Correct** on that row: enter the amount really received and a reason. The receipt / invoice become the lower amount (Partly Paid) and the difference returns as balance due |
| A **student** payment was entered twice or by mistake | **Payments → Remove** on that row (admin only, reason required). A copy is kept in the Audit Trail |
| Wrong **total fee** | Student → change total fee (it cannot go below what is already paid) |
| Student at the **wrong centre** | Student → **Move to another centre** (admin) |

> Corrections and removals always ask for a **reason** and are recorded with your name. Use *Remove* only when the money was never received or is recorded elsewhere.

---

## 12. Partners and referrals (admin)

**Admin → Partners & Referrals**
- See partners, their admissions, commission earned, pending and paid.
- **Approve or reject** a referral so its commission is credited.
- Mark payouts **Approved** / **Paid**.
- **Deactivate / Activate** a partner; **Reset password** gives a one-time temporary password to share privately.
- Commission default: 10% of the course fee, or a flat ₹2,000 for Trainer / HOC.

---

## 13. Who can do what

| | Admin | Centre head / manager | Centre staff login | Teacher |
|---|---|---|---|---|
| All leads, all centres | ✅ | Own centre | — | — |
| Students & collect fees | ✅ all | ✅ own centre | ✅ own centre | — |
| Correct / remove a payment | ✅ | — | — | — |
| Move student between centres | ✅ | — | — | — |
| Campaigns, Lead Sources, WhatsApp bulk | ✅ | — | — | — |
| Payroll, Settings, Audit Trail | ✅ | — | — | — |
| Staff Tasks | ✅ | — | Own tasks | — |

---

## 14. Routines that keep the data clean

**Every day**
- Clear **Follow-ups** (overdue first).
- Move every card to its true stage; add a note after each call.
- Record each payment the same day, with the real **UTR / receipt number**.

**Every week**
- Check **Fees & Receivables → Overdue by age** and chase the 30+ day list.
- Review **Partners & Referrals**: approve valid referrals, pay approved commissions.
- Mark attendance for the week's **BMIT events**.

**Every month**
- Export **Payment register** and **Centre-wise admissions & fees** for accounts.
- Review **Source performance** to decide where to spend on ads.
- Skim the **Audit Trail** for unusual corrections.

---

## 15. Rules to remember

1. **Payment first, then Admitted.** Moving a card by hand never admits a student.
2. **One phone number = one lead.** Search before you add.
3. **Don't record the same money twice** (Students *and* fee plan). The system blocks exact duplicates, not different entries.
4. **Use the real amount received.** Part payments are fine and are tracked as balance.
5. **Never share your login.** Ask admin for a staff login for every new colleague.
6. **Fix, don't delete.** Use *Correct* or *Remove* with a reason so the audit trail stays honest.

---

## 16. Quick fixes

| Problem | What to do |
|---|---|
| "Please sign in again" | Sign in again; your work is saved |
| Payment refused: "more than the balance due" | Enter the balance or less; check the student's total fee |
| Payment refused: "already fully paid" | Nothing is due; open the student to confirm |
| "This exact payment was recorded a moment ago" | You already saved it. Refresh the page and look before adding again |
| Lead is still *Application* after the parent paid | The payment wasn't recorded in the ERP yet. Record it on the student |
| Student shows twice | Same child entered with two phone numbers; ask admin to merge / remove the extra |
| A device shows older numbers | Refresh; shared data re-syncs every 30 seconds and when you return to the tab |
| Staff can't see a student | Staff see only their own centre; check the student's centre |

---

*Q-School · A Unit of Divine Grace Foundation — Support: +91 99444 54840 (Mon–Sat, 9am–7pm) · info@theqschool.com*
