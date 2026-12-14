/* ================= LOADERS: the attached JSON file → rows ================= */
dash.loader('accounts', {description: 'One row per account: profile, tier, owner and demo ABM score.', fn: ({answer}) =>
  Object.entries(answer.accounts).map(([id, a]) => {
    const p = a.profile || {}, s = a.scores || {};
    const geoRaw = p.geo || p.region || p.country || String(p.hq || '').split(/[,·|]/).map((x) => x.trim()).filter(Boolean).pop() || '';
    const gl = String(geoRaw).toLowerCase().replace(/\./g, '').trim();
    const usStates = /^(al|ak|az|ar|ca|co|ct|de|dc|fl|ga|hi|id|il|in|ia|ks|ky|la|me|md|ma|mi|mn|ms|mo|mt|ne|nv|nh|nj|nm|ny|nc|nd|oh|ok|or|pa|ri|sc|sd|tn|tx|ut|vt|va|wa|wv|wi|wy|alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming)( \d+)?$/;
    const geo = !gl ? null : /^(us|usa|united states|united states of america|america)$/.test(gl) || usStates.test(gl) ? 'US'
      : /^(uk|united kingdom|england|scotland|wales|great britain|gb)$/.test(gl) ? 'UK' : /^(uae|united arab emirates|dubai|abu dhabi)$/.test(gl) ? 'UAE' : String(geoRaw).trim();
    return {account_id: id, account: p.name, tier: p.tier, industry: p.industry, industry_source: p.industrySource,
      industry_source_ids: (p.industrySourceIds || []).join(', '), hq: p.hq || null, geo, website: p.website,
      owner: p.owner, owner_source: p.ownerSource, stage: p.stage, stage_source: p.stageSource,
      relationship: p.relationship, abm_score: s.abmScore, priority_band: s.priority, score_label: s.label, calculation: s.calculation};
  })});

dash.loader('recommendations', {description: 'Recommendation engine output, one row per recommendation; the full object sits in detail.', fn: ({answer}) => {
  const rows = [];
  for (const [id, a] of Object.entries(answer.accounts)) {
    const bs = new Set(((a.bitscale || {}).people || []).map((p) => p.name));
    const zo = new Set(((a.zoho || {}).contacts || []).map((p) => p.name));
    const camp = new Set();
    for (const c of (((a.recotap || {}).campaigns || {}).items || [])) for (const pid of c.engagedContacts || []) {
      const p = ((a.bitscale || {}).people || []).find((x) => x.id === pid); if (p) camp.add(p.name);
    }
    for (const r of a.recommendations || []) {
      const ra = r.recommendedAction || {}, names = (r.relevantContacts || []).map((c) => c.persona);
      const src = [];
      if (!r.isIllustrative) src.push('AI');
      src.push('HUBSPOT');
      if (names.some((n) => zo.has(n)) || (r.existingOpportunity || {}).exists) src.push('ZOHO');
      if (names.some((n) => bs.has(n))) src.push('BITSCALE');
      if (names.some((n) => camp.has(n))) src.push('RECOTAP');
      rows.push({id: r.recommendationId, account_id: id, account: (a.profile || {}).name, title: r.title,
        priority: ra.actionPriority || null, priority_label: r.priorityLabel || ra.priorityLabel || null,
        relevance: r.neutrinosRelevance.score, event_confidence: r.eventConfidence, action_confidence: ra.actionConfidence ?? null,
        status: r.recommendationStatus, merged_into: r.mergedInto || null, dismissal_reason: r.dismissalReason || null,
        is_illustrative: !!r.isIllustrative, illustrative_priority: r.illustrativePriority || null,
        event_id: r.eventId, event_ids: (r.eventIds || []).join(', '), event_type: r.eventType, event_date: r.eventDate,
        cluster_id: r.clusterId || null, owner: ra.recommendedOwner || r.recommendedOwner, timing: ra.suggestedTiming || null,
        action_type: ra.type, capabilities: (r.capabilityMatches || []).map((c) => c.capability).join(', '),
        personas: names.join(', '), sources: src.join(','), created: r.createdDate, key_signal: r.keySignal || null, hubspot_short: r.hubspotShort || null, why_short: r.whyShort || null, action_short: r.actionShort || null, detail: r});
    }
  }
  return rows;
}});

dash.loader('events', {description: 'Account events: verified public events and labelled illustrative scenarios.', fn: ({answer}) => {
  const rows = [];
  for (const [id, a] of Object.entries(answer.accounts)) for (const e of a.events || [])
    rows.push({event_id: e.eventId, account_id: id, title: e.eventTitle, type: e.eventType, subtype: e.subtype, date: e.eventDate,
      source: e.source, url: e.sourceUrl || null, confidence: e.eventConfidence, confidence_type: e.eventConfidenceType,
      verification: e.verificationLevel, status: e.verificationStatus, is_illustrative: !!e.isIllustrative,
      illustrative_priority: e.illustrativePriority || null, summary: e.summary, signal_nature: e.signalNature || null,
      note: e.illustrativeNote || e.duplicateNote || null});
  return rows;
}});

dash.loader('people', {description: 'Buying committee: fictional personas merged across BitScale, Recotap and Zoho, plus persona gaps named by recommendations.', fn: ({answer}) => {
  const rows = [];
  for (const [id, a] of Object.entries(answer.accounts)) {
    const cons = {}; for (const c of ((a.ai || {}).consolidatedPeople || [])) cons[c.personId] = c;
    const zc = {}; for (const c of ((a.zoho || {}).contacts || [])) zc[c.personId] = c;
    const recPeople = {};
    for (const r of a.recommendations || []) if (r.recommendationStatus !== 'DISMISSED') for (const c of r.relevantContacts || []) {
      const x = recPeople[c.persona] || (recPeople[c.persona] = {recs: [], score: 0, c});
      x.recs.push(r.recommendationId); x.score = Math.max(x.score, c.contactRelevance || 0); if (c.suppression) x.sup = c.suppression;
    }
    const seen = new Set();
    for (const p of ((a.bitscale || {}).people || [])) {
      const c = cons[p.id] || {}, z = zc[p.id], rp = recPeople[p.name];
      seen.add(p.name);
      rows.push({row_id: id + ':' + p.id, account_id: id, person_id: p.id, persona: p.name, department: p.department, seniority: p.seniority,
        buying_role: c.role || p.buyingRole, relevance_level: p.relevance, relevance_score: rp ? rp.score : null, relevance_note: p.relevanceNote,
        engagement: c.engagement || null, intent: c.intent || null, crm_status: c.crmStatus || (z ? 'Contact – ' + z.status : 'Not in CRM'),
        last_contacted: z ? z.lastContacted : null, contact: z ? 'Available via Zoho' : 'Available via BitScale',
        sources: (c.sources || ['BITSCALE']).join(','), recs: rp ? rp.recs.join(', ') : '', suppressed: rp && rp.sup ? rp.sup.lastContacted : null, is_gap: false});
    }
    for (const h of ((a.hubspot || {}).contacts || [])) if (!seen.has(h.persona)) {
      seen.add(h.persona); const rp = recPeople[h.persona];
      rows.push({row_id: id + ':hs:' + h.persona, account_id: id, person_id: null, persona: h.persona, department: null, seniority: null,
        buying_role: null, relevance_level: null, relevance_score: rp ? rp.score : null, relevance_note: 'HubSpot demo contact.',
        engagement: null, intent: null, crm_status: 'HubSpot contact (demo) – no activity', last_contacted: null, contact: 'Available via HubSpot',
        sources: 'HUBSPOT', recs: rp ? rp.recs.join(', ') : '', suppressed: null, is_gap: false});
    }
    for (const [name, rp] of Object.entries(recPeople)) if (!seen.has(name)) {
      seen.add(name);
      rows.push({row_id: id + ':gap:' + name, account_id: id, person_id: null, persona: name, department: rp.c.department || null, seniority: rp.c.seniority || null,
        buying_role: null, relevance_level: null, relevance_score: rp.score, relevance_note: rp.c.whyThisPersona || null,
        engagement: null, intent: null, crm_status: rp.c.crmStatus || 'Not in CRM', last_contacted: null, contact: 'Available via BitScale',
        sources: 'AI', recs: rp.recs.join(', '), suppressed: null, is_gap: true});
    }
  }
  return rows;
}});

dash.loader('intent_history', {description: 'Weekly account intent score (Recotap, demo).', fn: ({answer}) => {
  const rows = [];
  for (const [id, a] of Object.entries(answer.accounts)) for (const h of (((a.recotap || {}).intent || {}).history || []))
    rows.push({row_id: id + ':' + h.week, account_id: id, week: h.week, score: h.score});
  return rows;
}});

dash.loader('engagement_summary', {description: 'Account intent, engagement and website totals (Recotap, demo).', fn: ({answer}) =>
  Object.entries(answer.accounts).map(([id, a]) => {
    const rt = a.recotap || {}, i = rt.intent || {}, w = rt.website || {}, e = rt.engagement || {};
    return {account_id: id, intent_score: i.currentScore ?? i.score ?? null, previous_score: i.previousScore ?? null, previous_date: i.previousScoreDate || null,
      intent_level: i.level || null, intent_strength: i.strength || null, engagement_score: e.score ?? null,
      visits: w.visits ?? null, unique_visitors: w.uniqueVisitors ?? null, returning_visitors: w.returningVisitors ?? null,
      pages_viewed: w.pagesViewed ?? null, high_intent_visitors: w.highIntentVisitors ?? null, last_visit: w.lastVisit || null, period: w.period || null,
      interpretation: (rt.interpretation || {}).text || null, basis: i.basis || e.basis || null};
  })});

dash.loader('page_categories', {description: 'Neutrinos page views by category (Recotap, demo).', fn: ({answer}) => {
  const rows = [];
  for (const [id, a] of Object.entries(answer.accounts)) for (const c of (((a.recotap || {}).website || {}).pageCategories || []))
    rows.push({row_id: id + ':' + c.category, account_id: id, category: c.category, views: c.views});
  return rows;
}});

dash.loader('opportunities', {description: 'Opportunities (Zoho, demo).', fn: ({answer}) => {
  const rows = [];
  for (const [id, a] of Object.entries(answer.accounts)) for (const o of (((a.zoho || {}).opportunities) || []))
    rows.push({opp_id: o.id, account_id: id, opportunity: o.opportunity, stage: o.stage, amount: o.amount, probability: o.probability,
      expected_close: o.expectedClose, next_activity: o.nextActivity || 'None scheduled', product: o.productService, competitor: o.competitor, status: o.status,
      last_activity: o.lastActivity, owner: o.owner, days_in_stage: o.daysInStage});
  return rows;
}});

dash.loader('pipeline', {description: 'Pipeline totals per account (Zoho, demo).', fn: ({answer}) =>
  Object.entries(answer.accounts).map(([id, a]) => {
    const p = ((a.zoho || {}).pipeline) || {};
    return {account_id: id, total: p.totalPipeline ?? 0, weighted: p.weightedPipeline ?? 0, open: p.openOpportunities ?? 0,
      closed_won: p.closedWon ?? 0, closed_lost: p.closedLost ?? 0, average_deal: p.averageDealSize ?? null, stalled: p.stalledOpportunities ?? 0};
  })});


dash.loader('data_policy', {description: 'How each source is labelled on this dashboard.', fn: ({answer}) =>
  Object.entries(answer.meta.dataPolicy).map(([k, v]) => ({key: k, text: v}))});


