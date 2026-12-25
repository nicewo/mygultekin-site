// Karisik pano cizimi: kablolar klemensten dik cikar, kanala girer, tasar, sarkar (uygulama ekrani degil).
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const n1 = (v) => Math.round(v * 10) / 10;

// noktalardan gecen yumusak egri (Catmull-Rom -> Bezier)
function spline(p, k = 0.17) {
  let d = `M${n1(p[0][0])},${n1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${n1(b[0] + (c[0] - a[0]) * k)},${n1(b[1] + (c[1] - a[1]) * k)} ${n1(c[0] - (e[0] - b[0]) * k)},${n1(c[1] - (e[1] - b[1]) * k)} ${n1(c[0])},${n1(c[1])}`;
  }
  return d;
}
const shade = (hex, m) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * m))).toString(16).padStart(2, "0")).join("");

// golge + koyu kenar + renk + parlama = yuvarlak kablo
function cable(d, col, w) {
  return `<path d="${d}" stroke="#000" stroke-opacity=".38" stroke-width="${w + 2}" transform="translate(4 7)"/>`
    + `<path d="${d}" stroke="${shade(col, 0.42)}" stroke-width="${w + 2}"/><path d="${d}" stroke="${col}" stroke-width="${w - 1.5}"/>`
    + `<path d="${d}" stroke="#fff" stroke-opacity=".34" stroke-width="${n1(w * 0.2)}" transform="translate(-1.4 -1.4)"/>`;
}
const ferrule = (x, y, dir) => `<rect x="${n1(x - 5)}" y="${n1(dir > 0 ? y - 3 : y - 13)}" width="10" height="16" rx="2.5" fill="#D9DEE4" stroke="#59626D" stroke-width="1.5"/>`;

