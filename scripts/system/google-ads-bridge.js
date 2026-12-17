/**
 * PawCraft: the Google Ads bridge.
 *
 * This is a Google Ads script: it runs inside the Google Ads account (Tools > Bulk
 * actions > Scripts), on Google's servers, every hour. It is the only way the agents
 * reach the account, and it only ever touches ONE campaign (CONFIG.CAMPAIGN).
 *
 * Each run:
 *   1. asks the site what to read, and which changes the SEA agent queued;
 *   2. applies those changes (never in Preview), inside the limits below;
 *   3. runs the read queries and posts everything back to the site.
 *
 * The limits in CONFIG are the owner's: no agent can edit this file, so the daily
 * budget can never go above MAX_DAILY_BUDGET unless you change the number here.
 *
 * To install: `node scripts/system/ads-bridge-install.mjs` writes your own copy of
 * this file with the token filled in. Paste that copy in a new script, authorize it,
 * run "Preview" once (it reads and reports, and changes nothing), then schedule it
 * hourly. Never commit or share the copy that holds the token.
 */
var CONFIG = {
  ENDPOINT: 'https://www.pawcraftplan.com/api/system/ads-bridge',
  TOKEN: 'PASTE_TOKEN_HERE',
  // The only campaign this script reads and changes
  CAMPAIGN: 'BOFU',
  // Ceiling of the daily budget, in the account's currency. Only you change it, here.
  MAX_DAILY_BUDGET: 30,
  // Highest bid or bid limit that can be set
  MAX_CPC: 4,
  // false = read only: the script reports and applies nothing
  APPLY_CHANGES: true
};

var VERSION = '1.0';
var MAX_ROWS = 3000;
var MAX_OPS = 40;

// Google Ads calls main() by itself at each run
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function main() {
  var preview = AdsApp.getExecutionInfo().isPreview();
  var plan = fetchPlan();
  if (plan.campaign !== CONFIG.CAMPAIGN) {
    throw new Error('The site expects the campaign "' + plan.campaign + '" and this script is set to "' + CONFIG.CAMPAIGN + '".');
  }

  var applied = [];
  var ops = (plan.ops || []).slice(0, MAX_OPS);
  for (var i = 0; i < ops.length; i++) {
    var op = ops[i];
    // A read is harmless anywhere; a change waits for a real run
    if (op.op !== 'query' && (preview || !CONFIG.APPLY_CHANGES)) continue;
    try {
      applied.push(applyOp(op));
    } catch (err) {
      applied.push({ id: op.id, ok: false, message: String(err && err.message ? err.message : err) });
    }
    Logger.log(op.op + ' ' + op.id + ': ' + JSON.stringify(applied[applied.length - 1]).slice(0, 300));
  }

  var results = {};
  var queries = plan.queries || [];
  for (var q = 0; q < queries.length; q++) {
    results[queries[q].name] = runQuery(queries[q].query);
  }

  var account = AdsApp.currentAccount();
  var response = UrlFetchApp.fetch(CONFIG.ENDPOINT, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + CONFIG.TOKEN },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      scriptVersion: VERSION,
      ranAt: new Date().toISOString(),
      preview: preview,
      maxDailyBudget: CONFIG.MAX_DAILY_BUDGET,
      account: {
        id: account.getCustomerId(),
        name: account.getName(),
        currency: account.getCurrencyCode(),
        timeZone: account.getTimeZone()
      },
      results: results,
      applied: applied
    })
  });
  Logger.log('Report sent: ' + response.getResponseCode() + ' ' + response.getContentText().slice(0, 300));
  if (response.getResponseCode() !== 200) {
    throw new Error('The site refused the report: ' + response.getResponseCode() + ' ' + response.getContentText().slice(0, 300));
  }
}

function fetchPlan() {
  var response = UrlFetchApp.fetch(CONFIG.ENDPOINT, {
    method: 'get',
    headers: { Authorization: 'Bearer ' + CONFIG.TOKEN },
    muteHttpExceptions: true
  });
  if (response.getResponseCode() !== 200) {
    throw new Error('The site did not give a plan: ' + response.getResponseCode() + ' ' + response.getContentText().slice(0, 300));
  }
  return JSON.parse(response.getContentText());
}

// ── Reading ─────────────────────────────────────────────────────────────────

// 'metrics.cost_micros' -> the value in a row, whichever case the row uses
function pick(row, path) {
  var node = row;
  var parts = path.split('.');
  for (var i = 0; i < parts.length; i++) {
    if (node === null || node === undefined) return null;
    var camel = parts[i].replace(/_([a-z0-9])/g, function (_, c) { return c.toUpperCase(); });
    node = node[camel] !== undefined ? node[camel] : node[parts[i]];
  }
  return node === undefined ? null : node;
}

