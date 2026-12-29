/* Movement and memory: sliding, filtering, opening articles, the phone menu.
   Everything on the page is already there without this file. Links lead to real pages, and this makes them slide in.

   State lives in classes on <html>:
     turning   an article is sliding in or out
     reading   an article is open
     open      the phone menu is open
     keys      the keyboard was used last, so the focus outline shows */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, page = $('#page'), full = $('#full'), menuButton = $('#menu-button');
const ids = ['mason', 'work', 'notes'];
const start = $('#mason .head a').pathname;                         // the front page's address
const tiles = new Map($$('.item').map(a => [a.pathname, a]));       // article address -> its tile
const sectionOf = path => tiles.get(path).closest('section').id;

/* ---- keys or pointer: which was used last decides whether the outline shows ---- */
addEventListener('keydown', e => { if (/^(Tab|Enter|Escape)$/.test(e.key) && !e.metaKey) root.classList.add('keys'); }, true);
addEventListener('pointerdown', () => root.classList.remove('keys'), true);

/* ---- where things rest ---- */
const phone = matchMedia('(max-width:900px)'), still = matchMedia('(prefers-reduced-motion:reduce)');
const pad = () => parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
const top = el => el.getBoundingClientRect().top + scrollY - pad();
const rest = id => id === 'mason' ? 0 : top($(`#${id} .rows`));

/* ---- slide: one eased movement for every jump, handed back the moment you scroll ---- */
let run = 0, grip = 0;                       // grip: a finger has caught the page mid-slide (see below)
const halt = snap => { cancelAnimationFrame(run); run = grip = 0; root.style.scrollSnapType = snap; };
const hold = () => halt('none'), stop = () => halt('');       // hold: stay right here, even between two stops
function slide(to) {
  hold();
  to = Math.max(0, Math.min(to, root.scrollHeight - innerHeight));
  const from = scrollY, dist = to - from;
  if (Math.abs(dist) < 1) return stop();
  if (still.matches) { scrollTo(0, to); return stop(); }
  const time = Math.min(1100, 520 + Math.abs(dist) * .22), t0 = performance.now();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
  const step = now => {
    const t = Math.min(1, Math.max(0, (now - t0) / time));
    scrollTo(0, from + dist * ease(t));
    if (t < 1) run = requestAnimationFrame(step); else stop();
  };
  run = requestAnimationFrame(step);
}
addEventListener('wheel', stop, { passive: true });
addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) stop(); });

/* a finger that catches the page mid-slide holds it right there. Locking comes back once the finger has let go and the page is
   at rest, and where locking is firm (--snap in tokens.css) the page glides to the nearest stop, so it doesn't jump */
addEventListener('touchstart', () => {
  if (run) { hold(); grip = 1; }
  else if (grip) grip++;
}, { passive: true });
async function letGo(e) {
  const mine = grip;
  if (!mine || e.touches.length) return;
  for (let y; y !== scrollY;) { y = scrollY; await wait(100); }
  if (grip !== mine) return;                 // touched again, or something else is moving the page
  if (getComputedStyle(root).getPropertyValue('--snap').trim() !== 'mandatory') return stop();
  const near = [0, ...$$('.item').filter(a => !a.hidden).map(top)].map(y => [Math.abs(y - scrollY), y]);
  slide(near.sort((a, b) => a[0] - b[0])[0][1]);
}
for (const e of ['touchend', 'touchcancel']) addEventListener(e, letGo, { passive: true });

/* ---- which section are we in ---- */
let active = '';
function light(now) {
  active = now;
  for (const a of $$('.head > :first-child a, .menu a')) a.setAttribute('aria-current', a.hash === '#' + now);
}
function read() {
  if (here || settle) return;                // an article is open, or on its way
  const probe = phone.matches ? pad() / 2 : innerHeight / 2;
  const at = id => $(`#${id} .rows`).getBoundingClientRect().top - (phone.matches ? pad() : 0) <= probe;
  const now = at('notes') ? 'notes' : at('work') ? 'work' : 'mason';
  const leave = Math.min(1, Math.max(0, scrollY / (innerHeight * .3)));
  root.style.setProperty('--leave', leave.toFixed(3));
  $('.links').style.visibility = !phone.matches && leave === 1 ? 'hidden' : '';
  if (now !== active) light(now);
}
addEventListener('scroll', read, { passive: true });
addEventListener('resize', read);

