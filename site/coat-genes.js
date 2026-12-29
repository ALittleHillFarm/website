/**
 * Coat pattern genes for the Goat of Many Colors page.
 *
 * Which two Agouti copies a goat is taken to carry, in this order:
 *   1. what was chosen in the admin (Goats tab, "Coat gene 1" and "2")
 *   2. the family reasoning below, while the goat's recorded colour is still
 *      the one it was worked out from
 *   3. a reading of the "Colour & markings" text, marked as an estimate
 *   4. nothing: the goat is listed but cannot be picked
 *
 * `options` is a list of equally likely [copy, copy] pairs.
 */
import { labels } from '../assets/gmc/model.js';
import { smallImg, goatHref } from './goats.js';

export const GENES = Object.keys(labels);

/** By goat id: the colour text it was read from, the pairs, why, and where the face is in the main photo. */
export const FAMILY = {
  'royal-tea': {
    colour: 'Cou Blanc',
    options: [['cou-blanc','black']],
    assumed: true,
    photo: '/media/1a05dea3-ec51-4ef3-8c22-d82252bd8d2d.jpg', focus: [76,27,40],
    note: 'Royal Tea’s pale front and darker rear fit cou blanc, and her daughter Pearl shows it too. Her second copy is a guess: it could be black, or a pattern that cou blanc hides.',
  },
  cookie: {
    colour: 'Black and White',
    options: [['black','black']],
    photo: '/assets/photos/20240726_0066.jpg', focus: [19,28,35],
    note: 'Cookie’s black base points to two black copies. Her white patches are a separate trait.',
  },
  'maple-sugar': {
    colour: 'Dark Buckskin with Random White and White Poll',
    options: [['buckskin','black']],
    assumed: true,
    photo: '/assets/photos/20240726_0054_480x480.jpg', focus: [20,26,36],
    note: 'Sugar’s dam Cambria looks buckskin in the farm photos. Her sire also sired black-based Cookie, so we guess he passed black to Sugar.',
  },
  maylsee: {
    colour: 'Chamoisee with Random White, White Poll and Frosted Ears',
    options: [['chamoisee','black']],
    assumed: true,
    photo: '/assets/photos/20240726_0035_ee6ee7bc-9843-4d48-879c-305898292f8d.jpg', focus: [20,23,34],
    note: 'May and her daughter Poppy both show chamoisée. May’s second copy is a guess: black, or a pattern that chamoisée hides.',
  },
  poppy: {
    colour: 'Chamoisee with scattered white, white poll and frosted ears',
    options: [['chamoisee','black'],['chamoisee','buckskin']],
    assumed: true,
    photo: '/media/0c8b1dbd-fb6a-406e-8535-ab1ae55be198.jpg', focus: [81,29,34],
    note: 'Poppy’s chamoisée matches her dam May. Her sire Flash is buckskin, and chamoisée can hide a buckskin cape, so she may carry buckskin or black. We count both equally.',
  },
  haystack: {
    colour: 'Gold',
    options: [['gold','black']],
    assumed: true,
    photo: '/media/5067b352-565a-434f-ae0e-bc8e912b6f30.jpg', focus: [20,28,35],
    note: 'Gold covers every other pattern, so Haylo’s coat says nothing about her second copy. Black is a placeholder; she could even carry two gold copies.',
  },
  trixie: {
    colour: 'Gold',
    options: [['gold','black']],
    assumed: true,
    photo: '/media/034fe4a3-4555-418b-b2e1-12591a75a65a.jpg', focus: [81,29,35],
    note: 'Gold covers every other pattern, so Trixie’s coat says nothing about her second copy. Black is a placeholder.',
  },
  sweetie: {
    colour: 'Gold with Minimal White',
    options: [['gold','buckskin'],['gold','black']],
    assumed: true,
    photo: null, focus: null,
    note: 'Sweetie’s gold comes from her sire Toby. From her dam Sugar she could have buckskin or black, hidden under the gold. We count both equally.',
  },
  honey: {
    colour: 'Gold with Minimal White',
    options: [['gold','buckskin'],['gold','black']],
    assumed: true,
    photo: '/media/358af59c-454f-4843-b5f3-3cd6748bd695.jpg', focus: [79,27,35],
    note: 'Honey’s gold comes from her sire Toby. From her dam Sugar she could have buckskin or black, hidden under the gold. We count both equally.',
  },
  pearl: {
    colour: 'Cou Blanc and Swiss Combination',
    options: [['cou-blanc','swiss']],
    photo: '/media/4da3fd6c-61ff-4995-ab13-e26583284371.jpg', focus: [81,36,33],
    note: 'Pearl shows two patterns: cou blanc like her dam Royal Tea and Swiss like her sire Polaris.',
  },
  monty: {
    colour: 'Black and White',
    options: [['black','black']],
    photo: '/media/4928c945-b90b-4e89-8684-7d495285690c.jpg', focus: [23,25,44],
    note: 'Monty’s black base points to two black copies. His large white markings can cover parts of the base coat.',
  },
  polaris: {
    colour: 'Swiss Marked with Minimal White',
    options: [['swiss','black'],['swiss','swiss']],
    assumed: true,
    photo: null, focus: null,
    note: 'Polaris shows Swiss markings, and so does his daughter Pearl. His second copy could be black or another Swiss, so we count both equally.',
  },
  toby: {
    colour: 'Gold with Minimal White',
    options: [['gold','black']],
    assumed: true,
    photo: '/media/01bc1219-b93e-4043-acb1-b0552a4999a7.jpg', focus: [16,16,31],
    note: 'Toby’s dam looks black in the farm’s photos. If that is her base coat, he carries black under his gold.',
  },
  flash: {
    colour: 'Dark Buckskin with White Markings',
    options: [['buckskin','black']],
    assumed: true,
    photo: '/media/5288a4a7-4444-4f66-8b8b-64b75f688b5a.jpg', focus: [83,20,32],
    note: 'Flash’s recorded coat is dark buckskin. His second copy is a placeholder: black, or a pattern that buckskin hides.',
  },
};

