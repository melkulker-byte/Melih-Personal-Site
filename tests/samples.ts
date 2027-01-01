import type { Project } from '../src/data/site';

/** Made-up projects for the tests only. They are never part of the real site. */
export const finished: Project[] = [
  {
    id: 'sample-one',
    title: 'Sample one',
    text: 'What sample one does.',
    fact: 'Fact one',
    color: '#c3b3ff',
    art: 'shapes',
    link: { label: 'Try it', href: 'https://example.com/sample-one' },
  },
  { id: 'sample-two', title: 'Sample two', text: 'What sample two does.', fact: 'Fact two', color: '#8fd3ff', art: 'bars' },
];

/** Each one still misses one of its words. */
export const unfinished: Project[] = [
  { ...finished[0]!, id: 'no-title', title: '', text: 'Text without a title.' },
  { ...finished[0]!, id: 'no-text', title: 'Title without a text', text: '' },
  { ...finished[0]!, id: 'no-fact', title: 'Title without a fact', fact: '' },
];

export const samplePort = 4322;
export const sampleSite = `http://localhost:${samplePort}`;
