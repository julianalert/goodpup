/**
 * PawCraft sync — a Google Ads script (it runs inside Google Ads, not in this repo).
 *
 * Every hour it does three things:
 *   1. sends what each campaign cost over the last few days to PawCraft
 *      (POST /api/ads/sync), which is what the admin report's profit figures use,
 *      along with the last 30 days of search terms and keywords the agents read;
 *   2. does what PawCraft answers: `run` (leave the ads alone, and switch back on
 *      any campaign this script paused earlier) or `pause` (pause every enabled
 *      campaign and label it, so only those are switched back on later);
 *   3. applies the changes the agents have queued (negative keywords, pausing a
 *      keyword or a campaign, and, once approved on /admin/today, budgets and
 *      re-enabling), then reports what became of each.
 *
 * The decision to pause is made on the server (lib/ad-guard.ts): a day's spend at
 * twice the daily budget, the stop-loss reached with no order, or plans failing.
 * After a pause, nothing restarts until "Resume ads" is pressed on /admin.
 *
 * If PawCraft cannot be reached, the script changes nothing and reports the run
 * as failed, which Google Ads shows in the script's history.
 *
 * INSTALL (once)
 *   1. In Vercel, add the environment variable ADS_SYNC_SECRET (a long random
 *      string) and redeploy.
 *   2. Google Ads > Tools > Bulk actions > Scripts > "+" > New script.
 *      Paste this whole file. Put the same secret in SECRET below.
 *   3. Authorize, press Preview once (a preview sends the numbers but pauses
 *      nothing), check the log, then Save and set Frequency to Hourly.
 */

const ENDPOINT = 'https://www.pawcraftplan.com/api/ads/sync';
const SECRET = 'PASTE_THE_ADS_SYNC_SECRET_HERE';

// Days of history sent on every run. More than one, so a missed run or a late
// correction by Google is caught up on the next one.
const DAYS_BACK = 3;

// Campaigns paused by this script carry this label. Only they are re-enabled.
const PAUSE_LABEL = 'paused-by-pawcraft';

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Google Ads calls main() itself
function main() {
  const account = AdsApp.currentAccount();
  const timeZone = account.getTimeZone();
  const today = Utilities.formatDate(new Date(), timeZone, 'yyyy-MM-dd');
  const from = Utilities.formatDate(new Date(Date.now() - DAYS_BACK * 24 * 60 * 60 * 1000), timeZone, 'yyyy-MM-dd');

  // Created ahead of time: a label made and applied in the same run is not reliable
  ensureLabel();

  const payload = {
    today: today,
    currency: account.getCurrencyCode(),
    timezone: timeZone,
    budgetTotalMicros: enabledBudgetMicros(),
    rows: spendRows(from, today),
    searchTerms: searchTermRows(),
    keywords: keywordRows(),
  };

  const answer = post(payload);
  console.log('Sent ' + payload.rows.length + ' rows. PawCraft says: ' + answer.action +
    (answer.note ? ' (' + answer.note + ')' : ''));

  if (answer.action === 'pause') {
    console.log('Pausing. ' + (answer.reasons || []).join(' '));
    pauseEnabledCampaigns();
  } else if (answer.action === 'run') {
    resumeLabelledCampaigns();
    const results = applyCommands(answer.commands || []);
    if (results.length > 0) post({ results: results });
  }
}

function post(payload) {
  const response = UrlFetchApp.fetch(ENDPOINT, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + SECRET },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });

  const code = response.getResponseCode();
  if (code !== 200) {
    throw new Error('PawCraft answered ' + code + ': ' + response.getContentText().slice(0, 300));
  }
  return JSON.parse(response.getContentText());
}

