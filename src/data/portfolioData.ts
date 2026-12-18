export interface ProjectPreviewItem {
  id: string;
  label: string;
  src: string;
  alt?: string;
  description?: string;
}

export interface ProjectPreviewConfig {
  type: "static" | "gif" | "video" | "carousel" | "none";
  src?: string;
  alt?: string;
  isExpandable?: boolean;
  views?: ProjectPreviewItem[];
}

export interface Project {
 date?:string;shortTitle?:string;cover?:string;backgroundColor?:string;media?:{kind:string,src:string,caption:string,alt:string,focusX:number,focusY:number,crop:number}[];
  id: string;
  title: string;
  category: "Risk Analytics" | "Fraud & Anomaly Detection" | "Customer & Promotional Analytics" | "Data Engineering · Data Reliability" | string;
  targetRoleRelevance: string[];
  tagline: string;
  description: string;
  architectureHighlights: string[];
  metrics: { label: string; value: string }[];
  tags: string[];
  githubUrl?: string;
  tableauUrl?: string;
  liveUrl?: string;
  featured?: boolean;
  preview?: ProjectPreviewConfig;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  program: string;
  period: string;
  location: string;
  type: string;
  summary: string;
  researchAreas: {
    id: string;
    title: string;
    highlight: string;
    description: string;
  }[];
  outcomes: {
    value: string;
    label: string;
    sub: string;
  }[];
  highlights: string[];
  tags: string[];
  certificates?: CertificateDocItem[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  location: string;
  framing: string;
  coursework: string[];
  focusAreas?: { title: string; desc: string }[];
}

export interface CertificateDocItem {
  label: string;
  url: string;
  thumbnail?: string;
  alt?: string;
  issueDate?: string;
  hoverPreview?: boolean;
}

export interface CredentialItem {
  name: string;
  issuer: string;
  credentialType?: string;
  year: string;
  issueDate?: string;
  expirationDate?: string;
  credentialId?: string;
  verifyUrl?: string;
  documentUrl?: string;
  thumbnail?: string;
  alt?: string;
  primaryAction?: "auto" | "verify" | "document" | string;
  documents?: CertificateDocItem[];
  hoverPreview?: boolean;
  showOnHomepage?: boolean;
  showOnAbout?: boolean;
  status?: "published" | "draft" | string;
  highlight?: string;
}

export interface CredentialCategory {
  category: string;
  items: CredentialItem[];
}

export interface LeadershipPosition {
  id: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  responsibilities?: string[];
  outcomesList?: string[];
  tags?: string[];
  photos?: { src: string; alt?: string; caption?: string; focusX?: number; focusY?: number; crop?: number }[];
  certificates?: CertificateDocItem[];
  highlighted?: boolean;
}

export interface LeadershipItem {
  id: string;
  committee: string;
  institution: string;
  duration: string;
  description?: string;
  positions: LeadershipPosition[];
  tags: string[];
  photos?: { src: string; alt?: string; caption?: string; focusX?: number; focusY?: number; crop?: number }[];
  certificates?: CertificateDocItem[];
  links?: { label: string; url: string }[];
}

export interface AchievementItem {
  id: string;
  title: string;
  context: string;
  year: string;
  badge: string;
  description: string;
  impactMetrics?: string;
}

export interface HeroVideoPreset {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
}

export const HERO_VIDEO_PRESETS: HeroVideoPreset[] = [
  {
    id: "topography",
    title: "Topological Surface Mesh (Default)",
    url: "/videos/hero-background.mp4",
    description: "Mathematical 3D contour terrain with ambient dimensional depth.",
    category: "Analytics & Modeling",
  },
  {
    id: "forensic-nodes",
    title: "Forensic Node Network",
    url: "/videos/hero-forensic-nodes.mp4",
    description: "Interconnected data nodes, anomaly clusters, and dynamic relational vectors.",
    category: "Risk & Fraud Anomaly",
  },
  {
    id: "telemetry-streams",
    title: "Telemetry Pipeline Streams",
    url: "/videos/hero-telemetry-streams.mp4",
    description: "High-throughput parallel data rails with glowing packet pulses.",
    category: "Data Pipelines & Engineering",
  },
  {
    id: "coordinate-radar",
    title: "Radar & Coordinate Grid Sweep",
    url: "/videos/hero-coordinate-radar.mp4",
    description: "Engineering azimuth rings, crosshair telemetry, and sweeping radar phosphor.",
    category: "Signals & Telemetry",
  },
  {
    id: "particles-drift",
    title: "Constellation Particles Drift",
    url: "/videos/hero-particles-drift.mp4",
    description: "Deep ambient floating particles and subtle clustering dynamics.",
    category: "Customer Insights & Clustering",
  },
];

export const PERSONAL_INFO = {
  name: "Kumar Saksham",
  roleTitle: "PRODUCT · GROWTH · STRATEGY · ANALYTICS",
  heroHeadline: "Bridging User Needs, Business Goals, and Smart Execution.",
  heroRotatingHeadlines: [
    "Bridging User Needs, Business Goals, and Smart Execution.",
    "Turning Complex Data into Clear, Defensible Decisions.",
    "Turning Ambiguous Problems into Simple, Scalable Solutions.",
  ],
  heroSubtitle:
    "I combine user empathy, structured problem-solving, and data analysis to uncover opportunities, build practical solutions, and drive measurable growth.",
  heroSupporting:
    "I combine user empathy, structured problem-solving, and data analysis to uncover opportunities, build practical solutions, and drive measurable growth.",
  heroVideoEnabled: true,
  heroVideoUrl: "/videos/hero-background.mp4",
  coreNarrative:
    "I sit at the intersection of product thinking, business analytics, and fast execution. With hands-on experience diagnosing operational bottlenecks, analyzing customer behavior, and shipping practical digital tools, I focus on turning ambiguous user and business problems into clear, scalable outcomes.",
  contact: {
    phone: "+91 9166552458",
    email: "kumarsaksham560@gmail.com",
    linkedin: "https://www.linkedin.com/in/kumarsaksham/",
    github: "https://github.com/Saksham3124",
    location: "India",
  },
  keyMetrics: [
    { label: "Planning Efficiency", value: "+18%", detail: "BA Internship Operations" },
    { label: "SaaS Tools Audited", value: "100+", detail: "AI & MCP Readiness" },
    { label: "Transactions Analyzed", value: "2.6M+", detail: "Customer & Promo Strategy" },
    { label: "Live Tools Shipped", value: "4+", detail: "0 to Production Builds" },
  ],
};

export const IMPACT_METRICS = [
  { value: "+18%", label: "Planning Efficiency", sub: "BA Internship Operations" },
  { value: "100+", label: "SaaS Tools Audited", sub: "AI & MCP Readiness" },
  { value: "2.6M+", label: "Transactions Analyzed", sub: "Customer & Promo Strategy" },
  { value: "4+", label: "Live Tools Shipped", sub: "0 to Production Builds" },
];

export const HERO_METRICS = IMPACT_METRICS;

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "sun-shine-automation-2026",
    role: "Business Analyst Intern",
    organization: "Sun Shine Automation India Ltd",
    program: "Business Analysis & Operations",
    period: "Jan 2026 – June 2026",
    location: "Jaipur, India",
    type: "Industry Internship",
    summary:
      "Analyzed historical B2B order data, seasonal demand patterns, and after-sales service records using Excel, SQL, and Python. Identified recurring client requirements to support demand forecasting, proactive production planning, and maintenance scheduling, contributing to improved planning efficiency and engineering resource utilization.",
    researchAreas: [
      {
        id: "demand-forecasting",
        title: "DEMAND FORECASTING & TREND ANALYSIS",
        highlight: "B2B Order Data & Trends",
        description:
          "Analyzed historical B2B order data and seasonal demand trends using Excel and SQL to identify recurring purchasing patterns and anticipate future client requirements.",
      },
      {
        id: "production-planning",
        title: "PRODUCTION PLANNING OPTIMIZATION",
        highlight: "~18% Efficiency Gain",
        description:
          "Leveraged historical order patterns to anticipate repeat orders and align production schedules with projected client demand, contributing to an approximately 18% improvement in production planning efficiency.",
      },
      {
        id: "resource-planning",
        title: "AFTER-SALES SERVICE & RESOURCE PLANNING",
        highlight: "Workforce Utilization",
        description:
          "Analyzed historical maintenance and service requirements to anticipate after-sales demand, enabling better engineer scheduling and workforce utilization.",
      },
    ],
    outcomes: [
      {
        value: "18%",
        label: "Planning Efficiency Improvement",
        sub: "Historical Order Analysis",
      },
      {
        value: "3",
        label: "Analytical Tools Used",
        sub: "Excel, SQL & Python",
      },
      {
        value: "2",
        label: "Operational Areas Analyzed",
        sub: "Production & After-Sales Service",
      },
    ],
    highlights: [
      "Applied Excel, SQL, and Python to analyze historical order data and identify recurring B2B purchasing patterns.",
      "Supported proactive production scheduling through demand forecasting, contributing to an approximately 18% improvement in production planning efficiency.",
      "Used historical maintenance trends to anticipate service requirements and improve engineering resource allocation.",
    ],
    tags: [
      "Microsoft Excel",
      "SQL",
      "Python",
      "Historical Data Analysis",
      "Trend Analysis",
      "Demand Forecasting",
      "Production Planning",
      "Workforce Planning",
    ],
  },
  {
    id: "lnmiit-lusip-2025",
    role: "Summer Research Intern",
    organization: "The LNM Institute of Information Technology (LNMIIT)",
    program: "LUSIP 2025 Research Fellowship",
    period: "May 2025 – July 2025",
    location: "Jaipur, India",
    type: "Research Internship",
    summary:
      "Investigated 3D chipless RFID structures through electromagnetic simulation, MATLAB-based data processing, and experimental validation, focusing on improving tag performance and extracting reliable resonant signatures.",
    researchAreas: [
      {
        id: "data-processing",
        title: "DATA PROCESSING",
        highlight: "20K+ RFID signatures",
        description:
          "Processed 20K+ RFID signatures through a modular MATLAB workflow, converting simulation outputs into structured data for analysis.",
      },
      {
        id: "configuration-analysis",
        title: "CONFIGURATION ANALYSIS",
        highlight: "4 resonator configurations",
        description:
          "Compared four resonator configurations and multiple feed variations to identify patterns associated with improved chipless RFID performance.",
      },
      {
        id: "validation",
        title: "VALIDATION",
        highlight: "Simulation vs Experimental",
        description:
          "Cross-checked experimental results against simulation outputs, investigated discrepancies, and refined a reproducible analytical workflow.",
      },
    ],
    outcomes: [
      {
        value: "20K+",
        label: "RFID Signatures Processed",
        sub: "Converted simulation outputs into structured datasets",
      },
      {
        value: "66% → 80%",
        label: "Tag Utilization Efficiency",
        sub: "Measured technical performance improvement",
      },
      {
        value: "4",
        label: "Resonator Configurations",
        sub: "Multi-geometry analysis across feed variations",
      },
    ],
    highlights: [
      "Engineered a modular MATLAB data-processing workflow to automate processing and analysis of 20K+ RFID signatures.",
      "Analyzed simulation data across four resonator configurations and multiple feed variations to identify optimal tag performance.",
      "Cross-checked experimental results against simulation outputs, investigating discrepancies to document a reproducible workflow.",
      "Contributed to measured research improvement in tag utilization efficiency from 66% to 80%.",
    ],
    tags: [
      "CST Studio Suite",
      "MATLAB",
      "Electromagnetics",
      "Optimization Algorithms",
      "Signal Processing",
      "Quantitative R&D",
      "Systems Modeling",
    ],
  },
];

