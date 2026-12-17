/* Hair Loop - full progress report (PDF). Built on the phone with no
   libraries: score, comparison with the period before, habit analysis,
   coach advice, routine details, products, sleep, diet and day by day log.
   Saves through the Android share sheet (Save to Files / Drive / WhatsApp). */
(() => {
  /* ---------------- tiny PDF writer ---------------- */
  const W = 595, H = 842, M = 40, FOOT = 34;
  const HR = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const HB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  const COL = { ink: [.106, .071, .2], mut: [.42, .4, .52], vio: [.43, .31, .88], vioD: [.27, .18, .62], soft: [.955, .945, .99], line: [.88, .86, .94], ok: [.12, .62, .42], amb: [.85, .54, .12], bad: [.82, .28, .36], white: [1, 1, 1], track: [.9, .89, .95] };
  const clean = s => String(s == null ? '' : s)
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2022/g, '-').replace(/\u2026/g, '...')
    .replace(/\u20B9/g, 'Rs ').replace(/\u00D7/g, 'x').replace(/[\u00A0\u202F]/g, ' ')
    .replace(/[\u200B-\u200F\uFE0E\uFE0F]/g, '').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\u2B00-\u2BFF]/gu, '')
    .replace(/[^\x20-\x7E]/g, '?');
  const tw = (s, size, bold) => { const T = bold ? HB : HR; let w = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i) - 32; w += T[c] != null ? T[c] : 556; } return w * size / 1000; };
  const esc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const f2 = n => (Math.round(n * 100) / 100).toString();
  const rg = c => c.map(f2).join(' ');

  function Pdf() {
    const pages = []; let cur, y = M;
    const newPage = () => { cur = []; pages.push(cur); y = M; };
    newPage();
    const Y = top => H - top;
    const api = {
      get y() { return y; }, set y(v) { y = v; },
      room: h => y + h <= H - M - FOOT,
      ensure(h) { if (!api.room(h)) { newPage(); return true; } return false; },
      rect(x, top, w, h, col, r, stroke) {
        const x0 = x, y0 = Y(top + h); r = Math.min(r || 0, w / 2, h / 2);
        const op = stroke ? 'S' : 'f';
        const c = stroke ? `${rg(stroke.c)} RG ${stroke.w || .8} w ` : `${rg(col)} rg `;
        if (!r) { cur.push(`${c}${f2(x0)} ${f2(y0)} ${f2(w)} ${f2(h)} re ${op}`); return; }
        const k = r * .5523, x1 = x0 + w, y1 = y0 + h;
        cur.push(`${c}${f2(x0 + r)} ${f2(y0)} m ${f2(x1 - r)} ${f2(y0)} l ${f2(x1 - r + k)} ${f2(y0)} ${f2(x1)} ${f2(y0 + r - k)} ${f2(x1)} ${f2(y0 + r)} c ${f2(x1)} ${f2(y1 - r)} l ${f2(x1)} ${f2(y1 - r + k)} ${f2(x1 - r + k)} ${f2(y1)} ${f2(x1 - r)} ${f2(y1)} c ${f2(x0 + r)} ${f2(y1)} l ${f2(x0 + r - k)} ${f2(y1)} ${f2(x0)} ${f2(y1 - r + k)} ${f2(x0)} ${f2(y1 - r)} c ${f2(x0)} ${f2(y0 + r)} l ${f2(x0)} ${f2(y0 + r - k)} ${f2(x0 + r - k)} ${f2(y0)} ${f2(x0 + r)} ${f2(y0)} c h ${op}`);
      },
      line(x1, t1, x2, t2, col, w) { cur.push(`${rg(col)} RG ${w || .6} w ${f2(x1)} ${f2(Y(t1))} m ${f2(x2)} ${f2(Y(t2))} l S`); },
      arc(cx, cyTop, r, a0, a1, col, w) { // degrees, clockwise from 12 o'clock
        const pts = []; const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 6));
        for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n - 90) * Math.PI / 180; pts.push(`${f2(cx + r * Math.cos(a))} ${f2(Y(cyTop) - r * Math.sin(a))}`); }
        cur.push(`${rg(col)} RG ${w} w 1 J 1 j ${pts[0]} m ${pts.slice(1).map(p => p + ' l').join(' ')} S 0 J`);
      },
      text(s, x, base, size, o) {
        o = o || {}; s = clean(s); const bold = !!o.bold; let px = x;
        if (o.align === 'right') px = x - tw(s, size, bold); else if (o.align === 'center') px = x - tw(s, size, bold) / 2;
        cur.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rg(o.col || COL.ink)} rg ${f2(px)} ${f2(Y(base))} Td (${esc(s)}) Tj ET`);
      },
      wrap(s, width, size, bold) {
        s = clean(s); const out = [];
        s.split('\n').forEach(par => { let line = ''; par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (tw(t, size, bold) > width && line) { out.push(line); line = w; } else line = t; }); out.push(line); });
        return out;
      },
      count: () => pages.length,
      finish(footerFn) {
        const n = pages.length; const bodies = pages.map((c, i) => { cur = c; footerFn(api, i + 1, n); return c.join('\n'); });
        const objs = []; const add = s => { objs.push(s); return objs.length; };
        add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        const kids = [];
        bodies.forEach(b => { const ci = objs.length + 2; const pi = add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${ci} 0 R >>`); kids.push(pi + ' 0 R'); add(`<< /Length ${b.length} >>\nstream\n${b}\nendstream`); });
        objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
        let out = '%PDF-1.4\n'; const off = [];
        objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const xr = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info << /Title (Hair Loop report) /Producer (Hair Loop) >> >>\nstartxref\n${xr}\n%%EOF`;
        const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255; return u;
      }
    };
    return api;
  }

  /* ---------------- data ---------------- */
  const pc = x => Math.round(x * 100);
  const avg = a => a.length ? a.reduce((q, x) => q + x, 0) / a.length : null;
  const paused = s => { try { return typeof isPaused === 'function' && isPaused(s); } catch (e) { return false; } };
  const fm = (s, o) => { try { return fmt(s, o); } catch (e) { return s; } };

  function period(n, off) {
    const st = get('start', null), t = TODAY(); if (!st) return null;
    const N = window.XD ? XD.nights(150) : [], sm = {}; N.forEach(x => { sm[x.d] = x.h; });
    const days = [];
    for (let i = n + off; i >= 1 + off; i--) {
      const s = addD(t, -i); if (diff(s, st) < 0 || paused(s)) continue; const d = dayOf(s); if (!d) continue;
      const T = tasks(d, s), D = get('done:' + s, []), dn = T.filter(x => D.includes(x[1])), ms = T.filter(x => !D.includes(x[1]));
      days.push({ s, d, T, D, total: T.length, done: dn.length, c: T.length ? dn.length / T.length : 0, missed: ms, prot: window.XD ? XD.prot(s) : 0, sl: sm[s] || null, log: get('log:' + s, null), water: get('wtr:' + s, 0), med: get('med:' + s, 0) });
    }
    if (!days.length) return null;
    const pd = days.filter(x => x.prot > 0), sd = days.filter(x => x.sl);
    let best = 0, run = 0; days.forEach(x => { if (x.c >= .7) { run++; best = Math.max(best, run); } else run = 0; });
    return { days, n, cons: days.filter(x => x.c >= .7).length, avg: avg(days.map(x => x.c)), doneSum: days.reduce((q, x) => q + x.done, 0), totalSum: days.reduce((q, x) => q + x.total, 0), prot: pd.length ? avg(pd.map(x => x.prot)) : null, protN: pd.length, sleep: sd.length ? avg(sd.map(x => x.sl)) : null, sleepN: sd.length, sleep7: sd.length ? sd.filter(x => x.sl >= 7).length / sd.length : null, best };
  }
  const PRE = [['cr_', 'Hair routine (Halo)'], ['sk_', 'Skin care'], ['ex_', 'Exercise'], ['cw_', 'Water breaks']];
  const GEN = { cr_: 'Fix the wash and massage days on the calendar and keep the same times.', sk_: 'Do skin care right after your bath and right before bed, the same two moments every day.', ex_: 'Keep the same days each week. On a busy day do 10 minutes instead of nothing.', cw_: 'Keep a bottle where you work or study and sip at every break.' };
  function groups(P) {
    const acc = {}, extra = {}; GR.forEach(g => { acc[g[0]] = [0, 0]; });
    const tod = { Morning: [0, 0], Daytime: [0, 0], Evening: [0, 0] }; const own = {};
    P.days.forEach(d => d.T.forEach(x => {
      const ok = d.D.includes(x[1]), g = GR.find(g => g[1].includes(x[1])), b = tod[grp(x[0])];
      if (g) { acc[g[0]][1]++; if (ok) acc[g[0]][0]++; }
      if (b) { b[1]++; if (ok) b[0]++; }
      const pk = PRE.find(q => String(x[1]).indexOf(q[0]) === 0); if (pk) { const a = extra[pk[0]] = extra[pk[0]] || [0, 0]; a[1]++; if (ok) a[0]++; }
      if (String(x[1]).indexOf('cp_') === 0) { const o = own[x[1]] = own[x[1]] || { name: x[2], d: 0, t: 0 }; o.t++; if (ok) o.d++; }
    }));
    return { rows: GR.map(g => ({ id: g[0], name: g[2], d: acc[g[0]][0], n: acc[g[0]][1], p: acc[g[0]][1] ? acc[g[0]][0] / acc[g[0]][1] : null })).concat(PRE.filter(q => extra[q[0]]).map(q => ({ id: q[0], name: q[1], d: extra[q[0]][0], n: extra[q[0]][1], p: extra[q[0]][1] ? extra[q[0]][0] / extra[q[0]][1] : null }))).filter(r => r.n > 0), tod: Object.keys(tod).map(k => [k, tod[k][1] ? tod[k][0] / tod[k][1] : null]), own: Object.values(own) };
  }
  function missedReasons(P) {
    const W = get('why', []), K = {}, from = P.days[0].s, to = P.days[P.days.length - 1].s; let skipped = 0, noAns = 0;
    P.days.forEach(d => { const sk = get('skip:' + d.s, []); d.missed.forEach(m => { if (!wt(m)) return; const w = W.find(y => y.d === d.s && y.id === m[1]); if (w) { const r = REASONS[w.r]; K[r] = (K[r] || 0) + 1; } else if (sk.includes(m[1])) skipped++; else noAns++; }); });
    return { K: Object.entries(K).sort((a, b) => b[1] - a[1]), skipped, noAns, from, to };
  }
  function checkins(P) {
    const L = P.days.map(d => d.log).filter(Boolean); if (!L.length) return null;
    const cnt = (k, v) => L.filter(l => l[k] === v).length, st = L.filter(l => l.stress).map(l => +l.stress);
    return { n: L.length, stress: st.length ? avg(st) : null, shedMore: cnt('shed', 'More'), shedSame: cnt('shed', 'Same'), shedLess: cnt('shed', 'Less'), itchBad: cnt('itch', 'Bad'), itchMild: cnt('itch', 'Mild'), oily: cnt('oil', 'Oily'), dry: cnt('oil', 'Dry'), water: avg(P.days.filter(d => d.log && d.log.water != null).map(d => d.log.water)) };
  }

  function advice(ctx) {
    const { P, Q, S, S0, G, R, C } = ctx, A = [];
    const sc = S.score;
    A.push(sc == null ? 'Complete a few full days and the coach can give you detailed advice.' : sc >= 85 ? 'Excellent. Your routine is steady, which is what hair needs. Protect this pattern.' : sc >= 70 ? 'Good progress. A few small fixes below will lift your score further.' : sc >= 40 ? 'You are building the habit. Focus on the three fixes below before adding anything new.' : 'Start small. Do only the core steps for a week: fenugreek water, serum and lights out on time.');
    if (Q && P.avg != null && Q.avg != null) { const d = pc(P.avg) - pc(Q.avg); A.push(d >= 3 ? `Completion rose ${d} points against the previous period. Keep what changed.` : d <= -3 ? `Completion fell ${-d} points against the previous period. Look at the missed steps and reasons in this report.` : 'Completion is steady against the previous period.'); }
    G.rows.filter(r => r.n >= 3 && r.p < .7).sort((a, b) => a.p - b.p).slice(0, 3).forEach(r => A.push(`${r.name} is at ${pc(r.p)}%. ${MANAGE[r.id] || GEN[r.id] || ''}`));
    if (R.K.length) A.push(`Main reason for misses: ${R.K[0][0]} (${R.K[0][1]} times). ${RSFIX[R.K[0][0]] || ''}`);
    if (P.sleep != null && P.sleep < 7) A.push(`Average sleep is ${P.sleep.toFixed(1)} hours. Aim for 7 to 8. Short sleep raises stress and can increase shedding.`);
    const goal = Math.round(get('wtkg', 60) * 1.2);
    if (P.prot != null && P.prot < goal * .8) A.push(`Protein averages ${Math.round(P.prot)} g against a goal of ${goal} g. Add dal, eggs, curd, paneer or soya.`);
    if (C && C.shedMore >= 3) A.push(`You logged more shedding on ${C.shedMore} days. If it continues for several weeks, show this report to a dermatologist.`);
    if (C && C.itchBad >= 2) A.push(`You logged a bad scalp itch on ${C.itchBad} days. Pause new products and ask a doctor if it continues.`);
    if (C && C.stress != null && C.stress >= 3.8) A.push(`Stress averages ${C.stress.toFixed(1)} of 5. Add 10 minutes of meditation or a walk. Stress and shedding often move together.`);
    try { (XD.hairCoach() || []).slice(0, 2).forEach(x => { if (!A.some(a => a.slice(0, 25) === x.slice(0, 25))) A.push(x); }); } catch (e) {}
    return A;
  }
  function focus(ctx) {
    const { G, R, P } = ctx, F = [];
    const weak = G.rows.filter(r => r.n >= 3).sort((a, b) => a.p - b.p).slice(0, 2); weak.forEach(r => { if (r.p < .9) F.push(`Raise ${r.name} from ${pc(r.p)}% to at least 80%.`); });
    if (R.K.length) F.push(`Plan ahead for "${R.K[0][0].toLowerCase()}": ${RSFIX[R.K[0][0]] || 'set a fixed time for the task.'}`);
    if (P.sleep != null && P.sleep < 7.5) F.push('Go to bed 20 minutes earlier for the next 7 days.');
    F.push('Take progress photos on Day 1 of the next loop, same light, dry hair.');
    return F.slice(0, 4);
  }

  /* ---------------- layout ---------------- */
  function build(n) {
    const P = period(n, 0); if (!P) return null;
    const Q = period(n, n), S = scoreData(n), S0 = scoreData(n, n), G = groups(P), G0 = Q ? groups(Q) : null, R = missedReasons(P), C = checkins(P);
    const ctx = { P, Q, S, S0, G, R, C };
    const pdf = Pdf(), CW = W - 2 * M;
    const prof = (window.Cloud && Cloud.displayName && Cloud.displayName()) || '';
    const now = new Date();

    /* header band (first page) */
    pdf.rect(0, 0, W, 118, COL.vioD); pdf.rect(0, 100, W, 18, COL.vio);
    pdf.rect(M, 28, 40, 40, COL.white, 12); pdf.arc(M + 19, 49, 9.5, 20, 340, COL.vioD, 3.6); pdf.rect(M + 24, 36, 12, 9, COL.vio, 5);
    pdf.text('Hair Loop', M + 52, 46, 20, { bold: true, col: COL.white });
    pdf.text('Progress report - ' + (n === 7 ? 'last 7 days' : n === 30 ? 'last 30 days' : 'last ' + n + ' days'), M + 52, 64, 10.5, { col: [.9, .86, 1] });
    pdf.text(fm(P.days[0].s, { day: 'numeric', month: 'short' }) + ' to ' + fm(P.days[P.days.length - 1].s, { day: 'numeric', month: 'short', year: 'numeric' }), W - M, 46, 11, { bold: true, align: 'right', col: COL.white });
    pdf.text((prof ? prof + '  |  ' : '') + 'Created ' + now.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }), W - M, 64, 9.5, { align: 'right', col: [.9, .86, 1] });
    pdf.text('Loop ' + loopOf(TODAY()) + '  |  Day ' + (dayOf(TODAY()) || '-') + ' of 14', M, 112, 9, { col: COL.white, bold: true });
    pdf.y = 140;

    const H1 = (t, sub) => { pdf.ensure(54); pdf.y += 8; pdf.rect(M, pdf.y, 4, 16, COL.vio, 2); pdf.text(t, M + 12, pdf.y + 13, 13.5, { bold: true }); if (sub) pdf.text(sub, W - M, pdf.y + 13, 9, { align: 'right', col: COL.mut }); pdf.y += 28; };
    const sub = (t, need) => { pdf.ensure(need || 80); pdf.text(t, M, pdf.y + 12, 10.5, { bold: true }); pdf.y += 19; };
    const para = (t, o) => { o = o || {}; const size = o.size || 10, lh = size * 1.5, L = pdf.wrap(t, (o.w || CW) - (o.indent || 0), size, o.bold); L.forEach((l, i) => { pdf.ensure(lh); pdf.y += lh; if (o.bullet && i === 0) { pdf.rect(M + (o.x || 0) + 1, pdf.y - 7, 4, 4, o.bcol || COL.vio, 2); } pdf.text(l, M + (o.x || 0) + (o.indent || 0), pdf.y - 2, size, { bold: o.bold, col: o.col }); }); pdf.y += o.gap == null ? 3 : o.gap; };
    const bullet = (t, col) => para(t, { bullet: true, indent: 14, gap: 4, bcol: col });
    const callout = (t, col) => { const L = pdf.wrap(t, CW - 28, 10, false), h = L.length * 15 + 18; pdf.ensure(h + 6); pdf.rect(M, pdf.y, CW, h, COL.soft, 12); pdf.rect(M, pdf.y, 4, h, col || COL.vio, 2); L.forEach((l, i) => pdf.text(l, M + 16, pdf.y + 20 + i * 15, 10)); pdf.y += h + 8; };
    const stat = (x, w, label, val, sub, col) => { pdf.rect(x, pdf.y, w, 62, COL.soft, 14); pdf.text(label, x + 12, pdf.y + 18, 8.5, { col: COL.mut, bold: true }); pdf.text(val, x + 12, pdf.y + 42, 19, { bold: true, col: col || COL.ink }); if (sub) pdf.text(sub, x + 12, pdf.y + 55, 8, { col: COL.mut }); };
    const bar = (label, v, right, col, lw) => { pdf.ensure(20); lw = lw || 150; pdf.text(label, M, pdf.y + 11, 9.5); const rw = Math.max(60, tw(clean(right), 9.5, true) + 14), bw = CW - lw - rw; pdf.rect(M + lw, pdf.y + 3, bw, 9, COL.track, 4.5); if (v != null && v > 0) pdf.rect(M + lw, pdf.y + 3, Math.max(5, bw * Math.min(1, v)), 9, col || (v >= .7 ? COL.ok : COL.amb), 4.5); pdf.text(right, W - M, pdf.y + 11, 9.5, { align: 'right', bold: true }); pdf.y += 20; };
    function table(cols, rows, o) {
      o = o || {}; const fs = o.size || 9, pad = 8;
      const head = () => { pdf.ensure(24); pdf.rect(M, pdf.y, CW, 22, COL.vioD, 8); let x = M; cols.forEach(c => { pdf.text(c.h, c.align === 'right' ? x + c.w - pad : x + pad, pdf.y + 15, 8.5, { bold: true, col: COL.white, align: c.align === 'right' ? 'right' : 'left' }); x += c.w; }); pdf.y += 24; };
      head();
      rows.forEach((r, ri) => {
        const cells = cols.map((c, i) => pdf.wrap(String(r[i] == null ? '' : r[i]), c.w - 2 * pad, fs, c.bold)), lines = Math.max(...cells.map(c => c.length)), h = lines * (fs + 3.5) + 9;
        if (!pdf.room(h)) { pdf.ensure(h + 30); head(); }
        if (ri % 2 === 0) pdf.rect(M, pdf.y, CW, h, [.975, .97, .995], 6);
        let x = M; cols.forEach((c, i) => { cells[i].forEach((l, k) => { const colr = r.col && r.col[i] ? r.col[i] : null; pdf.text(l, c.align === 'right' ? x + c.w - pad : x + pad, pdf.y + 6 + fs + k * (fs + 3.5), fs, { bold: c.bold, align: c.align === 'right' ? 'right' : 'left', col: colr || undefined }); }); x += c.w; });
        pdf.y += h;
      });
      pdf.y += 8;
    }

    /* 1. Score */
    const sc = S.score, gcol = sc == null ? COL.mut : sc >= 70 ? COL.ok : sc >= 40 ? COL.amb : COL.bad;
    pdf.rect(M, pdf.y, CW, 128, COL.soft, 18);
    const cx = M + 66, cy = pdf.y + 64;
    pdf.arc(cx, cy, 40, 0, 359.5, COL.track, 9); if (sc) pdf.arc(cx, cy, 40, 0, Math.max(4, 359.5 * sc / 100), gcol, 9);
    pdf.text(sc == null ? '-' : String(sc), cx, cy + 9, 28, { bold: true, align: 'center', col: gcol }); pdf.text('of 100', cx, cy + 22, 8, { align: 'center', col: COL.mut });
    pdf.text('Hair Loop score', M + 132, pdf.y + 28, 14, { bold: true });
    pdf.text(grade(sc), M + 132, pdf.y + 46, 11, { bold: true, col: gcol });
    const dsc = (sc != null && S0.score != null) ? sc - S0.score : null;
    const sl = pdf.wrap(dsc == null ? 'Complete more days to compare with the previous period.' : `${dsc >= 0 ? 'Up' : 'Down'} ${Math.abs(dsc)} points against the previous ${n} days (${S0.score}). Best streak ${bestStreak()} days.`, CW - 150, 9.5, false);
    sl.forEach((l, i) => pdf.text(l, M + 132, pdf.y + 66 + i * 13, 9.5, { col: COL.mut }));
    const parts = [['Steps done', S.cons], ['On time', S.time], ['Sleep 7 h+', S.sl], ['Reasons given', S.eng]];
    parts.forEach((p, i) => { const bx = M + 132 + (i % 2) * ((CW - 150) / 2), by = pdf.y + 92 + Math.floor(i / 2) * 18; pdf.text(p[0], bx, by + 8, 8.5, { col: COL.mut }); pdf.text(p[1] == null ? '-' : pc(p[1]) + '%', bx + (CW - 150) / 2 - 12, by + 8, 8.5, { bold: true, align: 'right' }); });
    pdf.y += 142;

    /* 2. Summary cards */
    const cw = (CW - 18) / 4;
    stat(M, cw, 'AVG COMPLETION', pc(P.avg) + '%', P.doneSum + ' of ' + P.totalSum + ' steps', P.avg >= .7 ? COL.ok : COL.amb);
    stat(M + cw + 6, cw, 'CONSISTENT DAYS', P.cons + '/' + P.days.length, '70% or more done', COL.ink);
    stat(M + 2 * (cw + 6), cw, 'BEST RUN', P.best + ' d', 'streak now ' + streak() + ' d', COL.ink);
    stat(M + 3 * (cw + 6), cw, 'AVG SLEEP', P.sleep != null ? P.sleep.toFixed(1) + ' h' : '-', P.sleepN ? P.sleepN + ' nights' : 'no data', P.sleep != null && P.sleep < 7 ? COL.amb : COL.ink);
    pdf.y += 74;

    /* 3. Daily completion chart */
    H1('Daily completion', '70% line = consistent day');
    { const ch = 92, top = pdf.y; pdf.ensure(ch + 34); const t0 = pdf.y, bw = CW / P.days.length;
      pdf.rect(M, t0, CW, ch, COL.soft, 12); const base = t0 + ch - 18, hh = ch - 34;
      pdf.line(M + 8, base - hh * .7, M + CW - 8, base - hh * .7, [.85, .6, .25], .6);
      P.days.forEach((d, i) => { const h = Math.max(2, hh * d.c), x = M + i * bw + bw * .18; pdf.rect(x, base - h, bw * .64, h, d.c >= .7 ? COL.ok : COL.amb, Math.min(3, bw * .2)); if (P.days.length <= 14 || i % 5 === 0 || i === P.days.length - 1) pdf.text(String(parse(d.s).getDate()), x + bw * .32, base + 11, 7, { align: 'center', col: COL.mut }); });
      pdf.y = t0 + ch + 10; }

    /* 4. Comparison */
    H1('Comparison with the previous ' + n + ' days');
    if (!Q) callout('There is not enough history for a comparison yet. It appears once you have more than ' + n + ' days of data.');
    else {
      const d = (a, b, u, inv) => { if (a == null || b == null) return ['-', COL.mut]; const x = a - b, g = inv ? x <= 0 : x >= 0; const v = (Math.abs(x) < .05 ? 'same' : (x > 0 ? '+' : '') + (u === '%' ? Math.round(x) : x.toFixed(1)) + (u === '%' ? ' pts' : u)); return [v, Math.abs(x) < .05 ? COL.mut : g ? COL.ok : COL.bad]; };
      const rows = [], add = (name, a, b, u, f, inv) => { const dd = d(a, b, u, inv); const r = [name, a == null ? '-' : f(a), b == null ? '-' : f(b), dd[0]]; r.col = [null, null, null, dd[1]]; rows.push(r); };
      add('Hair Loop score', sc, S0.score, '%', x => String(x));
      add('Steps completed', pc(P.avg), Q.avg == null ? null : pc(Q.avg), '%', x => x + '%');
      add('Consistent days', P.cons, Q.cons, '', x => String(x));
      add('Steps done (count)', P.doneSum, Q.doneSum, '', x => String(x));
      add('Best run (days)', P.best, Q.best, '', x => String(x));
      add('Average sleep', P.sleep, Q.sleep, ' h', x => x.toFixed(1) + ' h');
      add('Average protein', P.prot, Q.prot, ' g', x => Math.round(x) + ' g');
      add('On-time steps', S.time == null ? null : pc(S.time), S0.time == null ? null : pc(S0.time), '%', x => x + '%');
      table([{ h: 'Measure', w: CW - 3 * 88, bold: true }, { h: 'This period', w: 88, align: 'right' }, { h: 'Previous', w: 88, align: 'right' }, { h: 'Change', w: 88, align: 'right' }], rows);
    }

    /* 5. Habit analysis */
    H1('Habit by habit', 'this period' + (G0 ? ' vs previous' : ''));
    G.rows.forEach(r => { const q = G0 && G0.rows.find(x => x.id === r.id), arrow = q && q.p != null ? (pc(r.p) - pc(q.p) >= 3 ? '  (up)' : pc(r.p) - pc(q.p) <= -3 ? '  (down)' : '') : ''; bar(r.name, r.p, pc(r.p) + '%' + arrow, r.p >= .7 ? COL.ok : COL.amb); });
    pdf.y += 4; sub('Time of day');
    G.tod.forEach(t => bar(t[0], t[1], t[1] == null ? '-' : pc(t[1]) + '%', null));
    if (G.own.length) { pdf.y += 4; sub('Your own products'); G.own.forEach(o => bar(o.name, o.t ? o.d / o.t : null, o.d + ' / ' + o.t, null)); }

    /* 6. Missed steps */
    H1('Missed steps and why');
    const miss = {}; P.days.forEach(d => d.missed.forEach(m => { if (!wt(m)) return; const k = m[1] === 'bath' && m[4] && m[4].indexOf('Keto') === 0 ? 'keto' : m[1] === 'sn' ? 'sm' : m[1]; const e = miss[k] = miss[k] || { id: k, name: m[2], n: 0 }; e.n++; }));
    const ml = Object.values(miss).sort((a, b) => b.n - a.n).slice(0, 8);
    if (!ml.length) callout('No missed steps in this period. Excellent.', COL.ok);
    else {
      table([{ h: 'Step', w: 130, bold: true }, { h: 'Missed', w: 54, align: 'right' }, { h: 'What it costs and how to fix it', w: CW - 184 }], ml.map(m => { const gk = PRE.find(q => String(m.id).indexOf(q[0]) === 0), I = gk ? ['Part of your Halo routine, so a miss breaks the rhythm you set.', 'Fixable', GEN[gk[0]]] : String(m.id).indexOf('cp_') === 0 ? ['A missed use breaks the pattern you set for this product.', 'Fixable', 'Set a phone reminder at its time and keep it where you will see it.'] : (IMP[m.id] || (typeof FOOD !== 'undefined' ? FOOD : ['', '', ''])); return [m.name, m.n + 'x', (I[0] || '') + ' Fix: ' + (I[2] || '')]; }), { size: 8.5 });
      const total = R.K.reduce((q, x) => q + x[1], 0) + R.skipped + R.noAns;
      if (total) { para('Reasons given: ' + (R.K.map(x => x[0] + ' (' + x[1] + ')').join(', ') || 'none') + (R.skipped ? '. Skipped on purpose: ' + R.skipped : '') + (R.noAns ? '. No answer: ' + R.noAns : '') + '.', { size: 9.5, gap: 6 }); }
    }

    /* 7. Coach advice */
    H1('Coach advice');
    advice(ctx).forEach(a => bullet(a));
    pdf.y += 4; sub('Focus for the next 7 days', 90);
    focus(ctx).forEach(f => bullet(f, COL.ok));

    /* 8. Body signals */
    H1('Check-ins, sleep and diet');
    const goal = Math.round(get('wtkg', 60) * 1.2);
    if (C) {
      callout(`Check-ins logged on ${C.n} days. Stress average ${C.stress != null ? C.stress.toFixed(1) + ' of 5' : 'n/a'}. Shedding: more ${C.shedMore}, same ${C.shedSame}, less ${C.shedLess} days. Scalp itch: bad ${C.itchBad}, mild ${C.itchMild} days. Scalp oil: oily ${C.oily}, dry ${C.dry} days.${C.water != null ? ' Water average ' + C.water.toFixed(1) + ' glasses.' : ''}`);
    } else para('No daily check-ins were logged in this period. Two minutes a day in Me, Daily check-in shows what changes your shedding.', { size: 9.5 });
    bar('Sleep 7 h or more', P.sleep7, P.sleep7 == null ? 'no data' : pc(P.sleep7) + '% of nights', null);
    bar('Protein goal (' + goal + ' g)', P.prot == null ? null : P.prot / goal, P.prot == null ? 'no data' : Math.round(P.prot) + ' g avg', null);
    const medMin = P.days.reduce((q, d) => q + (d.med || 0), 0); bar('Meditation', Math.min(1, medMin / (10 * P.days.length)), medMin + ' min total', null);

    /* 9. Routine details */
    H1('Your routine details');
    const st = get('start', null), sp = Object.assign({ bed: '22:00', wake: '05:30' }, get('sp', {})), dp = get('dpref', { v: 'nv' });
    const kv = [['Plan started', st ? fm(st, { day: 'numeric', month: 'long', year: 'numeric' }) : 'not set'], ['Current loop', 'Loop ' + loopOf(TODAY()) + ', day ' + (dayOf(TODAY()) || '-') + ' of 14'], ['Doctor visit', get('doc', null) ? fm(get('doc'), { day: 'numeric', month: 'long', year: 'numeric' }) : 'not set'], ['Body weight', get('wtkg', 60) + ' kg (protein goal ' + goal + ' g)'], ['Sleep plan', 'bed ' + sp.bed + ', wake ' + sp.wake], ['Diet type', dp.v === 'veg' ? 'Vegetarian' : dp.v === 'egg' ? 'Vegetarian with eggs' : 'Non-vegetarian']];
    const pr = window.HLCoach ? HLCoach.P() : {};
    if (pr.done) {
      const ag = HLCoach.ageOf(pr.dob), wa = HLCoach.water(pr);
      kv.push(['Halo routine', pr.mode === 'normal' ? (pr.rname || 'Normal routine') + ' (normal)' : pr.mode === 'custom' ? (pr.rname || 'My routine') + ' (custom)' : '14-day Loop']);
      kv.push(['About you', [ag != null ? ag + ' years' : '', pr.gender || '', pr.scalp ? pr.scalp + ' scalp' : '', pr.hair ? pr.hair + ' hair' : ''].filter(Boolean).join(', ') || '-']);
      if ((pr.concerns || []).length) kv.push(['Hair concerns', pr.concerns.join(', ')]);
      if (pr.skin && pr.skin.on) kv.push(['Skin care', (pr.skin.type || 'type not set') + (pr.skin.concerns && pr.skin.concerns.length ? ', ' + pr.skin.concerns.join(', ') : '')]);
      if (pr.ex && pr.ex.on) kv.push(['Exercise', (pr.ex.days || '-') + ' days a week, ' + (pr.ex.min || '-') + ' min, ' + (pr.ex.goal || '')]);
      if (pr.day && pr.day.role) kv.push(['Daily life', pr.day.role + (pr.day.ws ? ', ' + pr.day.ws + ' to ' + pr.day.we : '') + (pr.day.trv ? ', travel ' + pr.day.trv + ' min' : '')]);
      if (wa) kv.push(['Water guide', 'about ' + wa.L.toFixed(1) + ' L of fluids a day']);
    }
    table([{ h: 'Detail', w: 150, bold: true }, { h: 'Value', w: CW - 150 }], kv);
    const dl = (arr) => arr.join(', ');
    const sched = [['Oil sessions', 'Days ' + dl(OIL)], ['Ketoconazole wash', 'Days ' + dl(KETO)], ['Dermaroller', 'Days ' + dl(ROLL)], ['Recovery (no wash)', 'Days ' + dl(REC)], ['Shampoo', 'Other odd days']];
    sub('14-day pattern');
    table([{ h: 'Step', w: 150, bold: true }, { h: 'When', w: CW - 150 }], sched);
    if (st) {
      const T = tasks(2, addD(st, 1)).map(x => [hmx(x[0]), x[2], x[3] || '']);
      sub('A normal day');
      table([{ h: 'Time', w: 64, bold: true }, { h: 'Step', w: 150, bold: true }, { h: 'How', w: CW - 214 }], T, { size: 8.5 });
    }

    /* 10. Products */
    H1('Products');
    const Hm = haveMap(), have = SHOP.filter(s => Hm[s[0]]), need = SHOP.filter(s => !Hm[s[0]]), own = (window.HLCustom ? HLCustom.list() : []);
    table([{ h: 'I have (' + have.length + ')', w: CW / 2, bold: true }, { h: 'Still to buy (' + need.length + ')', w: CW / 2 }], Array.from({ length: Math.max(have.length, need.length, 1) }, (_, i) => [have[i] ? have[i][2] : '', need[i] ? need[i][2] : '']), { size: 8.5 });
    if (own.length) { sub('My own products'); table([{ h: 'Product', w: 170, bold: true }, { h: 'Schedule', w: CW - 170 }], own.map(p => [p.name, HLCustom.describe(p) + (p.note ? '. ' + p.note : '')]), { size: 8.5 }); }

    /* 11. Day by day */
    H1('Day by day');
    table([{ h: 'Date', w: 82, bold: true }, { h: 'Day', w: 34, align: 'right' }, { h: 'Done', w: 56, align: 'right' }, { h: '%', w: 40, align: 'right' }, { h: 'Protein', w: 52, align: 'right' }, { h: 'Sleep', w: 46, align: 'right' }, { h: 'Missed', w: CW - 310 }],
      P.days.map(d => { const r = [fm(d.s, { weekday: 'short', day: 'numeric', month: 'short' }), d.d, d.done + '/' + d.total, pc(d.c) + '%', d.prot ? d.prot + ' g' : '-', d.sl ? d.sl.toFixed(1) + ' h' : '-', d.missed.filter(m => wt(m)).slice(0, 3).map(m => m[2]).join(', ') + (d.missed.filter(m => wt(m)).length > 3 ? ' +' : '')]; r.col = [null, null, null, d.c >= .7 ? COL.ok : COL.amb]; return r; }), { size: 8 });

    callout('This report is a habit summary based on what you logged in Hair Loop. It is general information, not medical advice. See a dermatologist for diagnosis and treatment.', COL.mut);

    return pdf.finish((p, i, n2) => { p.line(M, H - 30, W - M, H - 30, COL.line, .6); p.text('Hair Loop report' + (prof ? ' - ' + prof : ''), M, 826, 8, { col: COL.mut }); p.text('Page ' + i + ' of ' + n2, W - M, 826, 8, { col: COL.mut, align: 'right' }); });
  }
  const hmx = t => { const [h, m] = String(t).split(':').map(Number); return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };

  /* ---------------- save / share ---------------- */
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const plug = n => { const C = window.Capacitor; if (C && C.isNativePlatform && C.isNativePlatform() && typeof C.registerPlugin === 'function') return C.registerPlugin(n); return null; };

  // Saves a file the Android way: write it, then open the share sheet
  // (Save to Files / Drive / WhatsApp). In a browser it downloads normally.
  async function saveBytes(name, bytes, mime, title) {
    const FS = plug('Filesystem'), SH = plug('Share');
    if (FS && SH) {
      const data = b64(bytes); let saved = false;
      try { await FS.writeFile({ path: 'HairLoop/' + name, data, directory: 'DOCUMENTS', recursive: true }); saved = true; } catch (e) {}
      try {
        await FS.writeFile({ path: name, data, directory: 'CACHE' });
        const r = await FS.getUri({ path: name, directory: 'CACHE' });
        await SH.share({ title: title || name, url: r.uri, dialogTitle: 'Save or share' });
        return { ok: true, msg: saved ? 'Saved to Documents/HairLoop. Use the share sheet to open or send it.' : 'Ready. Choose Save to Files, Drive or any app.' };
      } catch (e) {
        if (e && /cancel|dismiss/i.test(String(e.message || e))) return { ok: true, msg: saved ? 'Saved to Documents/HairLoop.' : '' };
        if (saved) return { ok: true, msg: 'Saved to Documents/HairLoop.' };
        return { ok: false, msg: 'Could not save the file. Check storage space and try again.' };
      }
    }
    const blob = new Blob([bytes], { type: mime });
    try { const f = new File([blob], name, { type: mime }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: title || name }); return { ok: true, msg: 'Ready.' }; } } catch (e) { if (e && e.name === 'AbortError') return { ok: true, msg: '' }; }
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
    return { ok: true, msg: 'Download started.' };
  }
  async function download(n) {
    const bytes = build(n); if (!bytes) return { ok: false, msg: 'Finish at least one day of your plan to create a report.' };
    return saveBytes('hair-loop-' + (n === 7 ? 'weekly' : 'monthly') + '-' + TODAY() + '.pdf', bytes, 'application/pdf', 'Hair Loop report');
  }
  async function saveText(name, text, title) {
    const u = new TextEncoder().encode(text);
    return saveBytes(name, u, 'application/json', title);
  }

  window.HLReport = { build, download, saveText, saveBytes };
})();
