/* Catan map generator: plain JS, no dependencies. */
{
  // ---------- game data ----------
  const RES = {
    wood:   { name: 'Wood',   color: '#2f6b2f' },
    brick:  { name: 'Brick',  color: '#b5532d' },
    wool:   { name: 'Wool',   color: '#8cc152' },
    grain:  { name: 'Grain',  color: '#e3b53b' },
    ore:    { name: 'Ore',    color: '#7d8691' },
    desert: { name: 'Desert', color: '#d9c48e' },
  };
  const RES_ORDER = ['wood', 'brick', 'wool', 'grain', 'ore'];

  const rep = (v, n) => Array(n).fill(v);

  const BOARDS = {
    // Base game, 3-4 players
    4: {
      rows: [3, 4, 5, 4, 3],
      tiles: [...rep('wood', 4), ...rep('wool', 4), ...rep('grain', 4), ...rep('brick', 3), ...rep('ore', 3), 'desert'],
      numbers: [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12],
      ports: [...rep('any', 4), 'wood', 'brick', 'wool', 'grain', 'ore'],
    },
    // 5-6 player extension
    6: {
      rows: [3, 4, 5, 6, 5, 4, 3],
      tiles: [...rep('wood', 6), ...rep('wool', 6), ...rep('grain', 6), ...rep('brick', 5), ...rep('ore', 5), ...rep('desert', 2)],
      numbers: [2, 2, ...[3, 4, 5, 6, 8, 9, 10, 11].flatMap(n => rep(n, 3)), 12, 12],
      ports: [...rep('any', 5), 'wood', 'brick', 'wool', 'wool', 'grain', 'ore'],
    },
  };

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

  // ---------- geometry (pointy-top hexes) ----------
  const S = 50;                    // hex radius (centre to corner)
  const W = Math.sqrt(3) * S;      // hex width = distance between neighbour centres

  function buildLayout(rows) {
    const cells = [];
    rows.forEach((len, r) => {
      for (let i = 0; i < len; i++) {
        cells.push({
          x: (i - (len - 1) / 2) * W,
          y: (r - (rows.length - 1) / 2) * 1.5 * S,
        });
      }
    });
    const near = (a, b) => Math.abs(a - b) < 1;
    // edge k faces direction 60k degrees; corners k and k+1 are at 60k-30 and 60k+30
    cells.forEach((c, idx) => { c.id = idx; });
    cells.forEach(c => {
      c.nb = [];
      c.coast = [];
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k;
        const nx = c.x + W * Math.cos(ang), ny = c.y + W * Math.sin(ang);
        const n = cells.find(o => near(o.x, nx) && near(o.y, ny));
        if (n) c.nb.push(n.id); else c.coast.push(k);
      }
    });
    // centre cell: closest to origin
    const centre = cells.reduce((b, c) => (Math.hypot(c.x, c.y) < Math.hypot(b.x, b.y) ? c : b));
    return { cells, centre: centre.id };
  }

  const corner = (c, k) => {
    const a = (Math.PI / 180) * (60 * k - 30);
    return [c.x + S * Math.cos(a), c.y + S * Math.sin(a)];
  };

  // ---------- constrained placement (randomised backtracking) ----------
  // order: cell ids to fill; pool: values to place; ok(cellId, value, assigned) -> bool
  function place(order, pool, ok, rnd, limit = 20000) {
    const counts = new Map();
    pool.forEach(v => counts.set(v, (counts.get(v) || 0) + 1));
    const assigned = {};
    let steps = 0;
    function go(i) {
      if (i === order.length) return true;
      if (++steps > limit) return false;
      const id = order[i];
      for (const v of shuffle([...counts.keys()].filter(k => counts.get(k) > 0), rnd)) {
        if (!ok(id, v, assigned)) continue;
        assigned[id] = v;
        counts.set(v, counts.get(v) - 1);
        if (go(i + 1)) return true;
        counts.set(v, counts.get(v) + 1);
        delete assigned[id];
      }
      return false;
    }
    return go(0) ? assigned : null;
  }

  // breadth-first order from a random start keeps neighbours close together in the search
  function bfsOrder(cells, ids, rnd) {
    const want = new Set(ids);
    const start = ids[Math.floor(rnd() * ids.length)];
    const seen = new Set([start]), out = [], q = [start];
    while (q.length) {
      const id = q.shift();
      out.push(id);
      for (const n of shuffle(cells[id].nb, rnd)) {
        if (want.has(n) && !seen.has(n)) { seen.add(n); q.push(n); }
      }
    }
    ids.forEach(id => { if (!seen.has(id)) out.push(id); });
    return out;
  }

  function generate(opts, seed) {
    const cfg = BOARDS[opts.size];
    const { cells, centre } = buildLayout(cfg.rows);
    const rnd = mulberry32(hashSeed(seed));

    for (let attempt = 0; attempt < 200; attempt++) {
      // 1. resources
      const fixed = {};
      let pool = cfg.tiles.slice();
      if (opts.desertCentre) {
        fixed[centre] = 'desert';
        pool.splice(pool.indexOf('desert'), 1);
      }
      const resIds = cells.map(c => c.id).filter(id => !(id in fixed));
      const resOk = (id, v, a) => {
        if (!opts.noSameRes || v === 'desert') return true;
        return !cells[id].nb.some(n => (a[n] ?? fixed[n]) === v);
      };
      const res = place(bfsOrder(cells, resIds, rnd), pool, resOk, rnd);
      if (!res) continue;
      Object.assign(res, fixed);

      // 2. numbers on non-desert tiles
      const numIds = cells.map(c => c.id).filter(id => res[id] !== 'desert');
      const red = n => n === 6 || n === 8;
      const end = n => n === 2 || n === 12;
      const numOk = (id, v, a) => cells[id].nb.every(n => {
        const o = a[n];
        if (o === undefined) return true;
        if (opts.noSameNum && o === v) return false;
        if (opts.noRed && red(o) && red(v)) return false;
        if (opts.noEnds && end(o) && end(v)) return false;
        return true;
      });
      const nums = place(bfsOrder(cells, numIds, rnd), cfg.numbers, numOk, rnd);
      if (!nums) continue;

      // 3. harbors: spread evenly round the coast, types shuffled
      const coast = [];
      cells.forEach(c => c.coast.forEach(k => {
        const [x1, y1] = corner(c, k), [x2, y2] = corner(c, k + 1);
        coast.push({ cell: c.id, k, ang: Math.atan2((y1 + y2) / 2, (x1 + x2) / 2) });
      }));
      coast.sort((a, b) => a.ang - b.ang);
      const types = shuffle(cfg.ports, rnd);
      const off = Math.floor(rnd() * coast.length);
      const ports = types.map((t, i) => ({ ...coast[(off + Math.floor((i * coast.length) / types.length)) % coast.length], type: t }));

      return { cells, res, nums, ports };
    }
    return null;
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

  function render(board, showPorts) {
    svg.textContent = '';
    const { cells, res, nums, ports } = board;
    const xs = cells.map(c => c.x), ys = cells.map(c => c.y);
    const pad = S * (showPorts ? 2.1 : 1.4);
    const minX = Math.min(...xs) - W / 2 - pad, maxX = Math.max(...xs) + W / 2 + pad;
    const minY = Math.min(...ys) - S - pad, maxY = Math.max(...ys) + S + pad;
    svg.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);

    // sand frame behind the island
    const frame = el('g', {}, svg);
    cells.forEach(c => {
      const pts = [0, 1, 2, 3, 4, 5].map(k => {
        const a = (Math.PI / 180) * (60 * k - 30);
        return `${c.x + (S + 14) * Math.cos(a)},${c.y + (S + 14) * Math.sin(a)}`;
      }).join(' ');
      el('polygon', { points: pts, fill: '#e9d9a6' }, frame);
    });

    if (showPorts) {
      ports.forEach(p => {
        const c = cells[p.cell];
        const [x1, y1] = corner(c, p.k), [x2, y2] = corner(c, p.k + 1);
        const ang = (Math.PI / 3) * p.k;
        const px = c.x + 1.42 * S * Math.cos(ang), py = c.y + 1.42 * S * Math.sin(ang);
        const g = el('g', {}, svg);
        el('line', { x1, y1, x2: px, y2: py, class: 'portLine' }, g);
        el('line', { x1: x2, y1: y2, x2: px, y2: py, class: 'portLine' }, g);
        const isAny = p.type === 'any';
        el('circle', { cx: px, cy: py, r: 21, class: 'portBg', fill: isAny ? '#ffffff' : RES[p.type].color }, g);
        const txtFill = isAny || p.type === 'grain' || p.type === 'wool' ? '#14212b' : '#ffffff';
        const t1 = el('text', { x: px, y: py - 1, class: 'portText', fill: txtFill }, g);
        t1.textContent = isAny ? '3:1' : '2:1';
        const t2 = el('text', { x: px, y: py + 11, class: 'portText', fill: txtFill, 'font-size': 9 }, g);
        t2.textContent = isAny ? 'any' : RES[p.type].name;
      });
    }

    cells.forEach((c, i) => {
      const g = el('g', { class: 'tile', style: `animation-delay:${i * 18}ms` }, svg);
      const pts = [0, 1, 2, 3, 4, 5].map(k => corner(c, k).join(',')).join(' ');
      const r = res[c.id];
      el('polygon', { points: pts, class: 'hex', fill: RES[r].color }, g);
      const lbl = el('text', { x: c.x, y: c.y - S * 0.55, class: 'resLabel' }, g);
      lbl.textContent = RES[r].name;
      const n = nums[c.id];
      if (n) {
        const hot = n === 6 || n === 8 ? ' hot' : '';
        el('circle', { cx: c.x, cy: c.y + 4, r: 19, class: 'token' }, g);
        const t = el('text', { x: c.x, y: c.y + 9, class: 'num' + hot }, g);
        t.textContent = n;
        const p = pips(n);
        for (let j = 0; j < p; j++) {
          el('circle', { cx: c.x + (j - (p - 1) / 2) * 4.5, cy: c.y + 16, r: 1.6, class: 'pip' + hot }, g);
        }
      }
    });
  }

  function renderStats(board) {
    const totals = Object.fromEntries(RES_ORDER.map(r => [r, 0]));
    board.cells.forEach(c => { if (board.nums[c.id]) totals[board.res[c.id]] += pips(board.nums[c.id]); });
    const max = Math.max(...Object.values(totals), 1);
    document.getElementById('stats').innerHTML =
      '<h2>Pips per resource</h2>' +
      RES_ORDER.map(r => `<div class="row"><span>${RES[r].name}</span><div class="bar"><i style="width:${(totals[r] / max) * 100}%;background:${RES[r].color}"></i></div><b>${totals[r]}</b></div>`).join('');
  }

  // ---------- UI ----------
  const $ = id => document.getElementById(id);
  const boxes = { noSameRes: 'rRes', noSameNum: 'rNum', noRed: 'rRed', noEnds: 'rEnd', desertCentre: 'rDes', ports: 'rPort' };
  const KEY = 'catan-gen-settings';

  function readOpts() {
    const o = { size: Number(document.querySelector('input[name=size]:checked').value) };
    for (const k in boxes) o[k] = $(boxes[k]).checked;
    if (o.size === 6) o.desertCentre = false; // two deserts, no single centre hex
    return o;
  }
  function writeOpts(o) {
    document.querySelector(`input[name=size][value="${o.size}"]`).checked = true;
    for (const k in boxes) if (k in o) $(boxes[k]).checked = !!o[k];
    syncDisabled();
  }
  function syncDisabled() {
    const big = document.querySelector('input[name=size]:checked').value === '6';
    $('rDes').disabled = big;
    $('rDes').closest('label').classList.toggle('disabled', big);
  }

  // URL hash: #<size>-<flags>-<seed>, e.g. #4-111001-k3j9x2 (plain letters/digits/hyphens)
  const flagKeys = Object.keys(boxes);
  const encode = (o, seed) => `${o.size}-${flagKeys.map(k => (o[k] ? 1 : 0)).join('')}-${seed}`;
  function decode(h) {
    const m = /^#?([46])-([01]{6})-([a-z0-9]+)$/.exec(h);
    if (!m) return null;
    const o = { size: Number(m[1]) };
    flagKeys.forEach((k, i) => { o[k] = m[2][i] === '1'; });
    return { opts: o, seed: m[3] };
  }

  const newSeed = () => Math.random().toString(36).slice(2, 8);
  let current = '';

  function run(seed) {
    const opts = readOpts();
    try { localStorage.setItem(KEY, JSON.stringify(opts)); } catch (e) { /* storage unavailable */ }
    const board = generate(opts, seed);
    if (!board) {
      $('status').textContent = 'Could not satisfy these rules. Try unticking one.';
      return;
    }
    render(board, opts.ports);
    renderStats(board);
    current = encode(opts, seed);
    $('status').textContent = `Board ${seed}`;
    try { history.replaceState(null, '', '#' + current); } catch (e) { location.hash = current; }
  }

  $('gen').addEventListener('click', () => run(newSeed()));
  document.querySelectorAll('#panel input').forEach(i => i.addEventListener('change', () => { syncDisabled(); run(newSeed()); }));
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !/INPUT|BUTTON/.test(e.target.tagName)) { e.preventDefault(); run(newSeed()); }
  });
  $('copy').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#' + current;
    try { await navigator.clipboard.writeText(url); $('status').textContent = 'Link copied. Anyone opening it sees this exact board.'; }
    catch (e) { $('status').textContent = url; }
  });

  // start: shared link wins, then saved settings
  const fromHash = decode(location.hash);
  if (fromHash) {
    writeOpts(fromHash.opts);
    run(fromHash.seed);
  } else {
    try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved) writeOpts(saved); } catch (e) { /* ignore */ }
    syncDisabled();
    run(newSeed());
  }

  // expose for tests
  window.CatanGen = { generate, BOARDS, buildLayout };
}
