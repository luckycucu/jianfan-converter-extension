/* 简繁小译 · 弹窗逻辑（三视图 + i18n + 皮肤 + opencc 转换 + 设置持久化） */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

/* ---------- chrome API 存在性（纯 HTTP 预览时降级为演示模式） ---------- */
const CHROME = typeof chrome !== 'undefined' && !!(chrome.storage && chrome.storage.sync);

/* ---------- i18n ---------- */
const I18N = {
  'zh-Hans': {
    openPage: '翻译网页', openPageLive: '当前网页已开启翻译', settings: '设置', openWindow: '独立窗口打开',
    inPh: '输入',
    tgtCn: '简体', tgtTw: '繁体(台)', tgtHk: '繁体(港)',
    langNameCn: '简体中文', langNameTw: '繁体中文(台)', langNameHk: '繁体中文(港)',
    convert: '翻译', converting: '转换中…', failed: '转换失败',
    copy: '复制', copied: '已复制', clear: '清理',
    pageTitle: '翻译网页',
    pageMaster: '启用本页翻译', pageMasterHint: '默认不翻译网页；开启后自动转换本页文字',
    notOn: '未启用', onBadge: '已启用', inBlacklist: '黑名单中',
    siteHint: '打开上方开关，即可转换本页文字', siteHintOn: '本页文字已自动转换', siteHintOff: '此站点已暂停转换', siteHintBlack: '该站点在全局黑名单中，不转换',
    noSupport: '无法翻译', siteHintNoSupport: '浏览器内置页面（如 chrome://、edge://）暂不支持翻译',
    unsupported: '此页面无法翻译',
    dirTitle: '转换方向',
    skipCode: '代码与输入区保持原文',
    allSwitch: '开启全部站点默认翻译',
    settingsTitle: '设置',
    uiGroup: '界面设置', skinLabel: '皮肤', skinA: '雅印', skinB: '清简', skinC: '墨玉',
    themeLabel: '界面主题', thLight: '浅色', thDark: '深色', thAuto: '跟随主题',
    langLabel: '界面语言', langHans: '简体中文', langHant: '繁體中文',
    fsLabel: '界面字体大小',
    trGroup: '翻译设置', targetLabel: '默认转换语言',
    autoConvert: '自动翻译',
    autoCopy: '自动复制',
    blacklistLabel: '全局翻译黑名单', blacklistHint: '名单内网页不翻译，一行一个',
    blacklistPh: '例如：\nmail.example.com\ndocs.example.org',
    aboutGroup: '关于', appSub: '简体繁体离线互转 · 离线词库',
    author: '作者', authorVal: '（占位）作者名称',
    verLabel: '版本', depLabel: '依赖', repoLabel: '开源地址', repoVal: 'github.com/luckycucu/jianfan-converter-extension',
    rateLabel: '去商店评分',
  },
  'zh-Hant': {
    openPage: '翻譯網頁', openPageLive: '目前網頁已開啟翻譯', settings: '設定', openWindow: '獨立視窗開啟',
    inPh: '輸入',
    tgtCn: '簡體', tgtTw: '繁體(台)', tgtHk: '繁體(港)',
    langNameCn: '簡體中文', langNameTw: '繁體中文(台)', langNameHk: '繁體中文(港)',
    convert: '翻譯', converting: '轉換中…', failed: '轉換失敗',
    copy: '複製', copied: '已複製', clear: '清理',
    pageTitle: '翻譯網頁',
    pageMaster: '啟用本頁翻譯', pageMasterHint: '預設不翻譯網頁；開啟後自動轉換本頁文字',
    notOn: '未啟用', onBadge: '已啟用', inBlacklist: '黑名單中',
    siteHint: '打開上方開關，即可轉換本頁文字', siteHintOn: '本頁文字已自動轉換', siteHintOff: '此站點已暫停轉換', siteHintBlack: '該站點在全域黑名單中，不轉換',
    noSupport: '無法翻譯', siteHintNoSupport: '瀏覽器內建頁面（如 chrome://、edge://）暫不支援翻譯',
    unsupported: '此頁面無法翻譯',
    dirTitle: '轉換方向',
    skipCode: '程式碼與輸入區保持原文',
    allSwitch: '開啟全部站點預設翻譯',
    settingsTitle: '設定',
    uiGroup: '介面設定', skinLabel: '皮膚', skinA: '雅印', skinB: '清簡', skinC: '墨玉',
    themeLabel: '介面主題', thLight: '淺色', thDark: '深色', thAuto: '跟隨主題',
    langLabel: '介面語言', langHans: '简体中文', langHant: '繁體中文',
    fsLabel: '介面字型大小',
    trGroup: '翻譯設定', targetLabel: '預設轉換語言',
    autoConvert: '自動翻譯',
    autoCopy: '自動複製',
    blacklistLabel: '全域翻譯黑名單', blacklistHint: '名單內網頁不翻譯，一行一個',
    blacklistPh: '例如：\nmail.example.com\ndocs.example.org',
    aboutGroup: '關於', appSub: '簡體繁體離線互轉 · 離線詞庫',
    author: '作者', authorVal: '（佔位）作者名稱',
    verLabel: '版本', depLabel: '依賴', repoLabel: '開源地址', repoVal: 'github.com/luckycucu/jianfan-converter-extension',
    rateLabel: '去商店評分',
  },
  en: {
    openPage: 'Translate pages', openPageLive: 'Translation is on for this page', settings: 'Settings', openWindow: 'Open in window',
    inPh: 'Input',
    tgtCn: 'Simplified', tgtTw: 'Trad. (TW)', tgtHk: 'Trad. (HK)',
    langNameCn: 'Simplified', langNameTw: 'Trad. (TW)', langNameHk: 'Trad. (HK)',
    convert: 'Convert', converting: 'Converting…', failed: 'Failed',
    copy: 'Copy', copied: 'Copied', clear: 'Clear',
    pageTitle: 'Page translation',
    pageMaster: 'Enable this page', pageMasterHint: 'Off by default; once on, text on this page is converted',
    notOn: 'Not enabled', onBadge: 'Enabled', inBlacklist: 'Blacklisted',
    siteHint: 'Turn on the switch above to convert this page', siteHintOn: 'Text on this page is converted', siteHintOff: 'Conversion paused on this site', siteHintBlack: 'This site is on the global blacklist',
    noSupport: 'Not supported', siteHintNoSupport: 'Browser internal pages (e.g. chrome://, edge://) cannot be translated',
    unsupported: 'This page cannot be translated',
    dirTitle: 'Direction',
    skipCode: 'Keep code & input fields as-is',
    allSwitch: 'Translate all sites by default',
    settingsTitle: 'Settings',
    uiGroup: 'Interface', skinLabel: 'Skin', skinA: 'Seal (A)', skinB: 'Clean (B)', skinC: 'Jade (C)',
    themeLabel: 'Theme', thLight: 'Light', thDark: 'Dark', thAuto: 'Auto',
    langLabel: 'Language', langHans: '简体中文', langHant: '繁體中文',
    fsLabel: 'Font size',
    trGroup: 'Translation', targetLabel: 'Default target',
    autoConvert: 'Auto convert',
    autoCopy: 'Auto copy',
    blacklistLabel: 'Global blacklist', blacklistHint: 'Sites never translated, one per line',
    blacklistPh: 'e.g.\nmail.example.com\ndocs.example.org',
    aboutGroup: 'About', appSub: 'Offline Simplified ↔ Traditional conversion',
    author: 'Author', authorVal: '(placeholder) author',
    verLabel: 'Version', depLabel: 'Dependency', repoLabel: 'Source', repoVal: 'github.com/luckycucu/jianfan-converter-extension',
    rateLabel: 'Rate in store',
  },
};
let curLang = 'zh-Hans';
const t = (k) => (I18N[curLang] && I18N[curLang][k]) ?? I18N['zh-Hans'][k] ?? k;

