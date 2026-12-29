/* The Goat of Many Colors pairing tool. The herd arrives in the page itself
   (site-worker.js fills #gmc-herd from the goats table; see site/coat-genes.js),
   the genetics live in model.js. */
import { labels, predict, treemap } from './model.js';

const find = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const title = (key) => key.split('+').map((k) => labels[k]).join(' + ');
const percent = (n) => `${Number((100 * n).toFixed(1))}%`;
const sexName = (sex) => (sex === 'buck' ? 'Buck' : 'Doe');

const about = {
  black: 'A solid black base.',
  gold: 'Cream to deep gold. Gold covers any other pattern.',
  swiss: 'A dark body with light face stripes and legs.',
  buckskin: 'A lighter body with a dark cape and dark markings.',
  chamoisee: 'A brown body with a dark stripe down the back and dark legs.',
  'cou-blanc': 'A pale front half and darker hindquarters.',
};
const describe = (key) => key.includes('+')
  ? 'The light areas of both patterns show, and black stays only where both are black. The kid is often lighter than either pattern and can be hard to tell from a single one.'
  : about[key];

// Where the face is in each example portrait, so crops keep it in view.
const framing = {
  gold: 36, black: 81, buckskin: 87, swiss: 96, 'buckskin+swiss': 88, 'cou-blanc': 15, chamoisee: 20,
  'cou-blanc+swiss': 15, 'buckskin+cou-blanc': 16, 'buckskin+chamoisee': 89, 'chamoisee+cou-blanc': 90,
  'chamoisee+swiss': 94,
};
const kid = (key) => `<img src="/assets/gmc/kids/${key}.webp" style="--focus:${framing[key]}%;--portrait:${(framing[key] + 50) / 2}%" alt="">`;

let data = null;
try { data = JSON.parse(find('#gmc-herd').textContent); } catch { /* shown below */ }
const goats = (data && data.goats) || [];
const usable = (sex) => goats.filter((g) => g.sex === sex && g.options);
const byId = (id) => goats.find((g) => g.id === id);

const app = find('#gmc-app');
const map = find('.gmc-map');
const dialog = find('.gmc-dialog');
let buck, doe, predictions;

function avatar(g) {
  if (!g.photo) return '<span class="gmc-av"></span>';
  if (!g.focus) return `<span class="gmc-av"><img src="${esc(g.photo)}" alt=""></span>`;
  const [x, y, w] = g.focus;
  return `<span class="gmc-av"><img class="gmc-framed" src="${esc(g.photo)}" alt="" style="width:${10000 / w}%;transform:translate(-${x}%,-${y}%)"></span>`;
}

const norm = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const isParent = (parent, name) => !!norm(name) && [parent.name, parent.registered].some((v) => norm(v) === norm(name));

function layout() {
  const width = map.clientWidth, height = map.clientHeight;
  if (!width || !height || !predictions) return;
  treemap(predictions.map((p) => p.probability), width, height).forEach((box, i) => {
    const tile = map.children[i];
    for (const [k, v] of Object.entries(box)) tile.style[k] = `${v}px`;
    tile.classList.toggle('gmc-small', box.width < 110 || box.height < 80);
  });
}
new ResizeObserver(() => requestAnimationFrame(layout)).observe(map);

function render(remember) {
  predictions = predict(buck.options, doe.options);
  for (const g of [buck, doe]) {
    find(`[data-pick="${g.sex}"]`).innerHTML = `${avatar(g)}<span class="gmc-who"><span class="label">${sexName(g.sex)}</span><b>${esc(g.name)}</b><small>${esc(g.coat)}</small></span><span class="gmc-chev" aria-hidden="true">▼</span>`;
  }
  find('.gmc-warning').hidden = !(isParent(buck, doe.sire) || isParent(doe, buck.dam));
  map.innerHTML = predictions.map((p, i) =>
    `<button type="button" data-result="${i}" aria-label="${percent(p.probability)} ${title(p.key)}. How it could happen">${kid(p.key)}${i ? '' : '<span class="gmc-tag">AI example</span>'}<span class="gmc-tile"><b>${percent(p.probability)}</b><span>${title(p.key)}</span></span></button>`).join('');
  find('.gmc-odds').innerHTML = predictions.map((p, i) =>
    `<li><button type="button" data-result="${i}" aria-haspopup="dialog"><b>${title(p.key)}</b><em>${percent(p.probability)}</em><small>${esc(describe(p.key))}</small></button></li>`).join('');
  find('.gmc-parents-notes').innerHTML = [buck, doe].map((g) =>
    `<h3>${esc(g.name)}: ${esc(g.options.map((pair) => pair.map((k) => labels[k]).join(' / ')).join(' or '))}</h3><p>${esc(g.note)} <a href="${esc(g.url)}">${esc(g.name)}’s page</a></p>`).join('');
  const guessed = [buck, doe].filter((g) => g.assumed).map((g) => g.name);
  const note = find('.gmc-assumed');
  note.hidden = !guessed.length;
  note.textContent = guessed.length
    ? `These odds rest on a guess about the hidden gene ${guessed.join(' and ')} ${guessed.length > 1 ? 'carry' : 'carries'}. A different gene would change them.`
    : '';
  find('.gmc-status').textContent = `${buck.name} and ${doe.name}: ${predictions.map((p) => `${title(p.key)} ${percent(p.probability)}`).join(', ')}`;
  layout();
  if (remember) history.replaceState(null, '', `?buck=${encodeURIComponent(buck.id)}&doe=${encodeURIComponent(doe.id)}`);
}

