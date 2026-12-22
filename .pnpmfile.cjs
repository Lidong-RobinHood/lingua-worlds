// ADR-0095: @huggingface/transformers is used only through its web build, inside the on-device language model worker.
// Its package lists a native runtime (onnxruntime-node, ~700 MB of downloads) and sharp (image tools) that a browser
// never loads, and a development build of onnxruntime-web. Drop the first two and use the onnxruntime-web the app already
// ships (packages/providers). Nothing else is changed.
function readPackage(pkg) {
  if (pkg.name === '@huggingface/transformers') {
    delete pkg.dependencies['onnxruntime-node'];
    delete pkg.dependencies.sharp;
    pkg.dependencies['onnxruntime-web'] = '1.31.1';
  }
  return pkg;
}
module.exports = { hooks: { readPackage } };
