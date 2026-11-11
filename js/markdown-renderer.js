(() => {
  'use strict';
  const article = document.querySelector('[data-markdown-source]');
  if (!article) return;

  const toc = document.querySelector('#note-toc');
  const tocLinks = document.querySelector('#toc-links');
  const tocCount = document.querySelector('#toc-count');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showError(message) {
    article.replaceChildren();
    const box = document.createElement('div');
    box.className = 'note-error';
    box.setAttribute('role', 'alert');
    const strong = document.createElement('strong');
    strong.textContent = 'Markdown 加载失败 / Unable to load note';
    const text = document.createElement('p');
    text.textContent = message;
    const source = document.createElement('a');
    source.className = 'text-link';
    source.href = article.dataset.markdownSource;
    source.textContent = '打开 Markdown 原文 / Open Markdown source ↗';
    box.append(strong, text, source);
    article.append(box);
    article.setAttribute('aria-busy', 'false');
  }

  function slugify(text) {
    return text.toLowerCase().trim()
      .replace(/<[^>]*>/g, '')
      .replace(/[^\p{Letter}\p{Number}\s-]/gu, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section';
  }

  function prepareHeadings() {
    const used = new Set();
    const headings = [...article.querySelectorAll('h1, h2, h3, h4')];
    const firstHeading = headings[0];
    const pageTitle = document.querySelector('.note-header h1')?.textContent.trim();
    if (firstHeading?.tagName === 'H1' && firstHeading.textContent.trim() === pageTitle) {
      firstHeading.remove();
      headings.shift();
    }
    const items = [];
    headings.forEach(heading => {
      const label = heading.textContent.trim();
      const base = slugify(label);
      let id = base;
      let suffix = 2;
      while (used.has(id) || document.getElementById(id)) id = `${base}-${suffix++}`;
      used.add(id);
      heading.id = id;
      const anchor = document.createElement('a');
      anchor.className = 'heading-anchor';
      anchor.href = `#${id}`;
      anchor.setAttribute('aria-label', `链接到本节：${label}`);
      anchor.textContent = '#';
      heading.append(anchor);
      items.push({ id, label, level: Number(heading.tagName.slice(1)) });
    });
    return items;
  }

  function buildToc(items) {
    tocLinks.replaceChildren();
    if (!items.length) {
      toc.hidden = true;
      return;
    }
    toc.hidden = false;
    toc.open = !window.matchMedia('(max-width: 800px)').matches;
    tocCount.textContent = String(items.length).padStart(2, '0');
    items.forEach(item => {
      const link = document.createElement('a');
      link.href = `#${item.id}`;
      link.textContent = item.label;
      link.className = `toc-level-${item.level}`;
      link.dataset.heading = item.id;
      tocLinks.append(link);
    });

    if ('IntersectionObserver' in window) {
      const links = new Map([...tocLinks.querySelectorAll('a')].map(link => [link.dataset.heading, link]));
      const observer = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        links.forEach(link => link.classList.remove('active'));
        links.get(visible.target.id)?.classList.add('active');
      }, { rootMargin: '-12% 0px -72% 0px', threshold: 0 });
      items.forEach(item => {
        const heading = document.getElementById(item.id);
        if (heading) observer.observe(heading);
      });
    }
  }

  function prepareLinks() {
    article.querySelectorAll('a[href]').forEach(link => {
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    });
  }

  function prepareImages() {
    article.querySelectorAll('img').forEach(image => {
      image.loading = 'lazy';
      image.decoding = 'async';
      if (!image.alt) image.alt = '';
      const paragraph = image.closest('p');
      if (paragraph && paragraph.children.length === 1) paragraph.classList.add('markdown-image');
    });
  }

  function prepareTables() {
    article.querySelectorAll('table').forEach(table => {
      const wrapper = document.createElement('div');
      wrapper.className = 'table-scroll';
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', table.querySelector('caption')?.textContent.trim() || '数据表格');
      table.parentNode.insertBefore(wrapper, table);
      wrapper.append(table);
    });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }

  function prepareCode() {
    article.querySelectorAll('pre').forEach((pre, index) => {
      const code = pre.querySelector('code');
      if (!code) return;
      pre.classList.add('code-block');
      pre.tabIndex = 0;
      pre.setAttribute('aria-label', `代码块 ${index + 1}`);
      try { window.hljs?.highlightElement(code); } catch (_) { /* Plain code remains readable. */ }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy-code';
      button.innerHTML = '<span data-lang="zh" lang="zh-CN">复制</span><span data-lang="en" lang="en">Copy</span>';
      button.addEventListener('click', async () => {
        const original = button.innerHTML;
        try {
          await copyText(code.textContent);
          button.textContent = '已复制 / Copied';
          button.classList.add('copied');
        } catch (_) {
          button.textContent = '复制失败 / Failed';
        }
        window.setTimeout(() => { button.innerHTML = original; button.classList.remove('copied'); }, 1800);
      });
      pre.append(button);
    });
  }

  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(article, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '$', right: '$', display: false }
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
      throwOnError: false
    });
  }

  function updateReadingTime() {
    const target = document.querySelector('[data-reading-time]');
    if (!target) return;
    const cjk = (article.textContent.match(/[\u3400-\u9fff]/g) || []).length;
    const words = (article.textContent.replace(/[\u3400-\u9fff]/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
    const minutes = Number(article.dataset.readingMinutes) || Math.max(1, Math.ceil(cjk / 400 + words / 200));
    target.innerHTML = `<span data-lang="zh" lang="zh-CN">约 ${minutes} 分钟</span><span data-lang="en" lang="en">${minutes} min read</span>`;
  }

  async function render() {
    if (!window.marked || !window.DOMPurify) {
      showError('渲染器未正确加载，请刷新页面重试。 / Renderer assets could not be loaded.');
      return;
    }
    try {
      const response = await fetch(article.dataset.markdownSource);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const source = await response.text();
      const markdown = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
      window.marked.setOptions({ gfm: true, breaks: false });
      const rendered = window.marked.parse(markdown);
      article.innerHTML = window.DOMPurify.sanitize(rendered, {
        USE_PROFILES: { html: true },
        ADD_ATTR: ['target', 'rel'],
        FORBID_TAGS: ['script', 'iframe', 'object', 'embed']
      });
      const headings = prepareHeadings();
      prepareLinks();
      prepareImages();
      prepareTables();
      prepareCode();
      renderMath();
      buildToc(headings);
      updateReadingTime();
      article.setAttribute('aria-busy', 'false');
      article.classList.add('is-rendered');
      if (window.location.hash) {
        const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
        target?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
      window.ScrollTrigger?.refresh();
      window.dispatchEvent(new Event('resize'));
      document.fonts?.ready.then(() => window.dispatchEvent(new Event('resize')));
    } catch (error) {
      showError(`请稍后重试。 / Please try again later. (${error.message})`);
    }
  }

  render();
})();
