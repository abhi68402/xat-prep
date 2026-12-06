/* Tiny dependency-free SVG charts. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const Charts = {
    // data: [{label, value, color?, note?}]  horizontal bars, value domain 0..max
    hbar(data, opt) {
      opt = opt || {}; const max = opt.max || Math.max(1, ...data.map(d => d.value));
      const W = 560, rowH = 30, lw = opt.labelWidth || 170, H = data.length * rowH + 8;
      const fmt = opt.fmt || (v => v);
      const rows = data.map((d, i) => {
        const w = Math.max(0, (W - lw - 60) * (d.value / max)); const y = i * rowH + 6;
        return `<text x="0" y="${y + 15}">${esc(d.label)}</text>
          <rect x="${lw}" y="${y + 3}" width="${W - lw - 60}" height="16" rx="4" fill="var(--card-2)"></rect>
          <rect x="${lw}" y="${y + 3}" width="${w}" height="16" rx="4" fill="${d.color || "var(--accent)"}"><title>${esc(d.label)}: ${esc(fmt(d.value))}${d.note ? " — " + esc(d.note) : ""}</title></rect>
          <text x="${lw + (W - lw - 60) + 8}" y="${y + 15}">${esc(fmt(d.value))}</text>`;
      }).join("");
      return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${rows}</svg></div>`;
    },
    // points: [{label, value}] ; line with dots
    line(points, opt) {
      opt = opt || {}; if (!points.length) return `<p class="muted">No data yet.</p>`;
      const W = 560, H = 200, pad = 32;
      const vals = points.map(p => p.value);
      const min = Math.min(0, ...vals), max = Math.max(opt.max || 1, ...vals);
      const x = i => pad + (points.length === 1 ? (W - 2 * pad) / 2 : i * (W - 2 * pad) / (points.length - 1));
      const y = v => H - pad - (v - min) / (max - min || 1) * (H - 2 * pad);
      const path = points.map((p, i) => (i ? "L" : "M") + x(i) + " " + y(p.value)).join(" ");
      const grid = [0, .25, .5, .75, 1].map(f => { const v = min + f * (max - min); return `<line x1="${pad}" x2="${W - pad}" y1="${y(v)}" y2="${y(v)}" stroke="var(--border)" stroke-dasharray="3 3"/><text x="2" y="${y(v) + 4}">${Math.round(v * 10) / 10}</text>`; }).join("");
      const dots = points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.value)}" r="4" fill="var(--accent)"><title>${esc(p.label)}: ${p.value}</title></circle><text x="${x(i) - 12}" y="${H - 8}">${esc(p.short || "")}</text>`).join("");
      return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${grid}<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>${dots}</svg></div>`;
    },
    colorFor(acc) { if (acc == null) return "var(--muted)"; return acc >= 75 ? "var(--good)" : acc >= 50 ? "var(--warn)" : "var(--bad)"; }
  };
  window.Charts = Charts; window.esc = esc;
})();
