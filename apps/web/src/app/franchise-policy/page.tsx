import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Franchise Policy | Q-School - A Unit of Divine Grace Foundation",
  description:
    "Generic franchise eligibility, application process, brand & IP usage, operational standards, commercial terms, confidentiality, and governance policy for Q-School - A Unit of Divine Grace Foundation.",
  alternates: { canonical: "/franchise-policy" },
};

export default function FranchisePolicyPage() {
  const lastUpdated = "December 8, 2026";

  return (
    <div className="min-h-screen bg-[#F4FAF8] text-brand-ink flex flex-col justify-between">
      <SiteHeader />

      <main className="container-qs mx-auto px-4 py-12 max-w-4xl flex-1">
        <div className="mb-8 rounded-3xl border border-[#CFE3DD] bg-brand-deep p-8 sm:p-10 text-white shadow-lg">
          <span className="inline-block rounded-full bg-[#2BD6B4]/20 border border-[#2BD6B4]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
            Partnership &amp; Governance Terms
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            Franchise Policy
          </h1>
          <p className="mt-2 text-sm text-[#9ED8CC] font-semibold">
            Q-School - A Unit of Divine Grace Foundation · Last updated: {lastUpdated}
          </p>
        </div>

        <div className="rounded-3xl border border-[#CFE3DD] bg-white p-7 sm:p-10 shadow-sm space-y-8 text-[15px] leading-relaxed text-[#2C3E3A]">
          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              1. Purpose &amp; Scope
            </h2>
            <p>
              This Franchise Policy outlines the general principles, eligibility standards, operational expectations, and governance framework applicable to prospective and authorised franchise partners of{" "}
              <strong>Q-School - A Unit of Divine Grace Foundation</strong> (&ldquo;Q-School&rdquo;). Submitting an enquiry or application through our website does not create a franchise relationship; formal franchise rights are granted solely through a mutually executed written <strong>Franchise Agreement</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              2. Eligibility &amp; Application Process
            </h2>
            <p>
              Q-School welcomes applications from passionate educators, school leaders, academic institutions, and edupreneurs who share our commitment to holistic child and adult cognitive development. Our standard onboarding journey includes:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Franchise Enquiry:</strong> Submission of the official enquiry form on our{" "}
                <Link href="/franchisee-partnership" className="font-bold text-brand-teal hover:underline">
                  Franchisee Partnership page
                </Link>
                .
              </li>
              <li>
                <strong>Discovery &amp; Evaluation:</strong> Initial consultation with the Q-School partnership team to review candidate background, city/territory availability, and proposed centre space.
              </li>
              <li>
                <strong>Documentation &amp; Approval:</strong> Verification of identity, business registration, and premises suitability, followed by commercial walkthrough and signing of the formal Franchise Agreement.
              </li>
              <li>
                <strong>Onboarding &amp; Launch:</strong> Mentor certification, centre setup guidance, ERP/LMS onboarding, and launch marketing support.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              3. Territory, Premises &amp; Infrastructure Standards
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Approved Location:</strong> Each authorised franchise centre operates strictly from the premises and within the designated territory specified in its signed Franchise Agreement.
              </li>
              <li>
                <strong>Child-Safe Environment:</strong> Centres must maintain clean, well-lit, ventilated, and child-safe learning spaces that comply with local municipal, fire-safety, and regulatory norms.
              </li>
              <li>
                <strong>Brand Presentation:</strong> Interior layouts, signboards, display materials, and promotional collateral must adhere to Q-School&apos;s official brand guidelines.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              4. Brand Usage &amp; Intellectual Property
            </h2>
            <p>
              All trademarks, trade names, logos, curriculum structures, teaching methodologies (including the Q 5D™ XYZTP Framework, RBIQ, and Q-Minds programmes), training manuals, physical kits, digital courseware, and ERP/LMS platforms remain the exclusive intellectual property of{" "}
              <strong>Q-School - A Unit of Divine Grace Foundation</strong>.
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                Franchisees receive a limited, non-exclusive, non-transferable right to use Q-School branding and materials strictly for operating their authorised centre during the active agreement term.
              </li>
              <li>
                Unauthorized reproduction, sub-licensing, modification, or sharing of Q-School curriculum, assessment tools, or software with third parties is strictly prohibited.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              5. Training, Academic Quality &amp; ERP Compliance
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Certified Mentors:</strong> All centre heads and facilitators must complete Q-School&apos;s mandatory induction and periodic refresher training before conducting classes.
              </li>
              <li>
                <strong>Standardized Delivery:</strong> Centres must follow Q-School&apos;s prescribed curriculum, batch-size limits, assessment schedules, and quality benchmarks.
              </li>
              <li>
                <strong>Official ERP &amp; Receipts:</strong> All leads, student admissions, attendance records, and fee receipts must be recorded accurately on Q-School&apos;s official ERP/LMS platform to ensure transparency for parents and learners.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              6. Commercial Terms, Fees &amp; Payments
            </h2>
            <p>
              Specific franchise fees, royalty or revenue-sharing structures, learning-kit procurement terms, and payment schedules are governed by the individual Franchise Agreement. All franchise and centre settlements must be routed exclusively through official Q-School banking or verified payment channels in accordance with our{" "}
              <Link href="/payment-policy" className="font-bold text-brand-teal hover:underline">
                Payment Policy
              </Link>
              . Q-School reserves the right to revise fee structures for new agreements or renewals with prior written notice.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              7. Confidentiality &amp; Student Data Protection
            </h2>
            <p>
              Franchisees have access to sensitive parent, student, lead, and operational data and must handle all personal information strictly in accordance with Q-School&apos;s{" "}
              <Link href="/privacy" className="font-bold text-brand-teal hover:underline">
                Privacy Policy
              </Link>{" "}
              and applicable Indian data protection laws. Confidential business processes, pricing, and training materials may not be disclosed to unauthorized parties during or after the agreement term.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              8. Term, Renewal &amp; Termination
            </h2>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>
                <strong>Term &amp; Renewal:</strong> Franchise agreements are issued for a defined initial term and may be renewed upon mutual consent, subject to satisfactory academic quality, parent satisfaction, and commercial compliance.
              </li>
              <li>
                <strong>Termination &amp; De-Branding:</strong> Material breach of brand standards, ethical conduct, child-safety norms, or payment obligations may result in suspension or termination as specified in the Franchise Agreement. Upon expiry or termination, the former franchisee must immediately cease using Q-School trademarks, remove all branded signage, and return or discontinue use of proprietary materials.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              9. Governing Law &amp; Policy Updates
            </h2>
            <p>
              This policy and all franchise engagements are governed by the laws of India. In the event of any conflict between this general website policy and a signed Franchise Agreement, the terms of the executed Franchise Agreement shall prevail. Q-School may update this policy periodically; the latest version is always published on this page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand-deep mb-3">
              10. Franchise Desk &amp; Contact
            </h2>
            <div className="rounded-2xl border border-[#CFE3DD] bg-[#F4FAF8] p-5 text-sm text-[#2b3d38] space-y-1.5">
              <p className="font-extrabold text-brand-deep text-base">
                Q-School - A Unit of Divine Grace Foundation
              </p>
              <p>
                Franchise Helpline (Call / WhatsApp):{" "}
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
              <div className="pt-3 flex flex-wrap items-center gap-4">
                <Link
                  href="/franchisee-partnership"
                  className="btn-3d btn-3d-teal inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white"
                >
                  Apply for Franchisee Partnership →
                </Link>
                <Link href="/payment-policy" className="font-bold text-brand-teal hover:underline">
                  Payment Policy →
                </Link>
                <Link href="/refund-policy" className="font-bold text-brand-teal hover:underline">
                  Refund Policy →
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