dash.loader('hubspot_actions', {description: 'HubSpot actions prepared per recommendation: emails, sequences, lists, campaigns, ads audiences, tasks and CRM updates. None are executed.', fn: ({answer}) => {
  const rows = [];
  for (const [id, a] of Object.entries(answer.accounts)) for (const r of a.recommendations || []) (r.hubspotActions || []).forEach((x, i) =>
    rows.push({action_id: r.recommendationId + ':' + (i + 1), rec_id: r.recommendationId, account_id: id, account: (a.profile || {}).name, channel: x.channel,
      object: x.hubspotObject, action: x.action, target: x.target, timing: x.timing, guardrail: x.guardrail, status: x.status,
      is_illustrative: !!r.isIllustrative, priority: (r.recommendedAction || {}).actionPriority || null}));
  return rows;
}});

/* ================= CALCS ================= */
dash.calc('signal_mix', {inputs: ['events'], title: 'Signals by category',
  description: 'Count of tracked events per event type, split into verified and illustrative.',
  fn: (events) => {
    const m = new Map();
    for (const e of events) {
      const r = m.get(e.type) || {type: e.type, verified: 0, illustrative: 0, total: 0};
      if (e.is_illustrative) r.illustrative++; else r.verified++; r.total++; m.set(e.type, r);
    }
    return [...m.values()].sort((a, b) => b.total - a.total || a.type.localeCompare(b.type));
  }});

dash.calc('kpi_signals', {inputs: ['events', 'accounts'], title: 'Active signals',
  description: 'All tracked events across accounts, with the verified and illustrative split.',
  fn: (events, accounts) => [{total: events.length, verified: events.filter((e) => !e.is_illustrative).length,
    illustrative: events.filter((e) => e.is_illustrative).length, accounts: accounts.length}]});

/* ================= SETTINGS ================= */
const OUTREACH_STUDIO_URL = ''; // [outreach studio link – placeholder, set later]. The recommendation ID is passed as ?rec=ID.
const TASKS_PATH = 'data/team/tasks';

/* ================= STATE ================= */
const NX = window.NX = {
  page: 'home', rec: null, account: 'northwestern-mutual', prefillRec: null, stack: [],
  filters: {account: '', priority: '', status: '', type: ''}, showDismissed: false, channel: '',
  toast: null, local: {status: {}}, tasks: [], dbState: 'loading', db: null
};
const LS_KEY = 'nx-abm-demo-v4';
try { const v = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (v && v.status) NX.local = {status: v.status}; } catch (e) {}
function saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(NX.local)); } catch (e) {} }

const PRANK = {P1: 1, P2: 2, P3: 3, P4: 4};
const PLABEL = {P1: 'Act now', P2: 'This week', P3: 'Monitor', P4: 'Info'};
const STATUS_LABEL = {NEW: 'New', 'UNDER REVIEW': 'Under review', APPROVED: 'Approved', PREPARED: 'Prepared', ACTIONED: 'Actioned', DISMISSED: 'Dismissed', SNOOZED: 'Snoozed'};
const DISMISS_REASONS = ['Not relevant', 'Already known', 'Already contacted', 'Wrong contact', 'Wrong capability', 'Duplicate', 'Low confidence', 'Incorrect information', 'Other'];
const ICON = {Email: '✉️', Sequence: '🔁', 'Marketing email': '📣', 'Event invite': '📅', List: '📋', 'List exclusion': '🚫', 'Ads audience': '🎯', Task: '✅', Note: '📝', 'Deal note': '📝', 'Deal update': '💼', Contact: '👤', 'Company property': '🏢', Battlecard: '🛡️'};
const REL_TIP = 'Relevance (0 to 100): how closely this matches what Neutrinos sells.';

/* ================= HELPERS ================= */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false || c === '' || c === 'null' || c === 'undefined') continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
const svgNS = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...kids) { const el = document.createElementNS(svgNS, tag); for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, String(v)); for (const c of kids) if (c) el.append(c); return el; }
function rows(id) { const d = dash.data(id); return d.status === 'ok' && Array.isArray(d.data) ? d.data : null; }
function placeholder(el, ids, cols) {
  const st = ids.map((i) => dash.data(i).status);
  if (st.every((x) => x === 'ok')) return false;
  const msg = st.includes('error') ? 'This part didn’t load. Refresh to try again.' : '…';
  if (el.tagName === 'TBODY') el.replaceChildren(h('tr', null, h('td', {colspan: cols || 6, class: 'nx-small'}, msg)));
  else if (el.tagName !== 'SELECT') el.replaceChildren(msg);
  return true;
}
const empty = (t) => h('div', {class: 'nx-empty'}, t);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const isISO = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || ''));
const fmtDate = (x) => { if (!isISO(x)) return x || ''; const [y, m, d] = x.split('-').map(Number); return d + ' ' + MONTHS[m - 1] + ' ' + y; };
const fmtMoney = (n) => n == null ? '' : n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : n >= 1e3 ? '$' + Math.round(n / 1e3) + 'K' : '$' + n;
const enc = (v) => String(v).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
const short = (p) => String(p || '').replace('Demo Contact – ', '');
function mark(el, src, field, where) { el.setAttribute('data-source', src); el.setAttribute('data-field', field); if (where) el.setAttribute('data-where', where); return el; }
const DET = new WeakMap();
function det(r) { if (!r) return {}; if (DET.has(r)) return DET.get(r); let v = r.detail; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = {}; } } v = v || {}; DET.set(r, v); return v; }
const uniq = (a) => [...new Set(a.filter((x) => x != null && x !== ''))];
function todayISO() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

/* recommendation state */
function effStatus(r) { const l = NX.local.status[r.id]; return l ? l.status : r.status; }
function isHidden(r) { const x = effStatus(r); return x === 'DISMISSED' || x === 'SNOOZED'; }
function sortRecs(list) { return list.slice().sort((a, b) => (isHidden(a) - isHidden(b)) || ((PRANK[a.priority] || 9) - (PRANK[b.priority] || 9)) || (b.relevance - a.relevance)); }
function recById(id) { return (rows('recommendations') || []).find((r) => r.id === id) || null; }
function openRecs() { return (rows('recommendations') || []).filter((r) => !isHidden(r)); }
function setStatus(id, status, extra) { NX.local.status[id] = Object.assign({status}, extra || {}); saveLocal(); NX.toast = {id, text: (STATUS_LABEL[status] || status) + ' in this demo. Demo – no HubSpot action executed.'}; redrawAll(); }
function undoStatus(id) { delete NX.local.status[id]; saveLocal(); NX.toast = {id, text: 'Back to its original status. Demo – no HubSpot action executed.'}; redrawAll(); }

/* ================= NAVIGATION (full pages, no popups) ================= */
const ALL = [];
function draw(name, fn) { ALL.push(name); dash.draw(name, fn); }
function redrawAll() { for (const n of ALL) dash.draw(n); }
function parse(name) {
  name = String(name || '').replace(/^#/, '') || 'home';
  if (name.startsWith('rec-')) return {page: 'rec', rec: name.slice(4)};
  if (name.startsWith('account-')) return {page: 'account', account: name.slice(8)};
  if (name.startsWith('tasks-')) return {page: 'tasks', prefill: name.slice(6)};
  if (['home', 'recs', 'actions', 'tasks', 'how'].includes(name)) return {page: name};
  return {page: 'home'};
}
function route(name, fromBack) {
  const p = parse(name), key = String(name || 'home').replace(/^#/, '') || 'home';
  if (!fromBack && NX.stack[NX.stack.length - 1] !== key) NX.stack.push(key);
  NX.page = p.page; NX.toast = null;
  if (p.rec) NX.rec = p.rec;
  if (p.account) NX.account = p.account;
  document.querySelectorAll('[data-page]').forEach((sec) => { sec.hidden = sec.getAttribute('data-page') !== p.page; });
  const navKey = p.page === 'rec' ? 'recs' : p.page;
  document.querySelectorAll('#main-nav [data-navkey]').forEach((a) => a.classList.toggle('on', a.getAttribute('data-navkey') === navKey));
  if (p.page === 'tasks') prefillTask(p.prefill || null);
  try { dash.setLink(key); } catch (e) {}
  redrawAll();
  const top = document.getElementById('nx-app'); if (top && top.scrollIntoView) top.scrollIntoView({block: 'start'});
}
function goBack() {
  NX.stack.pop();
  const prev = NX.stack[NX.stack.length - 1] || 'home';
  route(prev, true);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || !document.getElementById('nx-app').contains(a)) return;
  e.preventDefault();
  if (a.hasAttribute('data-back')) goBack(); else route(a.getAttribute('href'));
});
window.addEventListener('hashchange', () => { const k = (location.hash || '').replace('#', ''); if (k && k !== NX.stack[NX.stack.length - 1]) route(k); });

