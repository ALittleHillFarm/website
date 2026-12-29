export const labels = {
  black: 'Black', gold: 'Gold', buckskin: 'Buckskin', swiss: 'Swiss',
  chamoisee: 'Chamoisée', 'cou-blanc': 'Cou blanc'
};

export function pattern(first, second) {
  if (first === 'gold' || second === 'gold') return 'gold';
  if (first === 'black' || first === second) return second;
  if (second === 'black') return first;
  return [first, second].sort().join('+');
}

export function validOptions(options) {
  return Array.isArray(options) && options.length > 0 && options.every(pair =>
    Array.isArray(pair) && pair.length === 2 && pair.every(key => typeof key === 'string' && Object.hasOwn(labels, key)));
}

export function predict(buck, doe) {
  if (!validOptions(buck) || !validOptions(doe)) throw new TypeError('Expected pairs of known alleles');
  const total = 4 * buck.length * doe.length;
  const outcomes = new Map();
  for (const sire of buck) for (const dam of doe) {
    for (const paternal of sire) for (const maternal of dam) {
      const key = pattern(paternal, maternal);
      if (!outcomes.has(key)) outcomes.set(key, { key, paths: [], count: 0 });
      const result = outcomes.get(key);
      result.count++;
      let path = result.paths.find(item => item.paternal === paternal && item.maternal === maternal);
      if (!path) {
        path = { paternal, maternal, count: 0 };
        result.paths.push(path);
      }
      path.probability = ++path.count / total;
    }
  }
  const results = [...outcomes.values()];
  if (results.reduce((sum, item) => sum + item.count, 0) !== total) throw new Error('Incomplete inheritance paths');
  for (const result of results) result.probability = result.count / total;
  return results.sort((left, right) => right.count - left.count || Number(left.key.includes('+')) - Number(right.key.includes('+')) || left.key.localeCompare(right.key));
}

export function treemap(weights, width, height) {
  if (!weights.length) return [];
  if (![width, height, ...weights].every(value => Number.isFinite(value) && value > 0)) throw new RangeError('Expected positive dimensions and weights');
  const boxes = [];
  function split(group, left, top, wide, tall) {
    if (group.length === 1) {
      boxes.push({ left, top, width: wide, height: tall });
      return;
    }
    const total = group.reduce((sum, weight) => sum + weight, 0);
    let part = group[0], index = 1;
    while (index < group.length - 1 && Math.abs(part + group[index] - total / 2) < Math.abs(part - total / 2)) {
      part += group[index++];
    }
    const fraction = part / total;
    // Favor landscape cells for 3:2 portraits. Keep the largest outcome
    // on the left in a landscape map and on top in a portrait map.
    const across = group === weights ? wide >= tall : wide >= 1.5 * tall;
    const cut = (across ? wide : tall) * fraction;
    split(group.slice(0, index), left, top, across ? cut : wide, across ? tall : cut);
    split(group.slice(index), left + (across ? cut : 0), top + (across ? 0 : cut), across ? wide - cut : wide, across ? tall : tall - cut);
  }
  split(weights, 0, 0, width, height);
  return boxes;
}