export const EDUCATION: EducationItem = {
  degree: "B.Tech in Electronics and Communication Engineering",
  institution: "Birla Institute of Technology (BIT), Mesra",
  period: "2022 – 2026",
  location: "Ranchi, Jharkhand, India",
  framing:
    "Developed a foundation in quantitative reasoning, mathematical analysis, and structured problem-solving, with experience applying analytical methods to complex technical problems.",
  coursework: [
    "Probability & Stochastic Processes",
    "Mathematical Modeling & Optimization",
    "Statistical Analysis",
    "Systems Thinking",
    "Research & Experimental Validation",
  ],
  focusAreas: [
    {
      title: "Quantitative Reasoning",
      desc: "Applying mathematical and statistical thinking to evaluate problems and interpret results.",
    },
    {
      title: "Analytical Problem-Solving",
      desc: "Breaking complex problems into structured steps and evaluating possible solutions.",
    },
    {
      title: "Research & Validation",
      desc: "Testing assumptions, comparing results, and investigating discrepancies to improve analytical reliability.",
    },
  ],
};

// FEATURED FLAGSHIP PROJECTS (EQUAL VISUAL WEIGHT)
export const FEATURED_PROJECTS: Project[] = [
  {
    id: "propflow",
    title: "PropFlow: AI B2B Proposal & Negotiation Workflow",
    category: "AI Workflow & Product",
    targetRoleRelevance: ["Claude MCP", "Product Management", "AI Generalist"],
    tagline:
      "End-to-end proposal scoping and client revision workflow integrated with Claude Desktop via Model Context Protocol (MCP)",
    description:
      "Built a full-stack B2B proposal workflow that turns unstructured client discovery notes into scope-accurate proposals and gives clients an interactive Request Changes negotiation flow to finalize deliverables without email back-and-forth.",
    architectureHighlights: [
      "Eliminated manual proposal drafting by structuring raw discovery call notes into clear scope, deliverables, and pricing tables via Claude MCP.",
      "Designed an interactive Request Changes flow allowing clients to review sections, request revisions, and track scope updates in one place.",
      "Architected the Supabase backend schema and shipped the live web application on Vercel for instant browser access.",
    ],
    metrics: [
      { label: "End-to-End Build", value: "0 → Live" },
      { label: "Native Integration", value: "Claude MCP" },
      { label: "Client Negotiation", value: "Multi-Round" },
    ],
    tags: ["Product Design", "Claude MCP", "Next.js", "Supabase", "AI Workflows"],
    githubUrl: "https://github.com/Saksham3124/propflow",
    liveUrl: "https://propflow-chi-pink.vercel.app/",
    featured: true,
    preview: {
      type: "carousel",
      isExpandable: true,
      views: [
        {
          id: "discovery",
          label: "Discovery Notes",
          src: "",
          alt: "PropFlow Discovery Notes Ingestion UI Preview",
          description: "Raw unstructured client discovery call notes with extracted scope tags",
        },
        {
          id: "proposal",
          label: "Generated Proposal",
          src: "",
          alt: "PropFlow Generated B2B Proposal UI Preview",
          description: "Structured B2B proposal deliverables, timeline, and pricing synced via Claude MCP",
        },
        {
          id: "changes",
          label: "Request Changes",
          src: "",
          alt: "PropFlow Request Changes Client Negotiation UI Preview",
          description: "Interactive client negotiation view showing section comments and revision status",
        },
      ],
    },
  },
  {
    id: "composio-app-research",
    title: "100-App API & MCP Readiness Explorer",
    category: "AI Product Ops",
    targetRoleRelevance: ["Ecosystem Research", "AI Generalist", "Product Ops"],
    tagline:
      "Automated research pipeline and interactive web explorer auditing 100 SaaS tools across auth, API surface, and MCP buildability",
    description:
      "Built an automated AI Product Ops pipeline and searchable web explorer to evaluate 100 developer and SaaS platforms, helping product and AI teams scope integration complexity and spot authentication blockers in seconds.",
    architectureHighlights: [
      "Defined a standardized product evaluation rubric scoring authentication complexity, API surface coverage, and MCP integration feasibility.",
      "Automated documentation extraction and structured classification using Python and LLM workflows to eliminate hours of manual research.",
      "Shipped an interactive, filterable web explorer on Vercel so builders can compare integration readiness across tools immediately.",
    ],
    metrics: [
      { label: "Audited & Scored", value: "100 Apps" },
      { label: "Auth, API, MCP", value: "3 Dimensions" },
      { label: "Zero-Setup Filter", value: "Live Explorer" },
    ],
    tags: ["Product Ops", "Python", "LLM Pipelines", "API Analysis", "MCP"],
    githubUrl: "https://github.com/Saksham3124/composio-app-research",
    liveUrl: "https://composio-app-research-theta.vercel.app/",
    featured: true,
    preview: {
      type: "carousel",
      isExpandable: true,
      views: [
        {
          id: "matrix",
          label: "Ecosystem Matrix",
          src: "",
          alt: "100-App Ecosystem Matrix UI Preview",
          description: "Searchable table of SaaS apps with Auth Type and MCP Readiness badges",
        },
        {
          id: "filters",
          label: "Auth & API Filters",
          src: "",
          alt: "100-App Auth and API Filters UI Preview",
          description: "Filtered view isolating OAuth 2.0 + Webhook-supported tools with buildability scores",
        },
        {
          id: "detail",
          label: "MCP Audit Detail",
          src: "",
          alt: "100-App Single-App MCP Audit Detail UI Preview",
          description: "Single-app breakdown card showing endpoint coverage, auth blockers, and integration notes",
        },
      ],
    },
  },
  {
    id: "payment-status-recovery",
    title: "Payment Status Recovery",
    category: "Product Management · Fintech",
    targetRoleRelevance: ["Payment Reliability", "Product Management", "Fintech"],
    tagline: "UPI Transaction Uncertainty Engine",
    description:
      "Designed a fintech prototype that resolves uncertain UPI payment outcomes using deterministic, evidence-based recovery logic. The system evaluates synthetic payment evidence across the remitter bank, payment switch, and beneficiary bank to distinguish confirmed failures from unresolved transactions and prevent unsafe duplicate retries.",
    architectureHighlights: [
      "Designed an evidence-based UPI recovery state machine with explicit retry-safety rules to prevent duplicate debits during uncertain payment states.",
      "Mapped multi-party transaction telemetry across remitter, switch, and beneficiary banks into clear user-facing resolution statuses.",
      "Built structured support and investigation workflows validated across 88 automated edge-case scenarios.",
    ],
    metrics: [
      { label: "Synthetic Cases", value: "13" },
      { label: "Banking Telemetry", value: "4-Party" },
      { label: "Automated Tests", value: "88" },
    ],
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Vitest"],
    githubUrl: "https://github.com/Saksham3124/payment-status-recovery",
    liveUrl: "https://payment-status-recovery.vercel.app",
    featured: true,
    preview: {
      type: "gif",
      src: "/Payment%20Status%20Recovery%20Walkthrough.gif",
      alt: "Payment Status Recovery Walkthrough Interface Animation",
      isExpandable: true,
    },
  },
  {
    id: "dunnhumby-promotional-analytics",
    title: "Promotional Opportunity & Customer Segmentation Analysis",
    category: "Customer & Product Analytics",
    targetRoleRelevance: ["Customer Analytics", "Product Analytics", "Decision Support"],
    tagline: "Customer segmentation, basket affinity, and household promotional opportunity scoring in Power BI",
    description:
      "Analyzed 2.6M+ transactions across 2,500 households representing $8.06M in sales to understand customer behavior and identify promotional opportunities.",
    architectureHighlights: [
      "Built a household-level scoring framework combining purchase frequency, category affinity, and discount sensitivity to guide targeted promotions.",
      "Segmented high-potential buyer cohorts across product categories while controlling for household size differences.",
      "Surfaced actionable campaign targeting rules in Power BI to reduce blanket discounting and improve promotional ROI.",
    ],
    metrics: [
      { label: "Transactions", value: "2.6M+" },
      { label: "Households", value: "2,500" },
      { label: "Sales Analyzed", value: "$8.06M" },
    ],
    tags: ["Python", "SQL", "PostgreSQL", "AWS S3", "AWS Athena", "Power BI"],
    githubUrl: "https://github.com/Saksham3124/dunnhumby-customer-promotional-opportunity",
    featured: true,
    preview: {
      type: "carousel",
      isExpandable: true,
      views: [
        {
          id: "overview",
          label: "Overview",
          src: "/projects/customer-segmentation-overview.png",
          alt: "Dunnhumby Customer Segmentation, Executive Overview Dashboard",
          description: "Executive Overview Dashboard (Household sales, department volume, campaign reach)",
        },
        {
          id: "segmentation",
          label: "Customer Segmentation",
          src: "/projects/customer-segmentation-segmentation.png",
          alt: "Dunnhumby Customer Segmentation, Category & Segment Insights Dashboard",
          description: "Category & Household Segment Insights (Demographics, income brackets, basket sizes)",
        },
        {
          id: "promotional",
          label: "Promotions",
          src: "/projects/customer-segmentation-promotional.png",
          alt: "Dunnhumby Customer Segmentation, Promotional Opportunity & Affinity Diagnostic",
          description: "Promotional Opportunity Diagnostic (High-affinity uncampaigned households, lift models)",
        },
      ],
    },
  },
];