function detectBrowserLang() {
  const l = (navigator.language || 'zh-CN').toLowerCase();
  if (l.startsWith('zh-tw') || l.startsWith('zh-hk') || l.startsWith('zh-hant') || l.startsWith('zh-mo')) return 'zh-Hant';
  if (l.startsWith('en')) return 'en';
  return 'zh-Hans';
}

function applyI18n() {
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $$('[data-i18n-title]').forEach((el) => {
    const s = t(el.dataset.i18nTitle);
    el.title = s; el.setAttribute('aria-label', s);
  });
  document.documentElement.lang = { 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW', en: 'en' }[curLang] || 'zh-CN';
}

/* ---------- 默认配置与存取 ---------- */
const DEFAULTS = {
  ui: { skin: 'b', theme: 'auto', lang: detectBrowserLang(), fontSize: 13 },
  tr: { target: 'cn', autoConvert: true, autoCopy: false, blacklist: '' },
  page: {
    allDefault: 'off', siteRules: {}, skipCode: true,
  },
};

function deepMerge(base, over) {
  for (const k of Object.keys(over || {})) {
    const v = over[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if (!base[k] || typeof base[k] !== 'object') base[k] = {};
      deepMerge(base[k], v);
    } else {
      base[k] = v;
    }
  }
  return base;
}

let cfg = structuredClone(DEFAULTS);

async function loadCfg() {
  if (!CHROME) return;
  const stored = await chrome.storage.sync.get(null);
  cfg = deepMerge(structuredClone(DEFAULTS), stored);
}

function saveCfg() {
  if (!CHROME) return;
  chrome.storage.sync.set({ ui: cfg.ui, tr: cfg.tr, page: cfg.page });
}

/* ---------- 皮肤 / 主题 / 字号 ---------- */
const mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function modeOf(theme) {
  return theme === 'auto' ? ((mqDark && mqDark.matches) ? 'dark' : 'light') : theme;
}

const params = new URLSearchParams(location.search); // ?skin=&theme= 仅用于预览调试
function applyUi() {
  const skin = params.get('skin') || cfg.ui.skin;
  const theme = params.get('theme') || cfg.ui.theme;
  document.body.dataset.skin = skin;
  document.body.dataset.theme = modeOf(theme);
  document.body.style.setProperty('--ui-fs', cfg.ui.fontSize + 'px');
  curLang = I18N[cfg.ui.lang] ? cfg.ui.lang : 'zh-Hans';
  applyI18n();
}
if (mqDark) mqDark.addEventListener('change', () => {
  if (cfg.ui.theme === 'auto') document.body.dataset.theme = modeOf('auto');
});

/* ---------- 分段选择控件 ---------- */
function initSeg(el, getVal, onPick) {
  const sync = () => {
    const v = String(getVal());
    [...el.querySelectorAll('button')].forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    [...el.querySelectorAll('button')].forEach((x) => x.classList.toggle('on', x === b));
    onPick(b.dataset.v);
    sync();
  });
  return sync;
}

