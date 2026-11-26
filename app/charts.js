// HomeLedger charts — hand-rolled SVG, no libraries, no network.
// Both helpers return an SVG string; the caller drops it into the page.

function polar(cx, cy, radius, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

// Donut of spending by category. slices: [{label, value, color}].
// The centre names the total, so the chart reads even without its legend.
export function donutChart(slices, total, size = 190) {
  const cx = size / 2, cy = size / 2, outer = size / 2 - 6, inner = outer - 30;
  if (!slices.length || total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${outer}" fill="none" stroke="#eee9db" stroke-width="30"/><text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#66756d">No spending</text></svg>`;
  }
  let angle = 0;
  const parts = slices.map((s) => {
    const sweep = (s.value / total) * 360;
    const start = angle;
    angle += sweep;
    if (sweep >= 359.9) {
      return `<circle cx="${cx}" cy="${cy}" r="${(outer + inner) / 2}" fill="none" stroke="${s.color}" stroke-width="${outer - inner}"><title>${s.label}: $${s.value}</title></circle>`;
    }
    if (sweep < 0.5) return '';
    return `<path d="${arcPath(cx, cy, outer, inner, start, angle - 0.6)}" fill="${s.color}"><title>${s.label}: $${s.value}</title></path>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category, total $${total}">${parts}
  <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="13" fill="#66756d">Spent in Nov</text>
  <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="21" font-weight="800" fill="#22302a">$${total.toLocaleString('en-US')}</text></svg>`;
}

// Grouped monthly bars: income (green) beside spending (amber) for each month.
// rows: [{label, income, spending}]. Pure SVG with <title> tooltips.
export function monthlyBarChart(rows, width = 640, height = 260) {
  const padL = 46, padB = 28, padT = 14, padR = 8;
  const max = Math.max(1, ...rows.flatMap((r) => [r.income, r.spending]));
  const top = Math.ceil(max / 1000) * 1000;
  const plotW = width - padL - padR, plotH = height - padT - padB;
  const slot = plotW / rows.length, barW = Math.min(30, (slot - 14) / 2);
  const y = (v) => padT + plotH * (1 - v / top);
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + plotH * (1 - f);
    return `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="#e3e0d6" stroke-width="1"/><text x="${padL - 7}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#66756d">$${Math.round(top * f).toLocaleString('en-US')}</text>`;
  }).join('');
  const bars = rows.map((r, i) => {
    const x0 = padL + i * slot + (slot - barW * 2 - 5) / 2;
    const ih = plotH * (r.income / top), sh = plotH * (r.spending / top);
    return `<rect x="${x0}" y="${y(r.income)}" width="${barW}" height="${ih}" rx="3" fill="#1d6b43"><title>${r.label} income $${r.income.toLocaleString('en-US')}</title></rect>
    <rect x="${x0 + barW + 5}" y="${y(r.spending)}" width="${barW}" height="${sh}" rx="3" fill="#d97706"><title>${r.label} spending $${r.spending.toLocaleString('en-US')}</title></rect>
    <text x="${padL + i * slot + slot / 2}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#66756d">${r.label}</text>`;
  }).join('');
  return `<svg class="bar-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly income and spending, ${rows[0].label} to ${rows[rows.length - 1].label}">${grid}${bars}</svg>`;
}

// A slim horizontal bar for one category inside Reports: spent vs budget.
export function categoryBar(spent, budget, color, width = 220) {
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const over = spent > budget;
  const fill = over ? '#b3261e' : color;
  return `<svg width="${width}" height="12" viewBox="0 0 ${width} 12" aria-hidden="true"><rect width="${width}" height="12" rx="6" fill="#eee9db"/><rect width="${(pct / 100 * width).toFixed(1)}" height="12" rx="6" fill="${fill}"/></svg>`;
}
