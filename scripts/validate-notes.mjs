import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.NOTES_TEST_PORT || 57123);
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [resolve(root, 'scripts/dev-server.mjs'), '--host', '127.0.0.1', '--port', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let serverOutput = '';
server.stdout.on('data', chunk => { serverOutput += chunk; });
server.stderr.on('data', chunk => { serverOutput += chunk; });
let browser;

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch (_) { /* Server is still starting. */ }
    await new Promise(resolveWait => setTimeout(resolveWait, 100));
  }
  throw new Error(`Preview server did not start. ${serverOutput}`);
}
async function stopServer() {
  if (server.exitCode !== null || server.signalCode) return;
  const stopped = new Promise(resolveStop => server.once('exit', resolveStop));
  server.kill();
  await stopped;
}

try {
  await waitForServer();
  const manifest = JSON.parse(await readFile(resolve(root, 'notes/manifest.json'), 'utf8'));
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await context.addInitScript(() => localStorage.setItem('dmcnczy-language', 'zh'));
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = [];
  const failedResponses = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`); });

  await page.goto(`${origin}/notes.html`);
  await page.waitForSelector('#notes-list .note-link');
  assert.equal(await page.locator('#notes-list .note-link').count(), manifest.notes.length, 'Published note count');
  assert.equal(await page.locator('[data-notes-count]').textContent(), String(manifest.notes.length).padStart(2, '0'), 'Displayed note count');
  await page.screenshot({ path: resolve(root, '.validation/notes-desktop.png') });

  const sectionTargets = new Set();
  const sectionLinks = [];
  for (const note of manifest.notes) {
    await page.goto(`${origin}/${note.url}`);
    await page.waitForSelector('.markdown-body.is-rendered', { timeout: 30000 });
    assert.equal(await page.locator('.note-error').count(), 0, `${note.path}: no render error`);
    assert.equal((await page.locator('.note-header h1').textContent()).trim(), note.title, `${note.path}: title`);
    assert.ok((await page.locator('#note-content').textContent()).trim().length > 100, `${note.path}: content rendered`);
    assert.equal(await page.locator('#note-content').evaluate(node => node.getAttribute('aria-busy')), 'false');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 1, `${note.path}: desktop horizontal overflow (${overflow}px)`);
    const brokenImages = await page.locator('#note-content img').evaluateAll(images => images.filter(image => image.complete && image.naturalWidth === 0).map(image => image.src));
    assert.deepEqual(brokenImages, [], `${note.path}: images load`);
    if (note.path.startsWith('itzjgk/')) {
      const title = note.title.replace(/^\d+\s+/, '');
      const summary = await page.locator('#toc-links .toc-level-2').last().textContent();
      assert.equal(summary, `“${title}”总结`, `${note.path}: closing summary`);
      assert.deepEqual(await page.locator('#note-content .katex-error').allTextContents(), [], `${note.path}: math renders`);
      const sections = await page.locator('#note-content').evaluate(article => ({
        ids: Array.from(article.querySelectorAll('h2, h3, h4'), h => h.id),
        links: Array.from(article.querySelectorAll('a[href*=".html#"]'), link => link.href)
      }));
      for (const id of sections.ids) sectionTargets.add(`/${note.url}#${id}`);
      for (const href of sections.links) {
        const url = new URL(href);
        if (url.origin === origin) sectionLinks.push(url.pathname + decodeURIComponent(url.hash));
      }
    }
  }
  for (const link of sectionLinks) assert.ok(sectionTargets.has(link), `Missing section: ${link}`);

  await page.goto(`${origin}/notes/itzjgk/note_4.html`);
  await page.waitForSelector('.markdown-body.is-rendered');
  const pythonNote = manifest.notes.find(note => note.path === 'itzjgk/note_4');
  assert.ok(Number.isInteger(pythonNote.minutes) && pythonNote.minutes > 0);
  assert.equal(await page.locator('#note-content').getAttribute('data-reading-minutes'), String(pythonNote.minutes));
  assert.equal((await page.locator('[data-reading-time]').textContent()).match(/\d+/)?.[0], String(pythonNote.minutes));
  assert.ok(await page.locator('#note-content .katex').count() > 0, 'Inline math renders');
  assert.ok(await page.locator('#note-content .hljs-keyword').count() > 0, 'Code highlighting renders');
  assert.ok(await page.locator('#toc-links a').count() > 5, 'Table of contents renders');
  const copy = page.locator('.copy-code').first();
  await copy.click();
  await page.waitForFunction(button => button.textContent.includes('已复制'), await copy.elementHandle());
  assert.match(await copy.textContent(), /已复制/);
  const firstToc = page.locator('#toc-links a').first();
  const hash = await firstToc.getAttribute('href');
  await firstToc.click();
  assert.equal(decodeURIComponent(new URL(page.url()).hash), decodeURIComponent(hash), 'TOC link updates the anchor');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: resolve(root, '.validation/note-desktop.png') });

  await page.goto(`${origin}/notes/environ/note_1.html`);
  await page.waitForSelector('.markdown-body.is-rendered');
  assert.equal(await page.locator('#note-content table tbody tr').count(), 17, 'Legacy table rows survive migration');
  assert.equal(await page.locator('#note-content img').count(), 7, 'Legacy figures survive migration');
  assert.ok(!(await page.locator('#note-content').textContent()).includes('description:'), 'Front Matter is not shown as article content');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${origin}/notes/itzjgk/note_4.html`);
  await page.waitForSelector('.markdown-body.is-rendered');
  assert.equal(await page.locator('#note-toc').evaluate(node => node.open), false, 'Mobile TOC starts collapsed');
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(mobileOverflow <= 1, `Mobile horizontal overflow (${mobileOverflow}px)`);
  await page.screenshot({ path: resolve(root, '.validation/note-mobile.png') });

  assert.deepEqual(errors, [], 'No browser JavaScript errors');
  assert.deepEqual(failedResponses, [], 'No failed asset requests');
  console.log(`Validated ${manifest.notes.length} notes, desktop/mobile layouts, code, math, tables, images, TOC and copy controls.`);
} finally {
  if (browser) await browser.close();
  await stopServer();
}
