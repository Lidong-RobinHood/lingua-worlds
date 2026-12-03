// Capacitor shells for iOS and Android (ROADMAP M8; ARCHITECTURE §9; ADR-0043, status Proposed).
// Both shells load the SAME web build as GitHub Pages, built with a relative base (`VITE_BASE=./`),
// so no URL in the app depends on where it is served from.
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // PLACEHOLDER: the owner's decision (ADR-0043 §2). The id is permanent once the app is installed or
  // uploaded. iOS allows only letters, digits, "-" and "."; Android does not allow "-".
  appId: 'io.github.lidongrobinhood.linguaworlds',
  appName: 'Lingua Worlds',
  // `pnpm mobile:sync` builds apps/web with VITE_BASE=./ and copies this folder into both shells.
  webDir: '../web/dist',
  // Default origins: iOS capacitor://localhost, Android https://localhost (ARCHITECTURE §9 rule 3).
  // No `server.url`: the shells never load the app from the network.
  android: {
    allowMixedContent: false,
  },
  ios: {
    // The web view runs under the status bar; the CSS pads with env(safe-area-inset-*) (ARCHITECTURE §9 rule 8).
    contentInset: 'never',
  },
};

export default config;
