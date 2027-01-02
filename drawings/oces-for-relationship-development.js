// The pictures of "OCEs for relationship development". The drawings are made here. The main picture uses real screens of
// Cerebro, from the research group's project page, kept in the folder of the same name, whole, in gray, and with names covered.
// All of them: node drawings/oces-for-relationship-development.js       Some: add their names, such as tile oce-phone

const { ink, graphite, text, paper, ground, behind, box, label, svg, image, block, line, draw } = require('./kit');

const wide = [744, 245], onPhone = [342, 358];

/* ---- a photo of a café table from above, 100 × 100. Everyone has a cup, and something of their own beside it ---- */

const cup = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${paper}"/><circle cx="${x}" cy="${y}" r="${r * .68}" fill="${ink}"/>` + line(`M${x + r} ${y}h${r * .5}`, r * .32, paper);
const plate = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${paper}"/><circle cx="${x}" cy="${y}" r="${r * .5}" fill="${text}"/>` +
  line(`M${x - r * 1.35} ${y - r * .75}v${r * 1.5}M${x + r * 1.35} ${y - r * .75}v${r * 1.5}`, 3, paper);
const book = (x, y, w, h) => block(x, y, w, h, paper) + line(`M${x + w / 2} ${y}v${h}`, 1.5, text) +
  [.25, .42, .59].map(at => block(x + w * .1, y + h * at, w * .3, 2, text) + block(x + w * .6, y + h * at, w * .3, 2, text)).join('');
const photo = (x, y, size, own, table = behind) => {
  const items = own === 'plate' ? cup(70, 27, 13) + plate(40, 64, 20) : cup(28, 68, 13) + book(42, 22, 42, 32);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">${block(0, 0, 100, 100, table)}${items}</svg>`;
};

/* ---- one screen: the prompt in ink, a photo, and its caption ---- */

const screen = (x, y, w, own) => block(x, y, w, w * 1.62, paper) + block(x + w * .1, y + w * .14, w * .66, w * .05, ink) + block(x + w * .1, y + w * .24, w * .44, w * .05, ink) +
  photo(x + w * .1, y + w * .4, w * .8, own) + block(x + w * .1, y + w * 1.3, w * .7, w * .035, text) + block(x + w * .1, y + w * 1.39, w * .5, w * .035, text);

/* ---- how an OCE works, in three steps ---- */

const arrow = (x, y, long = 34) => line(`M${x} ${y}h${long}m-9 -8l9 8-9 8`);
const moment = (x, y, size) => photo(x, y, size, 'plate') + photo(x + size + 12, y, size, 'book');
const both = (x, y, w) => block(x, y, w, w * 1.62, paper) + [['plate', .1], ['book', .86]].map(([own, at]) =>
  photo(x + w * .1, y + w * at, w * .46, own) + [0, .1, .2].map((down, i) => block(x + w * .64, y + w * (at + .04 + down), w * (i === 2 ? .16 : .26), w * .035, text)).join('')).join('');

/* ---- two conversations. Ink is a detail the other person can relate to ---- */

const general = (x, y, w, u) => block(x, y, w, 62 * u, paper) + [14, 27, 40].map((at, i) => block(x + 14 * u, y + at * u, (w - 28 * u) * [1, .92, .6][i], 6 * u, text)).join('');
const detailed = (x, y, w, u, own) => block(x, y, w, 62 * u, paper) + photo(x + 8 * u, y + 8 * u, 46 * u, own) + block(x + 64 * u, y + 14 * u, w - 82 * u, 7 * u, ink) +
  block(x + 64 * u, y + 29 * u, (w - 82 * u) * .8, 6 * u, text) + block(x + 64 * u, y + 42 * u, (w - 82 * u) * .5, 6 * u, text);
const talk = (x, y, u, message) => message(x, y, 200 * u, u, 'plate') + message(x + 70 * u, y + 84 * u, 200 * u, u, 'book');

/* ---- prompts that go deeper, one step at a time ---- */

const depth = (x, y, w, fall, steps, u, size) => {                    // each step is lower and longer than the last
  const step = (w + 12 * u) / steps, full = step - 12 * u, at = i => [x + i * step, y + i * fall];
  const cards = Array.from({ length: steps }, (_, i) => {
    const [left, top] = at(i);
    return block(left, top, full, (40 + i * 14) * u, paper) + block(left + 12 * u, top + 11 * u, (full - 24 * u) * .8, 6 * u, ink) +
      Array.from({ length: i + 1 }, (_, n) => block(left + 12 * u, top + (25 + n * 14) * u, (full - 24 * u) * (n === i ? .6 : 1), 6 * u, text)).join('');
  }).join('');
  const [left, top] = at(steps - 1);
  return svg(0, 0, 744, [744, 400], cards) + label('A small detail', x, y - size * 1.9, size) + label('A personal story', left, top - size * 1.9, size);
};

/* ---- real screens of the app, each 281 × 578 ---- */

const app = (name, x, y, w) => box(x, y, w, w * 578 / 281, `background:${paper}`, `<div style="mix-blend-mode:multiply">${image(`oces-for-relationship-development/${name}.png`, 0, 0, w, w * 578 / 281)}</div>`);
const row = (names, width, y, w, gap) => names.map((name, i) => app(name, (width - names.length * w - (names.length - 1) * gap) / 2 + i * (w + gap), y, w)).join('');

draw('content/_work/oces-for-relationship-development', {
  tile: [560, 420, () => row(['list', 'prompt', 'chat'], 560, 89.4, 117.4, 12), behind],
  wide: [752, 320, () => row(['list', 'prompt', 'chat'], 752, 46.5, 107, 16), behind],

  oce: [...wide, () => svg(0, 0, 744, [744, 245], moment(34, 92, 88) + arrow(270, 136) + screen(352, 62, 98, 'plate') + arrow(498, 136) + both(581, 62, 98)) +
    label('Two similar moments', 34, 28) + label('A photo and a caption', 352, 28) + label('Each sees the other’s', 581, 28)],
  'oce-phone': [...onPhone, () => svg(0, 0, 342, [342, 358], moment(20, 38, 76) + line('M69 122v26m-7 -8l7 8 7-8') + screen(20, 184, 98, 'plate') + arrow(142, 263, 32) + both(200, 184, 98)) +
    label('Two similar moments', 20, 14, 12.5) + label('A photo and a caption', 20, 160, 12.5) + label('Each sees the other’s', 200, 160, 12.5)],

  situated: [...wide, () => svg(0, 0, 744, [744, 245], talk(34, 58, 1.1, general) + talk(413, 58, 1.1, detailed)) + label('Outside the situation', 34, 28) + label('Inside the situation', 413, 28)],
  'situated-phone': [...onPhone, () => svg(0, 0, 342, [342, 358], talk(24, 44, .86, general) + talk(24, 214, .86, detailed)) + label('Outside the situation', 24, 18, 13) + label('Inside the situation', 24, 188, 13)],

  prompts: [...wide, () => depth(34, 54, 676, 29, 4, 1.08, 14)],
  'prompts-phone': [...onPhone, () => depth(20, 58, 302, 88, 3, 1, 12.5)],
});
