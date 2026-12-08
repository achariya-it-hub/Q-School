import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Payment Policy | Q-School - A Unit of Divine Grace Foundation",
  description:
    "Payment methods, security, instalment terms, receipts, clarity-call registration fees, failed transaction resolution, and billing support for Q-School - A Unit of Divine Grace Foundation.",
  alternates: { canonical: "/payment-policy" },
};

export default function PaymentPolicyPage() {
  const lastUpdated = "December 8, 2026";

  return (
    <div className="min-h-screen bg-[#F4FAF8] text-brand-ink flex flex-col justify-between">
      <SiteHeader />

      <main className="container-qs mx-auto px-4 py-12 max-w-4xl flex-1">
        <div className="mb-8 rounded-3xl border border-[#CFE3DD] bg-brand-deep p-8 sm:p-10 text-white shadow-lg">
          <span className="inline-block rounded-full bg-[#2BD6B4]/20 border border-[#2BD6B4]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
            Billing &amp; Payment Terms
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            Payment Policy
          </h1>
          <p className="mt-2 text-sm text-[#9ED8CC] font-semibold">
            Q-School - A Unit of Divine Grace Foundation · Last updated: {lastUpdated}
          </p>
        </div>

        <div className="rounded-3xl border border-[#CFE3DD] bg-white p-7 sm:p-10 shadow-sm space-y-8 text-[15px] leading-relaxed text-[#2C3E3A]">
          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              1. Accepted Payment Methods &amp; Currency
            </h2>
            <p>
              All fees, workshop registrations, and programme charges at{" "}
              <strong>Q-School - A Unit of Divine Grace Foundation</strong> are billed and settled in{" "}
              <strong>Indian Rupees (INR / ₹)</strong>. We accept payments through:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Online Payment Gateways (Easebuzz / Razorpay):</strong> UPI (GPay, PhonePe, Paytm, BHIM), Debit Cards, Credit Cards, NetBanking, and supported digital wallets via our official website and verified payment links.
              </li>
              <li>
                <strong>Authorized Q-School Centres:</strong> UPI QR, Bank Transfer (NEFT / IMPS / RTGS), Cash, or Cheque/DD made payable as instructed on the official Q-School invoice.
              </li>
            </ul>
            <p className="mt-2 text-sm text-[#4A615B]">
              Please make online payments only through official <strong>theqschool.com</strong> / <strong>erp.theqschool.com</strong> links or verified Q-School centre accounts. Never transfer fees to personal accounts.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              2. Payment Security &amp; Data Protection
            </h2>
            <p>
              All online transactions are encrypted over HTTPS/TLS and processed through PCI-DSS compliant payment gateways.{" "}
              <strong>Q-School never collects, views, or stores</strong> your debit/credit card numbers, CVV, UPI PIN, OTP, or net-banking credentials on our servers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              3. Admission Confirmation, Tuition Fees &amp; Instalments
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Admission Confirmation:</strong> Submitting an admission form creates a pending enrolment application. A learner&apos;s seat and batch allotment are confirmed only after the first fee payment is successfully received and recorded.
              </li>
              <li>
                <strong>Instalment Plans:</strong> Where a programme offers an approved instalment schedule, each instalment must be paid on or before its due date shown on the fee plan / invoice.
              </li>
              <li>
                <strong>Part Payments &amp; Adjustments:</strong> Any partial payment or approved fee adjustment is reflected on the official Q-School student ledger with a clear audit trail.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              4. Clarity Call &amp; Workshop Registration Fees
            </h2>
            <p>
              For programmes that include a nominal booking or clarity-call fee (such as the{" "}
              <strong>₹9 Clarity Call registration for Q-Minds for Adults</strong>):
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                The ₹9 registration fee is <strong>exclusively for booking your personalised 15-minute clarity call</strong> and confirming your appointment slot.
              </li>
              <li>
                It is <strong>not</strong> the workshop fee, an advance payment, or an instalment towards programme tuition.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              5. Receipts, Invoices &amp; Taxes
            </h2>
            <p>
              Upon successful payment confirmation, an official numbered <strong>Q-School Fee Receipt / Invoice</strong> is generated and shared via email, WhatsApp, or at your centre desk. Applicable taxes (including GST, where applicable) are clearly itemized on the invoice. If you need a duplicate receipt or a billing-name correction, please write to{" "}
              <a href="mailto:info@theqschool.com" className="font-bold text-brand-teal hover:underline">
                info@theqschool.com
              </a>{" "}
              within 7 days of payment.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              6. Failed, Pending, or Duplicate Transactions
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Debited but Not Confirmed:</strong> If an amount is debited from your bank/UPI account during a network interruption and the payment shows as failed or pending, most issuing banks automatically reverse the amount within <strong>5 to 7 working days</strong>.
              </li>
              <li>
                <strong>Manual Reconciliation:</strong> If the amount is not auto-reversed, share your Transaction ID / UTR number, payment date, amount, and registered phone number with our billing team at{" "}
                <a href="mailto:info@theqschool.com" className="font-bold text-brand-teal hover:underline">
                  info@theqschool.com
                </a>{" "}
                or WhatsApp <strong>+91 99444 54840</strong>. We will verify with the payment gateway and reconcile or initiate a refund within <strong>2 to 3 working days</strong>.
              </li>
              <li>
                <strong>Duplicate Payments:</strong> Verified accidental duplicate payments for the same instalment or booking will be refunded in full to the original payment source within <strong>7 to 10 working days</strong>.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              7. Refunds, Cancellations &amp; Disputes
            </h2>
            <p>
              All refund and cancellation requests are governed by our{" "}
              <Link href="/refund-policy" className="font-bold text-brand-teal hover:underline">
                Refund &amp; Cancellation Policy
              </Link>
              . Approved refunds are always credited back to the original payment method within{" "}
              <strong>7 to 10 working days</strong> (cash refunds are not issued for online transactions). In case of any billing discrepancy, please contact our support team first so we can resolve it promptly before raising a bank dispute or chargeback.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              8. Billing Support &amp; Contact
            </h2>
            <div className="rounded-2xl border border-[#CFE3DD] bg-[#F4FAF8] p-5 text-sm text-[#2b3d38] space-y-1.5">
              <p className="font-extrabold text-brand-deep text-base">
                Q-School - A Unit of Divine Grace Foundation
              </p>
              <p>
                Helpline (Call / WhatsApp):{" "}
                <a href="tel:+919944454840" className="font-bold text-brand-teal hover:underline">
                  +91 99444 54840
                </a>{" "}
                (Mon–Sat, 9am–7pm IST)
              </p>
              <p>
                Billing &amp; Support Email:{" "}
                <a href="mailto:info@theqschool.com" className="font-bold text-brand-teal hover:underline">
                  info@theqschool.com
                </a>
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link href="/refund-policy" className="font-bold text-brand-teal hover:underline">
                  Refund &amp; Cancellation Policy →
                </Link>
                <Link href="/privacy" className="font-bold text-brand-teal hover:underline">
                  Privacy Policy →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
