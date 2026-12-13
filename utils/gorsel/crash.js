const { createCanvas } = require('@napi-rs/canvas');

// ---------- CRASH GRAFİĞİ ----------
// noktalar: [{ t: saniye, m: çarpan }], carpan: son çarpan, cokti: true => "CRASHED!"
function crashGrafigi({ noktalar, carpan, cokti, altYazi }) {
  const W = 800, H = 500;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0b0b0e';
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 28); ctx.fill();

  const sol = 70, sag = W - 40, ust = 40, alt = H - 60;
  const yMax = Math.max(2, Math.ceil(carpan * 1.25));
  const tMax = Math.max(5, noktalar[noktalar.length - 1]?.t || 5);
  const x = (t) => sol + (t / tMax) * (sag - sol);
  const y = (m) => alt - ((m - 1) / (yMax - 1)) * (alt - ust);

  // Izgara ve eksen yazıları
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'right';
  ctx.strokeStyle = '#2a2a33';
  ctx.setLineDash([4, 6]);
  for (let i = 0; i <= 5; i++) {
    const m = 1 + ((yMax - 1) * i) / 5;
    ctx.beginPath(); ctx.moveTo(sol, y(m)); ctx.lineTo(sag, y(m)); ctx.stroke();
    ctx.fillStyle = '#7a7a86';
    ctx.fillText(`${m.toFixed(1)}x`, sol - 10, y(m) + 5);
  }
  ctx.setLineDash([]);

  const renk = cokti ? '#ef6b6b' : '#4ade80';

  // Eğri ve altındaki dolgu
  if (noktalar.length > 1) {
    ctx.beginPath();
    noktalar.forEach((n, i) => (i === 0 ? ctx.moveTo(x(n.t), y(n.m)) : ctx.lineTo(x(n.t), y(n.m))));
    ctx.strokeStyle = renk; ctx.lineWidth = 4; ctx.stroke();

    const son = noktalar[noktalar.length - 1];
    ctx.lineTo(x(son.t), alt); ctx.lineTo(x(0), alt); ctx.closePath();
    ctx.fillStyle = cokti ? 'rgba(239,107,107,0.12)' : 'rgba(74,222,128,0.12)';
    ctx.fill();

    ctx.beginPath(); ctx.arc(x(son.t), y(son.m), 7, 0, Math.PI * 2);
    ctx.fillStyle = '#0b0b0e'; ctx.fill(); ctx.strokeStyle = renk; ctx.lineWidth = 3; ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = renk;
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(`${carpan.toFixed(2)}x`, W / 2, H / 2 - 10);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#9a9aa6';
  ctx.fillText(altYazi || (cokti ? 'CRASHED!' : 'FLYING'), W / 2, H / 2 + 30);

  return canvas.toBuffer('image/png');
}

module.exports = { crashGrafigi };
