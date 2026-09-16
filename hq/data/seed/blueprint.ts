import type { Certification, ExamDomain, ExamObjective, ExamVersion, Topic } from "@/modules/core/types";
import { slugify } from "@/lib/utils";
import { CERT_ASC, DOMAIN, EV_ASC_S25, OFFICIAL_GUIDE_URL } from "./ids";

const SEEDED_AT = "2026-09-16T00:00:00.000Z";

/**
 * Objectives are marked `derived`: they are written from the domain list and
 * the well-known structure of the Service Cloud / Agentforce Service
 * Consultant exam, not copied from the official guide, and have not been
 * verified against it (lastVerifiedAt = null). Verify against
 * OFFICIAL_GUIDE_URL and flip `source` to "official" + set lastVerifiedAt.
 */

export const CERTIFICATIONS: Certification[] = [
  {
    id: CERT_ASC,
    name: "Salesforce Certified Agentforce Service Consultant",
    shortName: "Agentforce Service Consultant",
    slug: "agentforce-service-consultant",
    description:
      "Designs and implements Agentforce-powered service solutions on Service Cloud: intake channels, case management, knowledge, analytics and integrations, with AI agents working alongside human agents.",
    status: "active",
    prerequisite: "Salesforce Certified Platform Administrator",
    officialGuideUrl: OFFICIAL_GUIDE_URL,
    displayOrder: 1,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    id: "cert-agentforce-sales-consultant",
    name: "Salesforce Certified Agentforce Sales Consultant",
    shortName: "Agentforce Sales Consultant",
    slug: "agentforce-sales-consultant",
    description: "Sales Cloud and Agentforce for sales teams. Blueprint not yet loaded.",
    status: "coming_soon",
    prerequisite: null,
    officialGuideUrl: null,
    displayOrder: 2,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    id: "cert-agentforce-field-service-ops-consultant",
    name: "Salesforce Certified Agentforce Field Service & Operations Consultant",
    shortName: "Agentforce Field Service & Ops Consultant",
    slug: "agentforce-field-service-operations-consultant",
    description: "Field Service and operations with Agentforce. Blueprint not yet loaded.",
    status: "coming_soon",
    prerequisite: null,
    officialGuideUrl: null,
    displayOrder: 3,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    id: "cert-platform-developer-1",
    name: "Salesforce Certified Platform Developer I",
    shortName: "Platform Developer I",
    slug: "platform-developer-1",
    description: "Apex, Lightning Web Components and platform development fundamentals. Blueprint not yet loaded.",
    status: "coming_soon",
    prerequisite: null,
    officialGuideUrl: null,
    displayOrder: 4,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    id: "cert-advanced-administrator",
    name: "Salesforce Certified Advanced Administrator",
    shortName: "Advanced Administrator",
    slug: "advanced-administrator",
    description: "Advanced configuration, security and automation. Blueprint not yet loaded.",
    status: "coming_soon",
    prerequisite: null,
    officialGuideUrl: null,
    displayOrder: 5,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
];

export const EXAM_VERSIONS: ExamVersion[] = [
  {
    id: EV_ASC_S25,
    certificationId: CERT_ASC,
    versionName: "Summer '25",
    release: "Summer '25",
    effectiveDate: "2025-06-01T00:00:00.000Z",
    retirementDate: null,
    passingScore: 78,
    questionCount: 60,
    unscoredQuestionCount: 5,
    timeLimitMinutes: 105,
    status: "current",
    sourceUrl: OFFICIAL_GUIDE_URL,
    lastVerifiedAt: null,
    notes:
      "Exam facts entered from the exam guide as supplied by the user (60 scored + up to 5 unscored questions, 105 minutes, 78% pass mark, Platform Administrator prerequisite). Objectives are derived and await verification against the official guide.",
  },
];

interface DomainDef {
  id: string;
  name: string;
  weight: number;
  description: string;
  objectives: { id: string; name: string; description: string; topics: TopicDef[] }[];
}

interface TopicDef {
  id: string;
  name: string;
  description: string;
  keywords: string[];
}

const DOMAINS: DomainDef[] = [
  {
    id: DOMAIN.IK,
    name: "Industry Knowledge",
    weight: 12,
    description:
      "How contact centres operate: the metrics they live by, the channels they run, the types of service organisation, and where knowledge and AI create value.",
    objectives: [
      {
        id: "o-ik-1",
        name: "Contact centre metrics, KPIs and business challenges",
        description:
          "Explain the factors that influence key contact centre metrics and KPIs, and the business challenges service organisations face.",
        topics: [
          {
            id: "t-ik-metrics-kpis",
            name: "Contact centre metrics and KPIs",
            description:
              "CSAT, NPS, CES, first contact resolution, average handle time, cost per contact, occupancy, SLA attainment and what drives each.",
            keywords: ["CSAT", "NPS", "FCR", "AHT", "cost per contact", "occupancy", "abandon rate"],
          },
          {
            id: "t-ik-business-challenges",
            name: "Service business challenges and drivers",
            description:
              "Cost pressure, agent attrition, channel proliferation, rising customer expectations and how AI-assisted service addresses them.",
            keywords: ["attrition", "cost to serve", "customer expectations", "AI in service"],
          },
        ],
      },
      {
        id: "o-ik-2",
        name: "Interaction channel use cases and benefits",
        description: "Explain the use cases and benefits of the different interaction channels a contact centre offers.",
        topics: [
          {
            id: "t-ik-channel-benefits",
            name: "Channel use cases and benefits",
            description:
              "When phone, email, messaging, chat, self-service, social and AI agents are the right channel, and the trade-offs between them.",
            keywords: ["channel strategy", "messaging", "self-service", "voice", "omnichannel"],
          },
        ],
      },
      {
        id: "o-ik-3",
        name: "Contact centre types and business drivers",
        description:
          "Compare and contrast the types of contact centre (help desk, product support, telesales, B2B, B2C) and their business drivers.",
        topics: [
          {
            id: "t-ik-contact-centre-types",
            name: "Contact centre types",
            description:
              "Inbound vs outbound, help desk, technical support, B2B vs B2C, tiered support models and the drivers behind each.",
            keywords: ["help desk", "tiered support", "B2B", "B2C", "outbound"],
          },
        ],
      },
      {
        id: "o-ik-4",
        name: "Benefits of a knowledge base",
        description: "Identify the benefits of a knowledge base for customers, agents and AI agents.",
        topics: [
          {
            id: "t-ik-knowledge-benefits",
            name: "Knowledge base value",
            description:
              "Deflection, consistency, faster onboarding, agent productivity and knowledge as the grounding source for Agentforce.",
            keywords: ["deflection", "knowledge base", "grounding", "self-service"],
          },
        ],
      },
    ],
  },
  {
    id: DOMAIN.IS,
    name: "Implementation Strategies",
    weight: 12,
    description:
      "Running a successful Service Cloud and Agentforce engagement: discovery, requirements, licensing, deployment, adoption and governance.",
    objectives: [
      {
        id: "o-is-1",
        name: "Consulting engagement lifecycle",
        description:
          "Given a scenario, determine how to facilitate a successful consulting engagement: plan, gather requirements, design, build, test, deploy and document.",
        topics: [
          {
            id: "t-is-engagement-lifecycle",
            name: "Engagement lifecycle and methodology",
            description:
              "Phases of an implementation, deliverables per phase, agile vs waterfall, and how to sequence Agentforce work within a Service Cloud programme.",
            keywords: ["discovery", "design", "build", "UAT", "deployment", "hypercare"],
          },
          {
            id: "t-is-requirements-discovery",
            name: "Requirements gathering and discovery",
            description:
              "Workshops, process mapping, personas, current-state vs future-state, prioritisation and acceptance criteria.",
            keywords: ["workshop", "user stories", "MoSCoW", "process mapping", "acceptance criteria"],
          },
          {
            id: "t-is-testing-training-golive",
            name: "Testing, training and go-live",
            description:
              "Test strategy, UAT, agent training, cut-over planning, hypercare and success measurement.",
            keywords: ["UAT", "training", "cut-over", "hypercare", "success metrics"],
          },
        ],
      },
      {
        id: "o-is-2",
        name: "Licensing and deployment strategy",
        description:
          "Given a scenario, determine appropriate contact centre licensing and deployment strategies, including phased and pilot approaches.",
        topics: [
          {
            id: "t-is-licensing-deployment",
            name: "Licensing and deployment strategy",
            description:
              "Service Cloud editions and add-ons, Agentforce consumption, Digital Engagement, Experience Cloud licences, and phased vs big-bang deployment.",
            keywords: ["licences", "Digital Engagement", "phased rollout", "pilot", "consumption"],
          },
        ],
      },
      {
        id: "o-is-3",
        name: "Change management and adoption",
        description:
          "Given a scenario, determine the change management, adoption and governance approach for agents, supervisors and AI agents.",
        topics: [
          {
            id: "t-is-change-adoption",
            name: "Change management and user adoption",
            description:
              "Stakeholder alignment, champions, communication plans, measuring adoption and addressing agent concerns about AI.",
            keywords: ["adoption", "champions", "communication plan", "stakeholders"],
          },
          {
            id: "t-is-agentforce-governance",
            name: "Agentforce rollout and governance",
            description:
              "Piloting AI agents safely, defining guardrails, human-in-the-loop, monitoring, and iterating on agent scope.",
            keywords: ["guardrails", "pilot", "human in the loop", "monitoring", "trust"],
          },
        ],
      },
    ],
  },
  {
    id: DOMAIN.SD,
    name: "Agentforce Service Solution Design",
    weight: 15,
    description:
      "Translating requirements into a Service Cloud and Agentforce design: agents, console, routing, performance and the trade-offs between options.",
    objectives: [
      {
        id: "o-sd-1",
        name: "Analyse requirements and determine solution design",
        description:
          "Given a scenario, analyse customer requirements to determine an appropriate solution design considering capabilities, limitations and design trade-offs.",
        topics: [
          {
            id: "t-sd-solution-tradeoffs",
            name: "Solution design and trade-offs",
            description:
              "Declarative first, standard vs custom, buy vs build, maintainability, and choosing between Service Cloud features for a requirement.",
            keywords: ["trade-offs", "declarative", "standard functionality", "maintainability"],
          },
          {
            id: "t-sd-performance",
            name: "Performance and scalability considerations",
            description:
              "Console performance, record sharing, large volumes, list views, automation load and design choices that keep service fast.",
            keywords: ["performance", "scalability", "sharing", "automation load"],
          },
        ],
      },
      {
        id: "o-sd-2",
        name: "Agentforce Service Agent design",
        description:
          "Explain the capabilities, use cases and design considerations for Agentforce Service Agent: topics, instructions, actions, grounding and handoff.",
        topics: [
          {
            id: "t-sd-agentforce-capabilities",
            name: "Agentforce Service Agent capabilities and use cases",
            description:
              "What an autonomous service agent can do, where it fits alongside human agents, and which use cases are good first candidates.",
            keywords: ["Agentforce", "Service Agent", "autonomous", "use cases"],
          },
          {
            id: "t-sd-topics-actions",
            name: "Agent topics, instructions and actions",
            description:
              "Structuring an agent with topics, natural-language instructions, standard and custom actions (Flow, Apex, prompt templates), and testing behaviour.",
            keywords: ["topics", "instructions", "actions", "Agent Builder", "Flow actions"],
          },
          {
            id: "t-sd-grounding-trust",
            name: "Grounding, Data Cloud and the Einstein Trust Layer",
            description:
              "Grounding agent responses in Knowledge and Data Cloud, retrieval, the Einstein Trust Layer safeguards, and data privacy considerations.",
            keywords: ["grounding", "Data Cloud", "Trust Layer", "retrieval", "PII"],
          },
          {
            id: "t-sd-handoff",
            name: "Escalation and handoff to human agents",
            description:
              "Designing when and how an AI agent escalates, passing context, and routing the handoff through Omni-Channel.",
            keywords: ["escalation", "handoff", "transfer", "context", "Omni-Channel"],
          },
        ],
      },
      {
        id: "o-sd-3",
        name: "Service Console and Omni-Channel design",
        description:
          "Given a scenario, determine design considerations for the Service Console and Omni-Channel routing.",
        topics: [
          {
            id: "t-sd-console",
            name: "Service Console design",
            description:
              "Lightning console apps, record pages, utility bar, macros, quick text, split view and designing the agent workspace.",
            keywords: ["console", "utility bar", "macros", "quick text", "Lightning pages"],
          },
          {
            id: "t-sd-omnichannel",
            name: "Omni-Channel routing and capacity",
            description:
              "Queue-based, skills-based and external routing, capacity models, presence statuses, work item sizes and supervisor tools.",
            keywords: ["Omni-Channel", "skills-based routing", "capacity", "presence", "queues"],
          },
        ],
      },
      {
        id: "o-sd-4",
        name: "Adjacent capabilities: Experience Cloud, CTI and Field Service",
        description:
          "Given a scenario, understand the use cases and benefits of Experience Cloud, CTI and Field Service in a service design.",
        topics: [
          {
            id: "t-sd-adjacent",
            name: "Experience Cloud, CTI and Field Service use cases",
            description:
              "When to bring in a self-service site, computer telephony integration or Field Service, and how they connect to cases.",
            keywords: ["Experience Cloud", "CTI", "Field Service", "work orders"],
          },
        ],
      },
    ],
  },
  {
    id: DOMAIN.KM,
    name: "Knowledge Management",
    weight: 12,
    description:
      "Designing, governing and maintaining a knowledge base that serves customers, agents and AI agents.",
    objectives: [
      {
        id: "o-km-1",
        name: "Knowledge article lifecycle",
        description:
          "Explain the knowledge article lifecycle including creation, review, publishing, versioning, consumption, feedback and archiving.",
        topics: [
          {
            id: "t-km-article-lifecycle",
            name: "Knowledge article lifecycle",
            description:
              "Draft, review, publish, versions, archive, article feedback and how agents create articles from cases.",
            keywords: ["draft", "publish", "versions", "archive", "article lifecycle"],
          },
        ],
      },
      {
        id: "o-km-2",
        name: "Knowledge configuration",
        description:
          "Given requirements, determine how to configure record types, data categories, visibility, channels and approval processes for Knowledge.",
        topics: [
          {
            id: "t-km-data-categories",
            name: "Data categories and article visibility",
            description:
              "Category groups, category visibility by role or profile, channels (internal, customer, partner, public) and record types.",
            keywords: ["data categories", "visibility", "channels", "record types"],
          },
        ],
      },
      {
        id: "o-km-3",
        name: "Knowledge-Centered Service",
        description: "Distinguish the key components and practices of Knowledge-Centered Service (KCS).",
        topics: [
          {
            id: "t-km-kcs",
            name: "Knowledge-Centered Service (KCS)",
            description:
              "Solve and evolve loops, capture in the workflow, reuse and improve, coaching, and measuring article quality.",
            keywords: ["KCS", "solve loop", "evolve loop", "reuse", "coaching"],
          },
        ],
      },
      {
        id: "o-km-4",
        name: "Knowledge adoption and maintenance",
        description:
          "Given business process requirements, determine the appropriate approach to manage Knowledge adoption, quality and maintenance.",
        topics: [
          {
            id: "t-km-adoption-maintenance",
            name: "Knowledge adoption and maintenance",
            description:
              "Ownership, review cadences, article ratings, reporting on usage and gaps, and incentives for contribution.",
            keywords: ["adoption", "review cadence", "article ratings", "knowledge gaps"],
          },
          {
            id: "t-km-agent-grounding",
            name: "Knowledge for agents and Agentforce grounding",
            description:
              "Recommended articles in the console, attaching articles to cases, and keeping knowledge structured so AI agents answer accurately.",
            keywords: ["recommended articles", "attach article", "grounding", "AI answers"],
          },
        ],
      },
    ],
  },
  {
    id: DOMAIN.IC,
    name: "Intake and Interaction Channels",
    weight: 13,
    description:
      "How work enters the contact centre: messaging, email, web, voice, self-service, social and AI agents, and how each is designed.",
    objectives: [
      {
        id: "o-ic-1",
        name: "Channel functionality and use cases",
        description:
          "Describe the use cases and functionality of each interaction channel: messaging, chat, email, web, voice, social and self-service.",
        topics: [
          {
            id: "t-ic-messaging",
            name: "Messaging channels",
            description:
              "Messaging for In-App and Web, WhatsApp, SMS, Facebook Messenger, enhanced messaging, messaging components and session handling.",
            keywords: ["Messaging", "WhatsApp", "SMS", "in-app", "enhanced messaging"],
          },
          {
            id: "t-ic-email-web",
            name: "Email-to-Case and Web-to-Case",
            description:
              "On-demand vs standard Email-to-Case, routing addresses, threading, Web-to-Case forms, spam and limits.",
            keywords: ["Email-to-Case", "Web-to-Case", "routing address", "threading"],
          },
          {
            id: "t-ic-voice",
            name: "Voice and telephony",
            description:
              "Service Cloud Voice, partner telephony, call transcription, softphone in console and voice with Omni-Channel.",
            keywords: ["Service Cloud Voice", "telephony", "transcription", "softphone"],
          },
          {
            id: "t-ic-social",
            name: "Social customer service",
            description:
              "Handling social posts as cases, moderation, and when social belongs in the service channel mix.",
            keywords: ["social", "moderation", "social posts"],
          },
        ],
      },
      {
        id: "o-ic-2",
        name: "Case submission approach",
        description: "Given business process requirements, determine the appropriate approach to case submission.",
        topics: [
          {
            id: "t-ic-self-service",
            name: "Self-service and Experience Cloud",
            description:
              "Help centres, authenticated portals, case creation from sites, article search and community deflection.",
            keywords: ["Experience Cloud", "help centre", "portal", "case creation"],
          },
          {
            id: "t-ic-agentforce-front-door",
            name: "Agentforce as a channel front door",
            description:
              "Deploying an AI agent on messaging or web, what it resolves autonomously, and how it creates or updates cases.",
            keywords: ["Agentforce", "front door", "autonomous resolution", "case creation"],
          },
        ],
      },
      {
        id: "o-ic-3",
        name: "Channel design considerations",
        description:
          "Explain the design considerations (user interface, profiles, objects exposed, sharing model, reporting) and best practices when configuring an interaction channel.",
        topics: [
          {
            id: "t-ic-channel-design",
            name: "Channel configuration and design considerations",
            description:
              "Which objects to expose, sharing, agent UI per channel, availability hours, pre-chat forms and reporting per channel.",
            keywords: ["pre-chat", "availability", "sharing", "reporting", "channel design"],
          },
        ],
      },
    ],
  },
  {
    id: DOMAIN.CM,
    name: "Case Management",
    weight: 13,
    description:
      "Designing the case from creation to closure: assignment, escalation, entitlements, milestones, automation, deflection and related objects.",
    objectives: [
      {
        id: "o-cm-1",
        name: "Case management solution design",
        description:
          "Given requirements, design a case management solution from creation to closure including assignment, escalation, resolution and disposition.",
        topics: [
          {
            id: "t-cm-case-lifecycle",
            name: "Case lifecycle",
            description:
              "Case origin, status model, record types, resolution, closure, reopen rules and case disposition.",
            keywords: ["case status", "record types", "closure", "reopen", "disposition"],
          },
          {
            id: "t-cm-case-routing",
            name: "Case assignment and routing",
            description:
              "Assignment rules, queues, Omni-Channel routing for cases, round-robin patterns and ownership models.",
            keywords: ["assignment rules", "queues", "routing", "ownership"],
          },
          {
            id: "t-cm-escalation",
            name: "Case escalation",
            description:
              "Escalation rules, business hours, escalation actions and how escalation differs from milestones.",
            keywords: ["escalation rules", "business hours", "escalation actions"],
          },
        ],
      },
      {
        id: "o-cm-2",
        name: "Entitlements and milestones",
        description:
          "Explain the capabilities, use cases and configuration of entitlements, entitlement processes, milestones and service contracts.",
        topics: [
          {
            id: "t-cm-entitlements",
            name: "Entitlements and service contracts",
            description:
              "Entitlement models, entitlement templates, service contracts, line items, versioning and entitlement verification.",
            keywords: ["entitlements", "service contracts", "entitlement process", "templates"],
          },
          {
            id: "t-cm-milestones",
            name: "Milestones, SLAs and business hours",
            description:
              "Milestone types and criteria, success and violation actions, business hours, milestone timers and reporting on SLA compliance.",
            keywords: ["milestones", "SLA", "business hours", "violation actions"],
          },
        ],
      },
      {
        id: "o-cm-3",
        name: "Case relationships and related objects",
        description:
          "Describe the relationships between cases and assets, entitlements, work orders, Experience Cloud, Chatter and Knowledge.",
        topics: [
          {
            id: "t-cm-related-objects",
            name: "Assets, contracts and related objects",
            description:
              "Assets, contracts, work orders, case hierarchies, case teams and case feed.",
            keywords: ["assets", "case hierarchy", "case teams", "work orders", "case feed"],
          },
        ],
      },
      {
        id: "o-cm-4",
        name: "Case automation and deflection",
        description:
          "Explain the use cases, capabilities and limitations of Flow and other automation for case management, and design case deflection.",
        topics: [
          {
            id: "t-cm-automation",
            name: "Case automation with Flow",
            description:
              "Record-triggered flows, auto-response rules, macros, quick actions and choosing the right automation tool.",
            keywords: ["Flow", "auto-response", "macros", "record-triggered"],
          },
          {
            id: "t-cm-deflection",
            name: "Case deflection",
            description:
              "Deflecting cases with knowledge, self-service, Agentforce and measuring deflection rates.",
            keywords: ["deflection", "self-service", "Agentforce", "deflection rate"],
          },
        ],
      },
    ],
  },
  {
    id: DOMAIN.CA,
    name: "Contact Center Analytics",
    weight: 13,
    description:
      "Turning service data into decisions: reports, dashboards, KPIs by stakeholder, and analytics for Omni-Channel and AI agents.",
    objectives: [
      {
        id: "o-ca-1",
        name: "Reporting solution for desired metrics",
        description:
          "Given desired metrics, determine the appropriate reporting solution considering data sources, volume and contact centre technologies.",
        topics: [
          {
            id: "t-ca-kpi-data-sources",
            name: "KPI definition and data sources",
            description:
              "Mapping KPIs to Salesforce objects and external systems, report types, and when data needs to be brought into Salesforce.",
            keywords: ["report types", "data sources", "KPI mapping", "external data"],
          },
          {
            id: "t-ca-reports-dashboards",
            name: "Reports and dashboards design",
            description:
              "Report formats, bucketing, cross filters, dashboard components, dynamic dashboards and subscriptions.",
            keywords: ["dashboards", "dynamic dashboards", "cross filters", "subscriptions"],
          },
        ],
      },
      {
        id: "o-ca-2",
        name: "Analytics for different stakeholders",
        description:
          "Given a scenario, evaluate considerations when designing reports and dashboards for agents, supervisors, managers and executives.",
        topics: [
          {
            id: "t-ca-stakeholders",
            name: "Stakeholder-specific analytics",
            description:
              "What agents, supervisors and executives each need to see, and how to secure and organise dashboards for them.",
            keywords: ["agents", "supervisors", "executives", "dashboard folders"],
          },
          {
            id: "t-ca-omni-agentforce-analytics",
            name: "Omni-Channel and Agentforce analytics",
            description:
              "Omni Supervisor, agent work reporting, presence and capacity reporting, and analysing AI agent sessions and outcomes.",
            keywords: ["Omni Supervisor", "agent work", "AI agent sessions", "session analytics"],
          },
        ],
      },
    ],
  },
  {
    id: DOMAIN.INT,
    name: "Integrations",
    weight: 10,
    description:
      "Connecting Service Cloud to telephony and external systems, moving and cleaning data, and designing for large volumes.",
    objectives: [
      {
        id: "o-int-1",
        name: "Integration use cases and considerations",
        description:
          "Explain the use cases and considerations for common Service Cloud integrations: CTI and telephony, external systems and external data.",
        topics: [
          {
            id: "t-int-cti",
            name: "CTI and telephony integration",
            description:
              "Open CTI, Service Cloud Voice with partner telephony, screen pops, click-to-dial and call logging.",
            keywords: ["Open CTI", "Service Cloud Voice", "screen pop", "click-to-dial"],
          },
          {
            id: "t-int-patterns",
            name: "External system integration patterns",
            description:
              "REST and SOAP APIs, platform events, outbound messages, External Services, MuleSoft and choosing sync vs async.",
            keywords: ["API", "platform events", "MuleSoft", "External Services", "async"],
          },
          {
            id: "t-int-external-data",
            name: "External data and Data Cloud",
            description:
              "Salesforce Connect and external objects, Data Cloud for unified profiles, and when to virtualise vs replicate data.",
            keywords: ["Salesforce Connect", "external objects", "Data Cloud", "virtualise"],
          },
        ],
      },
      {
        id: "o-int-2",
        name: "Data migration and data quality",
        description: "Explain the use cases and considerations for data migration and data quality in a service implementation.",
        topics: [
          {
            id: "t-int-data-migration",
            name: "Data migration and data quality",
            description:
              "Migration sequencing, ID mapping, duplicate management, validation, tooling and cut-over.",
            keywords: ["data migration", "duplicate rules", "Data Loader", "ID mapping"],
          },
        ],
      },
      {
        id: "o-int-3",
        name: "Large data and transaction volumes",
        description:
          "Given a scenario, analyse the implications and design considerations of large data and transaction volumes.",
        topics: [
          {
            id: "t-int-large-volumes",
            name: "Large data volumes and performance",
            description:
              "Skinny tables, indexes, selective queries, archiving, Big Objects and ownership skew.",
            keywords: ["LDV", "indexes", "archiving", "ownership skew", "Big Objects"],
          },
          {
            id: "t-int-security",
            name: "Integration security and sharing",
            description:
              "Integration users, OAuth, named credentials, field-level security and sharing implications of integrated data.",
            keywords: ["integration user", "OAuth", "named credentials", "FLS"],
          },
        ],
      },
    ],
  },
];

export const EXAM_DOMAINS: ExamDomain[] = DOMAINS.map((d, i) => ({
  id: d.id,
  examVersionId: EV_ASC_S25,
  name: d.name,
  slug: slugify(d.name),
  weight: d.weight,
  displayOrder: i + 1,
  description: d.description,
}));

export const EXAM_OBJECTIVES: ExamObjective[] = DOMAINS.flatMap((d) =>
  d.objectives.map((o, i) => ({
    id: o.id,
    examDomainId: d.id,
    examVersionId: EV_ASC_S25,
    name: o.name,
    description: o.description,
    displayOrder: i + 1,
    source: "derived" as const,
    sourceUrl: OFFICIAL_GUIDE_URL,
    lastVerifiedAt: null,
  })),
);

export const TOPICS: Topic[] = DOMAINS.flatMap((d) =>
  d.objectives.flatMap((o) =>
    o.topics.map((t, i) => ({
      id: t.id,
      examObjectiveId: o.id,
      examDomainId: d.id,
      examVersionId: EV_ASC_S25,
      name: t.name,
      slug: slugify(t.name),
      description: t.description,
      keywords: t.keywords,
      displayOrder: i + 1,
    })),
  ),
);

/** topicId → { domainId, objectiveId } lookup for other seed files. */
export const TOPIC_INDEX: Record<string, { domainId: string; objectiveId: string }> = Object.fromEntries(
  TOPICS.map((t) => [t.id, { domainId: t.examDomainId, objectiveId: t.examObjectiveId }]),
);

const totalWeight = EXAM_DOMAINS.reduce((a, d) => a + d.weight, 0);
if (totalWeight !== 100) throw new Error(`Exam domain weights must sum to 100, got ${totalWeight}`);
