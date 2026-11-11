(() => {
  'use strict';
  const container = document.querySelector('#notes-list');
  if (!container) return;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function bilingual(zh, en) {
    const wrapper = document.createElement('span');
    const chinese = element('span', '', zh);
    chinese.dataset.lang = 'zh';
    chinese.lang = 'zh-CN';
    const english = element('span', '', en);
    english.dataset.lang = 'en';
    english.lang = 'en';
    wrapper.append(chinese, english);
    return wrapper;
  }
  function noteCard(note, index) {
    const link = element('a', 'note-link');
    link.href = note.url;
    link.append(element('span', 'note-index', String(index).padStart(2, '0')));
    const body = element('div', 'note-text');
    body.append(element('h3', '', note.title));
    if (note.description) body.append(element('p', 'note-excerpt', note.description));
    const meta = element('div', 'note-meta');
    if (note.date) {
      const time = element('time', '', note.date);
      time.dateTime = note.date;
      meta.append(time);
    }
    meta.append(bilingual('中文原文', 'Written in Chinese'));
    meta.append(bilingual(`约 ${note.minutes} 分钟`, `${note.minutes} min read`));
    meta.append(bilingual('阅读笔记', 'Read note'));
    body.append(meta);
    link.append(body, element('span', 'note-card-arrow', '→'));
    return link;
  }

  async function load() {
    try {
      const response = await fetch('notes/manifest.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const manifest = await response.json();
      const groups = new Map();
      manifest.notes.forEach(note => {
        const key = `${note.categoryOrder}:${note.categoryZh}:${note.categoryEn}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(note);
      });
      container.replaceChildren();
      let index = 1;
      groups.forEach(notes => {
        const section = element('section', 'notes-section');
        const title = element('h2');
        title.append(bilingual(notes[0].categoryZh, notes[0].categoryEn));
        section.append(title);
        notes.forEach(note => section.append(noteCard(note, index++)));
        container.append(section);
      });
      const count = document.querySelector('[data-notes-count]');
      if (count) count.textContent = String(manifest.notes.length).padStart(2, '0');
      window.ScrollTrigger?.refresh();
      window.dispatchEvent(new Event('resize'));
    } catch (error) {
      const message = element('p', 'note-error', `笔记目录加载失败，请刷新重试。 / Unable to load notes. (${error.message})`);
      container.replaceChildren(message);
    }
  }
  load();
})();
