/**
 * Q-Master AI Support Agent — Complete Website & Landing Page Knowledge Base + Hybrid RAG Engine.
 * Grounded in live Q-School data (programs, fees, 9 centres, Q-Minds for Adults, RBIQ, BMIT,
 * Q-5D Framework, Neo Sapiens, Admissions, Franchise, Policies, and Contact details).
 */
import {
  ADMISSION_CENTRES,
  PROGRAMS,
  QSCHOOL_FEE_SCHEDULE,
  QSCHOOL_PROGRAMS,
  formatINR,
  getProgramForAge,
} from "@qschool/shared";
import { DEFAULT_HOME } from "@/lib/site/home-content";

export interface SupportAction {
  label: string;
  href: string;
  external?: boolean;
  variant?: "primary" | "secondary" | "whatsapp";
}

export interface KnowledgeDoc {
  id: string;
  category: string;
  title: string;
  keywords: string[];
  summary: string;
  content: string;
  actions?: SupportAction[];
  followUps?: string[];
  suggestCallback?: boolean;
}

const WHATSAPP_URL = "https://wa.me/919944454840?text=Hi%20Q-School%2C%20I%20would%20like%20to%20know%20more.";
const WHATSAPP_QMINDS_URL =
  "https://wa.me/919944454840?text=Hi%20Q-School%2C%20I%20have%20a%20question%20about%20the%20Q-Minds%20for%20Adults%20workshop.";
const WHATSAPP_FRANCHISE_URL =
  "https://wa.me/919944454840?text=Hi%20Q-School%2C%20I%20am%20interested%20in%20a%20Franchisee%20Partnership.";

function buildCentresSummary(): string {
  return ADMISSION_CENTRES.map((c, i) => `${i + 1}. **${c.name}**`).join("\n");
}

function buildFeeScheduleSummary(): string {
  return QSCHOOL_FEE_SCHEDULE.map((f) => {
    const monthly = f.monthlyFee > 0 ? `${formatINR(f.monthlyFee)}/month or ` : "";
    return `• **${f.course}** (${f.ageRange}) — ${monthly}${formatINR(f.annualFee)} (${f.basis}). Includes: ${f.includes}.`;
  }).join("\n");
}

function buildProgramsOverview(): string {
  const core = PROGRAMS.map((p) => `• **${p.title}** (${p.format}) — ${p.overview}`).join("\n");
  const ageTracks = QSCHOOL_PROGRAMS.map((p) => `• **${p.name}** (${p.ageRange}) — ${p.description}`).join("\n");
  return `${core}\n\n**Age-Wise Quantum Schooling Tracks:**\n${ageTracks}`;
}

