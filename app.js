const originalView = document.body.dataset.view === 'original';
const main = document.querySelector('main');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function paragraphs(parent, lines) {
  for (const line of lines) parent.append(element('p', line));
}

function accordion(parent, title, className) {
  const details = element('details', '', className);
  details.append(element('summary', title));
  const content = element('div', '', 'content');
  details.append(content);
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
  paragraphs(extra, shortUpdates.map(event => event.title));
}
for (const [id, title, label] of [
  ['adjustments', '調整内容', '調整項目を読む'],
  ['fixes', '修復内容', '不具合の修復項目を読む']
]) {
  const card = section(id, title, notice[id].length);
  paragraphs(originalView ? card : accordion(card, label, 'event'), notice[id]);
}