/* ---------- opencc 转换 ---------- */
let openccMod = null;
const convCache = new Map();

async function ensureOpenCC() {
  if (!openccMod) openccMod = await import('../../lib/opencc-esm/full.js');
  return openccMod.default;
}

function getConv(from, to) {
  const key = from + '>' + to;
  if (!convCache.has(key)) {
    const OpenCC = openccMod.default;
    convCache.set(key, OpenCC.Converter({ from, to }));
  }
  return convCache.get(key);
}

/* ---------- 弹窗：转换 / 复制 / 清理 ---------- */
const inTxt = $('#inTxt'), outTxt = $('#outTxt'), btnGo = $('#btnGo');
const inPane = $('#inPane'), outCard = $('#outCard'), outLangName = $('#outLangName');
const LANG_NAME = { cn: 'langNameCn', tw: 'langNameTw', hk: 'langNameHk' };

/* 结果卡片：仅当已有转换结果时显示（默认隐藏） */
function syncOutView() {
  outCard.hidden = !(outTxt.value && outTxt.value.trim());
}

/* 按目标语言直接转换（不检测原文方向）：简体←t2s；繁台←s2twp；繁港←s2hkp */
function directPair(to) {
  return to === 'cn' ? ['t', 'cn'] : ['cn', to === 'tw' ? 'twp' : 'hkp'];
}

async function doConvert() {
  const text = inTxt.value;
  if (!text) { outTxt.value = ''; syncOutView(); return; }
  const to = cfg.tr.popupTarget ?? cfg.tr.target;
  const pair = directPair(to);
  btnGo.disabled = true;
  btnGo.classList.remove('err');
  btnGo.classList.add('busy');
  try {
    await ensureOpenCC();
    const conv = getConv(pair[0], pair[1]);
    outTxt.value = conv(text);
    if (cfg.tr.autoCopy && outTxt.value) {
      try { await navigator.clipboard.writeText(outTxt.value); } catch (e) { /* 忽略剪贴板失败 */ }
    }
  } catch (err) {
    console.error('[简繁小译] convert failed:', err);
    btnGo.disabled = false;
    btnGo.classList.remove('busy');
    btnGo.classList.add('err');
    setTimeout(() => btnGo.classList.remove('err'), 1200);
    return;
  }
  btnGo.disabled = false;
  btnGo.classList.remove('busy');
  outLangName.textContent = t(LANG_NAME[to] || 'langNameCn');
  syncOutView(); // 翻译完成后才显示结果卡片
}

