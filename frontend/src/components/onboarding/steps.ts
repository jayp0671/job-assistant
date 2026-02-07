export type JobSearchStatus =
  | "ACTIVELY_LOOKING"
  | "OPEN"
  | "NOT_LOOKING"
  | "CLOSED";

export type LeadershipPreference = "IC" | "MANAGER" | "NO_PREFERENCE";

export type UserProfile = {
  values: string[];
  roles: string[];
  specializations: string[];
  locations: string[];
  levels: string[];
  leadershipPreference: LeadershipPreference;
  companySizes: string[];
  industriesLike: string[];
  industriesAvoid: string[];
  skills: string[];
  skillsAvoid: string[];
  minSalaryUsd: number | null;
  jobSearchStatus: JobSearchStatus | null;
};

export const DEFAULT_PROFILE: UserProfile = {
  values: [],
  roles: [],
  specializations: [],
  locations: [],
  levels: [],
  leadershipPreference: "NO_PREFERENCE",
  companySizes: [],
  industriesLike: [],
  industriesAvoid: [],
  skills: [],
  skillsAvoid: [],
  minSalaryUsd: null,
  jobSearchStatus: null,
};

// --- options (inspired by the screenshot themes; tweak later) ---
export const VALUE_OPTIONS = [
  "High salary",
  "Learning & growth",
  "Work-life balance",
  "Remote flexibility",
  "Great team",
  "Impactful work",
  "Fast-paced",
  "Stability",
];

export const ROLE_OPTIONS = [
  "AI Engineer",
  "ML Engineer",
  "Data Scientist",
  "Backend Engineer",
  "Frontend Engineer",
  "Full-stack Engineer",
  "MLOps Engineer",
];

export const SPECIALIZATION_OPTIONS = [
  "LLMs / Agents",
  "NLP",
  "Computer Vision",
  "Recommendation Systems",
  "Data Engineering",
  "Platform / Infra",
];

export const LOCATION_OPTIONS = [
  "US - Remote",
  "Canada - Remote",
  "UK - Remote",
  "New York / NJ",
  "Toronto",
  "Vancouver",
  "Boston",
  "Seattle",
];

export const LEVEL_OPTIONS = [
  "Intern",
  "New Grad",
  "Junior",
  "Mid-level",
  "Senior",
  "Staff",
];

export const COMPANY_SIZE_OPTIONS = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1,000",
  "1,001-5,000",
  "5,001+",
];

export const INDUSTRY_OPTIONS = [
  "AI & Machine Learning",
  "FinTech",
  "Healthcare",
  "EdTech",
  "Consumer Apps",
  "E-commerce",
  "Cybersecurity",
  "Defense",
];

export const SKILL_OPTIONS = [
  "Python",
  "FastAPI",
  "Django",
  "SQL",
  "Postgres",
  "React",
  "Next.js",
  "TypeScript",
  "LLM Prompting",
  "RAG",
  "Docker",
  "AWS",
];

export const STATUS_OPTIONS: { key: JobSearchStatus; label: string }[] = [
  { key: "ACTIVELY_LOOKING", label: "Actively applying" },
  { key: "OPEN", label: "Open to opportunities" },
  { key: "NOT_LOOKING", label: "Not looking right now" },
  { key: "CLOSED", label: "Closed / offer accepted" },
];
