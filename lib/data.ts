/**
 * All content is sourced from town.com (Dec 2026): routine slugs, the tools each
 * routine works with, Business pricing, and Town for Business features.
 * Time-saved and credit numbers are illustrative assumptions (see ASSUMPTIONS).
 */

export const TOWN = "https://www.town.com";

/* ------------------------------------------------------------------ Tools */

export type ToolId =
  | "gmail" | "outlook" | "gcal" | "slack" | "gdrive" | "gdocs" | "gsheets"
  | "notion" | "hubspot" | "salesforce" | "attio" | "pipedrive" | "gong"
  | "granola" | "fathom" | "zoom" | "linear" | "asana" | "github" | "ashby"
  | "linkedin" | "clay" | "quickbooks" | "xero" | "brex" | "ga" | "posthog"
  | "calendly" | "affinity" | "intercom" | "hex" | "jira";

export const TOOLS: Record<ToolId, { name: string; logo: string }> = {
  gmail: { name: "Gmail", logo: "gmail.svg" },
  outlook: { name: "Outlook", logo: "outlook.svg" },
  gcal: { name: "Google Calendar", logo: "google-calendar.svg" },
  slack: { name: "Slack", logo: "slack.svg" },
  gdrive: { name: "Google Drive", logo: "google-drive.svg" },
  gdocs: { name: "Google Docs", logo: "google-docs.svg" },
  gsheets: { name: "Google Sheets", logo: "google-sheets.svg" },
  notion: { name: "Notion", logo: "notion.svg" },
  hubspot: { name: "HubSpot", logo: "hubspot.svg" },
  salesforce: { name: "Salesforce", logo: "salesforce.svg" },
  attio: { name: "Attio", logo: "attio.svg" },
  pipedrive: { name: "Pipedrive", logo: "pipedrive.svg" },
  gong: { name: "Gong", logo: "gong.svg" },
  granola: { name: "Granola", logo: "granola.svg" },
  fathom: { name: "Fathom", logo: "fathom.svg" },
  zoom: { name: "Zoom", logo: "zoom.svg" },
  linear: { name: "Linear", logo: "linear.svg" },
  asana: { name: "Asana", logo: "asana.svg" },
  github: { name: "GitHub", logo: "github.svg" },
  ashby: { name: "Ashby", logo: "ashby.svg" },
  linkedin: { name: "LinkedIn", logo: "linkedin.svg" },
  clay: { name: "Clay", logo: "clay.webp" },
  quickbooks: { name: "QuickBooks", logo: "quickbooks.svg" },
  xero: { name: "Xero", logo: "xero.svg" },
  brex: { name: "Brex", logo: "brex.svg" },
  ga: { name: "Google Analytics", logo: "google-analytics.svg" },
  posthog: { name: "PostHog", logo: "posthog.svg" },
  calendly: { name: "Calendly", logo: "calendly.svg" },
  affinity: { name: "Affinity", logo: "affinity.svg" },
  intercom: { name: "Intercom", logo: "intercom.svg" },
  hex: { name: "Hex", logo: "hex.svg" },
  jira: { name: "Jira", logo: "jira.svg" },
};

export const toolLogo = (id: ToolId) => `/town/global/integration-dial/${TOOLS[id].logo}`;

/* --------------------------------------------------------------- Routines */

type Cadence = "daily" | "per-meeting" | "weekly" | "monthly";

export type Routine = {
  slug: string;
  name: string;
  tagline: string;
  tools: ToolId[];
  cadence: Cadence;
};

const r = (slug: string, name: string, tagline: string, cadence: Cadence, tools: ToolId[]): Routine =>
  ({ slug, name, tagline, cadence, tools });

