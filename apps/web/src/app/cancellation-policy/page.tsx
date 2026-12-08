import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Cancellation Policy | Q-School - A Unit of Divine Grace Foundation",
  description:
    "Enrolment, workshop, and clarity-call cancellation and rescheduling policy for Q-School - A Unit of Divine Grace Foundation.",
  alternates: { canonical: "/cancellation-policy" },
};

export default function CancellationPolicyPage() {
  const lastUpdated = "December 8, 2026";

  return (
    <div className="min-h-screen bg-[#F4FAF8] text-brand-ink flex flex-col justify-between">
      <SiteHeader />

      <main className="container-qs mx-auto px-4 py-12 max-w-4xl flex-1">
        <div className="mb-8 rounded-3xl border border-[#CFE3DD] bg-brand-deep p-8 sm:p-10 text-white shadow-lg">
          <span className="inline-block rounded-full bg-[#2BD6B4]/20 border border-[#2BD6B4]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
            Enrolment &amp; Booking Terms
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            Cancellation Policy
          </h1>
          <p className="mt-2 text-sm text-[#9ED8CC] font-semibold">
            Q-School - A Unit of Divine Grace Foundation · Last updated: {lastUpdated}
          </p>
        </div>

        <div className="rounded-3xl border border-[#CFE3DD] bg-white p-7 sm:p-10 shadow-sm space-y-8 text-[15px] leading-relaxed text-[#2C3E3A]">
          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              1. Free Demo Class &amp; BMIT Assessment Cancellations
            </h2>
            <p>
              Free demo sessions and BMIT assessments carry zero obligation. If you need to cancel or reschedule your slot, please inform your centre coordinator or WhatsApp{" "}
              <a href="tel:+919944454840" className="font-bold text-brand-teal hover:underline">
                +91 99444 54840
              </a>{" "}
              at least <strong>4 hours in advance</strong> so we can offer you the next available slot.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              2. Annual / Cohort Programme Cancellations
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Before Batch Start (48+ Hours Notice):</strong> Written cancellation requests received at least 48 hours before the first scheduled class of the enrolled batch qualify for full cancellation and refund as per our{" "}
                <Link href="/refund-policy" className="font-bold text-brand-teal hover:underline">
                  Refund Policy
                </Link>
                .
              </li>
              <li>
                <strong>Within First 2 Classes / 7 Calendar Days:</strong> Parents may request cancellation within the first 2 attended sessions or 7 calendar days of batch start (whichever is earlier), subject to deduction of registration/admin charges and opened learning kits.
              </li>
              <li>
                <strong>After 2 Classes / 7 Calendar Days:</strong> Enrolments cannot be cancelled for a fee refund once more than 2 classes or 7 calendar days have elapsed, as seats in our capped small-group cohorts are reserved for the full cycle.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              3. Clarity Calls &amp; Short-Term Workshops (e.g., Q-Minds for Adults)
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>₹9 Clarity Call Bookings:</strong> You may reschedule your 15-minute clarity call slot once at no extra cost by notifying us at least 2 hours prior to your appointment. Clarity-call registration fees (₹9) are non-refundable once the booking is confirmed.
              </li>
              <li>
                <strong>2-Day Physical Workshops:</strong> Because batch capacity is strictly limited (e.g., 20 participants), workshop cancellation requests must be submitted in writing at least <strong>7 days prior</strong> to the workshop start date to be eligible for a seat transfer to a future batch or refund review.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              4. Batch Transfer as an Alternative to Cancellation
            </h2>
            <p>
              Instead of cancelling, learners may request a <strong>batch timing change</strong>, a <strong>centre-to-centre transfer</strong> across Q-School locations, or a switch between <strong>physical centre and live online mode</strong> at no additional tuition fee (subject to seat availability).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              5. Cancellations by Q-School
            </h2>
            <p>
              In the rare event that Q-School cancels a scheduled batch or workshop due to unforeseen circumstances or insufficient batch strength, enrolled participants will be offered either an immediate transfer to an alternate batch/online cohort or a <strong>100% refund</strong> of the fee paid for the cancelled programme.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              6. How to Submit a Cancellation Request
            </h2>
            <p>
              All cancellation requests must be submitted in writing to{" "}
              <a href="mailto:info@theqschool.com" className="font-bold text-brand-teal hover:underline">
                info@theqschool.com
              </a>{" "}
              with the participant&apos;s name, registered mobile number, centre/workshop name, and payment receipt reference. Our team acknowledges requests within <strong>2 working days</strong> and processes eligible refunds within <strong>7 to 10 working days</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">7. Support &amp; Related Policies</h2>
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
                Email:{" "}
                <a href="mailto:info@theqschool.com" className="font-bold text-brand-teal hover:underline">
                  info@theqschool.com
                </a>
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link href="/refund-policy" className="font-bold text-brand-teal hover:underline">
                  Refund Policy →
                </Link>
                <Link href="/terms-and-conditions" className="font-bold text-brand-teal hover:underline">
                  Terms &amp; Conditions →
                </Link>
                <Link href="/payment-policy" className="font-bold text-brand-teal hover:underline">
                  Payment Policy →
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