// SUPPORTING PROJECTS (Accessible via secondary view for deep dive)
export const SUPPORTING_PROJECTS: Project[] = [
  {
    id: "gst-anomaly-detection",
    title: "GST Invoice Anomaly Detection & Vendor Risk Scoring",
    category: "Risk Analytics & AI",
    targetRoleRelevance: ["Risk Analytics", "AI Narratives", "Tableau"],
    tagline: "Four-layer forensic framework (Detect → Score → Explain) with statistical anomaly detection and Gemini AI narratives in Tableau",
    description:
      "Four-layer forensic audit framework (Detect → Score → Explain) analyzing 50K+ GST invoices across 210 vendors using statistical anomaly detection, deterministic risk scoring, and Gemini AI narratives.",
    architectureHighlights: [
      "Engineered a four-layer risk architecture (Detect → Score → Explain) combining deterministic rule validation with Z-Score and IQR statistical anomaly detection.",
      "Formulated deterministic vendor risk scoring across four signals (anomaly frequency, deviation magnitude, validation failures, recency), flagging 7,500+ invoices and 32 HIGH-risk vendors.",
      "Integrated Gemini API to generate evidence-grounded vendor risk narratives from deterministic risk signals, without modifying risk scores or risk tiers.",
      "Constructed an interactive drill-down Tableau forensic dashboard connecting 32 AI narratives with audit-recoverable tax capital.",
    ],
    metrics: [
      { label: "Invoices Audited", value: "50K+" },
      { label: "High-Risk Vendors", value: "32" },
      { label: "AI Narratives", value: "32" },
    ],
    tags: ["Python", "SQL", "PostgreSQL", "Gemini API", "Tableau", "Risk Scoring"],
    githubUrl: "https://github.com/Saksham3124/gst-invoice-anomaly-detection",
    tableauUrl: "https://public.tableau.com/app/profile/kumar.saksham2703/viz/GST__/Dashboard1",
    featured: false,
    preview: {
      type: "static",
      src: "/projects/gst-invoice-anomaly-dashboard.png",
      alt: "GST Invoice Anomaly Detection Forensic Tableau Dashboard",
      isExpandable: true,
    },
  },
  {
    id: "ewaybill-data-reliability",
    title: "E-Way Bill Data Reliability Pipeline",
    category: "Data Quality & Reliability",
    targetRoleRelevance: ["Data Quality", "Statistical Testing", "Airflow"],
    tagline: "Automated reliability validation, KS and PSI statistical analysis, and Airflow PASS/FAIL gate for regulatory datasets",
    description:
      "Automated validation and cross-table reconciliation pipeline evaluating 10,089 E-Way Bill records with KS/PSI drift detection, Airflow PASS/FAIL gates, and 125 automated tests.",
    architectureHighlights: [
      "Built multi-layer reliability validation and cross-table reconciliation for 10,089 regulatory records across FY2022-23 and FY2023-24.",
      "Conducted Kolmogorov-Smirnov (KS) tests and Population Stability Index (PSI) year-over-year statistical analysis generating 204 statistical results.",
      "Designed an automated Airflow PASS/FAIL reliability gate blocking unvalidated data from promotion to trusted PostgreSQL storage.",
      "Verified failure handling through 7 controlled corruption scenarios and 125 tests, blocking missing records, duplicates, invalid values, structural defects, and an INR 500 Cr alteration.",
    ],
    metrics: [
      { label: "Trusted Records", value: "10,089" },
      { label: "Statistical Results", value: "204" },
      { label: "Corruption Scenarios", value: "7" },
      { label: "Automated Tests", value: "125" },
    ],
    tags: [
      "Python",
      "SQL",
      "PostgreSQL",
      "Apache Airflow",
      "Docker",
      "SciPy",
      "Streamlit",
    ],
    githubUrl: "https://github.com/Saksham3124/ewaybill-data-reliability-pipeline",
    featured: false,
    preview: {
      type: "static",
      src: "/projects/ewaybill-architecture-pipeline.jpg",
      alt: "E-Way Bill Data Reliability Pipeline Architecture Diagram",
      isExpandable: true,
    },
  },
  {
    id: "credit-risk-analytics",
    title: "Credit Risk Analytics & Default Prediction",
    category: "Risk Analytics",
    targetRoleRelevance: ["Risk Analytics", "Risk Analyst", "Data Science Analyst", "Decision Support"],
    tagline: "Comprehensive loan portfolio risk stratification on 307K+ applicants with AI narrative layer",
    description:
      "End-to-end credit risk analysis pipeline auditing 307,511 loan applicants. Leveraged PostgreSQL and Python to perform demographic and credit bureau correlation modeling, isolating default indicators and debt-to-income default thresholds visualized in an executive Tableau dashboard.",
    architectureHighlights: [
      "Audited 307,511 real-world loan applications across multi-table relational PostgreSQL schema",
      "Modeled delinquency probability tiers across borrower age brackets, credit history, and income ratios",
      "Evaluated default distribution patterns identifying an 8.07% overall portfolio default rate",
      "Designed dynamic Tableau executive dashboard with scenario filtering and portfolio stress testing",
    ],
    metrics: [
      { label: "Applicants", value: "307,511" },
      { label: "Default Rate", value: "8.07%" },
      { label: "Risk Indicators", value: "18+ Features" },
    ],
    tags: ["Python", "SQL", "PostgreSQL", "Tableau", "Pandas", "Credit Risk Modeling", "EDA"],
    githubUrl: "https://github.com/Saksham3124/credit-risk-analytics",
    tableauUrl:
      "https://public.tableau.com/app/profile/kumar.saksham2703/viz/CreditRiskAnalysis_17802306468670/CreditRiskAnalyticsDashboard?publish=yes",
  },
  {
    id: "rail-delay-pipeline",
    title: "Automated Rail Delay Operation Monitoring Pipeline",
    category: "Risk Analytics",
    targetRoleRelevance: ["Automation", "Data Pipelines", "Scheduled Processing", "Data Engineering"],
    tagline: "Real-time railway delay simulation, APScheduler orchestration, dual PostgreSQL + CSV storage & Power BI",
    description:
      "Simulates live railway operations telemetry, applies automated risk classification, and continuously ingests data into dual storage (PostgreSQL and CSV archives) with Power BI monitoring.",
    architectureHighlights: [
      "Automated batch orchestration using Python APScheduler and SQLAlchemy ORM",
      "Dual-sink storage architecture: transactional PostgreSQL + immutable CSV backup files",
      "Operational Power BI dashboard with punctuality KPIs and delay heatmaps",
    ],
    metrics: [
      { label: "Scheduling", value: "APScheduler" },
      { label: "Storage", value: "Postgres + CSV" },
      { label: "BI Platform", value: "Power BI" },
    ],
    tags: ["Python", "APScheduler", "PostgreSQL", "Power BI", "SQLAlchemy"],
    githubUrl: "https://github.com/Saksham3124/Automated-Rail-Delay-Operation-Monitoring-Pipeline",
  },
  {
    id: "spending-analytics-forecasting",
    title: "Financial Analytics & Budget Forecasting",
    category: "Customer & Promotional Analytics",
    targetRoleRelevance: ["Financial Analysis", "Analytical Reasoning", "Reporting"],
    tagline: "ML-powered financial analytics system with Naive Bayes classification & Django backend",
    description:
      "Operational expense analytics and budget pacing system featuring automated transaction classification, burn rate forecasting, and interactive Chart.js visualization.",
    architectureHighlights: [
      "Django backend with relational PostgreSQL schema and secure session handling",
      "Trained Scikit-Learn Naive Bayes model for automatic transaction categorization",
      "Forecasted month-end burn rate and budget variances",
    ],
    metrics: [
      { label: "Backend", value: "Django + Postgres" },
      { label: "ML Model", value: "Naive Bayes" },
      { label: "Visualization", value: "Chart.js" },
    ],
    tags: ["Python", "Django", "PostgreSQL", "Scikit-Learn", "Financial Modeling"],
    githubUrl: "https://github.com/Saksham3124/Spending-Analytics-Forecasting",
  },
  {
    id: "olist-delivery-analysis",
    title: "Olist E-Commerce Logistics & Delivery Risk Analysis",
    category: "Risk Analytics",
    targetRoleRelevance: ["Logistics Risk", "Operations Analytics", "Data Quality"],
    tagline: "Geographic delivery failure & seller SLA compliance audit on 100K+ Brazilian orders in Tableau",
    description:
      "SQL forensic audit of 100K+ orders from Olist identifying carrier latency hot-spots and seller fulfillment delays visualized in Tableau.",
    architectureHighlights: [
      "PostgreSQL aggregation isolating delivery lead time variances against estimates",
      "Geographic dispute hot-spots mapped across Brazilian territories",
      "Interactive Tableau dashboard tracking seller SLA breach frequency",
    ],
    metrics: [
      { label: "Orders Analyzed", value: "100,000+" },
      { label: "Audited Metrics", value: "Freight & Delivery SLA" },
      { label: "Dashboard", value: "Tableau Public" },
    ],
    tags: ["SQL", "PostgreSQL", "Tableau", "Logistics Analytics"],
    githubUrl: "https://github.com/Saksham3124/olist-ecommerce-delivery-analysis",
    tableauUrl:
      "https://public.tableau.com/app/profile/kumar.saksham2703/viz/OlistDeliveryPerformanceAnalysis_17789432992130/OlistDeliverryAnalysis?publish=yes",
  },
];