/* ================= SHARED PIECES ================= */
function prioPill(r) {
  if (r.status === 'DISMISSED') return h('span', {class: 'nx-pill p-dis'}, 'Merged');
  if (!r.priority) return null;
  return h('span', {class: 'nx-pill p-' + r.priority}, PLABEL[r.priority]);
}
function statusPill(r) {
  const st = effStatus(r);
  if (st === r.status || r.status === 'DISMISSED') return null;
  return h('span', {class: 'nx-pill ' + (st === 'APPROVED' ? 'ok' : 'med')}, STATUS_LABEL[st] || st);
}
function relNum(r, big) {
  return h('div', {class: big ? 'nx-relbig' : 'nx-rel', tabindex: 0, 'data-tip': REL_TIP},
    mark(h('span', {class: 'n'}, String(r.relevance)), 'recommendations', 'relevance', 'id=' + enc(r.id)), h('span', {class: 'l nx-small', style: 'display:block'}, 'relevance'));
}
function recCard(r) {
  const d = det(r), dis = r.status === 'DISMISSED';
  const caps = (d.capabilityMatches || []).slice().sort((a, b) => b.matchScore - a.matchScore).slice(0, 3).map((c) => c.capability);
  return h('article', {class: 'nx-rec' + (r.priority === 'P1' && !isHidden(r) ? ' p1' : '') + (dis || isHidden(r) ? ' dis' : '')},
    h('div', {class: 'nx-rec-top'},
      h('div', {class: 'pills'}, prioPill(r), r.is_illustrative ? h('span', {class: 'nx-pill ill'}, 'Illustrative') : null, statusPill(r)),
      relNum(r)),
    h('div', null, h('a', {class: 'acct', href: '#account-' + r.account_id}, r.account), h('h3', null, r.title)),
    h('div', {class: 'nx-line'}, h('span', {class: 'k'}, 'Key signal'), h('span', {class: 'v'}, r.key_signal)),
    h('div', {class: 'nx-line hub'}, h('span', {class: 'k'}, 'HubSpot'), h('span', {class: 'v'}, r.hubspot_short)),
    h('div', {class: 'nx-rec-foot'},
      dis ? h('span', {class: 'nx-small'}, 'Merged into ', h('a', {href: '#rec-' + r.merged_into}, r.merged_into))
        : h('div', {class: 'nx-chips'}, caps.map((c) => h('span', {class: 'nx-chip'}, c))),
      h('a', {class: 'nx-btn sm', href: '#rec-' + r.id}, 'Open')));
}
function ring(score, size) {
  const R = (size - 8) / 2, C = 2 * Math.PI * R, pct = Math.max(0, Math.min(100, Number(score) || 0));
  const svg = s('svg', {width: size, height: size, viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': 'ABM score ' + score},
    s('circle', {cx: size / 2, cy: size / 2, r: R, fill: 'none', stroke: '#EAEAEA', 'stroke-width': 7}),
    s('circle', {cx: size / 2, cy: size / 2, r: R, fill: 'none', stroke: '#0066FF', 'stroke-width': 7, 'stroke-linecap': 'round',
      'stroke-dasharray': `${C * pct / 100} ${C}`, transform: `rotate(-90 ${size / 2} ${size / 2})`}));
  return svg;
}
function bandPill(band) { const b = String(band || '').replace('PRIORITY', 'Priority'); return h('span', {class: 'nx-pill ' + (/1/.test(b) ? 'p-P1' : /2/.test(b) ? 'p-P2' : 'p-P3')}, b); }
function topRecFor(acct) { return sortRecs((rows('recommendations') || []).filter((r) => r.account_id === acct && !isHidden(r)))[0] || null; }

/* ================= HEADER ================= */
draw('acct-switch', (sel) => {
  const acc = rows('accounts') || [];
  sel.replaceChildren(h('option', {value: ''}, 'Open account…'), ...acc.map((a) => h('option', {value: a.account_id}, a.account)));
  sel.value = NX.page === 'account' ? NX.account : '';
  sel.onchange = () => { if (sel.value) route('account-' + sel.value); };
});

/* ================= HOME ================= */
draw('kpi-signals', (el) => {
  if (placeholder(el, ['kpi_signals'])) return;
  el.textContent = String(dash.data('kpi_signals').data[0].total);
  mark(el, 'kpi_signals', 'total'); el.setAttribute('data-row', '0');
});
draw('kpi-now', (el) => { if (placeholder(el, ['recommendations'])) return; el.textContent = String(openRecs().filter((r) => r.priority === 'P1').length); });
draw('kpi-wait', (el) => { if (placeholder(el, ['recommendations'])) return; el.textContent = String(openRecs().filter((r) => ['NEW', 'UNDER REVIEW', 'PREPARED'].includes(effStatus(r))).length); });

draw('news', (el) => {
  if (placeholder(el, ['events', 'accounts'])) return;
  const acc = {}; for (const a of rows('accounts')) acc[a.account_id] = a.account;
  const ev = rows('events').slice().sort((a, b) => (a.is_illustrative - b.is_illustrative) || String(isISO(b.date) ? b.date : '0').localeCompare(String(isISO(a.date) ? a.date : '0')));
  el.replaceChildren(...ev.map((e) => h('div', {class: 'nx-newsitem' + (e.is_illustrative ? ' ill' : '')},
    h('div', {class: 'meta'}, e.is_illustrative ? h('span', {class: 'nx-pill ill'}, 'Illustrative') : h('span', null, isISO(e.date) ? fmtDate(e.date) : 'Undated'), h('span', null, '· ' + acc[e.account_id])),
    h('span', {class: 'hl'}, e.title),
    /^https:\/\//.test(e.url || '') ? h('a', {href: e.url, target: '_blank', rel: 'noopener', class: 'nx-small', style: 'color:var(--blue)'}, (e.source || 'Source') + ' ↗') : h('span', {class: 'nx-small'}, 'No source: scenario only'))));
});
draw('top-recs', (el) => {
  if (placeholder(el, ['recommendations'])) return;
  const top = sortRecs(openRecs()).slice(0, 4);
  el.replaceChildren(...(top.length ? top.map(recCard) : [empty('No open recommendations.')]));
});
draw('acct-strip', (el) => {
  if (placeholder(el, ['accounts', 'recommendations'])) return;
  el.replaceChildren(...rows('accounts').map((a) => {
    const t = topRecFor(a.account_id);
    return h('a', {class: 'nx-acctcard', href: '#account-' + a.account_id},
      h('div', {class: 'nx-ring', tabindex: 0, 'data-tip': 'ABM score, demo scoring'}, ring(a.abm_score, 64), mark(h('span', null, String(a.abm_score)), 'accounts', 'abm_score', 'account_id=' + enc(a.account_id))),
      h('div', {style: 'min-width:0;display:flex;flex-direction:column;gap:3px'},
        h('span', {class: 'nm'}, a.account),
        h('span', null, h('span', {class: 'nx-small'}, a.tier + ' · '), bandPill(a.priority_band)),
        h('span', {class: 'nba'}, t ? 'Next: ' + t.action_short : 'No open recommendation')));
  }));
});
const PALETTE = ['#0066FF', '#00A3FF', '#00C2B8', '#7A5CFA', '#F59E0B', '#9E9E9E'];
draw('donut', (el) => {
  if (placeholder(el, ['signal_mix'])) return;
  const m = dash.data('signal_mix').data, total = m.reduce((a, b) => a + b.total, 0) || 1, R = 52, C = 2 * Math.PI * R;
  let off = 0;
  const svg = s('svg', {width: 140, height: 140, viewBox: '0 0 140 140', role: 'img', 'aria-label': 'Signals by category'});
  m.forEach((x, i) => {
    const len = C * x.total / total;
    svg.append(s('circle', {cx: 70, cy: 70, r: R, fill: 'none', stroke: PALETTE[i % PALETTE.length], 'stroke-width': 18, 'stroke-dasharray': `${len} ${C - len}`, 'stroke-dashoffset': -off, transform: 'rotate(-90 70 70)'}));
    off += len;
  });
  const txt = s('text', {x: 70, y: 76, 'text-anchor': 'middle', 'font-size': 22, fill: '#212121'}); txt.textContent = String(total); svg.append(txt);
  el.replaceChildren(h('div', {class: 'nx-donut'}, svg, h('ul', {class: 'nx-legend'}, m.map((x, i) => h('li', null, h('i', {style: 'background:' + PALETTE[i % PALETTE.length]}), x.type,
    mark(h('b', null, String(x.total)), 'signal_mix', 'total', 'type=' + enc(x.type)))))));
});

/* ================= PORTFOLIO + ACCOUNT BRIEF (client wireframe layout) ================= */
dash.calc('kpi_pipeline', {inputs: ['pipeline'], title: 'Open pipeline',
  description: 'Total open pipeline summed across accounts (Zoho, demo).',
  fn: (pipeline) => [{total: pipeline.reduce((s, p) => s + (Number(p.total) || 0), 0)}]});

dash.calc('content_themes', {inputs: ['page_categories'], title: 'Top content themes',
  description: 'Neutrinos page views by category, summed across all accounts (Recotap, demo).',
  fn: (page_categories) => {
    const m = new Map();
    for (const c of page_categories) m.set(c.category, (m.get(c.category) || 0) + (Number(c.views) || 0));
    return [...m].map(([category, views]) => ({category, views})).sort((a, b) => b.views - a.views);
  }});

NX.pf = {tier: '', owner: '', industry: '', q: '', feedAll: false};

dash.calc('accounts_by_geo', {inputs: ['accounts'], title: 'Accounts by geo',
  description: 'Accounts per geo. Act now: Priority 1 accounts (ABM score 80 or more). Watch: every other account.',
  fn: (accounts) => {
    const m = new Map();
    for (const a of accounts) {
      const g = a.geo || 'Unknown', r = m.get(g) || {geo: g, act_now: 0, watch: 0};
      if (/1/.test(String(a.priority_band || ''))) r.act_now++; else r.watch++;
      m.set(g, r);
    }
    return [...m.values()].sort((a, b) => (b.act_now + b.watch) - (a.act_now + a.watch) || a.geo.localeCompare(b.geo));
  }});
draw('pf-geo', (el) => {
  if (placeholder(el, ['accounts_by_geo'])) return;
  const g = dash.data('accounts_by_geo').data || [];
  if (!g.length) return el.replaceChildren(h('p', {class: 'nx-small'}, 'No accounts yet.'));
  el.replaceChildren(...g.map((r) => h('div', {class: 'nx-georow'},
    h('span', {class: 'g'}, r.geo),
    mark(h('b', {class: 'now'}, String(r.act_now)), 'accounts_by_geo', 'act_now', 'geo=' + enc(r.geo)),
    mark(h('b', {class: 'watch'}, String(r.watch)), 'accounts_by_geo', 'watch', 'geo=' + enc(r.geo)))));
});
pfSelect('pf-geo-f', 'geo', 'All geos', 'geo');
const personaList = (s) => String(s || '').split(', ').map(short).join(', ');
const sortEv = (a, b) => (a.is_illustrative - b.is_illustrative) || String(isISO(b.date) ? b.date : '0').localeCompare(String(isISO(a.date) ? a.date : '0'));
function markNum(v, src, field, where, attrs) {
  const none = v == null || v === '';
  const el = h('b', attrs || null, none ? '–' : String(v));
  return none ? el : mark(el, src, field, where);
}
function confText(c) {
  if (c == null || c === '') return null;
  const v = typeof c === 'number' ? (c <= 1 ? Math.round(c * 100) + '%' : String(c)) : String(c).toLowerCase();
  return h('span', null, '· ' + v + ' confidence');
}
function actionStatus(r) {
  const st = effStatus(r || {});
  return st === 'APPROVED' ? ['ok', 'Approved, not sent'] : isHidden(r || {}) ? ['p-dis', 'On hold'] : ['low', 'Prepared, not sent'];
}
function pfAccounts() {
  const f = NX.pf, q = String(f.q || '').trim().toLowerCase();
  return (rows('accounts') || []).filter((a) => (!f.geo || a.geo === f.geo) && (!f.tier || a.tier === f.tier) && (!f.owner || a.owner === f.owner)
    && (!f.industry || a.industry === f.industry) && (!q || String(a.account || '').toLowerCase().includes(q)))
    .sort((a, b) => (Number(b.abm_score) || 0) - (Number(a.abm_score) || 0));
}
function pfSelect(name, key, all, field) {
  draw(name, (sel) => {
    const opts = uniq((rows('accounts') || []).map((a) => a[field])).sort();
    sel.replaceChildren(h('option', {value: ''}, all), ...opts.map((v) => h('option', {value: v}, v)));
    sel.value = NX.pf[key] || '';
    sel.onchange = () => { NX.pf[key] = sel.value; redrawAll(); };
  });
}
pfSelect('pf-tier', 'tier', 'All tiers', 'tier');
pfSelect('pf-industry', 'industry', 'All industries', 'industry');
pfSelect('pf-owner', 'owner', 'All owners', 'owner');
document.querySelectorAll('#pf-search').forEach((inp) => inp.addEventListener('input', () => {
  NX.pf.q = inp.value; ['pf-rows', 'pf-count', 'pf-feed'].forEach((n) => dash.draw(n));
}));
document.querySelectorAll('#pf-reset').forEach((b) => b.addEventListener('click', () => {
  NX.pf = {tier: '', owner: '', industry: '', q: '', feedAll: false};
  document.querySelectorAll('#pf-search').forEach((i) => { i.value = ''; });
  redrawAll();
}));

/* KPI tiles */
draw('kpi-accounts', (el) => {
  if (placeholder(el, ['kpi_signals'])) return;
  el.textContent = String(dash.data('kpi_signals').data[0].accounts);
  mark(el, 'kpi_signals', 'accounts'); el.setAttribute('data-row', '0');
});
draw('kpi-pipe', (el) => {
  if (placeholder(el, ['kpi_pipeline'])) return;
  el.textContent = fmtMoney(dash.data('kpi_pipeline').data[0].total) || '$0';
  mark(el, 'kpi_pipeline', 'total'); el.setAttribute('data-row', '0');
});

/* Priority accounts table */
draw('pf-count', (el) => {
  if (placeholder(el, ['accounts'])) return;
  const n = pfAccounts().length, all = rows('accounts').length;
  el.textContent = (n === all ? n + ' accounts' : n + ' of ' + all + ' accounts') + ' · sorted by ABM score';
});
draw('pf-rows', (tb) => {
  if (placeholder(tb, ['accounts', 'recommendations'], 6)) return;
  const list = pfAccounts();
  if (!list.length) return tb.replaceChildren(h('tr', null, h('td', {colspan: 6, class: 'nx-small'}, 'No accounts match these filters.')));
  tb.replaceChildren(...list.map((a) => {
    const t = topRecFor(a.account_id), sc = Number(a.abm_score) || 0;
    return h('tr', {'data-key': a.account_id},
      h('td', {class: 'acct'}, h('a', {href: '#account-' + a.account_id}, a.account), h('div', {class: 'nx-small', style: 'margin-top:2px'}, a.tier)),
      h('td', {style: 'white-space:nowrap'}, a.geo || '–'),
      h('td', null, a.industry),
      h('td', null, h('div', {class: 'nx-score' + (sc >= 80 ? '' : sc >= 60 ? ' mid' : ' low')},
        h('b', null, String(a.abm_score)), h('div', {class: 'tr'}, h('div', {class: 'fl', style: 'width:' + Math.max(0, Math.min(100, sc)) + '%'})))),
      h('td', null, t ? [h('div', {style: 'margin-bottom:4px'}, prioPill(t)), h('span', {class: 'clamp2'}, t.key_signal || t.title)] : h('span', {class: 'nx-small'}, 'No open recommendation')),
      h('td', null, t ? [h('span', {class: 'clamp2'}, t.action_short), h('div', {class: 'nx-small clamp1', style: 'margin-top:2px'}, personaList(t.personas))] : null));
  }));
});

/* Trigger feed */
draw('pf-feed', (el) => {
  if (placeholder(el, ['events', 'accounts', 'recommendations'])) return;
  const ids = new Set(pfAccounts().map((a) => a.account_id)), acc = {};
  for (const a of rows('accounts')) acc[a.account_id] = a.account;
  const recFor = {};
  for (const r of sortRecs(rows('recommendations'))) for (const id of [r.event_id, ...String(r.event_ids || '').split(', ')]) if (id && !recFor[id]) recFor[id] = r;
  const ev = rows('events').filter((e) => ids.has(e.account_id)).sort(sortEv);
  if (!ev.length) return el.replaceChildren(empty('No signals for these accounts.'));
  const show = NX.pf.feedAll ? ev : ev.slice(0, 5);
  el.replaceChildren(...show.map((e) => {
    const r = recFor[e.event_id];
    return h('div', {class: 'nx-feeditem' + (e.is_illustrative ? ' ill' : '')},
      h('div', {class: 'meta'},
        r && r.priority && !e.is_illustrative && !isHidden(r) ? h('span', {class: 'nx-pill p-' + r.priority}, PLABEL[r.priority]) : null,
        e.is_illustrative ? h('span', {class: 'nx-pill ill'}, 'Illustrative') : null,
        h('span', null, (acc[e.account_id] || '') + ' · ' + (e.is_illustrative ? 'Scenario' : isISO(e.date) ? fmtDate(e.date) : 'Undated'))),
      h('span', {class: 'hl'}, e.title),
      r && r.why_short ? h('span', {class: 'so'}, 'So what: ' + r.why_short) : e.summary ? h('span', {class: 'so clamp2'}, e.summary) : null,
      h('div', {class: 'meta'},
        /^https:\/\//.test(e.url || '') ? h('a', {href: e.url, target: '_blank', rel: 'noopener', class: 'nx-src pub'}, (e.source || 'Source') + ' ↗') : h('span', {class: 'nx-src'}, 'No source: scenario only'),
        r ? h('a', {href: '#rec-' + r.id, class: 'nx-small'}, 'Open ' + r.id) : null));
  }), ev.length > 5 ? h('button', {type: 'button', class: 'nx-linkbtn', onclick: () => { NX.pf.feedAll = !NX.pf.feedAll; dash.draw('pf-feed'); }},
    NX.pf.feedAll ? 'Show fewer' : 'View all ' + ev.length + ' signals') : null);
});

/* Bottom cards */
draw('pf-themes', (el) => {
  if (placeholder(el, ['content_themes'])) return;
  const c = (dash.data('content_themes').data || []).slice(0, 5);
  if (!c.length) return el.replaceChildren(h('p', {class: 'nx-small'}, 'No website engagement yet.'));
  const max = Math.max(...c.map((x) => x.views)) || 1;
  el.replaceChildren(h('div', {class: 'nx-bars'}, c.map((x) => h('div', {class: 'nx-bar'}, h('span', {class: 'clamp1'}, x.category),
    h('div', {class: 'tr'}, h('div', {class: 'fl', style: 'width:' + (x.views / max * 100) + '%'})),
    mark(h('b', {style: 'font-weight:500;text-align:right'}, String(x.views)), 'content_themes', 'views', 'category=' + enc(x.category))))),
  h('p', {class: 'nx-small', style: 'margin-top:12px'}, 'Page views across all accounts (demo)'));
});
draw('pf-status', (el) => {
  if (placeholder(el, ['recommendations', 'hubspot_actions'])) return;
  const all = rows('recommendations').filter((r) => r.status !== 'DISMISSED'), n = (f) => all.filter(f).length;
  const items = [
    ['Awaiting approval', n((r) => !isHidden(r) && ['NEW', 'UNDER REVIEW', 'PREPARED'].includes(effStatus(r))), true],
    ['Approved', n((r) => effStatus(r) === 'APPROVED')],
    ['Snoozed', n((r) => effStatus(r) === 'SNOOZED')],
    ['Dismissed', n((r) => effStatus(r) === 'DISMISSED')],
    ['HubSpot actions prepared, not sent', rows('hubspot_actions').length]];
  el.replaceChildren(...items.map(([l, v, hi]) => h('div', {class: 'nx-stat' + (hi ? ' hi' : '')}, h('span', null, l), h('b', null, String(v)))));
});

/* ================= ACCOUNT BRIEF ================= */
draw('brief-head', (el) => {
  if (NX.page !== 'account') return el.replaceChildren();
  if (placeholder(el, ['accounts', 'pipeline', 'engagement_summary', 'recommendations'])) return;
  const a = acctRow();
  if (!a.account_id) return el.replaceChildren(empty('This account was not found.'));
  const p = (rows('pipeline') || []).find((x) => x.account_id === a.account_id) || {};
  const e = (rows('engagement_summary') || []).find((x) => x.account_id === a.account_id) || {};
  const t = topRecFor(a.account_id), w = 'account_id=' + enc(a.account_id);
  const tag = (txt) => txt ? h('span', {class: 'nx-chip person'}, txt) : null;
  el.replaceChildren(h('div', {class: 'nx-bhead'},
    h('div', {style: 'min-width:0;flex:1 1 320px'},
      h('span', {class: 'nx-eyebrow'}, 'Account brief'),
      h('h1', null, a.account),
      h('div', {class: 'nx-chips', style: 'margin-top:10px'}, tag(a.tier), tag(a.industry), tag(a.hq), tag(a.owner ? 'Owner: ' + a.owner : null), tag(a.stage ? 'Stage: ' + a.stage : null)),
      h('p', {class: 'nx-small nx-subs', style: 'margin-top:10px'},
        'Intent ', markNum(e.intent_score, 'engagement_summary', 'intent_score', w),
        ' · Engagement ', markNum(e.engagement_score, 'engagement_summary', 'engagement_score', w),
        ' · Open pipeline ', mark(h('b', null, fmtMoney(p.total) || '$0'), 'pipeline', 'total', w),
        a.relationship ? ' · ' + a.relationship : '')),
    h('div', {class: 'nx-bscore'},
      h('div', {style: 'text-align:center'}, h('span', {class: 'lab'}, 'ABM score'),
        h('div', {class: 'nx-ring', tabindex: 0, 'data-tip': 'ABM score, demo scoring'}, ring(a.abm_score, 92), mark(h('span', {style: 'font-size:24px'}, String(a.abm_score)), 'accounts', 'abm_score', w)),
        h('div', {style: 'margin-top:6px'}, bandPill(a.priority_band))),
      h('div', {class: 'nx-bbtns'},
        t ? h('a', {class: 'nx-btn', href: '#rec-' + t.id}, 'Open top recommendation') : null,
        h('a', {class: 'nx-btn ghost', href: t ? '#tasks-' + t.id : '#tasks'}, 'Create task')))));
});
draw('brief-why', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['recommendations'])) return;
  const l = sortRecs((rows('recommendations') || []).filter((r) => r.account_id === NX.account && !isHidden(r))).slice(0, 3);
  if (!l.length) return el.replaceChildren(empty('No open recommendations for this account.'));
  el.replaceChildren(...l.map((r) => h('a', {class: 'nx-whyt ' + (r.priority || ''), href: '#rec-' + r.id},
    h('span', {class: 'k'}, (r.event_type || 'Signal') + (r.is_illustrative ? ' · Illustrative' : '')),
    h('span', {class: 'hl'}, r.key_signal || r.title),
    r.why_short ? h('span', {class: 'so'}, r.why_short) : null)));
});
draw('brief-play', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['recommendations'])) return;
  const t = topRecFor(NX.account);
  if (!t) return el.replaceChildren(h('p', {class: 'nx-small'}, 'No open recommendation for this account.'));
  const d = det(t);
  const caps = (d.capabilityMatches || []).slice().sort((a, b) => b.matchScore - a.matchScore).slice(0, 2).map((c) => c.capability).join(', ');
  const kv = (k, v) => v ? [h('dt', null, k), h('dd', null, v)] : null;
  el.replaceChildren(
    h('div', {class: 'nx-chips'}, prioPill(t), t.is_illustrative ? h('span', {class: 'nx-pill ill'}, 'Illustrative') : null, statusPill(t)),
    h('p', {class: 'nx-playwhat'}, t.action_short || t.title),
    h('dl', {class: 'nx-kv'}, kv('Who', personaList(t.personas)), kv('Owner', t.owner), kv('Timing', t.timing), kv('Action type', t.action_type), kv('Capability', caps)),
    h('a', {class: 'nx-btn sm', href: '#rec-' + t.id, style: 'margin-top:14px'}, 'Open recommendation'));
});
/* Account intelligence: one tabbed card, capped grids instead of long lists */
NX.tab = 'people'; NX.more = {};
document.querySelectorAll('#account-intel [data-tab]').forEach((b) => b.addEventListener('click', () => {
  const k = b.getAttribute('data-tab'); NX.tab = k;
  document.querySelectorAll('#account-intel [data-tab]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
  document.querySelectorAll('#account-intel [data-panel]').forEach((p) => p.classList.toggle('is-off', p.getAttribute('data-panel') !== k));
}));
const TAB_CAP = 6;
function capped(el, key, items, emptyText) {
  if (!items.length) return el.replaceChildren(empty(emptyText));
  const all = !!NX.more[key];
  items.forEach((it, i) => { if (i >= TAB_CAP) it.classList.add('extra'); });
  el.classList.toggle('all', all);
  el.replaceChildren(...items, items.length > TAB_CAP ? h('button', {type: 'button', class: 'nx-linkbtn nx-morebtn',
    onclick: () => { NX.more[key] = !NX.more[key]; dash.draw('tab-' + key); }}, all ? 'Show fewer' : 'Show all ' + items.length) : null);
}
function acctPeople() {
  const sc = (x) => x.relevance_score || (x.relevance_level === 'HIGH' ? 80 : 50);
  return (rows('people') || []).filter((x) => x.account_id === NX.account).sort((a, b) => (a.is_gap - b.is_gap) || (sc(b) - sc(a)));
}
const acctEvents = () => (rows('events') || []).filter((e) => e.account_id === NX.account).sort(sortEv);
const acctRecs = () => sortRecs((rows('recommendations') || []).filter((r) => r.account_id === NX.account && !isHidden(r)));
const acctActions = () => (rows('hubspot_actions') || []).filter((a) => a.account_id === NX.account)
  .sort((a, b) => ((PRANK[a.priority] || 9) - (PRANK[b.priority] || 9)) || a.action_id.localeCompare(b.action_id));
function tabCount(name, srcs, listFn) {
  draw(name, (el) => {
    if (NX.page !== 'account') return;
    el.textContent = srcs.every((s) => dash.data(s).status === 'ok') ? String(listFn().length) : '';
  });
}
tabCount('tabn-people', ['people'], acctPeople);
tabCount('tabn-triggers', ['events'], acctEvents);
tabCount('tabn-recs', ['recommendations'], acctRecs);
tabCount('tabn-actions', ['hubspot_actions', 'recommendations'], acctActions);

draw('tab-people', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['people'])) return;
  capped(el, 'people', acctPeople().map((x) => h('div', {class: 'nx-item' + (x.is_gap ? ' gap' : '')},
    h('div', {class: 'row1'}, h('span', {class: 'nm'}, short(x.persona)),
      x.is_gap ? h('span', {class: 'nx-pill med'}, 'To identify') : x.buying_role ? h('span', {class: 'nx-pill p-P2'}, x.buying_role) : null),
    h('div', {class: 'sub'}, [x.department, x.seniority].filter(Boolean).join(' · ') || '–'),
    h('div', {class: 'sub'}, x.crm_status),
    x.relevance_note ? h('div', {class: 'sub clamp2'}, x.relevance_note) : null)), 'No personas yet.');
});
draw('tab-triggers', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['events'])) return;
  capped(el, 'triggers', acctEvents().map((e) => h('div', {class: 'nx-item' + (e.is_illustrative ? ' ill' : '')},
    h('div', {class: 'meta'}, e.is_illustrative ? h('span', {class: 'nx-pill ill'}, 'Illustrative') : h('span', null, isISO(e.date) ? fmtDate(e.date) : 'Undated'), e.type ? h('span', null, '· ' + e.type) : null),
    h('span', {class: 'nm'}, e.title),
    e.summary ? h('div', {class: 'sub clamp2'}, e.summary) : null,
    h('div', {class: 'sub nx-evmeta'},
      /^https:\/\//.test(e.url || '') ? h('a', {href: e.url, target: '_blank', rel: 'noopener'}, (e.source || 'Source') + ' ↗') : h('span', null, 'No source: scenario only'),
      confText(e.confidence)))), 'No signals yet.');
});
draw('tab-recs', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['recommendations'])) return;
  capped(el, 'recs', acctRecs().map((r) => h('div', {class: 'nx-item'},
    h('div', {class: 'row1'},
      h('div', {class: 'nx-chips'}, prioPill(r), r.is_illustrative ? h('span', {class: 'nx-pill ill'}, 'Illustrative') : null, statusPill(r)),
      h('div', {style: 'text-align:right;flex:none'}, mark(h('b', {class: 'nx-relsm'}, String(r.relevance)), 'recommendations', 'relevance', 'id=' + enc(r.id)), h('div', {class: 'nx-small'}, 'relevance'))),
    h('a', {class: 'nm', href: '#rec-' + r.id}, r.title),
    r.action_short ? h('div', {class: 'sub clamp2'}, r.action_short) : null)), 'No open recommendations.');
});
draw('tab-actions', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['hubspot_actions', 'recommendations'])) return;
  const recs = {}; for (const r of rows('recommendations')) recs[r.id] = r;
  capped(el, 'actions', acctActions().map((a) => {
    const [cls, label] = actionStatus(recs[a.rec_id]);
    return h('div', {class: 'nx-item'},
      h('div', {class: 'row1'}, h('span', {class: 'nm nx-actnm'}, h('span', {class: 'nx-ico sm'}, ICON[a.channel] || '•'), a.channel), h('span', {class: 'nx-pill ' + cls}, label)),
      h('div', {class: 'sub clamp2'}, a.action),
      h('div', {class: 'sub'}, [short(a.target), a.timing].filter(Boolean).join(' · ')));
  }), 'No prepared actions.');
});
draw('pipe-tiles', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['pipeline'])) return;
  const p = rows('pipeline').find((x) => x.account_id === NX.account) || {}, w = 'account_id=' + enc(NX.account);
  const t = (f, l, money) => h('div', {class: 'nx-tile'}, p[f] == null ? h('b', {class: 'v'}, '–')
    : mark(h('b', {class: 'v'}, money ? (fmtMoney(p[f]) || '$0') : String(p[f])), 'pipeline', f, w), h('span', {class: 'l'}, l));
  el.replaceChildren(t('total', 'Total pipeline', true), t('weighted', 'Weighted', true), t('open', 'Open opportunities'));
});
draw('pipe-opps', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['opportunities'])) return;
  const o = rows('opportunities').filter((x) => x.account_id === NX.account);
  if (!o.length) return el.replaceChildren(empty('No opportunities yet.'));
  const total = o.reduce((s, x) => s + (Number(x.amount) || 0), 0) || 1;
  el.replaceChildren(
    h('div', {class: 'nx-pipe', role: 'img', 'aria-label': 'Pipeline by stage'}, o.map((x) => h('div', {style: 'flex:' + Math.max(0.08, (Number(x.amount) || 0) / total) + ';background:' + (STAGE_COLOR[x.stage] || '#9E9E9E')}, x.stage))),
    h('div', {class: 'nx-opps'}, o.map((x) => h('div', {class: 'nx-opp'},
      h('div', {class: 'row1'}, h('span', {class: 'nm'}, x.opportunity), mark(h('b', null, fmtMoney(x.amount)), 'opportunities', 'amount', 'opp_id=' + enc(x.opp_id))),
      h('div', {class: 'sub'}, [x.stage, x.expected_close ? 'closes ' + fmtDate(x.expected_close) : null, x.competitor ? 'vs ' + x.competitor : null].filter(Boolean).join(' · ')),
      h('div', {class: 'sub'}, 'Next: ' + (x.next_activity || 'None scheduled'))))));
});
draw('brief-stats', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['engagement_summary'])) return;
  const e = (rows('engagement_summary') || []).find((x) => x.account_id === NX.account) || {}, w = 'account_id=' + enc(NX.account);
  const tile = (f, l) => h('div', {class: 'nx-tile'}, markNum(e[f], 'engagement_summary', f, w, {class: 'v'}), h('span', {class: 'l'}, l));
  el.replaceChildren(h('div', {class: 'nx-tiles'}, tile('unique_visitors', 'Unique visitors'), tile('pages_viewed', 'Pages viewed'), tile('high_intent_visitors', 'High-intent visitors')),
    e.interpretation ? h('p', {class: 'nx-small', style: 'margin-bottom:14px'}, e.interpretation) : null);
});

