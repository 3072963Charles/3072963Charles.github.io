'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const library = document.body.classList.contains('library');
const dark = matchMedia('(prefers-color-scheme: dark)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const themeKey = 'charles-homepage-theme';
const themeButton = $('.theme');
const hasText = value => typeof value === 'string' && value.trim() !== '';

function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
async function readData(file) {
  const response = await fetch('./data/' + file + '.json');
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}
function webUrl(value, absolute = false) {
  if (!hasText(value) || value.trim().startsWith('#')) return null;
  try {
    const url = absolute ? new URL(value) : new URL(value, document.baseURI);
    if (!absolute && location.protocol === 'file:' && value.startsWith('./') && url.protocol === 'file:') return url;
    return /^https?:$/.test(url.protocol) ? url : null;
  } catch { return null; }
}
function linkTo(text, url) {
  const a = node('a', text);
  a.href = url.href;
  if (url.origin !== location.origin) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent += ' ↗';
  }
  return a;
}

let themeTimer;
let userSelected = false;
try { userSelected = ['light','dark'].includes(localStorage.getItem(themeKey)); } catch {}
function applyTheme(theme, animate = true) {
  if (animate) {
    clearTimeout(themeTimer);
    root.classList.add('changing');
    themeTimer = setTimeout(() => root.classList.remove('changing'), 360);
  }
  root.dataset.theme = theme;
  const night = theme === 'dark';
  const label = night ? '切换为浅色外观' : '切换为深色外观';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  $('meta[name="theme-color"]').content = night ? '#101827' : '#fcfaf6';
}
applyTheme(root.dataset.theme, false);
themeButton.addEventListener('click', () => {
  userSelected = true;
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem(themeKey, root.dataset.theme); } catch {}
});
dark.addEventListener('change', e => {
  if (!userSelected) applyTheme(e.matches ? 'dark' : 'light');
});
addEventListener('pageshow', e => {
  if (e.persisted) {
    try {
      const saved = localStorage.getItem(themeKey);
      userSelected = saved === 'light' || saved === 'dark';
      applyTheme(userSelected ? saved : (dark.matches ? 'dark' : 'light'), false);
    } catch {}
  }
  // Let native fragment navigation and history restoration finish before enabling smooth scroll.
  requestAnimationFrame(() => {
    positionHeader();
    root.classList.add('ready');
  });
});
addEventListener('pagehide', () => root.classList.remove('ready'));

const header = $('header');
const about = $('#about');
const homeLinks = all('header nav a[href^="#"]');
let activeSection;
function positionHeader() {
  header.classList.toggle('scrolled', scrollY > 8);
  if (!about) return;
  const section = about.getBoundingClientRect().top < Math.max(innerHeight * .4, header.offsetHeight + 1)
    ? '#about' : '#top';
  if (section === activeSection) return;
  activeSection = section;
  homeLinks.forEach(link => {
    if (link.hash === section) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
positionHeader();
addEventListener('scroll', positionHeader, {passive:true});
addEventListener('resize', positionHeader);
addEventListener('hashchange', positionHeader);

// Keep the ink birds responsive to the pointer, including mid-flight reversals.
function followPointer() {
  const hero = $('.hero');
  const birds = $('.lake .birds');
  const note = $('.annotation');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  if (!hero || !birds || !note) return;
  const axes = [{x:0,v:0,target:0},{x:0,v:0,target:0}];
  let frame = 0, previous = 0;
  function advance(time) {
    const dt = Math.min((time - previous) / 1000, .045);
    previous = time;
    const omega = 15, decay = Math.exp(-omega * dt);
    for (const axis of axes) {
      const delta = axis.x - axis.target;
      const c = axis.v + omega * delta;
      axis.x = axis.target + (delta + c * dt) * decay;
      axis.v = (axis.v - omega * c * dt) * decay;
    }
    const [x,y] = axes.map(axis => axis.x);
    birds.style.translate = (x * 16) + 'px ' + (y * 9) + 'px';
    note.style.translate = (-x * 4) + 'px ' + (-y * 3) + 'px';
    frame = axes.some(axis => Math.abs(axis.v) + Math.abs(axis.x - axis.target) > .001)
      ? requestAnimationFrame(advance) : 0;
  }
  function move(x, y) {
    if (reduced.matches || !pointer.matches) return;
    axes[0].target = x;
    axes[1].target = y;
    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(advance);
    }
  }
  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') move(2 * e.clientX / innerWidth - 1, 2 * e.clientY / innerHeight - 1);
  });
  hero.addEventListener('pointerleave', () => move(0,0));
  reduced.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    axes.forEach(a => { a.target = a.x = a.v = 0; });
    birds.style.translate = note.style.translate = 'none';
  });
}
followPointer();

function fillProfile(site) {
  const name = hasText(site.displayName) ? site.displayName.trim() : 'Charles Hu';
  const articleTitle = $('main article h1');
  if (articleTitle) document.title = articleTitle.textContent + '｜' + name;
  else document.title = library ? '学习分享｜' + name : site.siteTitle || name;
  all('[data-name]').forEach(el => el.textContent = name);
  $('.brand').setAttribute('aria-label', name + ' 个人主页');
  if (!library) {
    for (const [selector, text] of [['.identity', site.identity], ['.lede', site.aboutTitle]]) {
      if (hasText(text)) $(selector).textContent = text;
    }
    $('meta[name="description"]').content = '我是 ' + name + '，' + $('.identity').textContent;
    const paragraphs = Array.isArray(site.about) ? site.about.filter(hasText) : [];
    if (paragraphs.length) $('.bio').replaceChildren(...paragraphs.map(text => node('p', text)));
    const details = [site.intro, site.school, site.studyFocus, site.mentorIntro, site.currentFocus].filter(hasText);
    $('.details').replaceChildren(...details.map(text => node('p', text)));
  }
  const github = webUrl(site.githubUrl, true);
  const email = typeof site.contactEmail === 'string' ? site.contactEmail.trim() : '';
  all('.connections').forEach(links => {
    if (github && /^(www\.)?github\.com$/i.test(github.hostname)) links.append(linkTo('GitHub',github));
    if (/^[^\s@<>?&#]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
      const a = node('a','邮件联系');
      a.href = 'mailto:' + email;
      links.append(a);
    }
    if (links.childElementCount && links.closest('.suggestions')) links.closest('.suggestions').hidden = false;
  });
  const date = $('footer time');
  if (hasText(site.updatedAt)) {
    date.textContent = '更新于 ' + site.updatedAt;
    date.dateTime = site.updatedAt;
  } else date.remove();
  positionHeader();
}
if (location.protocol !== 'file:') readData('site').then(fillProfile).catch(() => {
  // The personal introduction and both pages remain usable with their HTML defaults.
  console.warn('个人信息暂时无法读取，保留静态介绍。');
});
