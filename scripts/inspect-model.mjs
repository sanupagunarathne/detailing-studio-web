import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { getBounds } from '@gltf-transform/functions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();
console.log('bounds', JSON.stringify(getBounds(root.listScenes()[0])));
console.log('extensions', root.listExtensionsUsed().map(e=>e.extensionName));
for (const n of root.listNodes()) {
  const m = n.getMesh();
  console.log('node', n.getName(), m ? `mesh=${m.getName()} prims=${m.listPrimitives().length} mats=${m.listPrimitives().map(p=>p.getMaterial()?.getName()).join('|')}` : '', 'children', n.listChildren().length, 't', n.getTranslation().map(v=>v.toFixed(2)).join(','));
}
for (const mat of root.listMaterials()) {
  console.log('mat', mat.getName(), 'color', mat.getBaseColorFactor().map(v=>v.toFixed(2)).join(','), 'metal', mat.getMetallicFactor(), 'rough', mat.getRoughnessFactor(), 'tex', !!mat.getBaseColorTexture(), 'alpha', mat.getAlphaMode(), 'ext', mat.listExtensions().map(e=>e.extensionName).join(','));
}
for (const t of root.listTextures()) console.log('tex', t.getName(), t.getURI(), t.getMimeType(), t.getSize()?.join('x'), (t.getImage()?.byteLength/1024|0)+'KB');
