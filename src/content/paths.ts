/**
 * Learning paths: ordered sequences of courses, foundation first.
 * Slugs must exist in `certifications` and have a lesson pack; the page hides any that don't.
 * A path is complete when every course certificate in it has been earned (pass mark set per course, 70%).
 */
export type PathLevel = "Foundation" | "Intermediate" | "Advanced";
export interface LearningPath {
  slug: string;
  title: string;
  role: string;
  summary: string;
  level: `${PathLevel} → ${PathLevel}` | PathLevel;
  competencies: string[];
  courses: string[];
}

export const PATHS: LearningPath[] = [
  { slug: "business-management", title: "Business Management", role: "New and aspiring managers",
    summary: "The working basics of running part of a business: customers, projects, numbers, people and operations.",
    level: "Foundation → Intermediate",
    competencies: ["Clear workplace communication", "Planning and running projects", "Working with business data", "Managing people day to day"],
    courses: ["business-english-for-the-workplace", "customer-service-excellence", "project-management-essentials", "excel-and-data-for-business", "people-management-fundamentals", "operations-excellence"] },
  { slug: "executive-leadership", title: "Executive Leadership", role: "Senior managers and directors",
    summary: "Lead teams through change, handle hard conversations, communicate at board level and decide under uncertainty.",
    level: "Intermediate → Advanced",
    competencies: ["Leading and developing teams", "Handling conflict and hard feedback", "Executive communication", "Leading change", "Structured decision-making"],
    courses: ["team-leadership-and-supervision", "difficult-conversations", "executive-communications", "change-management", "executive-decision-making"] },
  { slug: "finance-professional", title: "Finance Professional", role: "Finance and accounting staff",
    summary: "Work with numbers, report under IFRS, handle Angolan tax and payroll, control risk and build models.",
    level: "Foundation → Advanced",
    competencies: ["Spreadsheet analysis", "IFRS reporting", "Angolan tax and payroll", "Internal control and audit", "Financial modelling"],
    courses: ["excel-and-data-for-business", "ifrs-financial-reporting-essentials", "angola-taxation-and-payroll", "internal-audit-and-controls", "financial-modeling"] },
  { slug: "sales-professional", title: "Sales Professional", role: "Sales, key accounts and customer teams",
    summary: "From serving customers well to running a pipeline, managing key accounts and winning complex deals.",
    level: "Foundation → Advanced",
    competencies: ["Customer service and retention", "Pipeline management", "Key account planning", "Complex deal qualification", "Brand positioning"],
    courses: ["customer-service-excellence", "customer-success-fundamentals", "sales-pipeline-operations", "sales-and-key-account-management", "enterprise-sales-meddic", "brand-positioning"] },
  { slug: "supply-chain-specialist", title: "Supply Chain Specialist", role: "Procurement, logistics and planning",
    summary: "Buy, import, move, store and plan stock: the full chain for importers and distributors.",
    level: "Foundation → Advanced",
    competencies: ["Supply chain basics", "Supplier selection and contracts", "Import and Incoterms", "Freight and warehousing", "Demand planning and S&OP"],
    courses: ["supply-chain-fundamentals", "procurement-and-vendor-management", "import-logistics-and-incoterms", "logistics-and-freight", "inventory-and-warehousing", "demand-planning-sop"] },
  { slug: "data-analyst", title: "Data Analyst", role: "Analysts and reporting teams",
    summary: "Read data, analyse it in Excel and SQL, forecast demand and build models that support decisions.",
    level: "Foundation → Advanced",
    competencies: ["Data literacy", "Excel analysis", "SQL queries", "Forecasting", "Modelling"],
    courses: ["data-literacy", "excel-and-data-for-business", "data-analytics-with-sql", "demand-planning-sop", "financial-modeling"] },
  { slug: "operations-manager", title: "Operations Manager", role: "Operations and site managers",
    summary: "Run safe, efficient operations: processes, projects, stock, planning and the team on the floor.",
    level: "Intermediate → Advanced",
    competencies: ["Process improvement", "Project delivery", "Inventory control", "Workplace safety", "Leading shift teams"],
    courses: ["operations-excellence", "project-management-essentials", "inventory-and-warehousing", "workplace-hse-fundamentals", "demand-planning-sop", "team-leadership-and-supervision"] },
  { slug: "hr-professional", title: "HR Professional", role: "HR and people teams",
    summary: "Manage people, performance and payroll, keep the workplace safe and support the business through change.",
    level: "Foundation → Intermediate",
    competencies: ["People management", "Performance reviews", "Angolan payroll", "Employee relations", "Health and safety", "Change support"],
    courses: ["people-management-fundamentals", "performance-management", "angola-taxation-and-payroll", "difficult-conversations", "workplace-hse-fundamentals", "change-management"] },
];
