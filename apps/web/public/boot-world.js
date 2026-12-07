// UI_SPEC §4.1: root attributes before first paint. A classic (blocking) script in <head>, so it runs before the
// page is drawn; the CSP allows only same-origin scripts, so this cannot be inline. It mirrors the appearance
// adapter (packages/providers/src/platform/web/appearance.ts) and reads the same `lingua-worlds:` keys.
(function () {
  var root = document.documentElement;
  function read(key) {
    try {
      return JSON.parse(localStorage.getItem('lingua-worlds:' + key) || 'null');
    } catch {
      return null;
    }
  }
  function media(q) {
    try {
      return window.matchMedia(q).matches;
    } catch {
      return false;
    }
  }
  // ADR-0048 addendum: dark mode, contrast and motion follow the phone only (older stored choices are ignored)
  var last = read('world') || {};
  var mode = media('(prefers-color-scheme: dark)') ? 'dark' : 'light';
  var motion = media('(prefers-reduced-motion: reduce)') ? 'reduced' : 'full';
  var contrast = media('(prefers-contrast: more)') ? 'high' : 'normal';
  root.setAttribute('data-world', last.world || 'neutral');
  root.setAttribute('data-theme', last.theme || 'neutral');
  root.setAttribute('data-mode', mode);
  root.setAttribute('data-motion', motion);
  root.setAttribute('data-contrast', contrast);
  root.setAttribute('data-focus', 'off');
  root.setAttribute('data-calm', 'off');
  var chrome = last.chrome && last.chrome[mode];
  if (chrome && contrast !== 'high') {
    root.style.backgroundColor = chrome.bg;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', chrome.themeColor);
  }
  // ADR-0056: the shell skin (the pack's journey colours) as it was last set, so the first paint already wears it.
  // The same two patterns as the adapter's cleanSkinVars; the page colours without stored values are those of the
  // neutral palette in src/ui/tokens/train.css (journeyAa.test.ts keeps them equal).
  var shell = read('shell-skin');
  if (shell && shell.id === 'journey') {
    root.setAttribute('data-shell', 'journey');
    var vars = shell.vars && typeof shell.vars === 'object' ? shell.vars : {};
    Object.keys(vars).forEach(function (k) {
      if (/^--[a-z0-9-]+$/.test(k) && typeof vars[k] === 'string' && /^[#a-z0-9 (),.%-]+$/i.test(vars[k])) root.style.setProperty(k, vars[k]);
    });
    if (contrast !== 'high') {
      var stored = vars[mode === 'dark' ? '--jn-bg' : '--jd-bg'];
      var page = typeof stored === 'string' && /^#[0-9a-f]{6}$/i.test(stored) ? stored : mode === 'dark' ? '#0e131f' : '#f6eedd';
      root.style.backgroundColor = page;
      var tc = document.querySelector('meta[name="theme-color"]');
      if (tc) tc.setAttribute('content', page);
    }
  }
})();
