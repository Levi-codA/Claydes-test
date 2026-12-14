// Slash komutu (interaction) bekleyen all-in-onee kodlarını Micup prefix komutu olarak çalıştırır.
// sar(modul, secenekler) -> run(client, message, args, config)
//   secenekler: [{ ad:'kişi', tur:'user'|'member'|'string'|'integer'|'number'|'boolean'|'channel'|'role', hepsi?:true }]
const { kullaniciBul } = require('../core/yardimci');
const { __v2 } = require('./discordShim');

const gonderilebilir = (p) => {
  if (typeof p === 'string') p = { content: p };
  p = { ...p };
  delete p.flags; delete p.ephemeral; delete p.fetchReply; delete p.withResponse;
  // V2 bileşenleri -> embed + satırlar
  if (Array.isArray(p.components)) {
    const rows = []; const embeds = [...(p.embeds || [])];
    for (const c of p.components) {
      if (c?.__v2) { const { embed, rows: r } = __v2.embedeCevir(c); embeds.push(embed); rows.push(...r); } else rows.push(c);
    }
    p.components = rows.slice(0, 5); if (embeds.length) p.embeds = embeds.slice(0, 10);
  }
  if (!p.content && !p.embeds?.length && !p.files?.length && !p.components?.length) p.content = '​';
  p.allowedMentions = p.allowedMentions || { repliedUser: false, parse: [] };
  return p;
};

