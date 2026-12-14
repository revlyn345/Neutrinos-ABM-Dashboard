# Neutrinos ABM Account Intelligence Dashboard

## Claude Build Specification --- Demo Version

------------------------------------------------------------------------

## 1. Purpose

Build a polished, executive-style **ABM Account Intelligence Dashboard**
for Neutrinos.

The demo account is **Northwestern Mutual**.

The dashboard should demonstrate how Neutrinos can bring together
account intelligence from three separate data sources:

-   **BitScale** → Company, firmographic, technology and people
    intelligence
-   **Recotap** → Account intent, website, campaign and engagement
    intelligence
-   **Zoho** → CRM, relationship, sales activity and pipeline
    intelligence

The dashboard must preserve the separation between these sources while
providing a unified AI-powered overview.

### Core principle

The dashboard should answer:

> **What do we know about this account, what has changed, why does it
> matter to Neutrinos, and what should we do next?**

This is an **account intelligence dashboard**, not simply a data
visualization of three systems.

------------------------------------------------------------------------

# 2. Demo Account

## Northwestern Mutual

Use Northwestern Mutual as the demo account.

The dashboard should be designed so that the account can later be
replaced by any other Neutrinos target account.

### Demo data rules

For today's demonstration:

-   Real public company information may be used where appropriate.
-   BitScale, Recotap and Zoho values may use clearly labelled **Demo
    Data**.
-   Never imply that dummy values are live source data.
-   Every source-specific section must clearly identify its source.
-   The architecture must be ready for real API/MCP/data integration
    later.

Add a small badge where appropriate:

`DEMO DATA`

------------------------------------------------------------------------

# 3. Visual Direction

The dashboard should follow the visual style of the provided reference
dashboard.

## Overall style

-   Dark executive dashboard
-   Premium B2B / enterprise SaaS appearance
-   High information density without looking cluttered
-   Rounded cards
-   Thin borders
-   Subtle teal/cyan accents
-   White/light text
-   Clear hierarchy
-   Compact typography
-   Horizontal KPI cards
-   Progress bars
-   Status badges
-   Timeline components
-   Tables only where detailed data is necessary
-   Avoid excessive charts

The dashboard should feel like a **leadership intelligence product**,
not a spreadsheet.

------------------------------------------------------------------------

# 4. Global Navigation

Use a persistent top navigation.

``` text
OVERVIEW | BITScale | RECOTAP | ZOHO | PEOPLE | INTENT | ACTIVITY | ACTIONS
```

### Primary navigation logic

**Overview** - Unified account intelligence - AI summary - Account
health - What changed - Key signals - Next best actions

**BitScale** - Company - Firmographics - Growth - Technology - People -
Leadership

**Recotap** - Intent - Website activity - Campaign engagement - Content
engagement - Account engagement timeline

**Zoho** - Account - Contacts - Leads - Opportunities - Pipeline - Sales
activities

**People** - Consolidated important stakeholders - Decision makers -
Influencers - Technology / AI / Data / Digital leaders

**Intent** - Consolidated intent signals - Topics - Trends - Engagement
signals

**Activity** - Unified chronological timeline from all sources

**Actions** - AI recommended actions - Account prioritization -
Suggested ABM plays

------------------------------------------------------------------------

# 5. PAGE 1 --- OVERVIEW

This is the most important screen.

The user should understand the account within 30 seconds.

## Header

Display:

``` text
NORTHWESTERN MUTUAL

Financial Services | Milwaukee, WI | Tier 1 Account
northwesternmutual.com

[Target Account] [High Priority] [Updated Today]
```

Also show:

-   Employee count
-   Revenue
-   Industry
-   Account owner if available
-   Account status

------------------------------------------------------------------------

# 6. Overview --- What Changed This Week

Create a horizontal section similar to the reference dashboard.

Title:

## WHAT CHANGED THIS WEEK

Show 5--8 compact signal cards.

Example:

``` text
AI / TECHNOLOGY
↑ High Signal
Recotap

TECHNOLOGY
↑ Growth / New Signal
BitScale

PEOPLE
New Leadership Signal
BitScale

ENGAGEMENT
↑ Account Activity
Recotap

CRM
Opportunity Activity
Zoho

BUSINESS
Recent Strategic Development
AI / External Intelligence
```

Each card should contain:

-   Signal
-   Direction / change
-   Source
-   Short explanation

Do not overwhelm this section with raw details.

------------------------------------------------------------------------