/** What people typed before clicking, last 30 days, the 1,000 costliest */
function searchTermRows() {
  const query =
    'SELECT search_term_view.search_term, campaign.id, campaign.name, ad_group.id, ad_group.name, ' +
    'metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions ' +
    'FROM search_term_view WHERE segments.date DURING LAST_30_DAYS ' +
    'ORDER BY metrics.cost_micros DESC LIMIT 1000';

  const rows = [];
  for (const row of AdsApp.search(query)) {
    rows.push({
      term: row.searchTermView.searchTerm,
      campaignId: String(row.campaign.id),
      campaignName: row.campaign.name,
      adGroupId: String(row.adGroup.id),
      adGroupName: row.adGroup.name,
      costMicros: Number(row.metrics.costMicros || 0),
      clicks: Number(row.metrics.clicks || 0),
      impressions: Number(row.metrics.impressions || 0),
      conversions: Number(row.metrics.conversions || 0),
    });
  }
  return rows;
}

/** Every keyword that is not removed, with what it did over the last 30 days */
function keywordRows() {
  const query =
    'SELECT ad_group_criterion.criterion_id, ad_group_criterion.keyword.text, ' +
    'ad_group_criterion.keyword.match_type, ad_group_criterion.status, ' +
    'ad_group.id, ad_group.name, campaign.id, campaign.name, ' +
    'metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions ' +
    'FROM keyword_view WHERE segments.date DURING LAST_30_DAYS ' +
    "AND ad_group_criterion.status != 'REMOVED' " +
    'ORDER BY metrics.cost_micros DESC LIMIT 1000';

  const rows = [];
  for (const row of AdsApp.search(query)) {
    const criterion = row.adGroupCriterion;
    rows.push({
      keywordId: String(criterion.criterionId),
      text: criterion.keyword.text,
      matchType: criterion.keyword.matchType,
      status: criterion.status,
      adGroupId: String(row.adGroup.id),
      adGroupName: row.adGroup.name,
      campaignId: String(row.campaign.id),
      campaignName: row.campaign.name,
      costMicros: Number(row.metrics.costMicros || 0),
      clicks: Number(row.metrics.clicks || 0),
      impressions: Number(row.metrics.impressions || 0),
      conversions: Number(row.metrics.conversions || 0),
    });
  }
  return rows;
}

/** Applies each queued change and says what became of it. One failure does not stop the rest. */
function applyCommands(commands) {
  const results = [];
  for (const command of commands) {
    try {
      results.push({ id: command.id, ok: true, message: applyCommand(command.kind, command.params || {}) });
    } catch (e) {
      results.push({ id: command.id, ok: false, message: String(e).slice(0, 400) });
    }
  }
  if (results.length > 0) console.log('Commands applied: ' + JSON.stringify(results));
  return results;
}

function applyCommand(kind, params) {
  if (kind === 'add_negative_keyword') {
    const text =
      params.matchType === 'EXACT' ? '[' + params.text + ']' :
      params.matchType === 'BROAD' ? params.text : '"' + params.text + '"';
    findCampaign(params.campaignId).createNegativeKeyword(text);
    return 'Negative keyword added: ' + text;
  }
  if (kind === 'pause_keyword' || kind === 'enable_keyword') {
    const keywords = AdsApp.keywords().withIds([[Number(params.adGroupId), Number(params.keywordId)]]).get();
    if (!keywords.hasNext()) throw new Error('Keyword not found');
    const keyword = keywords.next();
    if (kind === 'pause_keyword') keyword.pause(); else keyword.enable();
    return (kind === 'pause_keyword' ? 'Paused' : 'Enabled') + ' keyword: ' + keyword.getText();
  }
  if (kind === 'pause_campaign') {
    const campaign = findCampaign(params.campaignId);
    campaign.pause();
    return 'Paused campaign: ' + campaign.getName();
  }
  if (kind === 'enable_campaign') {
    const campaign = findCampaign(params.campaignId);
    campaign.enable();
    return 'Enabled campaign: ' + campaign.getName();
  }
  if (kind === 'set_campaign_budget') {
    const campaign = findCampaign(params.campaignId);
    campaign.getBudget().setAmount(Number(params.amount));
    return 'Daily budget of ' + campaign.getName() + ' set to ' + params.amount;
  }
  throw new Error('Unknown command: ' + kind);
}