export const SKILL_GROUPS = [
  {
    name: "Product & Growth",
    description: "User discovery, structured scoping, go-to-market research, and funnel optimization",
    skills: [
      "User Discovery",
      "PRD & Spec Writing",
      "GTM & Positioning",
      "Competitive Research",
      "Workflow Design",
      "Funnel & Cohort Analysis",
    ],
  },
  {
    name: "AI Workflows & Prototyping",
    description: "LLM pipelines, MCP integrations, API orchestration, and 0-to-1 tool building",
    skills: [
      "Claude & Gemini",
      "Model Context Protocol (MCP)",
      "LLM APIs",
      "Prompt Engineering",
      "REST APIs",
      "Supabase",
      "Vercel",
    ],
  },
  {
    name: "Data & Product Analytics",
    description: "Quantitative querying, customer segmentation, and decision-support modeling",
    skills: [
      "SQL",
      "Python",
      "PostgreSQL",
      "Pandas & NumPy",
      "Statistical Analysis",
      "EDA",
    ],
  },
  {
    name: "BI, Reporting & Tools",
    description: "Executive dashboards, operational reporting, version control, and creative execution",
    skills: [
      "Power BI",
      "Tableau",
      "MS Excel",
      "Git & GitHub",
      "Streamlit",
      "Canva",
    ],
  },
];