$('#btnGo').addEventListener('click', doConvert);

$('#btnCopy').addEventListener('click', async () => {
  if (!outTxt.value) return;
  try { await navigator.clipboard.writeText(outTxt.value); } catch (e) { return; }
  const btn = $('#btnCopy');
  btn.classList.add('ok');
  setTimeout(() => btn.classList.remove('ok'), 1200);
});

$('#btnClear').addEventListener('click', () => {
  inTxt.value = ''; outTxt.value = '';
  inPane.classList.remove('has-text');
  syncOutView();
  inTxt.focus();
});

/* 自动翻译：粘贴或输入内容时，自动按当前目标语言转换（防抖；输入法组词期间不触发） */
let autoTimer = null;
let composing = false;
inTxt.addEventListener('compositionstart', () => { composing = true; });
inTxt.addEventListener('compositionend', () => { composing = false; scheduleAuto(); });
inTxt.addEventListener('input', () => {
  inPane.classList.toggle('has-text', !!inTxt.value);
  if (!inTxt.value) { outTxt.value = ''; syncOutView(); } // 输入被清空后同步隐藏结果
  scheduleAuto();
});
function scheduleAuto() {
  if (!cfg.tr.autoConvert) return;
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => {
    if (cfg.tr.autoConvert && !composing) doConvert();
  }, 300);
}

/* ---------- 视图切换 ---------- */
function showView(id) {
  $$('.view').forEach((v) => v.classList.toggle('on', v.id === id));
}
$('#btnOpenPage').addEventListener('click', () => { initPageView(); showView('viewPage'); });
$('#btnOpenPage2').addEventListener('click', () => { initPageView(); showView('viewPage'); });
$('#btnOpenSettings').addEventListener('click', () => { showView('viewSettings'); });
$('#btnOpenSettings2').addEventListener('click', () => { showView('viewSettings'); });
$('#btnBack1').addEventListener('click', () => { showView('viewPopup'); });
$('#btnBack2').addEventListener('click', () => { showView('viewPopup'); });

/* 独立窗口 */
if (params.get('window')) document.body.classList.add('win');

/* 独立窗口宽度自校正：部分系统在高缩放比下会把 windows.create 的宽度按物理像素
   解释，开出的窗口内容反而比主页窄。检测到该情况后按 devicePixelRatio 折算重设宽度，
   使窗口内容宽度与主页一致（窗口边框余量按 26px 计） */
const FRAME_W = 26;
function fitWinWidth() {
  if (!CHROME) return;
  const want = Math.round(parseFloat(getComputedStyle(document.body).width)) || 356;
  const dpr = window.devicePixelRatio || 1;
  const reqW = Number(params.get('w')) || 0;          // 创建时请求的宽度
  const outer = window.outerWidth || 0;
  // 实际外宽明显小于“请求值 / dpr” → create 把宽度当物理像素用了
  const physical = dpr > 1.02 && reqW > 0 && outer > 0 && outer < (reqW / dpr) * 1.1;
  if (window.innerWidth >= want && !physical) return; // 已够宽
  chrome.windows.getCurrent((w) => {
    if (chrome.runtime.lastError || !w) return;
    const width = physical
      ? Math.round((want + FRAME_W) * dpr)
      : Math.round(w.width + (want - window.innerWidth) + FRAME_W);
    chrome.windows.update(w.id, { width });
  });
}

/* 弹窗模式：视图限高锚定真实视口高（Chrome 弹窗上限 600px；高缩放比屏幕下
   实际可用高度可能更小）。固定 600 会让整个弹窗面板出现外层滚动条、下方内容不可达。
   h < 240 视为弹窗初次布局的无效值，忽略并保留 CSS 回退 600px，避免塌缩死循环 */