export function getKnowledgeBase(): KnowledgeDoc[] {
  const staticDocs: KnowledgeDoc[] = [
    {
      id: "about-qschool",
      category: "About Q-School",
      title: "About Q-School & Our Story",
      keywords: [
        "about", "qschool", "q-school", "what is q school", "story", "founder", "arawindhan",
        "achariya", "divine grace", "mission", "vision", "who are you", "overview", "trust", "rating",
      ],
      summary: "Q-School (A Unit of Divine Grace Foundation) builds focus, memory, confidence, and original thinking for ages 6–14, plus conscious awareness workshops for adults.",
      content:
        "**Q-School (A Unit of Divine Grace Foundation)** is a future-ready learning ecosystem founded under the vision of **Dr. J. Arawindhan**.\n\n" +
        "• **Core Mission:** *The Future Needs Thinkers. Not Just Learners.* We help children aged **6–14** build focus, memory, emotional balance, creativity, and original thinking alongside regular school.\n" +
        "• **Format:** 48 mentor-led classes per year in small batches of up to 15 learners, across **9 centres in 7 cities + live online**.\n" +
        "• **Track Record:** **25,000+ learners** and **4.9 / 5 rating on Google**.\n" +
        "• **For Adults:** We also run **Q-Minds for Adults**, a 2-day immersive awareness & intuition workshop + 12 guided online classes.",
      actions: [
        { label: "Read Our Story", href: "/our-story", variant: "secondary" },
        { label: "Book BMIT Assessment", href: "/#demo", variant: "primary" },
      ],
      followUps: ["What programs do you offer?", "Where are Q-School centres located?", "Tell me about Q-Minds for Adults"],
    },
    {
      id: "qminds-adults-overview",
      category: "Q-Minds for Adults",
      title: "Q-Minds for Adults Workshop & Landing Page",
      keywords: [
        "qminds", "q-minds", "adult", "adults", "workshop", "midbrain", "intuition", "awareness",
        "sensory", "blindfold", "january", "2027", "adyar", "clarity", "call", "₹9", "9 rupees",
        "meditation", "breathwork", "parents", "conscious", "mindfulness", "2 day", "12 online",
      ],
      summary: "Q-Minds for Adults: 2-Day Immersive Workshop (23 & 24 Jan 2027, Adyar, Chennai, limited to 20 adults) + 12 Guided Online Classes. Book a 15-min Clarity Call @ ₹9.",
      content:
        "**Q-Minds for Adults — Awaken Your Awareness. Explore Your Intuition.**\n\n" +
        "An immersive experiential programme combining guided meditation, breathwork, brain exercises, music sessions, and sensory activities to help adults explore concentration, intuition, and conscious living.\n\n" +
        "• **Format:** 2-Day Physical Workshop + **12 Guided Online Classes**\n" +
        "• **Upcoming Batch:** **23 & 24 January 2027** | **Adyar, Chennai** | **Limited to 20 Adults**\n" +
        "• **Day 1 (Introduction & Preparation):** Brain exercises, breathwork, light-based focus, chanting, meditation, introductory sensory activities + 1-hour music sessions (morning & evening).\n" +
        "• **Day 2 (Deepening the Experience):** Continued guided practices, progressive sensory challenges, reflection + 1-hour music sessions (morning & afternoon).\n" +
        "• **Next Step:** Book a **15-minute Clarity Call @ ₹9** (Forenoon: 10:30, 11:30, 12:30 IST · Afternoon: 2:30, 3:30 IST). *₹9 covers the clarity call only, not the workshop fee.*",
      actions: [
        { label: "Book Clarity Call @ ₹9", href: "/qminds-workshop#clarity-call", variant: "primary" },
        { label: "View Q-Minds Workshop", href: "/qminds-workshop", variant: "secondary" },
        { label: "WhatsApp Q-Minds Team", href: WHATSAPP_QMINDS_URL, external: true, variant: "whatsapp" },
      ],
      followUps: ["Why are blindfolds used in Q-Minds?", "Who can join Q-Minds for Adults?", "Is ₹9 the workshop fee?"],
    },
    {
      id: "qminds-faq-science",
      category: "Q-Minds for Adults",
      title: "Q-Minds for Adults — FAQs, Blindfolds, Midbrain & Eligibility",
      keywords: [
        "blindfold", "blindfolds", "midbrain", "activation", "scientific", "medical", "treatment",
        "healthcare", "gland", "pineal", "experience", "who is this for", "who can join", "is 9",
        "workshop fee", "clarity call fee", "colours", "colors", "reading without vision",
      ],
      summary: "Honest answers on Q-Minds blindfold activities, midbrain activation framing, non-medical nature, eligibility, and ₹9 clarity call fee.",
      content:
        "**Key FAQs about Q-Minds for Adults:**\n\n" +
        "• **Is this a midbrain activation programme?** It uses practices associated with programmes popularly called midbrain activation, without claiming to activate specific glands or brain regions.\n" +
        "• **Why are blindfolds used?** To temporarily reduce visual input and explore other available sensory cues in safe, supervised activities. Seeing colours or reading without vision is not scientifically established.\n" +
        "• **Is this a medical treatment?** No — it is a personal development programme, not a substitute for healthcare.\n" +
        "• **Is ₹9 the workshop fee?** No — ₹9 is exclusively the 15-minute clarity-call registration fee, where our team explains the methodology, follow-up classes, and enrolment details.\n" +
        "• **Who can join?** Parents, working professionals, entrepreneurs, leaders, educators, and any curious adult. **No prior meditation or sensory experience is required.**",
      actions: [
        { label: "Book My Clarity Call @ ₹9", href: "/qminds-workshop#clarity-call", variant: "primary" },
        { label: "Explore Full Workshop Details", href: "/qminds-workshop", variant: "secondary" },
      ],
      followUps: ["What happens on Day 1 and Day 2?", "When is the next Q-Minds batch?", "Talk to a counsellor"],
    },
    {
      id: "kids-programs-all",
      category: "Kids Programs (Ages 6–14)",
      title: "Q-School Core Programs & Age-Wise Tracks (Ages 6–14)",
      keywords: [
        "program", "programs", "programme", "courses", "kids", "children", "child", "age",
        "divya yoga", "divya mantra", "divya mudra", "divya tratak", "quantum learning",
        "quantum vision", "quantum reading", "quantum creation", "quantum way", "curriculum",
      ],
      summary: "Structured programs for ages 6–14: Divya Yoga (6–8), Divya Mantra (9–10), Divya Mudra (11–12), Divya Tratak (13–14), plus Quantum Learning, Vision, Reading, Creation & Way.",
      content:
        "**Q-School Programs for Ages 6–14:**\n\n" +
        buildProgramsOverview() +
        "\n\nEvery program runs in small mentor-led batches (up to 15 students), 48 classes/year, available at our 9 centres and live online.",
      actions: [
        { label: "Book a BMIT Assessment", href: "/#demo", variant: "primary" },
        { label: "Explore Courses", href: "/courses", variant: "secondary" },
      ],
      followUps: ["What are the fees for kids programs?", "What is RBIQ?", "What is a BMIT Assessment?"],
    },
    {
      id: "fees-and-pricing",
      category: "Fees & Pricing",
      title: "Q-School Fee Structure & Payment Options",
      keywords: [
        "fee", "fees", "price", "pricing", "cost", "charges", "tuition", "monthly", "annual",
        "emi", "installment", "instalment", "how much", "payment", "gst", "kit",
      ],
      summary: "Transparent age-wise fee schedule from ₹5,250/month (Divya Yoga) to ₹6,500/month (Divya Tratak), plus 1-month Divya Tratak for age 14 at ₹30,000.",
      content:
        "**Q-School Program Fee Schedule (GST-inclusive INR):**\n\n" +
        buildFeeScheduleSummary() +
        "\n\n• **Payment Modes:** UPI, Debit/Credit Card, Net Banking, EMI (via Easebuzz / GrayQuest), Bank Transfer, or Cash/Cheque at centres.\n" +
        "• **Q-Minds for Adults:** ₹9 covers the 15-minute Clarity Call; full workshop enrolment details are shared on the call.",
      actions: [
        { label: "Apply for Admission", href: "/admissions", variant: "primary" },
        { label: "View Payment Policy", href: "/payment-policy", variant: "secondary" },
      ],
      followUps: ["What is the refund policy?", "Which program fits my child's age?", "Request a callback for fees"],
      suggestCallback: true,
    },
    {
      id: "rbiq-program",
      category: "RBIQ Program",
      title: "RBIQ – Whole Brain Development Program",
      keywords: [
        "rbiq", "whole brain", "right brain", "left brain", "abacus", "rubik", "rubiks",
        "cube", "cup stacking", "speed reading", "memory", "concentration", "coordination",
        "cognitive", "problem solving", "brain development",
      ],
      summary: "RBIQ combines 9 engaging whole-brain skill-building activities (Abacus, Rubik's Cube, Cup Stacking, Speed Reading, Memory & more) to strengthen focus and problem-solving.",
      content:
        "**RBIQ — Whole Brain Development Program (*Unlock Potential. Engineer Brilliance.*)**\n\n" +
        "RBIQ brings together **9 engaging whole-brain skill-building activities** designed to synchronize Left Brain, Right Brain, and Midbrain functioning:\n\n" +
        "• **Core Skill Activities:** Abacus, Rubik's Cube, Cup Stacking, Speed Reading, Photographic Memory, Focus & Concentration Drills, Visual-Motor Coordination, and Creative Problem Solving.\n" +
        "• **Ideal For:** Children aged **6–14** looking to sharpen memory, processing speed, hand-eye coordination, and academic confidence.",
      actions: [
        { label: "Explore RBIQ Program", href: "/rbiq", variant: "primary" },
        { label: "Book BMIT Assessment", href: "/#demo", variant: "secondary" },
      ],
      followUps: ["What is BMIT Assessment?", "What are the program fees?", "Find a centre near me"],
    },
    {
      id: "bmit-assessment",
      category: "BMIT Assessment",
      title: "BMIT — Brain Mapping & Intelligence Test",
      keywords: [
        "bmit", "brain mapping", "intelligence test", "assessment", "demo", "diagnostic",
        "dmit", "trial", "evaluation", "how it works", "counsellor", "book demo",
      ],
      summary: "BMIT is Q-School's Brain Mapping & Intelligence Test diagnostic session to understand your child's learning style and recommend the right program — with no obligation to enrol.",
      content:
        "**BMIT — Brain Mapping & Intelligence Test**\n\n" +
        "Before enrolling, Q-School recommends a **BMIT Assessment Session** to understand your child's unique cognitive strengths, focus patterns, and learning style.\n\n" +
        "• **Who It's For:** Children aged **6–14**\n" +
        "• **No Obligation:** A diagnostic & counselling session — our counsellor calls you within **24 hours** to schedule at your nearest centre or online.\n" +
        "• **How It Works:** 1) Book BMIT Assessment → 2) Attend personalized evaluation & counselling → 3) Join the recommended age-appropriate batch (max 15 students).",
      actions: [
        { label: "Book BMIT Assessment Now", href: "/#demo", variant: "primary" },
        { label: "WhatsApp Counsellor", href: WHATSAPP_URL, external: true, variant: "whatsapp" },
      ],
      followUps: ["Where are your centres?", "What are the program fees?", "Request a callback"],
      suggestCallback: true,
    },
    {
      id: "q5d-neosapiens-ecosystem",
      category: "Methodology & Ecosystem",
      title: "Q 5D™ XYZTP Framework, Neo Sapiens, Q-Verse & Quantum Habits",
      keywords: [
        "5d", "q-5d", "xyztp", "framework", "methodology", "pedagogy", "neo sapiens",
        "q-verse", "qverse", "ecosystem", "quantum habits", "habits", "ai vs hi", "human intelligence",
      ],
      summary: "Q-School's signature pedagogy: Q 5D™ XYZTP Framework (5 dimensions from Conscious to Peak Possibility), Neo Sapiens learner model, Quantum Habits, and Q-Verse.",
      content:
        "**Q-School's Signature Methodology & Ecosystem:**\n\n" +
        "• **Q 5D™ XYZTP Framework:** Five progressive dimensions — *Conscious → Deep Learning → Flow & Application → Time → Peak Possibility*.\n" +
        "• **Neo Sapiens:** Our vision of a future-ready learner who pairs strong academics with creativity, emotional balance, and clear human values (Human Intelligence alongside AI).\n" +
        "• **Quantum Habits:** Daily structured micro-habits that build discipline, focus, gratitude, and self-mastery.\n" +
        "• **Q-Verse & Ecosystem:** Integrated digital learning portal, live classes, progress tracking, and Q-Master AI support.",
      actions: [
        { label: "Explore Q 5D™ Framework", href: "/q-5d-framework", variant: "secondary" },
        { label: "What Is a Neo Sapiens?", href: "/neo-sapiens", variant: "secondary" },
      ],
      followUps: ["Tell me about kids programs", "Tell me about RBIQ", "Read Our Story"],
    },
    {
      id: "centres-locations",
      category: "Centres & Locations",
      title: "Q-School Centres Across India (9 Centres in 7 Cities + Online)",
      keywords: [
        "centre", "centres", "center", "centers", "branch", "branches", "location", "locations",
        "address", "city", "cities", "near me", "where", "chennai", "adyar", "valasaravakkam",
        "pondicherry", "puducherry", "pondy", "moolakulam", "villianur", "coimbatore", "saibaba",
        "trichy", "thillai", "bengaluru", "bangalore", "whitefield", "kasturi nagar",
        "hyderabad", "banjara hills", "pune", "aundh", "online", "office",
      ],
      summary: "9 physical centres across Chennai, Puducherry, Coimbatore, Trichy, Bengaluru, Hyderabad, and Pune — plus Live Online batches.",
      content:
        "**Q-School Learning Centres (9 Centres in 7 Cities + Live Online):**\n\n" +
        buildCentresSummary() +
        "\n\n• **Live Online Cohorts:** Available for learners anywhere in India & worldwide.\n" +
        "• **Registered Office:** R.S No. 222/1, 222/2, Pondy Main Road, Villianur, Puducherry – 605 110.\n" +
        "• **Helpline / WhatsApp:** **+91 99444 54840**",
      actions: [
        { label: "View Centres on Website", href: "/#centres", variant: "secondary" },
        { label: "Apply for Admission", href: "/admissions", variant: "primary" },
      ],
      followUps: ["What are the batch timings?", "Book a BMIT Assessment", "Interested in starting a Franchise"],
    },
    {
      id: "admissions-process",
      category: "Admissions",
      title: "Admissions & Enrolment Process",
      keywords: [
        "admission", "admissions", "admit", "enrol", "enroll", "enrolment", "enrollment",
        "join", "register", "registration", "how to join", "apply", "batch", "timing", "timings",
      ],
      summary: "Simple online admission process at /admissions with weekday evening & weekend morning batches and instant digital fee confirmation.",
      content:
        "**How to Enrol at Q-School:**\n\n" +
        "1. **Optional BMIT Assessment:** Book a diagnostic session so our counsellor recommends the ideal track.\n" +
        "2. **Submit Online Admission Form:** Fill student & parent details at **/admissions** and select your preferred centre (or Online).\n" +
        "3. **Confirm Fees:** Pay securely online (UPI / Card / Net Banking / EMI) or at your centre — your centre head activates enrolment and provides LMS & batch details.\n" +
        "• **Batch Timings:** Weekday evening and weekend morning batches (exact slots confirmed by your centre).",
      actions: [
        { label: "Go to Admissions Form", href: "/admissions", variant: "primary" },
        { label: "Book BMIT Assessment", href: "/#demo", variant: "secondary" },
      ],
      followUps: ["What are the program fees?", "Where are your centres?", "Request a callback"],
      suggestCallback: true,
    },
    {
      id: "franchise-partnership",
      category: "Franchise",
      title: "Q-School Franchisee Partnership Opportunity",
      keywords: [
        "franchise", "franchisee", "partner", "partnership", "business", "open a centre",
        "open a center", "start a centre", "investment", "royalty", "opportunity", "city",
      ],
      summary: "Partner with Q-School to launch a centre in your city — includes Ages 6–14 curriculum, BMIT & Q-5D™, complete ERP + LMS + Mobile App, 100% faculty certification & end-to-end launch support.",
      content:
        "**Partner with Q-School — Franchisee Partnership Opportunity**\n\n" +
        "Bring Q-School's learning ecosystem to your city with full operational, academic, and technology backing:\n\n" +
        "• **Structured Programmes:** Proven curriculum for Ages 6–14 backed by BMIT diagnostics & Q-5D™ methodology.\n" +
        "• **Complete Tech Stack Included:** Integrated Q-School ERP, CRM, billing, LMS, and mobile app.\n" +
        "• **100% Faculty Certification:** Comprehensive mentor training & ongoing academic support.\n" +
        "• **End-to-End Launch Support:** Dedicated business development & centre onboarding team.\n" +
        "• **Direct Franchise Helpline:** **+91 99444 54840**",
      actions: [
        { label: "Apply for Franchise", href: "/franchisee-partnership", variant: "primary" },
        { label: "Read Franchise Policy", href: "/franchise-policy", variant: "secondary" },
        { label: "WhatsApp Franchise Team", href: WHATSAPP_FRANCHISE_URL, external: true, variant: "whatsapp" },
      ],
      followUps: ["Request a franchise callback", "Where are existing Q-School centres?", "Read Franchise Policy"],
      suggestCallback: true,
    },
    {
      id: "policies-legal",
      category: "Policies & Trust",
      title: "Payment, Refund, Cancellation, Privacy & Terms Policies",
      keywords: [
        "policy", "policies", "refund", "cancellation", "cancel", "terms", "conditions",
        "privacy", "data deletion", "payment policy", "legal", "receipt", "invoice", "gst",
      ],
      summary: "Transparent Payment, Refund, Cancellation, Franchise, Privacy, and Terms & Conditions policies published on theqschool.com.",
      content:
        "**Q-School Official Policies:**\n\n" +
        "• **Payment Policy (/payment-policy):** Accepted modes (Easebuzz UPI/Cards/Net Banking/EMI, GrayQuest, centre payments), GST-inclusive invoicing, and instant receipts.\n" +
        "• **Refund Policy (/refund-policy):** Clear refund eligibility guidelines and processing timelines.\n" +
        "• **Cancellation Policy (/cancellation-policy):** Rules for cancelling registrations, workshops, or enrolments.\n" +
        "• **Terms & Conditions (/terms-and-conditions)** & **Privacy Policy (/privacy):** Full data protection and service terms.\n" +
        "• **Note on ₹9 Clarity Call:** ₹9 is strictly for the 15-minute clarity call registration and is non-transferable as a workshop fee.",
      actions: [
        { label: "Payment Policy", href: "/payment-policy", variant: "secondary" },
        { label: "Refund Policy", href: "/refund-policy", variant: "secondary" },
        { label: "Cancellation Policy", href: "/cancellation-policy", variant: "secondary" },
        { label: "Terms & Conditions", href: "/terms-and-conditions", variant: "secondary" },
      ],
      followUps: ["How do I contact support?", "What are the program fees?", "Book a Clarity Call @ ₹9"],
    },
    {
      id: "contact-support",
      category: "Contact & Support",
      title: "Contact Q-School & Talk to a Human Counsellor",
      keywords: [
        "contact", "phone", "number", "call", "whatsapp", "email", "support", "human",
        "agent", "counsellor", "counselor", "help", "talk", "speak", "callback", "call back",
        "reach", "office", "timings",
      ],
      summary: "Reach Q-School directly on +91 99444 54840 (Phone & WhatsApp), email info@theqschool.com, or request an instant callback right here in chat.",
      content:
        "**Contact Q-School Support & Admissions:**\n\n" +
        "• **Phone / WhatsApp:** **+91 99444 54840**\n" +
        "• **Email:** **info@theqschool.com**\n" +
        "• **Website:** **www.theqschool.com**\n" +
        "• **Support Hours:** Mon–Sat, 10:00 AM – 7:00 PM IST\n" +
        "• **Registered Office:** R.S No. 222/1, 222/2, Pondy Main Road, Villianur, Puducherry – 605 110.\n\n" +
        "You can also click **Request a Callback** right below and our counsellor will call you back!",
      actions: [
        { label: "Chat on WhatsApp", href: WHATSAPP_URL, external: true, variant: "whatsapp" },
        { label: "Call +91 99444 54840", href: "tel:+919944454840", external: true, variant: "secondary" },
      ],
      followUps: ["Book a BMIT Assessment", "Book Q-Minds Clarity Call @ ₹9", "Find a centre near me"],
      suggestCallback: true,
    },
  ];

  // Dynamically add individual program docs from @qschool/shared PROGRAMS
  const programDocs: KnowledgeDoc[] = PROGRAMS.map((p) => ({
    id: `prog-${p.slug}`,
    category: "Program Details",
    title: p.title,
    keywords: [
      p.slug,
      p.title.toLowerCase(),
      ...p.tags.map((t) => t.toLowerCase()),
      ...p.overview.toLowerCase().split(/\W+/).filter((w) => w.length > 3),
    ],
    summary: `${p.title} (${p.format}): ${p.overview}`,
    content:
      `**${p.title}** *(${p.format})*\n\n` +
      `${p.overview}\n\n` +
      `**Key Outcomes:**\n${p.learn.map((l) => `• ${l}`).join("\n")}\n\n` +
      `**Program Modules:**\n${p.curriculum.map((m, i) => `${i + 1}. ${m}`).join("\n")}`,
    actions: [
      { label: `Explore ${p.title}`, href: `/programs/${p.slug}`, variant: "primary" },
      { label: "Book BMIT Assessment", href: "/#demo", variant: "secondary" },
    ],
    followUps: ["What are the fees?", "Where are Q-School centres?", "Book a BMIT Assessment"],
  }));

  // Dynamically add Homepage FAQs from DEFAULT_HOME
  const faqDocs: KnowledgeDoc[] = DEFAULT_HOME.faq.items.map((item, idx) => ({
    id: `home-faq-${idx}`,
    category: "Website FAQ",
    title: item.q,
    keywords: item.q
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2),
    summary: item.a,
    content: `**${item.q}**\n\n${item.a}`,
    actions: [{ label: "Book BMIT Assessment", href: "/#demo", variant: "secondary" }],
    followUps: ["What programs do you offer?", "What are the fees?", "Talk to a counsellor"],
  }));

  return [...staticDocs, ...programDocs, ...faqDocs];
}