/* ================= MARKETING ACTIVITY: HubSpot + Google Analytics per account ================= */
dash.calc('mkt_summary', {inputs: ['mkt_accounts'], title: 'Marketing totals per account',
  description: 'One row per account with its HubSpot and Google Analytics totals for the period.',
  fn: (mkt_accounts) => mkt_accounts.map((d) => {
    const r = {};
    for (const [k, v] of Object.entries(d)) {
      if (Array.isArray(v) || (v && typeof v === 'object') || (typeof v === 'string' && v.trim().startsWith('['))) continue;
      r[k] = v;
    }
    r.account_id = d.account_id || d.id;
    return r;
  })});
dash.calc('mkt_trend', {inputs: ['mkt_accounts'], title: 'Website sessions by week',
  description: 'Google Analytics sessions per week for each account.',
  fn: (mkt_accounts) => mkt_accounts.flatMap((d) => {
    let a = d.trend; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = []; } }
    return (Array.isArray(a) ? a : []).map((x) => ({row_id: (d.account_id || d.id) + ':' + x.week, account_id: d.account_id || d.id, week: x.week, sessions: Number(x.sessions) || 0}));
  })});
dash.calc('mkt_sources', {inputs: ['mkt_accounts'], title: 'Website sessions by channel',
  description: 'Google Analytics sessions per channel for each account.',
  fn: (mkt_accounts) => mkt_accounts.flatMap((d) => {
    let a = d.sources; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = []; } }
    return (Array.isArray(a) ? a : []).map((x) => ({row_id: (d.account_id || d.id) + ':' + x.channel, account_id: d.account_id || d.id, channel: x.channel, sessions: Number(x.sessions) || 0}));
  })});
