/* 简繁小译 · 后台服务worker：安装时写入默认配置 */

const DEFAULTS = {
  ui: { skin: 'b', theme: 'auto', lang: 'zh-Hans', fontSize: 14 },
  tr: { target: 'cn', autoConvert: true, autoCopy: true, blacklist: '' },
  page: {
    allDefault: 'off', siteRules: {}, skipCode: true,
  },
};

/* 安装/更新时：仅在没有配置时写入默认值（不覆盖用户已有设置） */
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(null, (stored) => {
    const needs = !stored || !stored.ui || !stored.tr || !stored.page;
    if (needs) {
      const patch = {};
      if (!stored || !stored.ui) patch.ui = DEFAULTS.ui;
      if (!stored || !stored.tr) patch.tr = DEFAULTS.tr;
      if (!stored || !stored.page) patch.page = DEFAULTS.page;
      chrome.storage.sync.set(patch);
    }
  });
});
