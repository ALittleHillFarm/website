// The Goat of Many Colors page: which genes each goat is taken to carry, and the odds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FAMILY, GENES, coatGenes, genesFromColour, herdData, gmcHref } from '../../site/coat-genes.js';
import { pattern, predict, treemap } from '../../assets/gmc/model.js';
import { normalize } from '../../site/goats.js';

const goat = (id, data, template = 'doe') => normalize({ id, template, status: 'active', sort: 1, data: JSON.stringify({ name: id, ...data }) });

test('gold covers, black recedes, and two other patterns show together', () => {
  for (const a of GENES) for (const b of GENES) {
    const key = pattern(a, b);
    assert.equal(key, pattern(b, a));
    if (a === 'gold' || b === 'gold') assert.equal(key, 'gold');
    else if (a === b || b === 'black') assert.equal(key, a);
    assert.ok(existsSync(new URL(`../../assets/gmc/kids/${key}.webp`, import.meta.url)), key);
  }
});

test('odds add up and follow each parent', () => {
  const out = predict(FAMILY.toby.options, FAMILY.honey.options);
  assert.ok(Math.abs(out.reduce((s, o) => s + o.probability, 0) - 1) < 1e-9);
  assert.equal(out[0].key, 'gold');
  assert.equal(out[0].probability, 0.75);
  assert.equal(treemap(out.map((o) => o.probability), 600, 400).length, out.length);
});

test('every family entry uses known genes', () => {
  for (const f of Object.values(FAMILY)) {
    for (const pair of f.options) assert.ok(pair.length === 2 && pair.every((g) => GENES.includes(g)));
  }
});

test('a colour description is read cautiously', () => {
  assert.deepEqual(genesFromColour('Gold with Minimal White'), [['gold', 'black']]);
  assert.deepEqual(genesFromColour('Dark Buckskin with White Markings'), [['buckskin', 'black']]);
  assert.deepEqual(genesFromColour('Cou Blanc and Swiss Combination'), [['cou-blanc', 'swiss']]);
  assert.deepEqual(genesFromColour('Chamoisée'), [['chamoisee', 'black']]);
  assert.deepEqual(genesFromColour('Black and White'), [['black', 'black']]);
  assert.equal(genesFromColour('Tricolour'), null);
  assert.equal(genesFromColour(''), null);
});

test('farm-entered genes win, family reasoning lapses when the colour changes', () => {
  assert.equal(coatGenes(goat('pearl', { colour: FAMILY.pearl.colour })).source, 'family');
  assert.equal(coatGenes(goat('pearl', { colour: 'Buckskin' })).source, 'colour');
  const farm = coatGenes(goat('pearl', { colour: 'Buckskin', coat_gene_1: 'swiss', coat_gene_2: 'swiss' }));
  assert.deepEqual([farm.source, farm.options, farm.assumed], ['farm', [['swiss', 'swiss']], false]);
  assert.equal(coatGenes(goat('new', { coat_gene_1: 'swiss' })).options, null);
  assert.equal(coatGenes(goat('new', { colour: 'Black' })).assumed, false);
  assert.equal(coatGenes(goat('new', { colour: 'Gold' })).assumed, true);
});

test('a new goat appears in the list, and one with no colour cannot be picked', () => {
  const data = herdData(
    [goat('clover', { colour: 'Buckskin' }), goat('blank', {}), goat('bob', { colour: 'Black' }, 'buck')],
    [{ sire_id: 'bob', doe_id: 'blank' }, { sire_id: 'bob', doe_id: 'clover' }],
  );
  assert.deepEqual(data.goats.map((g) => [g.id, g.sex, !!g.options]), [['clover', 'doe', true], ['blank', 'doe', false], ['bob', 'buck', true]]);
  assert.deepEqual(data.first, { buck: 'bob', doe: 'clover' });
  assert.equal(gmcHref({ buck: 'bob' }), '/goat-of-many-colors.html?buck=bob');
});
