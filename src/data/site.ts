/** All the words on the site live here. */

export const person = {
  name: 'Melih Ulker',
  role: 'Software engineer, Boston area',
  intro:
    "I build backend services and AI features at UKG. After hours, I'm making a chess app that teaches openings by heart.",
  background:
    "Before this I was a DevOps intern at RightWorks, working on monitoring and infrastructure. I'm also finishing a master's in computer science, with an AI focus, at UMass Amherst.",
  github: 'https://github.com/melkulker-byte',
  linkedin: 'https://www.linkedin.com/in/melih-ulker/',
};

export interface Project {
  /** Used in ids, so keep it short, lowercase and unique. */
  id: string;
  title: string;
  text: string;
  /** One result, with a number when there is one. */
  fact: string;
  /** Background of the open row. Black text must stay readable on it. */
  color: string;
  art: 'chess' | 'shapes' | 'bars';
  link?: { label: string; href: string };
  /** True until the real words are in. Search engines are kept out while any project has it. */
  placeholder?: boolean;
}

export const projects: Project[] = [
  {
    id: 'offbook-chess',
    title: 'Offbook Chess',
    text: 'Learn an opening, drill it from memory, then see what you do when the bot leaves the book. It works offline and runs on a chess engine I built for the browser.',
    fact: 'Live and free, no account needed',
    color: '#ff7a5f',
    art: 'chess',
    link: { label: 'Play it', href: 'https://offbook-chess.melkulker.workers.dev' },
  },
  {
    id: 'project-two',
    title: 'Project two',
    text: 'Placeholder. What it does, who it helps and the hardest part of building it.',
    fact: 'One result, with a number',
    color: '#c3b3ff',
    art: 'shapes',
    placeholder: true,
  },
  {
    id: 'project-three',
    title: 'Project three',
    text: 'Placeholder. What it does, who it helps and the hardest part of building it.',
    fact: 'One result, with a number',
    color: '#8fd3ff',
    art: 'bars',
    placeholder: true,
  },
];

export const hasPlaceholders = projects.some((project) => project.placeholder);
