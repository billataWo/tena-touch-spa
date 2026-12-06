#!/usr/bin/env node
/* =====================================================
   Tena Touch — shared layout sync

   The site header (navbar + mobile menu) and footer (footer + floating buttons)
   live in partials/header.html and partials/footer.html. This script copies them
   into every page, between marker comments, so the pages stay plain static HTML
   but can't drift apart.

     node tools/build-layout.js           update all pages
     node tools/build-layout.js --check   exit 1 if any page is out of date

   Per-page adjustments made automatically:
     - the current page's nav link gets class="active" + aria-current="page"
     - pages listed in SOLID_NAV_PAGES get a solid navbar (no dark hero behind it)
     - <!-- unless:page.html --> … <!-- /unless --> blocks are dropped on that page
   ===================================================== */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PAGES = ['index.html', 'services.html', 'about.html', 'gallery.html', 'contact.html', 'booking.html'];
const SOLID_NAV_PAGES = ['booking.html'];

const REGIONS = {
  header: { partial: 'partials/header.html' },
  footer: { partial: 'partials/footer.html' },
};

const checkOnly = process.argv.includes('--check');

const startMarker = name =>
  `<!-- layout:${name} — generated from ${REGIONS[name].partial}; edit there, then run: node tools/build-layout.js -->`;
const endMarker = name => `<!-- /layout:${name} -->`;
const regionRe = name => new RegExp(`([ \\t]*)<!-- layout:${name}\\b[^>]*-->[\\s\\S]*?<!-- \\/layout:${name} -->`);

function render(name, page, indent) {
  let html = fs.readFileSync(path.join(ROOT, REGIONS[name].partial), 'utf8').replace(/\r\n/g, '\n').trim();

  // Conditional blocks
  html = html.replace(/<!-- unless:([\w.-]+) -->\n?([\s\S]*?)<!-- \/unless -->\n?/g,
    (_, skipOn, body) => (skipOn === page ? '' : body));

  if (name === 'header') {
    // Mark the current page in both navs
    html = html
      .split(`<a href="${page}" data-i18n`).join(`<a href="${page}" class="active" aria-current="page" data-i18n`)
      .split(`<a href="${page}" class="btn`).join(`<a href="${page}" aria-current="page" class="btn`);
    if (SOLID_NAV_PAGES.includes(page)) {
      html = html.replace('<nav class="navbar" id="navbar"', '<nav class="navbar scrolled" data-solid id="navbar"');
    }
  }

  const body = html.replace(/\n{3,}/g, '\n\n').split('\n').map(l => (l ? indent + l : l)).join('\n');
  return `${indent}${startMarker(name)}\n${body}\n${indent}${endMarker(name)}`;
}

/* One-time migration: wrap the hand-written blocks in markers and add <main>. */
function migrate(src, page) {
  if (!regionRe('header').test(src)) {
    const m = /([ \t]*)<nav class="navbar[\s\S]*?<\/nav>\s*<nav class="nav-mobile[\s\S]*?<\/nav>/.exec(src);
    if (!m) throw new Error(`${page}: could not find navbar + mobile nav to migrate`);
    src = src.replace(m[0], `${m[1]}${startMarker('header')}\n${m[1]}${endMarker('header')}\n\n${m[1]}<main id="main" tabindex="-1">`);
  }
  if (!regionRe('footer').test(src)) {
    const m = /([ \t]*)<footer[\s\S]*?<button class="music-toggle[\s\S]*?<\/button>/.exec(src);
    if (!m) throw new Error(`${page}: could not find footer … music toggle to migrate`);
    const leftover = m[0].replace(/<footer[\s\S]*?<\/footer>/, '')
      .replace(/<div class="float-book[\s\S]*?<\/span>\s*<\/div>/, '')
      .replace(/<button class="music-toggle[\s\S]*?<\/button>/, '').trim();
    if (leftover) throw new Error(`${page}: unexpected markup between footer and music toggle:\n${leftover}`);
    src = src.replace(m[0], `${m[1]}</main>\n\n${m[1]}${startMarker('footer')}\n${m[1]}${endMarker('footer')}`);
  }
  return src;
}

let stale = [];
for (const page of PAGES) {
  const file = path.join(ROOT, page);
  const raw = fs.readFileSync(file, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const original = raw.replace(/\r\n/g, '\n');

  let src = migrate(original, page);
  for (const name of Object.keys(REGIONS)) {
    src = src.replace(regionRe(name), (_, indent) => render(name, page, indent));
  }

  if (src !== original) {
    stale.push(page);
    if (!checkOnly) fs.writeFileSync(file, src.replace(/\n/g, eol));
  }
}

if (checkOnly) {
  if (stale.length) {
    console.error(`Out of date: ${stale.join(', ')}\nRun: node tools/build-layout.js`);
    process.exit(1);
  }
  console.log('All pages match the shared layout.');
} else {
  console.log(stale.length ? `Updated: ${stale.join(', ')}` : 'All pages already up to date.');
}
