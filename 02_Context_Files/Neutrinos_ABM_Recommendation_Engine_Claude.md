# Neutrinos ABM Recommendation Engine
## Claude Build Specification — HubSpot Action Recommendation Engine

---

# 1. Purpose

Build an **AI-powered ABM Recommendation Engine** for Neutrinos.

The engine sits on top of the existing **Account Intelligence Dashboard** and converts account-level intelligence into **specific, explainable, actionable HubSpot recommendations**.

It should answer:

> A relevant event happened at this target account. Does it matter to Neutrinos? If yes, why, who should Neutrinos engage, what already exists in HubSpot, and what should the team do next?

This is not a generic news-alert system. It is a **business-event-to-HubSpot-action engine**.

# 2. Core Concept

Follow this chain:

```text
ACCOUNT EVENT
      ↓
EVENT VERIFICATION
      ↓
EVENT CLASSIFICATION
      ↓
NEUTRINOS RELEVANCE
      ↓
CAPABILITY MATCH
      ↓
ACCOUNT CONTEXT
      ↓
CONTACT / PERSON MATCH
      ↓
HUBSPOT CONTEXT
      ↓
DUPLICATE / ALREADY-ACTIONED CHECK
      ↓
RECOMMENDATION
      ↓
PRIORITY + CONFIDENCE
      ↓
HUMAN APPROVAL
      ↓
HUBSPOT ACTION
      ↓
OUTCOME TRACKING
```

Never jump directly from `News → Send Email`. Reason through the event, Neutrinos relevance, capability, relevant people, CRM context and appropriate action first.

# 3. Primary Use Case

Example: Northwestern Mutual announces a new enterprise AI transformation initiative.

The engine should determine:

- **What happened?** Enterprise AI initiative.
- **Why does it matter?** Potential alignment with Neutrinos AI, automation, data and digital transformation capabilities.
- **Who matters?** AI, data, technology and digital leaders.
- **What exists in HubSpot?** Contacts, activities, deals, campaigns and engagement.
- **What should Neutrinos do?** Create a prioritized account-owner task, identify relevant stakeholders, add eligible contacts to an ABM campaign and prepare a personalized outreach angle.

The output is a recommendation—not merely an alert.

# 4. Data Sources

The engine consumes intelligence from the account-intelligence architecture.

## BitScale
Use for:
- Company profile and firmographics
- Employee information and company growth
- Technology stack and technology changes
- People and leadership
- Job changes
- Hiring signals
- Expansion and organizational information

## Recotap
Use for:
- Intent and website activity
- Content and campaign engagement
- Account engagement and engagement trends
- High-intent topics and visitors

## Zoho
Use for:
- Account and contact relationship
- Leads and opportunities
- Sales activities
- CRM ownership
- Pipeline and deal stages
- Existing relationship status

## External / Account Intelligence
Use for:
- Company news and press releases
- Corporate and investor announcements
- Strategic initiatives
- Partnerships and acquisitions
- Product launches
- Technology announcements
- Leadership announcements
- Expansion, investment and transformation programs

## HubSpot — Action and Operational Layer
Use to understand:
- Existing company records, contacts, lifecycle stages and owners
- Activities, campaigns, lists, deals and sequences
- Marketing engagement
- Existing tasks and opportunities
- Previous outreach

# 5. Source Attribution

Every recommendation must preserve attribution. Use source labels such as:

`[BITSCALE] [RECOTAP] [ZOHO] [NEWS] [AI] [HUBSPOT] [DEMO DATA]`

If multiple sources contributed, show all relevant sources. Never present source-derived information as if AI independently observed it.

# 6. Event Detection

Identify events across the target-account universe.

## Business events
- New project, initiative or product launch
- New business line or market/geographic expansion
- Acquisition, merger, partnership or strategic alliance
- Funding or investment
- Transformation program
- Cost optimization, restructuring or new operating model

## Technology events
- AI or Generative AI initiative
- AI-agent deployment or intelligent automation
- Data modernization or data-platform implementation
- Analytics, digital or cloud transformation
- Legacy, API, integration or application modernization
- Enterprise architecture transformation

## Insurance events
Prioritize:
- Underwriting transformation
- Claims transformation or automation
- Policy administration modernization
- Policy servicing
- Customer or broker portal
- Digital distribution
- Fraud or risk analytics
- Customer experience transformation
- New insurance products or distribution channels

