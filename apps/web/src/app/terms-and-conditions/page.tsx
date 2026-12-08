import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Terms & Conditions | Q-School - A Unit of Divine Grace Foundation",
  description:
    "Terms and Conditions governing use of the Q-School website, mobile app, LMS/ERP portal, workshops, and educational programmes operated by Q-School - A Unit of Divine Grace Foundation.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsAndConditionsPage() {
  const lastUpdated = "December 8, 2026";

  return (
    <div className="min-h-screen bg-[#F4FAF8] text-brand-ink flex flex-col justify-between">
      <SiteHeader />

      <main className="container-qs mx-auto px-4 py-12 max-w-4xl flex-1">
        <div className="mb-8 rounded-3xl border border-[#CFE3DD] bg-brand-deep p-8 sm:p-10 text-white shadow-lg">
          <span className="inline-block rounded-full bg-[#2BD6B4]/20 border border-[#2BD6B4]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
            Legal &amp; User Agreement
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-sm text-[#9ED8CC] font-semibold">
            Q-School - A Unit of Divine Grace Foundation · Last updated: {lastUpdated}
          </p>
        </div>

        <div className="rounded-3xl border border-[#CFE3DD] bg-white p-7 sm:p-10 shadow-sm space-y-8 text-[15px] leading-relaxed text-[#2C3E3A]">
          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using <strong>theqschool.com</strong>, <strong>erp.theqschool.com</strong>, the Q-School mobile application, or enrolling in any programme, workshop, assessment, or clarity call offered by{" "}
              <strong>Q-School - A Unit of Divine Grace Foundation</strong> (&ldquo;Q-School&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;), you agree to be bound by these Terms &amp; Conditions and our{" "}
              <Link href="/privacy" className="font-bold text-brand-teal hover:underline">
                Privacy Policy
              </Link>
              ,{" "}
              <Link href="/payment-policy" className="font-bold text-brand-teal hover:underline">
                Payment Policy
              </Link>
              ,{" "}
              <Link href="/refund-policy" className="font-bold text-brand-teal hover:underline">
                Refund Policy
              </Link>
              , and{" "}
              <Link href="/cancellation-policy" className="font-bold text-brand-teal hover:underline">
                Cancellation Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              2. Eligibility &amp; Enrolment
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Children&apos;s Programmes (Ages 6–14):</strong> Enrolment must be completed and authorised by a parent or legal guardian, who is responsible for providing accurate contact, age, and centre information.
              </li>
              <li>
                <strong>Adult Programmes (e.g., Q-Minds for Adults):</strong> Participants must be 18 years or older and provide accurate registration details.
              </li>
              <li>
                <strong>Seat Confirmation:</strong> Submitting an enquiry or admission form does not guarantee seat allotment. Seats are confirmed only upon receipt of the required fee payment and batch availability.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              3. Fees, Clarity Calls &amp; Payments
            </h2>
            <p>
              All programme fees, instalment schedules, and workshop charges are billed in Indian Rupees (INR / ₹) and governed by our{" "}
              <Link href="/payment-policy" className="font-bold text-brand-teal hover:underline">
                Payment Policy
              </Link>
              . Nominal clarity-call booking fees (such as the ₹9 Q-Minds for Adults Clarity Call) cover only the scheduled 15-minute clarity call and do not represent a workshop fee, advance, or tuition instalment.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              4. Attendance, Conduct &amp; Classroom Safety
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                Learners and participants are expected to attend scheduled sessions punctually and treat mentors, fellow participants, and centre property with respect.
              </li>
              <li>
                Q-School reserves the right to reschedule classes, adjust mentor assignments, or move a session to live online mode in the event of public holidays, weather disruptions, or operational requirements, with prior notice to parents/participants.
              </li>
              <li>
                Q-School may suspend or terminate enrolment without refund in cases of severe misconduct, harassment, or repeated violation of safety norms.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              5. Intellectual Property Rights
            </h2>
            <p>
              All curriculum materials, worksheets, physical activity kits, videos, live session recordings, trademarks (including Q-School, Q 5D™ XYZTP Framework, RBIQ, Q-Minds, and Q-Master), and website/app software are the exclusive intellectual property of{" "}
              <strong>Q-School - A Unit of Divine Grace Foundation</strong>. You may not copy, record, redistribute, sell, or publicly share our learning materials or digital content without prior written permission.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              6. Digital Accounts &amp; Platform Access
            </h2>
            <p>
              Where login credentials are issued for the Q-School LMS, mobile app, or partner portal, you are responsible for maintaining the confidentiality of your password and for all activities occurring under your account. Please notify us immediately at{" "}
              <a href="mailto:info@theqschool.com" className="font-bold text-brand-teal hover:underline">
                info@theqschool.com
              </a>{" "}
              if you suspect unauthorised access.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              7. Educational Disclaimer &amp; Limitation of Liability
            </h2>
            <p>
              Q-School programmes are structured developmental and experiential learning initiatives designed to encourage focus, memory, observation, reasoning, confidence, and creative thinking. Individual learning progress varies by learner engagement, attendance, and practice. Q-School does not make medical, clinical, or guaranteed academic-score claims. To the fullest extent permitted by law, Q-School&apos;s aggregate liability in connection with any enrolment shall not exceed the fees actually paid by you for that programme.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              8. Changes to Terms &amp; Governing Law
            </h2>
            <p>
              We may update these Terms &amp; Conditions from time to time; the updated version will be published on this page with the revised date. These terms are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of competent courts in Puducherry / Tamil Nadu, India.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">9. Contact Information</h2>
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
                <Link href="/cancellation-policy" className="font-bold text-brand-teal hover:underline">
                  Cancellation Policy →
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