function runQuery(query) {
  try {
    var select = /^\s*SELECT\s+([\s\S]+?)\s+FROM\s/i.exec(query);
    if (!select) return { error: 'not a SELECT … FROM query' };
    var fields = select[1].split(',').map(function (f) { return f.trim(); });
    var rows = [];
    var truncated = false;
    var iterator = AdsApp.search(query);
    while (iterator.hasNext()) {
      if (rows.length >= MAX_ROWS) { truncated = true; break; }
      var row = iterator.next();
      rows.push(fields.map(function (f) { return pick(row, f); }));
    }
    return truncated ? { fields: fields, rows: rows, truncated: true } : { fields: fields, rows: rows };
  } catch (err) {
    return { error: String(err && err.message ? err.message : err).slice(0, 500) };
  }
}

// ── Changing ────────────────────────────────────────────────────────────────

function theCampaign() {
  var found = AdsApp.campaigns().withCondition("campaign.name = '" + CONFIG.CAMPAIGN + "'").get();
  if (!found.hasNext()) throw new Error('Campaign "' + CONFIG.CAMPAIGN + '" not found');
  return found.next();
}

function adGroupNamed(campaign, name) {
  var groups = campaign.adGroups().get();
  while (groups.hasNext()) {
    var group = groups.next();
    if (group.getName() === name) return group;
  }
  throw new Error('No ad group "' + name + '" in ' + CONFIG.CAMPAIGN);
}

