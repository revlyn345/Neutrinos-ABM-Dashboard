# Follow-up prompts

Use these in the same project after the dashboard is built. Copy the text in each box and replace anything in [square brackets].

---

## A · Check the build against the source

```
Open the Neutrinos ABM Account Intelligence dashboard and compare it with index.html, style.css and app.js from the build chat and with the project instructions. Go page by page (Portfolio, Recommendations, a recommendation page, Actions, Tasks, Northwestern Mutual account page, MassMutual account page, How it works) and list anything missing, different or broken. Fix only those differences, keep everything else exactly as it is, then give me a short before/after list.
```

---

## B · Refresh the account signals (run weekly, or as a scheduled task)

```
Refresh the signals for every account on the Neutrinos ABM dashboard.
1. Search the web for new public events at each account since the latest event date in the data file (hiring for underwriting, claims, new business, AI or data roles; partnerships; technology announcements; leadership changes; earnings remarks about operations or digital programmes).
2. Keep only events you can verify, each with source name, full URL and date. Score event confidence, Neutrinos relevance and action confidence separately, map each to real Neutrinos capabilities, and run the duplicate check, suppression rules and frequency limits from the project instructions.
3. Add the new events and recommendations to Neutrinos_ABM_Dashboard_Data.json in the same structure, recalculate the ABM scores, and update the dashboard's data file. Do not change the page code.
4. Report: new events (with links), new or changed recommendations, any score or priority changes, and anything merged as a duplicate.
Keep BitScale, Recotap, Zoho and HubSpot values as labelled demo data and personas fictional.
```

To run it automatically: ask Claude *"Set up a scheduled task that runs Prompt B every Monday at 8:30 am IST in this project."*

---

## C · Add a new target account

```
Add [ACCOUNT NAME] ([website]) as a new account on the Neutrinos ABM dashboard.
1. Research the company on the web: HQ, geo, size, lines of business, and verified public events from the last 12 months with source URL and date.
2. Build the account in Neutrinos_ABM_Dashboard_Data.json in exactly the same structure as northwestern-mutual (profile, scores, bitscale, recotap, zoho, hubspot, ai, events, recommendations with hubspotActions and outreach notes). Use clearly labelled demo values for BitScale, Recotap, Zoho and HubSpot and fictional personas only.
3. Calculate the ABM score and the recommendations with the scoring rules in the project instructions. Illustrative scenarios are capped at Monitor.
4. Add a matching sample row to the mkt_accounts dataset (labelled sample data).
5. Update the dashboard's data, check the new account page renders, and tell me its ABM score, priority band and top 3 recommendations.
Account id: [account-name-in-lowercase-with-hyphens]. Tier: [Tier 1/2/3]. Owner: [Demo AE – region].
```

---

## D · Connect real HubSpot and Google Analytics data (when ready)

Only after your admin has connected HubSpot (and Google Drive / Google Sheets if you use a Sheet as the data hub) in **Settings → Connectors**. Never paste tokens into the chat.

```
Our HubSpot connector is now connected. For each account on the dashboard, read the company in HubSpot by domain and replace the sample values in mkt_accounts with real figures for the last 90 days: contacts, engaged contacts, email sends/opens/clicks, form submissions, page views, visits, last visit, open deals and deals created, the most engaged contacts (show job title only, no names or emails on the dashboard), recent form submissions and most viewed pages. Exclude Neutrinos staff and test records. Keep the Google Analytics fields as sample data until GA4 is connected, and change the Marketing activity note to say which parts are live and which are still sample. Record the as_of date. Read only – do not create or change anything in HubSpot.
```

---

## E · Make a small design or content change

```
On the Neutrinos ABM dashboard, change only this: [describe the change, e.g. "rename the KPI 'Awaiting approval' to 'Needs review'"]. Keep every other section, filter, label and behaviour exactly as it is. After the change, confirm what changed and that nothing else was removed.
```

---

## F · Turn on the Draft outreach button

```
Set the Outreach Studio link on the Neutrinos ABM dashboard to [https://… link]. The recommendation id must be passed as ?rec=REC-ID. Change nothing else.
```

---

## G · Share it

You don't need a prompt: open the dashboard → **Share** → choose your organisation or named people. Share the dashboard link, not the project link.
