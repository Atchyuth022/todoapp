// Draws staff notation as SVG. Lengths are in staff spaces, scaled by SP.
const Score = (() => {
  const SP = 10;
  // Outlines from the Bravura music font, (c) Steinberg Media Technologies GmbH, SIL Open Font License 1.1.
  const GLYPH = {
    clef: 'M1.5 -1.66C1.5 -1.71 1.5 -1.71 1.53 -1.74C1.96 -2.14 2.29 -2.65 2.29 -3.26C2.29 -3.61 2.19 -3.95 2.03 -4.19C1.97 -4.28 1.86 -4.39 1.82 -4.39C1.76 -4.39 1.64 -4.29 1.56 -4.2C1.26 -3.87 1.17 -3.37 1.17 -2.96C1.17 -2.72 1.2 -2.46 1.22 -2.3C1.23 -2.25 1.24 -2.24 1.19 -2.2C0.61 -1.73 0 -1.16 0 -0.35C0 0.35 0.48 1.01 1.46 1.01C1.55 1.01 1.65 1 1.73 0.98C1.78 0.98 1.78 0.97 1.79 1.02C1.84 1.29 1.9 1.64 1.9 1.82C1.9 2.42 1.5 2.49 1.26 2.49C1.05 2.49 0.94 2.42 0.94 2.37C0.94 2.34 0.98 2.33 1.07 2.3C1.2 2.27 1.34 2.16 1.34 1.93C1.34 1.71 1.2 1.52 0.96 1.52C0.69 1.52 0.53 1.73 0.53 1.98C0.53 2.24 0.68 2.63 1.29 2.63C1.56 2.63 2.08 2.51 2.08 1.83C2.08 1.6 2 1.22 1.96 0.98C1.95 0.93 1.96 0.93 2.01 0.91C2.42 0.75 2.68 0.41 2.68 -0.04C2.68 -0.56 2.31 -1.01 1.72 -1.01C1.62 -1.01 1.62 -1.01 1.6 -1.08ZM1.88 -3.77C2.01 -3.77 2.12 -3.66 2.12 -3.44C2.12 -3 1.74 -2.64 1.42 -2.36C1.4 -2.34 1.38 -2.34 1.37 -2.4C1.36 -2.5 1.35 -2.64 1.35 -2.76C1.35 -3.39 1.64 -3.77 1.88 -3.77ZM1.44 -1.05C1.46 -0.97 1.46 -0.98 1.38 -0.95C1.03 -0.83 0.8 -0.52 0.8 -0.18C0.8 0.18 0.99 0.44 1.26 0.53C1.3 0.54 1.34 0.56 1.37 0.56C1.4 0.56 1.42 0.54 1.42 0.51C1.42 0.48 1.39 0.47 1.36 0.46C1.19 0.39 1.07 0.22 1.07 0.03C1.07 -0.2 1.23 -0.37 1.47 -0.44C1.54 -0.45 1.54 -0.45 1.55 -0.4L1.75 0.79C1.76 0.83 1.76 0.83 1.7 0.84C1.63 0.86 1.55 0.86 1.47 0.86C0.77 0.86 0.32 0.48 0.32 -0.08C0.32 -0.32 0.36 -0.63 0.69 -1.01C0.93 -1.28 1.12 -1.42 1.3 -1.58C1.34 -1.61 1.35 -1.6 1.36 -1.56ZM1.72 -0.41C1.71 -0.46 1.72 -0.47 1.76 -0.47C2.09 -0.44 2.36 -0.17 2.36 0.18C2.36 0.44 2.2 0.64 1.98 0.75C1.93 0.78 1.92 0.78 1.92 0.73Z',
    flat: 'M0.05 0.68C0.06 0.7 0.07 0.7 0.08 0.7C0.1 0.7 0.11 0.69 0.11 0.69C0.23 0.62 0.32 0.52 0.42 0.45C0.78 0.2 0.9 -0.04 0.9 -0.23C0.9 -0.46 0.73 -0.6 0.54 -0.61C0.48 -0.61 0.38 -0.58 0.32 -0.54C0.3 -0.52 0.26 -0.49 0.24 -0.49C0.23 -0.49 0.22 -0.49 0.22 -0.49C0.19 -0.5 0.17 -0.53 0.17 -0.56C0.18 -0.65 0.2 -1.61 0.2 -1.69C0.2 -1.73 0.16 -1.76 0.12 -1.76C0.07 -1.76 0 -1.72 0 -1.64C0 -1.64 0.02 0.64 0.05 0.68ZM0.19 0.32C0.19 0.32 0.18 0.08 0.18 -0.08C0.18 -0.14 0.18 -0.19 0.18 -0.2C0.21 -0.28 0.37 -0.4 0.46 -0.4C0.58 -0.4 0.63 -0.27 0.63 -0.17C0.63 0.05 0.44 0.26 0.27 0.37C0.26 0.38 0.24 0.38 0.23 0.38C0.2 0.38 0.19 0.34 0.19 0.32Z',
    sharp: 'M0.95 -0.47C0.98 -0.48 1 -0.52 1 -0.54V-0.82C1 -0.84 0.98 -0.86 0.97 -0.86C0.96 -0.86 0.96 -0.86 0.95 -0.85C0.95 -0.85 0.87 -0.82 0.85 -0.82C0.82 -0.82 0.79 -0.84 0.79 -0.87V-1.36C0.79 -1.38 0.77 -1.4 0.74 -1.4C0.7 -1.4 0.67 -1.38 0.67 -1.36V-0.84C0.67 -0.8 0.66 -0.74 0.62 -0.72C0.57 -0.69 0.44 -0.64 0.37 -0.62C0.33 -0.62 0.32 -0.67 0.32 -0.7V-1.18C0.32 -1.2 0.29 -1.22 0.26 -1.22C0.22 -1.22 0.2 -1.2 0.2 -1.18V-0.64C0.2 -0.58 0.18 -0.54 0.15 -0.53C0.13 -0.52 0.05 -0.49 0.05 -0.49C0.02 -0.48 0 -0.45 0 -0.42V-0.14C0 -0.12 0.01 -0.1 0.04 -0.1L0.04 -0.11C0.05 -0.11 0.11 -0.13 0.14 -0.15L0.14 -0.15C0.18 -0.15 0.2 -0.11 0.2 -0.08V0.32C0.2 0.36 0.18 0.4 0.16 0.41C0.13 0.42 0.05 0.45 0.05 0.45C0.02 0.46 0 0.49 0 0.52V0.8C0 0.82 0.01 0.84 0.04 0.84L0.04 0.83C0.05 0.83 0.1 0.81 0.14 0.8C0.14 0.79 0.15 0.79 0.15 0.79C0.18 0.79 0.2 0.84 0.2 0.86V1.35C0.2 1.37 0.22 1.39 0.25 1.39C0.29 1.39 0.32 1.37 0.32 1.35V0.79C0.32 0.74 0.34 0.71 0.36 0.7L0.6 0.6C0.6 0.6 0.61 0.6 0.61 0.6L0.62 0.6C0.65 0.6 0.67 0.65 0.67 0.67V1.17C0.67 1.2 0.7 1.22 0.72 1.22C0.77 1.22 0.79 1.2 0.79 1.17V0.6C0.79 0.57 0.81 0.52 0.84 0.51C0.86 0.5 0.95 0.47 0.95 0.47C0.98 0.46 1 0.42 1 0.4V0.12C1 0.1 0.98 0.08 0.97 0.08C0.96 0.08 0.96 0.08 0.95 0.09L0.84 0.13C0.82 0.13 0.79 0.1 0.79 0.06V-0.32C0.79 -0.34 0.81 -0.42 0.84 -0.43ZM0.67 0.18C0.65 0.26 0.46 0.34 0.37 0.34C0.34 0.34 0.32 0.33 0.32 0.32C0.31 0.3 0.31 0.22 0.31 0.12C0.31 -0 0.31 -0.14 0.32 -0.18C0.33 -0.24 0.51 -0.33 0.61 -0.33C0.64 -0.33 0.66 -0.32 0.67 -0.3C0.68 -0.28 0.69 -0.18 0.69 -0.08C0.69 0.03 0.68 0.14 0.67 0.18Z',
    flagUp: 'M0.95 3.16C0.95 3.16 1.06 2.78 1.06 2.47C1.06 1.97 0.85 1.5 0.6 1.1C0.39 0.78 0.22 0.44 0.16 0.05C0.15 -0.01 0.12 -0.04 0.08 -0.04C0.03 -0.04 0 -0.02 0 0.02V0.98C0.26 1.03 0.64 1.57 0.79 1.91C0.85 2.05 0.88 2.28 0.88 2.51C0.88 2.69 0.86 2.88 0.79 3.06C0.78 3.08 0.78 3.1 0.78 3.12C0.78 3.18 0.82 3.22 0.84 3.24C0.86 3.25 0.93 3.23 0.95 3.16Z',
    four: 'M1.45 0.3V-0.56C1.45 -0.59 1.44 -0.63 1.4 -0.63C1.36 -0.63 1.34 -0.62 1.32 -0.59L0.94 -0.13C0.92 -0.11 0.9 -0.09 0.9 -0.04V0.3H0.36C0.68 0.02 1.32 -0.88 1.34 -0.93L1.34 -0.94C1.34 -0.98 1.31 -1 1.28 -1C1.24 -1 1.08 -1 1.01 -1C0.94 -1 0.76 -1 0.72 -1C0.69 -1 0.63 -0.99 0.63 -0.93C0.63 -0.43 0.24 0.12 0.12 0.29L0.1 0.32C0.1 0.32 0.1 0.33 0.1 0.33L0.09 0.33C0.08 0.35 0.08 0.37 0.08 0.38C0.08 0.42 0.11 0.45 0.16 0.45H0.9V0.7C0.9 0.81 0.82 0.84 0.74 0.84C0.68 0.84 0.65 0.88 0.65 0.92C0.65 0.96 0.67 1 0.73 1H1.58C1.62 1 1.66 0.97 1.66 0.92C1.66 0.86 1.61 0.84 1.57 0.84C1.53 0.84 1.45 0.81 1.45 0.68V0.45H1.74C1.78 0.45 1.8 0.42 1.8 0.37C1.8 0.32 1.78 0.3 1.74 0.3Z',
  };
  GLYPH.flagDown = GLYPH.flagUp; // drawn mirrored

  const BOTTOM = NOTE.E4.line; // the lowest staff line is E
  const rise = id => (NOTE[id].line - BOTTOM) * SP / 2; // height above the bottom line

  const glyph = (name, x, y, flip = 1) =>
    `<path class="ink" d="${GLYPH[name]}" transform="translate(${x} ${y}) scale(${SP} ${SP * flip})"/>`;
  const line = (x1, y1, x2, y2, w = 1.2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`;
  const staff = (x1, x2, y) => [0, 1, 2, 3, 4].map(i => line(x1, y - i * SP, x2, y - i * SP, 1)).join('');

  function head(id, beats, x, y) {
    const cy = y - rise(id), steps = NOTE[id].line - BOTTOM, open = beats >= 2;
    let s = '';
    for (let l = -2; l >= steps; l -= 2) s += line(x - 11, y - l * SP / 2, x + 11, y - l * SP / 2);
    for (let l = 10; l <= steps; l += 2) s += line(x - 11, y - l * SP / 2, x + 11, y - l * SP / 2);
    s += `<ellipse class="${open ? 'open' : 'ink'}" cx="${x}" cy="${cy}" rx="${beats >= 4 ? 7 : 6}" ry="4.2" transform="rotate(${beats >= 4 ? 0 : -20} ${x} ${cy})"/>`;
    if (NOTE[id].accidental) s += glyph(NOTE[id].accidental, x - 20, cy);
    if (beats % 1 === .5 && beats > 1) s += `<circle class="ink" cx="${x + 12}" cy="${cy - (steps % 2 ? 0 : 5)}" r="2"/>`;
    return s;
  }

  const stemUp = id => NOTE[id].line < NOTE.B4.line;
  function stem(id, x, y, up, tip) {
    const sx = x + (up ? 5.6 : -5.6);
    return line(sx, y - rise(id) + (up ? -2 : 2), sx, tip, 1.4);
  }
  const tipOf = (id, y, up) => y - rise(id) + (up ? -34 : 34);

  // One note on a short staff, for the readout beside the flute.
  function single(id, w = 118, h = 124) {
    const y = 86;
    let s = staff(1, w - 1, y) + glyph('clef', 8, y - SP);
    if (id) s += head(id, 4, w - 34, y);
    return `<svg class="score" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${id ? NOTE[id].spoken + ' on the staff' : 'Empty staff'}">${s}</svg>`;
  }

  // A single note shape without a staff, for the lesson on counting.
  function value(beats) {
    const y = 48, x = 20;
    let s = `<ellipse class="${beats >= 2 ? 'open' : 'ink'}" cx="${x}" cy="${y}" rx="${beats >= 4 ? 7 : 6}" ry="4.2" transform="rotate(${beats >= 4 ? 0 : -20} ${x} ${y})"/>`;
    if (beats < 4) s += line(x + 5.6, y - 2, x + 5.6, y - 34, 1.4);
    if (beats === .5) s += glyph('flagUp', x + 5, y - 34);
    return `<svg class="score" width="44" height="60" viewBox="0 0 44 60" aria-hidden="true">${s}</svg>`;
  }

  const width = beats => (beats < 1 ? 30 : beats < 2 ? 33 + (beats - 1) * 14 : beats < 4 ? 50 : 66);

  // A whole tune, wrapped to the given width. `done` notes are behind the player, `now` is current.
  function tune(t, W, now) {
    const LEFT = 40, TIME = 26, sizes = t.measures.map(m => m.reduce((a, n) => a + width(n.beats), 24));
    let per = 4, rows;
    const fits = n => {
      rows = [];
      for (let i = 0; i < sizes.length; i += n) rows.push(sizes.slice(i, i + n));
      return rows.every((r, i) => r.reduce((a, b) => a + b) <= W - LEFT - (i ? 0 : TIME) - 2);
    };
    while (per > 1 && !fits(per)) per /= 2;
    fits(per);

    const ROW = 112, H = rows.length * ROW + 4;
    let s = '', m = 0, i = 0;
    rows.forEach((row, r) => {
      const y = r * ROW + 74;
      let x = LEFT + (r ? 0 : TIME);
      const natural = row.reduce((a, b) => a + b), k = (W - x - 2) / natural; // justify each row to the full width
      s += staff(1, x + natural * k, y) + glyph('clef', 6, y - SP);
      if (!r) s += glyph('four', LEFT, y - 3 * SP) + glyph('four', LEFT, y - SP);
      row.forEach((size, c) => {
        const bar = t.measures[m], end = x + size * k;
        let nx = x + 20 * k, group = [];
        const flush = () => {
          if (!group.length) return;
          const up = group.filter(n => stemUp(n.id)).length * 2 > group.length;
          const tips = group.map(n => tipOf(n.id, y, up)), tip = up ? Math.min(...tips) : Math.max(...tips);
          for (const n of group) s += `<g class="${n.cls}">${stem(n.id, n.x, y, up, tip)}</g>`;
          const dx = up ? 5.6 : -5.6;
          if (group.length > 1) s += line(group[0].x + dx - .7, tip, group.at(-1).x + dx + .7, tip, 5);
          else s += glyph(up ? 'flagUp' : 'flagDown', group[0].x + dx - .6, tip, up ? 1 : -1);
          group = [];
        };
        bar.forEach((n, j) => {
          const cls = i < now ? 'past' : i === now ? 'now' : '';
          if (cls === 'now') s += `<rect class="mark" x="${nx - 14}" y="${y - 64}" width="28" height="98" rx="7"/>`;
          s += `<g class="${cls}">${head(n.id, n.beats, nx, y)}<text x="${nx}" y="${y + 27}">${NOTE[n.id].name}</text></g>`;
          if (n.beats < 1) {
            group.push({ ...n, x: nx, cls });
            if (group.length === 4 || bar[j + 1]?.beats !== n.beats) flush();
          } else if (n.beats < 4) {
            const up = stemUp(n.id);
            s += `<g class="${cls}">${stem(n.id, nx, y, up, tipOf(n.id, y, up))}</g>`;
          }
          nx += width(n.beats) * k;
          i++;
        });
        const last = m === sizes.length - 1;
        s += line(end - (last ? 5 : 0), y, end - (last ? 5 : 0), y - 4 * SP) + (last ? line(end - 1, y, end - 1, y - 4 * SP, 3) : '');
        x = end;
        m++;
      });
    });
    const label = `${t.title}: ${t.measures.map(b => b.map(n => NOTE[n.id].spoken).join(' ')).join(', ')}`;
    return `<svg class="score" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${s}</svg>`;
  }

  return { single, tune, value };
})();