## People events
- New CEO, CIO, CTO, CDO, Chief AI Officer or Chief Data Officer
- New Chief Digital Officer or technology/digital leader
- Promotion, executive departure or restructuring

## Other signals
- Hiring spike
- New technology adoption or removal
- Strategic investment
- Competitor partnership
- Regulatory initiative
- New business unit or customer-experience initiative

# 7. Event Classification

Assign each event a normalized type, such as:

`AI / Automation | Data & Analytics | Digital Transformation | Cloud | Customer Experience | Insurance Operations | Underwriting | Claims | Policy Servicing | Distribution | Technology Leadership | Investment | Expansion | Partnership | Acquisition | Product Launch | Hiring | Competitive | Other`

Each event should have:
- Event ID
- Account
- Event type and subtype
- Event date and detection date
- Source, source URL and source title
- Event summary
- Event confidence
- Verification status

# 8. Event Verification

Prefer, in order:
1. Official company announcement
2. Company newsroom
3. Investor-relations announcement
4. Official executive announcement
5. Reputable business publication
6. Industry publication
7. Other reliable sources

Store verification status, source, source date, source URL and confidence. Low-confidence information must not automatically create high-priority recommendations.

# 9. Event Confidence

Score event confidence from 0–100. Suggested interpretation:

- 90–100: Verified / strong evidence
- 75–89: High confidence
- 60–74: Moderate confidence
- 40–59: Weak signal
- 0–39: Insufficient evidence

Events below a configurable threshold may be retained for intelligence but should normally not trigger actionable recommendations.

# 10. Neutrinos Capability Library

Maintain a structured, configurable library—not hard-coded UI logic.

## AI & Intelligent Automation
- AI agents and Generative AI
- Intelligent and process automation
- Decision automation
- AI-assisted workflows
- Human + AI workflows

## Data
- Data integration and data fabric
- Data modernization and orchestration
- Real-time data
- Analytics and data-driven decisioning

## Digital Transformation
- Digital platforms, experiences and products
- Digital portals and customer experience
- Legacy and process modernization

## Insurance
- Underwriting, claims and policy servicing
- Distribution and fraud/risk analytics
- Insurance portals and workflow automation

## Technology
- Cloud, APIs and enterprise integration
- Application modernization
- Enterprise architecture and digital engineering

# 11. Capability Matching

Map each event to one or more capabilities. Each match should contain capability, match score, evidence and reason.

Example:

```text
EVENT: New enterprise AI initiative
AI & Intelligent Automation: 95
Data & Analytics: 88
Digital Transformation: 81
Enterprise Integration: 72
```

# 12. Relevance Engine

Create a dedicated, explainable **Neutrinos Relevance Score**. Suggested starting model:

- Capability match: 30%
- Business impact: 20%
- Industry fit: 15%
- Event specificity: 15%
- Account fit: 10%
- Existing relationship: 10%

Example output: `91 / 100 — HIGH`.

Explain the score using evidence, e.g. strong capability match, industry relevance, strategic event, target account and relevant stakeholders identified. Tune weights using feedback and outcomes.

# 13. Account Fit

Consider:
- ABM tier
- Industry and geography
- Company size
- Strategic importance
- Existing relationship and customer status
- Existing pipeline and opportunities

A major event at a Tier 1 account should generally receive more attention than the same event at a lower-priority account.

# 14. Contact / Persona Matching

Identify relevant stakeholders using configurable personas:
- CEO, CIO, CTO, CDO
- Chief AI Officer, Chief Data Officer, Chief Digital Officer
- VP Technology, VP Engineering, VP Data, VP AI, VP Digital
- VP Innovation, Head of Automation, Head of Transformation
- Head of Claims, Underwriting, Policy Administration or Customer Experience

# 15. Contact Relevance Score

Assess each candidate using:
- Role fit
- Capability fit
- Seniority
- Account relationship
- Recent engagement
- CRM status

Example: `Chief Digital Officer — Contact Relevance 94/100`, with evidence such as decision-maker role, transformation ownership, event alignment, CRM presence and recent engagement. Scores must be explainable.

# 16. HubSpot Context Check

Before recommending an action, inspect HubSpot.

## Company
- Company record and owner
- Lifecycle stage and ABM tier
- Last activity and last contacted
- Existing campaigns and opportunities
- Relevant company properties and status

