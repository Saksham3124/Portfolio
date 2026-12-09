import {
  PERSONAL_INFO,
  EXPERIENCE,
  EDUCATION,
  FEATURED_PROJECTS,
  SUPPORTING_PROJECTS,
  SKILL_GROUPS,
  AREAS_OF_INTEREST,
  CERTIFICATIONS,
  ACHIEVEMENTS,
  Project,
  ExperienceItem,
  EducationItem,
  CredentialCategory,
  AchievementItem,
} from "@/data/portfolioData";

export interface AboutPillar {
  title: string;
  description: string;
  iconName: string; // "LineChart" | "ShieldCheck" | "Cpu" | "Database"
}

export interface AboutContent {
  pill: string;
  heading: string;
  subheading: string;
  narrativeParagraph1: string;
  narrativeParagraph2: string;
  pillars: AboutPillar[];
}

export interface TelemetryMetric {
  end: number;
  decimals: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sub: string;
}

export interface SectionHeaderContent {
  pill?: string;
  heading?: string;
  subheading?: string;
}

export interface ContactSectionContent {
  pill: string;
  heading: string;
  subheading: string;
  resumeCardTitle: string;
  resumeCardDescription: string;
  resumeButtonText: string;
}

export interface PortfolioContentData {
  personalInfo: typeof PERSONAL_INFO & {
    heroVideoUrl?: string;
    heroVideoEnabled?: boolean;
    heroSubtitle?: string;
  };
  about: AboutContent;
  telemetry: TelemetryMetric[];
  telemetrySection?: SectionHeaderContent;
  experience: ExperienceItem[];
  experienceSection?: SectionHeaderContent;
  education: EducationItem;
  educationList?: EducationItem[];
  educationSection?: SectionHeaderContent;
  featuredProjects: Project[];
  supportingProjects: Project[];
  featuredProjectsPill?: string;
  featuredProjectsHeading?: string;
  featuredProjectsSubtitle?: string;
  supportingProjectsHeading?: string;
  supportingProjectsSubtitle?: string;
  supportingProjectsButtonText?: string;
  skillGroups: typeof SKILL_GROUPS;
  skillsSection?: SectionHeaderContent;
  areasOfInterest: string[];
  areasOfInterestSubtitle?: string;
  certifications: CredentialCategory[];
  achievements: AchievementItem[];
  credentialsSection?: SectionHeaderContent;
  contactSection?: ContactSectionContent;
  updatedAt?: string;
}

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContentData = {
  personalInfo: {
    ...PERSONAL_INFO,
    heroVideoUrl: "/videos/hero-background.mp4",
    heroVideoEnabled: true,
  },
  about: {
    pill: "Analytical Foundation · Decision Focus",
    heading: "From Analytical Thinking to Practical Execution",
    subheading:
      "I combine structured analysis, statistical methods, and reliable data workflows to solve customer, risk, and data-quality problems and support better decisions.",
    narrativeParagraph1:
      "My academic and research experience has helped me develop a strong foundation in quantitative reasoning, research methodology, and structured problem-solving. I approach complex problems by breaking them down, examining the available evidence, and identifying meaningful patterns.",
    narrativeParagraph2:
      "I apply this approach to business and product problems across risk, operations, and data systems. I enjoy understanding business requirements, evaluating opportunities, and translating analytical findings into practical solutions.",
    pillars: [
      {
        title: "Product Thinking & Execution",
        description:
          "Problem framing, prioritisation, metrics definition, and delivery.",
        iconName: "LineChart",
      },
      {
        title: "Risk & Decision Science",
        description:
          "Risk modelling, anomaly detection, hypothesis testing, and validation.",
        iconName: "ShieldCheck",
      },
      {
        title: "Applied AI & Automation",
        description:
          "LLM APIs, structured AI outputs, and task-specific automation.",
        iconName: "Cpu",
      },
      {
        title: "Data Systems & Reliability",
        description:
          "SQL, data pipelines, validation, and analytics engineering.",
        iconName: "Database",
      },
    ],
  },
  telemetry: [
    {
      end: 50,
      decimals: 0,
      suffix: "K+",
      label: "Invoice Records",
      sub: "GST Forensic Audit",
    },
    {
      end: 2.6,
      decimals: 1,
      suffix: "M+",
      label: "Transactions",
      sub: "Customer Segmentation",
    },
    {
      end: 8.06,
      decimals: 2,
      prefix: "$",
      suffix: "M",
      label: "Sales Analyzed",
      sub: "Promotional Uplift",
    },
    {
      end: 10,
      decimals: 0,
      suffix: "K+",
      label: "E-Way Bill Records",
      sub: "Data Reliability Pipeline",
    },
  ],
  telemetrySection: {
    pill: "Evidence & Scale",
    heading: "Audited Portfolio Telemetry & Impact",
    subheading:
      "Real dataset scale analyzed across forensic invoice audit, regulatory data reliability pipelines, and multi-million transaction retail lakes.",
  },
  experience: EXPERIENCE,
  experienceSection: {
    pill: "Professional Experience",
    heading: "Research & Industry Experience",
    subheading:
      "Rigorous hands-on algorithmic problem solving, electromagnetic simulation, and quantitative research.",
  },
  education: EDUCATION,
  educationList: [EDUCATION],
  educationSection: {
    pill: "Academic Foundation",
    heading: "Education",
    subheading:
      "Quantitative grounding in mathematical analysis, systems thinking, and structured problem-solving.",
  },
  featuredProjects: FEATURED_PROJECTS,
  supportingProjects: SUPPORTING_PROJECTS,
  featuredProjectsPill: "Flagship Projects",
  featuredProjectsHeading: "Work & Flagship Projects",
  featuredProjectsSubtitle:
    "Selected projects where I have applied product thinking, AI workflows, and growth analytics to solve real-world business problems.",
  supportingProjectsHeading: "Supporting Analytical Projects",
  supportingProjectsSubtitle:
    "Additional data engineering, risk analytics, and secondary pipelines (GST Risk, E-Way Bill, Credit Risk, Rail Telemetry).",
  supportingProjectsButtonText:
    "Inspect Supporting Pipelines (GST Risk, E-Way Bill, Credit Risk, Rail Telemetry)",
  skillGroups: SKILL_GROUPS,
  skillsSection: {
    pill: "Technical Tooling",
    heading: "Skills & Capabilities",
    subheading:
      "Focused toolchain built around analytics, statistical modeling, data workflows, and decision support.",
  },
  areasOfInterest: AREAS_OF_INTEREST,
  areasOfInterestSubtitle:
    "Focus areas spanning product execution, analytical problem-solving, risk evaluation, and operational improvement.",
  certifications: CERTIFICATIONS,
  achievements: ACHIEVEMENTS,
  credentialsSection: {
    pill: "Verified Qualifications & Honors",
    heading: "Credentials & Achievements",
    subheading:
      "Selective industry credentials reinforcing cloud architectures, relational querying, and competitive engineering milestones.",
  },
  contactSection: {
    pill: "Get in Touch",
    heading: "Start a Conversation",
    subheading:
      "Open to analytics, risk, product, operations, and data-focused opportunities. Reach out directly or send a message.",
    resumeCardTitle: "Need an Official Résumé?",
    resumeCardDescription:
      "To provide tailored versions aligned with specific role requirements, resumes are shared directly upon verified request.",
    resumeButtonText: "Request Résumé Form",
  },
};
