import source from './blog-source.json';
import definitions from './blog-definitions.json';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const articles = definitions.map((item) => {
  const tab = source.find((entry) => entry.id === item.id)!;
  const title = tab.blocks.find((block: any) => block.paragraph)?.paragraph?.elements.map((element: any) => element.textRun?.content ?? '').join('').trim() ?? '';
  return { ...item, title, blocks: tab.blocks, hasImage: existsSync(join(process.cwd(), 'public', item.image)) };
});