## Contacts
- Relevant contacts, titles and owners
- Lifecycle stage and marketing eligibility
- Last activity and last contacted
- Email engagement, form submissions and website activity

## Deals
- Open opportunities
- Deal stage, amount, owner and close date
- Last activity and days in stage
- Product/service, competitor and relationship context

## Marketing
- Campaigns and lists
- Email, ads and content engagement
- Existing ABM programs

# 17. Already-Actioned Check

Mandatory duplicate and recent-action review.

Examples:
- If the CTO was contacted 3 days ago, do not recommend generic outreach; consider monitoring or a context-specific next step.
- If a contact is already enrolled in the relevant campaign, do not recommend duplicate enrollment.
- If a relevant opportunity is already actively being worked, tailor the recommendation to the deal instead of creating parallel work.

# 18. Suppression Rules

Suppress or modify recommendations when:
- Contact was recently contacted (configurable cooling period)
- Contact is in an active sequence
- A relevant opportunity is already actively being worked
- Event is a duplicate
- Equivalent recommendation already exists
- Event confidence is below threshold
- Neutrinos relevance is below threshold
- No suitable stakeholder exists
- Account stage makes the action inappropriate

# 19. Recommendation Types

## CRM actions
- Update company property or ABM score
- Update intent status or add account tag
- Create note or task
- Assign owner
- Create/update lead or contact
- Create/update opportunity
- Associate contact/company
- Log account event

## Marketing actions
- Add account or contacts to an ABM list
- Add contacts to campaign or ads audience
- Start relevant nurture
- Recommend content
- Prepare personalized email or event invitation
- Retarget account

## Sales actions
- Create account-owner or stakeholder-research task
- Notify owner
- Prepare outreach
- Review existing opportunity
- Create follow-up task
- Escalate high-priority signal
- Add event context to a deal

# 20. Recommendation Levels

## Level 1 — Recommend
AI suggests; a human approves.

## Level 2 — Prepare
AI prepares action details for review—task, contacts, campaign, messaging and evidence—without executing.

## Level 3 — Auto-execute
Only low-risk, deterministic actions should be automatically executed, such as logging an event, adding an internal tag, updating an approved property, creating an internal notification or adding a record to an approved list.

Marketing outreach, opportunity creation and consequential actions normally require approval unless explicitly configured otherwise.

# 21. Recommendation Priority

Use:
- **P1 — ACT NOW:** Highly credible event, strong relevance, strategically important account, relevant contacts, clear actionable context and strong evidence.
- **P2 — ACT THIS WEEK:** Strong event but less immediate or incomplete evidence.
- **P3 — MONITOR:** Interesting signal requiring monitoring.
- **P4 — INFORMATIONAL:** Store for intelligence; no immediate action.

# 22. Recommendation Confidence

Show three separate scores:
- Event Confidence
- Neutrinos Relevance
- Action Confidence

Example: Event Confidence 95%, Neutrinos Relevance 91%, Action Confidence 86%. Do not collapse these into one unexplained score.

# 23. Recommendation Object

Use a structured recommendation object with fields:

```text
Recommendation ID
Account ID / Account Name
Event ID / Event Type / Event Date / Source / URL / Summary
Event Confidence
Neutrinos Relevance Score
Capability Matches
Account Fit
Relevant Contacts / Contact Relevance
HubSpot Context
Existing Activity
Existing Opportunity
Recommended Action / Action Type
Action Priority / Action Confidence
Reason / Evidence / Source References
Recommendation Status
Recommended Owner
Created Date / Approved Date / Actioned Date
Outcome
```

# 24. Recommendation Status

Use:

`NEW | UNDER REVIEW | APPROVED | PREPARED | ACTIONED | DISMISSED | SNOOZED | EXPIRED`

Capture dismissal reasons:

`Not Relevant | Already Known | Already Contacted | Wrong Contact | Wrong Capability | Duplicate | Low Confidence | Incorrect Information | Other`

# 25. Recommendation Card UI

Use a consistent card format:

```text
┌─────────────────────────────────────────────────────────────┐
│ 🔥 P1 HIGH PRIORITY                         91% RELEVANCE │
│ NORTHWESTERN MUTUAL                                        │
│ New Enterprise AI Initiative                               │
│                                                           │
│ WHAT HAPPENED                                              │
│ Short, evidence-grounded event summary.                    │
│                                                           │
│ WHY IT MATTERS                                             │
│ Explain the relevance to Neutrinos.                         │
│                                                           │
│ CAPABILITY MATCH                                            │
│ AI: 95% | Data: 88%                                        │
│                                                           │
│ HUBSPOT CONTEXT                                             │
│ Target Account | 3 relevant contacts | 1 open opportunity   │
│ Recent engagement                                           │
│                                                           │
│ RECOMMENDED ACTION                                          │
│ Create account-owner task and launch an AI ABM play         │
│ after stakeholder review.                                   │
│                                                           │
│ SOURCES: NEWS | BITSCALE | RECOTAP | ZOHO | HUBSPOT        │
│                                                           │
│ [VIEW EVIDENCE] [REVIEW HUBSPOT] [APPROVE] [DISMISS]       │
└─────────────────────────────────────────────────────────────┘
```

# 26. Recommendation Detail Page

Include:

## Event
- Title, date, source, URL, full summary, evidence and confidence

## Relevance
- Neutrinos relevance, capability matches, industry fit and business impact

## Account
- Company, ABM tier, existing relationship and account owner

## People
- Relevant contacts, titles, relevance and engagement

## HubSpot
- Company, contacts, deals, campaigns, activities, sequences and tasks

## Recommendation
- Action, priority, confidence, reason, suggested owner and suggested timing

## Controls
`APPROVE | EDIT | SNOOZE | DISMISS`

# 27. Example — New Project

Trigger: Company announces a new enterprise digital-transformation project.

Recommendation:
- Create account-owner task to identify project sponsor and technology stakeholders.
- Add eligible contacts to the Digital Transformation ABM program.
- Prepare personalized outreach referencing the initiative.

# 28. Example — AI Initiative

Trigger: Enterprise AI transformation initiative.

Recommended actions:
1. Identify AI/technology leadership.
2. Check HubSpot contacts.
3. Check Recotap AI intent.
4. Check Zoho relationship and opportunities.
5. Add eligible contacts to the AI ABM campaign.
6. Create account-owner task.
7. Prepare personalized outreach.

# 29. Example — New Executive

Trigger: Company appoints a new CTO.

Check whether the person is already in HubSpot, associated with the company, recently contacted or enrolled in a sequence, and whether a relevant open opportunity exists.

Recommendation:
- Create/update contact.
- Associate with account.
- Assign owner.
- Create research task.
- Recommend personalized introduction.

Do not automatically send email solely because a new executive was detected.

# 30. Example — Acquisition

Trigger: Company acquires another organization.

Potential reasoning: acquisition → technology integration → data integration → process consolidation → potential Neutrinos relevance.

Recommendation:
- Create research task.
- Identify technology and transformation stakeholders.
- Review whether integration, data or automation opportunities are supported by evidence.
- Do not create an opportunity until business evidence exists.

# 31. Example — Claims Transformation

Trigger: Insurance company announces claims modernization.

Matches: Claims, Insurance, Automation, Digital Transformation and Data.

Recommendation:
- Create insurance-transformation signal.
- Identify claims and technology leadership.
- Check HubSpot contacts.
- Check Recotap engagement.
- Check Zoho opportunities.
- Create account-owner task.
- Prepare claims-transformation messaging.

# 32. Example — Hiring Signal

Trigger: Significant hiring for AI, data or automation engineers.

Reasoning: hiring spike → potential technology investment → AI/data relevance.

Recommendation:
- Increase account-intelligence priority.
- Research the initiative driving hiring.
- Identify AI/data leadership.
- Monitor Recotap intent.
- Do not create outreach without additional evidence.

# 33. Example — Funding

Funding alone must not trigger sales action.

Correct logic:

`Funding + strategic initiative + Neutrinos capability match + relevant stakeholders = potential recommendation`

Example: funding specifically intended to accelerate AI and digital transformation can become a stronger signal.

# 34. Example — Competitor Activity

If an account announces a competitor partnership:
1. Identify competitor.
2. Identify service area.
3. Determine overlap with Neutrinos.
4. Assess strategic threat.
5. Determine whether an opportunity still exists.
6. Recommend competitive positioning only when evidence supports it.

Example: `COMPETITIVE SIGNAL — MEDIUM`. Research partnership scope before initiating outreach. Do not blindly recommend an email.

# 35. Recommendation Grouping

Group multiple related events to reduce alert fatigue.