export const ROUTINES: Record<string, Routine> = Object.fromEntries(
  [
    // Foundation — every Townie
    r("morning-briefing", "Morning Briefing", "Start each day knowing exactly what needs you", "daily", ["gmail", "gcal", "outlook", "slack", "notion", "hubspot"]),
    r("auto-inbox", "Auto Inbox", "Wake up to an inbox that's already sorted", "daily", ["gmail", "outlook", "slack", "gcal"]),
    r("pre-meeting-brief", "Meeting Brief", "Walk into every meeting already briefed", "per-meeting", ["gmail", "gcal", "outlook", "slack", "granola", "fathom"]),
    // Sales
    r("post-meeting-crm-update", "Post-Meeting CRM Update", "Make sure nothing from a meeting slips", "per-meeting", ["gmail", "gcal", "hubspot", "affinity", "outlook", "granola"]),
    r("end-of-day-crm-update-draft", "End-of-Day CRM Update", "Log today's activity to the CRM before signing off", "daily", ["gmail", "gcal", "hubspot", "outlook", "salesforce", "attio"]),
    r("stalled-deal-re-engagement", "Stalled Deal Re-Engagement", "Wake up the open deals stalling in the pipeline", "weekly", ["gmail", "hubspot", "outlook", "salesforce", "attio", "pipedrive"]),
    r("closed-lost-win-back", "Closed-Lost Win-Back", "Reopen the deals worth a second look", "monthly", ["gmail", "hubspot", "outlook", "salesforce", "attio", "pipedrive"]),
    r("post-demo-follow-up-deck", "Post-Demo Follow-Up Deck", "A tailored follow-up deck after every demo", "per-meeting", ["gmail", "gcal", "gdrive", "outlook", "hubspot", "salesforce"]),
    r("post-demo-crm-log", "Post-Demo CRM Log", "Every demo logged, with next steps attached", "per-meeting", ["gmail", "gcal", "hubspot", "salesforce", "attio", "pipedrive"]),
    r("prospect-reply-auto-draft", "Prospect Reply Auto-Draft", "Replies to prospects drafted before they go cold", "daily", ["gmail", "outlook", "hubspot", "salesforce", "attio", "pipedrive"]),
    r("attendee-research-brief", "Attendee Research Brief", "Research every attendee before you meet them", "per-meeting", ["gmail", "gcal", "gdrive", "hubspot", "slack", "outlook"]),
    r("target-account-news-digest", "Target Account News Digest", "Know when target accounts make news", "weekly", ["gmail", "hubspot", "outlook", "salesforce", "attio", "clay"]),
    r("pipeline-hygiene-alerts", "Pipeline Hygiene Alerts", "Flag stale, sloppy deals before they skew the forecast", "weekly", ["gmail", "hubspot", "outlook", "salesforce", "attio", "pipedrive"]),
    // Recruiting
    r("candidate-sourcing-run", "Candidate Sourcing Run", "Fill any role's shortlist without the manual grind", "weekly", ["clay", "gsheets", "gdrive", "ashby", "linkedin", "gmail"]),
    r("candidate-reply-assessment", "Candidate Reply Assessment", "Every candidate reply comes with a read", "daily", ["gmail", "gdrive", "slack", "outlook", "ashby", "gsheets"]),
    r("post-interview-candidate-follow-up", "Post-Interview Follow-Up", "Candidates hear back fast, in your voice", "per-meeting", ["gmail", "gcal", "outlook", "ashby", "granola"]),
    r("post-interview-pipeline-update", "Post-Interview Pipeline Update", "The ATS stays current after every interview", "per-meeting", ["gcal", "gsheets", "ashby", "gmail", "granola"]),
    r("hiring-manager-weekly-update-draft", "Hiring Manager Weekly Update", "The weekly hiring update, drafted for you", "weekly", ["gmail", "gcal", "gsheets", "ashby", "outlook"]),
    r("stalled-candidate-re-engagement", "Stalled Candidate Re-Engagement", "Re-engage strong candidates who went quiet", "weekly", ["gmail", "gsheets", "outlook", "ashby", "slack", "notion"]),
    r("post-meeting-debrief-drafts", "Post-Meeting Debrief Drafts", "Interview debriefs drafted while they're fresh", "per-meeting", ["gmail", "gcal", "slack", "outlook", "ashby", "granola"]),
    // Finance
    r("month-end-close-tracker", "Month-End Close Tracker", "Chase down what's blocking the close", "monthly", ["gmail", "gdrive", "gsheets", "slack", "outlook", "quickbooks"]),
    r("overdue-invoice-collections", "Overdue Invoice Collections", "Chase overdue invoices with drafted emails", "weekly", ["gmail", "gdrive", "gsheets", "outlook", "quickbooks", "xero"]),
    r("budget-variance-commentary", "Budget Variance Commentary", "Draft the 'why' behind budget variances", "monthly", ["gmail", "gdrive", "gsheets", "outlook", "quickbooks", "xero"]),
    r("weekly-cash-update-draft", "Weekly Cash Update", "The weekly cash update, drafted", "weekly", ["gmail", "gdrive", "gsheets", "outlook", "quickbooks", "xero"]),
    r("subscription-waste-review", "Subscription Waste Review", "Find the subscriptions nobody uses", "monthly", ["brex", "gmail", "slack", "outlook", "quickbooks"]),
    r("board-reporting-pack", "Board Reporting Pack", "Assemble the monthly board pack", "monthly", ["gmail", "gdrive", "gsheets", "outlook", "gdocs", "quickbooks"]),
    r("contract-renewal-tracker", "Contract Renewal Tracker", "Never get surprised by an auto-renewal", "weekly", ["gmail", "gcal", "gdrive", "gsheets", "outlook", "slack"]),
    // Marketing
    r("weekly-marketing-report-draft", "Weekly Marketing Report", "Draft the weekly numbers leadership expects", "weekly", ["ga", "posthog", "gsheets", "slack", "hubspot", "gmail"]),
    r("signup-and-pipeline-readout", "Signup and Pipeline Readout", "Catch signup and pipeline shifts early", "weekly", ["hubspot", "posthog", "gsheets", "gmail", "outlook", "salesforce"]),
    r("weekly-website-report", "Weekly Website Report", "What changed on the site, and why", "weekly", ["ga", "posthog", "slack", "hex", "notion"]),
    r("living-messaging-doc", "Living Messaging Doc", "Messaging that updates from real customer calls", "weekly", ["intercom", "gdrive", "hubspot", "granola", "gong"]),
    r("weekly-content-idea-digest", "Weekly Content Idea Digest", "Content ideas mined from calls and notes", "weekly", ["gcal", "gdrive", "hubspot", "granola", "gong", "fathom"]),
    r("ship-to-story-content-drafts", "Ship-to-Story Content Drafts", "Turn what shipped into posts", "weekly", ["github", "gmail", "linear", "outlook", "notion", "linkedin"]),
    r("event-coordination-tracker", "Event Coordination Tracker", "Every event detail, tracked and chased", "weekly", ["gmail", "gcal", "hubspot", "notion", "outlook", "zoom"]),
    // Executive office
    r("calendar-conflict-reschedule-drafts", "Calendar Conflict Reschedules", "Know the moment a calendar goes sideways", "daily", ["gmail", "gcal", "outlook", "calendly", "slack"]),
    r("availability-block-sync", "Availability Block Sync", "Bookable time stays accurate across calendars", "daily", ["gcal", "outlook", "calendly", "gmail", "slack"]),
    r("principal-commitment-sweep", "Principal Commitment Sweep", "Catch every promise your exec made", "daily", ["gmail", "gcal", "outlook", "slack", "granola", "notion"]),
    r("delegation-tracker", "Delegation Tracker", "Track everything that's been handed off", "weekly", ["gmail", "gcal", "outlook", "slack", "granola", "notion"]),
    r("standing-1-1-prep-doc", "Standing 1:1 Prep Doc", "Every 1:1 starts with an agenda", "weekly", ["gmail", "gcal", "gdrive", "outlook", "gdocs", "notion"]),
    r("board-meeting-prep", "Board Meeting Prep", "Walk into board meetings knowing what to ask", "monthly", ["gmail", "gdrive", "gcal", "affinity", "outlook", "gdocs"]),
    // Leadership
    r("leadership-meeting-action-recap", "Leadership Meeting Recap", "Every leadership meeting ends with owners", "per-meeting", ["gmail", "gcal", "outlook", "granola", "fathom"]),
    r("leadership-decision-log", "Leadership Decision Log", "A running log of what was decided, and by whom", "weekly", ["gmail", "gcal", "gdrive", "outlook", "granola", "notion"]),
    r("company-goals-tracker", "Company Goals Tracker", "Goals tracked against what's really happening", "weekly", ["gmail", "gdrive", "notion", "outlook", "gsheets", "slack"]),
    r("goal-drift-tracker", "Goal Drift Tracker", "Spot when work drifts from the plan", "weekly", ["gmail", "gdrive", "linear", "outlook", "notion", "asana"]),
    r("team-progress-digest", "Team Progress Digest", "What every team shipped this week", "weekly", ["github", "gmail", "linear", "outlook", "slack", "jira"]),
    r("week-ahead-plan", "Week-Ahead Plan", "Start the week with a plan, not a pile", "weekly", ["gmail", "gcal", "linear", "outlook", "slack", "notion"]),
    r("investor-update-draft", "Investor Update Draft", "The investor update, drafted from real numbers", "monthly", ["gmail", "gdrive", "linear", "outlook", "gdocs", "gsheets"]),
    // Client services
    r("client-call-follow-up", "Client Call Follow-Up", "Follow-ups drafted after every client call", "per-meeting", ["granola", "hubspot", "gmail", "outlook", "salesforce", "attio"]),
    r("client-next-step-log", "Client Next-Step Log", "Every next step from client calls, captured", "per-meeting", ["gcal", "gdrive", "granola", "fathom", "gmail", "outlook"]),
    r("proposal-follow-up-cadence", "Proposal Follow-Up Cadence", "Proposals never sit unanswered", "weekly", ["gmail", "gcal", "gsheets", "asana", "outlook", "hubspot"]),
    r("billable-hours-recap", "Billable Hours Recap", "Find the hours you almost didn't bill", "weekly", ["gcal", "gsheets", "gmail", "outlook", "granola", "zoom"]),
    r("weekly-promise-sweep", "Weekly Promise Sweep", "Every promise made to a client, kept", "weekly", ["gmail", "slack", "outlook", "gcal", "granola"]),
    r("meeting-action-hand-off", "Meeting Action Hand-Off", "Action items routed to the right person", "per-meeting", ["gmail", "gcal", "slack", "outlook", "granola", "linear"]),
  ].map((x) => [x.slug, x]),
);

