// The only file in apps/web allowed to touch the DOM directly (ARCHITECTURE A2).
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const root = document.getElementById('root');
if (root) createRoot(root).render(createElement(App));