export function messyPanel(id, { w = 860, h = 1100, seed = 7, highlight = true } = {}) {
  const R = rng(seed), rr = (a, b) => a + R() * (b - a), pick = (a) => a[Math.floor(R() * a.length)];
  const cols = ["#8A5A2B", "#23272D", "#7E868F", "#2F6FDB", "#2F6FDB", "#D2333A", "#D2333A", "#E4E6E8", "#E4E6E8", "#2E9B57", "#D9B12C"];
  const X0 = 122, X1 = 738, rows = [185, 465, 745], duct = [325, 605, 877], T = 962;
  let s = `<svg id="${id}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;top:0;overflow:visible">`;
  s += `<rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="18" fill="#3A444F" stroke="#5A6673" stroke-width="8"/>`;
  s += `<rect x="38" y="38" width="${w - 76}" height="${h - 76}" rx="6" fill="#B9BFC4"/><rect x="38" y="38" width="${w - 76}" height="26" fill="#000" opacity=".22"/>`;
  for (const [x, y] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) s += `<circle cx="${x}" cy="${y}" r="6" fill="#8C97A3"/>`;

  // kablo kanallari (kapagi acik, tirnakli)
  const comb = (x, y, ww, hh, vert) => {
    let o = `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="#4A5159"/>`;
    const L = vert ? hh : ww;
    for (let i = 4; i < L - 8; i += 18) o += vert
      ? `<rect x="${x}" y="${y + i}" width="12" height="11" fill="#87909A"/><rect x="${x + ww - 12}" y="${y + i}" width="12" height="11" fill="#87909A"/>`
      : `<rect x="${x + i}" y="${y}" width="11" height="13" fill="#87909A"/><rect x="${x + i}" y="${y + hh - 13}" width="11" height="13" fill="#87909A"/>`;
    return o + `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="none" stroke="#5E6770" stroke-width="2"/>`;
  };
  s += comb(48, 68, 56, h - 118, true) + comb(w - 104, 68, 56, h - 118, true);
  for (const y of duct) s += comb(104, y - 29, w - 208, 58, false);

  // cihazlar
  const top = [[], [], []], bot = [[], [], []];
  const dev = (r, x, dw, kind) => {
    const y = rows[r] - 56, H = 112, dark = kind === "plc" || kind === "drv" || kind === "con";
    const body = { mcb: "#E9ECEF", psu: "#A9B1B9", drv: "#2B3138", plc: "#363D46", rly: "#DDE1E5", con: "#30363E" }[kind];
    let o = `<rect x="${x + 4}" y="${y + 6}" width="${dw}" height="${H}" rx="5" fill="#000" opacity=".3"/><rect x="${x}" y="${y}" width="${dw}" height="${H}" rx="5" fill="${body}" stroke="${dark ? "#14181C" : "#7D8791"}" stroke-width="2"/>`;
    const np = Math.max(1, Math.round(dw / 30));
    for (let i = 0; i < np; i++) {
      const px = x + (dw * (i + 0.5)) / np;
      for (const py of [y + 11, y + H - 11]) o += `<circle cx="${n1(px)}" cy="${py}" r="7" fill="#C6CCD2" stroke="#4B545D" stroke-width="2"/><path d="M${n1(px - 4)},${py - 3}l8,6" stroke="#4B545D" stroke-width="2"/>`;
      top[r].push(px); bot[r].push(px);
    }
    const my = y + 26, mh = H - 52;
    if (kind === "mcb") for (let i = 0; i < np; i++) { const px = x + (dw * (i + 0.5)) / np; o += `<rect x="${n1(px - 9)}" y="${my + 8}" width="18" height="40" rx="3" fill="#B9C0C7"/><rect x="${n1(px - 7)}" y="${my + 11}" width="14" height="19" rx="3" fill="#1F4E9E"/>`; }
    if (kind === "rly") o += `<rect x="${x + 5}" y="${my}" width="${dw - 10}" height="${mh}" rx="3" fill="#E8A33A" opacity=".85"/><circle cx="${x + dw / 2}" cy="${my + 12}" r="4" fill="#3BE07A"/>`;
    if (kind === "psu") { for (let i = 0; i < 6; i++) o += `<rect x="${x + 14}" y="${my + 6 + i * 9}" width="${dw - 52}" height="4" fill="#6E7780"/>`; o += `<circle cx="${x + dw - 20}" cy="${my + 14}" r="6" fill="#3BE07A"/>`; }
    if (kind === "drv") o += `<rect x="${x + 16}" y="${my + 4}" width="${dw - 32}" height="26" rx="3" fill="#0B0F12"/><text x="${x + dw / 2}" y="${my + 25}" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="24" fill="#FF5A4F">50.0</text><circle cx="${x + dw / 2}" cy="${my + 46}" r="10" fill="#59636E"/>`;
    if (kind === "plc") { for (let i = 0; i < Math.floor((dw - 24) / 14); i++) for (let j = 0; j < 2; j++) o += `<rect x="${x + 14 + i * 14}" y="${my + 8 + j * 16}" width="8" height="8" fill="${R() > 0.45 ? "#3BE07A" : "#56616C"}"/>`; o += `<rect x="${x + 14}" y="${my + 42}" width="${dw - 28}" height="10" rx="2" fill="#1F6FD0"/>`; }
    if (kind === "con") o += `<rect x="${x + 12}" y="${my + 4}" width="${dw - 24}" height="${mh - 8}" rx="4" fill="#48515B"/><rect x="${x + dw / 2 - 13}" y="${my + 16}" width="26" height="26" rx="3" fill="#20252B"/>`;
    return o;
  };
  const layout = [
    [["mcb", 90], ["mcb", 32], ["mcb", 32], ["mcb", 32], ["psu", 120], ["drv", 118], ["drv", 118]],
    [["plc", 250], ["plc", 90], ["rly", 32], ["rly", 32], ["rly", 32], ["rly", 32], ["rly", 32], ["rly", 32]],
    [["con", 92], ["con", 92], ["con", 92], ["mcb", 90], ["rly", 32], ["rly", 32], ["psu", 118]],
  ];
  layout.forEach((L, r) => {
    s += `<rect x="108" y="${rows[r] - 15}" width="${w - 216}" height="30" fill="#DDE2E6" stroke="#8B949D" stroke-width="2"/>`;
    let x = X0; for (const [k, dw] of L) { s += dev(r, x, dw, k); x += dw + 7; }
  });
  s += `<rect x="108" y="${T + 24}" width="${w - 216}" height="26" fill="#DDE2E6"/>`;
  const term = [];
  for (let i = 0; i < 24; i++) { const x = 118 + i * 26; term.push(x + 12); s += `<rect x="${x}" y="${T}" width="24" height="76" rx="2" fill="${i % 8 === 7 ? "#4FA35B" : i % 8 === 6 ? "#4C7FD0" : "#C9BFA8"}" stroke="#6E6A5E" stroke-width="2"/><circle cx="${x + 12}" cy="${T + 13}" r="6.5" fill="#E6E9EC" stroke="#5A5F66" stroke-width="2"/><circle cx="${x + 12}" cy="${T + 62}" r="6.5" fill="#E6E9EC" stroke="#5A5F66" stroke-width="2"/>`; }

  // kanala bakan uclar: ustten inen (yon +1) ve alttan cikan (yon -1)
  const A = (r) => ({ x: pick(bot[r]), y: rows[r] + 45, dir: 1, d: r });
  const B = (r) => (r === 2 ? { x: pick(term), y: T + 13, dir: -1, d: 2 } : { x: pick(top[r + 1]), y: rows[r + 1] - 45, dir: -1, d: r });
  const lane = (d) => duct[d] + rr(-33, 33);
  const run = (xa, xb, y) => { // kanal boyunca dalgali yatay gidis
    const o = [], n = Math.floor(Math.abs(xb - xa) / 95), g = Math.sign(xb - xa);
    for (let i = 1; i <= n; i++) o.push([xa + (g * Math.abs(xb - xa) * i) / (n + 1), y + rr(-13, 15)]);
    return o;
  };
  const leg = (p, y, g) => [[p.x, p.y], [p.x + rr(-3, 3), p.y + p.dir * 24], [p.x + g * rr(14, 26), y - p.dir * rr(2, 10)]];
  const back = [], front = [], fer = [];
  const add = (list, pts, col, ww) => list.push(cable(spline(pts), col, ww));
  const wireW = () => pick([6, 6.5, 7, 8.5]);

  // 1) ayni kanali kullananlar
  for (let d = 0; d < 3; d++) for (let i = 0; i < 17; i++) {
    const a = A(d), b = R() > 0.25 ? B(d) : A(d); if (Math.abs(a.x - b.x) < 70) continue;
    const g = Math.sign(b.x - a.x), y = lane(d), y2 = y + rr(-12, 12);
    add(back, [...leg(a, y, g), ...run(a.x + g * 30, b.x - g * 30, (y + y2) / 2), ...leg(b, y2, -g).reverse()], pick(cols), wireW());
    fer.push(ferrule(a.x, a.y, a.dir), ferrule(b.x, b.y, b.dir));
  }
  // 2) yan kanaldan baska kata gidenler
  for (let i = 0; i < 26; i++) {
    const d1 = i % 2, d2 = d1 + 1 + (d1 === 0 && R() > 0.5 ? 1 : 0), a = R() > 0.4 ? A(d1) : B(d1), b = R() > 0.5 ? B(d2) : A(d2);
    const left = R() > 0.5, sx = (left ? 76 : w - 76) + rr(-23, 23), g = left ? -1 : 1, y1 = lane(d1), y2 = lane(d2), mids = [];
    for (let y = y1 + 75; y < y2 - 60; y += 85) mids.push([sx + rr(-8, 8), y]);
    add(back, [...leg(a, y1, g), ...run(a.x + g * 30, sx - g * 34, y1), [sx - g * 6, y1 + 22], ...mids, [sx - g * 6, y2 - 22], ...run(sx - g * 34, b.x + g * 30, y2), ...leg(b, y2, g).reverse()], pick(cols), wireW());
    fer.push(ferrule(a.x, a.y, a.dir), ferrule(b.x, b.y, b.dir));
  }
  // 3) kanala sokulmamis, cihazlarin onunden sarkanlar
  for (let i = 0; i < 13; i++) {
    const r = i % 2, a = A(r), b = R() > 0.35 ? B(r + 1) : A(r + 1), dx = b.x - a.x; if (Math.abs(dx) > 330) continue;
    const belly = rr(24, 70) * (R() > 0.5 ? 1 : -1), y0 = duct[r], y3 = duct[r + 1];
    const low = b.dir > 0 ? [[b.x - Math.sign(dx || 1) * 26, y3 + rr(6, 26)], [b.x + 2, b.y + 26]] : [[b.x + rr(-6, 6), b.y - 30]];
    add(front, [[a.x, a.y], [a.x, a.y + 28], [a.x + dx * 0.12 + belly * 0.5, y0 + 40], [a.x + dx * 0.45 + belly, rows[r + 1] + rr(-10, 20)], [a.x + dx * 0.8 + belly * 0.5, y3 - 46], ...low, [b.x, b.y]], pick(cols), wireW());
    fer.push(ferrule(a.x, a.y, a.dir), ferrule(b.x, b.y, b.dir));
  }
  // 4) fazla kablo kangali + bosta kalan uclar
  const coil = (cx, cy, col, rad) => { let p = []; for (let t = -0.6; t < 5.6 * Math.PI; t += 0.55) p.push([cx + Math.cos(t) * (rad + Math.sin(t * 0.7) * 6), cy + Math.sin(t) * (rad * 0.72 + Math.cos(t * 0.9) * 5)]); return p; };
  const loose = (x, y, ex, ey, col) => { add(front, [[x, y], [x, y + 30], [(x + ex) / 2 + 18, (y + ey) / 2], [ex - 6, ey - 34], [ex, ey]], col, 7.5); front.push(`<rect x="${ex - 4}" y="${ey - 2}" width="8" height="20" rx="2" fill="#D98B4A" stroke="#7A4A22" stroke-width="1.5"/>`); };
  add(front, [[bot[1][3], rows[1] + 45], [bot[1][3], rows[1] + 78], [205, 610], ...coil(222, 668, "", 46)], "#E4E6E8", 7.5);
  front.push(`<rect x="258" y="655" width="22" height="9" rx="3" fill="#111" transform="rotate(12 268 660)"/>`);
  loose(bot[0][6], rows[0] + 45, 392, 440, "#D2333A"); loose(bot[1][11], rows[1] + 45, 566, 722, "#2F6FDB");

  s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${back.join("")}</g>`;
  if (highlight) {
    const x = bot[0][4], ex = 612, ey = 905;
    const d = spline([[x, rows[0] + 45], [x, 268], [x + 30, 318], [x + 130, 334], [x + 250, 322], [x + 330, 352], [x + 338, 430], [x + 318, 520], [x + 262, 590], [x + 130, 612], [x + 40, 634], [x + 6, 700], [x + 30, 790], [x + 90, 862], [x + 200, 884], [ex - 70, 872], [ex, ey]]);
    s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${front.slice(0, 7).join("")}`
      + `<path id="${id}-glow" d="${d}" stroke="#FF8A1F" stroke-opacity=".55" stroke-width="26" style="filter:blur(9px)"/>${cable(d, "#FF8A1F", 14)}`
      + `<path id="${id}-hl" pathLength="1" d="${d}" stroke="#FFF1DC" stroke-width="7" stroke-dasharray=".09 1.2" stroke-dashoffset=".09"/>${front.slice(7).join("")}</g>${fer.join("")}`;
    s += `<rect x="${x - 7}" y="${rows[0] + 41}" width="14" height="20" rx="3" fill="#FFD9AE" stroke="#8A4A10" stroke-width="2"/>`;
    s += `<g id="${id}-q" style="transform-origin:${ex}px ${ey}px"><circle cx="${ex}" cy="${ey}" r="60" fill="#FF8A1F" stroke="#0D1116" stroke-width="7"/><text x="${ex}" y="${ey + 27}" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="80" fill="#0D1116">?</text></g>`;
  } else s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${front.join("")}</g>${fer.join("")}`;
  return s + "</svg>";
}
