// YouTube embeds require an HTTP Referer header, but Chrome deliberately omits
// Referer for sub-frame requests initiated from chrome-extension:// pages.
// That surfaces as player error 153 (embedder.identity.missing.referrer).
// Workaround: declarativeNetRequest sets a Referer for this extension's YouTube
// iframe loads. (Confirmed approach: chromium-extensions "Embed YouTube error 153".)
const RULE_ID = 1;

const installRule = async () => {
  try {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [RULE_ID],
      addRules: [
        {
          id: RULE_ID,
          priority: 1,
          condition: {
            initiatorDomains: [chrome.runtime.id],
            requestDomains: ['youtube.com', 'www.youtube.com'],
            resourceTypes: ['sub_frame'],
          },
          action: {
            type: 'modifyHeaders',
            requestHeaders: [
              { header: 'referer', operation: 'set', value: chrome.runtime.id },
            ],
          },
        },
      ],
    });
  } catch (error) {
    console.error('Canvas: failed to install YouTube referer rule:', error);
  }
};

chrome.runtime.onInstalled.addListener(installRule);
chrome.runtime.onStartup?.addListener?.(installRule);
// Service-worker cold start: dynamic rules persist, re-adding is idempotent.
installRule();
