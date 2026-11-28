/* 简繁小译 · 内容脚本：整页简繁转换（默认关闭，按配置启用） */
(function () {
  'use strict';
  if (typeof chrome === 'undefined' || !chrome.storage || !chrome.runtime) return;

  /* ---------- 配置 ---------- */
  const DEFAULTS = {
    tr: { target: 'cn', autoConvert: true, autoCopy: true, blacklist: '' },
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

  const normalizeHost = (h) => (h || '').toLowerCase().replace(/^www\./, '');

  function blacklisted(h) {
    const list = (cfg.tr.blacklist || '').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean)
      .map((e) => e.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''));
    const n = normalizeHost(h);
    return list.some((e) => n === e || n.endsWith('.' + e));
  }

  function effectiveOn() {
    if (blacklisted(location.hostname)) return false;
    const s = (cfg.page.siteRules || {})[normalizeHost(location.hostname)];
    if (s === 'on') return true;
    if (s === 'paused') return false;
    return cfg.page.allDefault === 'on';
  }

  /* ---------- opencc（由 manifest 前置的 lib/opencc-umd/full.js 提供全局 OpenCC；
     浏览器注入的内容脚本不受页面 CSP 限制，避免动态 import 被部分站点拦截） ---------- */
  const convMap = new Map();

  function getConv(from, to) {
    const key = from + '>' + to;
    if (!convMap.has(key)) {
      if (typeof OpenCC === 'undefined') throw new Error('OpenCC 引擎未加载');
      convMap.set(key, OpenCC.Converter({ from, to }));
    }
    return convMap.get(key);
  }

  /* 按目标语言直接转换（不检测原文方向）：简体←t2s；繁台←s2twp；繁港←s2hkp */
  function directPair(to) {
    return to === 'cn' ? ['t', 'cn'] : ['cn', to === 'tw' ? 'twp' : 'hkp'];
  }

  /* ---------- 状态 ---------- */
  let active = false;
  let ourWrites = false;
  let everConverted = false; // 本页生命周期内是否发生过真实转换（关闭时无记录则刷新兜底）
  let currentPair = null;
  let originalLang = null;
  const originals = new Map();   // 文本节点 → 原文

  /* 结构性标签永远跳过；代码/可编辑区受「跳过代码/可编辑区」开关控制 */
  const STRUCT_SKIP = 'script,style,noscript,template,iframe,svg,canvas,math,object,embed,svg *,input[type=hidden]';
  const SKIPCODE_SEL = 'code,pre,kbd,samp,var,textarea,[contenteditable="true"],[contenteditable=""]';

  function skipNodeText(el) {
    if (!el) return true;
    if (el.closest(STRUCT_SKIP)) return true;
    if (cfg.page.skipCode && el.closest(SKIPCODE_SEL)) return true;
    if (el.closest('.ignore-opencc')) return true;
    return false;
  }

  function convertTextNode(node) {
    const orig = node.nodeValue;
    if (!orig || !orig.trim()) return;
    const out = getConv(currentPair[0], currentPair[1])(orig);
    if (out !== orig) {
      originals.set(node, orig);
      everConverted = true;
      node.nodeValue = out;
    }
  }

  function walkConvert(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        return skipNodeText(p) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (const node of nodes) convertTextNode(node);
  }

  function targetLangAttr(to) {
    return to === 'cn' ? 'zh-CN' : to === 'tw' ? 'zh-TW' : 'zh-HK';
  }

  function restore() {
    ourWrites = true;
    for (const [node, orig] of originals) {
      try { if (node.parentNode) node.nodeValue = orig; } catch (e) { /* 节点已失效 */ }
    }
    originals.clear();
    if (originalLang !== null) {
      try { document.documentElement.setAttribute('lang', originalLang); } catch (e) { /* 忽略 */ }
    }
    setTimeout(() => { ourWrites = false; }, 60);
  }

  function convertPage() {
    const pair = directPair(cfg.tr.target);
    if (currentPair && (pair[0] !== currentPair[0] || pair[1] !== currentPair[1])) restore(); // 目标语言变了：先还原再转
    currentPair = pair;
    if (originalLang === null) originalLang = document.documentElement.getAttribute('lang') || '';
    ourWrites = true;
    try {
      walkConvert(document.body);
      try { document.documentElement.setAttribute('lang', targetLangAttr(cfg.tr.target)); } catch (e) { /* 忽略 */ }
    } catch (err) {
      restore();
      throw err;
    }
    setTimeout(() => { ourWrites = false; }, 60);
  }

  /* ---------- 动态内容（SPA）监听 ---------- */
  let obsTimer = null;
  const obs = new MutationObserver((muts) => {
    if (!active || ourWrites) return;
    clearTimeout(obsTimer);
    obsTimer = setTimeout(() => {
      if (!active || ourWrites) return;
      ourWrites = true;
      for (const m of muts) {
        for (const n of m.addedNodes) {
          if (n.nodeType === Node.ELEMENT_NODE) {
            if (n.closest && n.closest(STRUCT_SKIP)) continue;
            if (cfg.page.skipCode && n.closest && n.closest(SKIPCODE_SEL)) continue;
            walkConvert(n);
          } else if (n.nodeType === Node.TEXT_NODE) {
            const p = n.parentElement;
            if (p && !skipNodeText(p)) convertTextNode(n);
          }
        }
      }
      setTimeout(() => { ourWrites = false; }, 60);
    }, 250);
  });

  /* ---------- 应用配置 ---------- */
  async function apply() {
    const on = effectiveOn();
    if (on) {
      try {
        await convertPage();
        active = true;
        obs.disconnect();
        obs.observe(document.documentElement, { childList: true, subtree: true, characterData: false });
      } catch (err) {
        console.warn('[简繁小译] 页面转换失败:', err);
      }
    } else {
      active = false;
      obs.disconnect();
      if (everConverted) {
        // 曾转换过本页：整页刷新以彻底还原站点原始内容。
        // 记录还原无法覆盖动态页面回填的旧译文（站点可能复制过转换后的文本），
        // 刷新是唯一能保证"完全恢复原始内容"的方式（浏览器会自动回到原滚动位置）。
        everConverted = false;
        location.reload();
      }
    }
  }

  function reloadCfg(cb) {
    chrome.storage.sync.get(null, (stored) => {
      cfg = deepMerge(structuredClone(DEFAULTS), stored);
      if (cb) cb();
    });
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    reloadCfg(apply);
  });

  /* 初始化 */
  reloadCfg(apply);
})();