dash.calc('mkt_pages', {inputs: ['mkt_accounts'], title: 'Most viewed pages',
  description: 'Neutrinos pages viewed by each account (HubSpot page views).',
  fn: (mkt_accounts) => mkt_accounts.flatMap((d) => {
    let a = d.pages; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = []; } }
    return (Array.isArray(a) ? a : []).map((x) => ({row_id: (d.account_id || d.id) + ':' + x.page, account_id: d.account_id || d.id, page: x.page, views: Number(x.views) || 0}));
  })});
dash.calc('mkt_contacts', {inputs: ['mkt_accounts'], title: 'Most engaged contacts',
  description: 'HubSpot contacts at each account, by engagement score.',
  fn: (mkt_accounts) => mkt_accounts.flatMap((d) => {
    let a = d.contacts; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = []; } }
    return (Array.isArray(a) ? a : []).map((x, i) => ({row_id: (d.account_id || d.id) + ':' + i, account_id: d.account_id || d.id, contact: x.contact,
      engagement_score: Number(x.engagement_score) || 0, emails_opened: Number(x.emails_opened) || 0, emails_clicked: Number(x.emails_clicked) || 0,
      forms: Number(x.forms) || 0, last_interaction: x.last_interaction || null, last_type: x.last_type || null}));
  })});
dash.calc('mkt_forms', {inputs: ['mkt_accounts'], title: 'Recent form submissions',
  description: 'HubSpot form submissions from each account, newest first.',
  fn: (mkt_accounts) => mkt_accounts.flatMap((d) => {
    let a = d.forms; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = []; } }
    return (Array.isArray(a) ? a : []).map((x, i) => ({row_id: (d.account_id || d.id) + ':' + i, account_id: d.account_id || d.id, date: x.date, form: x.form, contact: x.contact}));
  })});

const mktFor = (id) => (rows(id) || []).filter((x) => x.account_id === NX.account);
const fmtN = (n) => n == null || n === '' ? '–' : Number(n).toLocaleString('en-US');
const fmtSec = (s) => { s = Number(s) || 0; return s >= 60 ? Math.floor(s / 60) + 'm ' + String(Math.round(s % 60)).padStart(2, '0') + 's' : Math.round(s) + 's'; };
const fmtShort = (x) => { if (!isISO(x)) return x || ''; const [, m, d] = x.split('-').map(Number); return d + ' ' + MONTHS[m - 1]; };