function open(heading, content) {
  dialog.innerHTML = `<div class="gmc-head"><h2 id="gmc-dialog-title">${esc(heading)}</h2><button type="button" data-action="close" aria-label="Close">×</button></div><div class="gmc-body">${content}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function picker(sex) {
  const selected = sex === 'buck' ? buck : doe;
  open(`Choose a ${sex}`, `<div class="gmc-list">${goats.filter((g) => g.sex === sex).map((g) =>
    `<div class="gmc-row"><button type="button" data-select="${esc(g.id)}"${g.options ? '' : ' disabled'}${g.id === selected.id ? ' aria-current="true"' : ''}>${avatar(g)}<span class="gmc-who"><b>${esc(g.name)}${g.id === selected.id ? ' ✓' : ''}</b><small>${esc(g.coat)}${g.options ? '' : (g.coat ? ' · ' : '') + 'Coat details not added yet'}</small></span></button><a href="${esc(g.url)}">Profile</a></div>`).join('')}</div>`);
}

function details(p) {
  open(`${title(p.key)} · ${percent(p.probability)}`, `${kid(p.key)}<p><small>AI-made example.</small></p><p>${esc(describe(p.key))}</p>
    <table><caption>How it could happen</caption><thead><tr><th scope="col">From ${esc(buck.name)}</th><th scope="col">From ${esc(doe.name)}</th><th scope="col">Chance</th></tr></thead>
    <tbody>${p.paths.map((path) => `<tr><td>${labels[path.paternal]}</td><td>${labels[path.maternal]}</td><td>${percent(path.probability)}</td></tr>`).join('')}</tbody></table>
    <p>${buck.assumed || doe.assumed ? 'If the genes we have assumed are right, this' : 'This'} is the chance for each kid. One litter can look quite different.</p>`);
}

function shuffle() {
  const bucks = usable('buck'), does = usable('doe');
  const size = bucks.length * does.length;
  if (size < 2) return;
  const at = bucks.indexOf(buck) * does.length + does.indexOf(doe);
  const next = (at + 1 + Math.floor(Math.random() * (size - 1))) % size;
  buck = bucks[Math.floor(next / does.length)];
  doe = does[next % does.length];
  render(true);
}

if (!usable('buck').length || !usable('doe').length) {
  find('#gmc-empty').hidden = false;
} else {
  const query = new URLSearchParams(location.search);
  const choose = (sex) => {
    for (const id of [query.get(sex), data.first && data.first[sex]]) {
      const g = id && byId(id);
      if (g && g.sex === sex && g.options) return g;
    }
    return usable(sex)[0];
  };
  buck = choose('buck');
  doe = choose('doe');
  app.hidden = false;
  render(false);

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !button.closest('.gmc')) return;
    const d = button.dataset;
    if (d.pick) picker(d.pick);
    if (d.result !== undefined) details(predictions[d.result]);
    if (d.select) {
      const g = byId(d.select);
      if (g.sex === 'buck') buck = g; else doe = g;
      dialog.close();
      render(true);
      find(`[data-pick="${g.sex}"]`).focus({ preventScroll: true });
    }
    if (d.action === 'shuffle') shuffle();
    if (d.action === 'close') dialog.close();
  });
  // A click on the dimmed backdrop closes the dialog.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
}
