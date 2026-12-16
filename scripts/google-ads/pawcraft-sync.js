/**
 * PawCraft sync — a Google Ads script (it runs inside Google Ads, not in this repo).
 *
 * Every hour it does two things:
 *   1. sends what each campaign cost over the last few days to PawCraft
 *      (POST /api/ads/sync), which is what the admin report's profit figures use;
 *   2. does what PawCraft answers: `run` (leave the ads alone, and switch back on
 *      any campaign this script paused earlier) or `pause` (pause every enabled
 *      campaign and label it, so only those are switched back on later).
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
  };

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

  const answer = JSON.parse(response.getContentText());
  console.log('Sent ' + payload.rows.length + ' rows. PawCraft says: ' + answer.action +
    (answer.note ? ' (' + answer.note + ')' : ''));

  if (answer.action === 'pause') {
    console.log('Pausing. ' + (answer.reasons || []).join(' '));
    pauseEnabledCampaigns();
  } else if (answer.action === 'run') {
    resumeLabelledCampaigns();
  }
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
  return campaign.labels().withCondition('label.name = "' + PAUSE_LABEL + '"').get().hasNext();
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
