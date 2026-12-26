/**
 * Central Portfolio Configuration — Inshal Azeem
 * --------------------------------------------------------------------------
 * Populated from Inshal Azeem Resume 2026.pdf.
 * Add your GitHub / LinkedIn URLs inside `profile.socials` anytime.
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: "Inshal Azeem",
    initials: "IA",
    role: "Data Scientist | Machine Learning, Computer Vision & GenAI",
    headline: "Applied ML across Computer Vision, OCR optimization, and RAG pipelines.",
    subheadline:
      "Detail-oriented Data Scientist with a strong foundation in machine learning, computer vision, statistical analysis, and business intelligence. Skilled in collecting, cleaning, and modeling structured and unstructured data to build end-to-end AI solutions and translate insights into business impact.",
    location: "India · Open to Entry-Level Data Scientist Roles",
    availability: "Seeking Entry-Level Data Scientist & Applied ML Roles",
    email: "inshalazeem84@gmail.com",
    phone: "+91 7982954770",
    resumeUrl: "./Inshal%20Azeem%20Resume%202026.pdf",
    socials: [
      { name: "Resume PDF", url: "./Inshal%20Azeem%20Resume%202026.pdf", handle: "2026 Edition", download: true },
      { name: "GitHub", url: "https://github.com/inshalazeem", handle: "@inshalazeem", download: false },
      { name: "Email", url: "mailto:inshalazeem84@gmail.com", handle: "inshalazeem84@gmail.com", download: false },
      { name: "Phone", url: "tel:+917982954770", handle: "+91 7982954770", download: false },
    ],
  },

  marqueeMetrics: [
    "95% VALIDATION mAP@0.50",
    "24 SWITCHGEAR CLASSES (YOLOv8 + FOCAL LOSS)",
    "75–85% MANUAL AUDIT REDUCTION",
    ">10% OPERATIONAL COST SAVINGS",
    "100% AUTOMATED QUIZ GRADING (RAG)",
    "RAILWAY WAGON OCR + GRAVEL DETECTION",
    "FASTAPI MULTI-TENANT RBAC",
    "CHROMADB + MULTIMODAL LLMs",
  ],

  impactMetrics: [
    {
      label: "Switchgear Validation mAP@0.50",
      numericValue: 95,
      prefix: "",
      suffix: "%",
      decimals: 0,
      delta: "24 industrial classes",
      detail: "YOLOv8 object detection pipeline trained with focal loss to resolve class imbalance.",
    },
    {
      label: "Audit Effort Reduction",
      numericValue: 85,
      prefix: "Up to ",
      suffix: "%",
      decimals: 0,
      delta: "75–85% time saved",
      detail: "Automated warehouse component identification and counting inside a containerized Streamlit app.",
    },
    {
      label: "Quiz Grading Automation",
      numericValue: 100,
      prefix: "",
      suffix: "%",
      decimals: 0,
      delta: "MCQ + subjective",
      detail: "Lumina RAG assessment platform grading student responses against uploaded answer keys.",
    },
    {
      label: "Operational Cost Savings",
      numericValue: 10,
      prefix: ">",
      suffix: "%",
      decimals: 0,
      delta: "Zero miscounts",
      detail: "Delivered by eliminating switchgear component misclassifications during warehouse audits.",
    },
  ],

  pipelineStages: [
    {
      step: "01",
      title: "Dataset Annotation & Auditing",
      tag: "Ground-Truth QA",
      tools: "Python · NumPy · Pandas · Data Preprocessing",
      summary:
        "Annotate and audit raw domain datasets—such as railway wagon imagery and warehouse component photos—to guarantee clean ground-truth labels before training.",
    },
    {
      step: "02",
      title: "Image & Document Conditioning",
      tag: "OCR & Embeddings",
      tools: "OCR Preprocessing · ChromaDB · MySQL",
      summary:
        "Apply targeted image preprocessing and post-processing for crisp wagon ID OCR, or index syllabus documents into dense ChromaDB vector embeddings.",
    },
    {
      step: "03",
      title: "Model Training & Loss Engineering",
      tag: "CV & GenAI",
      tools: "YOLOv8 · Focal Loss · Scikit-Learn · Multimodal LLMs",
      summary:
        "Fine-tune object detectors with focal loss for imbalanced industrial classes, train gravel residue detectors, and ground LLM outputs via dense retrieval.",
    },
    {
      step: "04",
      title: "Full-Stack Serving & RBAC",
      tag: "Production APIs",
      tools: "FastAPI · Streamlit · Multi-Tenant RBAC · AWS / Azure",
      summary:
        "Containerize inference behind FastAPI and Streamlit interfaces with Role-Based Access Control, automated video frame extraction, and inspection workflows.",
    },
    {
      step: "05",
      title: "KPI Dashboards & Flagging",
      tag: "Decision Support",
      tools: "Power BI · Excel · Teacher & Rail Dashboards",
      summary:
        "Surface real-time computer vision detections, maintenance inspection flags, and student assessment analytics in role-tailored monitoring dashboards.",
    },
  ],

  heroTelemetry: {
    modelName: "yolov8_switchgear_24cls",
    status: "95% mAP@0.50",
    metricOneLabel: "mAP@0.50",
    metricOneValue: "95%",
    metricTwoLabel: "CLASSES",
    metricTwoValue: "24",
    metricThreeLabel: "SAVINGS",
    metricThreeValue: ">10%",
    // Illustrative precision-recall envelope reflecting 95% mAP@0.50 performance
    rocPoints: [
      [0.0, 0.99],
      [0.15, 0.98],
      [0.3, 0.97],
      [0.45, 0.96],
      [0.6, 0.95],
      [0.75, 0.93],
      [0.88, 0.90],
      [0.95, 0.85],
    ],
  },

  projectCategories: [
    "All",
    "Computer Vision",
    "GenAI & RAG",
    "Full-Stack ML",
    "Mobile & Web Apps",
  ],

  projects: [
    {
      id: "invoflow-app",
      title: "Invoflow — Cross-Platform GST Invoicing & Inventory Mobile App",
      category: "Mobile & Web Apps",
      year: "2026 · Interactive Demo",
      featured: true,
      metricBadge: "Live React 19 + Capacitor 9 Android APK",
      summary:
        "Built a cross-platform web app and native Android APK unifying mobile-first GST billing (CGST/SGST/IGST, HSN codes, discounts), real-time inventory alerts, customer payment ledgers, and branded Tax Invoice PDF export/sharing—running live in the phone simulator.",
      problem:
        "Small retailers and wholesalers managing stock, GST billing, and customer credit across disconnected notebooks and desktop tools faced slow invoicing, stock mismatches, and manual WhatsApp bill sharing.",
      approach: [
        "Built a cross-platform web app and native Android APK unifying mobile-first GST billing (CGST/SGST/IGST, HSN codes, discounts), real-time inventory alerts, and customer payment ledgers.",
        "Implemented branded Tax Invoice PDF export & WhatsApp sharing (jsPDF) with 5 print themes, digital signatures, 5 mobile UI themes, and a Normal/Dark app icon switcher.",
        "Engineered a Node.js + Express 5 + SQLite backend paired with offline IndexedDB/localStorage sync and a custom Capacitor 9 Java Android print/share plugin, tested with Vitest.",
      ],
      dataset: "Live Browser Sandbox · Pre-seeded Products, Customers & GST Invoices (Private GitHub repo: inshalazeem/invoflow)",
      stack: ["React 19", "TypeScript", "Tailwind CSS v4", "Node.js", "Express 5", "SQLite", "jsPDF", "Capacitor 9", "Vite 8", "Vitest"],
      outcomes: [
        { label: "Live Interactive App", value: "Try Phone UI", detail: "Full working app embedded in the Mobile Simulator" },
        { label: "Print & UI Themes", value: "5 + 5", detail: "5 PDF invoice themes & 5 mobile app themes" },
        { label: "Native & Offline", value: "Capacitor 9", detail: "Android APK + offline localStorage/IndexedDB sync" },
      ],
      architectureSteps: [
        "Mobile GST Builder",
        "Stock & Ledger Engine",
        "SQLite / Offline Sync",
        "jsPDF & Android APK",
      ],
      links: {
        demo: "#mobile-showcase",
        standalone: "./invoflow-app/index.html",
        resume: "./Inshal%20Azeem%20Resume%202026.pdf",
      },
    },
    {
      id: "lumina-rag",
      title: "Lumina — AI-Powered Educational & Assessment Platform",
      category: "GenAI & RAG",
      year: "2026",
      featured: true,
      metricBadge: "100% Automated Quiz & Subjective Grading",
      summary:
        "Architected a RAG and multimodal LLM platform using ChromaDB vector embeddings, FastAPI, and multi-tenant RBAC to automate subjective/objective grading against answer keys and provide syllabus-grounded tutoring.",
      problem:
        "Educational institutions struggled to scale personalized student query support while educators spent excessive hours manually grading subjective papers and quizzes.",
      approach: [
        "Architected a Retrieval-Augmented Generation (RAG) and multimodal LLM pipeline using ChromaDB dense vector embeddings to ground tutoring in curriculum syllabi and eliminate hallucinations.",
        "Engineered a FastAPI backend supporting multi-tenant Role-Based Access Control (RBAC) for students and educators.",
        "Automated 100% of subjective and objective quiz grading against answer keys alongside real-time teacher monitoring dashboards for early student intervention.",
      ],
      dataset: "Curriculum syllabi, multimodal study materials & answer-key rubrics in ChromaDB",
      stack: ["RAG", "Multimodal LLMs", "ChromaDB", "FastAPI", "Multi-Tenant RBAC", "Python"],
      outcomes: [
        { label: "Quiz & Subjective Grading", value: "100% Auto", detail: "Automated both objective and subjective evaluations" },
        { label: "Hallucination Mitigation", value: "Dense RAG", detail: "Eliminated hallucinations via ChromaDB retrieval" },
        { label: "Teacher Dashboards", value: "Real-Time", detail: "Multi-tenant RBAC & early student intervention" },
      ],
      architectureSteps: [
        "Syllabus & Answer Keys",
        "ChromaDB Vector Index",
        "Multimodal RAG Engine",
        "FastAPI RBAC + Dashboards",
      ],
      links: {
        resume: "./Inshal%20Azeem%20Resume%202026.pdf",
      },
    },
    {
      id: "aispry-railway-cv",
      title: "Railway Wagon Gravel Detection, OCR & Inspection Portal",
      category: "Full-Stack ML",
      year: "2026 · AiSPRY",
      featured: false,
      metricBadge: "CV + OCR + RBAC Inspection Portal",
      summary:
        "Production internship system at AiSPRY combining railway wagon dataset auditing, gravel residue detection, wagon ID OCR enhancement, and a full-stack RBAC monitoring web portal.",
      problem:
        "Railway maintenance teams lacked automated tools to inspect wagon video/images for leftover gravel buildup and reliably transcribe wagon identification numbers under real-world lighting.",
      approach: [
        "Annotated and audited railway wagon image datasets to ensure high-quality ground-truth labels for computer vision training and validation.",
        "Trained and fine-tuned a gravel residue detection model to accurately identify gravel buildup inside railway wagons.",
        "Improved Optical Character Recognition (OCR) model accuracy on railway wagon IDs through targeted preprocessing and post-processing methods.",
        "Built a full-stack web portal with a landing page and Role-Based Access Control (RBAC), enabling railway officials to upload data for frame extraction, monitor KPI dashboards, inspect real-time computer vision detections, and flag wagons for inspection.",
      ],
      dataset: "Railway wagon imagery & inspection video streams · Ground-truth audited labels",
      stack: ["Python", "Computer Vision", "OCR", "Image Preprocessing", "RBAC Web Portal", "KPI Dashboards"],
      outcomes: [
        { label: "Wagon Residue Model", value: "Fine-Tuned CV", detail: "Detects gravel buildup inside railway wagons" },
        { label: "Wagon ID Transcription", value: "OCR Tuned", detail: "Targeted image pre- & post-processing" },
        { label: "Inspection Portal", value: "End-to-End", detail: "Frame extraction, RBAC & maintenance flagging" },
      ],
      architectureSteps: [
        "Data / Video Upload",
        "Frame Extraction",
        "Gravel CV + Wagon ID OCR",
        "RBAC KPI & Flagging Portal",
      ],
      links: {
        resume: "./Inshal%20Azeem%20Resume%202026.pdf",
      },
    },
    {
      id: "switchgear-cv",
      title: "Computer Vision-Powered Switchgear Component Recognition",
      category: "Computer Vision",
      year: "2026",
      featured: false,
      metricBadge: "95% mAP@0.50 · 75–85% Less Audit Effort",
      summary:
        "End-to-end YOLOv8 object detection pipeline that automatically identifies, classifies, and counts 24 electrical switchgear components from warehouse imagery inside a containerized Streamlit app.",
      problem:
        "Manual inventory audits across 24 visually similar electrical switchgear components were time-consuming and prone to misclassifications, inflating warehouse operating costs.",
      approach: [
        "Built an end-to-end YOLOv8 object detection pipeline covering 24 industrial switchgear classes from raw warehouse imagery.",
        "Applied Focal Loss during training to handle severe class imbalance across rare and frequent component categories.",
        "Containerized inference inside an interactive Streamlit application for automated counting and inventory inspection.",
      ],
      dataset: "Raw warehouse imagery · 24 electrical switchgear component classes",
      stack: ["Python", "YOLOv8", "Focal Loss", "Streamlit", "Computer Vision"],
      outcomes: [
        { label: "Validation mAP@0.50", value: "95%", detail: "Across all 24 industrial switchgear classes" },
        { label: "Manual Audit Reduction", value: "75–85%", detail: "Automated detection and component counting" },
        { label: "Operational Cost Savings", value: ">10%", detail: "Eliminated component misclassifications" },
      ],
      architectureSteps: [
        "Warehouse Image Input",
        "YOLOv8 + Focal Loss",
        "24-Class Component Count",
        "Containerized Streamlit UI",
      ],
      links: {
        resume: "./Inshal%20Azeem%20Resume%202026.pdf",
      },
    },
  ],

  /**
   * Illustrative Computer Vision Confidence Threshold Explorer
   * Demonstrates precision/recall and inspection-cost tradeoffs relevant to
   * Switchgear Component Detection & Railway Wagon Gravel Residue Inspection.
   */
  labScenarios: [
    {
      id: "switchgear",
      name: "Switchgear Detection Confidence (Illustrative)",
      subtitle: "Demonstrative CV Operating-Point Simulation · N = 1,000 Component Crops",
      positiveLabel: "Defect / Target",
      negativeLabel: "Background",
      tpValue: 180,
      fpValue: -180,
      fnValue: -120,
      defaultThreshold: 0.50,
      auc: 0.950,
      description:
        "Illustrative simulation showing how adjusting a YOLOv8 confidence threshold balances manual re-check overhead (False Positives) against missed component misclassifications (False Negatives).",
      curve: [
        { t: 0.10, tp: 194, fp: 392, fn: 6, tn: 408 },
        { t: 0.15, tp: 191, fp: 318, fn: 9, tn: 482 },
        { t: 0.20, tp: 186, fp: 249, fn: 14, tn: 551 },
        { t: 0.25, tp: 180, fp: 189, fn: 20, tn: 611 },
        { t: 0.30, tp: 173, fp: 142, fn: 27, tn: 658 },
        { t: 0.35, tp: 165, fp: 103, fn: 35, tn: 697 },
        { t: 0.40, tp: 156, fp: 74, fn: 44, tn: 726 },
        { t: 0.45, tp: 145, fp: 53, fn: 55, tn: 747 },
        { t: 0.50, tp: 132, fp: 37, fn: 68, tn: 763 },
        { t: 0.55, tp: 118, fp: 26, fn: 82, tn: 774 },
        { t: 0.60, tp: 103, fp: 18, fn: 97, tn: 782 },
        { t: 0.65, tp: 87, fp: 12, fn: 113, tn: 788 },
        { t: 0.70, tp: 71, fp: 8, fn: 129, tn: 792 },
        { t: 0.75, tp: 55, fp: 5, fn: 145, tn: 795 },
        { t: 0.80, tp: 39, fp: 3, fn: 161, tn: 797 },
        { t: 0.85, tp: 24, fp: 2, fn: 176, tn: 798 },
        { t: 0.90, tp: 12, fp: 1, fn: 188, tn: 799 },
      ],
      topSignals: [
        { name: "YOLOv8 + Focal Loss Class Margin", weight: 0.32 },
        { name: "Bounding Box IoU Stability", weight: 0.24 },
        { name: "Multi-Scale Terminal Geometry", weight: 0.19 },
        { name: "Lighting & Contrast Normalization", weight: 0.14 },
        { name: "Occlusion Aspect Ratio", weight: 0.11 },
      ],
    },
    {
      id: "wagon",
      name: "Wagon Gravel Flagging Cutoff (Illustrative)",
      subtitle: "Demonstrative Maintenance Alerting Simulation · N = 2,000 Wagon Frames",
      positiveLabel: "Residue Flag",
      negativeLabel: "Clean Wagon",
      tpValue: 150,
      fpValue: -150,
      fnValue: -110,
      defaultThreshold: 0.50,
      auc: 0.935,
      description:
        "Illustrative simulation modeling how confidence cutoffs trade off false maintenance inspections (False Positives) against undetected gravel residue inside wagons (False Negatives).",
      curve: [
        { t: 0.10, tp: 118, fp: 510, fn: 2, tn: 1370 },
        { t: 0.15, tp: 116, fp: 382, fn: 4, tn: 1498 },
        { t: 0.20, tp: 114, fp: 286, fn: 6, tn: 1594 },
        { t: 0.25, tp: 111, fp: 204, fn: 9, tn: 1676 },
        { t: 0.30, tp: 108, fp: 148, fn: 12, tn: 1732 },
        { t: 0.35, tp: 105, fp: 104, fn: 15, tn: 1776 },
        { t: 0.40, tp: 101, fp: 73, fn: 19, tn: 1807 },
        { t: 0.45, tp: 96, fp: 51, fn: 24, tn: 1829 },
        { t: 0.50, tp: 91, fp: 34, fn: 29, tn: 1846 },
        { t: 0.55, tp: 85, fp: 22, fn: 35, tn: 1858 },
        { t: 0.60, tp: 78, fp: 15, fn: 42, tn: 1865 },
        { t: 0.65, tp: 70, fp: 10, fn: 50, tn: 1870 },
        { t: 0.70, tp: 61, fp: 7, fn: 59, tn: 1873 },
        { t: 0.75, tp: 50, fp: 4, fn: 70, tn: 1876 },
        { t: 0.80, tp: 39, fp: 3, fn: 81, tn: 1877 },
        { t: 0.85, tp: 28, fp: 2, fn: 92, tn: 1878 },
        { t: 0.90, tp: 16, fp: 1, fn: 104, tn: 1879 },
      ],
      topSignals: [
        { name: "Wagon Floor Texture Variance", weight: 0.31 },
        { name: "Frame Extraction Sharpness Score", weight: 0.23 },
        { name: "Shadow & Illumination Masking", weight: 0.19 },
        { name: "OCR Number Region Alignment", weight: 0.16 },
        { name: "Multi-Frame Temporal Consistency", weight: 0.11 },
      ],
    },
  ],

  skills: [
    {
      domain: "Data Science & Machine Learning",
      summary: "Predictive modeling, statistical analysis, and dataset preprocessing in Python.",
      focus: "Core Modeling",
      tags: ["Python", "NumPy", "Pandas", "Scikit-Learn", "Machine Learning", "Statistical Analysis", "Data Preprocessing"],
    },
    {
      domain: "Computer Vision & OCR Systems",
      summary: "Object detection, class-imbalance focal loss tuning, dataset auditing, and OCR enhancement.",
      focus: "Visual Intelligence",
      tags: ["YOLOv8", "Focal Loss", "Computer Vision", "OCR Optimization", "Image Preprocessing", "Frame Extraction"],
    },
    {
      domain: "Generative AI & RAG Pipelines",
      summary: "Syllabus-grounded multimodal retrieval, dense vector search, and hallucination mitigation.",
      focus: "Applied GenAI",
      tags: ["Generative AI", "Multimodal LLMs", "RAG Pipelines", "Vector Databases", "ChromaDB", "Automated Grading"],
    },
    {
      domain: "Databases, BI & Cloud Engineering",
      summary: "Full-stack AI web backends with RBAC, interactive dashboards, and cloud tooling.",
      focus: "Deployment & BI",
      tags: ["MySQL", "FastAPI", "Streamlit", "Power BI", "Microsoft Excel", "Git", "AWS", "Azure", "RBAC"],
    },
  ],

  experience: [
    {
      role: "Data Scientist Intern",
      company: "AiSPRY",
      period: "August 2026 – November 2026",
      location: "India",
      highlights: [
        "Annotated and audited railway wagon image datasets to ensure high-quality ground-truth labels for computer vision training and validation.",
        "Trained and fine-tuned a gravel residue detection model to accurately identify gravel buildup inside railway wagons.",
        "Improved Optical Character Recognition (OCR) model accuracy on railway wagon IDs through targeted preprocessing and post-processing methods.",
        "Built a full-stack web portal with a landing page and Role-Based Access Control (RBAC), enabling railway officials to upload data for frame extraction, monitor KPI dashboards, inspect real-time computer vision detections, and flag wagons for inspection.",
      ],
    },
  ],

  education: [
    {
      degree: "Bachelor of Business Administration (BBA)",
      school: "Mewar Institute of Management, Ghaziabad",
      year: "2022 – 2025",
      focus: "Business & analytical foundations bridging quantitative modeling with operational ROI.",
    },
    {
      degree: "Class XII (Commerce)",
      school: "ACC SBV, CBSE, Delhi",
      year: "2021 – 2022",
      focus: "Senior Secondary Education · Commerce & Mathematics Track.",
    },
  ],

  certifications: [
    {
      title: "Professional Data Science",
      issuer: "360DigiTMG",
      category: "Data Science",
      url: "./DATA%20SCIENCE.pdf",
      fileName: "DATA SCIENCE.pdf",
      credentialNo: "360DTMGIN54203",
      issuedDate: "March 5, 2026",
    },
    {
      title: "Python",
      issuer: "360DigiTMG",
      category: "Programming & DS",
      url: "./PYTHON.pdf",
      fileName: "PYTHON.pdf",
      credentialNo: "360DTMGIN49031",
      issuedDate: "November 20, 2025",
    },
    {
      title: "MySQL",
      issuer: "360DigiTMG",
      category: "Databases",
      url: "./SQL.pdf",
      fileName: "SQL.pdf",
      credentialNo: "360DTMGIN49881",
      issuedDate: "December 19, 2025",
    },
    { title: "Power BI", issuer: "360DigiTMG", category: "Business Intelligence" },
    { title: "Digital Marketing", issuer: "Newtons Learning", category: "Analytics & Growth" },
    { title: "Personality Development", issuer: "Mewar Institute of Management", category: "Communication" },
  ],

  languages: [
    { name: "English", level: "Fluent" },
    { name: "Hindi", level: "Fluent" },
    { name: "Urdu", level: "Basic" },
    { name: "Arabic", level: "Conversational" },
  ],
};