// "[dog training]" / '"dog training"' / "dog training" -> the bare words
function bare(text) {
  return String(text).replace(/^[\[\"+]+|[\]\"]+$/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function formatted(text, match) {
  if (!/^[a-z0-9À-ɏ '&.+#\/-]+$/i.test(text)) throw new Error('Keyword refused: "' + text + '"');
  if (match === 'EXACT') return '[' + text + ']';
  if (match === 'PHRASE') return '"' + text + '"';
  if (match === 'BROAD') return text;
  throw new Error('Unknown match type ' + match);
}

function findIn(iterator, text, match) {
  while (iterator.hasNext()) {
    var item = iterator.next();
    if (bare(item.getText()) === bare(text) && String(item.getMatchType()).toUpperCase() === match) return item;
  }
  return null;
}

function cpcOf(value) {
  var cpc = Number(value);
  if (!(cpc > 0) || cpc > CONFIG.MAX_CPC) throw new Error('Bid ' + value + ' is outside 0 to ' + CONFIG.MAX_CPC);
  return cpc;
}

function built(operation, what) {
  if (!operation.isSuccessful()) throw new Error(what + ' refused: ' + operation.getErrors().join('; '));
  return { ok: true, message: what + ' created' };
}

function pinned(lines, prefix, maxPin) {
  return lines.map(function (line) {
    if (typeof line === 'string') return line;
    if (!line.pin) return line.text;
    if (line.pin < 1 || line.pin > maxPin) throw new Error('Pin ' + line.pin + ' does not exist for ' + prefix);
    return { text: line.text, pinning: prefix + '_' + line.pin };
  });
}

function applyOp(op) {
  var p = op.params || {};
  var done = function (message) { return { id: op.id, ok: true, message: message }; };

  if (op.op === 'query') {
    var result = runQuery(p.query);
    return result.error ? { id: op.id, ok: false, message: result.error } : { id: op.id, ok: true, message: result.rows.length + ' rows', result: result };
  }

  var campaign = theCampaign();
  var keyword, negative, group, outcome;

  switch (op.op) {
    case 'add_negative':
      (p.level === 'ad_group' ? adGroupNamed(campaign, p.ad_group) : campaign).createNegativeKeyword(formatted(p.text, p.match));
      return done('negative added');

    case 'remove_negative':
      negative = findIn((p.level === 'ad_group' ? adGroupNamed(campaign, p.ad_group) : campaign).negativeKeywords().get(), p.text, p.match);
      if (!negative) throw new Error('No such negative');
      negative.remove();
      return done('negative removed');

    case 'add_keyword':
      group = adGroupNamed(campaign, p.ad_group);
      if (findIn(group.keywords().get(), p.text, p.match)) throw new Error('This keyword already exists in the ad group');
      var keywordBuilder = group.newKeywordBuilder().withText(formatted(p.text, p.match));
      if (p.cpc !== undefined) keywordBuilder = keywordBuilder.withCpc(cpcOf(p.cpc));
      outcome = built(keywordBuilder.build(), 'keyword');
      return done(outcome.message);

    case 'pause_keyword':
    case 'enable_keyword':
    case 'remove_keyword':
    case 'set_keyword_cpc':
      keyword = findIn(adGroupNamed(campaign, p.ad_group).keywords().get(), p.text, p.match);
      if (!keyword) throw new Error('No such keyword in the ad group');
      if (op.op === 'pause_keyword') keyword.pause();
      if (op.op === 'enable_keyword') keyword.enable();
      if (op.op === 'remove_keyword') keyword.remove();
      if (op.op === 'set_keyword_cpc') keyword.bidding().setCpc(cpcOf(p.cpc));
      return done(op.op + ' done');

    case 'create_ad_group':
      var groups = campaign.adGroups().get();
      while (groups.hasNext()) if (groups.next().getName() === p.name) throw new Error('An ad group with this name already exists');
      var groupBuilder = campaign.newAdGroupBuilder().withName(p.name);
      if (p.cpc !== undefined) groupBuilder = groupBuilder.withCpc(cpcOf(p.cpc));
      outcome = built(groupBuilder.build(), 'ad group');
      return done(outcome.message);

    case 'pause_ad_group':
      adGroupNamed(campaign, p.ad_group).pause();
      return done('ad group paused');

    case 'enable_ad_group':
      adGroupNamed(campaign, p.ad_group).enable();
      return done('ad group enabled');

    case 'set_ad_group_cpc':
      adGroupNamed(campaign, p.ad_group).bidding().setCpc(cpcOf(p.cpc));
      return done('ad group bid set');

    case 'create_rsa':
      if (String(p.final_url).indexOf('https://www.pawcraftplan.com/') !== 0) throw new Error('The ad must land on www.pawcraftplan.com');
      var adBuilder = adGroupNamed(campaign, p.ad_group)
        .newAd()
        .responsiveSearchAdBuilder()
        .withHeadlines(pinned(p.headlines, 'HEADLINE', 3))
        .withDescriptions(pinned(p.descriptions, 'DESCRIPTION', 2))
        .withFinalUrl(p.final_url);
      if (p.path1) adBuilder = adBuilder.withPath1(p.path1);
      if (p.path2) adBuilder = adBuilder.withPath2(p.path2);
      outcome = built(adBuilder.build(), 'ad');
      return done(outcome.message);

    case 'pause_ad':
    case 'enable_ad':
    case 'remove_ad':
      var ads = campaign.ads().get();
      while (ads.hasNext()) {
        var ad = ads.next();
        if (String(ad.getId()) !== String(p.ad_id)) continue;
        if (op.op === 'pause_ad') ad.pause();
        if (op.op === 'enable_ad') ad.enable();
        if (op.op === 'remove_ad') ad.remove();
        return done(op.op + ' done');
      }
      throw new Error('No ad ' + p.ad_id + ' in ' + CONFIG.CAMPAIGN);

    case 'set_budget':
      var amount = Number(p.amount);
      if (!(amount >= 1) || amount > CONFIG.MAX_DAILY_BUDGET) {
        throw new Error('Budget ' + p.amount + ' refused: the ceiling written in the script is ' + CONFIG.MAX_DAILY_BUDGET);
      }
      var budget = campaign.getBudget();
      if (budget.isExplicitlyShared()) throw new Error('The budget is shared with other campaigns: not changed');
      var before = budget.getAmount();
      budget.setAmount(amount);
      return done('budget ' + before + ' -> ' + amount);

    case 'set_max_cpc':
      campaign.bidding().setCpcBidCeiling(cpcOf(p.amount));
      return done('max CPC limit set to ' + p.amount);

    case 'set_bidding':
      if (p.strategy === 'MAXIMIZE_CLICKS') {
        campaign.bidding().setStrategy('TARGET_SPEND', { cpcBidCeiling: cpcOf(p.max_cpc) });
      } else if (p.strategy === 'MANUAL_CPC') {
        campaign.bidding().setStrategy('MANUAL_CPC');
      } else if (p.strategy === 'MAXIMIZE_CONVERSIONS') {
        campaign.bidding().setStrategy('MAXIMIZE_CONVERSIONS');
      } else if (p.strategy === 'TARGET_CPA') {
        var target = Number(p.target_cpa);
        if (!(target >= 5) || target > 60) throw new Error('Target CPA ' + p.target_cpa + ' is outside 5 to 60');
        // A target CPA is Maximize conversions with a target
        campaign.bidding().setStrategy('MAXIMIZE_CONVERSIONS');
        campaign.bidding().setTargetCpa(target);
      } else {
        throw new Error('Unknown strategy ' + p.strategy);
      }
      return done('bidding set to ' + p.strategy);

    case 'pause_campaign':
      campaign.pause();
      return done('campaign paused');

    case 'enable_campaign':
      if (campaign.getBudget().getAmount() > CONFIG.MAX_DAILY_BUDGET) {
        throw new Error('The budget is above the ceiling written in the script: not switched on');
      }
      campaign.enable();
      return done('campaign enabled');

    default:
      throw new Error('Unknown operation ' + op.op);
  }
}