export const FOUNDATION = ["morning-briefing", "auto-inbox", "pre-meeting-brief"];

/* ------------------------------------------------------------ Departments */

export type DeptId = "sales" | "recruiting" | "finance" | "marketing" | "exec" | "leadership" | "clients";

export type Job = { id: string; label: string; routines: string[] };

export type Department = {
  id: DeptId;
  name: string;
  short: string;
  team: string; // "sales team"
  townie: string;
  building: string;
  accent: string; // css color
  wash: string; // light tint
  defaultTools: ToolId[];
  jobs: Job[];
  /** Order of the Business features for this team */
  featureOrder: FeatureId[];
};

export const DEPARTMENTS: Department[] = [
  {
    id: "sales", building: "/town/for-business/team-leads/building-envelope-plot.webp", name: "Sales", short: "Sales", team: "sales team", townie: "doug",
    accent: "#d95b31", wash: "#fbe9e1",
    defaultTools: ["gmail", "gcal", "hubspot", "slack", "gong", "granola"],
    jobs: [
      { id: "crm", label: "Keep the CRM current", routines: ["post-meeting-crm-update", "end-of-day-crm-update-draft"] },
      { id: "stalled", label: "Revive stalled deals", routines: ["stalled-deal-re-engagement", "closed-lost-win-back"] },
      { id: "demo", label: "Follow up after demos", routines: ["post-demo-follow-up-deck", "post-demo-crm-log"] },
      { id: "reply", label: "Reply to prospects fast", routines: ["prospect-reply-auto-draft"] },
      { id: "research", label: "Research before calls", routines: ["attendee-research-brief", "target-account-news-digest"] },
      { id: "pipeline", label: "Clean up the pipeline", routines: ["pipeline-hygiene-alerts"] },
    ],
    featureOrder: ["intros", "ask", "pages", "threads"],
  },
  {
    id: "recruiting", building: "/town/home/illustrations/buildings/building-crooked-house.webp", name: "Recruiting", short: "Recruiting", team: "recruiting team", townie: "plum",
    accent: "#df5583", wash: "#fbe6ec",
    defaultTools: ["gmail", "gcal", "ashby", "linkedin", "slack", "clay"],
    jobs: [
      { id: "source", label: "Source candidates", routines: ["candidate-sourcing-run"] },
      { id: "replies", label: "Read candidate replies", routines: ["candidate-reply-assessment"] },
      { id: "interviews", label: "Follow up after interviews", routines: ["post-interview-candidate-follow-up", "post-interview-pipeline-update"] },
      { id: "hm", label: "Update hiring managers", routines: ["hiring-manager-weekly-update-draft"] },
      { id: "quiet", label: "Re-engage quiet candidates", routines: ["stalled-candidate-re-engagement"] },
      { id: "debrief", label: "Write interview debriefs", routines: ["post-meeting-debrief-drafts"] },
    ],
    featureOrder: ["threads", "intros", "ask", "pages"],
  },
  {
    id: "finance", building: "/town/for-business/powerful-enough/building-courthouse.webp", name: "Finance", short: "Finance", team: "finance team", townie: "norm",
    accent: "#509578", wash: "#e3f0ea",
    defaultTools: ["gmail", "gsheets", "quickbooks", "brex", "slack", "gdrive"],
    jobs: [
      { id: "close", label: "Close the month", routines: ["month-end-close-tracker"] },
      { id: "collect", label: "Collect overdue invoices", routines: ["overdue-invoice-collections"] },
      { id: "variance", label: "Explain budget variances", routines: ["budget-variance-commentary"] },
      { id: "cash", label: "Send the weekly cash update", routines: ["weekly-cash-update-draft"] },
      { id: "waste", label: "Cut wasted subscriptions", routines: ["subscription-waste-review"] },
      { id: "board", label: "Build the board pack", routines: ["board-reporting-pack", "contract-renewal-tracker"] },
    ],
    featureOrder: ["pages", "ask", "threads", "intros"],
  },
  {
    id: "marketing", building: "/town/home/illustrations/buildings/building-chapel.webp", name: "Marketing", short: "Marketing", team: "marketing team", townie: "flip",
    accent: "#a17cb9", wash: "#efe7f4",
    defaultTools: ["gmail", "ga", "posthog", "hubspot", "slack", "notion"],
    jobs: [
      { id: "report", label: "Write the weekly report", routines: ["weekly-marketing-report-draft", "weekly-website-report"] },
      { id: "pipeline", label: "Watch signups & pipeline", routines: ["signup-and-pipeline-readout"] },
      { id: "messaging", label: "Keep messaging current", routines: ["living-messaging-doc"] },
      { id: "content", label: "Find content ideas", routines: ["weekly-content-idea-digest", "ship-to-story-content-drafts"] },
      { id: "events", label: "Run events", routines: ["event-coordination-tracker"] },
    ],
    featureOrder: ["pages", "ask", "threads", "intros"],
  },
  {
    id: "exec", building: "/town/home/illustrations/buildings/building-calendar.webp", name: "Executive Office", short: "Exec Office", team: "executive office", townie: "claus",
    accent: "#698cc7", wash: "#e4ecf8",
    defaultTools: ["gmail", "gcal", "outlook", "slack", "notion", "calendly"],
    jobs: [
      { id: "calendar", label: "Fix calendar conflicts", routines: ["calendar-conflict-reschedule-drafts", "availability-block-sync"] },
      { id: "commitments", label: "Track exec commitments", routines: ["principal-commitment-sweep", "delegation-tracker"] },
      { id: "prep", label: "Prep every meeting", routines: ["attendee-research-brief"] },
      { id: "oneonones", label: "Prep 1:1s and boards", routines: ["standing-1-1-prep-doc", "board-meeting-prep"] },
    ],
    featureOrder: ["threads", "ask", "intros", "pages"],
  },
  {
    id: "leadership", building: "/town/home/illustrations/buildings/building-clock-tower.webp", name: "Leadership", short: "Leadership", team: "leadership team", townie: "bo",
    accent: "#b88022", wash: "#f7ecda",
    defaultTools: ["gmail", "gcal", "slack", "notion", "linear", "granola"],
    jobs: [
      { id: "recap", label: "Recap leadership meetings", routines: ["leadership-meeting-action-recap"] },
      { id: "decisions", label: "Log decisions", routines: ["leadership-decision-log"] },
      { id: "goals", label: "Track company goals", routines: ["company-goals-tracker", "goal-drift-tracker"] },
      { id: "progress", label: "See team progress", routines: ["team-progress-digest", "week-ahead-plan"] },
      { id: "investors", label: "Write investor updates", routines: ["investor-update-draft"] },
    ],
    featureOrder: ["pages", "ask", "threads", "intros"],
  },
  {
    id: "clients", building: "/town/home/illustrations/buildings/building-checklist.webp", name: "Client Services", short: "Client Services", team: "client team", townie: "cliff",
    accent: "#5e9662", wash: "#e6f0e4",
    defaultTools: ["gmail", "gcal", "hubspot", "granola", "slack", "gsheets"],
    jobs: [
      { id: "followup", label: "Follow up after client calls", routines: ["client-call-follow-up", "client-next-step-log"] },
      { id: "proposals", label: "Chase proposals", routines: ["proposal-follow-up-cadence"] },
      { id: "billable", label: "Capture billable hours", routines: ["billable-hours-recap"] },
      { id: "promises", label: "Keep client promises", routines: ["weekly-promise-sweep"] },
      { id: "handoff", label: "Hand off action items", routines: ["meeting-action-hand-off"] },
    ],
    featureOrder: ["threads", "ask", "intros", "pages"],
  },
];