function sahteEtkilesim(client, message, spec, args, config) {
  let gonderilen = null;
  const secim = {};
  const cozum = (async () => {
    let i = 0;
    for (const s of spec || []) {
      const ham = s.hepsi ? args.slice(i).join(' ') : args[i];
      i += s.hepsi ? 99 : 1;
      if (ham === undefined || ham === '') continue;
      if (s.tur === 'user' || s.tur === 'member') {
        const u = await kullaniciBul(client, ham);
        if (u) { secim[s.ad] = u; secim['_m_' + s.ad] = await message.guild?.members.fetch(u.id).catch(() => null); }
      } else if (s.tur === 'integer' || s.tur === 'number') { const n = Number(String(ham).replace(',', '.')); if (Number.isFinite(n)) secim[s.ad] = s.tur === 'integer' ? Math.trunc(n) : n; }
      else if (s.tur === 'boolean') secim[s.ad] = /^(1|true|evet|aç|ac|on|yes)$/i.test(ham);
      else if (s.tur === 'channel') { const id = (ham.match(/^<#(\d+)>$/) || [])[1] || ham; secim[s.ad] = message.guild?.channels.cache.get(id) || null; }
      else if (s.tur === 'role') { const id = (ham.match(/^<@&(\d+)>$/) || [])[1] || ham; secim[s.ad] = message.guild?.roles.cache.get(id) || null; }
      else secim[s.ad] = ham;
    }
  })();
  const gerek = (v, ad, zorunlu) => { if (zorunlu && (v === undefined || v === null)) throw new Error(`"${ad}" gerekli`); return v ?? null; };
  const ia = {
    client, guild: message.guild, guildId: message.guild?.id, channel: message.channel, channelId: message.channel?.id,
    user: message.author, member: message.member, createdTimestamp: message.createdTimestamp, createdAt: message.createdAt,
    commandName: '', deferred: false, replied: false, locale: config?.dil === 'en' ? 'en-US' : 'tr', appPermissions: message.guild?.members?.me?.permissions,
    memberPermissions: message.member?.permissions, inGuild: () => !!message.guild, inCachedGuild: () => !!message.guild,
    isChatInputCommand: () => true, isButton: () => false, isStringSelectMenu: () => false, isRepliable: () => true,
    options: {
      getUser: (n, z) => gerek(secim[n], n, z), getMember: (n, z) => gerek(secim['_m_' + n], n, z),
      getString: (n, z) => gerek(secim[n], n, z), getInteger: (n, z) => gerek(secim[n], n, z), getNumber: (n, z) => gerek(secim[n], n, z),
      getBoolean: (n, z) => gerek(secim[n], n, z), getChannel: (n, z) => gerek(secim[n], n, z), getRole: (n, z) => gerek(secim[n], n, z),
      getSubcommand: () => null, getSubcommandGroup: () => null, getAttachment: () => message.attachments?.first() || null,
    },
    async deferReply() { ia.deferred = true; message.channel.sendTyping?.().catch(() => null); },
    async reply(p) {
      ia.replied = true;
      const veri = gonderilebilir(p);
      gonderilen = await message.reply(veri).catch(() => message.channel.send(veri));
      return gonderilen;
    },
    async editReply(p) {
      ia.replied = true;
      const veri = gonderilebilir(p);
      if (gonderilen) { delete veri.allowedMentions; veri.attachments = veri.attachments || []; return (gonderilen = await gonderilen.edit(veri)); }
      return ia.reply(p);
    },
    async followUp(p) { return message.channel.send(gonderilebilir(p)); },
    async fetchReply() { return gonderilen; },
    async deleteReply() { return gonderilen?.delete().catch(() => null); },
  };
  return { ia, hazir: cozum };
}

const TUR = { 3: 'string', 4: 'integer', 5: 'boolean', 6: 'user', 7: 'channel', 8: 'role', 10: 'number' };
const dizi = (opts) => (opts || []).filter((o) => TUR[o.type]).map((o) => ({ ad: o.name, tur: TUR[o.type], zorunlu: !!o.required }));

const secim_ = (ia, o) => { try { return ia.options.getString.call(null, o.ad, false) ?? undefined; } catch { return undefined; } };

function sar(modul, spec, ad) {
  return async (client, message, args, config) => {
    let secenekler = spec; let alt = null; let kalan = args;
    if (!secenekler) {
      let json = {};
      try { json = modul.data?.toJSON?.() || {}; } catch { /* yok */ }
      const ops = json.options || [];
      const altlar = ops.filter((o) => o.type === 1 || o.type === 2);
      if (altlar.length) {
        const bul = (list, a) => list.find((o) => String(o.name).toLowerCase() === String(a || '').toLowerCase());
        let o = bul(altlar, args[0]) || altlar[0]; kalan = bul(altlar, args[0]) ? args.slice(1) : args;
        if (o.type === 2) { const i2 = (o.options || []); const o2 = bul(i2, kalan[0]) || i2[0]; kalan = bul(i2, kalan[0]) ? kalan.slice(1) : kalan; alt = o2.name; secenekler = dizi(o2.options); }
        else { alt = o.name; secenekler = dizi(o.options); }
      } else secenekler = dizi(ops);
      // son metin seçeneği satırın geri kalanını alır
      const son = secenekler[secenekler.length - 1];
      if (son && son.tur === 'string') son.hepsi = true;
    }
    const { ia, hazir } = sahteEtkilesim(client, message, secenekler, kalan, config);
    if (alt) ia.options.getSubcommand = () => alt;
    ia.commandName = ad || modul.data?.name || '';
    await hazir;
    const eksik = (secenekler || []).find((o) => o.zorunlu && (secim_(ia, o) === undefined || secim_(ia, o) === null));
    if (eksik) {
      const kullanim = `${config?.prefix || '!'}${ia.commandName}${alt ? ' ' + alt : ''} ` + secenekler.map((o) => (o.zorunlu ? `<${o.ad}>` : `[${o.ad}]`)).join(' ');
      return message.reply({ content: (config?.dil === 'en' ? 'Usage: ' : 'Kullanım: ') + `\`${kullanim.trim()}\``, allowedMentions: { repliedUser: false } }).catch(() => null);
    }
    try {
      const calis = modul.execute || modul.run;
      return await calis.call(modul, ia, client);
    } catch (e) {
      console.error(`[${ia.commandName}]`, e);
      const metin = String(e.message || e).startsWith('"') ? `⚠️ ${e.message}` : (config?.dil === 'en' ? '⚠️ Something went wrong.' : '⚠️ Bir hata oluştu.');
      return message.reply({ content: metin, allowedMentions: { repliedUser: false } }).catch(() => null);
    }
  };
}

module.exports = { sar, sahteEtkilesim, gonderilebilir };
