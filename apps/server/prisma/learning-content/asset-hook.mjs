// Lets Node import Vite-style asset imports (`import img from './x.jpg'`)
// while extract.ts reads the web data files: each asset import becomes the
// string "ASSET:<path under src/>". Registered before tsx:
//   node --import ./prisma/learning-content/asset-hook.mjs --import tsx prisma/learning-content/extract.ts
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (/\.(png|jpe?g|gif|webp|svg|mp3|mp4|wav|ogg|webm|css)(\?.*)?$/i.test(url)) {
      const file = decodeURIComponent(new URL(url).pathname).replace(/\\/g, '/');
      const marker = 'ASSET:' + file.replace(/^.*?\/src\//, '');
      return { format: 'module', source: `export default ${JSON.stringify(marker)};`, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
