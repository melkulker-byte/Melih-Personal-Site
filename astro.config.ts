import { defineConfig, fontProviders } from 'astro/config';

type Variants = NonNullable<Parameters<ReturnType<typeof fontProviders.local>['resolveFont']>[0]['options']>['variants'];

/** Serves a font from this site, so visitors' browsers never have to ask Google for it. */
const font = (name: string, file: string) => ({
  provider: fontProviders.local(),
  name,
  cssVariable: `--font-${file}` as const,
  fallbacks: ['system-ui', 'sans-serif'],
  options: {
    variants: [
      {
        src: [`./node_modules/@fontsource-variable/${file}/files/${file}-latin-wght-normal.woff2`],
        weight: '300 800',
        style: 'normal',
      },
    ] as Variants,
  },
});

export default defineConfig({
  // Change this when the site gets its own domain.
  site: 'https://melih-personal-site.melkulker.workers.dev',
  fonts: [
    font('Funnel Display', 'funnel-display'),
    font('Funnel Sans', 'funnel-sans'),
  ],
});
