import type { AstroUserConfig } from 'astro';
import site from '../astro.config';
import { finished, unfinished } from './samples';

const listStart = 'export const projects: Project[] = [';

const addSamples: AstroUserConfig['vite'] = {
  plugins: [
    {
      name: 'sample-projects',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/src/data/site.ts')) return;
        const samples = [...unfinished, ...finished].map((project) => `${JSON.stringify(project)},`);
        return code.replace(listStart, listStart + samples.join(''));
      },
    },
  ],
};

// The real site with the sample projects put first in its list, built into its own folder.
export default { ...site, outDir: './.astro/samples', vite: addSamples };
