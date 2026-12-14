# Build prompt

Use in a **new chat inside the project**, with these 5 files attached to the message:

1. `Neutrinos_ABM_Dashboard_Data.json`
2. `Neutrinos_Marketing_Activity_Sample.json`
3. `index.html`
4. `style.css`
5. `app.js`

Copy everything between the lines and send it.

---------------- COPY FROM HERE ----------------

Build the **Neutrinos ABM Account Intelligence** dashboard as a data dashboard artifact in this project. This is a rebuild of an existing, finished dashboard: the attached `index.html`, `style.css` and `app.js` are its exact page code, and the two JSON files are its data. Recreate it so it looks and behaves exactly the same. Do not redesign, simplify, rename or drop anything.

**1. Create the artifact**
- List the artifact types and create it from the data dashboard type (often listed as "Data" or "Dashboard"). Title: **Neutrinos ABM Account Intelligence**. Icon: chart.
- Follow the type's own instructions for how data files, loaders, datasets and page files are published.

**2. Data**
- Attach `Neutrinos_ABM_Dashboard_Data.json` as the dashboard's main data file. The loaders at the top of `app.js` (`dash.loader(...)`) turn it into these 11 datasets – keep their ids, fields and descriptions exactly: `accounts`, `recommendations`, `events`, `people`, `intent_history`, `engagement_summary`, `page_categories`, `opportunities`, `pipeline`, `data_policy`, `hubspot_actions`.
- Add a 12th dataset with id **`mkt_accounts`** from `Neutrinos_Marketing_Activity_Sample.json`: one row per account (`northwestern-mutual`, `massmutual`) with every field as in the file, including the `trend`, `sources`, `pages`, `contacts` and `forms` arrays (the calcs accept arrays or JSON strings). If the type prefers editable rows, store them in the dashboard database at `data/team/mkt_accounts` with the account id as the document id. Description: "HubSpot and Google Analytics sample activity per account (last 90 days)."
- Keep the calcs exactly as in `app.js`: `signal_mix`, `kpi_signals`, `kpi_pipeline`, `content_themes`, `accounts_by_geo`, `mkt_summary`, `mkt_trend`, `mkt_sources`, `mkt_pages`, `mkt_contacts`, `mkt_forms`.

**3. Page**
- Use the attached `index.html`, `style.css` and `app.js` as the page files, unchanged. The logo and Poppins font are already embedded. Only adapt the code if the dashboard type's runtime here genuinely needs a different call; if so, make the smallest change and tell me what and why.
- Tasks: the page saves shared tasks with `window.claude.use('db')` at `data/team/tasks`. Declare the database capability so people who can edit the dashboard can create and tick off tasks, and viewers can read them. Title, linked recommendation, account, owner, due date, priority, notes, done, created_at and label are the fields.
- Keep `OUTREACH_STUDIO_URL` empty (the Draft outreach button stays disabled with its tooltip) until I give you the link.

**4. Rules that must hold**
- Every page from the project instructions exists: Portfolio, Recommendations, Recommendation page, Actions, Tasks, Account page (Marketing activity + ABM intelligence), How it works.
- Demo labelling stays: navy bar "Demo data – not live…", "· demo" source chips, the "Sample data" note on Marketing activity, "Illustrative" tags, "Demo – no HubSpot action executed" after Approve / Snooze / Dismiss, "Prepared, not sent" on actions.
- Personas stay fictional. Do not add any real person's email, phone or LinkedIn.
- Nothing is sent to HubSpot or any other system.

**5. Check before you finish**
Open the dashboard and confirm, then report back in a short checklist:
- Portfolio: Accounts tracked = 2, Northwestern Mutual ABM score 84 (Priority 1) above MassMutual (~52, Priority 3), trigger feed shows verified events with source links first, 4 bottom cards and Top recommendations render.
- Northwestern Mutual account page: 8 marketing KPI tiles (e.g. 180 contacts in HubSpot, 316 website sessions), traffic chart, Why now, Recommended play, 4 tabs with counts, Engagement and intent, Pipeline.
- Opening REC-NM-01 shows the summary tiles, recommended action with working Approve / Snooze / Dismiss, evidence timeline and prepared HubSpot actions.
- Actions table lists the prepared actions; a test task can be created and appears in the list (delete the test task afterwards).
- How it works page and footer link work; no console errors.

Then give me the dashboard link and a 3-line summary.
