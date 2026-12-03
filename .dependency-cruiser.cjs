// ARCHITECTURE §4 forbidden edges. CI fails on any violation.
const pkg = (p) => `^packages/${p}/`;
module.exports = {
  forbidden: [
    { name: 'core-no-providers', severity: 'error', from: { path: pkg('core') }, to: { path: pkg('providers') } },
    { name: 'core-no-apps', severity: 'error', from: { path: pkg('core') }, to: { path: '^apps/' } },
    { name: 'core-no-packs', severity: 'error', from: { path: pkg('core') }, to: { path: pkg('packs') } },
    { name: 'packs-no-providers', severity: 'error', from: { path: pkg('packs') }, to: { path: pkg('providers') } },
    { name: 'packs-no-apps', severity: 'error', from: { path: pkg('packs') }, to: { path: '^apps/' } },
    {
      name: 'packs-no-cross', severity: 'error',
      from: { path: '^packages/packs/([^/]+)/' },
      to: { path: '^packages/packs/([^/]+)/', pathNot: '^packages/packs/$1/' },
    },
    { name: 'providers-no-apps', severity: 'error', from: { path: pkg('providers') }, to: { path: '^apps/' } },
    { name: 'providers-no-packs', severity: 'error', from: { path: pkg('providers') }, to: { path: pkg('packs') } },
    { name: 'nothing-to-tools', severity: 'error', from: { pathNot: '^tools/' }, to: { path: '^tools/' } },
    { name: 'schema-imports-nothing', severity: 'error', from: { path: pkg('curriculum-schema') }, to: { path: '^packages/', pathNot: pkg('curriculum-schema') } },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(node_modules|dist|coverage|/e2e/)' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.depcruise.json' },
    combinedDependencies: true,
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'default'] },
  },
};