# 7. Overview --- Key Account Insight

Create a large highlighted AI card.

Title:

## KEY ACCOUNT INSIGHT

Example demo copy:

> Northwestern Mutual is a high-priority account with strong potential
> alignment to Neutrinos across AI, data, digital transformation and
> technology modernization. Signals across BitScale, Recotap and Zoho
> indicate areas that should be investigated for targeted ABM
> engagement.

Below it show:

### WHY IT MATTERS TO NEUTRINOS

Summarize the relevance of the account to Neutrinos.

### AI confidence

Show:

`High`

Do not make the AI summary generic. It should reference actual signals
from the three sources.

------------------------------------------------------------------------

# 8. Overview --- Account Scorecards

Create four large KPI cards.

``` text
ACCOUNT FIT
92
HIGH

INTENT
84
HIGH ↑

ENGAGEMENT
79
HIGH ↑

ABM SCORE
87
HIGH
```

Additional optional score:

``` text
PIPELINE / RELATIONSHIP
72
```

The scoring model can be dummy for the demo.

The dashboard should clearly mark demo scoring as `Demo Data`.

------------------------------------------------------------------------

# 9. Overview --- Top Account Signals

Create a two-column section.

## LEFT: TOP ACCOUNT SIGNALS

Example:

``` text
🔥 AI / Technology
🔥 Data & Analytics
🟠 Digital Transformation
🟠 Technology Leadership
🟢 Existing CRM Relationship
```

Each signal should show:

-   Importance
-   Source
-   Date if available

## RIGHT: TOP ABM OPPORTUNITIES

Example:

``` text
1. AI Transformation
   Priority: HIGH

2. Data Modernization
   Priority: HIGH

3. Digital Experience
   Priority: HIGH

4. Technology Engineering
   Priority: MEDIUM
```

------------------------------------------------------------------------

# 10. Overview --- Account Activity

Create a compact timeline.

## ACCOUNT ACTIVITY

Combine source events but clearly identify their source.

Example:

``` text
18 Nov   AI intent signal             RECOTAP
17 Nov   New technology contact       BITSCALE
16 Nov   Opportunity activity         ZOHO
15 Nov   Technology/business signal   AI
14 Nov   Content engagement           RECOTAP
```

Use source badges.

------------------------------------------------------------------------

# 11. Overview --- Next Best Action

Create a prominent card.

## NEXT BEST ACTION

Example:

> Identify relevant AI, Data, Digital and Technology decision-makers,
> validate their engagement signals in Recotap, check existing
> relationships in Zoho, and launch a personalized ABM campaign.

Then provide action buttons/cards:

``` text
1. Identify Decision Makers
2. Review Intent
3. Review CRM Relationship
4. Create ABM Campaign
5. Build Personalized Outreach
```

------------------------------------------------------------------------

# 12. PAGE 2 --- BITScale

This page must be clearly labelled:

# BITSCALE INTELLIGENCE

Subtitle:

`Company + Firmographic + Technology + People Intelligence`

The page should contain **all information relevant to Neutrinos that can
reasonably come from BitScale**.

------------------------------------------------------------------------

## 12.1 Company Profile

Include:

-   Company Name
-   Website
-   Industry
-   Sub-industry
-   Headquarters
-   Countries
-   Employee Count
-   Revenue
-   Revenue Range
-   Company Type
-   Founded Year
-   Parent Company
-   Subsidiaries
-   Business Description

------------------------------------------------------------------------

## 12.2 Company Growth

Include:

-   Employee growth
-   Hiring growth
-   Department growth
-   Geographic expansion
-   New offices
-   Funding
-   Acquisitions
-   Partnerships
-   New business units
-   Business expansion signals

Use visual KPI cards and trend indicators.

------------------------------------------------------------------------

## 12.3 Technology Landscape

This is a high-priority section for Neutrinos.

Include:

-   CRM
-   Cloud
-   Data warehouse
-   Analytics
-   AI / ML
-   ERP
-   Marketing technology
-   Cybersecurity
-   Integration technologies
-   Digital platforms
-   Developer technologies
-   Relevant enterprise technologies

Separate:

### Current Technologies

### Recently Added

### Recently Removed

### Technologies Relevant to Neutrinos

The final section should be AI-generated from the available technology
data.

------------------------------------------------------------------------

# 13. BitScale --- People Intelligence

Create a large people table.

Columns:

-   Name
-   Job Title
-   Department
-   Seniority
-   Location
-   LinkedIn
-   Email
-   Role in Buying Process
-   Relevance to Neutrinos

Add filters:

``` text
C-Suite
VP
Director
Technology
AI
Data
Digital
Innovation
Engineering
```

------------------------------------------------------------------------

# 14. BitScale --- Leadership Changes

Create a visual timeline/card section.

Track:

-   New executive
-   Promotion
-   Role change
-   Departure
-   New technology leader
-   New data leader
-   New AI leader
-   New digital leader

For each:

``` text
Person
Previous Role
New Role
Date
Why it matters
```

------------------------------------------------------------------------

# 15. PAGE 3 --- RECOTAP

Clearly label:

# RECOTAP INTELLIGENCE

Subtitle:

`Account Intent + Website + Campaign + Engagement Intelligence`

This page should feel more behavioral and dynamic than BitScale.

------------------------------------------------------------------------

# 16. Recotap --- Intent Score

Create a large central score.

``` text
INTENT SCORE

84

HIGH ↑
```

Show:

-   Current score
-   Previous score
-   Trend
-   First intent date
-   Latest intent date
-   Intent strength

------------------------------------------------------------------------

# 17. Recotap --- Intent Topics

Create horizontal bars.

Example demo:

``` text
AI & Automation          ████████████  HIGH
Data & Analytics         ██████████    HIGH
Digital Transformation   █████████     HIGH
Cloud                    ██████        MEDIUM
Financial Technology     █████         MEDIUM
```

Also show:

-   Topic
-   Score
-   Trend
-   Last activity
-   Number of signals

------------------------------------------------------------------------

# 18. Recotap --- Website Engagement

Include:

-   Website visits
-   Unique visitors
-   Returning visitors
-   Pages viewed
-   High-intent visitors
-   Last visit
-   Top pages
-   Most engaged pages

Visualize page categories:

``` text
AI / Technology
Digital Services
Case Studies
Product / Services
Blog
Contact / Demo
```

------------------------------------------------------------------------

# 19. Recotap --- Campaign Engagement

Include:

-   Campaign
-   Campaign type
-   Impressions
-   Clicks
-   CTR
-   Engagement rate
-   Content engaged
-   Landing page
-   Conversions
-   Engaged contacts
-   First engagement
-   Latest engagement

Use KPI cards for top-level numbers and a detailed table underneath.

------------------------------------------------------------------------

# 20. Recotap --- Account Engagement Timeline

Create a visual timeline.

Example:

``` text
18 NOV   AI page visit              🔥 HIGH
17 NOV   Technology page visit      🔥 HIGH
16 NOV   Case study engagement      🟠 MEDIUM
14 NOV   AI content engagement      🔥 HIGH
12 NOV   Website visit              🟢 LOW
```

Every event must show:

-   Date
-   Activity
-   Contact/account if available
-   Source
-   Intent level

------------------------------------------------------------------------

# 21. Recotap --- AI Interpretation

Create a highlighted card:

## WHAT DOES THE ENGAGEMENT MEAN?

Example:

> Account activity is increasingly concentrated around AI and technology
> topics. Multiple high-intent interactions may indicate that
> Northwestern Mutual is actively researching or evaluating related
> capabilities.

This interpretation should eventually be dynamically generated from
Recotap data.

------------------------------------------------------------------------

# 22. PAGE 4 --- ZOHO

Clearly label:

# ZOHO CRM INTELLIGENCE

Subtitle:

`Account + Contacts + Leads + Activities + Opportunities + Pipeline`

------------------------------------------------------------------------

# 23. Zoho --- Account

Include:

-   Account name
-   Account owner
-   Account status
-   Account type
-   Account rating
-   Account source
-   Created date
-   Last modified
-   Last activity
-   Next activity
-   Relationship status

------------------------------------------------------------------------

# 24. Zoho --- Contacts

Include:

-   Contact name
-   Title
-   Department
-   Email
-   Phone
-   Owner
-   Status
-   Last contacted
-   Last activity

Use filters for:

-   Decision maker
-   Influencer
-   Champion
-   Technology
-   AI
-   Data
-   Digital
-   Executive

------------------------------------------------------------------------

# 25. Zoho --- Leads

Include:

-   Lead name
-   Lead source
-   Lead status
-   Lead owner
-   Lead score
-   Created date
-   Last activity
-   Conversion status
-   Converted account
-   Converted contact

------------------------------------------------------------------------

# 26. Zoho --- Pipeline

