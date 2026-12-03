// Lists articles whose publish date has arrived but which are not on the live site yet.
// Used by .github/workflows/scheduled-release.yml to decide whether to rebuild the site.
// Prints `count=<n>` and `titles=<a; b>` in the format GitHub Actions reads as step outputs.
import { readdir, readFile } from 'node:fs/promises';

const SITE = 'https://yonatree.com';
const DIR = new URL('../src/content/articles/', import.meta.url);
const now = Date.now();
const due = [];

for (const file of (await readdir(DIR)).filter((f) => f.endsWith('.md'))) {
  const front = (await readFile(new URL(file, DIR), 'utf8')).split(/^---\s*$/m)[1] ?? '';
  const field = (name) => front.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^(["'])(.*)\1$/, '$2');
  const date = Date.parse(field('publishDate') ?? '');
  if (Number.isNaN(date) || date > now || field('draft') === 'true') continue;
  const res = await fetch(`${SITE}/articles/${file.replace(/\.md$/, '')}/`, { method: 'HEAD', redirect: 'manual' });
  if (res.status === 404) due.push((field('title') ?? file).replace(/\\"/g, '"'));
}

console.log(`count=${due.length}`);
console.log(`titles=${due.join('; ').replace(/[\r\n]/g, ' ')}`);