export const AREAS_OF_INTEREST = [
  "Product Strategy & Execution",
  "AI-Native Workflows & Tooling",
  "Growth & Product Marketing",
  "Business & Operational Analysis",
  "Data-Driven Decision Making",
  "0-to-1 Prototyping",
];

export const CERTIFICATIONS: CredentialCategory[] = [
  {
    category: "Data & Cloud",
    items: [
      {
        name: "AWS Cloud Practitioner Essentials",
        issuer: "Amazon Web Services (AWS)",
        credentialType: "Course Completion Certificate",
        year: "2026",
        issueDate: "June 9, 2026",
        documentUrl: "/certificates/aws-cloud-practitioner-essentials.pdf",
        thumbnail: "/certificates/aws-cloud-practitioner-essentials.webp",
        alt: "AWS Training & Certification completion certificate for AWS Cloud Practitioner Essentials awarded to Kumar Saksham on June 9, 2026",
        primaryAction: "document",
        hoverPreview: true,
        highlight: "Completed AWS Cloud Practitioner Essentials training covering cloud concepts, security, core AWS services, pricing, and cloud architecture fundamentals.",
      },
      {
        name: "Fundamentals of Analytics on AWS (Part 1 & 2)",
        issuer: "Amazon Web Services (AWS)",
        credentialType: "Course Completion Certificate",
        year: "2026",
        issueDate: "Part 1: June 14, 2026 · Part 2: September 11, 2026",
        thumbnail: "/certificates/aws-analytics-fundamentals-part-1.webp",
        alt: "AWS Training & Certification completion certificates for Fundamentals of Analytics on AWS Part 1 and Part 2",
        primaryAction: "document",
        documents: [
          {
            label: "Part 1",
            url: "/certificates/aws-analytics-fundamentals-part-1.pdf",
            thumbnail: "/certificates/aws-analytics-fundamentals-part-1.webp",
            alt: "AWS Training & Certification completion certificate for Fundamentals of Analytics on AWS Part 1 awarded to Kumar Saksham on June 14, 2026",
          },
          {
            label: "Part 2",
            url: "/certificates/aws-analytics-fundamentals-part-2.pdf",
            thumbnail: "/certificates/aws-analytics-fundamentals-part-2.webp",
            alt: "AWS Training & Certification completion certificate for Fundamentals of Analytics on AWS Part 2 awarded to Kumar Saksham on September 11, 2026",
          },
        ],
        hoverPreview: true,
        highlight: "Two-part AWS analytics training covering data lake architecture, data ingestion, processing, Amazon Athena querying, and analytics workflows.",
      },
    ],
  },
  {
    category: "Analytics",
    items: [
      {
        name: "SQL (Advanced)",
        issuer: "HackerRank",
        credentialType: "Skill Certification",
        year: "2026",
        issueDate: "March 27, 2026",
        credentialId: "3AB560BBCA68",
        verifyUrl: "https://www.hackerrank.com/certificates/3ab560bbca68",
        documentUrl: "/certificates/hackerrank-sql-advanced.pdf",
        thumbnail: "/certificates/hackerrank-sql-advanced.webp",
        alt: "HackerRank Certificate of Accomplishment for SQL (Advanced) earned by Kumar Saksham on March 27, 2026",
        primaryAction: "verify",
        hoverPreview: true,
        highlight: "HackerRank SQL (Advanced) skill certification covering query optimization, complex joins, window functions, and relational data modeling.",
      },
      {
        name: "Data Analytics Job Simulation",
        issuer: "Deloitte, via Forage",
        credentialType: "Job Simulation",
        year: "2025",
        issueDate: "July 31, 2025",
        credentialId: "3Zpd2p76gcf95QB2R",
        verifyUrl: "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_pBXvSDPYxDoFDKbnf_1753952744165_completion_certificate.pdf",
        documentUrl: "/certificates/deloitte-data-analytics-simulation.pdf",
        thumbnail: "/certificates/deloitte-data-analytics-simulation.webp",
        alt: "Deloitte Data Analytics Job Simulation certificate of completion issued by Forage to Kumar Saksham on July 31, 2025",
        primaryAction: "verify",
        hoverPreview: true,
        highlight: "Practical tasks in data analysis and forensic technology completed over May 2025 to July 2025.",
      },
    ],
  },
  {
    category: "Engineering & Electronics",
    items: [
      {
        name: "AI & Deep Learning in Healthcare Workshop",
        issuer: "Institution of Electronics and Telecommunication Engineers (IETE)",
        credentialType: "Workshop Certificate",
        year: "2023",
        issueDate: "2023",
        primaryAction: "auto",
        hoverPreview: true,
        highlight: "Neural network architectures, biomedical signal classification, and feature engineering (physical copy).",
      },
    ],
  },
];

