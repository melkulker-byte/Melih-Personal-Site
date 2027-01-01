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
  /** What it does, who it helps and the hardest part of building it. */
  text: string;
  /** One result, with a number when there is one. */
  fact: string;
  /** Background of the open row. Black text must stay readable on it. */
  color: string;
  art: 'chess' | 'shapes' | 'bars';
  /** The label can be short: screen readers also say the title after it. */
  link?: { label: string; href: string };
}

/** A project stays off the page until its title, text and fact are all filled in. */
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
    title: '',
    text: '',
    fact: '',
    color: '#c3b3ff',
    art: 'shapes',
  },
  {
    id: 'project-three',
    title: '',
    text: '',
    fact: '',
    color: '#8fd3ff',
    art: 'bars',
  },
];

export const readyProjects = projects.filter(({ title, text, fact }) => title && text && fact);

/** Search engines are kept out while any project still waits for its words. */
export const hasPlaceholders = readyProjects.length < projects.length;
