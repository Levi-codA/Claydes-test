const { createCanvas } = require('@napi-rs/canvas');
const { avatarYukle } = require('./ortak');

// ---------- XOX SONUÇ GÖRSELİ ----------
// tahta: 9 elemanlı dizi ('X' | 'O' | null)
async function xoxGorseli({ tahta, oyuncuX, oyuncuO, siradaki, kazanan }) {
  const W = 900, H = 520;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const arka = ctx.createLinearGradient(0, 0, W, H);
  arka.addColorStop(0, '#2b1d5e'); arka.addColorStop(1, '#4a2f8f');
  ctx.fillStyle = arka; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 32); ctx.fill();

  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 44px serif';
  ctx.fillText('TIC TAC TOE', W / 2, 62);

  // Tahta
  const bx = 300, by = 110, hucre = 100;
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(bx - 10, by - 10, hucre * 3 + 20, hucre * 3 + 20, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.setLineDash([3, 6]); ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(bx + i * hucre, by); ctx.lineTo(bx + i * hucre, by + 3 * hucre); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by + i * hucre); ctx.lineTo(bx + 3 * hucre, by + i * hucre); ctx.stroke();
  }
  ctx.setLineDash([]);
  tahta.forEach((h, i) => {
    if (!h) return;
    const cx = bx + (i % 3) * hucre + hucre / 2, cy = by + Math.floor(i / 3) * hucre + hucre / 2;
    if (h === 'X') {
      ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 24, cy - 24); ctx.lineTo(cx + 24, cy + 24); ctx.moveTo(cx + 24, cy - 24); ctx.lineTo(cx - 24, cy + 24); ctx.stroke();
    } else {
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke();
    }
  });

  // Oyuncular
  async function oyuncuCiz(o, cx, isaret, aktif) {
    const cy = 215, r = 46;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
    const img = await avatarYukle(o.avatar);
    if (img) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    else { ctx.fillStyle = '#6d5bd0'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); }
    ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = aktif ? '#facc15' : 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 22px serif'; ctx.textAlign = 'center';
    ctx.fillText((o.ad || '?').slice(0, 14), cx, cy + r + 34);
    ctx.fillStyle = isaret === 'X' ? '#ff5fa2' : '#38bdf8'; ctx.font = 'bold 34px sans-serif';
    ctx.fillText(isaret, cx, cy + r + 76);
  }
  await oyuncuCiz(oyuncuX, 140, 'X', siradaki === 'X' && !kazanan);
  await oyuncuCiz(oyuncuO, W - 140, 'O', siradaki === 'O' && !kazanan);

  if (kazanan) {
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 36px serif'; ctx.textAlign = 'center';
    ctx.fillText(`🏆 ${kazanan}`.replace('🏆 ', 'WINNER: '), W / 2, H - 50);
  }
  return canvas.toBuffer('image/png');
}

module.exports = { xoxGorseli };