const PATTERNS = [
  ['gold', /\b(gold|golden|cream)\b/],
  ['cou-blanc', /\bcou\s*(blanc|clair)\b/],
  ['swiss', /\bswiss\b/],
  ['chamoisee', /\bchamois[eé]{1,2}\b/],
  ['buckskin', /\bbuckskin\b/],
];

/** "Dark Buckskin with White Markings" -> the pairs that colour suggests, or null. */
export function genesFromColour(colour) {
  const text = String(colour || '').toLowerCase();
  const seen = PATTERNS.filter(([, re]) => re.test(text)).map(([key]) => key);
  if (seen.includes('gold')) return [['gold', 'black']];
  if (seen.length === 2) return [seen];
  if (seen.length === 1) return [[seen[0], 'black']];
  if (seen.length === 0 && /\bblack\b/.test(text)) return [['black', 'black']];
  return null;
}

export function coatGenes(g) {
  const chosen = [g.coat_gene_1, g.coat_gene_2].filter((k) => GENES.includes(k));
  if (chosen.length === 2) {
    return { options: [chosen], note: 'The farm entered these genes.', assumed: false, source: 'farm' };
  }
  const known = FAMILY[g.id];
  if (known && known.colour === g.colour) return { options: known.options, note: known.note, assumed: !!known.assumed, source: 'family' };
  const guess = genesFromColour(g.colour);
  if (guess) {
    // Nothing is guessed when two patterns are both on show, or the coat is black.
    const [[first, second]] = guess;
    const assumed = first === 'gold' || (second === 'black' && first !== 'black');
    return { options: guess, note: 'Estimated from the listed coat colour.', assumed, source: 'colour' };
  }
  return { options: null, note: '', assumed: false, source: null };
}

/** Everything the page's script needs about the herd, as plain data. */
export function herdData(goats, pairings) {
  const list = goats.map((g) => {
    const known = FAMILY[g.id];
    const photo = g.hero ? (g.hero.thumb || g.hero.src) : '';
    const genes = coatGenes(g);
    return {
      id: g.id,
      name: g.name,
      sex: g.template,
      registered: g.registered_name,
      sire: g.pedigree.sire || (g.registry && g.registry.sire) || '',
      dam: g.pedigree.dam || (g.registry && g.registry.dam) || '',
      coat: g.colour,
      url: goatHref(g),
      photo: photo ? '/' + photo.replace(/^\//, '') : '',
      // The face crop only fits the photo it was measured on.
      focus: known && g.hero && known.photo === g.hero.src ? known.focus : null,
      options: genes.options,
      note: genes.note,
      assumed: genes.assumed,
    };
  });
  const usable = new Set(list.filter((g) => g.options).map((g) => g.id));
  const next = (pairings || []).find((r) => r.status !== 'kidded' && usable.has(r.sire_id) && usable.has(r.doe_id));
  return { goats: list, first: next ? { buck: next.sire_id, doe: next.doe_id } : null };
}

/** The page address with a goat, or a pair, already picked. */
export function gmcHref(ids) {
  const q = new URLSearchParams(ids).toString();
  return '/goat-of-many-colors.html' + (q ? '?' + q : '');
}
