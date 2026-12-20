const originalView = document.body.dataset.view === 'original';
const main = document.querySelector('main');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function paragraphs(parent, lines) {
  for (const line of lines) {
    const numbered = !originalView && /^(\d+|[一二三四五六七八九十]+)\.\s+(.+)$/.exec(line);
    if (!numbered) {
      parent.append(element('p', line));
      continue;
    }
    const row = element('p', '', 'numbered-row');
    row.append(element('span', numbered[1], 'number-badge'));
    row.append(element('span', numbered[2]));
    parent.append(row);
  }
}

function accordion(parent, title, className) {
  const details = element('details', '', className);
  const heading = element('summary', '');
  const eventNum = className === 'event' && /^([一二三四五六七八九十]+)、\s*(.+)$/.exec(title);
  if (eventNum) {
    const titleWrap = element('span', '', 'event-title');
    titleWrap.append(element('span', eventNum[1], 'event-badge'));
    titleWrap.append(element('span', eventNum[2]));
    heading.append(titleWrap);
  } else {
    heading.textContent = title;
  }
  details.append(heading);
  const content = element('div', '', 'content');
  const panel = element('div', '', 'accordion-panel');
  panel.append(content);
  details.append(panel);
  const label = className === 'topic' ? title + 'を閉じる' : 'この項目を閉じる';
  const close = element('button', label, 'close-panel');
  close.type = 'button';
  close.setAttribute('aria-label', title + 'を閉じる');
  panel.append(close);
  let animation;
  let expanded = false;

  function toggle(next, returnToHeading = false) {
    const startHeight = details.open ? panel.getBoundingClientRect().height : 0;
    if (animation) animation.cancel();
    animation = null;
    expanded = next;
    details.open = true;
    heading.setAttribute('aria-expanded', String(next));
    if (returnToHeading) heading.focus({ preventScroll: true });

    function finish() {
      details.open = next;
      animation = null;
      if (returnToHeading) heading.scrollIntoView({ block: 'nearest' });
    }

    if (!panel.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const endHeight = next ? panel.scrollHeight : 0;
    animation = panel.animate(
      [{ height: startHeight + 'px' }, { height: endHeight + 'px' }],
      { duration: 500, easing: 'ease-in-out' }
    );
    const current = animation;
    current.onfinish = () => {
      if (animation === current) finish();
    };
  }

  heading.addEventListener('click', event => {
    event.preventDefault();
    toggle(!expanded);
  });
  close.addEventListener('click', () => toggle(false, true));
  parent.append(details);
  return content;
}

function section(id, title, count) {
  const card = element('section', '', 'card');
  card.id = id;
  const heading = element('h2', title);
  if (!originalView) heading.append(element('small', count + '項目'));
  card.append(heading);
  main.append(card);
  return card;
}

const intro = element('div', '', 'intro');
if (originalView) {
  paragraphs(intro, notice.intro);
} else {
  paragraphs(accordion(intro, 'メンテナンスのご案内', 'event'), notice.intro);
}
main.append(intro);
const additions = section('additions', '追加内容', notice.events.length);
for (const event of notice.events) {
  if (!originalView && !event.topics.length && !event.intro.length) continue;
  let body = additions;
  if (originalView) body.append(element('h3', event.title));
  else body = accordion(additions, event.title, 'event');
  paragraphs(body, event.intro);
  for (const topic of event.topics) {
    if (originalView) {
      body.append(element('h4', '【' + topic.title + '】'));
      paragraphs(body, topic.lines);
    } else {
      paragraphs(accordion(body, topic.title, 'topic'), topic.lines);
    }
  }
}
if (!originalView) {
  const shortUpdates = notice.events.filter(event => !event.topics.length && !event.intro.length);
  const extra = accordion(additions, 'その他の追加内容（九〜十七）', 'event');
  const extraLines = shortUpdates.map(event => {
    const m = /^([一二三四五六七八九十]+)、\s*(.+)$/.exec(event.title);
    if (!m) return event.title;
    const clean = m[2].replace(/^\d+\.\s*/, '');
    return m[1] + '. ' + clean;
  });
  paragraphs(extra, extraLines);
}
for (const [id, title, label] of [
  ['adjustments', '調整内容', '調整項目を読む'],
  ['fixes', '修復内容', '不具合の修復項目を読む']
]) {
  const card = section(id, title, notice[id].length);
  paragraphs(originalView ? card : accordion(card, label, 'event'), notice[id]);
}
