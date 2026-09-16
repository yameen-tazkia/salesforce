import { q, HELP, HELP_AGENTFORCE, TRAILHEAD } from "./question-helper";

/** Knowledge Management · Intake and Interaction Channels · Case Management */
export const QUESTIONS_2 = [
  // -------------------------------------------------------------------------
  // KNOWLEDGE MANAGEMENT
  // -------------------------------------------------------------------------
  q({
    id: "q-km-001",
    topicId: "t-km-article-lifecycle",
    difficulty: "easy",
    scenario:
      "A support team wants agents to draft knowledge articles while resolving cases, but only a small editorial group should be able to publish content that customers can see.",
    question: "How should the consultant design the article lifecycle?",
    options: [
      "Allow all agents to publish directly to save time",
      "Let agents create draft articles, route them through an approval process, and grant publish permission only to the editorial group",
      "Have the editorial group write every article from scratch",
      "Publish all drafts automatically after seven days",
    ],
    correct: ["b"],
    explanation:
      "Salesforce Knowledge separates authoring from publishing. Agents capture knowledge as drafts in the workflow, an approval process routes drafts to reviewers, and publishing rights are limited through Knowledge permissions. This balances contribution with control.",
    distractors: {
      a: "Unreviewed customer-facing content risks inaccuracy and brand damage.",
      c: "Removing agents from authoring loses the frontline insight and creates a bottleneck.",
      d: "Time-based auto-publishing bypasses review entirely.",
    },
    examClue:
      "Draft by many, publish by few: the exam expects approval processes and publish permissions, not open publishing.",
    consultantInsight:
      "Agree the review SLA with the editorial group. If drafts sit unreviewed for weeks, agents stop writing them.",
  }),
  q({
    id: "q-km-002",
    topicId: "t-km-article-lifecycle",
    difficulty: "medium",
    scenario:
      "A published article about a return policy needs updating. Agents are worried that editing it will remove the current version from the help centre while the update is in progress.",
    question: "What should the consultant explain about how Salesforce Knowledge handles this?",
    options: [
      "The published version stays live while a new draft version is edited; publishing the new version replaces it and retains version history",
      "Editing a published article immediately unpublishes it",
      "A new article must be created and the old one deleted",
      "Published articles cannot be edited",
    ],
    correct: ["a"],
    explanation:
      "Knowledge versioning allows a new draft version to be created from a published article. The published version remains visible until the new version is published, and previous versions are retained for history and audit.",
    distractors: {
      b: "Editing creates a new draft version; it does not unpublish the current one.",
      c: "Creating and deleting articles breaks links, loses history and is unnecessary.",
      d: "Published articles can be edited through versioning.",
    },
    examClue:
      "'Update a published article' maps to article versions; the live version is unaffected until the new version is published.",
    consultantInsight:
      "Show the version history to the knowledge team during training. It removes the fear of editing and makes them more willing to keep content current.",
  }),
  q({
    id: "q-km-003",
    topicId: "t-km-data-categories",
    difficulty: "medium",
    scenario:
      "A manufacturer's knowledge base covers three product lines and two regions. Internal engineering notes must be visible only to employees. Partners should see partner-specific articles for their region. Customers should only see public articles.",
    question: "Which design meets these visibility requirements?",
    options: [
      "Create a separate knowledge base for each audience",
      "Use data category groups for product and region, control category visibility by role or profile, and use article channels (internal, partner, customer, public) to control audience",
      "Rely on article titles to indicate the audience",
      "Store engineering notes in a different object",
    ],
    correct: ["b"],
    explanation:
      "Data categories classify articles (by product and region), category visibility restricts which categories a user's role or profile can see, and channel settings decide whether an article is available internally, to partners, to customers or publicly. Together they address all three audiences in one knowledge base.",
    distractors: {
      a: "Multiple knowledge bases duplicate content and are not how Salesforce Knowledge is structured.",
      c: "Titles do not enforce security.",
      d: "Moving notes to another object loses Knowledge features such as search, versions and article attachment.",
    },
    examClue:
      "Categories classify, category visibility restricts, channels publish to audiences. Questions combine at least two of these.",
    consultantInsight:
      "Design the category hierarchy with the client's product and support teams together; changing category groups after thousands of articles are categorised is painful.",
  }),
  q({
    id: "q-km-004",
    topicId: "t-km-kcs",
    difficulty: "medium",
    scenario:
      "A support director wants to adopt Knowledge-Centered Service. Agents currently resolve cases and, if time allows, write articles at the end of the week.",
    question: "Which change most closely reflects KCS practice?",
    options: [
      "Assign one agent to write all articles on Fridays",
      "Capture and reuse knowledge in the workflow: agents search first, link or improve an article when resolving a case, and create a draft when none exists",
      "Require a knowledge article for every case before it can be closed",
      "Import a third-party article library so agents do not need to write",
    ],
    correct: ["b"],
    explanation:
      "KCS makes knowledge a by-product of solving: search before solving, reuse and improve existing articles, and capture new knowledge at the moment of resolution. Writing articles as an end-of-week task is exactly the pattern KCS replaces.",
    distractors: {
      a: "Centralising authoring to one person is the opposite of the collective ownership KCS relies on.",
      c: "A mandatory article per case creates duplicates and low-quality content; KCS focuses on reuse and improvement.",
      d: "External libraries can help, but KCS is about capturing the organisation's own experience in the workflow.",
    },
    examClue:
      "KCS keywords: 'in the workflow', 'reuse', 'improve', 'collective ownership'. Batch writing and mandatory articles are distractors.",
    consultantInsight:
      "Measure article reuse (link rate) rather than article count. It changes agent behaviour from producing content to finding and improving it.",
    sources: [HELP, TRAILHEAD],
  }),
  q({
    id: "q-km-005",
    topicId: "t-km-agent-grounding",
    difficulty: "hard",
    scenario:
      "An Agentforce Service Agent grounded in Knowledge gives inconsistent answers about delivery charges. Investigation shows five articles mention delivery charges, two are outdated, and the correct article is a long PDF-style page covering many topics.",
    question: "What should the consultant recommend to improve the agent's answers? (Choose two)",
    options: [
      "Archive or update the outdated articles and consolidate duplicated content",
      "Restructure long articles into focused, well-titled articles so retrieval returns the relevant content",
      "Increase the agent's response length so it can quote all five articles",
      "Remove Knowledge grounding and rely on the model's general knowledge",
    ],
    correct: ["a", "b"],
    explanation:
      "AI answers are only as good as the retrieved content. Removing stale and duplicate articles eliminates conflicting sources, and restructuring long, mixed articles into focused ones improves retrieval precision so the agent grounds on the right passage.",
    distractors: {
      c: "Longer responses that quote conflicting articles make the inconsistency worse for the customer.",
      d: "Ungrounded answers are more likely to be wrong and cannot be traced to approved content.",
    },
    examClue:
      "When an AI agent answers inconsistently, look for options that improve the knowledge source, not the model or the response length.",
    consultantInsight:
      "Run a knowledge health check before any Agentforce launch: duplicates, stale articles, and articles longer than a screen or two. It is the most reliable predictor of agent answer quality.",
    sources: [HELP_AGENTFORCE, HELP],
  }),
  q({
    id: "q-km-006",
    topicId: "t-km-adoption-maintenance",
    difficulty: "medium",
    scenario:
      "Six months after launching Knowledge, article usage has dropped, and agents say many articles are out of date. Nobody is sure who owns which article.",
    question: "Which approach should the consultant recommend to restore trust in the knowledge base?",
    options: [
      "Delete all articles older than six months",
      "Assign article ownership, set review cadences based on article type, use article feedback and usage reports to prioritise updates, and report knowledge quality to leadership",
      "Ask customers to flag outdated articles on the help centre",
      "Freeze article creation until the backlog is reviewed",
    ],
    correct: ["b"],
    explanation:
      "Knowledge maintenance needs clear ownership, a review rhythm, and data (feedback, ratings, usage, case linkage) to focus effort where it matters. Reporting to leadership keeps it resourced. This is a governance answer, not a clean-up answer.",
    distractors: {
      a: "Age alone does not determine accuracy; wholesale deletion destroys valuable content.",
      c: "Customer feedback is useful input, but it does not replace ownership and review.",
      d: "Freezing creation stops the capture of current knowledge and does not fix stale content.",
    },
    examClue:
      "Adoption and maintenance questions want ownership, cadence, feedback data and reporting.",
    consultantInsight:
      "Put a 'valid until' date on each article type: policies quarterly, how-tos annually, release-specific content per release. Reviewing by type keeps the workload realistic.",
  }),
  q({
    id: "q-km-007",
    topicId: "t-km-agent-grounding",
    difficulty: "easy",
    scenario:
      "Agents spend time searching for articles while on calls. The client wants relevant articles to appear on the case automatically based on the case content.",
    question: "Which capability should the consultant recommend?",
    options: [
      "Knowledge article recommendations displayed in the console based on the case's fields and description",
      "A report of the most viewed articles",
      "A required article field on the case layout",
      "A weekly email listing new articles",
    ],
    correct: ["a"],
    explanation:
      "Knowledge in the Service Console can suggest articles relevant to the case, using the case's content to surface likely matches so agents can review and attach them without manual searching.",
    distractors: {
      b: "A popularity report does not relate articles to the case in front of the agent.",
      c: "A required field forces an attachment; it does not help find the right article.",
      d: "A newsletter does not help during the call.",
    },
    examClue:
      "'Automatically based on case content' is article suggestions or recommendations in the console.",
    consultantInsight:
      "Recommendation quality depends on case data quality. If the subject and description are empty, no recommendation engine can help; improve intake forms first.",
  }),

  // -------------------------------------------------------------------------
  // INTAKE AND INTERACTION CHANNELS
  // -------------------------------------------------------------------------
  q({
    id: "q-ic-001",
    topicId: "t-ic-messaging",
    difficulty: "medium",
    scenario:
      "A retailer wants customers to message support from within its mobile app, continue the conversation later without losing context, and have an Agentforce Service Agent respond first before a human is involved.",
    question: "Which channel should the consultant recommend?",
    options: [
      "Messaging for In-App and Web with the Agentforce Service Agent deployed on the channel",
      "Email-to-Case with a mobile-friendly template",
      "A Web-to-Case form embedded in the app",
      "Service Cloud Voice with a click-to-call button",
    ],
    correct: ["a"],
    explanation:
      "Messaging for In-App and Web provides a persistent, asynchronous conversation inside the retailer's own app, keeps context across sessions, and supports deploying an AI agent as the first responder with escalation to human agents.",
    distractors: {
      b: "Email is asynchronous but not conversational and does not support an AI agent responding in real time within the app.",
      c: "A form captures a request once; it is not a conversation and offers no continuity.",
      d: "Voice is synchronous and cannot be resumed later; it does not meet the asynchronous continuity requirement.",
    },
    examClue:
      "'Inside our own app', 'continue later' and 'AI first responder' together point to in-app messaging.",
    consultantInsight:
      "Confirm the mobile team's capacity to integrate the messaging SDK. The Salesforce configuration is quick; the app release cycle usually sets the timeline.",
    sources: [HELP, HELP_AGENTFORCE],
  }),
  q({
    id: "q-ic-002",
    topicId: "t-ic-email-web",
    difficulty: "medium",
    scenario:
      "A company receives support emails at three addresses. Emails to support@ should become standard cases, emails to vip@ should become high-priority cases, and replies from customers should thread into the existing case.",
    question: "How should the consultant configure this?",
    options: [
      "Configure Email-to-Case with a routing address for each mailbox, set default case priority per routing address, and rely on email threading to attach replies to the existing case",
      "Create a Web-to-Case form and ask customers to stop emailing",
      "Use a single routing address and ask agents to manually re-prioritise",
      "Set up three separate Salesforce orgs",
    ],
    correct: ["a"],
    explanation:
      "Email-to-Case supports multiple routing addresses, each with its own default case settings such as priority and origin. Threading matches customer replies to the originating case so the conversation stays together.",
    distractors: {
      b: "Replacing an established email channel with a form ignores customer behaviour.",
      c: "Manual re-prioritisation is error-prone and defeats the purpose of automation.",
      d: "Separate orgs for mailboxes is not a realistic design.",
    },
    examClue:
      "Different mailboxes with different defaults equals multiple routing addresses. Replies staying with the case equals threading.",
    consultantInsight:
      "Test threading with the client's real mail systems (forwarding rules, signatures, auto-replies). Corporate mail gateways are the most common reason threading breaks.",
  }),
  q({
    id: "q-ic-003",
    topicId: "t-ic-voice",
    difficulty: "medium",
    scenario:
      "A contact centre wants inbound calls to appear in the Service Console with the caller's record, real-time transcription for agents, and call data available for reporting alongside cases.",
    question: "Which capability best meets these requirements?",
    options: [
      "Service Cloud Voice with a supported telephony provider",
      "A separate telephony system with agents copying call notes into cases",
      "Web-to-Case with a phone number field",
      "Messaging for In-App and Web",
    ],
    correct: ["a"],
    explanation:
      "Service Cloud Voice brings telephony into the console with screen pops, transcription and voice call records that can be reported on alongside cases. It integrates with supported telephony providers or partner telephony.",
    distractors: {
      b: "A disconnected phone system produces no screen pop, no transcription and unreliable manual notes.",
      c: "Web-to-Case captures web submissions, not live calls.",
      d: "Messaging is a text channel and does not handle voice calls.",
    },
    examClue:
      "'Calls in the console', 'transcription', 'call data with cases' are Service Cloud Voice cues.",
    consultantInsight:
      "Involve the client's telephony vendor early. Provider capabilities, number porting and regional availability often determine what can be delivered and when.",
  }),
  q({
    id: "q-ic-004",
    topicId: "t-ic-self-service",
    difficulty: "easy",
    scenario:
      "A software company wants customers to search articles, see the status of their own cases, and create new cases only after seeing suggested articles, all from a branded website.",
    question: "Which capability should the consultant recommend?",
    options: [
      "An Experience Cloud site with Knowledge, case creation and authenticated case visibility",
      "A public knowledge base with no login",
      "Email-to-Case with an auto-response containing article links",
      "A Chatter group for customers",
    ],
    correct: ["a"],
    explanation:
      "Experience Cloud provides a branded, authenticated self-service site where customers search Knowledge, view their own cases and create cases with article suggestions shown first (deflection).",
    distractors: {
      b: "A public knowledge base cannot show a customer their own cases or let them create cases with proper identity.",
      c: "Email does not provide search, status visibility or deflection before submission.",
      d: "Chatter groups are not a customer case management or knowledge experience.",
    },
    examClue:
      "'See their own cases' requires authentication, which means an Experience Cloud site rather than a public help page.",
    consultantInsight:
      "Design the site's sharing model carefully: customers must see only their own (or their account's) cases. Test with a second customer login before launch.",
  }),
  q({
    id: "q-ic-005",
    topicId: "t-ic-agentforce-front-door",
    difficulty: "hard",
    scenario:
      "An energy supplier deploys an Agentforce Service Agent on web messaging. Leadership wants every conversation to be tracked, wants the agent to resolve meter-reading submissions on its own, and wants a case created only when the agent cannot resolve the request.",
    question: "How should the consultant design the intake flow?",
    options: [
      "Create a case at the start of every conversation and close it if the agent resolves the request",
      "Track conversations as messaging sessions, give the agent an action to submit meter readings directly, and create a case only on escalation or when an action fails, with the transcript attached",
      "Disable case creation entirely for the messaging channel",
      "Have the agent ask the customer whether they would like a case",
    ],
    correct: ["b"],
    explanation:
      "Messaging sessions provide tracking of every conversation without creating a case. The agent resolves meter readings through a dedicated action. Cases are created only when human work is required, keeping the case queue meaningful and preserving the transcript for context.",
    distractors: {
      a: "A case per conversation floods the queue and distorts case metrics with auto-resolved interactions.",
      c: "Escalations need a case for human agents to work and for reporting.",
      d: "Customers should not have to decide the internal process; the design should determine when a case is required.",
    },
    examClue:
      "'Track every conversation' does not require a case; the exam distinguishes messaging sessions from cases.",
    consultantInsight:
      "Agree with leadership which metrics come from messaging session data and which from cases. Otherwise the containment rate and the case volume will be argued about in the first review.",
    sources: [HELP_AGENTFORCE, HELP],
  }),
  q({
    id: "q-ic-006",
    topicId: "t-ic-channel-design",
    difficulty: "medium",
    scenario:
      "A company is launching web chat. Agents complain during testing that they cannot tell what the customer needs until several messages in, and supervisors cannot report on chat topics.",
    question: "Which design change addresses both problems?",
    options: [
      "Add a pre-chat form capturing the customer's topic and details, and map those values to fields used for routing and reporting",
      "Increase the number of concurrent chats per agent",
      "Turn off chat outside business hours",
      "Ask agents to type faster",
    ],
    correct: ["a"],
    explanation:
      "A pre-chat form collects structured information before the conversation starts. Mapping it to fields on the session or case gives agents immediate context and supervisors reportable data, and it can drive routing.",
    distractors: {
      b: "More concurrent chats increases load without giving agents the context they lack.",
      c: "Availability hours do not address context or reporting.",
      d: "Typing speed is not the problem.",
    },
    examClue:
      "'Know what the customer needs before the chat' plus 'report on topics' equals pre-chat form mapped to fields.",
    consultantInsight:
      "Keep the pre-chat form short. Every extra field reduces conversation starts; capture what routing and reporting genuinely need and let the conversation collect the rest.",
  }),
  q({
    id: "q-ic-007",
    topicId: "t-ic-social",
    difficulty: "easy",
    scenario:
      "A consumer brand receives complaints on public social media. Marketing currently replies ad hoc and support never sees them.",
    question: "What should the consultant recommend?",
    options: [
      "Bring qualifying social posts into Service Cloud as cases so support can respond, track and report on them with other channels",
      "Ask marketing to forward screenshots to support by email",
      "Ignore social complaints because they are public",
      "Delete complaints to protect the brand",
    ],
    correct: ["a"],
    explanation:
      "Social customer service turns relevant public posts into cases so the support team handles them with the same process, visibility and reporting as other channels, and the customer receives a tracked response.",
    distractors: {
      b: "Screenshots and email create an untracked, slow, manual process.",
      c: "Public complaints have outsized brand impact; ignoring them is not a service strategy.",
      d: "Deleting complaints damages trust and is not something a service organisation should do.",
    },
    examClue:
      "Social posts belong in the case process when they are service requests; the exam expects channel consolidation into cases.",
    consultantInsight:
      "Agree a triage rule with marketing: which posts become cases, which get a public acknowledgement and a move to a private channel, and who owns tone of voice.",
  }),
  q({
    id: "q-ic-008",
    topicId: "t-ic-channel-design",
    difficulty: "hard",
    scenario:
      "A company will expose case creation to partners through an Experience Cloud site. Partners must see cases for their own accounts only, must not see internal comments, and partner cases must be reportable separately from customer cases.",
    question: "Which design decisions address these requirements? (Choose three)",
    options: [
      "Use a sharing model such as account-based sharing so partner users see only their account's cases",
      "Keep internal comments in fields or feed items not exposed to the partner site profile and layout",
      "Set the case origin (or a record type) for partner-created cases to distinguish them in reports",
      "Give partner users the same profile as internal agents",
      "Make all case fields visible so partners have full transparency",
    ],
    correct: ["a", "b", "c"],
    explanation:
      "Channel design covers the sharing model (what records partners see), the user interface and field-level exposure (what parts of a record they see), and the data captured for reporting (origin or record type). These three decisions meet the three requirements.",
    distractors: {
      d: "Reusing the internal agent profile exposes internal data and violates least privilege.",
      e: "Exposing every field contradicts the requirement to hide internal comments.",
    },
    examClue:
      "Channel design questions test sharing, exposed objects and fields, and reporting. Expect a multi-select that covers each.",
    consultantInsight:
      "Log in as a test partner user and try to see another account's cases. Do it before UAT; partners finding a leak is a relationship-ending event.",
  }),

  // -------------------------------------------------------------------------
  // CASE MANAGEMENT
  // -------------------------------------------------------------------------
  q({
    id: "q-cm-001",
    topicId: "t-cm-entitlements",
    difficulty: "medium",
    scenario:
      "A software vendor sells Standard and Premium support plans. Premium customers are promised a one-hour first response and a four-hour resolution for critical issues; Standard customers get eight and forty-eight hours. Agents must be able to confirm which plan a customer has when a case is created.",
    question: "Which design should the consultant recommend?",
    options: [
      "Entitlements on the account with entitlement processes defining milestones per plan, so agents verify the entitlement on the case and milestones track the promised times",
      "A picklist on the case where agents choose the plan and remember the targets",
      "Two case queues, one per plan",
      "A validation rule that prevents Standard customers from creating critical cases",
    ],
    correct: ["a"],
    explanation:
      "Entitlements represent the support a customer is entitled to. Entitlement processes with milestones (first response, resolution) enforce and track the time-based commitments per plan. Linking an entitlement to the case lets agents verify coverage at creation.",
    distractors: {
      b: "A manual picklist does not verify coverage and provides no tracking or alerts against the promised times.",
      c: "Queues route work; they do not verify entitlement or track SLA timers.",
      d: "Restricting case creation by plan is not a support model and does not address the timing commitments.",
    },
    examClue:
      "'Support plans', 'promised response times' and 'verify coverage' are the entitlement plus milestone pattern.",
    consultantInsight:
      "Ask how entitlements will get onto accounts. The sales or order process usually needs to create them; without that feed, agents will find every account uncovered.",
  }),
  q({
    id: "q-cm-002",
    topicId: "t-cm-milestones",
    difficulty: "hard",
    scenario:
      "A client's entitlement process has a four-hour resolution milestone. Cases put into 'Waiting on Customer' status still breach the milestone while the customer is unresponsive, and support wants the timer to stop during that time.",
    question: "How should the consultant configure this?",
    options: [
      "Delete the resolution milestone",
      "Configure the entitlement process to pause milestones when the case enters 'Waiting on Customer', and resume when it leaves that status",
      "Ask agents to close the case and reopen it when the customer replies",
      "Extend the milestone to forty-eight hours for everyone",
    ],
    correct: ["b"],
    explanation:
      "Entitlement processes can pause milestones based on case criteria such as status. Pausing while waiting on the customer stops the clock fairly, and the timer resumes when the case returns to an active status.",
    distractors: {
      a: "Removing the milestone loses the commitment tracking entirely.",
      c: "Close-and-reopen distorts metrics and creates duplicate work.",
      d: "Loosening the target for all cases hides the real problem and misrepresents the SLA.",
    },
    examClue:
      "'Stop the clock while waiting on the customer' is milestone pausing in the entitlement process.",
    consultantInsight:
      "Define exactly which statuses pause the clock with the client and document it in the SLA policy customers see. Pausing that customers do not know about becomes a dispute later.",
  }),
  q({
    id: "q-cm-003",
    topicId: "t-cm-milestones",
    difficulty: "medium",
    scenario:
      "A support team's first-response milestone must only count time during the team's working hours (Monday to Friday, 08:00 to 18:00), and managers want to be alerted before a milestone is missed, not only after.",
    question: "Which configuration meets these requirements? (Choose two)",
    options: [
      "Apply business hours to the entitlement process or milestone so timers count only working time",
      "Add a warning action on the milestone that fires before the target time to notify the manager",
      "Use an escalation rule instead of milestones",
      "Set the milestone to trigger only on case closure",
    ],
    correct: ["a", "b"],
    explanation:
      "Business hours on the entitlement process (or per milestone) make timers respect working hours. Milestone actions include warning actions that fire before the deadline, success actions and violation actions, so managers can be alerted ahead of a breach.",
    distractors: {
      c: "Escalation rules act on case age, not entitlement milestones, and would not replace milestone tracking.",
      d: "First response must be tracked from case creation, not closure.",
    },
    examClue:
      "Milestone actions come in three types: warning, violation, success. 'Before it is missed' equals warning action.",
    consultantInsight:
      "Different teams may need different business hours; map which business hours apply to which entitlement process before configuring, and remember holidays.",
  }),
  q({
    id: "q-cm-004",
    topicId: "t-cm-case-routing",
    difficulty: "easy",
    scenario:
      "Cases created from the website should go to the Tier 1 team, cases from key accounts should go to the Premier team, and any case that matches neither should go to a general queue.",
    question: "Which configuration should the consultant use?",
    options: [
      "Case assignment rules with ordered rule entries assigning to the appropriate queues, and a default owner for unmatched cases",
      "A record-triggered flow that emails the support manager for each case",
      "Manual assignment by a supervisor",
      "Escalation rules assigning cases to queues",
    ],
    correct: ["a"],
    explanation:
      "Case assignment rules evaluate ordered criteria at creation (or on update, when enabled) and assign the case to a user or queue. A default case owner catches anything that matches no rule entry.",
    distractors: {
      b: "Emailing a manager for every case does not assign work and does not scale.",
      c: "Manual assignment is slow and inconsistent for rules that can be expressed as criteria.",
      d: "Escalation rules act on cases that have been open too long; they are not the primary assignment mechanism.",
    },
    examClue:
      "'Based on criteria at creation' is assignment rules; 'open too long' is escalation rules; 'available agent with capacity' is Omni-Channel.",
    consultantInsight:
      "Put the most specific rule entries first and the catch-all last. Review rule order every time a new team or channel is added.",
  }),
  q({
    id: "q-cm-005",
    topicId: "t-cm-escalation",
    difficulty: "medium",
    scenario:
      "A support manager wants any high-priority case that has not been updated for two business hours to be reassigned to the escalation queue and to notify the manager. The company has no entitlements or milestones configured.",
    question: "Which feature should the consultant recommend?",
    options: [
      "Case escalation rules using business hours with reassignment and notification actions",
      "Entitlement milestones",
      "A scheduled report emailed hourly",
      "A validation rule on the case",
    ],
    correct: ["a"],
    explanation:
      "Escalation rules act on case age or time without update, respect business hours, and can reassign the case and send notifications. They meet this requirement without needing an entitlement model.",
    distractors: {
      b: "Milestones require entitlement processes, which the company does not have, and they track commitments rather than reassigning stalled cases.",
      c: "A report notifies but does not reassign the case.",
      d: "Validation rules run on save; they cannot act on elapsed time.",
    },
    examClue:
      "'Not updated for N hours' and 'reassign plus notify' with no entitlements means escalation rules.",
    consultantInsight:
      "Agree what 'updated' means to the client (any field change, or only customer-facing activity). Escalation rules keyed on the wrong trigger create either noise or silence.",
  }),
  q({
    id: "q-cm-006",
    topicId: "t-cm-deflection",
    difficulty: "medium",
    scenario:
      "A telecom company wants to reduce the number of cases created for password resets and billing explanations. It has a help centre and is deploying an Agentforce Service Agent.",
    question: "Which approach best increases deflection? (Choose two)",
    options: [
      "Show relevant articles to customers as they type a case subject on the help centre before they submit",
      "Give the AI agent actions to reset passwords and explain bills using account data, so those requests are resolved without a case",
      "Remove the case creation option from the help centre",
      "Require customers to call for password resets",
    ],
    correct: ["a", "b"],
    explanation:
      "Deflection works by resolving the customer's need before a case is needed: suggesting articles at the point of case creation and enabling the AI agent to actually perform the top requests. Both reduce case volume while improving experience.",
    distractors: {
      c: "Removing case creation does not resolve needs; it hides them and pushes customers to more expensive channels.",
      d: "Forcing calls increases cost and effort for a task that is ideal for automation.",
    },
    examClue:
      "Deflection is about resolving before the case exists, not about blocking cases.",
    consultantInsight:
      "Instrument deflection from day one: article views on the case form, 'did this help' responses, and AI resolutions. Without baselines, nobody will believe the deflection number.",
    sources: [HELP, HELP_AGENTFORCE],
  }),
  q({
    id: "q-cm-007",
    topicId: "t-cm-automation",
    difficulty: "medium",
    scenario:
      "When a case is closed, the client wants a satisfaction survey email sent, a related field on the account updated with the last closed case date, and, if the case was escalated, a task created for the account manager.",
    question: "Which automation tool should the consultant recommend?",
    options: [
      "A record-triggered Flow on Case that runs after save when status changes to Closed",
      "Three separate escalation rules",
      "An auto-response rule",
      "A macro that agents run at closure",
    ],
    correct: ["a"],
    explanation:
      "Record-triggered Flow is the declarative automation tool for multi-step logic on record changes: it can send email, update related records and create tasks with conditional branching, running when the status changes to Closed.",
    distractors: {
      b: "Escalation rules act on time thresholds, not closure events, and cannot update related records.",
      c: "Auto-response rules send an email when a case is created, not when it is closed.",
      d: "A macro depends on the agent remembering to run it and cannot be guaranteed.",
    },
    examClue:
      "Multi-step automation on a record change is Flow. Auto-response is creation only; escalation is time only.",
    consultantInsight:
      "Add entry conditions so the flow runs only on the transition to Closed, not every edit of a closed case. Otherwise the survey goes out repeatedly.",
  }),
  q({
    id: "q-cm-008",
    topicId: "t-cm-case-lifecycle",
    difficulty: "medium",
    scenario:
      "A client handles three very different case types: product defects (requiring engineering fields and a strict status path), billing disputes (requiring finance approval), and general enquiries. Agents complain the case layout is cluttered with irrelevant fields.",
    question: "What should the consultant recommend?",
    options: [
      "Create case record types for each case type with tailored page layouts and status picklist values, and use support processes to control the status path per type",
      "Create three custom objects instead of using Case",
      "Hide fields with validation rules",
      "Train agents to ignore irrelevant fields",
    ],
    correct: ["a"],
    explanation:
      "Record types with their own layouts and picklist values, combined with support processes that define the allowed statuses per record type, give each case type a tailored, uncluttered experience while keeping everything on the standard Case object.",
    distractors: {
      b: "Custom objects lose the standard case features: entitlements, Email-to-Case, Knowledge attachment, Omni-Channel and more.",
      c: "Validation rules enforce data rules; they do not hide fields.",
      d: "Ignoring clutter does not fix it and slows agents down.",
    },
    examClue:
      "'Different fields and status paths per case type' equals record types plus support processes.",
    consultantInsight:
      "Keep the number of record types small. Every record type multiplies layouts, flows and reports to maintain.",
  }),
  q({
    id: "q-cm-009",
    topicId: "t-cm-related-objects",
    difficulty: "medium",
    scenario:
      "A medical device company must track which specific device (by serial number) a case relates to, see all cases for that device over time, and confirm the device's warranty status when a case is opened.",
    question: "Which standard objects should the consultant use? (Choose two)",
    options: [
      "Assets, representing each device by serial number and linked to cases",
      "Entitlements linked to the asset to represent warranty coverage",
      "Opportunities to represent each device sale",
      "Leads to represent each device owner",
    ],
    correct: ["a", "b"],
    explanation:
      "Assets represent the specific product instances customers own, including serial numbers, and cases can reference an asset, giving a full case history per device. Entitlements can be associated with assets so warranty coverage can be verified when the case is created.",
    distractors: {
      c: "Opportunities track sales pursuits, not the installed product a case relates to.",
      d: "Leads are prospects, not device owners with cases.",
    },
    examClue:
      "'Serial number' and 'history per device' is Assets; 'warranty coverage' is Entitlements.",
    consultantInsight:
      "Assets need a source. Confirm whether they will be created from orders, imported from an ERP, or entered by agents; the answer determines the integration scope.",
  }),
  q({
    id: "q-cm-010",
    topicId: "t-cm-case-routing",
    difficulty: "hard",
    scenario:
      "A support team uses Omni-Channel for chats and wants email cases routed the same way, so agents receive cases based on availability and capacity rather than picking from a queue. Some agents should receive cases only when no chats are waiting.",
    question: "How should the consultant design this?",
    options: [
      "Route cases through Omni-Channel queues with a routing configuration, set case work item size and agent capacity, and use routing priority so chats are served before cases",
      "Keep cases in standard queues and ask agents to check them between chats",
      "Assign cases to individual agents with assignment rules",
      "Route cases by email to each agent's inbox",
    ],
    correct: ["a"],
    explanation:
      "Omni-Channel can route cases as well as chats. A routing configuration defines priority and work item size, agent capacity limits concurrent work, and priority ordering ensures chats are served first while cases fill remaining capacity.",
    distractors: {
      b: "Cherry-picking from queues is what Omni-Channel is designed to replace.",
      c: "Assignment rules ignore availability and capacity.",
      d: "Email inboxes are outside Salesforce and lose tracking entirely.",
    },
    examClue:
      "'Availability and capacity' means Omni-Channel; 'chats before cases' means routing priority and work item sizing.",
    consultantInsight:
      "Model capacity with real numbers from the client: how many chats an agent can handle, and how much capacity a case should consume. Get supervisors to validate it in a pilot before the whole team moves.",
  }),
];
