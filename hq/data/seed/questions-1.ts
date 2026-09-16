import { q, HELP, HELP_AGENTFORCE, TRAILHEAD, ARCHITECTS, ref } from "./question-helper";

/** Industry Knowledge · Implementation Strategies · Agentforce Service Solution Design */
export const QUESTIONS_1 = [
  // -------------------------------------------------------------------------
  // INDUSTRY KNOWLEDGE
  // -------------------------------------------------------------------------
  q({
    id: "q-ik-001",
    topicId: "t-ik-metrics-kpis",
    difficulty: "easy",
    scenario:
      "A regional bank's contact centre reports that customers frequently call back within 48 hours about the same issue. Average handle time is within target and agent occupancy is high.",
    question: "Which metric should the consultant recommend the bank prioritise to expose the underlying problem?",
    options: [
      "Average speed of answer",
      "First contact resolution rate",
      "Agent occupancy rate",
      "Cost per contact",
    ],
    correct: ["b"],
    explanation:
      "Repeat contacts about the same issue are the classic signal of low first contact resolution (FCR). Handle time and occupancy look healthy precisely because agents are closing interactions quickly without resolving them. Measuring FCR (and its cousin, repeat contact rate) exposes the quality gap.",
    distractors: {
      a: "Speed of answer measures queue wait, which is not the complaint here; customers are being answered, then calling back.",
      c: "Occupancy is already high. Optimising it further would likely worsen resolution quality.",
      d: "Cost per contact would rise as a consequence of repeat contacts, but it is a lagging financial view, not the diagnostic metric.",
    },
    examClue:
      "When a scenario says 'call back about the same issue', the exam is pointing at FCR. Handle time being 'on target' is a distractor.",
    consultantInsight:
      "In practice, FCR is hard to measure precisely. Agree a working definition with the client (same customer, same issue category, within N days) before you build reports, otherwise every stakeholder will quote a different number.",
    sources: [HELP, TRAILHEAD],
  }),
  q({
    id: "q-ik-002",
    topicId: "t-ik-metrics-kpis",
    difficulty: "medium",
    scenario:
      "A telecommunications provider is rolling out an Agentforce Service Agent on its web messaging channel. The COO wants a single board-level metric that shows whether the AI agent is reducing pressure on human agents without harming customer experience.",
    question: "Which pair of metrics should the consultant recommend tracking together?",
    options: [
      "Containment (autonomous resolution) rate and CSAT for AI-handled conversations",
      "Number of AI conversations started and total agent headcount",
      "Average handle time for human agents and number of knowledge articles published",
      "Abandon rate and average speed of answer for voice calls",
    ],
    correct: ["a"],
    explanation:
      "Containment (the share of conversations the AI agent resolves without escalation) directly measures reduced pressure on human agents. Pairing it with CSAT for those AI-handled conversations guards against 'false containment' where customers give up rather than being helped. Together they answer the COO's question.",
    distractors: {
      b: "Conversation volume and headcount say nothing about outcomes; the AI could be starting many conversations and escalating all of them.",
      c: "These are useful operational metrics but neither measures the AI agent's contribution or the customer's experience of it.",
      d: "Voice queue metrics may improve as a side effect, but they do not measure the messaging AI agent itself.",
    },
    examClue:
      "AI agent success questions usually want an efficiency metric paired with a quality metric. Watch for options that only measure volume.",
    consultantInsight:
      "Define what 'resolved' means for an AI conversation before go-live. Many clients count 'conversation ended without escalation' as containment, which silently includes customers who abandoned. Add a post-conversation survey or an explicit 'did this solve your problem?' step.",
    sources: [HELP_AGENTFORCE, TRAILHEAD],
  }),
  q({
    id: "q-ik-003",
    topicId: "t-ik-channel-benefits",
    difficulty: "medium",
    scenario:
      "An online retailer receives most support requests during evening hours, when its small support team is offline. Requests are simple order-status and returns questions. The retailer wants to improve response times without adding night-shift staff.",
    question: "Which channel strategy should the consultant recommend first?",
    options: [
      "Add a phone line with an IVR that plays order status",
      "Deploy an Agentforce Service Agent on web and in-app messaging grounded in order data and returns policy knowledge",
      "Extend Email-to-Case with an auto-response promising a reply within 24 hours",
      "Launch a social media support account monitored during business hours",
    ],
    correct: ["b"],
    explanation:
      "The requests are high-volume, simple and predictable (order status, returns), which is the ideal profile for an autonomous AI agent. Messaging is asynchronous and available 24/7, and grounding the agent in order data and policy knowledge lets it actually resolve the requests rather than just acknowledge them.",
    distractors: {
      a: "An IVR handles only the narrowest case (status lookup) and phone is the most expensive channel to add; returns questions would still queue for humans.",
      c: "An auto-response improves perceived responsiveness slightly but does not resolve anything; the customer still waits until morning.",
      d: "Social support monitored only in business hours does not address the evening gap at all.",
    },
    examClue:
      "'Simple, repetitive, out-of-hours' is the exam's cue for self-service or an AI agent, not for adding human capacity.",
    consultantInsight:
      "Before recommending an AI agent, confirm the data it needs (order status) is accessible to Salesforce in near real time. The channel is the easy part; the integration to the order system decides whether the agent is useful.",
    sources: [HELP_AGENTFORCE],
  }),
  q({
    id: "q-ik-004",
    topicId: "t-ik-contact-centre-types",
    difficulty: "easy",
    scenario:
      "A software company runs a B2B support organisation where each customer has a named account manager, contractual response times, and technical issues that often require engineering involvement.",
    question: "Which characteristics should the consultant expect to design for in this type of contact centre? (Choose two)",
    options: [
      "High volumes of anonymous, one-off interactions",
      "Entitlement-based SLAs tied to contracts",
      "Tiered support with escalation to specialist teams",
      "Primarily outbound telesales campaigns",
    ],
    correct: ["b", "c"],
    explanation:
      "B2B technical support is characterised by known customers with contractual commitments (entitlements and SLAs) and complex issues that move through tiers, from first-line support to specialists and engineering. Both shape the case management and routing design.",
    distractors: {
      a: "Anonymous, one-off interactions describe B2C consumer support, not a named-account B2B model.",
      d: "Outbound telesales is a sales contact centre model, unrelated to technical support.",
    },
    examClue:
      "Match the contact centre type to its drivers: B2B = contracts, entitlements, tiers; B2C = volume, deflection, self-service.",
    consultantInsight:
      "In B2B support, the account manager relationship matters. Design case visibility so account managers can see their customers' open issues without becoming the routing bottleneck.",
  }),
  q({
    id: "q-ik-005",
    topicId: "t-ik-knowledge-benefits",
    difficulty: "easy",
    scenario:
      "A utilities company has no knowledge base. New agents take twelve weeks to become productive, answers vary by agent, and the company is planning to introduce an Agentforce Service Agent next year.",
    question: "Which benefits of implementing Salesforce Knowledge should the consultant highlight? (Choose three)",
    options: [
      "Faster agent onboarding through a single source of approved answers",
      "More consistent answers across agents and channels",
      "A grounding source that lets an AI agent respond accurately",
      "Elimination of the need for case management",
      "Automatic resolution of every customer inquiry",
    ],
    correct: ["a", "b", "c"],
    explanation:
      "A curated knowledge base shortens onboarding, standardises answers across people and channels, and is the primary grounding source for Agentforce responses. Without trusted articles, an AI agent has nothing reliable to answer from.",
    distractors: {
      d: "Knowledge complements case management; it does not replace the need to track and resolve issues.",
      e: "Knowledge supports deflection and accuracy but cannot resolve every inquiry, and the exam penalises absolute claims.",
    },
    examClue:
      "Watch for absolute words such as 'eliminate' and 'every'. They are almost always wrong on this exam.",
    consultantInsight:
      "Position knowledge as a prerequisite for Agentforce in the roadmap. Clients who skip this step launch AI agents that hallucinate or constantly escalate, and then blame the technology.",
  }),
  q({
    id: "q-ik-006",
    topicId: "t-ik-business-challenges",
    difficulty: "medium",
    scenario:
      "During discovery, a contact centre director says agent attrition is 45% per year, and most leavers cite repetitive, low-value work. Customer satisfaction is also declining.",
    question: "How should the consultant frame the role of Agentforce in addressing these challenges?",
    options: [
      "Replace the agents who leave with AI agents to reduce hiring costs",
      "Automate repetitive requests so human agents focus on complex, higher-value interactions, and measure both attrition and CSAT",
      "Use AI to monitor agent productivity more closely and enforce handle-time targets",
      "Delay any AI work until attrition has been solved through HR initiatives",
    ],
    correct: ["b"],
    explanation:
      "The stated cause of attrition is repetitive, low-value work. Automating that work with an AI agent changes the human role toward more engaging, complex interactions, which addresses attrition and typically improves CSAT. Measuring both keeps the business case honest.",
    distractors: {
      a: "Framing AI as headcount replacement ignores the root cause, damages adoption and usually fails to improve CSAT.",
      c: "Tighter surveillance and handle-time pressure would likely worsen attrition and satisfaction.",
      d: "Attrition is partly caused by the work itself; AI is a lever for the fix, not something to defer until after it.",
    },
    examClue:
      "The exam favours answers where AI augments human agents and where outcomes are measured, over answers that replace people or increase control.",
    consultantInsight:
      "Bring the agents into the design. Agents who help define which requests the AI handles become advocates; agents who learn about it at go-live become resistors.",
    sources: [HELP_AGENTFORCE, TRAILHEAD],
  }),
  q({
    id: "q-ik-007",
    topicId: "t-ik-channel-benefits",
    difficulty: "hard",
    scenario:
      "A healthcare provider handles appointment changes, prescription queries and complaints. Regulators require that complaints are handled by a human and fully auditable. Appointment changes are high-volume and simple. Prescription queries require identity verification.",
    question: "Which channel design best matches these requirements?",
    options: [
      "Route all three request types through a single voice queue to guarantee human handling",
      "Use an Agentforce Service Agent for appointment changes, an authenticated messaging or portal flow with verification for prescriptions, and route complaints directly to human agents with full case records",
      "Handle everything through an AI agent and log conversations for audit purposes",
      "Use email for all requests so every interaction is automatically written down",
    ],
    correct: ["b"],
    explanation:
      "The requirements differ per request type, so the channel design should too: automate the simple, high-volume appointment work; require authentication before prescription information is shared; and keep complaints with humans, captured as cases for auditability.",
    distractors: {
      a: "Forcing simple appointment changes through voice is expensive and slow, and voice alone does not satisfy the verification need for prescriptions.",
      c: "Regulation requires human handling of complaints; an AI-only design fails compliance regardless of logging.",
      d: "Email is slow for appointment changes, weak for identity verification and does not by itself route complaints to humans.",
    },
    examClue:
      "When a scenario lists several request types with different constraints, the right answer segments them rather than picking one channel for all.",
    consultantInsight:
      "Document the regulatory constraints as explicit design rules (for example 'complaint topic always escalates') and test them, because agent instructions alone are not an audit control.",
    sources: [HELP_AGENTFORCE, ARCHITECTS],
  }),

  // -------------------------------------------------------------------------
  // IMPLEMENTATION STRATEGIES
  // -------------------------------------------------------------------------
  q({
    id: "q-is-001",
    topicId: "t-is-engagement-lifecycle",
    difficulty: "easy",
    scenario:
      "A consultant has just been assigned to a Service Cloud and Agentforce implementation for an insurer. The sales team has already promised a go-live date. No requirements have been documented.",
    question: "What should the consultant do first?",
    options: [
      "Start configuring the Service Console so there is visible progress",
      "Run discovery workshops to capture current-state processes, pain points and success criteria",
      "Build the Agentforce agent first because it is the most visible deliverable",
      "Ask the customer to sign off the go-live date before any work begins",
    ],
    correct: ["b"],
    explanation:
      "Every successful engagement starts with understanding the current state, the problems to solve and how success will be measured. Building before discovery leads to rework and a design that fits the consultant's assumptions rather than the client's needs.",
    distractors: {
      a: "Configuring without requirements produces rework and false confidence.",
      c: "An AI agent needs defined use cases, knowledge and data. It is the last thing to build, not the first.",
      d: "Sign-off on an unvalidated date does not reduce risk; discovery does.",
    },
    examClue:
      "'No requirements documented' means the answer is discovery, regardless of what has been promised.",
    consultantInsight:
      "Use discovery to reset the timeline conversation with evidence. A one-page 'what we learned and what it means for the date' summary lands far better than a generic delay request.",
  }),
  q({
    id: "q-is-002",
    topicId: "t-is-requirements-discovery",
    difficulty: "medium",
    scenario:
      "In a discovery workshop, the head of support asks for 'an AI agent that handles everything customers ask'. The support team handles 140 distinct request types, many involving account changes with financial impact.",
    question: "What is the most appropriate consultant response?",
    options: [
      "Agree to the scope and plan to build topics for all 140 request types",
      "Analyse request volumes and complexity, then propose an initial scope of a few high-volume, low-risk request types with a roadmap for the rest",
      "Decline the AI agent until all 140 request types are documented as knowledge articles",
      "Recommend the customer purchase more licences to cover the expected volume",
    ],
    correct: ["b"],
    explanation:
      "Good discovery turns an aspiration into a prioritised scope. Volume and complexity analysis identifies the request types where an AI agent delivers value with manageable risk, and a roadmap shows how the scope will grow. This is how consultants manage expectations without saying no.",
    distractors: {
      a: "Building 140 topics at once is unmanageable, untestable and exposes financially sensitive processes to an untested agent.",
      c: "A blanket refusal ignores the value available from a narrow first release.",
      d: "Licensing is not the constraint being discussed and does not address scope or risk.",
    },
    examClue:
      "The exam rewards prioritisation and phased scope over both 'yes to everything' and 'no until perfect'.",
    consultantInsight:
      "A quick Pareto analysis of the last 90 days of cases usually shows that 10 to 15 request types make up most of the volume. Start there and show the numbers.",
  }),
  q({
    id: "q-is-003",
    topicId: "t-is-licensing-deployment",
    difficulty: "medium",
    scenario:
      "A retailer with 300 agents across three countries is moving from a legacy system to Service Cloud with messaging and an Agentforce Service Agent. Leadership is nervous about disruption during the peak season in eight weeks.",
    question: "Which deployment strategy should the consultant recommend?",
    options: [
      "A big-bang cut-over of all three countries before the peak season",
      "A phased rollout starting with one country and core case management, launching the AI agent after the peak season with lessons learned",
      "Deploy the AI agent to all customers first because it reduces load during peak",
      "Postpone the whole programme by a year",
    ],
    correct: ["b"],
    explanation:
      "Phased deployment limits blast radius, lets the team learn on a smaller population, and avoids introducing an untested AI agent during the highest-risk period. Launching the agent after peak, with real case data to ground and test it, is the responsible sequence.",
    distractors: {
      a: "A big-bang change immediately before peak maximises disruption risk for all agents and customers simultaneously.",
      c: "An untested AI agent facing peak volume is the highest-risk option; if it fails, it fails at the worst moment.",
      d: "A full-year delay throws away achievable value; the risk can be managed through phasing.",
    },
    examClue:
      "Peak season plus a tight timeline is the exam's cue for a phased, risk-managed rollout.",
    consultantInsight:
      "Agree a change freeze window with the client well ahead of peak and put it in the plan. It is much easier to protect a freeze that was agreed in month one than to argue for it in week seven.",
  }),
  q({
    id: "q-is-004",
    topicId: "t-is-change-adoption",
    difficulty: "medium",
    scenario:
      "Six weeks after go-live, supervisors report that agents are still logging cases in spreadsheets and ignoring recommended knowledge articles. Training attendance was 95%.",
    question: "Which action is most likely to improve adoption?",
    options: [
      "Repeat the same training course for all agents",
      "Identify team champions, gather agent feedback on friction points, address quick wins in the console, and make adoption visible in team dashboards",
      "Disable the legacy spreadsheet access and mandate Salesforce use",
      "Add a validation rule that blocks case closure unless an article is attached",
    ],
    correct: ["b"],
    explanation:
      "High training attendance with low adoption indicates a usability or motivation problem, not a knowledge problem. Champions, direct feedback, rapid fixes to friction and visible adoption metrics address the actual causes and build ownership.",
    distractors: {
      a: "Training was already delivered and attended; repeating it does not address why agents avoid the tool.",
      c: "Removing the workaround without fixing the friction creates resentment and hidden workarounds.",
      d: "A hard block on closure produces junk article attachments and slows agents down.",
    },
    examClue:
      "When training was completed but behaviour did not change, the answer is engagement and friction removal, not more training or enforcement.",
    consultantInsight:
      "Shadow a few agents for an hour. The reason for the spreadsheet is usually a missing field, a slow page or a report they cannot get from Salesforce.",
  }),
  q({
    id: "q-is-005",
    topicId: "t-is-agentforce-governance",
    difficulty: "hard",
    scenario:
      "A financial services client wants to launch an Agentforce Service Agent that can update customer contact details and explain fee structures. Compliance is concerned about the agent taking actions it should not.",
    question: "Which governance measures should the consultant include in the design? (Choose three)",
    options: [
      "Limit the agent's actions to a defined set, with instructions and guardrails scoped per topic",
      "Pilot with a limited audience and review conversation transcripts before expanding",
      "Route any request outside the agent's topics to a human agent with the conversation context",
      "Give the agent broad permissions so it can handle unexpected requests",
      "Skip the Einstein Trust Layer to reduce response latency",
    ],
    correct: ["a", "b", "c"],
    explanation:
      "Responsible AI agent rollout combines a tightly scoped action set with per-topic instructions, a monitored pilot with transcript review, and a clear escalation path for anything out of scope. These measures give compliance visibility and control while still delivering value.",
    distractors: {
      d: "Broad permissions are the opposite of what compliance needs; the agent should act only through explicitly designed actions.",
      e: "The Trust Layer provides the safeguards (such as data masking and toxicity detection) that make the design acceptable; removing it increases risk.",
    },
    examClue:
      "Governance questions want scoped actions, pilots with review and human escalation. Anything that widens permissions or removes safeguards is wrong.",
    consultantInsight:
      "Write a short 'agent charter' with compliance: what it may do, what it must never do, and who reviews transcripts. It becomes the acceptance criteria for the pilot.",
    sources: [HELP_AGENTFORCE, ARCHITECTS],
  }),
  q({
    id: "q-is-006",
    topicId: "t-is-testing-training-golive",
    difficulty: "medium",
    scenario:
      "A Service Cloud implementation is two weeks from go-live. The client wants to skip user acceptance testing because the build 'looks right' in demos and the team is busy.",
    question: "What should the consultant recommend?",
    options: [
      "Skip UAT and rely on hypercare to catch issues after go-live",
      "Run a focused UAT with real agents on the highest-volume end-to-end scenarios, including the AI agent handoff, before go-live",
      "Have the consulting team perform UAT on the client's behalf",
      "Delay go-live by three months to allow a full regression suite",
    ],
    correct: ["b"],
    explanation:
      "UAT validates that the solution works for real users in real scenarios, which demos cannot. A scoped UAT concentrating on the highest-volume, highest-risk flows fits the time available and protects go-live.",
    distractors: {
      a: "Hypercare is for stabilisation, not for discovering that core processes do not work.",
      c: "Consultants testing their own build is not acceptance testing; the point is the client's users accepting it.",
      d: "A three-month delay is disproportionate when a focused UAT can manage the risk.",
    },
    examClue:
      "The consultant's job is to right-size testing, not to skip it or over-engineer it.",
    consultantInsight:
      "Prepare UAT scripts from the user stories agreed in discovery. If a story cannot be turned into a test, it was never a requirement.",
  }),
  q({
    id: "q-is-007",
    topicId: "t-is-licensing-deployment",
    difficulty: "hard",
    scenario:
      "A client wants customers to message via WhatsApp, agents to work in the Service Console, and an AI agent to handle first-line questions. The client asks which capabilities require licensing beyond a base Service Cloud licence.",
    question: "What should the consultant advise?",
    options: [
      "Everything described is included in the base Service Cloud licence",
      "Messaging channels such as WhatsApp and Agentforce Service Agent are typically licensed separately from the base Service Cloud licence, so confirm the required add-ons and consumption model with Salesforce before finalising scope",
      "Only the Service Console requires an additional licence",
      "Licensing should be decided after the build so the client only pays for what is used",
    ],
    correct: ["b"],
    explanation:
      "Digital engagement channels (including WhatsApp messaging) and Agentforce are generally add-ons with their own licensing or consumption models. The consultant should identify these early and confirm with the Salesforce account team so scope, budget and timeline are aligned.",
    distractors: {
      a: "Messaging channels and AI agents are not part of a base licence; assuming so creates a budget surprise late in the project.",
      c: "The Service Console is a standard Service Cloud capability; the add-ons are the messaging and AI components.",
      d: "Licensing constrains what can be built and how it scales, so it must be understood before the design is finalised.",
    },
    examClue:
      "The exam does not test price lists, but it does expect you to know that digital channels and Agentforce are add-ons to confirm early.",
    consultantInsight:
      "Keep a 'licensing assumptions' section in the design document and get the account executive to initial it. Consumption-based AI licensing in particular needs a volume estimate from discovery.",
  }),
  q({
    id: "q-is-008",
    topicId: "t-is-requirements-discovery",
    difficulty: "easy",
    scenario:
      "During discovery, a stakeholder describes a requirement as 'cases should be resolved faster'.",
    question: "What should the consultant do to make this requirement usable for design and testing?",
    options: [
      "Accept it as written and address it through general performance improvements",
      "Work with the stakeholder to define measurable acceptance criteria, such as a target resolution time by case type and priority",
      "Replace it with a requirement to implement milestones",
      "Log it as out of scope because it is not specific",
    ],
    correct: ["b"],
    explanation:
      "Vague requirements cannot be designed for or tested. Turning 'faster' into measurable acceptance criteria (by case type, priority and target) gives the design a goal and gives UAT a pass/fail test.",
    distractors: {
      a: "Unmeasured requirements produce unmeasurable outcomes and disagreements at acceptance.",
      c: "Milestones may be part of the solution, but jumping to a feature skips understanding what 'faster' means.",
      d: "The stakeholder has a real need; the consultant's role is to sharpen it, not discard it.",
    },
    examClue:
      "Whenever a requirement is vague, the exam expects the consultant to clarify and quantify, not to pick a feature.",
    consultantInsight:
      "Ask 'how would you know this worked?' It is the fastest route from an aspiration to an acceptance criterion.",
  }),

  // -------------------------------------------------------------------------
  // AGENTFORCE SERVICE SOLUTION DESIGN
  // -------------------------------------------------------------------------
  q({
    id: "q-sd-001",
    topicId: "t-sd-agentforce-capabilities",
    difficulty: "easy",
    scenario:
      "A consumer electronics company wants an AI agent on its website that can answer warranty questions from its knowledge base, check the status of a repair by looking up a case, and hand the conversation to a human when the customer is frustrated.",
    question: "Which Salesforce capability is designed to meet all of these requirements?",
    options: [
      "Einstein Article Recommendations in the Service Console",
      "Agentforce Service Agent with topics, actions and escalation to Omni-Channel",
      "A Web-to-Case form with auto-response rules",
      "Einstein Case Classification",
    ],
    correct: ["b"],
    explanation:
      "Agentforce Service Agent is the autonomous, customer-facing agent that can be grounded in Knowledge, perform actions such as looking up a case, and escalate to a human agent through Omni-Channel. The other options assist human agents or capture cases but do not converse with customers.",
    distractors: {
      a: "Article recommendations help human agents inside the console; they do not answer customers directly.",
      c: "Web-to-Case captures a request; it cannot answer questions or look up repair status conversationally.",
      d: "Case Classification predicts field values for agents; it is not a conversational capability.",
    },
    examClue:
      "Customer-facing, conversational and autonomous points to Agentforce Service Agent. Agent-assist features are for humans in the console.",
    consultantInsight:
      "Separate the three capabilities in your design: knowledge answers, data actions and escalation. Each has a different owner, test approach and failure mode.",
    sources: [HELP_AGENTFORCE],
  }),
  q({
    id: "q-sd-002",
    topicId: "t-sd-topics-actions",
    difficulty: "medium",
    scenario:
      "A consultant is designing an Agentforce Service Agent for a travel company. Customers ask about booking changes, refund policies and loyalty points. The client wants the agent to behave differently for each area, including which data it may access.",
    question: "How should the consultant structure the agent?",
    options: [
      "Create one topic with a long instruction covering all three areas",
      "Create a separate topic for each area, each with its own instructions and only the actions that area needs",
      "Create three separate agents and ask customers to choose one at the start",
      "Handle the logic in a single Apex class invoked for every message",
    ],
    correct: ["b"],
    explanation:
      "Topics are the unit of scope in Agentforce: each has its own classification description, instructions and assigned actions. Separating booking changes, refunds and loyalty into topics keeps instructions focused and restricts the actions (and therefore data access) available in each context.",
    distractors: {
      a: "One monolithic topic makes instructions ambiguous, hard to test and gives every action access in every context.",
      c: "Multiple agents fragment the experience and duplicate configuration; topic routing within one agent is the intended pattern.",
      d: "A single Apex class bypasses the agent's reasoning model and makes the solution brittle and hard to maintain.",
    },
    examClue:
      "'Behave differently per area' maps to topics; 'what it can do' maps to actions assigned to those topics.",
    consultantInsight:
      "Write each topic's description as if it were the router's only hint, because it is. Overlapping descriptions cause misclassification, which is the most common cause of poor agent behaviour.",
    sources: [HELP_AGENTFORCE, TRAILHEAD],
  }),
  q({
    id: "q-sd-003",
    topicId: "t-sd-topics-actions",
    difficulty: "medium",
    scenario:
      "An Agentforce Service Agent must be able to reschedule a delivery. The rescheduling logic already exists as an autolaunched Flow used by human agents. The client wants to avoid duplicating logic.",
    question: "What should the consultant recommend?",
    options: [
      "Rebuild the logic as a prompt template so the agent can perform it",
      "Expose the existing Flow as an agent action so the agent can invoke it with the required inputs",
      "Have the agent send an email to the operations team asking them to reschedule",
      "Rewrite the Flow in Apex because agents can only call Apex",
    ],
    correct: ["b"],
    explanation:
      "Flows can be surfaced as agent actions. Reusing the tested rescheduling Flow avoids duplicate logic, keeps one place to maintain business rules and lets the agent collect the inputs the Flow requires.",
    distractors: {
      a: "Prompt templates generate text; they do not execute transactional business logic like rescheduling.",
      c: "Emailing a team turns an automated action into a manual one and defeats the purpose of the agent.",
      d: "Agents can invoke Flow actions as well as Apex; rewriting working automation adds risk with no benefit.",
    },
    examClue:
      "'Logic already exists as a Flow' plus 'avoid duplication' means expose it as an action.",
    consultantInsight:
      "Check the Flow's input and output variables are clearly named and described; the agent uses those descriptions to decide what to ask the customer.",
    sources: [HELP_AGENTFORCE],
  }),
  q({
    id: "q-sd-004",
    topicId: "t-sd-grounding-trust",
    difficulty: "hard",
    scenario:
      "A bank's compliance team will only approve an AI agent if customer personal data is not exposed to the underlying language model and if the agent's answers come from approved bank content rather than general knowledge.",
    question: "Which design elements address these two concerns? (Choose two)",
    options: [
      "Rely on the Einstein Trust Layer's data masking and zero-retention safeguards for data sent to the model",
      "Ground the agent's responses in the bank's published Knowledge articles",
      "Train a custom model on the bank's customer records",
      "Allow the agent to search the public internet for the most current answers",
    ],
    correct: ["a", "b"],
    explanation:
      "The Einstein Trust Layer applies safeguards such as masking sensitive data and zero data retention for model calls, addressing the exposure concern. Grounding in approved Knowledge articles constrains answers to bank-approved content, addressing the accuracy and provenance concern.",
    distractors: {
      c: "Training a model on customer records is the opposite of the compliance requirement and is not how Agentforce is designed to be used.",
      d: "Public internet search removes the guarantee that answers come from approved content.",
    },
    examClue:
      "'Not exposed to the model' points at the Trust Layer; 'approved content' points at grounding in Knowledge.",
    consultantInsight:
      "Bring compliance a diagram of the request path showing where masking happens and where retrieval happens. Abstract assurances rarely satisfy them; a data flow usually does.",
    sources: [HELP_AGENTFORCE, ARCHITECTS],
  }),
  q({
    id: "q-sd-005",
    topicId: "t-sd-handoff",
    difficulty: "medium",
    scenario:
      "Customers who are escalated from the Agentforce Service Agent to a human agent complain that they have to repeat everything. Human agents say they receive the chat with no context.",
    question: "What should the consultant change in the design?",
    options: [
      "Instruct the AI agent to apologise before escalating",
      "Route the escalation through Omni-Channel so the human agent receives the conversation transcript and any case created or updated by the agent",
      "Ask customers to note their reference number before escalation",
      "Disable escalation and have the AI agent create a case for later callback",
    ],
    correct: ["b"],
    explanation:
      "A well-designed handoff passes the conversation and its context to the human agent. Routing through Omni-Channel delivers the transcript and related records to the agent's console so the customer does not repeat themselves.",
    distractors: {
      a: "An apology does not solve the missing context.",
      c: "Pushing the burden onto the customer is poor experience and still requires the agent to search for context.",
      d: "Removing real-time escalation harms customers who need a human now.",
    },
    examClue:
      "Handoff questions are about preserving context: transcript plus records to the human agent's workspace.",
    consultantInsight:
      "Test the handoff from the human agent's perspective in UAT: open the console, receive the work item, and check the transcript and case are visible without clicking around.",
    sources: [HELP_AGENTFORCE],
  }),
  q({
    id: "q-sd-006",
    topicId: "t-sd-omnichannel",
    difficulty: "medium",
    scenario:
      "A software vendor's support team has agents who speak different languages and hold different product specialisms. Cases and chats should go to an available agent who matches both the language and the product of the request.",
    question: "Which Omni-Channel routing approach should the consultant recommend?",
    options: [
      "Queue-based routing with one queue per product",
      "Skills-based routing with language and product defined as skills",
      "Assignment rules that assign cases to individual users by product",
      "Manual routing by a dispatcher",
    ],
    correct: ["b"],
    explanation:
      "Skills-based routing matches work items to agents based on multiple required skills, such as language and product. Queue-based routing would need a queue for every language-and-product combination, which does not scale.",
    distractors: {
      a: "One queue per product cannot express the language requirement without multiplying queues.",
      c: "Assignment rules to named users do not consider availability or capacity and do not handle chats.",
      d: "Manual dispatch is slow, expensive and does not use agent availability data.",
    },
    examClue:
      "Two or more matching attributes (language plus product) means skills-based routing.",
    consultantInsight:
      "Keep the skill list small and governed. Skill sprawl (dozens of narrowly defined skills) makes staffing impossible and leaves work items waiting because no one matches all skills.",
  }),
  q({
    id: "q-sd-007",
    topicId: "t-sd-console",
    difficulty: "easy",
    scenario:
      "Agents handling cases in the Service Console frequently perform the same sequence: update the case status, send a templated email, and add a standard internal comment. They complain this takes many clicks per case.",
    question: "Which capability should the consultant recommend to reduce effort?",
    options: [
      "Macros that run the sequence of actions with one click",
      "A new case record type for each scenario",
      "An escalation rule that updates the case automatically",
      "A dashboard showing the agents' click counts",
    ],
    correct: ["a"],
    explanation:
      "Macros automate repetitive multi-step actions in the console, such as updating fields, sending email templates and posting comments, with a single click.",
    distractors: {
      b: "Record types control layouts and picklists; they do not automate actions.",
      c: "Escalation rules react to time-based criteria, not to an agent's intent to perform a sequence.",
      d: "Measuring clicks does not remove them.",
    },
    examClue:
      "'Repetitive sequence of actions in the console' is the cue for macros; 'repetitive text' is the cue for quick text.",
    consultantInsight:
      "Build macros with the agents who will use them and review them quarterly. Stale macros with outdated templates quietly damage customer communication.",
  }),
  q({
    id: "q-sd-008",
    topicId: "t-sd-solution-tradeoffs",
    difficulty: "hard",
    scenario:
      "A client requires that high-priority cases from strategic accounts be visible to an executive team, that the executives can comment, and that agents are notified of those comments. A developer proposes a custom Lightning Web Component with Apex sharing and a custom notification framework.",
    question: "What should the consultant recommend, and why?",
    options: [
      "Approve the custom build because it meets the requirement exactly",
      "Meet the requirement with standard features such as case teams or sharing rules, Chatter feed on the case, and standard notifications, reserving custom code for gaps that standard features cannot fill",
      "Reject the requirement as too complex",
      "Give the executives the System Administrator profile so they can see everything",
    ],
    correct: ["b"],
    explanation:
      "Consultants should prefer declarative, standard capabilities: sharing rules or case teams provide visibility, Chatter on the case provides commenting and notifications, and all are maintainable without code. Custom code is reserved for genuine gaps.",
    distractors: {
      a: "Custom code has ongoing maintenance cost and risk; it should not be the first choice when standard features fit.",
      c: "The requirement is reasonable and achievable with standard capabilities.",
      d: "Granting administrator access to executives is a serious security and governance error.",
    },
    examClue:
      "The exam consistently favours 'standard and declarative first' over custom code, and never over-permissions users to solve a visibility need.",
    consultantInsight:
      "Ask the developer to list what the standard approach cannot do. Often the answer is 'nothing', and the conversation ends with a smaller, safer solution.",
    sources: [HELP, ARCHITECTS],
  }),
  q({
    id: "q-sd-009",
    topicId: "t-sd-performance",
    difficulty: "medium",
    scenario:
      "After go-live, agents report the case record page takes several seconds to load. The page has fourteen related lists, six embedded reports and three record-triggered flows that run on every update.",
    question: "Which actions should the consultant take first to improve performance? (Choose two)",
    options: [
      "Simplify the record page by removing or collapsing rarely used related lists and embedded reports",
      "Review the record-triggered flows for unnecessary work and consolidate or add entry conditions",
      "Move all agents to a different browser",
      "Increase the number of Salesforce licences",
    ],
    correct: ["a", "b"],
    explanation:
      "Page complexity (many related lists and embedded components) and heavy automation on every save are the most common causes of slow console pages. Simplifying the page and tightening automation entry conditions address the root causes.",
    distractors: {
      c: "Browser choice rarely explains multi-second page loads caused by page and automation design.",
      d: "Licence count has no effect on page performance.",
    },
    examClue:
      "Performance questions point to page design and automation load. Options about hardware, browsers or licences are distractors.",
    consultantInsight:
      "Use the Lightning page performance analysis in the App Builder with the client watching. Seeing the component-level timings makes the case for simplification far more persuasive than opinion.",
    sources: [HELP, ARCHITECTS],
  }),
  q({
    id: "q-sd-010",
    topicId: "t-sd-adjacent",
    difficulty: "medium",
    scenario:
      "An appliance manufacturer handles warranty cases in Service Cloud. When a repair needs an engineer on site, agents currently email a separate scheduling team, and customers cannot see appointment details.",
    question: "Which capability should the consultant recommend to integrate on-site repairs with the case process?",
    options: [
      "Salesforce Field Service, creating work orders from cases and scheduling engineer appointments",
      "Experience Cloud with a public knowledge base",
      "Service Cloud Voice for inbound calls",
      "Email-to-Case for the scheduling team's inbox",
    ],
    correct: ["a"],
    explanation:
      "Field Service extends the case process to on-site work: work orders link to cases, appointments are scheduled and dispatched, and customers can be kept informed of the appointment. It replaces the email hand-off with a connected process.",
    distractors: {
      b: "A knowledge base does not schedule or track engineers.",
      c: "Voice addresses inbound telephony, not on-site work management.",
      d: "Routing the scheduling emails into cases keeps the manual process; it does not manage appointments.",
    },
    examClue:
      "'Engineer on site', 'appointment' and 'work order' are Field Service cues.",
    consultantInsight:
      "Field Service is a significant scope increase with its own licensing and data model. Position it as a phase with its own discovery rather than a quick add-on to the case project.",
  }),
  q({
    id: "q-sd-011",
    topicId: "t-sd-agentforce-capabilities",
    difficulty: "hard",
    scenario:
      "A client is choosing the first use case for an Agentforce Service Agent. Candidates: (1) explaining account closure options, which involves regulatory disclosures; (2) answering 'where is my order' using order data; (3) negotiating goodwill credits for complaints.",
    question: "Which use case should the consultant recommend as the first release, and why?",
    options: [
      "Account closure, because it is the most valuable to automate",
      "Where is my order, because it is high-volume, has a clear data source, and carries low risk if the agent is wrong",
      "Goodwill credits, because it demonstrates the agent taking actions",
      "All three together to maximise return on the licence investment",
    ],
    correct: ["b"],
    explanation:
      "The best first use case is high-volume, well-defined, backed by reliable data and low-consequence if imperfect. 'Where is my order' fits all four. Regulatory disclosures and financial negotiation carry compliance and financial risk that make them poor first candidates.",
    distractors: {
      a: "Regulatory disclosures require precision and auditability; an AI agent's first release is not the place for them.",
      c: "Financial decisions with discretionary elements are high-risk and difficult to bound with instructions.",
      d: "Launching everything at once maximises risk and prevents learning from a contained pilot.",
    },
    examClue:
      "First AI use case selection: volume, clarity, data availability, low risk. Pick the option that names those criteria.",
    consultantInsight:
      "Score candidate use cases in a simple matrix (volume, complexity, data readiness, risk) with the client. The matrix does the persuading and survives stakeholder changes.",
    sources: [HELP_AGENTFORCE, ARCHITECTS],
  }),
];