function findCampaign(campaignId) {
  for (const selector of campaignSelectors()) {
    const found = selector.withIds([Number(campaignId)]).get();
    if (found.hasNext()) return found.next();
  }
  throw new Error('Campaign not found: ' + campaignId);
}

/** One row per campaign and day that had any activity */
function spendRows(from, to) {
  const query =
    'SELECT campaign.id, campaign.name, campaign.status, segments.date, ' +
    'metrics.cost_micros, metrics.clicks, metrics.impressions, ' +
    'metrics.conversions, metrics.conversions_value ' +
    'FROM campaign ' +
    "WHERE segments.date BETWEEN '" + from + "' AND '" + to + "'";

  const rows = [];
  for (const row of AdsApp.search(query)) {
    rows.push({
      day: row.segments.date,
      campaignId: String(row.campaign.id),
      campaignName: row.campaign.name,
      status: row.campaign.status,
      costMicros: Number(row.metrics.costMicros || 0),
      clicks: Number(row.metrics.clicks || 0),
      impressions: Number(row.metrics.impressions || 0),
      conversions: Number(row.metrics.conversions || 0),
      conversionsValue: Number(row.metrics.conversionsValue || 0),
    });
  }
  return rows;
}

/** Daily budgets of the enabled campaigns, added up (a shared budget counts once) */
function enabledBudgetMicros() {
  const query =
    'SELECT campaign.id, campaign_budget.resource_name, campaign_budget.amount_micros ' +
    "FROM campaign WHERE campaign.status = 'ENABLED'";

  const seen = {};
  let total = 0;
  for (const row of AdsApp.search(query)) {
    const budget = row.campaignBudget;
    if (!budget || seen[budget.resourceName]) continue;
    seen[budget.resourceName] = true;
    total += Number(budget.amountMicros || 0);
  }
  return total;
}

/** Every kind of campaign this account type can hold; kinds the account lacks are skipped */
function campaignSelectors() {
  const kinds = ['campaigns', 'performanceMaxCampaigns', 'shoppingCampaigns', 'videoCampaigns'];
  const selectors = [];
  for (const kind of kinds) {
    if (typeof AdsApp[kind] === 'function') selectors.push(AdsApp[kind]());
  }
  return selectors;
}

function ensureLabel() {
  const existing = AdsApp.labels().withCondition('label.name = "' + PAUSE_LABEL + '"').get();
  if (!existing.hasNext()) {
    AdsApp.createLabel(PAUSE_LABEL, 'Paused by the PawCraft hard stops. Re-enabled when ads are resumed from /admin.');
  }
}

function hasPauseLabel(campaign) {
  try {
    return campaign.labels().withCondition('label.name = "' + PAUSE_LABEL + '"').get().hasNext();
  } catch {
    return false;
  }
}

function pauseEnabledCampaigns() {
  let paused = 0;
  for (const selector of campaignSelectors()) {
    const campaigns = selector.withCondition('campaign.status = ENABLED').get();
    for (const campaign of campaigns) {
      // Pause first: if the label cannot be applied, the campaign is still stopped
      campaign.pause();
      paused += 1;
      try {
        campaign.applyLabel(PAUSE_LABEL);
      } catch (e) {
        console.log('Paused "' + campaign.getName() + '" but could not label it. Re-enable it by hand later. ' + e);
      }
    }
  }
  console.log('Campaigns paused on this run: ' + paused);
}

function resumeLabelledCampaigns() {
  let resumed = 0;
  for (const selector of campaignSelectors()) {
    const campaigns = selector.withCondition('campaign.status = PAUSED').get();
    for (const campaign of campaigns) {
      if (!hasPauseLabel(campaign)) continue;
      campaign.enable();
      campaign.removeLabel(PAUSE_LABEL);
      resumed += 1;
    }
  }
  if (resumed > 0) console.log('Campaigns switched back on: ' + resumed);
}
