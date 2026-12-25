// Renders every composition to docs/results/<id>.png
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.tsx')});

for (const composition of await getCompositions(serveUrl)) {
  const output = path.join(here, '..', 'results', `${composition.id}.png`);
  await renderStill({serveUrl, composition, output});
  console.log('rendered', composition.id);
}
