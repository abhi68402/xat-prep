/* Parameterised Quant & DI generators — each call produces a fresh question with a worked solution. */
(function () {
  const AR = "Arithmetic", AL = "Algebra", GE = "Geometry & Mensuration", NS = "Number System", MM = "Modern Math", DI = "Data Interpretation";
  let seq = 0;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const nCr = (n, r) => Math.round(fact(n) / (fact(r) * fact(n - r)));
  XAT.util = { ri, pick, gcd };

  // Build 5 options around a correct numeric answer.
  function numOpts(correct, fmt, extras) {
    fmt = fmt || (v => String(v));
    const set = new Set([fmt(correct)]);
    const out = [correct];
    const cands = (extras || []).concat([correct * 1.1, correct * 0.9, correct + 1, correct - 1, correct * 1.2, correct * 0.8, correct + 2, correct * 1.25, correct * 0.75]);
    for (const c of cands) {
      if (out.length >= 5) break;
      const v = Number.isInteger(correct) ? Math.round(c) : round(c);
      if (v <= 0 && correct > 0) continue;
      const f = fmt(v);
      if (!set.has(f)) { set.add(f); out.push(v); }
    }
    let k = 3; while (out.length < 5) { const v = correct + k++; if (!set.has(fmt(v))) { set.add(fmt(v)); out.push(v); } }
    const order = out.map((v, i) => [Math.random(), v, i]).sort((a, b) => a[0] - b[0]);
    return { options: order.map(o => fmt(o[1])), answer: order.findIndex(o => o[2] === 0) };
  }
  function make(topic, diff, q, correct, exp, fmt, extras, more) {
    const o = more && more.options ? more : numOpts(correct, fmt, extras);
    return Object.assign({ id: "gen-" + Date.now().toString(36) + "-" + (seq++), sec: "QADI", topic, diff, q, options: o.options, answer: o.answer, exp, source: "generated", html: true }, more || {});
  }
  const pct = v => v + "%";

  const G = [
    // ---------- Arithmetic ----------
    () => { const a = pick([10, 20, 25, 30, 40, 50]), b = pick([10, 20, 25, 30, 40]); const net = round(a - b - (a * b) / 100);
      return make(AR, 1, `A price is increased by ${a}% and then decreased by ${b}%. The net change is:`, net,
        `Net = a − b − ab/100 = ${a} − ${b} − ${a * b / 100} = ${net}% (negative means decrease).`, pct, [a - b, net + 2, -net, net - 2]); },
    () => { const m = pick([20, 25, 30, 40, 50, 60]), d = pick([10, 15, 20, 25]); const p = round((1 + m / 100) * (1 - d / 100) * 100 - 100);
      return make(AR, 2, `A shopkeeper marks an item ${m}% above cost price and allows a ${d}% discount. His profit/loss percent is:`, p,
        `SP/CP = ${1 + m / 100} × ${1 - d / 100} = ${round((1 + m / 100) * (1 - d / 100), 4)} → ${p}%.`, pct, [m - d, p + 3, p - 3]); },
    () => { const P = pick([5000, 8000, 10000, 12000, 20000, 25000]), r = pick([5, 10, 12, 15, 20]); const d = round(P * (r / 100) ** 2);
      return make(AR, 2, `The difference between compound interest and simple interest on ₹${P} for 2 years at ${r}% per annum (compounded annually) is:`, d,
        `CI − SI for 2 years = P(r/100)² = ${P} × ${(r / 100) ** 2} = ₹${d}.`, v => "₹" + v, [P * r / 100, d * 2, d / 2]); },
    () => { const [x, y, s] = pick([[40, 60, 48], [30, 60, 40], [20, 30, 24], [60, 90, 72], [36, 45, 40], [12, 24, 16], [45, 90, 60]]);
      return make(AR, 2, `A car travels from P to Q at ${x} km/h and returns at ${y} km/h. Its average speed for the round trip (km/h) is:`, s,
        `For equal distances, average speed = 2xy/(x + y) = 2·${x}·${y}/${x + y} = ${s}.`, null, [(x + y) / 2, s - 2, s + 4]); },
    () => { const [a, b, t] = pick([[10, 15, 6], [12, 24, 8], [20, 30, 12], [6, 12, 4], [18, 36, 12], [15, 30, 10], [24, 40, 15], [12, 36, 9]]);
      return make(AR, 1, `A can finish a job in ${a} days and B in ${b} days. Working together they finish it in (days):`, t,
        `Total work = LCM(${a}, ${b}) = ${a * b / gcd(a, b)} units. Per day: ${b / gcd(a, b)} + ${a / gcd(a, b)} → time = ab/(a + b) = ${t}.`, null, [(a + b) / 2, t + 2, t - 1]); },
    () => { const v = pick([36, 54, 72, 90, 108]), L = pick([120, 150, 180, 240, 300, 360]); const ms = v * 5 / 18; const t = round(L / ms);
      return make(AR, 1, `A train ${L} m long runs at ${v} km/h. Time taken to cross a pole (seconds) is:`, t,
        `${v} km/h = ${v} × 5/18 = ${ms} m/s. Time = ${L}/${ms} = ${t} s.`, null, [round(L / v), t * 2, t + 3]); },
    () => { const a = pick([20, 30, 40]), b = a + pick([20, 30, 40]), m = ri(a + 5, b - 5); const g = gcd(b - m, m - a);
      return make(AR, 2, `Rice costing ₹${a}/kg is mixed with rice costing ₹${b}/kg so that the mixture costs ₹${m}/kg. The ratio of cheaper to costlier rice is:`, 0,
        `Alligation: (${b} − ${m}) : (${m} − ${a}) = ${(b - m) / g} : ${(m - a) / g}.`, () => "", null,
        (function () { const r = `${(b - m) / g} : ${(m - a) / g}`, wrong = [`${(m - a) / g} : ${(b - m) / g}`, `${b - a} : ${m}`, `${a} : ${b}`, `${(b - m) / g + 1} : ${(m - a) / g}`];
          const opts = [r].concat(wrong.filter(w => w !== r)); while (opts.length < 5) opts.push(`${opts.length} : ${opts.length + 1}`);
          const sh = opts.map((o, i) => [Math.random(), o, i]).sort((x, y) => x[0] - y[0]);
          return { options: sh.map(s => s[1]), answer: sh.findIndex(s => s[2] === 0) }; })()); },
    () => { const r = [ri(2, 5), ri(2, 6), ri(3, 7)]; const k = ri(100, 400); const N = k * (r[0] + r[1] + r[2]); const big = Math.max(...r) * k;
      return make(AR, 1, `₹${N} is divided among A, B and C in the ratio ${r.join(" : ")}. The largest share is:`, big,
        `Sum of parts = ${r[0] + r[1] + r[2]}. One part = ${k}. Largest = ${Math.max(...r)} × ${k} = ₹${big}.`, v => "₹" + v); },
    () => { const n = pick([10, 12, 15, 20]), A = ri(30, 60), x = ri(A + 5, A + 40); const na = round((n * A - x) / (n - 1));
      return make(AR, 2, `The average of ${n} numbers is ${A}. If the number ${x} is removed, the average of the remaining numbers is:`, na,
        `Sum = ${n * A}. New sum = ${n * A - x}. New average = ${n * A - x}/${n - 1} = ${na}.`, null, [A - 1, round((n * A - x) / n)]); },
    // ---------- Algebra ----------
    () => { const r1 = ri(-5, 7) || 2, r2 = ri(1, 8); const s = r1 + r2, p = r1 * r2; const ans = s * s - 2 * p;
      const eq = `x² ${s >= 0 ? "−" : "+"} ${Math.abs(s)}x ${p >= 0 ? "+" : "−"} ${Math.abs(p)} = 0`;
      return make(AL, 2, `If α and β are the roots of ${eq}, then α² + β² equals:`, ans,
        `α + β = ${s}, αβ = ${p}. α² + β² = (α + β)² − 2αβ = ${s * s} − ${2 * p} = ${ans}.`, null, [s * s + 2 * p, s * s, ans + 4]); },
    () => { const x = ri(1, 9), y = ri(1, 9), a = ri(1, 4), b = ri(1, 4), c = ri(1, 4), d = ri(1, 5); if (a * d === b * c) return G[10]();
      const k = n => (n === 1 ? "" : n);
      return make(AL, 1, `If ${k(a)}x + ${k(b)}y = ${a * x + b * y} and ${k(c)}x − ${k(d)}y = ${c * x - d * y}, then x + y equals:`, x + y,
        `Solving: x = ${x}, y = ${y}. So x + y = ${x + y}.`, null, [x * y, x - y > 0 ? x - y : x + y + 3]); },
    () => { const a = ri(1, 5), n = ri(5, 9); const s = a * (2 ** n - 1);
      return make(AL, 2, `The sum of the first ${n} terms of the GP ${a}, ${2 * a}, ${4 * a}, … is:`, s,
        `S = a(rⁿ − 1)/(r − 1) = ${a}(2^${n} − 1) = ${s}.`, null, [a * 2 ** n, s - a, a * (2 ** (n - 1) - 1)]); },
    // ---------- Geometry ----------
    () => { const [p, q, h] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = ri(1, 4);
      return make(GE, 1, `The legs of a right-angled triangle are ${p * k} cm and ${q * k} cm. Its hypotenuse (cm) is:`, h * k,
        `Triplet ${p}-${q}-${h} scaled by ${k} → ${h * k}.`, null, [p * k + q * k, h * k + 1]); },
    () => { const r = pick([7, 14, 21, 28, 35]); const C = 2 * 22 / 7 * r, A = 22 / 7 * r * r;
      return make(GE, 1, `The circumference of a circle is ${C} cm. Its area (use π = 22/7) is:`, A,
        `r = C/(2π) = ${C}/(44/7) = ${r}. Area = πr² = 22/7 × ${r * r} = ${A} cm².`, v => v + " cm²", [A * 2, 2 * A / r * 7]); },
    () => { const a = ri(3, 12); return make(GE, 1, `The total surface area of a cube is ${6 * a * a} cm². Its volume is:`, a ** 3,
        `6a² = ${6 * a * a} → a = ${a}. Volume = a³ = ${a ** 3} cm³.`, v => v + " cm³", [a * a * 6, a ** 3 + a]); },
    () => { const [l, b, d] = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20], [8, 15, 17]]);
      return make(GE, 2, `A rectangle has a diagonal of ${d} cm and one side of ${l} cm. Its area is:`, l * b,
        `Other side = √(${d}² − ${l}²) = ${b}. Area = ${l} × ${b} = ${l * b} cm².`, v => v + " cm²", [l * d, (l * b) / 2]); },
    // ---------- Number system ----------
    () => { const h = pick([4, 6, 8, 12, 15]), m = ri(2, 6), n = ri(2, 7); if (gcd(m, n) !== 1 || m === n) return G[16]();
      const A = h * m, Bv = h * n, L = h * m * n;
      return make(NS, 2, `The HCF of two numbers is ${h} and their LCM is ${L}. If one number is ${A}, the other is:`, Bv,
        `Product = HCF × LCM → other = ${h} × ${L}/${A} = ${Bv}.`, null, [L / h, Bv + h]); },
    () => { const b = pick([2, 3, 7, 8, 4, 9]), n = ri(20, 400); const cyc = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6], 4: [4, 6], 9: [9, 1] }[b];
      const u = cyc[(n - 1) % cyc.length];
      const o = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9 }; const distract = Object.keys(o).map(Number).filter(v => v !== u && v !== 0 && v !== 5).slice(0, 4);
      return make(NS, 1, `The unit digit of ${b}^${n} is:`, u, `Units of ${b}^k cycle as ${cyc.join(", ")} (length ${cyc.length}). ${n} leaves remainder ${n % cyc.length} on division by ${cyc.length}, i.e. position ${n % cyc.length || cyc.length} in the cycle → ${u}.`, null, distract); },
    () => { const d = pick([7, 9, 11, 13]); const n = ri(1000, 99999); const r = n % d;
      return make(NS, 1, `The remainder when ${n} is divided by ${d} is:`, r, `${n} = ${d} × ${Math.floor(n / d)} + ${r}.`, null, [(r + 1) % d, (r + 2) % d, (r + d - 1) % d, (r + 3) % d]); },
    // ---------- Modern math ----------
    () => { const n = ri(6, 10), r = ri(2, 4); const v = nCr(n, r);
      return make(MM, 1, `In how many ways can ${r} members be selected from a group of ${n} people?`, v, `ⁿCᵣ = ${n}C${r} = ${v}.`, null, [v * fact(r), nCr(n, r - 1), v + n]); },
    () => { const s = ri(4, 10); let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) c++; const g = gcd(c, 36);
      const fr = (a, b) => { const k = gcd(a, b); return `${a / k}/${b / k}`; };
      const opts = [fr(c, 36), fr(c + 1, 36), fr(Math.max(1, c - 1), 36), fr(c, 18), `1/6`].filter((v, i, a) => a.indexOf(v) === i);
      while (opts.length < 5) opts.push(fr(opts.length + 7, 36));
      const sh = opts.map((o, i) => [Math.random(), o, i]).sort((a, b) => a[0] - b[0]);
      return { id: "gen-" + Date.now().toString(36) + "-" + (seq++), sec: "QADI", topic: MM, diff: 1, source: "generated", html: true,
        q: `Two fair dice are thrown. The probability that the sum is ${s} is:`, options: sh.map(x => x[1]), answer: sh.findIndex(x => x[2] === 0),
        exp: `Favourable outcomes = ${c} out of 36 → ${c / g}/${36 / g}.` }; },
    () => { const w = pick(["PLANET", "MANGO", "STEAM", "CLOUD", "BRICK", "FRIEND"]); const n = w.length; const v = fact(n);
      return make(MM, 1, `In how many ways can the letters of the word ${w} be arranged (all letters distinct)?`, v, `${n}! = ${v}.`, null, [fact(n - 1), v / 2, v * 2]); }
  ];

  // ---------- Data interpretation sets (3 questions sharing one table) ----------
  function diSet() {
    const years = [2021, 2022, 2023, 2024, 2025];
    const prods = ["Alpha", "Beta", "Gamma"];
    const data = prods.map(() => { let v = ri(80, 200); return years.map(() => (v = Math.max(40, v + ri(-25, 45)))); });
    const key = "di-" + Date.now().toString(36) + "-" + (seq++);
    const table = `<table><tr><th>Product</th>${years.map(y => `<th>${y}</th>`).join("")}</tr>${prods.map((p, i) => `<tr><td>${p}</td>${data[i].map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}</table>`;
    XAT.PASSAGES[key] = { title: "DI: Sales of three products (₹ crore)", text: "The table shows annual sales (₹ crore) of three products.\n" + table, html: true };
    const out = [];
    const p = ri(0, 2), y = ri(1, 4);
    const g = round((data[p][y] - data[p][y - 1]) / data[p][y - 1] * 100, 1);
    out.push(make(DI, 2, `What was the percentage change in sales of ${prods[p]} from ${years[y - 1]} to ${years[y]}?`, g,
      `(${data[p][y]} − ${data[p][y - 1]}) / ${data[p][y - 1]} × 100 = ${g}%.`, pct, [round(g + 5, 1), round(g - 5, 1), round((data[p][y] - data[p][y - 1]) / data[p][y] * 100, 1)], { passage: key }));
    const tot = years.map((_, j) => data[0][j] + data[1][j] + data[2][j]);
    const best = tot.indexOf(Math.max(...tot));
    out.push(make(DI, 1, `In which year were the combined sales of all three products the highest?`, 0, `Totals: ${years.map((yy, j) => yy + ": " + tot[j]).join(", ")} → ${years[best]}.`, null, null,
      { passage: key, options: years.map(String), answer: best }));
    const q3 = ri(0, 2); const avg = round(data[q3].reduce((a, b) => a + b, 0) / 5, 1);
    out.push(make(DI, 1, `What is the average annual sales of ${prods[q3]} over the five years (₹ crore)?`, avg,
      `(${data[q3].join(" + ")}) / 5 = ${avg}.`, null, [round(avg + 4, 1), round(avg - 3, 1), round(avg * 1.08, 1)], { passage: key }));
    return out;
  }

  XAT.generate = function (topic, n) {
    const res = [];
    const pool = G.map((f, i) => i);
    let guard = 0;
    while (res.length < n && guard++ < n * 20) {
      if (topic === DI || (!topic && Math.random() < 0.12)) { res.push(...diSet()); continue; }
      const q = G[pick(pool)]();
      if (topic && q.topic !== topic) continue;
      res.push(q);
    }
    return res.slice(0, Math.max(n, topic === DI ? 3 : n));
  };
  XAT.GENERATED_TOPICS = [AR, AL, GE, NS, MM, DI];
})();
