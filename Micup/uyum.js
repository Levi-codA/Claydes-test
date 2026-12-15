// Slash komutlarını (interaction) Micup'ta prefix komutu olarak çalıştırır; Components V2 çıktısını embed'e çevirir.
const { EmbedBuilder, ActionRowBuilder } = require('discord.js');

const TUR = { 3: 'string', 4: 'integer', 5: 'boolean', 6: 'user', 7: 'channel', 8: 'role', 10: 'number' };
const dizi = (o) => (o || []).filter((x) => TUR[x.type]).map((x) => ({ ad: x.name, tur: TUR[x.type], zorunlu: !!x.required }));

function v2Embed(json) {
  const e = new EmbedBuilder(); const metin = []; const rows = []; let kucuk = null; let buyuk = null;
  const yut = (c) => {
    if (!c) return;
    if (c.type === 10) metin.push(c.content || '');
    else if (c.type === 14) { if (metin.length && metin[metin.length - 1] !== '') metin.push(''); }
    else if (c.type === 9) { (c.components || []).forEach(yut); const a = c.accessory; if (a?.type === 11) kucuk = a.media?.url; else if (a?.type === 2) rows.push({ type: 1, components: [a] }); }
    else if (c.type === 12) buyuk = c.items?.[0]?.media?.url || buyuk;
    else if (c.type === 1) rows.push(c);
  };
  (json.components || []).forEach(yut);
  const govde = []; const alt = [];
  for (const m of metin.join('\n').split('\n')) (m.startsWith('-# ') ? alt : govde).push(m.startsWith('-# ') ? m.slice(3) : m);
  const d = govde.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 4000);
  if (d) e.setDescription(d);
  const altMetin = alt.join(' • ').replace(/<t:\d+(?::\w)?>/g, '').replace(/\s*•\s*$/, '').trim().slice(0, 2000);
  if (altMetin) e.setFooter({ text: altMetin });
  if (json.accent_color != null) e.setColor(json.accent_color);
  if (kucuk) e.setThumbnail(kucuk);
  if (buyuk) e.setImage(buyuk);
  return { embed: e, rows };
}

function hazirla(p) {
  if (typeof p === 'string') p = { content: p };
  p = { ...p };
  delete p.flags; delete p.ephemeral; delete p.fetchReply; delete p.withResponse;
  if (Array.isArray(p.components)) {
    const embeds = [...(p.embeds || [])]; const rows = [];
    for (const c of p.components) {
      const j = typeof c?.toJSON === 'function' ? c.toJSON() : c;
      if (j?.type === 17) { const r = v2Embed(j); embeds.push(r.embed); rows.push(...r.rows); }
      else if (j?.type === 10) embeds.push(new EmbedBuilder().setDescription(j.content || '\u200b'));
      else rows.push(c);
    }
    p.components = rows.slice(0, 5); if (embeds.length) p.embeds = embeds.slice(0, 10);
  }
  if (!p.content && !p.embeds?.length && !p.files?.length && !p.components?.length) p.content = '\u200b';
  p.allowedMentions = p.allowedMentions || { repliedUser: false, parse: [] };
  return p;
}

async function kullanici(client, ham) {
  const id = (String(ham).match(/^<@!?(\d+)>$/) || [])[1] || ham;
  return /^\d{15,25}$/.test(id) ? client.users.fetch(id).catch(() => null) : null;
}

