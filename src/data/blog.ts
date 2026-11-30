import source from './blog-source.json';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const definitions = [
  { id: 't.0', slug: 'marble-polishing-vs-marble-restoration', image: '/images/blog/Marble Polishing vs Restoration_ Key Differences.jpg', alt: 'Comparison of marble floor polishing and marble restoration', description: 'Marble polishing is generally suitable for dull surfaces and light wear, while marble restoration addresses more serious problems such as deep scratches, significant etching and stubborn stains.' },
  { id: 't.ynbqi2rbk0qm', slug: 'how-often-should-you-polish-marble-floors', image: '/images/blog/Marble Floor Polishing Guide.jpg', alt: 'Professional polishing a marble floor', description: 'The answer depends on several factors, including foot traffic, floor condition, cleaning habits and the type of marble finish.' }
];


export const articles = definitions.map((item) => {
  const tab = source.find((entry) => entry.id === item.id)!;
  const title = tab.blocks.find((block: any) => block.paragraph)?.paragraph?.elements.map((element: any) => element.textRun?.content ?? '').join('').trim() ?? '';
  return { ...item, title, blocks: tab.blocks, hasImage: existsSync(join(process.cwd(), 'public', item.image)) };
});