draw('mkt-kpis', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['mkt_summary'])) return;
  const sm = mktFor('mkt_summary')[0];
  if (!sm) return el.replaceChildren(empty('No marketing data for this account yet.'));
  const w = 'account_id=' + enc(NX.account);
  const tile = (f, label, src, sub) => h('div', {class: 'nx-mtile ' + src},
    mark(h('b', {class: 'v'}, fmtN(sm[f])), 'mkt_summary', f, w), h('span', {class: 'l'}, label), sub ? h('span', {class: 's'}, sub) : null);
  el.replaceChildren(
    tile('hs_contacts', 'Contacts in HubSpot', 'hs'),
    tile('hs_engaged_contacts', 'Engaged contacts', 'hs'),
    tile('hs_email_opens', 'Email opens', 'hs', sm.hs_email_sends != null ? 'of ' + fmtN(sm.hs_email_sends) + ' sent' : null),
    tile('hs_email_clicks', 'Email clicks', 'hs'),
    tile('hs_form_submissions', 'Form submissions', 'hs'),
    tile('ga_sessions', 'Website sessions', 'ga', sm.ga_users != null ? fmtN(sm.ga_users) + ' users' : null),
    tile('ga_engaged_sessions', 'Engaged sessions', 'ga', sm.ga_engagement_rate != null ? Math.round(Number(sm.ga_engagement_rate) * 100) + '% engagement rate' : null),
    tile('hs_open_deals', 'Open deals', 'hs', sm.hs_deals_created != null ? fmtN(sm.hs_deals_created) + ' created in period' : null));
});

draw('mkt-trend', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['mkt_trend', 'mkt_summary'])) return;
  const t = mktFor('mkt_trend').sort((a, b) => String(a.week).localeCompare(String(b.week)));
  const sum = mktFor('mkt_summary')[0] || {};
  if (!t.length) return el.replaceChildren(empty('No website traffic recorded yet.'));
  const W = Math.max(240, el.clientWidth || 480), H = 150, pad = {l: 28, r: 6, t: 10, b: 22};
  const max = Math.max(1, ...t.map((x) => x.sessions)), bw = (W - pad.l - pad.r) / t.length;
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const wrap = h('div', {class: 'nx-chart'});
  const tip = h('div', {class: 'nx-tip', hidden: true});
  const svg = s('svg', {viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img',
    'aria-label': 'Weekly website sessions, ' + fmtDate(t[0].week) + ' to ' + fmtDate(t[t.length - 1].week) + ', from ' + t[0].sessions + ' to ' + t[t.length - 1].sessions});
  [0, Math.round(max / 2), max].forEach((v) => {
    svg.append(s('line', {x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v), class: 'grid'}));
    const lab = s('text', {x: pad.l - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'tick'}); lab.textContent = String(v); svg.append(lab);
  });
  t.forEach((x, i) => {
    const r = s('rect', {x: pad.l + i * bw + bw * 0.18, y: y(x.sessions), width: bw * 0.64, height: Math.max(1, H - pad.b - y(x.sessions)), rx: 3, class: 'bar' + (i === t.length - 1 ? ' last' : '')});
    const show = () => { tip.textContent = 'Week of ' + fmtShort(x.week) + ': ' + x.sessions + ' sessions'; tip.hidden = false;
      tip.style.left = Math.min(W - 150, Math.max(0, pad.l + i * bw - 40)) + 'px'; tip.style.top = Math.max(0, y(x.sessions) - 34) + 'px'; };
    r.addEventListener('mouseenter', show); r.addEventListener('mouseleave', () => { tip.hidden = true; });
    svg.append(r);
  });
  [0, Math.floor(t.length / 2), t.length - 1].forEach((i) => {
    const lab = s('text', {x: pad.l + i * bw + bw / 2, y: H - 6, 'text-anchor': 'middle', class: 'tick'}); lab.textContent = fmtShort(t[i].week); svg.append(lab);
  });
  wrap.append(svg, tip);
  const w = 'account_id=' + enc(NX.account);
  el.replaceChildren(wrap, h('div', {class: 'nx-mstats'},
    h('span', null, mark(h('b', null, fmtN(sum.ga_users)), 'mkt_summary', 'ga_users', w), ' users'),
    h('span', null, mark(h('b', null, fmtSec(sum.ga_avg_time_sec)), 'mkt_summary', 'ga_avg_time_sec', w), ' avg. engagement'),
    h('span', null, mark(h('b', null, fmtN(sum.ga_conversions)), 'mkt_summary', 'ga_conversions', w), Number(sum.ga_conversions) === 1 ? ' conversion' : ' conversions'),
    sum.hs_last_visit ? h('span', null, 'last visit ', h('b', null, fmtDate(sum.hs_last_visit))) : null));
});

function mktBars(el, list, labelKey, valueKey, src, keyOf) {
  if (!list.length) return el.replaceChildren(empty('Nothing recorded yet.'));
  const max = Math.max(1, ...list.map((x) => x[valueKey]));
  el.replaceChildren(...list.map((x) => h('div', {class: 'nx-mbar'},
    h('div', {class: 'top'}, h('span', {class: 'lab clamp1', title: x[labelKey]}, x[labelKey]), mark(h('b', null, fmtN(x[valueKey])), src, valueKey, 'row_id=' + enc(keyOf(x)))),
    h('div', {class: 'tr'}, h('div', {class: 'fl', style: 'width:' + (x[valueKey] / max * 100) + '%'})))));
}
draw('mkt-channels', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['mkt_sources'])) return;
  mktBars(el, mktFor('mkt_sources').sort((a, b) => b.sessions - a.sessions).slice(0, 5), 'channel', 'sessions', 'mkt_sources', (x) => x.row_id);
});
draw('mkt-pages', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['mkt_pages'])) return;
  mktBars(el, mktFor('mkt_pages').sort((a, b) => b.views - a.views).slice(0, 6), 'page', 'views', 'mkt_pages', (x) => x.row_id);
});
draw('mkt-contacts', (tb) => {
  if (NX.page !== 'account') return;
  if (placeholder(tb, ['mkt_contacts'], 6)) return;
  const l = mktFor('mkt_contacts').sort((a, b) => b.engagement_score - a.engagement_score).slice(0, 5);
  if (!l.length) return tb.replaceChildren(h('tr', null, h('td', {colspan: 6, class: 'nx-small'}, 'No engaged contacts yet.')));
  tb.replaceChildren(...l.map((x) => h('tr', {'data-key': x.row_id},
    h('td', null, h('span', {class: 'nm'}, x.contact)),
    h('td', null, h('div', {class: 'nx-score' + (x.engagement_score >= 50 ? '' : x.engagement_score >= 25 ? ' mid' : ' low')}, h('b', null, String(x.engagement_score)),
      h('div', {class: 'tr'}, h('div', {class: 'fl', style: 'width:' + Math.min(100, x.engagement_score) + '%'})))),
    h('td', null, String(x.emails_opened)), h('td', null, String(x.emails_clicked)), h('td', null, String(x.forms)),
    h('td', {class: 'nx-small'}, (x.last_type || '') + (x.last_interaction ? ' · ' + fmtShort(x.last_interaction) : '')))));
});
draw('mkt-forms', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['mkt_forms'])) return;
  const l = mktFor('mkt_forms').sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4);
  if (!l.length) return el.replaceChildren(empty('No form submissions yet.'));
  el.replaceChildren(...l.map((x) => h('div', {class: 'nx-form-item'},
    h('span', {class: 'd'}, isISO(x.date) ? fmtDate(x.date) : x.date),
    h('span', {class: 'nm clamp2'}, x.form),
    h('span', {class: 'sub'}, x.contact))));
});

/* ================= RECOMMENDATIONS LIST ================= */
function filterSelect(name, key, all, optsFn) {
  draw(name, (sel) => {
    sel.replaceChildren(h('option', {value: ''}, all), ...(optsFn() || []).map(([v, l]) => h('option', {value: v}, l)));
    sel.value = NX.filters[key] || '';
    sel.onchange = () => { NX.filters[key] = sel.value; redrawAll(); };
  });
}
filterSelect('f-account', 'account', 'All accounts', () => (rows('accounts') || []).map((a) => [a.account_id, a.account]));
filterSelect('f-priority', 'priority', 'All priorities', () => Object.keys(PLABEL).map((p) => [p, PLABEL[p]]));
filterSelect('f-status', 'status', 'All statuses', () => ['NEW', 'APPROVED', 'SNOOZED', 'DISMISSED'].map((x) => [x, STATUS_LABEL[x]]));
filterSelect('f-type', 'type', 'All event types', () => uniq((rows('recommendations') || []).map((r) => r.event_type)).sort().map((t) => [t, t]));
function listRecs() {
  const f = NX.filters;
  return sortRecs((rows('recommendations') || []).filter((r) => {
    const st = effStatus(r);
    if (!NX.showDismissed && isHidden(r) && f.status !== st) return false;
    if (f.account && r.account_id !== f.account) return false;
    if (f.priority && r.priority !== f.priority) return false;
    if (f.status && st !== f.status) return false;
    if (f.type && r.event_type !== f.type) return false;
    return true;
  }));
}
draw('recs-count', (el) => { if (placeholder(el, ['recommendations'])) return; const n = listRecs().length; el.textContent = n + (n === 1 ? ' recommendation' : ' recommendations'); });
draw('recs-grid', (el) => { if (placeholder(el, ['recommendations'])) return; const l = listRecs(); el.replaceChildren(...(l.length ? l.map(recCard) : [empty('Nothing matches these filters.')])); });