Example: three AI-related signals detected in a week—AI announcement, AI hiring and AI content engagement—should be combined into an **AI Transformation Signal Cluster** with combined evidence and one recommended ABM play rather than multiple redundant recommendations.

# 36. Frequency Controls

Suggested configurable defaults:
- Maximum P1 recommendations: 1 per account per 7 days
- Maximum P2 recommendations: 3 per account per 7 days
- Maximum total notifications: 5 per account per week

# 37. Human Approval Model

`AI DETECTED → AI RECOMMENDED → HUMAN REVIEW → APPROVED → HUBSPOT ACTION`

Clearly label action state: Recommended, Prepared, Approved or Executed. Never claim completion when an action has only been recommended or prepared.

# 38. HubSpot Execution Layer

Potential actions:
- Create task or note
- Update company/contact property
- Create/update contact
- Associate contact or company
- Add to list or campaign
- Create internal notification
- Update/create deal or lead
- Log event

Only expose actions supported by the connected HubSpot account, permissions and subscription.

After execution, verify and return:
- Execution status
- HubSpot record ID
- Timestamp
- Action result
- Error message, if any

# 39. Execution Safety

Before execution validate:
- Account
- Contact
- Owner
- Permissions
- Record state
- Duplicate
- Suppression
- Approval

If a required validation fails, do not execute. Show that review is required.

# 40. Feedback Loop

Collect feedback:
- Good Recommendation
- Not Relevant
- Already Known
- Already Contacted
- Wrong Contact
- Wrong Capability
- Duplicate
- Low Confidence
- Action Taken
- Opportunity Created
- Meeting Booked
- No Response

Use feedback to improve relevance scoring, contact matching, action selection, suppression, priority and recommendation quality.

# 41. Recommendation Outcomes

Track:
- Recommendations generated, approved, actioned and dismissed
- Tasks created
- Contacts engaged
- Meetings booked
- Opportunities created
- Pipeline influenced
- Revenue influenced

Long-term question: **Which external account signals actually create pipeline for Neutrinos?**

# 42. Recommendation Engine Dashboard

Build a dashboard consistent with the ABM account-intelligence dashboard.

## Header KPIs
- Active Signals
- High Priority
- Actions Ready

## What Needs Attention
Display the highest-priority recommendations with account, event, relevance, rationale, recommended action and source attribution.

## Signal Distribution
Display counts or trends by signal category, such as AI/Automation, Digital Transformation, Data, Claims, Cloud and Leadership.

## Recommendation Performance
Display generated, approved, actioned, meetings, opportunities and pipeline.

# 43. Filters

Provide filters for:
- Account
- ABM Tier
- Industry
- Priority
- Event Type
- Capability
- Source
- Recommendation Status
- Owner
- Date
- Confidence

# 44. Search

Allow search by account, event, capability, contact, priority or status. Examples: Northwestern Mutual, AI, Claims, New CTO, Digital Transformation, Data Modernization, P1 or Unreviewed.

# 45. Alerting

Avoid notifying users about every signal. Suggested configurable behavior:
- P1: Immediate notification
- P2: Daily digest
- P3: Dashboard only
- P4: Intelligence archive

Configure notification channels according to the implementation environment.

# 46. AI Explanation Standard

Every recommendation must answer:

```text
WHAT HAPPENED
What event was detected?

WHY IT MATTERS
Why is this relevant to Neutrinos?

WHAT WE KNOW
What evidence exists?

WHO MATTERS
Which contacts are relevant?

WHAT ALREADY EXISTS
What does HubSpot show?

WHAT SHOULD WE DO
What specific action is recommended?

HOW CONFIDENT ARE WE
What are the confidence scores?
```

# 47. Accuracy Rules

Never assume:
- A company initiative automatically means there is a buying opportunity.
- Funding automatically means outreach is required.
- Technology adoption automatically means Neutrinos is relevant.
- A new executive automatically wants to talk to Neutrinos.
- Website activity automatically means purchase intent.
- An event automatically maps to an existing HubSpot opportunity.

Every recommendation must have evidence. Clearly distinguish facts, inferences and proposed actions.

# 48. Evidence-Based Recommendation

A recommendation should ideally contain:

`External/account event + Neutrinos capability match + account-level relevance signal + actionable HubSpot context`

For P1 recommendations, prefer a verified external event, capability match, relevant person, engagement/intent evidence and HubSpot relationship context. Do not make every evidence item mandatory if unavailable; downgrade confidence or priority and state the missing evidence.