/* ───────────────── Hybrid Retrieval & Ranking Engine ───────────────── */

const SYNONYMS: Record<string, string[]> = {
  fee: ["fees", "price", "pricing", "cost", "charges", "tuition", "amount", "rs", "rupees", "inr"],
  centre: ["center", "centres", "centers", "branch", "branches", "location", "locations", "city", "address"],
  adult: ["adults", "parents", "qminds", "q-minds", "workshop", "midbrain", "intuition", "clarity", "january"],
  kid: ["kids", "child", "children", "student", "age", "divya", "yoga", "mantra", "mudra", "tratak"],
  franchise: ["franchisee", "partner", "partnership", "business", "invest", "investment"],
  demo: ["bmit", "assessment", "trial", "test", "diagnostic", "evaluation"],
  contact: ["phone", "whatsapp", "call", "email", "support", "human", "counsellor", "callback", "help"],
  policy: ["refund", "cancel", "cancellation", "terms", "privacy", "legal"],
  rbiq: ["abacus", "rubik", "cube", "stacking", "speed", "memory", "brain"],
};

function tokenize(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9₹+\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const expanded = new Set(base);
  for (const token of base) {
    for (const [root, syns] of Object.entries(SYNONYMS)) {
      if (token === root || syns.includes(token)) {
        expanded.add(root);
        for (const s of syns) expanded.add(s);
      }
    }
  }
  return [...expanded];
}