/* ---- fetch an article from its own page, as soon as its tile is reached for ---- */
const articles = new Map();
function load(path) {
  if (!articles.has(path)) articles.set(path, fetch(path)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(text => {
      const doc = new DOMParser().parseFromString(text, 'text/html');
      return { title: doc.title, html: $('#full', doc).innerHTML };
    })
    .catch(e => { articles.delete(path); throw e; }));
  return articles.get(path);
}
function warm(e) {
  const a = e.target.closest?.('.item');
  if (!a || articles.has(a.pathname)) return;
  load(a.pathname).catch(() => {});
  new Image().src = a.pathname + (phone.matches ? 'tile.jpg' : 'wide.jpg');
}
addEventListener('pointerover', warm, { passive: true });
addEventListener('focusin', warm);

/* ---- open and close an article: it lives to the right of its tile ---- */
let here = '', from = 0, size = '', pushed = false, settle = null, wanted = '';
const heads = $$('.head'), screenSize = () => innerWidth + 'x' + innerHeight;
const url = id => history.replaceState(null, '', start + '#' + id);

function turn(steps, done) {                 // run every movement together, then change the layout in the same frame
  const moves = steps.map(([el, frames]) => el.animate(frames, { duration: 620, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'both' }));
  const end = settle = () => { settle = null; done(); for (const m of moves) m.cancel(); };
  if (still.matches) return end();
  Promise.all(moves.map(m => m.finished)).then(() => settle === end && end(), () => {});
}
function sideways(open, shift) {             // shift: how far each docked heading has to travel, on desktop
  const wide = root.clientWidth - (phone.matches ? 0 : $('#work .rows').getBoundingClientRect().left - parseFloat(getComputedStyle(page).columnGap));
  const go = (el, ...frames) => [el, open ? frames : frames.reverse()];
  const at = x => ({ translate: `${x}px 0px` }), see = n => ({ opacity: n });
  const back = $('.back'), links = $('.links'), body = $('.body', full);
  return [
    ...$$('.statement, .next, .rows').map(el => go(el, at(0), at(-wide))),
    go(body, at(wide), at(0)),
    go(back, at(wide), at(0)),
    ...(phone.matches
      ? [go($('.name'), at(wide), at(0)), ...[...heads, links, menuButton].map(el => go(el, at(0), at(-wide)))]   // the bar moves with the content
      : [go(links, see(getComputedStyle(links).opacity), see(0), see(0)), ...heads.map((el, i) => go(el, at(0), { translate: `0px ${shift[i]}px` }))])
  ];
}
async function visit(path, push = true) {    // open an article once its text is here
  wanted = path;
  let article;
  try { article = await load(path); } catch { return location.assign(path); }   // no slide, but still the page
  if (wanted === path) open(path, article, push);
}
function open(path, article, push) {
  settle?.(); stop();
  if (push) {
    history.scrollRestoration = 'manual';
    history.pushState({ page: path }, '', path);
  }
  pushed = history.state?.page === path;
  const swap = here;
  if (!swap) { from = scrollY; size = screenSize(); }
  here = path;
  full.innerHTML = article.html;
  document.title = article.title;
  light(sectionOf(path));
  if (swap) return scrollTo(0, 0);
  full.style.setProperty('--at', from + 'px');
  root.classList.add('turning');
  turn(sideways(true, heads.map(el => parseFloat(getComputedStyle(el).top) - el.getBoundingClientRect().top)), () => {
    const moved = scrollY - from;            // keep any scrolling done on the way in
    root.classList.replace('turning', 'reading');
    scrollTo(0, Math.max(0, moved));
    $$('.name, #full-title').find(h => h.getClientRects().length).focus({ preventScroll: true });
  });
}
function close(to) {
  if (!here) return;
  settle?.(); stop();
  const tile = tiles.get(here), was = scrollY, docked = heads.map(el => el.getBoundingClientRect().top);
  here = '';
  document.title = page.dataset.title;
  root.classList.replace('reading', 'turning');
  let y = to ? rest(to) : size === screenSize() ? from : top(tile);
  if (!phone.matches && to !== 'mason') y = Math.max(y, rest('work'));   // come back to the grid, never between rows
  scrollTo(0, y);
  full.style.setProperty('--at', scrollY - was + 'px');
  read();
  turn(sideways(false, heads.map((el, i) => docked[i] - el.getBoundingClientRect().top)), () => {
    root.classList.remove('turning');
    full.innerHTML = '';
    if (!to) tile.focus({ preventScroll: true });
    history.scrollRestoration = 'auto';
    read();
  });
}
function back() {
  const path = here, section = sectionOf(path);
  if (!pushed) { close(); return url(section); }
  pushed = false;
  history.back();                            // so the browser's own Back does the same thing
  setTimeout(() => { if (here === path) { close(); url(section); } }, 250);
}
function go(id) {
  wanted = '';
  menu(false);
  here ? close(id) : slide(rest(id));
  url(id);
}

