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
  LEADERSHIP,
  Project,
  ExperienceItem,
  EducationItem,
  CredentialCategory,
  AchievementItem,
  LeadershipItem,
} from "@/data/portfolioData";

export interface AboutPillar {
  title: string;
  description: string;
  iconName: string; // "Compass" | "Cpu" | "TrendingUp" | "Search" | "BarChart3" | "LineChart" | "ShieldCheck" | "Database"
}

export interface AboutContent {
  pill: string;
  heading: string;
  subheading: string;
  narrativeParagraph1: string;
  narrativeParagraph2: string;
  pillarsEyebrow?: string;
  pillarsHeading?: string;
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

export const CMS_SEED_VERSION = "2026-12-09-pm-growth-v3";

export interface PortfolioContentData {
  cmsSeedVersion?: string;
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
  leadership?: LeadershipItem[];
  credentialsSection?: SectionHeaderContent;
  contactSection?: ContactSectionContent;
  updatedAt?: string;
}

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContentData = {
  cmsSeedVersion: CMS_SEED_VERSION,
  personalInfo: {
    ...PERSONAL_INFO,
    heroVideoUrl: "/videos/hero-background.mp4",
    heroVideoEnabled: true,
  },
  about: {
    pill: "Product Mindset · Execution Focus",
    heading: "From Analytical Thinking to Practical Execution",
    subheading:
      "How I break down ambiguous business and user problems into clear hypotheses, fast prototypes, and measurable outcomes.",
    narrativeParagraph1:
      "My background in electronics engineering and business analytics trained me to break down messy operational and user problems into clear, testable hypotheses. Rather than stopping at analysis, I focus on understanding what actually blocks users or teams and building practical solutions around those bottlenecks.",
    narrativeParagraph2:
      "Today, I work across product discovery, AI-assisted workflows, and growth analytics, combining structured problem-solving with rapid prototyping to take ideas from raw notes to live, measurable tools.",
    pillarsEyebrow: "OPERATING FRAMEWORK",
    pillarsHeading: "How I Think & Build",
    pillars: [
      {
        title: "Discover & Frame",
        description:
          "Start with the user and operational bottleneck, talk to stakeholders, and narrow ambiguous problems into a clear, testable scope.",
        iconName: "Compass",
      },
      {
        title: "Prototype & Ship Fast",
        description:
          "Use AI workflows, APIs, and rapid prototyping tools to turn specs into working, live products in days instead of waiting for heavy engineering cycles.",
        iconName: "Cpu",
      },
      {
        title: "Measure & Iterate",
        description:
          "Track real usage, conversion, and operational metrics with SQL and analytics to validate impact and refine what ships next.",
        iconName: "TrendingUp",
      },
    ],
  },
  telemetry: [
    {
      end: 18,
      decimals: 0,
      prefix: "+",
      suffix: "%",
      label: "Planning Efficiency",
      sub: "BA Internship Operations",
    },
    {
      end: 100,
      decimals: 0,
      prefix: "",
      suffix: "+",
      label: "SaaS Tools Audited",
      sub: "AI & MCP Readiness",
    },
    {
      end: 2.6,
      decimals: 1,
      prefix: "",
      suffix: "M+",
      label: "Transactions Analyzed",
      sub: "Customer & Promo Strategy",
    },
    {
      end: 4,
      decimals: 0,
      prefix: "",
      suffix: "+",
      label: "Live Tools Shipped",
      sub: "0 to Production Builds",
    },
  ],
  telemetrySection: {
    pill: "Evidence & Scale",
    heading: "Audited Portfolio Telemetry & Impact",
    subheading:
      "Real operational scale and product impact across business workflows, AI ecosystem audits, and multi-million transaction retail datasets.",
  },
  experience: EXPERIENCE,
  experienceSection: {
    pill: "Professional Experience",
    heading: "Research & Industry Experience",
    subheading:
      "Hands-on experience across business operations analysis, demand forecasting, structured experimentation, and quantitative research.",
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
  supportingProjectsHeading: "Additional Projects & Builds",
  supportingProjectsSubtitle:
    "Selected product prototypes, operational systems, and analytics builds across domains.",
  supportingProjectsButtonText: "Explore Additional Projects",
  skillGroups: SKILL_GROUPS,
  skillsSection: {
    pill: "Capabilities & Stack",
    heading: "Skills & Capabilities",
    subheading:
      "Cross-functional toolkit spanning product execution, AI-native workflows, rapid prototyping, and growth analytics.",
  },
  areasOfInterest: AREAS_OF_INTEREST,
  areasOfInterestSubtitle:
    "Focus areas spanning product execution, analytical problem-solving, risk evaluation, and operational improvement.",
  certifications: CERTIFICATIONS,
  achievements: ACHIEVEMENTS,
  leadership: LEADERSHIP,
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
      "Open to product, growth, strategy, AI workflows, and analytics opportunities. Reach out directly or send a message.",
    resumeCardTitle: "Need an Official Résumé?",
    resumeCardDescription:
      "To provide tailored versions aligned with specific role requirements, resumes are shared directly upon verified request.",
    resumeButtonText: "Request Résumé Form",
  },
};