export const LEADERSHIP: LeadershipItem[] = [
  {
    id: "bit-mesra-technical-committee",
    committee: "Technical Committee",
    institution: "Birla Institute of Technology, Mesra",
    duration: "2022–2025",
    description: "",
    positions: [
      {
        id: "volunteer-2022",
        role: "Volunteer",
        startDate: "2022",
        endDate: "2023",
        description:
          "Supported college event execution, assisted with logistics and collaborated with committee members on event coordination.",
        responsibilities: [],
        outcomesList: [],
        tags: [],
        photos: [],
        certificates: [],
        highlighted: false,
      },
      {
        id: "junior-coordinator-2023",
        role: "Junior Coordinator",
        startDate: "2023",
        endDate: "2024",
        description:
          "Took on greater responsibility for event planning, task allocation, resource coordination and team collaboration.",
        responsibilities: [],
        outcomesList: [],
        tags: [],
        photos: [],
        certificates: [],
        highlighted: false,
      },
      {
        id: "senior-coordinator-2024",
        role: "Senior Coordinator",
        startDate: "2024",
        endDate: "2025",
        description:
          "Oversaw event planning and execution, coordinated team responsibilities, managed stakeholder communication and streamlined event logistics.",
        responsibilities: [],
        outcomesList: [],
        tags: [],
        photos: [],
        certificates: [],
        highlighted: true,
      },
    ],
    tags: [
      "Leadership",
      "Team Management",
      "Stakeholder Management",
      "Cross-functional Collaboration",
      "Planning and Execution",
      "Ownership",
    ],
    photos: [],
    certificates: [],
    links: [],
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "sih-2023",
    title: "Smart India Hackathon (SIH) 2023: 7th Position",
    context: "Birla Institute of Technology (BIT), Mesra Internal Hackathon",
    year: "2023",
    badge: "Hackathon Finalist",
    description:
      "Secured 7th position out of dozens of competitive engineering teams at the BIT Mesra internal round of Smart India Hackathon 2023, presenting a hardware-software integrated solution evaluated on technical feasibility, operational viability, and measurable impact.",
    impactMetrics: "Top 7 out of 40+ engineering teams at BIT Mesra",
  },
];