Create a visual pipeline.

``` text
DISCOVERY        PROPOSAL        NEGOTIATION       CLOSED
   $XXXK            $XXXK             $XXXK
     ●────────────────●────────────────●
```

Show:

-   Total pipeline
-   Weighted pipeline
-   Open opportunities
-   Closed won
-   Closed lost
-   Average deal size
-   Average sales cycle
-   Upcoming closures
-   Stalled opportunities

------------------------------------------------------------------------

# 27. Zoho --- Opportunities

Detailed columns:

-   Opportunity
-   Stage
-   Amount
-   Probability
-   Expected close
-   Owner
-   Deal age
-   Days in stage
-   Last activity
-   Next activity
-   Product/service
-   Competitor
-   Status

------------------------------------------------------------------------

# 28. Zoho --- Sales Activity

Track:

-   Calls
-   Meetings
-   Emails
-   Tasks
-   Notes
-   Follow-ups

Display as a chronological timeline.

------------------------------------------------------------------------

# 29. PAGE 5 --- PEOPLE

This page is optional for the demo but should be part of the final
architecture.

The purpose is to combine relevant people from BitScale and Zoho without
losing the original source.

Columns:

``` text
Name
Title
Department
Seniority
Source
Role
Engagement
CRM Status
Intent
Priority
```

Use badges:

`BITSCALE`

`RECOTAP`

`ZOHO`

A person may exist in multiple sources. The dashboard should eventually
deduplicate them.

------------------------------------------------------------------------

# 30. PAGE 6 --- INTENT

This is the consolidated intent view.

Do not replace Recotap. Instead, this page summarizes intent signals
across the account.

Sections:

### Intent Score

### Intent Trend

### Top Topics

### Recent Intent Signals

### High-Intent Contacts

### High-Intent Pages

### High-Intent Campaigns

### Intent → Recommended Action

Clearly indicate which signals came from Recotap.

------------------------------------------------------------------------

# 31. PAGE 7 --- ACTIVITY

Create a unified account timeline.

Every event should show:

``` text
DATE | EVENT | TYPE | SOURCE | CONTACT | IMPORTANCE
```

Example:

``` text
18 Nov | AI page visit | Website | RECOTAP | — | HIGH
17 Nov | New technology contact | People | BITSCALE | Person | HIGH
16 Nov | Deal stage update | CRM | ZOHO | Person | HIGH
15 Nov | Company development | Intelligence | AI | — | MEDIUM
```

Filters:

-   Source
-   Activity type
-   Date
-   Contact
-   Importance

------------------------------------------------------------------------

# 32. PAGE 8 --- ACTIONS

The dashboard should convert intelligence into action.

## Recommended Actions

Each action card should show:

``` text
ACTION
Priority
Reason
Source Signals
Recommended Owner
Suggested Timing
```

Example:

### HIGH PRIORITY

**Identify AI and Data decision-makers**

Reason: Strong technology and AI signals.

Sources: BitScale + Recotap

------------------------------------------------------------------------

### HIGH PRIORITY

**Review existing Zoho relationship**

Reason: Determine whether Neutrinos already has an active relationship
or opportunity.

Source: Zoho

------------------------------------------------------------------------

### MEDIUM PRIORITY

**Launch personalized ABM campaign**

Reason: Account engagement indicates potential interest.

Source: Recotap

------------------------------------------------------------------------

# 33. AI Account Intelligence Layer

The AI layer must combine information from all three systems.

It should generate:

## 1. What We Know

Company and relationship summary.

## 2. What Changed

Recent meaningful account changes.

## 3. What They Are Interested In

Intent and engagement signals.

## 4. Who Matters

Important decision-makers.

## 5. Why It Matters to Neutrinos

Map account signals to Neutrinos' capabilities.

## 6. What We Should Do

Recommended next actions.

------------------------------------------------------------------------

# 34. Account Priority Model

For the demo, use:

``` text
ACCOUNT FIT          30%
INTENT               25%
ENGAGEMENT           20%
CRM / PIPELINE       15%
BUSINESS SIGNALS     10%
```

Output:

``` text
80–100  → PRIORITY 1
60–79   → PRIORITY 2
40–59   → PRIORITY 3
0–39    → MONITOR
```

This scoring model is illustrative and should be configurable.

------------------------------------------------------------------------

# 35. Source Attribution

Every source-derived component must have a visible source badge.

Use:

``` text
[BITSCALE]
[RECOTAP]
[ZOHO]
[AI]
[DEMO DATA]
```

### Source responsibilities

  -----------------------------------------------------------------------
  Source                              Primary Role
  ----------------------------------- -----------------------------------
  BitScale                            Company, firmographics, growth,
                                      technology, contacts, leadership

  Recotap                             Intent, website activity, campaign
                                      engagement, content engagement

  Zoho                                CRM, contacts, leads, activities,
                                      opportunities, pipeline

  AI                                  Interpretation, prioritization,
                                      summary and recommended actions
  -----------------------------------------------------------------------

Do not mix source data in a way that makes the origin unclear.

------------------------------------------------------------------------

# 36. Data Freshness

Show freshness in the interface.

Example:

``` text
BITSCALE
Last Sync: 18 Nov 2026

RECOTAP
Last Sync: 18 Nov 2026

ZOHO
Last Sync: 18 Nov 2026
```

Status:

``` text
🟢 < 24 hours
🟡 1–3 days
🔴 > 3 days
```

For demo data, display:

`Demo Data — Not Live`

------------------------------------------------------------------------

# 37. Design Rules

## Do

-   Use cards
-   Use compact KPI blocks
-   Use progress bars
-   Use timelines
-   Use source badges
-   Use clear hierarchy
-   Use AI summaries
-   Highlight changes
-   Highlight high-priority signals
-   Keep the overview executive-friendly
-   Allow drill-down into source-specific pages

## Do not

-   Build a spreadsheet-style homepage
-   Put all raw information on the overview
-   Hide source attribution
-   Mix BitScale, Recotap and Zoho without labels
-   Use excessive pie charts
-   Fill every section with paragraphs
-   Make every metric equally prominent
-   Present demo data as live data

------------------------------------------------------------------------

# 38. Responsive Layout

The dashboard should work on:

-   Desktop
-   Laptop
-   Tablet

Desktop should be the primary experience.

Use a grid system similar to:

``` text
12-column desktop grid

4-column KPI cards
2-column insight sections
Full-width timelines
Full-width detailed tables
```

------------------------------------------------------------------------

# 39. Final User Journey

The intended user journey is:

``` text
OPEN ACCOUNT
     ↓
SEE OVERVIEW
     ↓
UNDERSTAND WHAT CHANGED
     ↓
SEE ABM SCORE
     ↓
UNDERSTAND WHY ACCOUNT MATTERS
     ↓
CHECK BITScale
     ↓
CHECK RECOTAP
     ↓
CHECK ZOHO
     ↓
REVIEW AI INTERPRETATION
     ↓
SEE NEXT BEST ACTION
     ↓
TAKE ABM ACTION
```

------------------------------------------------------------------------

# 40. Most Important Product Principle

The dashboard should not feel like:

``` text
BitScale Dashboard
+
Recotap Dashboard
+
Zoho Dashboard
```

It should feel like:

``` text
                 NORTHWESTERN MUTUAL
                         ↓
                 ACCOUNT OVERVIEW
                         ↓
          ┌──────────────┼──────────────┐
          ↓              ↓              ↓
       BitScale        Recotap          Zoho
       WHO THEY        WHAT THEY       OUR
       ARE             ARE DOING       RELATIONSHIP
          └──────────────┼──────────────┘
                         ↓
                   AI INTELLIGENCE
                         ↓
                 WHAT IT MEANS
                    FOR NEUTRINOS
                         ↓
                  NEXT BEST ACTION
```

The **Overview** is the executive command center.

The three source pages provide the complete underlying account
information.

The **AI layer connects the information and turns it into an actionable
ABM strategy.**

------------------------------------------------------------------------

# 41. Demo Success Criteria

The demo should make the Neutrinos team immediately understand:

1.  Every target account can have a complete intelligence profile.
2.  BitScale, Recotap and Zoho remain separately identifiable.
3.  The overview gives leadership a fast account summary.
4.  The dashboard captures company, people, technology, intent,
    engagement and CRM information.
5.  The system can identify what changed.
6.  AI can interpret the combined signals.
7.  The dashboard can recommend what Neutrinos should do next.
8.  The same architecture can scale from Northwestern Mutual to every
    Neutrinos ABM account.

## Final positioning

> **BitScale tells us who the account is.**
>
> **Recotap tells us what the account is doing.**
>
> **Zoho tells us what our relationship with the account looks like.**
>
> **The AI layer tells Neutrinos what it all means and what to do
> next.**
