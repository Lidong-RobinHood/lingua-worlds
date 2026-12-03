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
  var p = read('appearance') || {};
  var last = read('world') || {};
  var mode = p.mode === 'light' || p.mode === 'dark' ? p.mode : media('(prefers-color-scheme: dark)') ? 'dark' : 'light';
  var motion = p.motion === 'full' || p.motion === 'reduced' ? p.motion : media('(prefers-reduced-motion: reduce)') ? 'reduced' : 'full';
  var contrast = p.contrast === 'normal' || p.contrast === 'high' ? p.contrast : media('(prefers-contrast: more)') ? 'high' : 'normal';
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
})();
