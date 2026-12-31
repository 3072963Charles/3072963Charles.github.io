'use strict';
const controls = $('.filters');
const results = $('#results');
const emptyState = results.querySelector('.empty');
const sections = all('.sections a');
let category = 'all';
let data;
const published = item => item && item.status === 'published' && hasText(item.title);
function message(text) {
  emptyState.hidden = false;
  emptyState.querySelector('p').textContent = text;
  results.replaceChildren(emptyState);
  results.setAttribute('aria-busy','false');
}
function byDate(field) {
  return (a,b) => String(b[field] || '').localeCompare(String(a[field] || ''));
}
function categoryLabel(id) {
  return data.categories.find(c => c.id === id)?.label || id;
}
function renderEntry(entry, article) {
  const row = node('article');
  const origin = { original:'原创', curated:'整理', recommended:'推荐' };
  const meta = article ? [entry.date, categoryLabel(entry.category)] : [
    entry.featured && '精选', categoryLabel(entry.category), entry.format,
    origin[entry.origin] || entry.origin, entry.audience, entry.updatedAt && '更新于 ' + entry.updatedAt
  ];
  const action = article ? '阅读全文' : entry.format === 'PDF' ? '查看 PDF' : '打开资料';
  const link = linkTo(action, webUrl(entry.url));
  link.setAttribute('aria-label', action + '《' + entry.title + '》');
  row.append(node('p',meta.filter(Boolean).join('  ·  '),'meta'), node('h2',entry.title), node('p',entry.summary),link);
  return row;
}
function renderPath(path) {
  const row = node('article');
  row.append(node('h2',path.title));
  if (path.audience) row.append(node('p','适合' + path.audience));
  if (path.prerequisites) row.append(node('p','开始前需要准备' + path.prerequisites));
  const steps = node('ol');
  for (const step of path.steps) {
    const li = node('li');
    li.append(node('h3',step.title), node('p',step.action));
    if (step.outcome) li.append(node('p',step.outcome));
    const item = data.items.find(i => i.id && i.id === step.resourceId);
    if (item) li.append(linkTo(item.title, webUrl(item.url)));
    steps.append(li);
  }
  row.append(steps);
  if (path.next) row.append(node('p',path.next));
  return row;
}
function browse() {
  const current = sections.find(a => a.hash === location.hash) || sections[0];
  const group = current.hash.substring(1);
  sections.forEach(a => {
    if (a === current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  controls.hidden = group !== 'resources' || !data || !data.categories.length;
  results.setAttribute('aria-label', current.textContent);
  if (!data) return;
  let rows, empty;
  if (group === 'paths') {
    rows = data.paths.map(renderPath);
    empty = '学习路径还在整理中。';
  } else if (group === 'articles') {
    rows = data.articles.map(item => renderEntry(item,true));
    empty = '还没有公开的经验文章。';
  } else {
    all('.filters button').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.id === category)));
    rows = data.items.filter(item => category === 'all' || item.category === category).map(item => renderEntry(item,false));
    empty = category === 'all' ? '资料正在整理中。' : '「' + categoryLabel(category) + '」的资料正在整理中。';
  }
  if (rows.length) results.replaceChildren(...rows);
  else message(empty);
  results.setAttribute('aria-busy','false');
}
function prepare(raw) {
  const list = key => Array.isArray(raw[key]) ? raw[key] : [];
  const linked = entry => published(entry) && hasText(entry.summary) && webUrl(entry.url);
  data = {
    categories: list('categories').filter(c => c && hasText(c.id) && hasText(c.label)),
    items: list('items').filter(linked).sort((a,b) => Number(!!b.featured) - Number(!!a.featured) || byDate('updatedAt')(a,b)),
    paths: list('paths').filter(p => published(p) && Array.isArray(p.steps) && p.steps.length && p.steps.every(s => s && hasText(s.title) && hasText(s.action))),
    articles: list('articles').filter(a => linked(a) && hasText(a.date)).sort(byDate('date'))
  };
  for (const option of [{id:'all',label:'全部'}, ...data.categories]) {
    const button = node('button', option.label);
    button.type = 'button';
    button.dataset.id = option.id;
    button.addEventListener('click', () => { category = option.id; browse(); });
    controls.append(button);
  }
  browse();
}
addEventListener('hashchange', browse);
addEventListener('pageshow', event => { if (event.persisted) browse(); });
browse();
if (location.protocol === 'file:') {
  prepare(JSON.parse(document.getElementById('offline-data').textContent));
} else {
  readData('resources').then(prepare).catch(() => {
    prepare(JSON.parse(document.getElementById('offline-data').textContent));
  });
}
