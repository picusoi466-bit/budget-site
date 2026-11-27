// Charts drawn with plain canvas — no library, no network. Every chart
// reads its numbers from the store, so it redraws whenever the data changes.

/** Donut: [{ label, value, color }]. `center` is the text in the hole. */
export function drawDonut(canvas, slices, center) {
  const dpr = window.devicePixelRatio || 1;
  const size = canvas.clientWidth || 220;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - 6;
  const inner = outer * 0.62;
  const total = slices.reduce((s, x) => s + x.value, 0);
  ctx.clearRect(0, 0, size, size);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.arc(cx, cy, inner, Math.PI * 2, 0, true);
    ctx.fillStyle = '#e5e0d3';
    ctx.fill();
  } else {
    let a = -Math.PI / 2;
    for (const s of slices) {
      const span = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outer, a, a + span);
      ctx.arc(cx, cy, inner, a + span, a, true);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      a += span;
    }
  }
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = String(center).split('\n');
  lines.forEach((line, i) => ctx.fillText(line, cx, cy + (i - (lines.length - 1) / 2) * 19));
}

/** Grouped vertical bars: [{ label, a, b }] with a legend [labelA, labelB]. */
export function drawBars(canvas, rows, labelA, labelB, format) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 640;
  const h = 260;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const max = Math.max(1, ...rows.flatMap((r) => [r.a, r.b]));
  const padL = 8;
  const padB = 26;
  const padT = 12;
  const plotH = h - padT - padB;
  const n = rows.length;
  const slot = (w - padL * 2) / n;
  const bw = Math.min(26, slot * 0.32);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  rows.forEach((r, i) => {
    const x0 = padL + i * slot + slot / 2;
    const ha = (r.a / max) * plotH;
    const hb = (r.b / max) * plotH;
    ctx.fillStyle = '#166534';
    ctx.fillRect(x0 - bw - 3, padT + plotH - ha, bw, ha);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(x0 + 3, padT + plotH - hb, bw, hb);
    ctx.fillStyle = '#6b7280';
    ctx.fillText(r.label, x0, h - padB + 6);
  });
  // Value labels on the taller bar of each pair.
  ctx.textBaseline = 'bottom';
  rows.forEach((r, i) => {
    const x0 = padL + i * slot + slot / 2;
    const top = Math.max(r.a, r.b);
    ctx.fillStyle = '#374151';
    ctx.fillText(format(top), x0, padT + plotH - (top / max) * plotH - 3);
  });
  // Legend.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#166534';
  ctx.fillRect(padL, 2, 10, 10);
  ctx.fillStyle = '#1f2937';
  ctx.fillText(labelA, padL + 15, 7);
  const lw = ctx.measureText(labelA).width;
  ctx.fillStyle = '#c2410c';
  ctx.fillRect(padL + 25 + lw, 2, 10, 10);
  ctx.fillStyle = '#1f2937';
  ctx.fillText(labelB, padL + 40 + lw, 7);
}
