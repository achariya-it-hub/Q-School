# Partner walkthrough guide

For referral partners, trainers / centre heads (HOC), consultants and agents who bring students to Q-School.
The partner area is inside the **Q-School app** (Android, and in the browser as a web app).

---

## 1. Get the app and open it

1. Install **Q-School** from Google Play (or open the web app link you were given).
2. The app opens with a splash screen, then asks **Who is signing in?**
3. Tap **Partner**.

## 2. Create your partner account (first time)

1. On the partner sign-in screen tap **New here? Create a partner account**.
2. Fill in:
   - **Full name**, **mobile number** (10 digits) and **email**
   - **Create a password**: at least 8 characters, with a letter and a number
   - **Category** (for example Education Consultant, Trainer / HOC, Parent Ambassador)
   - **Centre** you work with, and optionally your school / organisation
   - **UPI ID** for payouts (you can add or change it later in *Earnings*)
   - **Preferred referral code** (optional; one is generated for you if you leave it empty)
3. Tap register. You land on your **Dashboard** and your **referral code** is shown (for example `TES-257`).

> Default commission: **10%** of the course fee, or a flat **₹2,000** per admission for *Trainer / HOC*.
> Your account is active straight away.

## 3. Signing in later

| Situation | What to do |
|---|---|
| Normal sign-in | Enter your **mobile number or email** and your **password**, then **Access Marketer Portal** |
| Prefer Google | Tap **Sign in with Gmail** (the Gmail must match the email on your partner account) |
| Existing partner who only ever used a referral code | Tap **Used a referral code before? Sign in once with your code**, enter your code, then you are asked to **create a password**. From then on use mobile/email + password |
| Forgot your password | Ask Q-School admin to reset it. You receive a temporary password and must set your own at your next sign-in |

Your referral code is only a *share code* now. It is not a password, so sharing it with parents is safe.

## 4. The four tabs

The bottom bar has **Dashboard · Admit · Admissions · Earnings**.

### Dashboard
- Your **referral code** and **referral link**: **Copy Link** to share on WhatsApp, or **Show QR Code**.
- Numbers at a glance: **Admissions converted**, **Commission earned**, **Pending payout**, **Gross fees generated** and link clicks.

### Admit: enrol a student on the spot
1. **Student details**: name, date of birth, grade / class, school.
2. **Parent / guardian contact**: parent name, mobile (10 digits), email, address.
3. **Centre, programme and fee**: choose the centre and programme, enter the fee, and pick the payment **mode** (Cash, UPI, Card, Net Banking).
4. Your **earned commission** is shown before you submit.
5. Tap submit. You get an admission slip with the **permanent ERP Student ID** (like `STU-0007`). Use **Send Confirmation to Parent** to share it, or **Admit Another Student**.

What happens behind the scenes:
- The student appears in the Q-School ERP **Students** list and in the **Leads / Admissions pipeline**, tagged with your name and code.
- The admission is at the **Application** stage. It becomes **Admitted / Active** once the centre records the **first fee payment**. Entering a fee in the app does not itself collect money.
- Submitting the same child twice (same name and parent mobile) does **not** create a second admission, so you can't double-count commission by accident.

### Admissions
- The list of every student you brought, with **ERP status**, **payout status** and **fee / commission**.
- **Search** by student, parent or ERP ID. Pull to refresh.

### Earnings
- **Total earnings overview**: *Paid out* and *Pending review*.
- **Payout account details**: your **UPI ID**, **account holder name**, **account number** and **IFSC**. Tap **Save Payout Details**.
  - The account number must be 9–18 digits, the IFSC must look like `HDFC0001234`, and the UPI ID like `name@bank`.
  - After saving, the account number is shown masked (only the last 4 digits).
- **Payout terms**: commission is logged when the student is registered; once the centre receives the course fee it moves to **Approved**; approved balances are paid weekly to your UPI / bank account.

## 5. Sign out

Tap the **logout icon** on the top bar and confirm **Sign Out**. Always sign out on shared phones.

---

## For Q-School admin: managing partners

In the ERP console (`erp.theqschool.com`) open **Admin → Partners**.

| Task | Where |
|---|---|
| See all partners, admissions, commission totals | Partners page |
| Approve / reject a referral so the commission is credited | The admission row |
| Mark a payout **Approved** or **Paid** | The admission row |
| Deactivate / activate a partner | **Deactivate / Activate** on the partner row |
| Give a forgotten-password partner a temporary password | **Reset password** on the partner row (shown once; share it privately) |
| Confirm the first fee payment so the student turns Admitted / Active | **Admin → Fees / Payments** (record payment) |
| Check who did what | **Admin → Audit** |

---

## Quick troubleshooting

| Problem | Fix |
|---|---|
| "Wrong mobile/email or password" | Check for typos. After several wrong tries the account pauses for about 10 minutes |
| "This account now uses a password" | You already set one: sign in with mobile/email + password, not the code |
| "An account already exists with this phone/email" | You registered before: sign in, or ask admin to reset your password |
| Admission says "Valid 10-digit mobile number is required" | Enter the parent's full 10-digit mobile |
| Student not showing as Admitted | The centre hasn't recorded the first fee payment yet |
| Payout details won't save | Check the account number (9–18 digits), IFSC format and UPI format |
| "Please sign in again" | Your session ended (for example after a password change). Sign in again |