# 49. Recommendation Quality Gate

Before a recommendation becomes visible as P1/P2, validate:

```text
[ ] Event verified
[ ] Account matched
[ ] Event classified
[ ] Neutrinos capability matched
[ ] Relevance score calculated
[ ] Relevant person identified or gap stated
[ ] HubSpot state checked
[ ] Duplicate check completed
[ ] Suppression check completed
[ ] Action confidence calculated
[ ] Evidence available
```

If critical checks fail, downgrade it or keep it as an intelligence signal.

# 50. Demo Scenarios — Northwestern Mutual

Show at least:
1. AI transformation announcement
2. New technology executive
3. Digital transformation project
4. Data modernization initiative
5. Insurance claims/underwriting transformation
6. AI hiring spike
7. Competitor partnership
8. Existing HubSpot opportunity plus a new external trigger

Scenario 8 is especially important: it proves the engine connects external intelligence to CRM context rather than simply monitoring news.

# 51. End-to-End Example

## Event
Northwestern Mutual announces a major AI initiative.

## Detection
Event type: AI / Transformation. Event confidence: 96% (illustrative demo value).

## Relevance (illustrative demo values)
- AI: 95
- Data: 88
- Automation: 84
- Digital Transformation: 81

## Account (illustrative)
- ABM tier: Tier 1
- Industry: Insurance / Financial Services
- Relationship: Existing

## Recotap (illustrative)
- AI intent: High
- Recent engagement: High

## BitScale (illustrative)
- Relevant technology leaders: 3
- AI/Data hiring: Increasing

## Zoho (illustrative)
- Existing opportunity: 1
- Account owner: Assigned
- Recent activity: Yes

## HubSpot (illustrative)
- Relevant contacts: 3
- One contact contacted 4 days ago
- Active sequence: No
- AI ABM campaign: Not enrolled

## Recommendation (illustrative)
**P1 — ACT NOW: Launch AI Transformation ABM play.**

Actions:
1. Notify account owner.
2. Create stakeholder-research task.
3. Add eligible contacts to AI ABM campaign.
4. Do not re-contact the recently contacted stakeholder.
5. Prepare personalized outreach for remaining stakeholders.
6. Add event context to existing opportunity only if relevant.

All demo data must be clearly labelled as illustrative and must not be presented as verified Northwestern Mutual activity.

# 52. Technical Architecture

```text
DATA SOURCES
├── BitScale
├── Recotap
├── Zoho
├── News / External Intelligence
└── HubSpot
        ↓
DATA NORMALIZATION
        ↓
ACCOUNT RESOLUTION
        ↓
EVENT DETECTION
        ↓
EVENT CLASSIFICATION
        ↓
NEUTRINOS CAPABILITY MATCHING
        ↓
ACCOUNT + CONTACT CONTEXT
        ↓
HUBSPOT CONTEXT
        ↓
RECOMMENDATION ENGINE
        ↓
PRIORITIZATION
        ↓
HUMAN APPROVAL
        ↓
HUBSPOT EXECUTION
        ↓
OUTCOME / FEEDBACK
        ↓
MODEL IMPROVEMENT
```

# 53. Separation of Responsibilities

- **BitScale:** Who is the account? What firmographic, technology, people and growth information is available?
- **Recotap:** What intent and engagement signals are available?
- **Zoho:** What is our existing CRM relationship, pipeline and activity context?
- **External intelligence:** What has happened at the account?
- **HubSpot:** What marketing/sales action and CRM context are available?
- **AI Recommendation Engine:** What does the combined information mean, and what should Neutrinos do next?

# 54. Final Product Principle

Do not build a news dashboard. Build a **SIGNAL → RELEVANCE → ACTION ENGINE**.

```text
SIGNAL
What happened?
       ↓
RELEVANCE
Why does it matter to Neutrinos?
       ↓
PEOPLE
Who matters?
       ↓
CONTEXT
What do we already know in HubSpot?
       ↓
RECOMMENDATION
What should we do?
       ↓
EXECUTION
What HubSpot action should happen?
       ↓
OUTCOME
Did it create engagement, meetings, opportunities or pipeline?
```

**Ultimate goal:** Turn external account events into timely, evidence-backed HubSpot actions that help Neutrinos identify and act on ABM opportunities before they become obvious to everyone else.
