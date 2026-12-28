/**
 * Q-Master AI Support Agent — Complete Website & Landing Page Knowledge Base + Hybrid RAG Engine.
 * Grounded in live Q-School data (programs, fees, 9 centres, Q-Minds for Adults, RBIQ, BMIT,
 * Q-5D Framework, Neo Sapiens, Admissions, Franchise, Policies, and Contact details).
 */
import {
  ADMISSION_CENTRES,
  COURSES,
  PROGRAMS,
  QSCHOOL_PROGRAMS,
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
      title: "Fee Details — Contact Your Respective Branch",
      keywords: [
        "fee", "fees", "price", "pricing", "cost", "charges", "tuition", "monthly", "annual",
        "emi", "installment", "instalment", "how much", "payment", "gst", "kit", "breakup",
      ],
      summary: "For exact programme fees and payment options, please contact your respective Q-School branch or call/WhatsApp +91 99444 54840.",
      content:
        "**Programme Fees & Enrolment Details**\n\n" +
        "Fee details vary by programme and branch. Please **contact your respective Q-School branch** for the exact fee structure and available payment options.\n\n" +
        "**Our Centres:**\n" +
        buildCentresSummary() +
        "\n\n• **Direct Helpline / WhatsApp:** **+91 99444 54840**\n" +
        "• You can also tap **Request a Callback** below and the respective branch team will get in touch with you.",
      actions: [
        { label: "View Our Centres", href: "/#centres", variant: "primary" },
        { label: "WhatsApp +91 99444 54840", href: WHATSAPP_URL, external: true, variant: "whatsapp" },
      ],
      followUps: ["Where are Q-School centres located?", "Book a BMIT Assessment", "Request a callback"],
      suggestCallback: true,
    },
    {
      id: "rbiq-program",
      category: "RBIQ Program",
      title: "RBIQ – Whole Brain Development Program (All 9 Activities)",
      keywords: [
        "rbiq", "whole brain", "right brain", "left brain", "abacus", "rubik", "rubiks",
        "cube", "cup stacking", "speed reading", "memory", "concentration", "coordination",
        "cognitive", "problem solving", "brain development", "clairaudience", "auditory",
        "parallel processing", "rope knot", "towel folding", "ambidexterity", "soroban", "anzan",
        "two handed", "mandala", "9 activities", "nine activities",
      ],
      summary: "RBIQ combines 9 structured whole-brain activities: Cup Stacking, Rubik's Cube, Clairaudience, Parallel Processing, Rope Knot, Towel Folding, Abacus, Speed Reading, and Ambidexterity.",
      content:
        "**RBIQ — Whole Brain Development Program (*Unlock Potential. Engineer Brilliance.*)**\n\n" +
        "RBIQ brings together **9 engaging whole-brain skill-building activities** that synchronize Left Brain, Right Brain, and Midbrain functioning:\n\n" +
        "1. **Cup Stacking:** Timed 3-3-3 & 3-6-3 pyramids for hand-eye coordination, speed, and reflex focus.\n" +
        "2. **Rubik's Cube Solving:** Layer-by-layer spatial algorithms for logical thinking and pattern recognition.\n" +
        "3. **Clairaudience (Auditory Awareness):** Sound & tonal tracking to strengthen classroom listening and inner calm.\n" +
        "4. **Parallel Processing:** Dual-pattern sorting & Stroop drills for mental flexibility and divided attention.\n" +
        "5. **Rope Knot:** Tactile 3D knot challenges for spatial reasoning, fine motor skills, and sequential thinking.\n" +
        "6. **Towel Folding:** Symmetrical geometric folding for visual-spatial precision and tidy organisation.\n" +
        "7. **Abacus:** Soroban bead manipulation progressing to Anzan mental math to eliminate math fear.\n" +
        "8. **Speed Reading:** Peripheral eye-span & phrase capture for faster reading with deep comprehension.\n" +
        "9. **Ambidexterity:** Mirrored two-handed mandala drawing & non-dominant hand drills to activate both hemispheres.",
      actions: [
        { label: "Explore RBIQ Program", href: "/rbiq", variant: "primary" },
        { label: "Book BMIT Assessment", href: "/#demo", variant: "secondary" },
      ],
      followUps: ["What is BMIT Assessment?", "Tell me about Q 5D Framework", "Find a centre near me"],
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
      id: "q5d-framework-deep",
      category: "Q 5D™ Framework",
      title: "The Q 5D™ XYZTP Framework & Intelligence Pillars",
      keywords: [
        "5d", "q-5d", "q5d", "xyztp", "framework", "dimensions", "conscious", "deep learning",
        "flow", "peak possibility", "tratak", "memory palace", "loci", "cognitive intelligence",
        "sensory", "creative intelligence", "methodology", "pedagogy",
      ],
      summary: "The Q 5D™ XYZTP Framework develops learners across 5 dimensions: X (Conscious), Y (Deep Learning), Z (Flow & Application), T (Time), and P (Peak Possibility).",
      content:
        "**The Q 5D™ XYZTP Framework — One Framework, Five Dimensions:**\n\n" +
        "• **X — CONSCIOUS (Focus & Understand):** 45-min deep focus stamina, Dual-n-back sensory drills, and Tratak concentration to filter digital noise.\n" +
        "• **Y — DEEP LEARNING (Practise & Internalise):** Memory palace loci navigation, visual association matrices, and right-brain chunking for 3× long-term recall without rote cramming.\n" +
        "• **Z — FLOW & APPLICATION (Apply Naturally in Flow):** Inventive STEM & design challenges, lateral logic riddles, and cross-disciplinary builds.\n" +
        "• **T — TIME (Speed, Fluency & Efficiency):** High-speed mental Q-Maths sprints and Quantum Reading visual sweeps for 3× processing speed with 90%+ comprehension.\n" +
        "• **P — PEAK POSSIBILITY (Potential in Action):** Neo Sapiens capstone showcases, ethical dilemma circles, and articulate stage leadership.\n\n" +
        "Built on 3 interconnected pillars: **Cognitive Intelligence**, **Sensory & Perceptual Intelligence**, and **Creative Intelligence**.",
      actions: [
        { label: "Explore Q 5D™ Framework", href: "/q-5d-framework", variant: "primary" },
        { label: "What Is a Neo Sapiens?", href: "/neo-sapiens", variant: "secondary" },
      ],
      followUps: ["What is a Neo Sapiens?", "Tell me about RBIQ", "Book a BMIT Assessment"],
    },
    {
      id: "neo-sapiens-deep",
      category: "Neo Sapiens",
      title: "What Is a Neo Sapiens? (8 Traits & 3 Pillars)",
      keywords: [
        "neo sapiens", "neosapiens", "traits", "future ready", "global leader", "ai vs hi",
        "human intelligence", "emotional resilience", "creative thinker", "critical problem solver",
        "ethical", "olympiad", "stage", "communication", "confidence", "leadership",
      ],
      summary: "A Neo Sapiens is a future-ready learner who pairs strong academics with 8 core traits (creativity, critical thinking, resilience, communication, ethics, leadership, global awareness, adaptability).",
      content:
        "**What Is a Neo Sapiens?**\n\n" +
        "A **Neo Sapiens** is a future-ready learner who thrives alongside AI by pairing strong academics with creativity, emotional balance, and clear human values.\n\n" +
        "**8 Core Neo Sapiens Traits:**\n" +
        "1. **Creative Thinker** · 2. **Critical Problem Solver** · 3. **Emotionally Resilient** · 4. **Confident Communicator**\n" +
        "5. **Ethical Decision-Maker** · 6. **Collaborative Leader** · 7. **Globally Aware** · 8. **Future-Ready**\n\n" +
        "**3 Pillars:** National-Level Academic Excellence (3× faster comprehension & Olympiad readiness), Becoming a Global Leader (stage presence & empathy), and A Sharper Brain in the Age of AI (Human Intelligence over passive AI use).",
      actions: [
        { label: "Explore Neo Sapiens", href: "/neo-sapiens", variant: "primary" },
        { label: "Read Our Story", href: "/our-story", variant: "secondary" },
      ],
      followUps: ["Tell me about Q 5D Framework", "What is Gen Alpha learning?", "Book a BMIT Assessment"],
    },
    {
      id: "our-story-gen-alpha",
      category: "Our Story & Vision",
      title: "Our Story, 7 Human Capacities, Gen Alpha & Mentors",
      keywords: [
        "gen alpha", "generation alpha", "capacities", "attention", "imagination", "judgement",
        "judgment", "emotional awareness", "self belief", "original thought", "mentors", "coach",
        "dr arawindhan", "arawindhan", "founder", "chief mentor", "six steps", "6 steps", "how it works",
        "quantum habits", "q-verse", "qverse", "ecosystem", "online classes", "live classes", "testimonials", "reviews",
      ],
      summary: "Q-School develops 7 core capacities for Generation Alpha (Attention, Imagination, Judgement, Emotional Awareness, Self-Belief, Creativity, Original Thought) alongside Quantum Habits & Q-Verse.",
      content:
        "**Our Story, 7 Core Capacities & Gen Alpha Ecosystem:**\n\n" +
        "• **Founder & Chief Mentor:** Founded under the vision of **Dr. J. Arawindhan** (Q-School — A Unit of Divine Grace Foundation), backed by Q-School Certified Mentors.\n" +
        "• **7 Core Human Capacities Developed:** **Attention** (45-min calm focus), **Imagination** (right-brain visualization), **Judgement** (ethical discernment), **Emotional Awareness** (empathy & self-regulation), **Self-Belief** (stage & inner confidence), **Creativity** (divergent problem-solving), and **Original Thought** (first-principles thinking).\n" +
        "• **Designed for Gen Alpha:** Digitally native, instantly stimulated, curious explorers, unique learners, and future-driven — guided in small cohorts of max 15 learners.\n" +
        "• **Quantum Habits & Q-Verse:** Daily micro-habits (*Habit → Practice → Growth*) plus our digital LMS portal, live online classes (`/live`), and courses (`/courses`).",
      actions: [
        { label: "Read Our Story", href: "/our-story", variant: "primary" },
        { label: "Quantum Habits", href: "/quantum-habits", variant: "secondary" },
        { label: "Q-School Ecosystem", href: "/q-school-ecosystem", variant: "secondary" },
      ],
      followUps: ["What kids programs do you offer?", "Where are Q-School centres?", "Book a BMIT Assessment"],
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

  // Dynamically add Homepage sections (Why Q-School, How It Works, Testimonials, Courses)
  const homeExtraDocs: KnowledgeDoc[] = [
    {
      id: "home-how-why-testimonials",
      category: "Why Q-School",
      title: "How Q-School Works, Why Parents Choose Us & Testimonials",
      keywords: [
        "why qschool", "why q-school", "benefits", "how it works", "steps", "reviews",
        "testimonials", "parent stories", "google rating", "batch size", "small batch",
        "online", "hybrid", "courses", "live", "certificate", "app", "mobile app",
      ],
      summary: `${DEFAULT_HOME.why.title}: ${DEFAULT_HOME.why.body}`,
      content:
        `**Why Parents Choose Q-School:**\n` +
        DEFAULT_HOME.why.items.map((w) => `• **${w.title}:** ${w.body}`).join("\n") +
        `\n\n**How It Works:**\n` +
        DEFAULT_HOME.how.steps.map((s, i) => `${i + 1}. **${s.title}:** ${s.body}`).join("\n") +
        `\n\n**Courses Available (${COURSES.length} Hybrid Tracks):** ` +
        COURSES.map((c) => `${c.title} (${c.durationHours} hrs, ${c.lessons} lessons)`).join(" · ") +
        (DEFAULT_HOME.testimonials.items.length
          ? `\n\n**Parent Stories:**\n` +
            DEFAULT_HOME.testimonials.items
              .slice(0, 3)
              .map((t) => `• *"${t.quote}"* — ${t.who} (${t.city})`)
              .join("\n")
          : ""),
      actions: [
        { label: "Book BMIT Assessment", href: "/#demo", variant: "primary" },
        { label: "Explore Courses", href: "/courses", variant: "secondary" },
      ],
      followUps: ["What kids programs do you offer?", "Where are Q-School centres?", "Book a BMIT Assessment"],
    },
  ];

  return [...staticDocs, ...homeExtraDocs, ...programDocs, ...faqDocs];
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

export function buildFullWebsiteContext(): string {
  const docs = getKnowledgeBase();
  return docs
    .map((d, i) => `[${i + 1}] ${d.title} (${d.category})\n${d.content}`)
    .join("\n\n---\n\n");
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
        return {
          reply:
            `For a **${ageNum}-year-old**, the recommended Q-School track is **${prog.name}** (${prog.ageRange}):\n\n` +
            `• **Focus:** ${prog.description}\n` +
            `• **Batch Format:** Small mentor-led batches (max 15 students), 48 classes/year, available at our 9 centres & live online.\n` +
            `• **Fees:** Please contact your respective Q-School branch (or call/WhatsApp **+91 99444 54840**) for exact fee details.\n\n` +
            `We recommend starting with a **BMIT Assessment** so our counsellor can map your child's strengths.`,
          badge: "Smart Program Match",
          actions: [
            { label: "Book BMIT Assessment", href: "/#demo", variant: "primary" },
            { label: "View Our Centres", href: "/#centres", variant: "secondary" },
          ],
          followUps: ["Where is my nearest centre?", "What is a BMIT Assessment?", "Request a callback"],
          suggestCallback: true,
          sources: ["Q-School Programs"],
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

  // 5. Out-of-content polite apology + offer to arrange a call with an agent
  return {
    reply:
      "I'm sorry, I don't have information on that topic right now. 😔\n\n" +
      "**Can I arrange a call with our agent** so they can assist you personally?\n\n" +
      "Just tap **Yes, arrange a call** or **📞 Request Callback** below and our team will get in touch with you shortly, or reach us on WhatsApp at **+91 99444 54840**.",
    badge: "Q-Master AI Support",
    actions: [
      { label: "WhatsApp +91 99444 54840", href: WHATSAPP_URL, external: true, variant: "whatsapp" },
    ],
    followUps: [
      "Yes, arrange a call with an agent",
      "Tell me about Q-Minds for Adults",
      "What kids programs do you offer?",
      "Where are Q-School centres?",
    ],
    suggestCallback: true,
    sources: ["Q-School Support"],
  };
}