function fitPanelH() {
  if (document.body.classList.contains('win')) return;
  const h = window.innerHeight;
  if (h >= 240) document.body.style.setProperty('--panel-h', Math.min(600, h) + 'px');
}
window.addEventListener('resize', fitPanelH);
fitPanelH();
$('#btnOpenWindow').addEventListener('click', () => {
  const url = new URL(location.href);
  url.searchParams.set('window', '1');
  // 默认宽度与主页一致：主页内容宽 + 窗口边框余量；请求值写入 URL 供独立窗口自校正
  const width = window.innerWidth + FRAME_W;
  url.searchParams.set('w', String(width));
  if (CHROME) {
    chrome.windows.create({ url: url.href, type: 'popup', width, height: 525 });
  } else {
    window.open(url.href, '_blank', `width=${width},height=525`);
  }
});

/* ---------- 翻译网页视图 ---------- */
let host = null;        // 当前可翻译站点（已归一化域名）
let specialPage = null; // 特殊页面标识（chrome://extensions 等，无法翻译）

function normalizeHost(h) { return (h || '').toLowerCase().replace(/^www\./, ''); }

/* 特殊页面（chrome://、edge://、about:、file: 等）→ 展示用短标识 */
function specialLabel(u) {
  let s = u;
  try {
    const url = new URL(u);
    s = url.hostname ? url.protocol + '//' + url.hostname : url.protocol + url.pathname;
  } catch (e) { /* 非 URL 形式，保留原文 */ }
  s = s.replace(/\/+$/, '');
  return s.length > 48 ? s.slice(0, 47) + '…' : s;
}

function blacklisted(h) {
  const list = (cfg.tr.blacklist || '').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean)
    .map((e) => e.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''));
  const n = normalizeHost(h);
  return list.some((e) => n === e || n.endsWith('.' + e));
}

function effectiveOn() {
  if (!host) return false;
  if (blacklisted(host)) return false;
  const s = cfg.page.siteRules[host];
  if (s === 'on') return true;
  if (s === 'paused') return false;
  return cfg.page.allDefault === 'on';
}

function renderPageState() {
  const dom = $('#siteDom'), badge = $('#siteBadge'), hint = $('#siteHint');
  const master = $('#pageMaster');
  const siteCard = $('#siteCard');

  const noSupport = !host;
  dom.textContent = noSupport ? (specialPage || t('unsupported')) : host;
  const bl = host && blacklisted(host);
  const on = effectiveOn();
  badge.textContent = noSupport ? t('noSupport')
    : (bl ? t('inBlacklist') : (on ? t('onBadge') : t('notOn')));
  badge.classList.toggle('on', !noSupport && !bl && on);
  hint.textContent = noSupport ? t('siteHintNoSupport')
    : (bl ? t('siteHintBlack')
      : (on ? t('siteHintOn') : (cfg.page.siteRules[host] === 'paused' ? t('siteHintOff') : t('siteHint'))));
  siteCard.classList.toggle('dim', noSupport);

  master.checked = on && !noSupport;
  master.disabled = noSupport;

  $('#allSwitch').checked = cfg.page.allDefault === 'on';
  $('#optSkipCode').checked = !!cfg.page.skipCode;

  renderHomeBtn();
}

/* 主页「翻译网页」按钮：当前页面已开启翻译时高亮蓝色，提示本页可翻译 */
const btnOpenPage = $('#btnOpenPage');
function renderHomeBtn() {
  const live = !!host && effectiveOn();
  btnOpenPage.classList.toggle('live', live);
  btnOpenPage.title = live ? t('openPageLive') : '';
}

async function initPageView() {
  host = null; specialPage = null;
  if (CHROME) {
    try {
      const tabs = await chrome.tabs.query({ active: true });
      const tab = tabs.find((x) => /^https?:/i.test(x.url || '')) || null;
      if (tab && tab.url) {
        const u = new URL(tab.url);
        if (u.protocol === 'http:' || u.protocol === 'https:') host = normalizeHost(u.hostname);
      } else {
        // 当前各窗口活动页均非 http/https：识别特殊页面（chrome://、edge:// 等），给出专用提示
        const specialTab = tabs.find((x) => (x.url || '') && !/^chrome-extension:/i.test(x.url)) || null;
        if (specialTab && specialTab.url) specialPage = specialLabel(specialTab.url);
      }
    } catch (e) { /* 无法读取标签页 */ }
  } else if (params.get('page') === 'special') {
    specialPage = 'chrome://extensions'; // HTTP 预览演示：特殊页面状态
  } else {
    host = 'example.com'; // HTTP 预览演示
  }
  renderPageState();
}

