export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface CaseStudySection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  tags?: string[];
}

export interface ProjectCaseStudy {
  slug: string;
  eyebrow: string;
  title: string;
  tagline: string;
  visitUrl?: string;
  media: {
    type: "image" | "video";
    src: string;
    alt: string;
  };
  metrics: [CaseStudyMetric, CaseStudyMetric, CaseStudyMetric, CaseStudyMetric];
  sections: CaseStudySection[];
}

export const PROJECT_CASE_STUDIES: Record<string, ProjectCaseStudy> = {
  "quantum-lab": {
    slug: "quantum-lab",
    eyebrow: "CASE STUDY · WEB APP · 2025",
    title: "Quantum Lab",
    tagline:
      "An interactive virtual laboratory where students can perform experiments, explore scientific concepts, and practice with simulated instruments directly in their browser.",
    visitUrl: "https://quantum-lab-ui.onrender.com/",
    media: {
      type: "image",
      src: "/images/quantum-lab.webp",
      alt: "Quantum Lab virtual laboratory interface",
    },
    metrics: [
      { value: "10+", label: "interactive lab modules" },
      { value: "60fps", label: "real-time instrument updates" },
      { value: "0", label: "physical equipment required" },
      { value: "100%", label: "browser-based simulation" },
    ],
    sections: [
      {
        id: "overview",
        number: "01",
        title: "Overview",
        paragraphs: [
          "Quantum Lab is a browser-based virtual laboratory built to make hands-on science experiments accessible from anywhere. Students can adjust parameters, observe live instrument readings, and repeat experiments as many times as they need without requiring physical lab hardware or supervision.",
          "Designed with a clean, distraction-free workspace, it pairs structured, guided procedures with responsive visual feedback so learners can build real intuition around how physical variables interact rather than just memorizing formulas.",
          "Whether preparing before a physical lab session or revising concepts remotely, students get an immediate, tactile sandbox that behaves predictably and encourages curiosity.",
        ],
      },
      {
        id: "problem",
        number: "02",
        title: "The problem",
        paragraphs: [
          "Many students lack regular access to well-equipped science laboratories, or get only brief, shared time with physical apparatus during crowded lab periods. Damaged sensors, calibration drift, and strict time limits often turn lab sessions into rushed box-checking exercises.",
          "Meanwhile, static textbook diagrams and pre-recorded demonstration videos are passive—they never let a learner ask 'what happens if I double the voltage or change the angle?' and immediately see the consequence.",
        ],
      },
      {
        id: "goals",
        number: "03",
        title: "Goals",
        paragraphs: [
          "The core objective was to make virtual experimentation feel tactile, immediate, and forgiving enough that students feel comfortable testing hypotheses freely.",
        ],
        bullets: [
          "Zero-install experience that loads quickly and runs smoothly on any modern laptop or tablet browser.",
          "Accurate, deterministic simulation models with instant visual and numerical feedback.",
          "Clear step-by-step lab instructions paired with an open sandbox mode for free-form exploration.",
          "Accessible, high-contrast instrument readouts that remain legible on smaller screens.",
        ],
      },
      {
        id: "what-i-built",
        number: "04",
        title: "What I built",
        paragraphs: [
          "I designed and engineered the frontend application using Next.js, React, and Tailwind CSS, structuring each experiment around a modular lab-bench architecture.",
          "Across the platform, I built reusable instrument controls (precision sliders, toggle switches, digital multimeters, and live oscilloscopes/readout panels), interactive experiment canvases, and guided procedure drawers that track student progress.",
        ],
        bullets: [
          "Modular experiment registry allowing new lab setups to share the same core UI primitives.",
          "Real-time calculation engine that updates plots, gauges, and visual states in lockstep.",
          "Reset and preset states so students can jump straight to key edge cases or start fresh.",
        ],
      },
      {
        id: "how-it-works",
        number: "05",
        title: "How it works",
        paragraphs: [
          "Each experiment module encapsulates its own physical state, boundary conditions, and deterministic simulation equations. When a user drags a control or flips a circuit/apparatus switch, the input is normalized and fed directly into the module's physics/chemistry solver.",
          "Computed outputs—such as current, frequency, deflection, or reaction rate—are pushed simultaneously to the interactive visual canvas and the digital measurement panel, giving instant cause-and-effect feedback without page reloads or server round-trips.",
        ],
      },
      {
        id: "challenges",
        number: "06",
        title: "Engineering challenges",
        paragraphs: [
          "Keeping interactive controls silky-smooth at 60fps while rendering continuous visual updates required careful state isolation. Early prototypes re-rendered the entire lab sidebar whenever a slider moved, causing noticeable frame drops on lower-end laptops.",
          "By splitting fast-changing simulation state from static instruction panels and memoizing instrument readouts, slider interactions stayed crisp even during continuous animations. Designing responsive layouts that fit both wide desktop monitors and compact 13-inch screens without hiding critical controls also took several iterations.",
        ],
      },
      {
        id: "tech-stack",
        number: "07",
        title: "Tech stack",
        paragraphs: [
          "Built with a modern React and Next.js stack focused on fast initial loads, clean component composition, and crisp UI responsiveness across devices.",
        ],
        tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Render"],
      },
      {
        id: "design",
        number: "08",
        title: "Design",
        paragraphs: [
          "The visual language draws inspiration from modern lab instrumentation: dark, focused surfaces for the experiment canvas, high-contrast typography for numerical readouts, and subtle color accents to distinguish active probes, warnings, and live states.",
          "Every control is sized for comfortable pointer and touch interaction, ensuring the interface feels approachable rather than overwhelming.",
        ],
      },
    ],
  },
  "virtual-steering": {
    slug: "virtual-steering",
    eyebrow: "CASE STUDY · COMPUTER VISION · 2025",
    title: "Virtual Steering",
    tagline:
      "A computer vision-powered gaming controller that turns hand gestures into real-time steering, acceleration, and braking using Python, OpenCV, and MediaPipe.",
    media: {
      type: "video",
      src: "/GamingSteering1-preview.mp4",
      alt: "Virtual Steering computer vision gameplay demo",
    },
    metrics: [
      { value: "<25ms", label: "gesture-to-input latency" },
      { value: "21", label: "hand landmarks tracked" },
      { value: "30+", label: "FPS webcam pipeline" },
      { value: "0", label: "extra hardware needed" },
    ],
    sections: [
      {
        id: "overview",
        number: "01",
        title: "Overview",
        paragraphs: [
          "Virtual Steering transforms any standard laptop or USB webcam into a responsive racing wheel controller. By tracking both hands in real time, it maps steering angle, throttle, and braking directly to OS-level keyboard and controller inputs.",
          "Players can hold their hands in the air as if gripping an invisible steering wheel and immediately drive in racing games—no dedicated sim-racing hardware, drivers, or specialized sensors required.",
          "The project explores how lightweight computer vision pipelines can replace physical peripherals when latency, stability, and ergonomics are tuned carefully.",
        ],
      },
      {
        id: "problem",
        number: "02",
        title: "The problem",
        paragraphs: [
          "Physical force-feedback steering wheels and pedal sets are expensive, take up significant desk space, and aren't practical for casual players or students on laptops.",
          "On the other hand, playing racing games with standard arrow keys or WASD feels rigid and unnatural—digital key presses are purely binary (full lock or nothing), making smooth cornering and micro-adjustments frustrating.",
        ],
      },
      {
        id: "goals",
        number: "03",
        title: "Goals",
        paragraphs: [
          "Deliver smooth, low-latency, and predictable steering control from an ordinary 720p/1080p webcam.",
        ],
        bullets: [
          "Stable two-hand landmark detection that holds up under varied room lighting.",
          "Dead-zone and smoothing filters to eliminate micro-jitter while preserving snappy turn-in.",
          "Intuitive, fatigue-free gesture mapping for accelerate, brake/reverse, and nitro boost.",
          "Minimal CPU overhead so the host racing game runs smoothly alongside the vision script.",
        ],
      },
      {
        id: "what-i-built",
        number: "04",
        title: "What I built",
        paragraphs: [
          "I built a real-time Python computer vision pipeline combining OpenCV for frame capture and HUD rendering, Google MediaPipe Hands for 21-point skeletal landmark tracking per hand, and low-level input emulation to drive racing titles seamlessly.",
          "To make setup effortless, the application renders a live translucent steering wheel overlay directly on the webcam preview, showing exact tilt angle, active throttle/brake states, and tracking confidence in real time.",
        ],
        bullets: [
          "Two-hand virtual wheel geometry calculator with configurable sensitivity curves.",
          "Gesture classifier for open-palm vs. closed-fist throttle and braking controls.",
          "Non-blocking key-press state manager that avoids OS key-repeat stutter.",
        ],
      },
      {
        id: "how-it-works",
        number: "05",
        title: "How it works",
        paragraphs: [
          "Each incoming webcam frame is flipped horizontally for natural mirror-like feedback, converted from BGR to RGB, and passed through MediaPipe's hand landmark model. When both hands are detected, the pipeline extracts the wrist and index-MCP coordinates of the left and right hands.",
          "From the vector connecting both hands, it computes the steering angle relative to the horizontal axis. Angles within a small center dead-zone keep the car driving straight, while tilting left or right beyond the threshold triggers proportional steering pulses or directional holds.",
          "Simultaneously, finger-curl ratios on each hand determine whether the player is accelerating, coasting, or braking, updating the OS input state only when transitions occur.",
        ],
      },
      {
        id: "challenges",
        number: "06",
        title: "Engineering challenges",
        paragraphs: [
          "Raw landmark coordinates from a webcam naturally fluctuate by a few pixels frame-to-frame, which translates into twitchy steering if fed directly into a game. Applying an exponential moving average (EMA) filter paired with a tunable center dead-zone eliminated jitter without introducing sluggish input lag.",
          "Another subtle challenge was brief single-frame tracking dropouts during fast turns. I added a short state-hold grace window so momentary occlusion doesn't abruptly snap the steering wheel back to center mid-corner.",
        ],
      },
      {
        id: "tech-stack",
        number: "07",
        title: "Tech stack",
        paragraphs: [
          "Engineered in Python using lightweight, battle-tested computer vision and OS input-simulation libraries for maximum compatibility.",
        ],
        tags: ["Python", "OpenCV", "MediaPipe", "Computer Vision", "PyAutoGUI", "NumPy"],
      },
      {
        id: "design",
        number: "08",
        title: "Design",
        paragraphs: [
          "A clean, high-contrast HUD draws the virtual steering ring, live angle readout, and pedal indicators directly over the camera feed. Players can verify hand placement and calibrate their neutral posture in under five seconds before alt-tabbing into their game.",
        ],
      },
    ],
  },
  shreeji: {
    slug: "shreeji",
    eyebrow: "CASE STUDY · CLIENT PROJECT · 2025",
    title: "Shreeji",
    tagline:
      "A full-stack e-commerce clothing website built for a client, featuring product discovery, wishlist, shopping cart, Razorpay payment integration, order management, and an admin dashboard.",
    media: {
      type: "image",
      src: "/images/shreeji.webp",
      alt: "Shreeji e-commerce clothing website interface",
    },
    metrics: [
      { value: "100%", label: "custom MERN storefront" },
      { value: "Razorpay", label: "verified payment flow" },
      { value: "2", label: "portals (store + admin)" },
      { value: "End-to-End", label: "order lifecycle tracking" },
    ],
    sections: [
      {
        id: "overview",
        number: "01",
        title: "Overview",
        paragraphs: [
          "Shreeji is a production full-stack e-commerce platform built for a clothing retail client. It combines a fast, mobile-first shopping storefront with a dedicated back-office admin dashboard for managing inventory, pricing, and order fulfillment.",
          "Rather than relying on rigid templates or recurring SaaS subscriptions, the entire storefront, checkout pipeline, and admin tooling were custom-built to match the client's brand identity and operational workflow.",
        ],
      },
      {
        id: "problem",
        number: "02",
        title: "The problem",
        paragraphs: [
          "The client was managing customer orders manually through social media DMs and spreadsheets, which led to frequent stock mismatches, slow checkout replies, and difficulty tracking payment statuses.",
          "They needed a dependable online storefront with native Indian payment gateway support (UPI, cards, netbanking), variant-level size/stock control, and a simple admin panel they could operate without technical help.",
        ],
      },
      {
        id: "goals",
        number: "03",
        title: "Goals",
        paragraphs: [
          "Deliver a trustworthy, friction-free shopping experience for customers and a zero-headache management portal for the business owner.",
        ],
        bullets: [
          "Fast category browsing, size/price filtering, and persistent cart & wishlist state.",
          "Secure, server-verified Razorpay checkout supporting UPI, cards, and wallets.",
          "Self-serve admin dashboard to add products, update stock, and advance order statuses.",
          "Mobile-first responsiveness, as over 80% of target shoppers browse on phones.",
        ],
      },
      {
        id: "what-i-built",
        number: "04",
        title: "What I built",
        paragraphs: [
          "I architected and built both the React + Tailwind CSS storefront and the Node.js/Express REST API backed by MongoDB. On the customer side, users can browse curated collections, inspect product galleries, save favorites to their wishlist, and track placed orders.",
          "On the admin side, I built a role-protected dashboard with CRUD product management, variant inventory tracking, sales summaries, and one-click order status updates (Processing, Shipped, Delivered).",
        ],
        bullets: [
          "JWT-based authentication with protected customer and admin routes.",
          "Razorpay order creation and HMAC-SHA256 signature verification.",
          "Optimistic cart and wishlist updates synced with backend persistence.",
        ],
      },
      {
        id: "how-it-works",
        number: "05",
        title: "How it works",
        paragraphs: [
          "When a shopper proceeds to checkout, the backend validates item availability and calculates the authoritative order total from MongoDB before creating a Razorpay order ID. The client opens the Razorpay modal, and upon payment completion, sends the payment ID and signature back to the server.",
          "The Express API verifies the cryptographic signature using the Razorpay secret key, marks the order as paid, decrements variant stock atomically, and surfaces the new order immediately in the admin dashboard.",
        ],
      },
      {
        id: "challenges",
        number: "06",
        title: "Engineering challenges",
        paragraphs: [
          "Never trusting client-supplied prices or quantities was critical. All cart totals, discounts, and stock checks are recomputed strictly on the server prior to payment initiation, preventing tampering or overselling low-stock sizes.",
          "Handling interrupted checkouts (where a user closes the payment modal mid-way) also required clean idempotency so abandoned attempts never lock inventory or create duplicate paid orders.",
        ],
      },
      {
        id: "tech-stack",
        number: "07",
        title: "Tech stack",
        paragraphs: [
          "Built on the MERN stack with Tailwind CSS for rapid, consistent UI styling and Razorpay for payments.",
        ],
        tags: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "Razorpay", "JWT"],
      },
      {
        id: "design",
        number: "08",
        title: "Design",
        paragraphs: [
          "Clean editorial product cards, generous whitespace, and clear size/price hierarchy keep the focus on the apparel photography. Checkout steps are kept compact and predictable so mobile shoppers can go from product page to confirmation in under a minute.",
        ],
      },
    ],
  },
  "studymate-ai": {
    slug: "studymate-ai",
    eyebrow: "CASE STUDY · AI / RAG WORKSPACE · 2025",
    title: "StudyMate AI",
    tagline:
      "A local AI-powered study assistant that helps students chat with PDFs, summarize study materials, and get context-aware answers with page-level citations.",
    media: {
      type: "image",
      src: "/images/studymate-ai.webp",
      alt: "StudyMate AI local RAG study assistant interface",
    },
    metrics: [
      { value: "100%", label: "local & private inference" },
      { value: "RAG", label: "page-level PDF citations" },
      { value: "FastAPI", label: "async Python backend" },
      { value: "0", label: "cloud API token costs" },
    ],
    sections: [
      {
        id: "overview",
        number: "01",
        title: "Overview",
        paragraphs: [
          "StudyMate AI is a local-first AI study workspace built for students who want to query textbooks, lecture slides, and research papers without uploading private course materials to third-party cloud APIs or paying recurring token fees.",
          "Instead of generic chatbot responses, every answer is grounded in retrieved passages from the student's own PDFs and accompanied by exact page-level citations so concepts can be verified in seconds.",
        ],
      },
      {
        id: "problem",
        number: "02",
        title: "The problem",
        paragraphs: [
          "General-purpose AI chatbots frequently hallucinate technical definitions, mix up syllabus conventions, and offer no direct link back to where a claim came from in a 400-page textbook.",
          "Meanwhile, commercial 'chat with PDF' web apps often restrict file sizes, charge monthly subscriptions, and require uploading proprietary university notes to external servers.",
        ],
      },
      {
        id: "goals",
        number: "03",
        title: "Goals",
        paragraphs: [
          "Combine local LLM privacy with fast, verifiable retrieval-augmented generation (RAG) tailored to academic workflows.",
        ],
        bullets: [
          "Run completely offline on consumer hardware using local Ollama models.",
          "Return exact page numbers and source snippets alongside every generated answer.",
          "Support multi-document workspaces and Google Classroom material integration.",
          "Stream responses token-by-token so the interface feels snappy even on local GPUs/CPUs.",
        ],
      },
      {
        id: "what-i-built",
        number: "04",
        title: "What I built",
        paragraphs: [
          "I built a Next.js and TypeScript study workspace paired with an asynchronous FastAPI backend. The backend handles PDF text extraction, metadata-preserving chunking, embedding generation, vector similarity search, and streaming inference via Ollama.",
          "The frontend provides document management, subject/course organization, streaming markdown responses with syntax highlighting, and interactive citation badges.",
        ],
        bullets: [
          "Custom PDF ingestion pipeline tagging every chunk with document ID and page number.",
          "Streaming SSE/fetch response handler for low-perceived-latency answers.",
          "Google Classroom integration to pull course handouts directly into study workspaces.",
        ],
      },
      {
        id: "how-it-works",
        number: "05",
        title: "How it works",
        paragraphs: [
          "When a student uploads a PDF, FastAPI extracts text page by page, splits it into overlapping semantic chunks, and computes vector embeddings stored alongside page metadata.",
          "When a question is asked, the query is embedded and matched against the vector index to retrieve the top-k most relevant passages. Those passages—along with their page numbers—are injected into a structured prompt sent to the local Ollama model, which streams back a grounded answer citing the exact pages used.",
        ],
      },
      {
        id: "challenges",
        number: "06",
        title: "Engineering challenges",
        paragraphs: [
          "Balancing chunk size and overlap was key: chunks that were too small severed multi-step derivations and code blocks, while overly large chunks diluted semantic similarity and crowded local model context windows.",
          "Tuning retrieval thresholds and adding a strict 'say you don't know if the context doesn't cover it' system instruction dramatically reduced hallucinations on out-of-syllabus questions.",
        ],
      },
      {
        id: "tech-stack",
        number: "07",
        title: "Tech stack",
        paragraphs: [
          "A full-stack TypeScript frontend paired with an async Python AI backend powered by local open-weight LLMs.",
        ],
        tags: ["Next.js", "TypeScript", "Python", "FastAPI", "Ollama", "RAG", "Vector Search"],
      },
      {
        id: "design",
        number: "08",
        title: "Design",
        paragraphs: [
          "A focused dark workspace keeps the document list, AI conversation, and source citations cleanly separated. Clicking or inspecting a citation lets students jump straight to the referenced page without losing their train of thought.",
        ],
      },
    ],
  },
  "virtual-bouquet": {
    slug: "virtual-bouquet",
    eyebrow: "CASE STUDY · WEB APP · 2025",
    title: "Virtual Bouquet",
    tagline:
      "An interactive online bouquet maker where users can design personalized flower arrangements, attach heartfelt greeting cards, and share their creations through a unique link.",
    visitUrl: "https://virtualbouquet.vercel.app/",
    media: {
      type: "image",
      src: "/images/virtual-bouquet.webp",
      alt: "Virtual Bouquet digital flower arrangement builder interface",
    },
    metrics: [
      { value: "1-Click", label: "shareable unique links" },
      { value: "Custom", label: "flower & note builder" },
      { value: "<1s", label: "instant link loading" },
      { value: "100%", label: "mobile & desktop friendly" },
    ],
    sections: [
      {
        id: "overview",
        number: "01",
        title: "Overview",
        paragraphs: [
          "Virtual Bouquet lets anyone craft a thoughtful digital flower arrangement, pair it with a custom handwritten-style greeting card, and send it to friends or loved ones through a single shareable link.",
          "Designed to feel warm and personal rather than transactional, it turns a quick message into a memorable interactive keepsake that opens smoothly on any phone or desktop browser.",
        ],
      },
      {
        id: "problem",
        number: "02",
        title: "The problem",
        paragraphs: [
          "Sending physical flowers across cities or time zones can be slow, expensive, and impractical for spontaneous gestures—while a plain text message or generic e-card often feels too fleeting for birthdays, thank-yous, or milestones.",
        ],
      },
      {
        id: "goals",
        number: "03",
        title: "Goals",
        paragraphs: [
          "Create a playful, tactile experience that feels personal both while composing the bouquet and when the recipient opens it.",
        ],
        bullets: [
          "Intuitive stem-picking and arrangement customization with live visual preview.",
          "Personalized greeting card with custom recipient name, message, and signature.",
          "Zero-friction shareable URLs that require no account or app download to open.",
        ],
      },
      {
        id: "what-i-built",
        number: "04",
        title: "What I built",
        paragraphs: [
          "Built with Next.js, TypeScript, and Tailwind CSS, featuring a step-by-step bouquet composer, live preview canvas, custom card editor, and a dedicated recipient reveal view.",
        ],
      },
      {
        id: "how-it-works",
        number: "05",
        title: "How it works",
        paragraphs: [
          "As users choose flower varieties, wrapping styles, and write their greeting card, the arrangement state is encoded cleanly into a shareable route. When the recipient opens the link, the app reconstructs the exact bouquet and presents it with a smooth reveal.",
        ],
      },
      {
        id: "challenges",
        number: "06",
        title: "Engineering challenges",
        paragraphs: [
          "Ensuring layered botanical illustrations scale proportionally and stay centered across narrow mobile screens and wide desktop viewports without clipping or overlapping text.",
        ],
      },
      {
        id: "tech-stack",
        number: "07",
        title: "Tech stack",
        paragraphs: [
          "Lightweight, fast Next.js deployment on Vercel with zero unnecessary bloat.",
        ],
        tags: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
      },
      {
        id: "design",
        number: "08",
        title: "Design",
        paragraphs: [
          "Warm, expressive typography paired with soft botanical tones makes the recipient view feel like unwrapping a real handwritten note.",
        ],
      },
    ],
  },
};

export function getProjectCaseStudy(slug: string): ProjectCaseStudy | undefined {
  return PROJECT_CASE_STUDIES[slug];
}

export function getAllCaseStudySlugs(): string[] {
  return Object.keys(PROJECT_CASE_STUDIES);
}