/* ---- filters: the rail holds still, the content changes ---- */
const wait = ms => new Promise(r => setTimeout(r, ms));
async function filter(id, button) {
  const apply = () => {
    for (const b of $$(`#${id} .filters button`)) b.setAttribute('aria-pressed', b === button);
    for (const a of $$(`#${id} .item`)) a.hidden = !!button.dataset.filter && a.dataset.kind !== button.dataset.filter;
  };
  wanted = '';
  settle?.(); if (run || grip) hold();
  if (here) { apply(); return go(id); }      // choosing a filter also leaves the article
  if (active === id) {
    if (!still.matches) { page.classList.add('swap'); await wait(200); }
    root.style.scrollSnapType = 'none';
    apply();
    scrollTo(0, rest(id));
    root.style.scrollSnapType = '';
    page.classList.remove('swap');
  } else {
    const before = active === 'mason' ? 0 : rest(active);
    apply();
    if (active !== 'mason') scrollBy(0, rest(active) - before);
    slide(rest(id));
  }
}

/* ---- menu ---- */
function menu(open) {
  root.classList.toggle('open', open);
  page.inert = open;
  menuButton.setAttribute('aria-expanded', open);
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
}
menuButton.addEventListener('click', () => menu(!root.classList.contains('open')));
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (root.classList.contains('open')) { menu(false); menuButton.focus(); }
  else if (here) back();
});
phone.addEventListener('change', () => { settle?.(); menu(false); if (!here) { active = ''; read(); } });

/* ---- clicks ---- */
document.addEventListener('click', e => {
  const button = e.target.closest('.filters button');
  if (button) return filter(button.closest('section').id, button);
  if (e.target.closest('#next')) return slide(rest('work'));
  const a = e.target.closest('a[href]');
  if (!a || a.origin !== location.origin || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const id = a.hash.slice(1);
  if (a.matches('.back')) { e.preventDefault(); if (here) back(); }
  else if (tiles.has(a.pathname)) { e.preventDefault(); if (a.pathname !== here) visit(a.pathname); }
  else if (a.pathname === start && ids.includes(id)) { e.preventDefault(); go(id); }
});

/* ---- addresses: every section and every article has one, and the browser's Back and Forward work ---- */
addEventListener('popstate', () => {
  const path = location.pathname, id = location.hash.slice(1);
  if (tiles.has(path)) { if (path !== here) visit(path, false); return; }
  wanted = '';
  if (here) close();
  else if (ids.includes(id)) slide(rest(id));
});
{
  const path = location.pathname, id = location.hash.slice(1);
  if (tiles.has(path)) {                     // the page was opened at an article
    here = path;
    history.scrollRestoration = 'manual';
    pushed = history.state?.page === path;
    articles.set(path, Promise.resolve({ title: document.title, html: full.innerHTML }));
    light(sectionOf(path));
  } else if (ids.includes(id)) scrollTo(0, rest(id));
}
read();
}
