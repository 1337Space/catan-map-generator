/* Catan map generator: plain JS, no dependencies. */
{
  // ---------- tile types ----------
  // produces: gets a number token. res: counts as a resource for the "no same resources touching" rule.
  const TYPES = {
    wood:       { name: 'Wood',       color: '#2f6b2f', produces: true, res: true },
    brick:      { name: 'Brick',      color: '#b5532d', produces: true, res: true },
    wool:       { name: 'Wool',       color: '#8cc152', produces: true, res: true },
    grain:      { name: 'Grain',      color: '#e3b53b', produces: true, res: true },
    ore:        { name: 'Ore',        color: '#7d8691', produces: true, res: true },
    gold:       { name: 'Gold',       color: '#9c7a12', produces: true, res: true, ring: '#ffe27a' },
    desert:     { name: 'Desert',     color: '#d9c48e' },
    lake:       { name: 'Lake',       color: '#4f9fd0', sub: '2 3 11 12', where: 'inland' },
    oasis:      { name: 'Oasis',      color: '#6fbf8f', where: 'centre' },
    castle:     { name: 'Castle',     color: '#9a8c7a', where: 'coast' },
    quarry:     { name: 'Quarry',     color: '#a39582', where: 'coast' },
    glassworks: { name: 'Glassworks', color: '#7fb3b8', where: 'coast' },
    sea:        { name: 'Sea',        color: '#2d79b0', sea: true },
  };
  const COUNT_TYPES = ['wood', 'brick', 'wool', 'grain', 'ore', 'gold', 'desert', 'lake', 'oasis', 'castle', 'quarry', 'glassworks'];
  const STAT_TYPES = ['wood', 'brick', 'wool', 'grain', 'ore', 'gold'];

  const rep = (v, n) => Array(n).fill(v);
  const BASE_NUMS = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];
  const BIG_NUMS = [2, 2, ...[3, 4, 5, 6, 8, 9, 10, 11].flatMap(n => rep(n, 3)), 12, 12];
  const SPECIALS = ['wood', 'brick', 'wool', 'grain', 'ore'];
  const harbors = (generic, extra = []) => [...rep('any', generic), ...SPECIALS, ...extra];

  // A balanced set of n number tokens: whole base-game sets, then the middle numbers first.
  function balancedNumbers(n) {
    const out = [];
    while (n - out.length >= 18) out.push(...BASE_NUMS);
    const order = [5, 9, 4, 10, 3, 11, 6, 8, 2, 12, 5, 9, 4, 10, 3, 11, 6, 8];
    return out.concat(order.slice(0, n - out.length));
  }

  // ---------- scenarios ----------
  // shape: 'base' | 'big' (land-only island in a sea frame) or 'grid' (Seafarers: a bigger hexagon of sea and land hexes)
  // tiles: counts per zone. Zones: all, main/small (Seafarers home island / outer islands), inner/outer (rings).
  const base = { wood: 4, wool: 4, grain: 4, brick: 3, ore: 3, desert: 1 };
  const SCENARIOS = [
    { id: 'b4', group: 'Base game', name: '3–4 players', shape: 'base', tiles: { all: base }, numbers: BASE_NUMS, harbors: harbors(4), harborLayout: true },
    { id: 'b6', group: 'Base game', name: '5–6 players', shape: 'big', tiles: { all: { wood: 6, wool: 6, grain: 6, brick: 5, ore: 5, desert: 2 } }, numbers: BIG_NUMS, harbors: harbors(5, ['wool']), harborLayout: true },

    { id: 'nw', group: 'Seafarers', name: 'New World (random islands)', shape: 'grid', rows: 6, islands: 'random',
      tiles: { all: { grain: 5, brick: 4, ore: 4, wool: 5, wood: 5 } }, harbors: harbors(4),
      notes: ['12 victory points.', 'Robber and pirate start off the board.', 'The scenario lists 0 gold fields. Add 1 or 2 in Tiles if you like.'] },
    { id: 'ns4', group: 'Seafarers', name: 'Heading for New Shores (4 players)', shape: 'grid', rows: 6, islands: 'split',
      tiles: { main: { grain: 4, brick: 3, ore: 3, wool: 4, wood: 4, desert: 1 }, small: { gold: 2, grain: 1, brick: 2, ore: 2, wool: 1, wood: 1 } }, harbors: harbors(4),
      notes: ['14 victory points.', '2 bonus points for your first settlement on each small island.'] },
    { id: 'ns3', group: 'Seafarers', name: 'Heading for New Shores (3 players)', shape: 'grid', rows: 5, islands: 'split',
      tiles: { main: { grain: 3, brick: 2, ore: 2, wool: 4, wood: 3 }, small: { gold: 2, grain: 1, brick: 2, ore: 2, wool: 1 } }, harbors: harbors(3),
      notes: ['14 victory points.', '2 bonus points for your first settlement on each small island.'] },
    { id: 'fi4', group: 'Seafarers', name: 'The Four Islands (4 players)', shape: 'grid', rows: 5, islands: 4,
      tiles: { all: { grain: 5, brick: 4, ore: 4, wool: 5, wood: 5 } }, harbors: harbors(4),
      notes: ['13 victory points.', '2 bonus points for your first settlement on each island other than your starting one.'] },
    { id: 'fi3', group: 'Seafarers', name: 'The Four Islands (3 players)', shape: 'grid', rows: 5, islands: 4,
      tiles: { all: { grain: 4, brick: 4, ore: 4, wool: 4, wood: 4 } }, harbors: harbors(4),
      notes: ['13 victory points.', '2 bonus points for your first settlement on each island other than your starting one.'] },
    { id: 'fg4', group: 'Seafarers', name: 'The Fog Islands (4 players)', shape: 'grid', rows: 6, islands: 2, fog: 12,
      tiles: { all: { grain: 3, brick: 3, ore: 3, wool: 4, wood: 4 } }, harbors: harbors(4),
      notes: ['12 victory points.', 'Grey hexes are fog, between the two starting islands. Build the face-down stack from 2 sea, 2 gold, 2 grain, 2 brick, 2 ore, 1 wool, 1 wood and 10 number tokens.', 'Discovering a land hex gives you 1 of its resource.'] },
    { id: 'fg3', group: 'Seafarers', name: 'The Fog Islands (3 players)', shape: 'grid', rows: 6, islands: 2, fog: 12,
      tiles: { all: { grain: 2, brick: 2, ore: 2, wool: 4, wood: 4 } }, harbors: harbors(3),
      notes: ['12 victory points.', 'Grey hexes are fog, between the two starting islands. Build the face-down stack from 2 sea, 2 gold, 2 grain, 2 brick, 2 ore, 1 wool, 1 wood and 10 number tokens.', 'Discovering a land hex gives you 1 of its resource.'] },
    { id: 'td4', group: 'Seafarers', name: 'Through the Desert (4 players)', shape: 'grid', rows: 6, islands: 'strip',
      tiles: { main: { desert: 3, grain: 2, brick: 4, ore: 2, wool: 4, wood: 5 }, small: { gold: 2, grain: 3, brick: 1, ore: 3, wool: 1 } }, harbors: harbors(4),
      notes: ['14 victory points.', 'The 3 deserts form a strip that cuts the land in two. Start on the near side; the far side and the small islands are new areas.', '2 bonus points for your first settlement in each new area.'] },
    { id: 'td3', group: 'Seafarers', name: 'Through the Desert (3 players)', shape: 'grid', rows: 5, islands: 'strip',
      tiles: { main: { desert: 3, grain: 2, brick: 3, ore: 2, wool: 3, wood: 4 }, small: { gold: 2, grain: 2, ore: 2, wool: 1, wood: 1 } }, harbors: harbors(3),
      notes: ['14 victory points.', 'The 3 deserts form a strip that cuts the land in two. Start on the near side; the far side and the small islands are new areas.', '2 bonus points for your first settlement in each new area.'] },
    { id: 'wc', group: 'Seafarers', name: 'The Wonders of Catan', shape: 'grid', rows: 7, islands: 'random',
      tiles: { all: { desert: 3, gold: 2, grain: 5, brick: 5, ore: 5, wool: 5, wood: 5 } }, harbors: harbors(4),
      notes: ['Win by finishing your wonder, or with 10 points and the most advanced wonder.', 'No pirate in this scenario.'] },

    { id: 'tbf', group: 'Traders & Barbarians', name: 'The Fishermen of Catan', shape: 'base', fishing: true,
      tiles: { all: { ...base, desert: 0, lake: 1 } }, numbers: BASE_NUMS, harbors: harbors(4), harborLayout: true,
      notes: ['The lake replaces the desert and never touches the coast. It yields fish on 2, 3, 11 and 12.', 'Fishing grounds sit on the frame and yield fish on their number.', 'Robber starts off the board.'] },
    { id: 'tbc', group: 'Traders & Barbarians', name: 'The Caravans', shape: 'base',
      tiles: { all: { ...base, desert: 0, oasis: 1 } }, numbers: BASE_NUMS, harbors: harbors(4), harborLayout: true,
      notes: ['The oasis replaces the desert in the centre. Caravans of camels leave from its 3 arrows.', 'Robber starts off the board.'] },
    { id: 'tba', group: 'Traders & Barbarians', name: 'Barbarian Attack', shape: 'base', zones: 'rings',
      tiles: { inner: { wood: 1, wool: 1, brick: 1, ore: 2, grain: 2 }, outer: { castle: 1, desert: 1, wood: 2, brick: 2, wool: 3, ore: 1, grain: 2 } },
      numbers: BASE_NUMS.filter((n, i) => i !== 1), harbors: harbors(4), harborLayout: true,
      notes: ['In the printed setup the castle, desert and number tokens have fixed spots; here they are random (one 3 token is left out).', 'Start with 1 barbarian on the 2 hex and 1 on the 12 hex.', 'No robber; second settlement is a city.'] },
    { id: 'tbt', group: 'Traders & Barbarians', name: 'Traders & Barbarians', shape: 'base',
      tiles: { all: { wood: 4, wool: 3, grain: 3, brick: 3, ore: 3, castle: 1, quarry: 1, glassworks: 1 } },
      numbers: BASE_NUMS.slice(1, -1), harbors: harbors(4), harborLayout: true,
      notes: ['The castle, quarry and glassworks trade hexes sit on the coast (fixed spots in the rulebook, random here).', 'Tokens 2 and 12 are not used.', '3 barbarians on paths; no robber; second settlement is a city.'] },
  ];
  const byId = Object.fromEntries(SCENARIOS.map(s => [s.id, s]));
  const pips = n => 6 - Math.abs(7 - n);

  // ---------- seeded random ----------
  function mulberry32(a) {
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed(str) {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

  // ---------- geometry (pointy-top hexes) ----------
  const S = 50;                    // hex radius (centre to corner)
  const W = Math.sqrt(3) * S;      // distance between neighbour centres

  // Seafarers boards are hexagons like the base game, just bigger: size 5 = 4,5,6,7,6,5,4 rows (35 playable hexes
  // for 3 players), 6 = 5..8..5 (42, 4 players), 7 = 6..9..6 (49), 8 = 7..10..7 (56). The 2 frame sea hexes are extra.
  const gridRows = size => { const a = size - 1; return [a, a + 1, a + 2, a + 3, a + 2, a + 1, a]; };

  function buildCells(shape, rows) {
    const cells = [];
    const lens = shape === 'grid' ? gridRows(rows) : shape === 'big' ? [3, 4, 5, 6, 5, 4, 3] : [3, 4, 5, 4, 3];
    lens.forEach((len, r) => {
      for (let i = 0; i < len; i++) {
        const c = { x: (i - (len - 1) / 2) * W, y: (r - (lens.length - 1) / 2) * 1.5 * S };
        // Seafarers frames have a fixed sea hex at each end of the middle row
        if (shape === 'grid' && r === (lens.length - 1) / 2 && (i === 0 || i === len - 1)) c.fixedSea = true;
        cells.push(c);
      }
    });
    cells.forEach((c, i) => { c.id = i; });
    const near = (a, b) => Math.abs(a - b) < 1;
    // edge k faces direction 60k degrees; its corners are k and k+1 (at 60k-30 and 60k+30)
    cells.forEach(c => {
      c.nb = [];
      c.across = [];
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k;
        const n = cells.find(o => near(o.x, c.x + W * Math.cos(ang)) && near(o.y, c.y + W * Math.sin(ang)));
        c.across[k] = n ? n.id : -1;
        if (n) c.nb.push(n.id);
      }
      c.edge = c.nb.length < 6;   // on the outside of the board
    });
    const centre = cells.reduce((b, c) => (Math.hypot(c.x, c.y) < Math.hypot(b.x, b.y) ? c : b));
    // ring distance from the centre
    const dist = { [centre.id]: 0 }, q = [centre.id];
    while (q.length) {
      const id = q.shift();
      for (const n of cells[id].nb) if (!(n in dist)) { dist[n] = dist[id] + 1; q.push(n); }
    }
    cells.forEach(c => { c.ring = dist[c.id]; });
    return { cells, centre: centre.id };
  }

  const corner = (c, k) => {
    const a = (Math.PI / 180) * (60 * k - 30);
    return [c.x + S * Math.cos(a), c.y + S * Math.sin(a)];
  };

  // ---------- constrained placement (randomised backtracking) ----------
  // order: cell ids to fill; poolKey(id): which pool a cell draws from; pools: {key: Map(value -> count)}
  function place(order, poolKey, pools, ok, assigned, rnd, limit = 30000) {
    let steps = 0;
    function go(i) {
      if (i === order.length) return true;
      if (++steps > limit) return false;
      const id = order[i], pool = pools[poolKey(id)];
      for (const v of shuffle([...pool.keys()].filter(k => pool.get(k) > 0), rnd)) {
        if (!ok(id, v, assigned)) continue;
        assigned[id] = v;
        pool.set(v, pool.get(v) - 1);
        if (go(i + 1)) return true;
        pool.set(v, pool.get(v) + 1);
        delete assigned[id];
      }
      return false;
    }
    return go(0);
  }
  const toPool = obj => new Map(COUNT_TYPES.filter(t => obj[t] > 0).map(t => [t, obj[t]]));  // fixed order so shared links rebuild the same board
  const poolFromList = list => { const m = new Map(); list.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return m; };

  // breadth-first order from a random start keeps neighbours together in the search
  function bfsOrder(cells, ids, rnd) {
    const want = new Set(ids), seen = new Set(), out = [];
    for (const start of shuffle(ids, rnd)) {
      if (seen.has(start)) continue;
      seen.add(start);
      const q = [start];
      while (q.length) {
        const id = q.shift();
        out.push(id);
        for (const n of shuffle(cells[id].nb, rnd)) if (want.has(n) && !seen.has(n)) { seen.add(n); q.push(n); }
      }
    }
    return out;
  }

  // ---------- island layout for Seafarers boards ----------
  // Returns {zone: {cellId: 'main'|'small'|'all'}, fog: Set} or null if it could not fit.
  function layIslands(cells, sc, counts, rnd, attempt) {
    const total = z => Object.values(counts[z] || {}).reduce((a, b) => a + b, 0);
    const fog = new Set();
    if (sc.fog) {
      // fog is a diagonal band through the middle of the map, like the rulebook layout
      const ang = (rnd() < 0.5 ? 60 : 120) * Math.PI / 180, dx = Math.cos(ang), dy = Math.sin(ang);
      const off = c => Math.abs(c.x * dy - c.y * dx) + Math.abs(c.x * dx + c.y * dy) * 0.02;
      cells.filter(c => !c.fixedSea).sort((a, b) => off(a) - off(b)).slice(0, sc.fog).forEach(c => fog.add(c.id));
    }
    const land = new Set(), zone = {};
    const blocked = id => land.has(id) || fog.has(id) || cells[id].fixedSea || cells[id].nb.some(n => land.has(n));

    function grow(size, starts, z) {
      const start = pick(starts, rnd);
      if (start === undefined) return false;
      const mine = [start], front = new Set();
      const add = id => { land.add(id); zone[id] = z; cells[id].nb.forEach(n => front.add(n)); };
      // neighbours of this island are fine to grow into, but not cells touching other islands
      const others = new Set([...land]);
      add(start);
      while (mine.length < size) {
        const options = [...front].filter(id => !land.has(id) && !fog.has(id) && !cells[id].fixedSea && !cells[id].nb.some(n => others.has(n)));
        if (!options.length) return false;
        // prefer compact shapes: cells touching more of this island
        const scored = options.map(id => [id, cells[id].nb.filter(n => zone[n] === z && mine.includes(n)).length + rnd() * 1.5]);
        scored.sort((a, b) => b[1] - a[1]);
        const id = scored[0][0];
        mine.push(id);
        add(id);
      }
      return true;
    }
    const free = () => cells.filter(c => !blocked(c.id)).map(c => c.id);
    function sizesFor(n, lo, hi) {
      const out = [];
      while (n > 0) {
        let s = Math.min(n, lo + Math.floor(rnd() * (hi - lo + 1)));
        if (n - s > 0 && n - s < lo) s = n - lo >= lo ? n - lo : n;
        out.push(s);
        n -= s;
      }
      return out;
    }

    if (sc.islands === 'strip') {
      // one landmass; its right-hand part (beyond the desert strip) is the 'small' zone
      const starts = cells.filter(c => !c.edge && c.ring <= 1).map(c => c.id);
      if (!grow(total('main') + total('small'), starts, 'main')) return null;
      [...land].sort((a, b) => cells[b].x - cells[a].x).slice(0, total('small')).forEach(id => { zone[id] = 'small'; });
    } else if (sc.islands === 'split') {
      const mainSize = total('main');
      const starts = cells.filter(c => !fog.has(c.id) && !c.edge && !c.fixedSea && c.ring <= 2).map(c => c.id);
      if (!grow(mainSize, starts.length ? starts : free(), 'main')) return null;
      for (const s of sizesFor(total('small'), 1, 3)) if (!grow(s, free(), 'small')) return null;
    } else {
      const n = total('all');
      const sizes = typeof sc.islands === 'number'
        ? rep(0, sc.islands).map((_, i) => Math.floor(n / sc.islands) + (i < n % sc.islands ? 1 : 0))
        : sizesFor(n, 3, 7 + Math.floor(attempt / 25));
      for (const s of sizes) if (!grow(s, free(), 'all')) return null;
    }
    return { zone, fog };
  }

  // ---------- generation ----------
  function generate(opts, seed) {
    const sc = byId[opts.scenario];
    const counts = opts.counts;
    const { cells, centre } = buildCells(sc.shape, opts.rows || sc.rows);
    const rnd = mulberry32(hashSeed(seed));
    const grid = sc.shape === 'grid';

    for (let attempt = 0; attempt < 300; attempt++) {
      // 1. which cells are land, and which zone each belongs to
      let zone = {}, fog = new Set();
      if (grid) {
        const lay = layIslands(cells, sc, counts, rnd, attempt);
        if (!lay) continue;
        ({ zone, fog } = lay);
      } else {
        cells.forEach(c => { zone[c.id] = sc.zones === 'rings' ? (c.ring <= 1 ? 'inner' : 'outer') : 'all'; });
      }

      // 2. tiles
      const pools = Object.fromEntries(Object.keys(counts).map(z => [z, toPool(counts[z])]));
      const type = {};
      cells.forEach(c => { if (!(c.id in zone)) type[c.id] = fog.has(c.id) ? 'fog' : 'sea'; });
      const isCoast = id => cells[id].edge || cells[id].nb.some(n => type[n] === 'sea' || type[n] === 'fog');
      // fixed centre tile
      const centreTile = (pools.all && pools.all.get('oasis')) ? 'oasis' : (opts.desertCentre && !grid && pools.all && pools.all.get('desert') ? 'desert' : null);
      if (centreTile) { type[centre] = centreTile; pools.all.set(centreTile, pools.all.get(centreTile) - 1); }

      const tileOk = (id, v, a) => {
        const t = TYPES[v];
        if (t.where === 'centre') return false;           // only placed as the fixed centre tile
        if (t.where === 'inland' && isCoast(id)) return false;
        if (t.where === 'coast' && !isCoast(id)) return false;
        if (sc.islands === 'strip' && v === 'desert' && !(zone[id] === 'main' && cells[id].nb.some(n => zone[n] === 'small'))) return false;
        if (opts.noSameRes && t.res && cells[id].nb.some(n => a[n] === v)) return false;
        return true;
      };
      const landIds = Object.keys(zone).map(Number).filter(id => !(id in type));
      if (!place(bfsOrder(cells, landIds, rnd), id => zone[id], pools, tileOk, type, rnd)) continue;

      // 3. number tokens
      const numIds = cells.filter(c => TYPES[type[c.id]] && TYPES[type[c.id]].produces).map(c => c.id);
      const list = sc.numbers && sc.numbers.length === numIds.length ? sc.numbers : balancedNumbers(numIds.length);
      const red = n => n === 6 || n === 8, end = n => n === 2 || n === 12;
      const numOk = (id, v, a) => !(opts.noRedGold && type[id] === 'gold' && red(v)) && cells[id].nb.every(n => {
        const o = a[n];
        if (o === undefined) return true;
        if (opts.noSameNum && o === v) return false;
        if (opts.noRed && red(o) && red(v)) return false;
        if (opts.noEnds && end(o) && end(v)) return false;
        return true;
      });
      const nums = {};
      if (!place(bfsOrder(cells, numIds, rnd), () => 'n', { n: poolFromList(list) }, numOk, nums, rnd)) continue;

      // 4. harbors
      const ports = grid ? seaHarbors(cells, type, sc.harbors, rnd) : frameHarbors(cells, sc, opts.harborDefault, rnd);
      if (!ports) continue;
      const fish = sc.fishing ? fishingGrounds(cells, ports, rnd) : [];

      return { cells, type, nums, ports, fish, numList: list };
    }
    return null;
  }

  // Coast edges of a land-only board, in clockwise order starting from the left.
  function coastEdges(cells) {
    const out = [];
    cells.forEach(c => c.across.forEach((n, k) => {
      if (n !== -1) return;
      const [x1, y1] = corner(c, k), [x2, y2] = corner(c, k + 1);
      out.push({ cell: c.id, k, ang: Math.atan2((y1 + y2) / 2, (x1 + x2) / 2) });
    }));
    return out.sort((a, b) => a.ang - b.ang);
  }

  // Base-game harbor order, clockwise from the top-left of the island.
  const DEFAULT_ORDER = {
    9: ['any', 'wool', 'any', 'any', 'brick', 'wood', 'any', 'grain', 'ore'],
    11: ['any', 'wool', 'any', 'wool', 'any', 'brick', 'wood', 'any', 'grain', 'any', 'ore'],
  };
  function frameHarbors(cells, sc, useDefault, rnd) {
    const coast = coastEdges(cells);
    const n = sc.harbors.length;
    let types, off;
    if (useDefault && DEFAULT_ORDER[n]) {
      types = DEFAULT_ORDER[n];
      // first harbor on the upper-left edge of the top-left hex
      off = Math.max(0, coast.findIndex(e => e.cell === 0 && e.k === 4));
    } else {
      types = shuffle(sc.harbors, rnd);
      off = Math.floor(rnd() * coast.length);
    }
    return types.map((t, i) => ({ ...coast[(off + Math.floor((i * coast.length) / n)) % coast.length], type: t }));
  }

  // Seafarers: harbors go on land edges that face a sea hex, spread out.
  function seaHarbors(cells, type, list, rnd) {
    const cand = [];
    cells.forEach(c => {
      if (!TYPES[type[c.id]] || TYPES[type[c.id]].sea || type[c.id] === 'fog') return;
      c.across.forEach((n, k) => { if (n !== -1 && type[n] === 'sea') cand.push({ cell: c.id, k, sea: n }); });
    });
    const picked = [];
    const mid = e => { const c = cells[e.cell], a = (Math.PI / 3) * e.k; return [c.x + (W / 2) * Math.cos(a), c.y + (W / 2) * Math.sin(a)]; };
    for (const minD of [2.2 * S, 1.6 * S, 1.05 * S]) {
      for (const e of shuffle(cand, rnd)) {
        if (picked.length >= list.length) break;
        const [x, y] = mid(e);
        if (picked.some(p => p.cell === e.cell || p.sea === e.sea || Math.hypot(mid(p)[0] - x, mid(p)[1] - y) < minD)) continue;
        picked.push(e);
      }
    }
    if (picked.length < list.length) return null;
    const types = shuffle(list, rnd);
    return picked.map((e, i) => ({ ...e, type: types[i] }));
  }

  // Fishermen of Catan: 6 fishing grounds round the coast, away from harbors.
  function fishingGrounds(cells, ports, rnd) {
    const coast = coastEdges(cells);
    const used = new Set(ports.map(p => p.cell + ':' + p.k));
    const numbers = shuffle([4, 5, 6, 8, 9, 10], rnd);
    const off = Math.floor(rnd() * coast.length), out = [];
    for (let i = 0; i < 6; i++) {
      let j = off + Math.floor((i * coast.length) / 6);
      while (used.has(coast[j % coast.length].cell + ':' + coast[j % coast.length].k)) j++;
      const e = coast[j % coast.length];
      used.add(e.cell + ':' + e.k);
      out.push({ ...e, num: numbers[i] });
    }
    return out;
  }

  // ---------- rendering ----------
  const svg = document.getElementById('board');
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const text = (parent, x, y, cls, str, extra = {}) => { const t = el('text', { x, y, class: cls, ...extra }, parent); t.textContent = str; return t; };
  const hexPts = (c, r = S) => [0, 1, 2, 3, 4, 5].map(k => {
    const a = (Math.PI / 180) * (60 * k - 30);
    return `${c.x + r * Math.cos(a)},${c.y + r * Math.sin(a)}`;
  }).join(' ');

  function drawMarker(g, c, k, dist, fill, line1, line2, dark) {
    const [x1, y1] = corner(c, k), [x2, y2] = corner(c, k + 1);
    const a = (Math.PI / 3) * k;
    const px = c.x + dist * S * Math.cos(a), py = c.y + dist * S * Math.sin(a);
    el('line', { x1, y1, x2: px, y2: py, class: 'portLine' }, g);
    el('line', { x1: x2, y1: y2, x2: px, y2: py, class: 'portLine' }, g);
    el('circle', { cx: px, cy: py, r: 21, class: 'portBg', fill }, g);
    text(g, px, py - 1, 'portText', line1, { fill: dark ? '#14212b' : '#fff' });
    text(g, px, py + 11, 'portText', line2, { fill: dark ? '#14212b' : '#fff', 'font-size': 9 });
  }

  function render(board, opts) {
    svg.textContent = '';
    const { cells, type, nums, ports, fish } = board;
    const grid = byId[opts.scenario].shape === 'grid';
    const xs = cells.map(c => c.x), ys = cells.map(c => c.y);
    const pad = S * (opts.ports || fish.length ? 2.1 : 1.4);
    let minX = Math.min(...xs) - W / 2 - pad, maxX = Math.max(...xs) + W / 2 + pad;
    let minY = Math.min(...ys) - S - pad, maxY = Math.max(...ys) + S + pad;

    if (grid) {
      // Seafarers frame: one big flat-topped hexagon of sea around the board
      const k = Math.sqrt(3) / 2;
      let R = 0;
      cells.forEach(c => [0, 1, 2, 3, 4, 5].forEach(i => {
        const [x, y] = corner(c, i);
        R = Math.max(R, Math.abs(y) / k, Math.abs(x) + Math.abs(y) / Math.sqrt(3));
      }));
      R += 12;
      const pts = [0, 1, 2, 3, 4, 5].map(i => `${R * Math.cos(i * Math.PI / 3)},${R * Math.sin(i * Math.PI / 3)}`).join(' ');
      el('polygon', { points: pts, fill: '#245f8c', stroke: '#e9d9a6', 'stroke-width': 10, 'stroke-linejoin': 'round' }, svg);
      minX = -R - 10; maxX = R + 10; minY = -R * k - 10; maxY = R * k + 10;
    } else {
      const frame = el('g', {}, svg);
      cells.forEach(c => el('polygon', { points: hexPts(c, S + 14), fill: '#e9d9a6' }, frame));
    }
    svg.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);
    const under = el('g', {}, svg);   // sea hexes
    const ports_g = el('g', {}, svg);
    const tiles = el('g', {}, svg);

    cells.forEach((c, i) => {
      const t = type[c.id];
      if (t === 'sea') { el('polygon', { points: hexPts(c), class: 'hex sea' + (c.fixedSea ? ' fixed' : ''), fill: TYPES.sea.color }, under); return; }
      const g = el('g', { class: 'tile', style: `animation-delay:${i * 15}ms` }, tiles);
      if (t === 'fog') {
        el('polygon', { points: hexPts(c), class: 'hex', fill: '#9aa5ad' }, g);
        text(g, c.x, c.y + 10, 'fogMark', '?');
        return;
      }
      const T = TYPES[t];
      el('polygon', { points: hexPts(c), class: 'hex', fill: T.color }, g);
      if (T.ring) el('polygon', { points: hexPts(c, S - 6), fill: 'none', stroke: T.ring, 'stroke-width': 2 }, g);
      text(g, c.x, c.y - S * 0.55, 'resLabel', T.name);
      if (T.sub) text(g, c.x, c.y + 8, 'subLabel', T.sub);
      const n = nums[c.id];
      if (n) {
        const hot = n === 6 || n === 8 ? ' hot' : '';
        el('circle', { cx: c.x, cy: c.y + 4, r: 19, class: 'token' }, g);
        text(g, c.x, c.y + 9, 'num' + hot, n);
        const p = pips(n);
        for (let j = 0; j < p; j++) el('circle', { cx: c.x + (j - (p - 1) / 2) * 4.5, cy: c.y + 16, r: 1.6, class: 'pip' + hot }, g);
      }
    });

    if (opts.ports) {
      ports.forEach(p => {
        const any = p.type === 'any';
        drawMarker(el('g', {}, ports_g), cells[p.cell], p.k, grid ? 1.25 : 1.42, any ? '#ffffff' : TYPES[p.type].color,
          any ? '3:1' : '2:1', any ? 'any' : TYPES[p.type].name, any || p.type === 'grain' || p.type === 'wool');
      });
    }
    fish.forEach(f => drawMarker(el('g', {}, ports_g), cells[f.cell], f.k, 1.42, '#1d4e74', 'Fish', String(f.num), false));
  }

  function renderStats(board) {
    const totals = Object.fromEntries(STAT_TYPES.map(r => [r, 0]));
    board.cells.forEach(c => { const n = board.nums[c.id]; if (n) totals[board.type[c.id]] += pips(n); });
    const shown = STAT_TYPES.filter(r => r !== 'gold' || totals.gold > 0);
    const max = Math.max(...Object.values(totals), 1);
    const tokens = [...new Set(board.numList)].sort((a, b) => a - b).map(n => `${n}×${board.numList.filter(x => x === n).length}`).join('  ');
    $('stats').innerHTML =
      '<h2>Pips per resource</h2>' +
      shown.map(r => `<div class="row"><span>${TYPES[r].name}</span><div class="bar"><i style="width:${(totals[r] / max) * 100}%;background:${TYPES[r].color}"></i></div><b>${totals[r]}</b></div>`).join('') +
      `<p class="tokens">Number tokens: ${tokens}</p>`;
  }

  // ---------- UI ----------
  const $ = id => document.getElementById(id);
  const boxes = { noSameRes: 'rRes', noSameNum: 'rNum', noRed: 'rRed', noEnds: 'rEnd', desertCentre: 'rDes', ports: 'rPort', noRedGold: 'rGold' };
  const KEY = 'catan-gen-settings-v2';
  const ZONE_NAMES = { all: '', main: 'Main island', small: 'Outer areas', inner: 'Inner hexes', outer: 'Outer ring' };

  // scenario picker
  $('scenario').innerHTML = [...new Set(SCENARIOS.map(s => s.group))].map(g =>
    `<optgroup label="${g}">${SCENARIOS.filter(s => s.group === g).map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</optgroup>`).join('');

  let counts = null;  // current (possibly customised) tile counts
  const cloneTiles = sc => JSON.parse(JSON.stringify(sc.tiles));

  function cellCount(sc, rows) {
    if (sc.shape === 'base') return 19;
    if (sc.shape === 'big') return 30;
    return gridRows(rows).reduce((a, b) => a + b, 0) - 2;
  }

  function renderTileEditor() {
    const sc = byId[$('scenario').value];
    const zones = Object.keys(counts);
    const types = z => COUNT_TYPES.filter(t => (sc.shape === 'grid' ? !['lake', 'oasis', 'castle', 'quarry', 'glassworks'].includes(t) : true) &&
      (counts[z][t] !== undefined || ['wood', 'brick', 'wool', 'grain', 'ore', 'desert', 'gold'].includes(t)));
    $('tiles').innerHTML = zones.map(z => `
      ${ZONE_NAMES[z] ? `<h3>${ZONE_NAMES[z]}</h3>` : ''}
      <div class="steppers">${types(z).map(t => `
        <label class="step"><span><i style="background:${TYPES[t].color}"></i>${TYPES[t].name}</span>
          <input type="number" inputmode="numeric" min="0" max="30" data-z="${z}" data-t="${t}" value="${counts[z][t] || 0}"></label>`).join('')}
      </div>`).join('') + '<p id="tileSum" class="tileSum"></p>';
    $('tiles').querySelectorAll('input').forEach(inp => inp.addEventListener('change', () => {
      const v = Math.max(0, Math.min(30, parseInt(inp.value, 10) || 0));
      inp.value = v;
      counts[inp.dataset.z][inp.dataset.t] = v;
      syncControls();
      run(newSeed());
    }));
    updateTileSum();
  }

  function updateTileSum() {
    const sc = byId[$('scenario').value];
    const land = Object.values(counts).reduce((a, z) => a + Object.values(z).reduce((x, y) => x + y, 0), 0);
    const total = cellCount(sc, Number($('rows').value));
    let msg, bad = false;
    if (sc.shape === 'grid') {
      const sea = total - land - (sc.fog || 0);
      msg = `${land} land${sc.fog ? `, ${sc.fog} fog` : ''}, ${sea} sea on a ${total}-hex map.`;
      bad = sea < Math.ceil(total * 0.25);
      if (bad) msg += ' Too little sea to separate islands: use a bigger map or fewer tiles.';
    } else {
      msg = `${land} of ${total} hexes.`;
      bad = land !== total;
      if (bad) msg += ` This board needs exactly ${total}.`;
    }
    $('tileSum').textContent = msg;
    $('tileSum').classList.toggle('bad', bad);
    return !bad;
  }

  function readOpts() {
    const sc = byId[$('scenario').value];
    const o = { scenario: sc.id, rows: Number($('rows').value), harborDefault: $('harborMode').value === 'default', counts };
    for (const k in boxes) o[k] = $(boxes[k]).checked;
    if (sc.shape === 'grid' || !(counts.all && counts.all.desert)) o.desertCentre = false;
    return o;
  }

  function syncControls() {
    const sc = byId[$('scenario').value];
    const grid = sc.shape === 'grid';
    $('rowsWrap').hidden = !grid;
    $('harborModeWrap').hidden = !sc.harborLayout;
    const desertOk = !grid && counts.all && counts.all.desert > 0;
    $('rDes').disabled = !desertOk;
    $('rDes').closest('label').classList.toggle('disabled', !desertOk);
    const goldOk = Object.values(counts).some(z => z.gold > 0);
    $('rGold').disabled = !goldOk;
    $('rGold').closest('label').classList.toggle('disabled', !goldOk);
    $('notes').innerHTML = (sc.notes || []).map(n => `<li>${n}</li>`).join('');
    $('notesWrap').hidden = !(sc.notes || []).length;
  }

  function selectScenario(id, keepCounts) {
    const sc = byId[id] || SCENARIOS[0];
    $('scenario').value = sc.id;
    if (!keepCounts) {
      counts = cloneTiles(sc);
      if (sc.rows) $('rows').value = sc.rows;
    }
    syncControls();
    renderTileEditor();
  }

  // URL hash: #<scenario>-<flags>-<rows>-<counts>-<seed>   (letters, digits and hyphens only)
  // new flags go on the end so older links still work
  const flagKeys = ['noSameRes', 'noSameNum', 'noRed', 'noEnds', 'desertCentre', 'ports', 'harborDefault', 'noRedGold'];
  const zoneKeys = sc => Object.keys(sc.tiles);
  function encode(o, seed) {
    const sc = byId[o.scenario];
    const custom = zoneKeys(sc).some(z => COUNT_TYPES.some(t => ((o.counts[z] || {})[t] || 0) !== (sc.tiles[z][t] || 0)));
    const c = custom ? zoneKeys(sc).map(z => COUNT_TYPES.map(t => (o.counts[z][t] || 0).toString(36)).join('')).join('') : 'x';
    return `${o.scenario}-${flagKeys.map(k => (o[k] ? 1 : 0)).join('')}-${o.rows}-${c}-${seed}`;
  }
  function decode(h) {
    const m = /^#?([a-z0-9]+)-([01]{7,8})-(\d+)-([a-z0-9]+)-([a-z0-9]+)$/.exec(h);
    if (!m || !byId[m[1]]) return null;
    const sc = byId[m[1]];
    const o = { scenario: m[1], rows: Number(m[3]) };
    flagKeys.forEach((k, i) => { o[k] = m[2][i] === '1'; });
    if (m[4] !== 'x') {
      const zs = zoneKeys(sc), L = COUNT_TYPES.length;
      if (m[4].length !== zs.length * L) return null;
      o.counts = {};
      zs.forEach((z, zi) => {
        o.counts[z] = {};
        COUNT_TYPES.forEach((t, ti) => { const v = parseInt(m[4][zi * L + ti], 36); if (v) o.counts[z][t] = v; });
      });
    }
    return { opts: o, seed: m[5] };
  }
  function applyOpts(o) {
    selectScenario(o.scenario, false);
    if (o.rows) $('rows').value = o.rows;
    if (o.counts) counts = o.counts;
    for (const k in boxes) if (k in o) $(boxes[k]).checked = !!o[k];
    if ('harborDefault' in o) $('harborMode').value = o.harborDefault ? 'default' : 'random';
    syncControls();
    renderTileEditor();
  }

  const newSeed = () => Math.random().toString(36).slice(2, 8);
  let current = '';

  function run(seed) {
    if (!updateTileSum()) { $('status').textContent = 'Fix the tile counts to generate a board.'; return; }
    const opts = readOpts();
    try { localStorage.setItem(KEY, JSON.stringify(opts)); } catch (e) { /* storage unavailable */ }
    let board = generate(opts, seed);
    // island maps occasionally paint themselves into a corner: try a few more seeds before giving up
    for (let i = 0; !board && i < 5; i++) { seed = newSeed(); board = generate(opts, seed); }
    if (!board) {
      $('status').textContent = 'Could not build a board with these rules and tiles. Try unticking a rule or changing the counts.';
      return;
    }
    render(board, opts);
    renderStats(board);
    current = encode(opts, seed);
    $('status').textContent = `Board ${seed}`;
    try { history.replaceState(null, '', '#' + current); } catch (e) { location.hash = current; }
  }

  $('gen').addEventListener('click', () => run(newSeed()));
  $('scenario').addEventListener('change', () => { selectScenario($('scenario').value, false); run(newSeed()); });
  $('rows').addEventListener('change', () => run(newSeed()));
  $('harborMode').addEventListener('change', () => run(newSeed()));
  $('resetTiles').addEventListener('click', () => { selectScenario($('scenario').value, false); run(newSeed()); });
  Object.values(boxes).forEach(id => $(id).addEventListener('change', () => { syncControls(); run(newSeed()); }));
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !/INPUT|BUTTON|SELECT/.test(e.target.tagName)) { e.preventDefault(); run(newSeed()); }
  });
  $('copy').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#' + current;
    try { await navigator.clipboard.writeText(url); $('status').textContent = 'Link copied. Anyone opening it sees this exact board.'; }
    catch (e) { $('status').textContent = url; }
  });

  // start: shared link wins, then saved settings
  const fromHash = decode(location.hash);
  if (fromHash) {
    applyOpts(fromHash.opts);
    run(fromHash.seed);
  } else {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* ignore */ }
    if (saved && byId[saved.scenario]) applyOpts(saved); else selectScenario('b4', false);
    run(newSeed());
  }

  // exposed for tests
  window.CatanGen = { generate, SCENARIOS, buildCells, TYPES };
}