export const getDept = (id?: string | null) => DEPARTMENTS.find((d) => d.id === id);

/* --------------------------------------------------------------- Townies */

export const TOWNIES = ["bo", "bram", "bud", "claus", "cliff", "doug", "flip", "min", "norm", "olive", "plum", "snap", "sunny", "theo", "wisp"] as const;
export const townieSrc = (name: string) => `/town/home/townies/${name}.webp`;

/* ------------------------------------------------------ Business features */

export type FeatureId = "ask" | "intros" | "threads" | "pages";

export const FEATURES: Record<FeatureId, { title: string; body: string; illo: string }> = {
  ask: {
    title: "Ask a Townie, not a teammate",
    body: "Need the latest numbers or where a deal stands? Your Townie asks their Townie, which shares only what its person allows. No ping, no waiting.",
    illo: "/town/home/illustrations/townies/townie-butterfly-thinking.webp",
  },
  intros: {
    title: "Find the warm intro",
    body: "Ask who on the team knows a person or company. Your Townie shows you who to ask and drafts the request. You send it yourself.",
    illo: "/town/home/illustrations/townies/townie-wizard-sun-high-five.webp",
  },
  threads: {
    title: "Coordinate in group threads",
    body: "Six busy calendars? The Townies have a time ready to book. Handing off a project? Context and open items move with it.",
    illo: "/town/home/illustrations/townies/townie-party-hat-wave.webp",
  },
  pages: {
    title: "Pages show where things stand",
    body: "Turn the shared pipeline, the hiring plan or the close checklist into a live page everyone works from. No status meeting.",
    illo: "/town/home/illustrations/townies/townie-sun-calendar-scale.webp",
  },
};