export function retrieveKnowledge(query: string, limit = 4): Array<{ doc: KnowledgeDoc; score: number }> {
  const docs = getKnowledgeBase();
  const qLower = query.toLowerCase().trim();
  const qTokens = tokenize(qLower);

  const scored = docs.map((doc) => {
    let score = 0;
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();

    // Exact phrase boosts
    for (const kw of doc.keywords) {
      if (qLower.includes(kw)) {
        score += kw.includes(" ") ? 14 : 7;
      }
    }
    if (titleLower.includes(qLower) && qLower.length >= 4) score += 16;

    // Token overlap
    for (const t of qTokens) {
      if (doc.keywords.some((k) => k === t || k.includes(t))) score += 4;
      if (titleLower.includes(t)) score += 3;
      if (contentLower.includes(t)) score += 1;
    }

    // Specific entity boosts
    if ((qLower.includes("9") || qLower.includes("₹9") || qLower.includes("clarity")) && doc.id.startsWith("qminds")) {
      score += 12;
    }
    if ((qLower.includes("blindfold") || qLower.includes("midbrain") || qLower.includes("medical")) && doc.id === "qminds-faq-science") {
      score += 18;
    }
    if ((qLower.includes("franchise") || qLower.includes("partner")) && doc.id === "franchise-partnership") {
      score += 18;
    }
    if ((qLower.includes("fee") || qLower.includes("price") || qLower.includes("cost")) && doc.id === "fees-and-pricing") {
      score += 14;
    }

    return { doc, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export interface AgentReply {
  reply: string;
  badge: string;
  actions: SupportAction[];
  followUps: string[];
  suggestCallback: boolean;
  sources: string[];
}

/**
 * High-precision deterministic RAG responder (works 100% free with zero external API keys,
 * and also serves as an instant fallback if Gemini/OpenAI is unconfigured or rate-limited).
 */
export function buildBuiltInReply(query: string, pagePath?: string): AgentReply {
  const q = query.trim();
  const lower = q.toLowerCase();

  // 1. Friendly greetings
  if (/^(hi|hello|hey|namaste|vanakkam|good\s*(morning|afternoon|evening)|hola|yo)[!.\s]*$/i.test(q)) {
    const isAdultPage = pagePath?.includes("q-minds") || pagePath?.includes("qminds");
    return {
      reply:
        "Hello! 👋 I'm **Q-Master**, Q-School's 24/7 AI Support Agent.\n\n" +
        "I know everything about our **Kids Programs (Ages 6–14)**, **Q-Minds for Adults (₹9 Clarity Call)**, **RBIQ & BMIT**, **Fees**, **9 Centres**, **Admissions**, and **Franchise Partnerships**.\n\n" +
        "How can I help you today?",
      badge: "Q-Master AI Support",
      actions: isAdultPage
        ? [{ label: "Book Clarity Call @ ₹9", href: "/qminds-workshop#clarity-call", variant: "primary" }]
        : [
            { label: "Q-Minds Adults @ ₹9", href: "/qminds-workshop", variant: "primary" },
            { label: "Book BMIT Assessment", href: "/#demo", variant: "secondary" },
          ],
      followUps: [
        "Tell me about Q-Minds for Adults",
        "What kids programs & fees do you have?",
        "Where are Q-School centres located?",
        "I want to start a Q-School Franchise",
      ],
      suggestCallback: false,
      sources: ["Q-School Knowledge Base"],
    };
  }

  // 2. Child age-specific recommendation ("my 9 year old", "age 11", "7 yrs")
  const ageMatch = lower.match(/\b(?:age|aged|old|yrs?|years?)\s*(?:is|of)?\s*(\d{1,2})\b|\b(\d{1,2})\s*(?:yr|yrs|year|years)\s*old\b/);
  if (ageMatch && !lower.includes("2027") && !lower.includes("adult")) {
    const ageNum = Number(ageMatch[1] || ageMatch[2]);
    if (ageNum >= 5 && ageNum <= 15) {
      const prog = getProgramForAge(ageNum);
      if (prog) {
        const feeLine =
          prog.monthlyFee > 0
            ? `**${formatINR(prog.monthlyFee)}/month** or **${formatINR(prog.annualFee)}/year**`
            : `**${formatINR(prog.annualFee)}** (${prog.feeBasis})`;
        return {
          reply:
            `For a **${ageNum}-year-old**, the recommended Q-School track is **${prog.name}** (${prog.ageRange}):\n\n` +
            `• **Focus:** ${prog.description}\n` +
            `• **Fee Structure:** ${feeLine} *(Includes: ${prog.includes})*\n` +
            `• **Batch Format:** Small mentor-led batches (max 15 students), 48 classes/year, available at our 9 centres & live online.\n\n` +
            `We recommend starting with a **BMIT Assessment** so our counsellor can map your child's strengths.`,
          badge: "Smart Program Match",
          actions: [
            { label: "Book BMIT Assessment", href: "/#demo", variant: "primary" },
            { label: "Apply for Admission", href: "/admissions", variant: "secondary" },
          ],
          followUps: ["Where is my nearest centre?", "What is a BMIT Assessment?", "Request a callback"],
          suggestCallback: true,
          sources: ["Q-School Fee Schedule & Programs"],
        };
      }
    }
  }

  // 3. Specific city/branch lookup
  const matchedCentres = ADMISSION_CENTRES.filter((c) => {
    const [area, city] = c.name.toLowerCase().split(",").map((s) => s.trim());
    return (
      lower.includes(area) ||
      lower.includes(city) ||
      (city === "puducherry" && (lower.includes("pondy") || lower.includes("pondicherry"))) ||
      (city === "bengaluru" && lower.includes("bangalore"))
    );
  });
  if (matchedCentres.length > 0 && !lower.includes("qminds") && !lower.includes("q-minds") && !lower.includes("adult") && !lower.includes("clarity")) {
    const list = matchedCentres.map((c) => `• **${c.name}** — Mon–Sat, 10:00 AM – 7:00 PM IST`).join("\n");
    return {
      reply:
        `Yes! Q-School has ${matchedCentres.length === 1 ? "a centre" : "centres"} matching your location:\n\n` +
        `${list}\n\n` +
        `• **Direct Helpline / WhatsApp:** **+91 99444 54840**\n` +
        `• You can book a **BMIT Assessment** or submit an online admission for this centre right away.`,
      badge: "Centre Locator",
      actions: [
        { label: "Book BMIT at This Centre", href: "/#demo", variant: "primary" },
        { label: "Apply for Admission", href: "/admissions", variant: "secondary" },
        { label: "WhatsApp +91 99444 54840", href: WHATSAPP_URL, external: true, variant: "whatsapp" },
      ],
      followUps: ["What are the program fees?", "What are the batch timings?", "Request a callback"],
      suggestCallback: true,
      sources: ["Q-School Centres Directory"],
    };
  }

  // 4. Hybrid RAG retrieval across the entire website knowledge base
  const hits = retrieveKnowledge(q, 3);
  if (hits.length > 0 && hits[0].score >= 5) {
    const top = hits[0].doc;
    const second = hits[1] && hits[1].score >= hits[0].score * 0.65 && hits[1].doc.category !== top.category ? hits[1].doc : null;

    let reply = top.content;
    if (second) {
      reply += `\n\n---\n**Related — ${second.title}:**\n${second.summary}`;
    }

    const actions = top.actions ? [...top.actions] : [];
    const followUps = top.followUps?.length
      ? top.followUps
      : ["What are the program fees?", "Tell me about Q-Minds for Adults", "Talk to a human counsellor"];

    return {
      reply,
      badge: `Q-Master · ${top.category}`,
      actions,
      followUps,
      suggestCallback: Boolean(top.suggestCallback),
      sources: second ? [top.title, second.title] : [top.title],
    };
  }

  // 5. Helpful guided fallback (never a dead-end!)
  return {
    reply:
      "I want to make sure you get the exact answer you need! Here's what I can help you with right away:\n\n" +
      "• **Q-Minds for Adults:** 2-Day Workshop (23 & 24 Jan 2027, Adyar, Chennai) + 12 Online Classes — Clarity Call @ **₹9**\n" +
      "• **Kids Programs (Ages 6–14):** Divya Yoga, Mantra, Mudra, Tratak, **RBIQ** & **BMIT Assessment**\n" +
      "• **9 Centres across 7 Cities + Live Online**\n" +
      "• **Franchise Partnerships**, **Fees**, & **Policies**\n\n" +
      "You can pick a topic below, request an instant callback, or chat with our team on WhatsApp (**+91 99444 54840**).",
    badge: "Q-Master AI Support",
    actions: [
      { label: "WhatsApp +91 99444 54840", href: WHATSAPP_URL, external: true, variant: "whatsapp" },
      { label: "Q-Minds Adults @ ₹9", href: "/qminds-workshop", variant: "primary" },
      { label: "Book BMIT Assessment", href: "/#demo", variant: "secondary" },
    ],
    followUps: [
      "Tell me about Q-Minds for Adults",
      "What are the kids program fees?",
      "Where are Q-School centres?",
      "How do I apply for a Franchise?",
    ],
    suggestCallback: true,
    sources: ["Q-School Support Guide"],
  };
}
