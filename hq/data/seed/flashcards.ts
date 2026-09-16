import type { Difficulty, Flashcard } from "@/modules/core/types";
import { CERT_ASC, EV_ASC_S25 } from "./ids";
import { TOPIC_INDEX } from "./blueprint";

interface FDef {
  topicId: string;
  front: string;
  back: string;
  difficulty?: Difficulty;
}

function card(i: number, d: FDef): Flashcard {
  const idx = TOPIC_INDEX[d.topicId];
  if (!idx) throw new Error(`Unknown topic ${d.topicId} in flashcard ${i}`);
  return {
    id: `fc-${String(i + 1).padStart(3, "0")}`,
    certificationId: CERT_ASC,
    examVersionId: EV_ASC_S25,
    domainId: idx.domainId,
    objectiveId: idx.objectiveId,
    topicId: d.topicId,
    front: d.front,
    back: d.back,
    difficulty: d.difficulty ?? "medium",
    source: "Original study card based on Salesforce Help concepts",
    sourceUrl: "https://help.salesforce.com/s/",
  };
}

const CARDS: FDef[] = [
  // Industry Knowledge
  { topicId: "t-ik-metrics-kpis", front: "First Contact Resolution (FCR)", back: "The share of issues resolved in the customer's first interaction with no follow-up contact needed. Repeat contacts about the same issue signal low FCR even when handle time looks healthy.", difficulty: "easy" },
  { topicId: "t-ik-metrics-kpis", front: "Average Handle Time (AHT) — what it includes", back: "Talk or chat time plus hold time plus after-contact work. Optimising AHT alone can reduce resolution quality; pair it with FCR and CSAT." },
  { topicId: "t-ik-metrics-kpis", front: "CSAT vs NPS vs CES", back: "CSAT: satisfaction with a specific interaction. NPS: likelihood to recommend (loyalty). CES: how easy it was to get the issue resolved. Use CSAT/CES per interaction and NPS for relationship health." },
  { topicId: "t-ik-metrics-kpis", front: "Containment rate (AI agent)", back: "The percentage of conversations an AI agent resolves without escalating to a human. Pair with CSAT for AI-handled conversations to avoid counting abandoned chats as success." },
  { topicId: "t-ik-channel-benefits", front: "Best-fit profile for an AI-agent-first channel", back: "High volume, simple and predictable requests, reliable data access, low consequence if imperfect, and demand outside staffed hours." },
  { topicId: "t-ik-contact-centre-types", front: "B2B support hallmarks", back: "Named accounts, contractual SLAs (entitlements), complex issues, tiered escalation to specialists, account-manager visibility." },
  { topicId: "t-ik-knowledge-benefits", front: "Why Knowledge comes before Agentforce", back: "Agentforce grounds its answers in approved content. Without curated, current articles the agent has nothing trustworthy to answer from and will escalate or hallucinate.", difficulty: "easy" },

  // Implementation Strategies
  { topicId: "t-is-engagement-lifecycle", front: "Typical engagement phases", back: "Plan → Discover (requirements) → Design → Build → Test (UAT) → Deploy → Hypercare and document. Discovery precedes any build.", difficulty: "easy" },
  { topicId: "t-is-requirements-discovery", front: "Turning a vague requirement into a usable one", back: "Ask 'how would you know this worked?' and capture measurable acceptance criteria (by case type, priority, target). Untestable requirements are not requirements." },
  { topicId: "t-is-licensing-deployment", front: "Capabilities commonly licensed beyond base Service Cloud", back: "Digital engagement channels (messaging such as WhatsApp), Agentforce (consumption-based), Experience Cloud users, Field Service, Service Cloud Voice. Confirm with the account team early." },
  { topicId: "t-is-licensing-deployment", front: "Phased vs big-bang deployment", back: "Phased: lower risk, learn on a small population, protect peak periods. Big-bang: faster but all risk lands at once. Never launch untested AI during peak." },
  { topicId: "t-is-change-adoption", front: "High training attendance, low adoption — diagnosis", back: "A friction or motivation problem, not a knowledge problem. Use champions, agent feedback, quick fixes to the console and visible adoption metrics." },
  { topicId: "t-is-agentforce-governance", front: "Agentforce governance essentials", back: "Scoped actions per topic, guardrail instructions, a monitored pilot with transcript review, human escalation for out-of-scope requests, and the Einstein Trust Layer left on." },
  { topicId: "t-is-testing-training-golive", front: "Right-sizing UAT under time pressure", back: "Do not skip it. Focus real users on the highest-volume, highest-risk end-to-end scenarios (including the AI-to-human handoff)." },

  // Solution design
  { topicId: "t-sd-agentforce-capabilities", front: "Agentforce Service Agent vs agent-assist features", back: "Service Agent: autonomous, customer-facing, converses and acts. Agent-assist (article recommendations, case classification, reply recommendations): helps human agents inside the console.", difficulty: "easy" },
  { topicId: "t-sd-topics-actions", front: "Topic", back: "The unit of scope in an Agentforce agent: a classification description (used for routing), natural-language instructions, and a set of assigned actions. Keep descriptions distinct to avoid misclassification." },
  { topicId: "t-sd-topics-actions", front: "Action", back: "Something the agent can do: standard actions, Flows, Apex, prompt templates or API-backed actions. Assign only the actions a topic needs; action input/output descriptions guide what the agent asks the customer." },
  { topicId: "t-sd-grounding-trust", front: "Einstein Trust Layer — what it addresses", back: "Safeguards on data sent to and from the model: data masking of sensitive fields, zero data retention with model providers, toxicity detection and audit trail." },
  { topicId: "t-sd-grounding-trust", front: "Grounding", back: "Constraining the agent's answers to retrieved, approved content (Knowledge, Data Cloud, CRM records) rather than the model's general knowledge. Retrieval quality depends on article structure." },
  { topicId: "t-sd-handoff", front: "Well-designed AI-to-human handoff", back: "Escalate through Omni-Channel so the human agent receives the transcript and any records created or updated by the AI agent. The customer should never have to repeat themselves." },
  { topicId: "t-sd-omnichannel", front: "Queue-based vs skills-based routing", back: "Queue-based: work goes to members of a queue. Skills-based: work needs one or more skills (language, product) and goes to an available agent holding all of them. Two or more matching attributes → skills." },
  { topicId: "t-sd-omnichannel", front: "Capacity, work item size and priority", back: "Agent capacity limits concurrent work; each work item consumes a size; routing priority decides what is served first (for example chats before cases)." },
  { topicId: "t-sd-console", front: "Macros vs Quick Text", back: "Macros run a sequence of actions (update fields, send template, post comment) in one click. Quick Text inserts reusable text snippets. Repetitive actions → macros; repetitive text → quick text.", difficulty: "easy" },
  { topicId: "t-sd-solution-tradeoffs", front: "Design preference order", back: "Standard features → declarative configuration → custom code, and never over-permission users to solve a visibility need." },
  { topicId: "t-sd-performance", front: "Common causes of slow console pages", back: "Too many related lists and embedded reports/components on the record page, and heavy automation (flows without entry conditions) on every save." },
  { topicId: "t-sd-adjacent", front: "Field Service cues", back: "Engineer on site, appointment, work order, dispatch. Work orders link to cases; it is a scope increase with its own licensing and discovery." },

  // Knowledge
  { topicId: "t-km-article-lifecycle", front: "Article versioning", back: "Editing a published article creates a new draft version; the published version stays live until the new one is published; prior versions are kept for history.", difficulty: "easy" },
  { topicId: "t-km-article-lifecycle", front: "Separating authoring and publishing", back: "Agents create drafts in the workflow, an approval process routes them, and publish permission is limited to an editorial group." },
  { topicId: "t-km-data-categories", front: "Data categories, category visibility, channels", back: "Categories classify (product, region). Category visibility restricts what a role/profile can see. Channels (internal, partner, customer, public) control audience per article." },
  { topicId: "t-km-kcs", front: "KCS in one line", back: "Knowledge is a by-product of solving: search first, reuse and improve existing articles, capture new knowledge at the moment of resolution, collective ownership." },
  { topicId: "t-km-adoption-maintenance", front: "Restoring trust in a stale knowledge base", back: "Assign ownership, set review cadences by article type, use feedback and usage data to prioritise updates, and report knowledge quality to leadership." },
  { topicId: "t-km-agent-grounding", front: "Knowledge health check before an AI launch", back: "Remove duplicates and stale articles; split long multi-topic articles into focused, well-titled ones so retrieval returns the right passage." },

  // Channels
  { topicId: "t-ic-messaging", front: "Messaging for In-App and Web", back: "Persistent, asynchronous conversation inside the client's own app or site; context survives across sessions; supports an AI agent as first responder with escalation to humans." },
  { topicId: "t-ic-email-web", front: "Email-to-Case routing addresses", back: "Each mailbox is a routing address with its own defaults (priority, origin, queue). Threading matches customer replies to the originating case." },
  { topicId: "t-ic-voice", front: "Service Cloud Voice", back: "Telephony in the console: screen pop, real-time transcription, voice call records reportable with cases; works with supported or partner telephony providers." },
  { topicId: "t-ic-self-service", front: "When a public help centre is not enough", back: "If customers must see their own cases or create cases under their identity, you need an authenticated Experience Cloud site with a tested sharing model." },
  { topicId: "t-ic-agentforce-front-door", front: "Messaging session vs case", back: "Every conversation is tracked as a messaging session without needing a case. Create a case only when human work is required (escalation or failed action), attaching the transcript." },
  { topicId: "t-ic-channel-design", front: "Pre-chat form purpose", back: "Collect structured context before the chat, map it to fields for routing and reporting, and keep it short to protect conversation starts." },
  { topicId: "t-ic-channel-design", front: "Channel design checklist", back: "Sharing model (which records), exposed objects and fields (which parts of records), user interface per channel, availability hours, and how the channel is identified in reporting (origin/record type)." },

  // Case management
  { topicId: "t-cm-entitlements", front: "Entitlement", back: "The support a customer is entitled to (plan, coverage window), usually on the account, contact or asset. Linked to a case so agents verify coverage; entitlement processes attach milestones." },
  { topicId: "t-cm-milestones", front: "Milestone action types", back: "Warning (before the deadline), Violation (after the deadline), Success (when completed on time). 'Alert before it is missed' → warning action.", difficulty: "easy" },
  { topicId: "t-cm-milestones", front: "Stopping the SLA clock", back: "Configure the entitlement process to pause milestones on case criteria such as Status = Waiting on Customer; timers resume when the case leaves that status." },
  { topicId: "t-cm-milestones", front: "Business hours and milestones", back: "Apply business hours to the entitlement process or milestone so timers count only working time; remember holidays and per-team hours." },
  { topicId: "t-cm-case-routing", front: "Assignment rules vs escalation rules vs Omni-Channel", back: "Assignment: criteria at creation → owner/queue. Escalation: open too long → reassign/notify. Omni-Channel: availability and capacity-based push routing." },
  { topicId: "t-cm-escalation", front: "Escalation rules", back: "Time-based: act on case age or time without update, respecting business hours; actions reassign and notify. Do not require entitlements." },
  { topicId: "t-cm-case-lifecycle", front: "Different fields and status paths per case type", back: "Record types with tailored layouts and picklist values, plus support processes defining allowed statuses per record type. Keep the number small." },
  { topicId: "t-cm-related-objects", front: "Assets", back: "Specific product instances a customer owns (serial number). Cases reference assets for per-device history; entitlements can attach to assets for warranty verification." },
  { topicId: "t-cm-automation", front: "Choosing case automation", back: "Auto-response rules: email on creation. Escalation rules: time thresholds. Macros: agent-invoked sequences. Record-triggered Flow: multi-step logic on record changes." },
  { topicId: "t-cm-deflection", front: "Deflection", back: "Resolving the need before a case exists: article suggestions at case creation, self-service, and AI-agent actions for top requests. Blocking case creation is not deflection." },

  // Analytics
  { topicId: "t-ca-reports-dashboards", front: "Dynamic dashboard", back: "Runs as the viewing user so each person sees their own data from one dashboard definition. Depends on the sharing model." },
  { topicId: "t-ca-reports-dashboards", front: "Bucket columns and cross filters", back: "Buckets group values into bands (case age 0-1, 2-3 days...). Cross filters include/exclude records based on related records (cases with milestone violations)." },
  { topicId: "t-ca-kpi-data-sources", front: "Multi-system KPIs", back: "Salesforce reports work on Salesforce data. Map every KPI to its source first; integrate (records, Voice, Data Cloud) or use an external analytics tool for the rest." },
  { topicId: "t-ca-stakeholders", front: "Analytics by audience", back: "Agents: my work, my milestones (running-user filtered). Supervisors: queue health, SLA status, real time. Executives: trends (CSAT, cost, volume)." },
  { topicId: "t-ca-omni-agentforce-analytics", front: "Omni Supervisor", back: "Real-time agent presence, capacity, queue backlog and wait times with the ability to reassign work. Reports answer 'what happened'; Omni Supervisor answers 'what is happening now'." },
  { topicId: "t-ca-omni-agentforce-analytics", front: "Improving an AI agent with data", back: "Topic-level outcomes (volume, resolution, escalation, abandonment) plus transcript review of the worst topics, on a regular tuning cadence." },

  // Integrations
  { topicId: "t-int-cti", front: "CTI integration options", back: "Open CTI (softphone from a telephony vendor in the console) or Service Cloud Voice with partner telephony. Both give screen pop, click-to-dial and call logging." },
  { topicId: "t-int-patterns", front: "Sync vs async integration", back: "Customer waiting for an answer → synchronous request-reply (callout via Flow/Apex). Target may be unavailable, must not lose updates or block users → asynchronous with retry (platform events, integration platform)." },
  { topicId: "t-int-external-data", front: "Salesforce Connect", back: "External objects virtualise data from an external system in real time without storing it in Salesforce. Suits large, read-mostly data; performance depends on the source API." },
  { topicId: "t-int-data-migration", front: "Migration load order", back: "Parents before children: accounts → contacts → cases. De-duplicate in staging first; keep legacy IDs (external ID + upsert) for mapping and reconciliation; rehearse twice." },
  { topicId: "t-int-large-volumes", front: "Large data volume levers", back: "Selective, indexed filters; archiving (Big Objects or external); avoid ownership and lookup skew (one owner or parent for millions of records)." },
  { topicId: "t-int-security", front: "Integration security basics", back: "Dedicated, least-privilege integration user (traceable in audit fields), OAuth via a connected app, named credentials for outbound calls. Never share admin credentials." },
];

export const FLASHCARDS: Flashcard[] = CARDS.map((c, i) => card(i, c));
