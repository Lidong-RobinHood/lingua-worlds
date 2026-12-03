import { displayMode } from '../store';
import { autoRow, button, card, el, manualRow } from '../ui';

export function installCard(): void {
  const body = card(
    'install',
    '1 · Install & routing',
    'Add this page to the Home Screen (iPhone: Safari → Share → Add to Home Screen; Android: Chrome → ⋮ → Install app), open it from the icon, then use the buttons.',
  );

  manualRow(body, 'install.ok', 'Install to Home Screen worked', 'Pass if the icon appeared and opening it shows this page without the browser bar.');
  const mode = autoRow(body, 'install.mode', 'Opens standalone (installed)');
  const m = displayMode();
  mode(m === 'installed' ? 'pass' : 'info', `display mode: ${m}`);

  const routeView = el('p', { class: 'route' });
  const paintRoute = (): void => {
    routeView.textContent = `Current hash route: ${location.hash || '(none)'}`;
  };
  paintRoute();
  window.addEventListener('hashchange', paintRoute);
  body.append(routeView);

  const route = autoRow(body, 'install.hash-reload', 'Hash route survives reload');
  const pending = sessionStorage.getItem('lingua-worlds:spike:expect-hash');
  if (pending !== null) {
    sessionStorage.removeItem('lingua-worlds:spike:expect-hash');
    route(location.hash === pending ? 'pass' : 'fail', `expected ${pending}, got ${location.hash || '(none)'}`);
  }
  body.append(
    el(
      'div',
      { class: 'btns' },
      button('Go to #/play?ctx=transit&min=15', () => {
        location.hash = '#/play?ctx=transit&min=15';
      }),
      button('Reload now', () => {
        sessionStorage.setItem('lingua-worlds:spike:expect-hash', location.hash);
        location.reload();
      }),
    ),
  );

  const deepLink = new URL('#/play?ctx=walk&min=30', location.href).href;
  body.append(el('p', { class: 'hint' }, `Deep link to test (paste into Notes/Messages, tap it): ${deepLink}`));
  manualRow(
    body,
    'install.deeplink',
    'Deep link opens the route',
    'Tap the link above from another app. Pass if the route line shows #/play?ctx=walk&min=30 (note whether it opened in the installed app or in the browser).',
  );
}