/* --------------------------------------------------------------- Pricing */
// town.com/pricing → Businesses and Teams, Dec 2026

export const PLANS = {
  business: { name: "Business", annual: 59, monthly: 71, creditsPerSeat: 6000, overage: 0.038 },
  businessPlus: { name: "Business Plus", annual: 149, monthly: 179, creditsPerSeat: 18000, overage: 0.03 },
} as const;

/* ----------------------------------------------------------- Assumptions */
// Illustrative only — tune freely.

export const ASSUMPTIONS = {
  runsPerMonth: { daily: 21, "per-meeting": 30, weekly: 4, monthly: 1 } as Record<Cadence, number>,
  minutesPerRun: { daily: 12, "per-meeting": 10, weekly: 40, monthly: 120 } as Record<Cadence, number>,
  creditsPerRun: { daily: 20, "per-meeting": 20, weekly: 60, monthly: 150 } as Record<Cadence, number>,
  baseCreditsPerSeat: { none: 1500, some: 2500, most: 3500 },
  fteHoursPerMonth: 140,
};

/* -------------------------------------------------------- Builder options */

export const AI_USAGE = [
  { id: "none", label: "Mostly not yet" },
  { id: "some", label: "A few power users" },
  { id: "most", label: "Most of us, on personal accounts" },
] as const;

export const SECURITY = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
  { id: "unsure", label: "Not sure" },
] as const;

export const IDP = [
  { id: "google", label: "Google Workspace" },
  { id: "microsoft", label: "Microsoft Entra" },
  { id: "other", label: "Something else" },
] as const;

export const TIMELINE = [
  { id: "month", label: "This month" },
  { id: "quarter", label: "This quarter" },
  { id: "year", label: "Later this year" },
  { id: "research", label: "Just researching" },
] as const;

/** Sales form team-size buckets on town.com/contact-sales */
export const sizeBucket = (n: number) =>
  n <= 4 ? "1-4" : n <= 10 ? "5-10" : n <= 50 ? "11-50" : n <= 100 ? "51-100" : "101+";