/* ================= RECOMMENDATION PAGE ================= */
const I = {
  signal: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 12h4l3-8 4 16 3-8h6"/></svg>',
  why: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"/></svg>',
  hub: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 7l3 3M14 14l3 3"/></svg>',
  who: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 1 0 0-6M22 21c0-3-2-5-5-5"/></svg>'
};
function icon(name) { const t = document.createElement('template'); t.innerHTML = I[name]; return t.content.firstChild; }
function sumTile(cls, ic, label, body) { return h('div', {class: cls}, h('span', {class: 'k'}, icon(ic), label), body); }
draw('rec-page', (el) => {
  if (NX.page !== 'rec') return el.replaceChildren();
  if (placeholder(el, ['recommendations', 'events', 'accounts'])) return;
  const r = recById(NX.rec);
  if (!r) return el.replaceChildren(empty('This recommendation was not found.'));
  const d = det(r), st = effStatus(r), dis = r.status === 'DISMISSED', local = NX.local.status[r.id];
  const evs = String(r.event_ids).split(', ').map((id) => (rows('events') || []).find((e) => e.event_id === id)).filter(Boolean)
    .sort((a, b) => String(isISO(b.date) ? b.date : '').localeCompare(String(isISO(a.date) ? a.date : '')));
  const people = d.relevantContacts || [];
  const acts = (rows('hubspot_actions') || []).filter((a) => a.rec_id === r.id);
  const ra = d.recommendedAction || {};

  let ctrls;
  if (dis) ctrls = h('p', {class: 'nx-small', style: 'margin-top:10px'}, 'Merged by the duplicate check into ', h('a', {href: '#rec-' + r.merged_into}, r.merged_into), '. No action needed.');
  else {
    const snoozeSel = h('select', {class: 'dash-select', 'aria-label': 'Snooze for'}, h('option', {value: '3'}, '3 days'), h('option', {value: '7'}, '7 days'), h('option', {value: '14'}, '14 days'));
    const reasonSel = h('select', {class: 'dash-select', 'aria-label': 'Dismiss reason'}, h('option', {value: ''}, 'Reason…'), DISMISS_REASONS.map((x) => h('option', {value: x}, x)));
    const disBtn = h('button', {type: 'button', class: 'nx-btn quiet sm', disabled: true, onclick: () => setStatus(r.id, 'DISMISSED', {reason: reasonSel.value})}, 'Dismiss');
    reasonSel.addEventListener('change', () => { disBtn.disabled = !reasonSel.value; });
    const outreach = OUTREACH_STUDIO_URL
      ? h('a', {class: 'nx-btn ghost sm', href: OUTREACH_STUDIO_URL + (OUTREACH_STUDIO_URL.includes('?') ? '&' : '?') + 'rec=' + encodeURIComponent(r.id), target: '_blank', rel: 'noopener'}, 'Draft outreach ↗')
      : h('button', {type: 'button', class: 'nx-btn ghost sm', disabled: true, 'data-tip': 'Outreach Studio link not set yet. It will open with ' + r.id + '.'}, 'Draft outreach ↗');
    ctrls = h('div', null,
      h('div', {class: 'nx-ctrls'},
        st === 'APPROVED' ? h('button', {type: 'button', class: 'nx-btn ghost sm', onclick: () => undoStatus(r.id)}, 'Undo approval')
          : h('button', {type: 'button', class: 'nx-btn sm', onclick: () => setStatus(r.id, 'APPROVED')}, 'Approve'),
        h('span', {class: 'grp'}, snoozeSel, h('button', {type: 'button', class: 'nx-btn quiet sm', onclick: () => setStatus(r.id, 'SNOOZED', {days: snoozeSel.value})}, 'Snooze')),
        h('span', {class: 'grp'}, reasonSel, disBtn),
        local && st !== 'APPROVED' ? h('button', {type: 'button', class: 'nx-btn quiet sm', onclick: () => undoStatus(r.id)}, 'Restore') : null),
      h('div', {class: 'nx-ctrls'}, outreach, h('a', {class: 'nx-btn quiet sm', href: '#tasks-' + r.id}, 'Create task')),
      NX.toast && NX.toast.id === r.id ? h('p', {class: 'nx-ok'}, NX.toast.text) : null);
  }

  el.replaceChildren(
    h('div', {class: 'nx-rechead'},
      h('div', {style: 'min-width:0'},
        h('div', {class: 'nx-chips', style: 'margin-bottom:8px'}, prioPill(r), r.is_illustrative ? h('span', {class: 'nx-pill ill'}, 'Illustrative scenario') : null,
          h('span', {class: 'nx-pill ' + (st === 'APPROVED' ? 'ok' : st === 'NEW' ? 'low' : 'med')}, (STATUS_LABEL[st] || st) + (local && local.reason ? ': ' + local.reason : ''))),
        h('a', {href: '#account-' + r.account_id, style: 'font-weight:500'}, r.account),
        h('h1', {style: 'margin-top:4px'}, r.title)),
      relNum(r, true)),

    h('div', {class: 'nx-sum'},
      sumTile('', 'signal', 'Key signal', h('span', {class: 'v'}, r.key_signal)),
      sumTile('', 'why', 'Why it matters', h('span', {class: 'v'}, r.why_short)),
      sumTile('hub', 'hub', 'HubSpot context', h('span', {class: 'v'}, r.hubspot_short)),
      sumTile('', 'who', 'Who matters', h('div', {class: 'nx-chips'}, people.length ? people.map((c) => h('span', {class: 'nx-chip person' + (c.suppression ? ' gap' : ''), 'data-tip': c.suppression ? 'Contacted recently: no new outreach.' : (c.department || '') + ' · ' + (c.seniority || '')}, short(c.persona) + (c.suppression ? ' (paused)' : ''))) : h('span', {class: 'v'}, 'To identify')))),

    h('div', {class: 'nx-block nx-split'},
      h('div', null,
        h('div', {class: 'nx-head'}, h('h2', null, 'Recommended action')),
        h('div', {class: 'nx-actionbox'},
          h('div', {class: 'what'}, r.action_short),
          h('p', {class: 'nx-small', style: 'margin-top:4px'}, [ra.recommendedOwner, ra.suggestedTiming].filter(Boolean).join(' · ')),
          ctrls)),
      h('div', null,
        h('div', {class: 'nx-head'}, h('h2', null, 'Evidence')),
        h('ul', {class: 'nx-tl'}, evs.map((e) => h('li', {class: e.is_illustrative ? 'ill' : ''},
          h('span', {class: 'd'}, e.is_illustrative ? 'Illustrative scenario' : (isISO(e.date) ? fmtDate(e.date) : 'Undated')),
          e.title, ' ',
          /^https:\/\//.test(e.url || '') ? h('a', {href: e.url, target: '_blank', rel: 'noopener', class: 'nx-small'}, (e.source || 'Source') + ' ↗') : h('span', {class: 'nx-small'}, 'No source'))))),
    ),

    acts.length ? h('div', {class: 'nx-block'},
      h('div', {class: 'nx-head'}, h('h2', null, 'Prepared HubSpot actions'), h('a', {href: '#actions', class: 'nx-link'}, 'All actions')),
      h('ul', {class: 'nx-mini'}, acts.map((a) => h('li', null, h('span', {class: 'nx-ico'}, ICON[a.channel] || '•'), h('b', {style: 'font-weight:500;flex:none'}, a.channel), h('span', {class: 't nx-small'}, a.action))))) : null,

    Object.keys(d.outreach || {}).length ? h('div', {class: 'nx-block'},
      h('div', {class: 'nx-head'}, h('h2', null, 'Outreach notes per persona')),
      Object.entries(d.outreach).map(([p, o]) => h('details', null,
        h('summary', null, short(p), ': ', o.type === 'email' ? 'email draft' : 'no email'),
        o.type === 'email' ? [h('p', {class: 'nx-small', style: 'margin-top:8px'}, 'Subject: ' + o.subject), h('div', {class: 'nx-mail'}, o.body), h('p', {class: 'nx-small', style: 'margin-top:6px'}, o.sendRule)]
          : h('p', {class: 'nx-small', style: 'margin-top:8px'}, o.reason + ' ' + o.alternative)))) : null);
});

/* ================= ACTIONS PAGE ================= */
draw('f-channel', (sel) => {
  const have = uniq((rows('hubspot_actions') || []).map((a) => a.channel)).sort();
  sel.replaceChildren(h('option', {value: ''}, 'All action types'), ...have.map((c) => h('option', {value: c}, (ICON[c] || '') + ' ' + c)));
  sel.value = NX.channel; sel.onchange = () => { NX.channel = sel.value; dash.draw('actions-rows'); };
});
draw('actions-rows', (tb) => {
  if (placeholder(tb, ['hubspot_actions', 'recommendations'], 6)) return;
  const recs = {}; for (const r of rows('recommendations')) recs[r.id] = r;
  const list = rows('hubspot_actions').filter((a) => !NX.channel || a.channel === NX.channel)
    .sort((a, b) => ((PRANK[a.priority] || 9) - (PRANK[b.priority] || 9)) || a.action_id.localeCompare(b.action_id));
  if (!list.length) return tb.replaceChildren(h('tr', null, h('td', {colspan: 6, class: 'nx-small'}, 'No actions of this type.')));
  tb.replaceChildren(...list.map((a) => {
    const r = recs[a.rec_id] || {}, st = effStatus(r);
    return h('tr', {'data-key': a.action_id},
      h('td', null, h('span', {style: 'display:inline-flex;gap:8px;align-items:center;white-space:nowrap'}, h('span', {class: 'nx-ico'}, ICON[a.channel] || '•'), a.channel)),
      h('td', null, h('span', {class: 'one', title: a.action}, a.action)),
      h('td', {class: 'nx-small'}, h('span', {class: 'one', title: short(a.target)}, short(a.target))),
      h('td', null, h('a', {href: '#rec-' + a.rec_id}, a.rec_id), h('div', {class: 'nx-small'}, a.account)),
      h('td', {class: 'nx-small'}, a.timing),
      h('td', null, h('span', {class: 'nx-pill ' + (st === 'APPROVED' ? 'ok' : isHidden(r) ? 'p-dis' : 'low')}, st === 'APPROVED' ? 'Approved, not sent' : isHidden(r) ? 'On hold' : 'Prepared, not sent')));
  }));
});

/* ================= TASKS ================= */
function prefillTask(recId) {
  NX.prefillRec = recId;
  const r = recId ? recById(recId) : null;
  const t = document.getElementById('t-title'), o = document.getElementById('t-owner'), due = document.getElementById('t-due'), pr = document.getElementById('t-priority');
  if (r) {
    if (t) t.value = 'Follow up: ' + r.title;
    if (o) o.value = det(r).recommendedAction ? (det(r).recommendedAction.recommendedOwner || '') : '';
    if (pr && r.priority) pr.value = r.priority;
  }
  if (due && !due.value) { const d = new Date(); d.setDate(d.getDate() + 3); due.value = d.toISOString().slice(0, 10); }
  ['t-msg-ok', 't-msg-missing', 't-msg-denied', 't-msg-off'].forEach((id) => { const m = document.getElementById(id); if (m) m.hidden = true; });
}
draw('t-rec', (sel) => {
  const recs = sortRecs((rows('recommendations') || []).filter((r) => r.status !== 'DISMISSED'));
  const keep = sel.value || NX.prefillRec || '';
  sel.replaceChildren(h('option', {value: ''}, 'None'), ...recs.map((r) => h('option', {value: r.id}, r.id + ' · ' + r.title)));
  sel.value = NX.prefillRec || keep;
  sel.onchange = () => { NX.prefillRec = sel.value || null; const r = recById(sel.value); if (r) { NX.prefillAcct = r.account_id; dash.draw('t-account'); } };
});
draw('t-account', (sel) => {
  const acc = rows('accounts') || [];
  const r = NX.prefillRec ? recById(NX.prefillRec) : null;
  const keep = sel.value;
  sel.replaceChildren(...acc.map((a) => h('option', {value: a.account_id}, a.account)));
  sel.value = r ? r.account_id : (keep || NX.account);
});
draw('tasks-list', (el) => {
  if (NX.dbState === 'loading') return el.replaceChildren(empty('Loading tasks…'));
  if (NX.dbState === 'none') return el.replaceChildren(empty('Saved tasks aren’t available in this view. Sign in to see shared tasks.'));
  if (NX.dbState === 'error') return el.replaceChildren(empty('Tasks didn’t load. Refresh to try again.'));
  const acc = {}; for (const a of rows('accounts') || []) acc[a.account_id] = a.account;
  const today = todayISO();
  const list = NX.tasks.slice().sort((a, b) => (!!a.done - !!b.done) || String(a.due || '9').localeCompare(String(b.due || '9')));
  if (!list.length) return el.replaceChildren(empty('No tasks yet. Create one with the form.'));
  el.replaceChildren(h('ul', {class: 'nx-tasks'}, list.map((t) => {
    const over = !t.done && isISO(t.due) && t.due < today;
    const cb = h('input', {type: 'checkbox', 'aria-label': 'Mark done'}); cb.checked = !!t.done;
    cb.addEventListener('change', async () => { try { await NX.db.doc(TASKS_PATH + '/' + t.id).update({done: cb.checked}); } catch (e) { cb.checked = !cb.checked; showMsg('t-msg-denied'); } });
    return h('li', {class: 'nx-task' + (over ? ' over' : '') + (t.done ? ' done' : '')}, cb,
      h('div', {style: 'min-width:0;flex:1'},
        h('div', {class: 'tt'}, String(t.title || 'Untitled')),
        h('div', {class: 'meta'},
          h('span', null, over ? h('b', {style: 'color:var(--red);font-weight:600'}, 'Overdue · ' + fmtDate(t.due)) : 'Due ' + fmtDate(t.due)),
          t.priority ? h('span', {class: 'nx-pill p-' + t.priority}, PLABEL[t.priority] || t.priority) : null,
          t.account_id ? h('span', null, acc[t.account_id] || '') : null,
          t.owner ? h('span', null, String(t.owner)) : null,
          t.rec_id ? h('a', {href: '#rec-' + t.rec_id}, String(t.rec_id)) : null),
        t.notes ? h('div', {class: 'nx-small', style: 'margin-top:4px'}, String(t.notes)) : null,
        h('div', {class: 'nx-small', style: 'margin-top:4px;color:var(--faint)'}, 'Demo – not created in HubSpot')));
  })));
});
function showMsg(id) { ['t-msg-ok', 't-msg-missing', 't-msg-denied', 't-msg-off'].forEach((x) => { const m = document.getElementById(x); if (m) m.hidden = x !== id; }); }
document.querySelectorAll('#task-form').forEach((f) => f.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = (id) => (document.getElementById(id) || {}).value || '';
  const row = {title: v('t-title').trim(), rec_id: v('t-rec') || null, account_id: v('t-account') || null, owner: v('t-owner').trim() || null,
    due: v('t-due'), priority: v('t-priority') || 'P2', notes: v('t-notes').trim() || null, done: false, created_at: new Date().toISOString(), label: 'Demo – not created in HubSpot'};
  if (!row.title || !isISO(row.due)) return showMsg('t-msg-missing');
  if (!NX.db) return showMsg('t-msg-off');
  const btn = document.getElementById('t-create'); if (btn) btn.disabled = true;
  try {
    await NX.db.collection(TASKS_PATH).add(row);
    showMsg('t-msg-ok');
    ['t-title', 't-notes'].forEach((id) => { const x = document.getElementById(id); if (x) x.value = ''; });
  } catch (err) { showMsg(err && (err.code === 'not_granted' || err.code === 'revoked') ? 't-msg-denied' : 't-msg-denied'); }
  if (btn) btn.disabled = false;
}));
(async function initTasks() {
  try {
    const db = window.claude && window.claude.use ? await window.claude.use('db') : null;
    if (!db) { NX.dbState = 'none'; dash.draw('tasks-list'); return; }
    NX.db = db;
    db.collection(TASKS_PATH).onSnapshot((snap) => {
      NX.tasks = snap.docs.map((d) => Object.assign({id: d.id}, d.data() || {}));
      NX.dbState = 'ok'; dash.draw('tasks-list');
    }, () => { NX.dbState = 'error'; dash.draw('tasks-list'); });
  } catch (e) { NX.dbState = 'none'; dash.draw('tasks-list'); }
})();

/* ================= ACCOUNT PAGE ================= */
function acctRow() { return (rows('accounts') || []).find((a) => a.account_id === NX.account) || {}; }
draw('acct-head', (el) => {
  if (NX.page !== 'account') return el.replaceChildren();
  if (placeholder(el, ['accounts', 'pipeline'])) return;
  const a = acctRow(), p = (rows('pipeline') || []).find((x) => x.account_id === a.account_id) || {};
  el.replaceChildren(h('div', {class: 'nx-accthead'},
    h('div', null, h('span', {class: 'nx-eyebrow'}, 'Account · ' + a.tier), h('h1', null, a.account),
      h('div', {class: 'nx-chips', style: 'margin-top:10px'}, h('span', {class: 'nx-chip person'}, a.industry), a.hq ? h('span', {class: 'nx-chip person'}, a.hq) : null,
        h('span', {class: 'nx-chip person'}, 'Owner: ' + a.owner), bandPill(a.priority_band))),
    h('div', {style: 'display:flex;gap:18px;align-items:center'},
      h('div', {class: 'nx-ring', tabindex: 0, 'data-tip': 'ABM score, demo scoring'}, ring(a.abm_score, 92), mark(h('span', {style: 'font-size:22px'}, String(a.abm_score)), 'accounts', 'abm_score', 'account_id=' + enc(a.account_id))),
      h('div', null, h('div', {style: 'font-size:22px;color:var(--blue)'}, fmtMoney(p.total) || '$0'), h('div', {class: 'nx-small'}, 'Open pipeline (demo)')))));
});
draw('acct-recs', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['recommendations'])) return;
  const l = sortRecs((rows('recommendations') || []).filter((r) => r.account_id === NX.account && !isHidden(r)));
  el.replaceChildren(...(l.length ? l.map(recCard) : [empty('No open recommendations.')]));
});
draw('acct-people', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['people'])) return;
  const p = (rows('people') || []).filter((x) => x.account_id === NX.account).sort((a, b) => (b.relevance_score || (a.relevance_level === 'HIGH' ? 80 : 50)) - (a.relevance_score || (b.relevance_level === 'HIGH' ? 80 : 50)));
  el.replaceChildren(...(p.length ? p.map((x) => h('span', {class: 'nx-chip person' + ((x.relevance_score || 0) >= 85 || x.relevance_level === 'HIGH' ? ' hi' : '') + (x.is_gap ? ' gap' : ''),
    'data-tip': [x.department, x.seniority, x.buying_role, x.is_gap ? 'To identify' : x.crm_status].filter(Boolean).join(' · ')}, short(x.persona) + (x.is_gap ? ' ?' : ''))) : [empty('No personas yet.')]));
});
draw('acct-intent', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['intent_history', 'engagement_summary'])) return;
  const d = (rows('intent_history') || []).filter((x) => x.account_id === NX.account), sum = (rows('engagement_summary') || []).find((x) => x.account_id === NX.account) || {};
  const head = h('div', {style: 'display:flex;gap:8px;align-items:baseline'}, mark(h('span', {style: 'font-size:30px;color:var(--blue)'}, String(sum.intent_score ?? '')), 'engagement_summary', 'intent_score', 'account_id=' + enc(NX.account)), h('span', {class: 'nx-small'}, 'intent score (demo)'));
  if (d.length < 2) return el.replaceChildren(head, h('p', {class: 'nx-small', style: 'margin-top:8px'}, 'Weekly trend appears once Recotap is connected.'));
  const W = 320, H = 90, x = (i) => 6 + i * (W - 12) / (d.length - 1), y = (v) => H - 6 - (v / 100) * (H - 12);
  const path = d.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.score).toFixed(1)).join(' ');
  const svg = s('svg', {viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': 'Weekly intent from ' + d[0].score + ' to ' + d[d.length - 1].score},
    s('path', {d: path + ` L ${x(d.length - 1)} ${H} L ${x(0)} ${H} Z`, fill: '#E6F0FF'}), s('path', {d: path, fill: 'none', stroke: '#0066FF', 'stroke-width': 2.5}),
    s('circle', {cx: x(d.length - 1), cy: y(d[d.length - 1].score), r: 4, fill: '#0066FF'}));
  el.replaceChildren(head, h('div', {class: 'nx-spark', style: 'margin-top:8px'}, svg), h('p', {class: 'nx-small'}, fmtDate(d[0].week) + ' to ' + fmtDate(d[d.length - 1].week)));
});
draw('acct-engage', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['page_categories', 'engagement_summary'])) return;
  const c = (rows('page_categories') || []).filter((x) => x.account_id === NX.account), sum = (rows('engagement_summary') || []).find((x) => x.account_id === NX.account) || {};
  if (!c.length) return el.replaceChildren(h('p', {class: 'nx-small'}, 'No website engagement yet.'));
  const max = Math.max(...c.map((x) => x.views));
  el.replaceChildren(
    h('div', {style: 'display:flex;gap:8px;align-items:baseline;margin-bottom:10px'}, mark(h('span', {style: 'font-size:30px;color:var(--blue)'}, String(sum.visits ?? '')), 'engagement_summary', 'visits', 'account_id=' + enc(NX.account)), h('span', {class: 'nx-small'}, 'site visits (demo)')),
    h('div', {class: 'nx-bars'}, c.slice(0, 5).map((x) => h('div', {class: 'nx-bar'}, h('span', null, x.category), h('div', {class: 'tr'}, h('div', {class: 'fl', style: 'width:' + (x.views / max * 100) + '%'})),
      mark(h('b', {style: 'font-weight:500;text-align:right'}, String(x.views)), 'page_categories', 'views', 'row_id=' + enc(x.row_id))))));
});
const STAGE_COLOR = {Discovery: '#7FB2FF', Qualification: '#4D94FF', 'Solution Design': '#1A75FF', Proposal: '#0066FF', Negotiation: '#0047B3', 'Closed Lost': '#C62848', 'Closed Won': '#00784F'};
draw('acct-pipe', (el) => {
  if (NX.page !== 'account') return;
  if (placeholder(el, ['opportunities'])) return;
  const o = (rows('opportunities') || []).filter((x) => x.account_id === NX.account);
  if (!o.length) return el.replaceChildren(h('p', {class: 'nx-small'}, 'No opportunities yet (demo CRM).'));
  const total = o.reduce((a, b) => a + (b.amount || 0), 0) || 1;
  el.replaceChildren(
    h('div', {class: 'nx-pipe', role: 'img', 'aria-label': 'Pipeline by stage'}, o.map((x) => h('div', {style: 'flex:' + Math.max(0.08, (x.amount || 0) / total) + ';background:' + (STAGE_COLOR[x.stage] || '#9E9E9E'), 'data-tip': x.opportunity + ' · ' + fmtMoney(x.amount)}, x.stage))),
    h('ul', {class: 'nx-mini', style: 'margin-top:12px'}, o.map((x) => h('li', null, h('span', {class: 'nx-ico', style: 'background:' + (STAGE_COLOR[x.stage] || '#9E9E9E')}, ''),
      h('span', {class: 't'}, x.opportunity), h('span', {class: 'nx-small', style: 'margin-left:auto;white-space:nowrap'}, x.stage + ' · ' + fmtMoney(x.amount))))),
    h('p', {class: 'nx-small', style: 'margin-top:8px'}, 'Zoho demo data'));
});

/* ================= HOW IT WORKS ================= */
draw('how-data', (el) => {
  if (placeholder(el, ['data_policy'])) return;
  const names = {bitscale: 'BitScale', recotap: 'Recotap', zoho: 'Zoho', ai: 'Public research', people: 'People', technology: 'Technology', hubspot: 'HubSpot'};
  el.replaceChildren(h('ul', {class: 'nx-mini'}, (rows('data_policy') || []).map((x) => h('li', {style: 'align-items:flex-start'}, h('b', {style: 'font-weight:500;flex:none;width:120px'}, names[x.key] || x.key), h('span', {class: 'nx-small'}, x.text)))));
});

/* ================= LISTENERS + START ================= */
document.querySelectorAll('#show-dismissed').forEach((c) => c.addEventListener('change', () => { NX.showDismissed = c.checked; redrawAll(); }));
document.querySelectorAll('#reset-demo').forEach((b) => b.addEventListener('click', () => { NX.local = {status: {}}; try { localStorage.removeItem(LS_KEY); } catch (e) {} NX.toast = null; redrawAll(); }));
route((location.hash || '#home').replace('#', '') || 'home');
