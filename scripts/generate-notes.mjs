import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const notesRoot = resolve(root, 'notes');
const template = await readFile(resolve(root, 'scripts/note-page.template.html'), 'utf8');
const categoryMeta = {
  itzjgk: { zh: '信息技术', en: 'Information technology', order: 1 },
  environ: { zh: '环境科学与工程', en: 'Environmental science & engineering', order: 2 }
};
const legacyDates = { 'itzjgk/note_1.md': '2025-04-17' };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
function plainText(value) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function parseFrontMatter(source) {
  if (!source.startsWith('---\n') && !source.startsWith('---\r\n')) return { data: {}, body: source };
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(':');
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    data[key] = value;
  }
  return { data, body: source.slice(match[0].length) };
}
function firstHeading(body) {
  let fenced = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (match) return plainText(match[1]);
  }
  return '';
}
function excerpt(body) {
  let fenced = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced || !line.trim() || /^\s*(#|[-*+]|\d+\.|>|\||!\[|<)/.test(line)) continue;
    const text = plainText(line);
    if (text) return text.slice(0, 150);
  }
  return '';
}
function readingMinutes(body) {
  const withoutCode = body.replace(/```[\s\S]*?```/g, '').replace(/~~~[\s\S]*?~~~/g, '');
  const cjk = (withoutCode.match(/[\u3400-\u9fff]/g) || []).length;
  const words = (withoutCode.replace(/[\u3400-\u9fff]/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
  return Math.max(1, Math.ceil(cjk / 400 + words / 200));
}
async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(path));
    else if (entry.isFile() && extname(entry.name).toLowerCase() === '.md') files.push(path);
  }
  return files;
}
function fill(tokens) {
  return template.replace(/(^ *)?\{\{(\w+)\}\}/gm, (_, indent, key) => {
    const value = tokens[key] ?? '';
    return indent && value ? value.split('\n').map(line => indent + line).join('\n') : value;
  });
}
function paginationLink(note, rootPrefix, direction) {
  if (!note) return `<span class="note-page-disabled"></span>`;
  const labelZh = direction === 'previous' ? '上一篇' : '下一篇';
  const labelEn = direction === 'previous' ? 'Previous' : 'Next';
  const arrow = direction === 'previous' ? '←' : '→';
  return `<a class="note-page-link note-page-${direction}" href="${rootPrefix}${note.url}">
  <small>
    <span data-lang="zh" lang="zh-CN">${labelZh}</span>
    <span data-lang="en" lang="en">${labelEn}</span>
  </small>
  <strong>${escapeHtml(note.title)}</strong>
  <span aria-hidden="true">${arrow}</span>
</a>`;
}

const files = await markdownFiles(notesRoot);
const notes = [];
for (const file of files) {
  const source = await readFile(file, 'utf8');
  const { data, body } = parseFrontMatter(source);
  const path = relative(notesRoot, file).split(sep).join('/');
  const folder = path.split('/')[0];
  const category = categoryMeta[folder] || { zh: folder, en: folder, order: 99 };
  const draft = data.draft === 'true' || basename(path, '.md') === 'memo';
  notes.push({
    path: path.replace(/\.md$/i, ''),
    sourcePath: path,
    url: `notes/${path.replace(/\.md$/i, '.html')}`,
    title: data.title || firstHeading(body) || basename(path, '.md'),
    description: data.description || excerpt(body) || 'dmcnczy Markdown note',
    date: data.date || legacyDates[path] || '',
    category,
    draft,
    minutes: readingMinutes(body)
  });
}
notes.sort((a, b) => a.category.order - b.category.order || a.path.localeCompare(b.path, undefined, { numeric: true }));
const published = notes.filter(note => !note.draft);
const manifest = {
  generatedBy: 'scripts/generate-notes.mjs',
  notes: published.map(note => ({
    path: note.path,
    url: note.url,
    title: note.title,
    description: note.description,
    date: note.date,
    minutes: note.minutes,
    categoryZh: note.category.zh,
    categoryEn: note.category.en,
    categoryOrder: note.category.order
  }))
};
await writeFile(resolve(notesRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

for (const note of notes) {
  const depth = note.path.split('/').length;
  const rootPrefix = '../'.repeat(depth);
  const publishedIndex = published.indexOf(note);
  const tokens = {
    title: escapeHtml(note.title),
    description: escapeHtml(note.description),
    path: escapeHtml(note.path),
    source: escapeHtml(basename(note.sourcePath)),
    minutes: String(note.minutes),
    root: rootPrefix,
    categoryZh: escapeHtml(note.category.zh),
    categoryEn: escapeHtml(note.category.en),
    date: note.date ? `<time datetime="${escapeHtml(note.date)}">${escapeHtml(note.date)}</time>` : '',
    previous: publishedIndex > 0 ? paginationLink(published[publishedIndex - 1], rootPrefix, 'previous') : paginationLink(null),
    next: publishedIndex >= 0 && publishedIndex < published.length - 1 ? paginationLink(published[publishedIndex + 1], rootPrefix, 'next') : paginationLink(null)
  };
  await writeFile(resolve(notesRoot, `${note.path}.html`), fill(tokens));
}
console.log(`Generated ${notes.length} Markdown note pages (${published.length} listed, ${notes.length - published.length} draft).`);
