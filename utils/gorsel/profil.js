const { createCanvas } = require('@napi-rs/canvas');
const { avatarYukle } = require('./ortak');

const W = 934, H = 440;

function kutu(ctx, x, y, w, h, r, renk) {
  ctx.fillStyle = renk;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

// Sığmayan yazıyı "…" ile kısaltır
function sigdir(ctx, metin, genislik) {
  let s = String(metin);
  if (ctx.measureText(s).width <= genislik) return s;
  while (s && ctx.measureText(`${s}…`).width > genislik) s = s.slice(0, -1);
  return `${s}…`;
}

// kutular: [{ baslik, deger }] (6 adet)
async function profilKarti({ ad, avatar, rozet, rutbe, premium, seviyeYazisi, xp, gerekli, kutular }) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const vurgu = premium ? '#f5c451' : '#6c7bff';

  kutu(ctx, 0, 0, W, H, 28, '#111218');
  const serit = ctx.createLinearGradient(0, 0, W, 0);
  serit.addColorStop(0, vurgu); serit.addColorStop(1, '#b45cff');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 28); ctx.clip();
  ctx.fillStyle = serit; ctx.globalAlpha = 0.28; ctx.fillRect(0, 0, W, 130);
  ctx.restore();

  // Avatar
  const cx = 112, cy = 112, r = 72;
  const img = await avatarYukle(avatar);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  if (img) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  else { ctx.fillStyle = vurgu; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); }
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = vurgu;
  ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px sans-serif';
  ctx.fillText(sigdir(ctx, ad, 660), 212, 76);
  ctx.fillStyle = '#c9cbe0'; ctx.font = '22px sans-serif';
  ctx.fillText(sigdir(ctx, `${rutbe}  •  ${rozet}`, 660), 212, 112);

  // XP çubuğu
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText(seviyeYazisi, 212, 156);
  ctx.textAlign = 'right'; ctx.fillStyle = '#9a9cb3';
  ctx.fillText(`${xp.toLocaleString('tr-TR')} / ${gerekli.toLocaleString('tr-TR')} XP`, W - 36, 156);
  kutu(ctx, 212, 168, W - 248, 18, 9, '#262836');
  const oran = Math.max(0, Math.min(1, gerekli ? xp / gerekli : 0));
  if (oran > 0) kutu(ctx, 212, 168, Math.max(18, (W - 248) * oran), 18, 9, vurgu);

  // Bilgi kutuları (3 x 2)
  ctx.textAlign = 'left';
  kutular.slice(0, 6).forEach((k, i) => {
    const x = 36 + (i % 3) * 292, y = 220 + Math.floor(i / 3) * 100;
    kutu(ctx, x, y, 278, 86, 16, '#1b1d27');
    kutu(ctx, x, y + 20, 5, 46, 2, vurgu);
    ctx.fillStyle = '#9a9cb3'; ctx.font = '18px sans-serif';
    ctx.fillText(sigdir(ctx, k.baslik, 240), x + 22, y + 32);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px sans-serif';
    ctx.fillText(sigdir(ctx, k.deger, 240), x + 22, y + 68);
  });

  return canvas.toBuffer('image/png');
}

module.exports = { profilKarti };
