import fs from 'node:fs';
const out='/home/user/lingua-worlds/docs/design/journey/';
const css=fs.readFileSync(new URL('style.css',import.meta.url),'utf8'), js=fs.readFileSync(new URL('app.js',import.meta.url),'utf8');
const names={a:'Sketchbook diorama',b:'Pocket world',c:'Night train'};
const page=(v,t)=>`<!doctype html>
<html lang="en" data-v="${v}" data-lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t}</title>
<!-- Lingua Worlds — "Journey" redesign concept. Clickable prototype, variant ${v.toUpperCase()} (${names[v]}).
     Self-contained: no network, no libraries, nothing stored. All art is original inline SVG drawn by code.
     The three variant files share the same script and style sheet; only data-v on <html> differs. -->
<style>
${css}</style>
</head>
<body>
<div id="app"></div>
<noscript>This prototype needs JavaScript.</noscript>
<script>
${js}</script>
</body>
</html>
`;
for(const v of 'abc') fs.writeFileSync(out+`variant-${v}.html`,page(v,`Journey ${v.toUpperCase()} — ${names[v]}`));
fs.writeFileSync(out+'prototype.html',page('a','Journey prototype — Sketchbook diorama (recommended)'));
console.log('built',css.length+js.length);