async function calistir(komut, ad, client, message, args, prefix) {
  let spec; let alt = null; let kalan = args;
  let json = {}; try { json = komut.data?.toJSON?.() || {}; } catch { /* yok */ }
  const ops = json.options || [];
  const altlar = ops.filter((o) => o.type === 1 || o.type === 2);
  const bul = (l, a) => l.find((o) => String(o.name).toLowerCase() === String(a || '').toLowerCase());
  if (altlar.length) {
    const o = bul(altlar, args[0]) || altlar[0]; kalan = bul(altlar, args[0]) ? args.slice(1) : args;
    if (o.type === 2) { const i2 = o.options || []; const o2 = bul(i2, kalan[0]) || i2[0]; kalan = bul(i2, kalan[0]) ? kalan.slice(1) : kalan; alt = o2.name; spec = dizi(o2.options); }
    else { alt = o.name; spec = dizi(o.options); }
  } else spec = dizi(ops);
  const son = spec[spec.length - 1]; if (son?.tur === 'string') son.hepsi = true;

  const secim = {}; let i = 0;
  for (const s of spec) {
    const ham = s.hepsi ? kalan.slice(i).join(' ') : kalan[i]; i += s.hepsi ? 999 : 1;
    if (ham === undefined || ham === '') continue;
    if (s.tur === 'user') { const u = await kullanici(client, ham); if (u) { secim[s.ad] = u; secim['_m_' + s.ad] = await message.guild?.members.fetch(u.id).catch(() => null); } }
    else if (s.tur === 'integer' || s.tur === 'number') { const n = Number(String(ham).replace(',', '.')); if (Number.isFinite(n)) secim[s.ad] = s.tur === 'integer' ? Math.trunc(n) : n; }
    else if (s.tur === 'boolean') secim[s.ad] = /^(1|true|evet|aç|ac|on|yes)$/i.test(ham);
    else if (s.tur === 'channel') secim[s.ad] = message.guild?.channels.cache.get((ham.match(/^<#(\d+)>$/) || [])[1] || ham) || null;
    else if (s.tur === 'role') secim[s.ad] = message.guild?.roles.cache.get((ham.match(/^<@&(\d+)>$/) || [])[1] || ham) || null;
    else secim[s.ad] = ham;
  }
  const eksik = spec.find((o) => o.zorunlu && (secim[o.ad] === undefined || secim[o.ad] === null));
  if (eksik) return message.reply({ content: `Kullanım: \`${prefix}${ad}${alt ? ' ' + alt : ''} ${spec.map((o) => (o.zorunlu ? `<${o.ad}>` : `[${o.ad}]`)).join(' ')}\``, allowedMentions: { repliedUser: false } }).catch(() => null);

  let gonderilen = null;
  const g = (n) => secim[n] ?? null;
  const ia = {
    client, guild: message.guild, guildId: message.guild?.id, channel: message.channel, channelId: message.channel?.id,
    user: message.author, member: message.member, createdTimestamp: message.createdTimestamp, createdAt: message.createdAt,
    commandName: ad, deferred: false, replied: false, locale: 'tr', appPermissions: message.guild?.members?.me?.permissions, memberPermissions: message.member?.permissions,
    inGuild: () => !!message.guild, inCachedGuild: () => !!message.guild, isChatInputCommand: () => true, isButton: () => false, isRepliable: () => true,
    options: { getUser: g, getMember: (n) => secim['_m_' + n] ?? null, getString: g, getInteger: g, getNumber: g, getBoolean: g, getChannel: g, getRole: g,
      getSubcommand: () => alt, getSubcommandGroup: () => null, getAttachment: () => message.attachments?.first() || null },
    async deferReply() { ia.deferred = true; message.channel.sendTyping?.().catch(() => null); },
    async reply(p) { ia.replied = true; const v = hazirla(p); gonderilen = await message.reply(v).catch(() => message.channel.send(v)); return p && p.withResponse ? { resource: { message: gonderilen } } : gonderilen; },
    async editReply(p) { ia.replied = true; if (!gonderilen) return ia.reply(p); const v = hazirla(p); delete v.allowedMentions; v.attachments = v.attachments || []; return (gonderilen = await gonderilen.edit(v)); },
    async followUp(p) { return message.channel.send(hazirla(p)); },
    async fetchReply() { return gonderilen; },
    async deleteReply() { return gonderilen?.delete().catch(() => null); },
  };
  try { return await komut.execute(ia, client); }
  catch (e) { console.error(`🔴 [MİCUP-PREFIX] ${ad}:`, e); return message.reply({ content: '⚠️ Bir hata oluştu.', allowedMentions: { repliedUser: false } }).catch(() => null); }
}

// Gerçek etkileşim/mesaj gönderimlerinde (buton, menü, edit...) V2 bileşenlerini embed'e çevirir; diğer her şeyi olduğu gibi bırakır.
const V2_BAYRAK = 32768;
function v2Temizle(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return p;
  const comps = p.components;
  const v2 = Array.isArray(comps) && comps.some((c) => { const j = typeof c?.toJSON === 'function' ? c.toJSON() : c; return j?.type === 17 || j?.type === 10; });
  const bayrakVar = typeof p.flags === 'number' && (p.flags & V2_BAYRAK);
  if (!v2 && !bayrakVar) return p;
  const o = { ...p };
  if (typeof o.flags === 'number') { o.flags = o.flags & ~V2_BAYRAK; if (!o.flags) delete o.flags; }
  if (v2) {
    const embeds = [...(o.embeds || [])]; const rows = [];
    for (const c of comps) {
      const j = typeof c?.toJSON === 'function' ? c.toJSON() : c;
      if (j?.type === 17) { const r = v2Embed(j); embeds.push(r.embed); rows.push(...r.rows); }
      else if (j?.type === 10) embeds.push(new EmbedBuilder().setDescription(j.content || '\u200b'));
      else rows.push(c);
    }
    o.components = rows.slice(0, 5); if (embeds.length) o.embeds = embeds.slice(0, 10);
    if (!o.content && !o.embeds?.length && !o.files?.length && !o.components?.length) o.content = '\u200b';
  }
  return o;
}

module.exports = { calistir, hazirla, v2Embed, v2Temizle };
