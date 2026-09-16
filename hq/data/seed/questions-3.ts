import { q, HELP, HELP_AGENTFORCE, ARCHITECTS } from "./question-helper";

/** Contact Center Analytics · Integrations */
export const QUESTIONS_3 = [
  // -------------------------------------------------------------------------
  // CONTACT CENTER ANALYTICS
  // -------------------------------------------------------------------------
  q({
    id: "q-ca-001",
    topicId: "t-ca-stakeholders",
    difficulty: "easy",
    scenario:
      "A support director asks for 'one dashboard for everyone'. Agents want to see their own open cases and milestones, supervisors want team queue health, and executives want monthly CSAT and cost trends.",
    question: "What should the consultant recommend?",
    options: [
      "Build role-specific dashboards: an agent view filtered to the running user, a supervisor view of queues and SLA status, and an executive view of trends, organised in folders with appropriate access",
      "One dashboard with fifty components covering everything",
      "Give everyone the executive dashboard",
      "Send a weekly spreadsheet instead",
    ],
    correct: ["a"],
    explanation:
      "Different stakeholders need different questions answered at different granularity. Role-specific dashboards (including dynamic dashboards that run as the viewing user) deliver relevance, performance and appropriate data access.",
    distractors: {
      b: "An overloaded dashboard is slow, confusing and answers nobody's question well.",
      c: "Executives' trend views do not help agents work today's cases.",
      d: "A spreadsheet loses real-time visibility and security.",
    },
    examClue:
      "Stakeholder analytics questions want segmentation by audience and use of dynamic dashboards or folder access.",
    consultantInsight:
      "Ask each stakeholder group for the three decisions they make with data. Design one dashboard per group around those decisions and resist adding anything else.",
  }),
  q({
    id: "q-ca-002",
    topicId: "t-ca-reports-dashboards",
    difficulty: "medium",
    scenario:
      "Twelve supervisors each need to see their own team's case metrics. The admin does not want to maintain twelve copies of the same dashboard.",
    question: "Which approach should the consultant recommend?",
    options: [
      "A dynamic dashboard that displays data as the viewing user, combined with reports filtered by the user's team",
      "Twelve dashboards, one per supervisor",
      "A single dashboard showing all teams that supervisors scroll through",
      "Export the data to a spreadsheet per supervisor",
    ],
    correct: ["a"],
    explanation:
      "Dynamic dashboards run as the logged-in user, so each supervisor sees the data they have access to (their team) from a single dashboard definition, avoiding duplicate maintenance.",
    distractors: {
      b: "Twelve copies is the maintenance burden the admin wants to avoid.",
      c: "A combined view exposes other teams' data and is inefficient.",
      d: "Spreadsheets are static and insecure.",
    },
    examClue:
      "'Each user sees their own data from one dashboard' equals dynamic dashboard.",
    consultantInsight:
      "Dynamic dashboards depend on the sharing model: if supervisors can see all cases, they will see all teams. Check role hierarchy and sharing before promising per-team views.",
  }),
  q({
    id: "q-ca-003",
    topicId: "t-ca-kpi-data-sources",
    difficulty: "hard",
    scenario:
      "An executive wants a dashboard that combines average speed of answer and abandon rate (from the telephony platform), case resolution times (from Salesforce) and CSAT (from a survey tool) into one view with drill-down.",
    question: "What should the consultant assess first before committing to the dashboard design?",
    options: [
      "Which of the external data sources can be integrated into Salesforce (for example as records or via Data Cloud) so the metrics can be reported together, versus which will need to be viewed in their source systems or an external analytics tool",
      "Which chart colours the executive prefers",
      "Whether the executive has a Salesforce licence",
      "How many components a dashboard can hold",
    ],
    correct: ["a"],
    explanation:
      "Salesforce reports and dashboards work on data in Salesforce. Combining telephony, case and survey metrics requires either bringing that data in (integration, Service Cloud Voice records, Data Cloud) or using an analytics tool that spans sources. The data-source assessment determines what is feasible.",
    distractors: {
      b: "Presentation is decided after feasibility.",
      c: "Licensing matters, but not before establishing whether the data can be combined at all.",
      d: "Component limits are a detail; the data source question is structural.",
    },
    examClue:
      "When metrics come from multiple systems, the exam expects you to think about data sources and volume before the dashboard.",
    consultantInsight:
      "Draw the metric-to-source map on one page. It exposes which KPIs need integration work and prevents the dashboard from being promised before the data exists.",
    sources: [HELP, ARCHITECTS],
  }),
  q({
    id: "q-ca-004",
    topicId: "t-ca-omni-agentforce-analytics",
    difficulty: "medium",
    scenario:
      "A supervisor needs to see, in real time, which agents are online, how much capacity they have, how long work items have been waiting, and to be able to reassign work.",
    question: "Which capability should the consultant recommend?",
    options: [
      "Omni Supervisor",
      "A standard dashboard refreshed daily",
      "The Reports tab",
      "Case list views sorted by age",
    ],
    correct: ["a"],
    explanation:
      "Omni Supervisor provides real-time visibility of agent presence, capacity, queue backlogs and wait times, with the ability to act on work items. Standard reports and dashboards are not real-time and do not support intervention.",
    distractors: {
      b: "Daily refreshed dashboards cannot support real-time supervision.",
      c: "Reports show historical data and cannot reassign work.",
      d: "List views show cases but not agent presence, capacity or non-case work like chats.",
    },
    examClue:
      "'Real time', 'agent presence', 'capacity' and 'reassign' are Omni Supervisor cues.",
    consultantInsight:
      "Supervisors often ask for both real-time and historical views. Make clear that Omni Supervisor answers 'what is happening now' and reports answer 'what happened'.",
  }),
  q({
    id: "q-ca-005",
    topicId: "t-ca-omni-agentforce-analytics",
    difficulty: "hard",
    scenario:
      "After launching an Agentforce Service Agent, the service director wants to understand which topics customers raise most, where the agent escalates most often, and which conversations ended without resolution, in order to improve the agent.",
    question: "Which analytics approach should the consultant recommend?",
    options: [
      "Report on AI agent session and conversation data, including topic, outcome and escalation, and review a sample of transcripts for the highest-escalation topics",
      "Count the number of Knowledge articles",
      "Survey the human agents about what they think the AI agent does",
      "Track only the total number of AI conversations",
    ],
    correct: ["a"],
    explanation:
      "Improving an AI agent requires outcome data by topic: volume, resolution, escalation and abandonment. Session-level analytics combined with transcript review of the worst-performing topics shows exactly where instructions, actions or knowledge need work.",
    distractors: {
      b: "Article count says nothing about the agent's conversational performance.",
      c: "Anecdotes are useful colour but not a basis for prioritising improvements.",
      d: "Total volume hides which topics succeed and which fail.",
    },
    examClue:
      "AI agent improvement questions want topic-level outcome analytics plus transcript review.",
    consultantInsight:
      "Set up a fortnightly 'agent tuning' review with the client's knowledge and operations leads. The analytics drive the agenda; without a cadence, the agent silently degrades as the business changes.",
    sources: [HELP_AGENTFORCE],
  }),
  q({
    id: "q-ca-006",
    topicId: "t-ca-reports-dashboards",
    difficulty: "medium",
    scenario:
      "A manager wants a report showing cases grouped into age bands (0-1 day, 2-3 days, 4-7 days, over 7 days) by priority, and wants only cases that have at least one milestone violation.",
    question: "Which report features should the consultant use? (Choose two)",
    options: [
      "Bucket columns to group case age into bands",
      "A cross filter to include only cases with related milestone violations",
      "A joined report of Accounts and Contacts",
      "A dashboard filter for chart colour",
    ],
    correct: ["a", "b"],
    explanation:
      "Bucketing groups a numeric or date-derived field into custom bands without a formula field. Cross filters restrict results based on related records (cases with milestone violations) without adding those records' rows to the report.",
    distractors: {
      c: "A joined report of accounts and contacts is unrelated to the case-age and milestone requirement.",
      d: "Dashboard filters do not group data into bands or filter by related records in a report.",
    },
    examClue:
      "'Bands' equals buckets; 'only records that have related X' equals cross filter.",
    consultantInsight:
      "Case age is better calculated consistently with a formula field if many reports need it; bucketing is quick for a single report but each report defines its own bands.",
  }),
  q({
    id: "q-ca-007",
    topicId: "t-ca-kpi-data-sources",
    difficulty: "easy",
    scenario:
      "A support manager wants to report on which knowledge articles are attached to cases and which cases were closed without any article, to identify knowledge gaps.",
    question: "What is required to produce this report?",
    options: [
      "A report type that includes cases with or without related article associations",
      "A custom object to log article attachments manually",
      "A weekly export of all articles",
      "An Apex trigger to count articles",
    ],
    correct: ["a"],
    explanation:
      "Reporting on cases and their attached articles requires a report type covering that relationship, with 'with or without' related records so cases lacking articles are included. This is standard reporting, not custom development.",
    distractors: {
      b: "Manual logging duplicates data Salesforce already tracks.",
      c: "An article export does not link articles to cases.",
      d: "Apex is unnecessary for a reporting relationship that already exists.",
    },
    examClue:
      "'Cases without X' is a 'with or without' report type or a cross filter.",
    consultantInsight:
      "Cases closed without an article are a rich source for the knowledge backlog; pair the report with a monthly review of the top case subjects among them.",
  }),

  // -------------------------------------------------------------------------
  // INTEGRATIONS
  // -------------------------------------------------------------------------
  q({
    id: "q-int-001",
    topicId: "t-int-data-migration",
    difficulty: "medium",
    scenario:
      "A client is migrating five years of cases, contacts and accounts from a legacy system. Contacts reference accounts, and cases reference both. The legacy data has many duplicate contacts.",
    question: "Which migration approach should the consultant recommend?",
    options: [
      "Cleanse and de-duplicate contacts in staging, migrate accounts first, then contacts, then cases, keeping the legacy ID on each record for mapping and reconciliation",
      "Load cases first because they are the most important",
      "Load everything at once with a single file",
      "Skip the historical cases and start fresh",
    ],
    correct: ["a"],
    explanation:
      "Migration must follow the relationship order (parents before children) so lookups resolve. De-duplicating before load prevents polluting the new org. Retaining legacy IDs enables mapping relationships, validating counts and reconciling with the source.",
    distractors: {
      b: "Cases cannot reference accounts and contacts that do not yet exist.",
      c: "A single combined load cannot resolve relationships and hides errors.",
      d: "Dropping history is a business decision, not a default; most service organisations need case history.",
    },
    examClue:
      "Migration questions test load order, de-duplication before load, and external IDs for mapping.",
    consultantInsight:
      "Run at least two full migration rehearsals into a sandbox with row counts and sample record checks. The first rehearsal always finds surprises; the second proves the runbook.",
  }),
  q({
    id: "q-int-002",
    topicId: "t-int-cti",
    difficulty: "medium",
    scenario:
      "A client uses a third-party telephony platform and wants agents to see the caller's account when a call arrives, click to dial from records, and log calls automatically, without replacing the telephony platform.",
    question: "Which integration approach should the consultant recommend?",
    options: [
      "A CTI integration for the telephony platform (through Open CTI or Service Cloud Voice with partner telephony) providing screen pop, click-to-dial and call logging in the console",
      "A nightly export of call logs into Salesforce",
      "Ask agents to search for the account when the phone rings",
      "Replace the telephony platform with a new one",
    ],
    correct: ["a"],
    explanation:
      "Computer telephony integration links the phone system to the console. Open CTI and Service Cloud Voice with partner telephony both support screen pops, click-to-dial and call logging with the existing telephony provider.",
    distractors: {
      b: "A nightly export provides neither screen pop nor click-to-dial and delays call data.",
      c: "Manual searching is what CTI eliminates.",
      d: "The requirement explicitly says not to replace the platform.",
    },
    examClue:
      "'Screen pop', 'click-to-dial', 'keep existing phone system' is CTI integration.",
    consultantInsight:
      "Ask the telephony vendor which Salesforce integration they support and whether it is Open CTI or a Service Cloud Voice partner connector. The two have different capabilities and licensing.",
  }),
  q({
    id: "q-int-003",
    topicId: "t-int-patterns",
    difficulty: "hard",
    scenario:
      "When a case reaches a certain status, the client's order management system must be updated. The order system is sometimes unavailable for maintenance, and the client cannot tolerate lost updates or agents being blocked while the update is attempted.",
    question: "Which integration pattern should the consultant recommend?",
    options: [
      "An asynchronous, event-driven integration (for example platform events or an integration platform with retry) so case updates are queued and delivered when the order system is available",
      "A synchronous callout from a record-triggered flow that blocks the save until the order system responds",
      "A nightly batch export of all cases",
      "Manual re-keying by agents into the order system",
    ],
    correct: ["a"],
    explanation:
      "Asynchronous, event-driven integration decouples Salesforce from the target system's availability, supports retry and guarantees delivery without blocking agents. This matches the reliability and user experience requirements.",
    distractors: {
      b: "Synchronous callouts fail when the order system is down and block agents; lost updates are likely.",
      c: "Nightly batch is too slow for a status-driven update and does not address availability.",
      d: "Manual re-keying is error-prone and defeats the purpose of integration.",
    },
    examClue:
      "'Target system sometimes unavailable' plus 'cannot lose updates' plus 'do not block users' equals asynchronous with retry.",
    consultantInsight:
      "Agree who owns the integration's error handling and monitoring. An asynchronous pattern without an owner watching the dead-letter queue is a silent data loss risk.",
    sources: [ARCHITECTS, HELP],
  }),
  q({
    id: "q-int-004",
    topicId: "t-int-external-data",
    difficulty: "medium",
    scenario:
      "Agents need to see a customer's invoice history, stored in an ERP, on the account page. The client does not want to copy millions of invoice records into Salesforce.",
    question: "Which approach should the consultant recommend?",
    options: [
      "Salesforce Connect with external objects to display ERP invoices in real time without storing them in Salesforce",
      "Migrate all invoices into a custom object",
      "Ask agents to log into the ERP separately",
      "Email invoice summaries to agents each morning",
    ],
    correct: ["a"],
    explanation:
      "Salesforce Connect virtualises external data as external objects, showing it in Salesforce in real time without replication. It suits large, read-mostly data sets that need to be viewed in context.",
    distractors: {
      b: "Replicating millions of records adds storage cost, synchronisation complexity and large data volume concerns.",
      c: "Swivel-chair access is slow and breaks the single agent workspace.",
      d: "Emailed summaries are stale and unsearchable.",
    },
    examClue:
      "'View external data without storing it' is Salesforce Connect and external objects.",
    consultantInsight:
      "Check the ERP has an OData or supported API endpoint with acceptable latency. Salesforce Connect is only as fast as the source system.",
  }),
  q({
    id: "q-int-005",
    topicId: "t-int-large-volumes",
    difficulty: "hard",
    scenario:
      "A client's org holds forty million cases. Reports on cases by status are timing out, and list views are slow. All cases are owned by a single integration user.",
    question: "Which recommendations should the consultant make? (Choose two)",
    options: [
      "Address ownership skew by distributing ownership (for example to queues by region) rather than a single owner",
      "Archive or move old closed cases out of the active object, for example to Big Objects or an external archive, and use selective, indexed filters in reports",
      "Add more fields to the case object",
      "Ask users to run reports at night",
    ],
    correct: ["a", "b"],
    explanation:
      "Large data volume performance issues stem from unselective queries and data skew. Ownership skew (one owner for millions of records) hurts sharing calculations and performance; distributing ownership fixes it. Archiving reduces the active data set, and selective indexed filters make reports run.",
    distractors: {
      c: "More fields increase the row size and do nothing for query selectivity.",
      d: "Timing does not fix an unselective query or skewed ownership.",
    },
    examClue:
      "LDV questions expect: archiving, selective indexed filters, and avoiding ownership or lookup skew.",
    consultantInsight:
      "Bring the client's archiving policy discussion forward. Legal, compliance and operations rarely agree quickly on what can be archived, and the integration to archive it takes time.",
    sources: [ARCHITECTS, HELP],
  }),
  q({
    id: "q-int-006",
    topicId: "t-int-security",
    difficulty: "medium",
    scenario:
      "An external system will create and update cases in Salesforce through the API. The client wants to limit what the integration can do and to trace its changes.",
    question: "Which practices should the consultant recommend? (Choose two)",
    options: [
      "Use a dedicated integration user with a least-privilege permission set so its actions are limited and identifiable in audit fields",
      "Authenticate with OAuth using a connected app rather than storing a user password in the external system",
      "Reuse the system administrator's credentials for simplicity",
      "Grant Modify All Data so the integration never hits permission errors",
    ],
    correct: ["a", "b"],
    explanation:
      "A dedicated integration user with least privilege limits the blast radius and makes the integration's changes visible in Created By and Last Modified By fields. OAuth through a connected app avoids password sharing and supports revocation and policy control.",
    distractors: {
      c: "Shared admin credentials make changes untraceable and grant far too much power.",
      d: "Modify All Data removes the safeguards the client asked for.",
    },
    examClue:
      "Integration security equals dedicated user, least privilege, OAuth. Any option that widens permissions is wrong.",
    consultantInsight:
      "Name the integration user after the system it serves. Six months later, 'Integration User 3' in an audit log helps nobody.",
  }),
  q({
    id: "q-int-007",
    topicId: "t-int-data-migration",
    difficulty: "easy",
    scenario:
      "During a migration rehearsal, the case load fails for thousands of rows because the contact referenced by each case cannot be found.",
    question: "What is the most likely cause?",
    options: [
      "Contacts were not loaded before cases, or the legacy contact ID was not mapped to the new Salesforce contact ID",
      "The cases have too many characters in the description",
      "Salesforce does not allow cases to reference contacts",
      "The file was too large",
    ],
    correct: ["a"],
    explanation:
      "Lookup failures on load almost always mean the parent records were not loaded first or the ID mapping (legacy ID to new Salesforce ID, or an external ID match) was not applied. Fixing the sequencing and mapping resolves it.",
    distractors: {
      b: "Field length errors produce a different error message and do not concern the contact reference.",
      c: "Cases reference contacts as standard.",
      d: "File size would fail the whole load, not specific lookups.",
    },
    examClue:
      "'Cannot be found' on a lookup during load equals load order or ID mapping.",
    consultantInsight:
      "Use external ID fields with upsert for parents so children can reference them by legacy ID; it removes an entire mapping step and its errors.",
  }),
  q({
    id: "q-int-008",
    topicId: "t-int-patterns",
    difficulty: "medium",
    scenario:
      "An Agentforce Service Agent needs to check a shipment's status in a carrier's system during the conversation and tell the customer immediately.",
    question: "Which integration approach fits this requirement?",
    options: [
      "A synchronous callout to the carrier's API, invoked through an agent action (for example a Flow using External Services or Apex with a named credential), returning the status in the conversation",
      "A nightly batch import of all shipment statuses",
      "Platform events published to the carrier",
      "Ask the customer to check the carrier's website",
    ],
    correct: ["a"],
    explanation:
      "The customer is waiting in the conversation, so the lookup must be synchronous and real time. An agent action backed by a Flow or Apex callout, secured with a named credential, retrieves the status on demand.",
    distractors: {
      b: "Nightly data is stale for a real-time status question.",
      c: "Publishing events is fire-and-forget; it does not return an answer to the conversation.",
      d: "Sending the customer elsewhere defeats the purpose of the agent.",
    },
    examClue:
      "'Tell the customer immediately' equals synchronous request-reply; 'do not block or lose updates' equals asynchronous. Read for which one the scenario needs.",
    consultantInsight:
      "Set a short timeout and a graceful fallback message for the callout. A carrier API that hangs should not leave the customer staring at a typing indicator.",
    sources: [HELP_AGENTFORCE, ARCHITECTS],
  }),
];