/* 本站开关（写入站点规则：启用 / 暂停） */
$('#pageMaster').addEventListener('change', (e) => {
  if (!host) return;
  cfg.page.siteRules[host] = e.target.checked ? 'on' : 'paused';
  saveCfg(); renderPageState();
});
/* 全部站点：单个开关（默认关闭） */
$('#allSwitch').addEventListener('change', (e) => {
  cfg.page.allDefault = e.target.checked ? 'on' : 'off';
  saveCfg(); renderPageState();
});

/* 跳过代码 / 可编辑区 */
$('#optSkipCode').addEventListener('change', (e) => { cfg.page.skipCode = e.target.checked; saveCfg(); });

/* 转换方向（网页翻译用，与设置「默认转换语言」同一配置 tr.target） */
const syncPageDir = initSeg($('#pageDirSeg'), () => cfg.tr.target, (v) => { cfg.tr.target = v; saveCfg(); syncTarget(); });
const syncTarget = initSel($('#targetSel'), () => cfg.tr.target, (v) => { cfg.tr.target = v; saveCfg(); syncPageDir(); });
/* 弹窗转换目标：独立记忆（tr.popupTarget），不影响网页翻译方向；切换后立即重算结果 */
const popupLangSel = $('#popupLangSel');
popupLangSel.addEventListener('change', () => { cfg.tr.popupTarget = popupLangSel.value; saveCfg(); doConvert(); });
function syncPopupLang() { popupLangSel.value = cfg.tr.popupTarget ?? cfg.tr.target; }

/* ---------- 设置视图 ---------- */
/* 下拉选择控件：与 initSeg 对应，选中值同步 + change 回调 */
function initSel(el, getVal, onPick) {
  const sync = () => { el.value = String(getVal()); };
  el.addEventListener('change', () => { onPick(el.value); sync(); });
  return sync;
}

const syncSkin = initSel($('#skinSel'), () => cfg.ui.skin, (v) => { cfg.ui.skin = v; saveCfg(); applyUi(); });
const syncTheme = initSel($('#uiThemeSel'), () => cfg.ui.theme, (v) => { cfg.ui.theme = v; saveCfg(); applyUi(); });
const syncLang = initSel($('#uiLangSel'), () => cfg.ui.lang, (v) => { cfg.ui.lang = v; saveCfg(); applyUi(); });

const fsRange = $('#fsRange'), fsVal = $('#fsVal');
fsRange.addEventListener('input', () => {
  cfg.ui.fontSize = Number(fsRange.value);
  fsVal.textContent = fsRange.value + ' px';
  document.body.style.setProperty('--ui-fs', fsRange.value + 'px');
});
fsRange.addEventListener('change', saveCfg);

$('#autoConvert').addEventListener('change', (e) => { cfg.tr.autoConvert = e.target.checked; saveCfg(); });
$('#autoCopy').addEventListener('change', (e) => { cfg.tr.autoCopy = e.target.checked; saveCfg(); });

let blTimer = null;
$('#blacklist').addEventListener('input', (e) => {
  clearTimeout(blTimer);
  blTimer = setTimeout(() => { cfg.tr.blacklist = e.target.value; saveCfg(); renderPageState(); }, 300);
});

/* ---------- 启动 ---------- */
(async function init() {
  await loadCfg();
  applyUi();
  // 设置视图初始值
  syncSkin(); syncTheme(); syncLang();
  syncPageDir(); syncTarget(); // 网页翻译方向与设置默认值同步
  syncPopupLang(); // 弹窗独立目标语言
  fsRange.value = cfg.ui.fontSize;
  fsVal.textContent = cfg.ui.fontSize + ' px';
  $('#autoConvert').checked = !!cfg.tr.autoConvert;
  $('#autoCopy').checked = !!cfg.tr.autoCopy;
  $('#blacklist').value = cfg.tr.blacklist || '';
  $('#verVal').textContent = 'v' + (CHROME ? chrome.runtime.getManifest().version : '1.0.0');
  showView('viewPopup');
  initPageView();
  if (params.get('window')) fitWinWidth(); // 独立窗口：确保内容宽度与主页一致
})();
