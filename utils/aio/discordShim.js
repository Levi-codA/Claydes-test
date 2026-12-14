// Components V2 (ContainerBuilder vb.) Micup'ta olmayabilir. Bu katman, all-in-onee'nin V2 kodlarını
// çalışmaya devam ettirir ve çıktıyı otomatik olarak normal EMBED'e çevirir.
const real = require('discord.js');

class V2Parca { constructor() { this.__v2 = true; } }

class TextDisplayBuilder extends V2Parca {
  constructor(d) { super(); this.icerik = d?.content || ''; }
  setContent(t) { this.icerik = String(t ?? ''); return this; }
}
class ThumbnailBuilder extends V2Parca {
  constructor() { super(); this.url = null; }
  setURL(u) { this.url = u; return this; }
  setDescription() { return this; }
  setSpoiler() { return this; }
}
class SeparatorBuilder extends V2Parca {
  setDivider() { return this; }
  setSpacing() { return this; }
}
class MediaGalleryItemBuilder extends V2Parca {
  constructor() { super(); this.url = null; }
  setURL(u) { this.url = u; return this; }
  setDescription() { return this; }
  setSpoiler() { return this; }
}
class MediaGalleryBuilder extends V2Parca {
  constructor() { super(); this.ogeler = []; }
  addItems(...o) { this.ogeler.push(...o.flat()); return this; }
}
class FileBuilder extends V2Parca { setURL() { return this; } }
class SectionBuilder extends V2Parca {
  constructor() { super(); this.metinler = []; this.kucuk = null; this.dugme = null; }
  addTextDisplayComponents(...t) { this.metinler.push(...t.flat()); return this; }
  setThumbnailAccessory(t) { this.kucuk = t; return this; }
  setButtonAccessory(b) { this.dugme = b; return this; }
}
class ContainerBuilder extends V2Parca {
  constructor() { super(); this.parcalar = []; this.renk = null; }
  setAccentColor(c) { this.renk = c; return this; }
  setSpoiler() { return this; }
  addSectionComponents(...s) { this.parcalar.push(...s.flat()); return this; }
  addTextDisplayComponents(...s) { this.parcalar.push(...s.flat()); return this; }
  addSeparatorComponents(...s) { this.parcalar.push(...s.flat().map(() => ({ ayrac: true }))); return this; }
  addMediaGalleryComponents(...s) { this.parcalar.push(...s.flat()); return this; }
  addFileComponents() { return this; }
  addActionRowComponents(...s) { this.parcalar.push(...s.flat()); return this; }
  addComponents(...s) { this.parcalar.push(...s.flat()); return this; }
}

function rowMu(p) { return p && !p.__v2 && !p.ayrac && (p.components || p.data?.type === 1); }

// V2 parçasını EmbedBuilder + ActionRow listesine çevirir
function embedeCevir(parca) {
  const e = new real.EmbedBuilder();
  const metin = [];
  const rows = [];
  let kucuk = null; let buyuk = null;
  const yut = (p) => {
    if (!p) return;
    if (p.ayrac) { if (metin.length && metin[metin.length - 1] !== '') metin.push(''); return; }
    if (p instanceof TextDisplayBuilder) { metin.push(p.icerik); return; }
    if (p instanceof SectionBuilder) { p.metinler.forEach((t) => metin.push(t.icerik)); if (p.kucuk?.url) kucuk = p.kucuk.url; if (p.dugme) rows.push(new real.ActionRowBuilder().addComponents(p.dugme)); return; }
    if (p instanceof MediaGalleryBuilder) { const o = p.ogeler[0]; if (o?.url) buyuk = o.url; return; }
    if (p instanceof ThumbnailBuilder) { kucuk = p.url; return; }
    if (rowMu(p)) { rows.push(p); }
  };
  if (parca instanceof ContainerBuilder) parca.parcalar.forEach(yut); else yut(parca);
  // "-# küçük yazı" satırlarını footer'a taşı
  const govde = []; const alt = [];
  for (const m of metin.join('\n').split('\n')) (m.startsWith('-# ') ? alt : govde).push(m.startsWith('-# ') ? m.slice(3) : m);
  let desc = govde.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (desc.length > 4000) desc = desc.slice(0, 3997) + '...';
  if (desc) e.setDescription(desc);
  if (alt.length) e.setFooter({ text: alt.join(' • ').replace(/<t:\d+(?::\w)?>/g, '').slice(0, 2000) });
  if (parca.renk != null) e.setColor(parca.renk);
  if (kucuk) e.setThumbnail(kucuk);
  if (buyuk) e.setImage(buyuk);
  return { embed: e, rows };
}

// emoji boş/geçersizse düğmeyi bozmasın
const guvenli = (Sinif) => class extends Sinif {
  setEmoji(e) { if (!e || e === 'undefined' || e === 'null') return this; try { return super.setEmoji(e); } catch { return this; } }
};

module.exports = {
  ...real,
  ButtonBuilder: guvenli(real.ButtonBuilder),
  StringSelectMenuOptionBuilder: guvenli(real.StringSelectMenuOptionBuilder),
  ContainerBuilder, SectionBuilder, TextDisplayBuilder, ThumbnailBuilder, SeparatorBuilder,
  MediaGalleryBuilder, MediaGalleryItemBuilder, FileBuilder,
  SeparatorSpacingSize: real.SeparatorSpacingSize || { Small: 1, Large: 2 },
  __v2: { V2Parca, embedeCevir },
};
