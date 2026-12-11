const crypto = require('crypto');
const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, OverwriteType, PermissionsBitField,
} = require('discord.js');
const Yedek = require('../../models/Yedek');
const { hataEmbed, uyariEmbed, basariEmbed, normalize, kod: kodTemizle } = require('../../utils/yardimci');

// Sunucu yedeği: roller, kategoriler ve kanallar (izinleriyle birlikte) veritabanına kaydedilir.
// Yükleme "ekleme" modundadır: mevcut kanal/rolleri SİLMEZ, yedekteki olanları yenilerini oluşturarak ekler.
const MAX_YEDEK = 5;
const AYAR = { gecikme: 400 }; // Hız sınırına takılmamak için oluşturmalar arası bekleme (ms)
const yuklenenSunucular = new Set();

const DESTEKLENEN = [ChannelType.GuildCategory, ChannelType.GuildText, ChannelType.GuildVoice, ChannelType.GuildAnnouncement, ChannelType.GuildStageVoice];
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- YEDEK AL ----------
function yedekAl(guild) {
  const roller = [...guild.roles.cache.values()]
    .filter((r) => !r.managed && r.id !== guild.id)
    .sort((a, b) => a.position - b.position)
    .map((r) => ({
      eskiId: r.id, name: r.name, color: r.color, hoist: r.hoist, mentionable: r.mentionable,
      permissions: r.permissions.bitfield.toString(), position: r.position,
    }));

  const kanallar = [...guild.channels.cache.values()]
    .filter((c) => DESTEKLENEN.includes(c.type))
    .sort((a, b) => a.rawPosition - b.rawPosition)
    .map((c) => ({
      eskiId: c.id, name: c.name, type: c.type, parentId: c.parentId || null, position: c.rawPosition,
      topic: c.topic ?? null, nsfw: Boolean(c.nsfw), rateLimitPerUser: c.rateLimitPerUser ?? 0,
      bitrate: c.bitrate ?? null, userLimit: c.userLimit ?? 0,
      overwrites: [...c.permissionOverwrites.cache.values()]
        .filter((o) => o.type === OverwriteType.Role)
        .map((o) => ({ id: o.id, allow: o.allow.bitfield.toString(), deny: o.deny.bitfield.toString() })),
    }));

  return { ad: guild.name, everyoneId: guild.id, roller, kanallar };
}

// ---------- YEDEK YÜKLE ----------
async function yedekYukle(guild, veri, ilerleme = () => {}) {
  const rapor = { rol: 0, kanal: 0, hata: 0 };
  const rolHaritasi = new Map([[veri.everyoneId, guild.id]]);
  const kanalHaritasi = new Map();
  const toplam = veri.roller.length + veri.kanallar.length;
  let islenen = 0;
  const adim = async () => { islenen++; if (islenen % 5 === 0) await ilerleme(islenen, toplam); await bekle(AYAR.gecikme); };

  // Yeni roller listenin en altına eklendiği için en yüksekten en düşüğe doğru oluşturulur (sıra korunur)
  for (const r of [...veri.roller].sort((a, b) => b.position - a.position)) {
    const temel = { name: r.name, color: r.color, hoist: r.hoist, mentionable: r.mentionable, reason: 'Yedek yükleme' };
    try {
      let yeni;
      try { yeni = await guild.roles.create({ ...temel, permissions: BigInt(r.permissions) }); }
      catch { yeni = await guild.roles.create({ ...temel, permissions: 0n }); } // botun sahip olmadığı yetki varsa izinsiz oluştur
      rolHaritasi.set(r.eskiId, yeni.id);
      rapor.rol++;
    } catch (err) { rapor.hata++; console.error('[YEDEK] Rol oluşturulamadı:', r.name, err.message); }
    await adim();
  }

  const olustur = async (k) => {
    const tip = k.type === ChannelType.GuildAnnouncement ? ChannelType.GuildText : k.type === ChannelType.GuildStageVoice ? ChannelType.GuildVoice : k.type;
    const secenek = {
      name: k.name, type: tip, reason: 'Yedek yükleme',
      permissionOverwrites: k.overwrites
        .map((o) => ({ id: rolHaritasi.get(o.id), allow: BigInt(o.allow), deny: BigInt(o.deny), type: OverwriteType.Role }))
        .filter((o) => o.id),
    };
    if (k.parentId && kanalHaritasi.has(k.parentId)) secenek.parent = kanalHaritasi.get(k.parentId);
    if (tip === ChannelType.GuildText) {
      secenek.topic = k.topic || undefined; secenek.nsfw = k.nsfw; secenek.rateLimitPerUser = k.rateLimitPerUser || 0;
    }
    if (tip === ChannelType.GuildVoice) {
      if (k.bitrate) secenek.bitrate = Math.min(k.bitrate, guild.maximumBitrate || 96000);
      secenek.userLimit = k.userLimit || 0;
    }
    const yeni = await guild.channels.create(secenek);
    kanalHaritasi.set(k.eskiId, yeni.id);
    rapor.kanal++;
  };

  // Önce kategoriler, sonra diğer kanallar
  const kategoriler = veri.kanallar.filter((k) => k.type === ChannelType.GuildCategory);
  const digerleri = veri.kanallar.filter((k) => k.type !== ChannelType.GuildCategory);
  for (const k of [...kategoriler, ...digerleri]) {
    try { await olustur(k); }
    catch (err) { rapor.hata++; console.error('[YEDEK] Kanal oluşturulamadı:', k.name, err.message); }
    await adim();
  }
  return rapor;
}

// ---------- ARAYÜZ ----------
const gorunumAdi = (g) => (g === 'public' ? 'Herkese Açık' : 'Gizli');

function gorunumPayload(doc, baslik) {
  const embed = new EmbedBuilder()
    .setColor('#6D5BD0')
    .setTitle(baslik)
    .setDescription(
      `🔑 **Yedek Kodu:** \`${doc.kod}\`\n📁 **Sunucu:** ${kodTemizle(doc.guildAdi, 60)}\n` +
      `🛡️ **Roller:** ${doc.veri.roller.length}  •  📂 **Kanallar:** ${doc.veri.kanallar.length}\n` +
      `👁️ **Görünürlük:** ${gorunumAdi(doc.gorunum)}\n\n` +
      '*Herkese açık yedekleri kodu bilen her yönetici kendi sunucusuna yükleyebilir. Gizli yedekleri sadece sen yükleyebilirsin.*'
    );
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('yedek_public').setLabel('Public (Herkese Açık Yap)').setStyle(ButtonStyle.Success).setDisabled(doc.gorunum === 'public'),
    new ButtonBuilder().setCustomId('yedek_private').setLabel('Private (Gizli Tut)').setStyle(ButtonStyle.Secondary).setDisabled(doc.gorunum === 'private')
  );
  return { embeds: [embed], components: [butonlar] };
}

async function olustur(client, message, config) {
  const p = config.prefix;
  const sayi = await Yedek.countDocuments({ ownerId: message.author.id });
  if (sayi >= MAX_YEDEK) return message.reply({ embeds: [hataEmbed(`❌ En fazla **${MAX_YEDEK}** yedeğin olabilir. Birini silmek için: \`${p}yedek sil <kod>\``)] });

  const msg = await message.reply({ embeds: [uyariEmbed('⏳ Yedek alınıyor...')] });
  const veri = yedekAl(message.guild);

  let doc = null;
  for (let deneme = 0; deneme < 5 && !doc; deneme++) {
    try {
      doc = await Yedek.create({ kod: crypto.randomBytes(4).toString('hex').toUpperCase(), ownerId: message.author.id, guildId: message.guild.id, guildAdi: message.guild.name, gorunum: 'private', veri });
    } catch (err) { if (err.code !== 11000) throw err; }
  }
  if (!doc) return msg.edit({ embeds: [hataEmbed('❌ Yedek kaydedilemedi, lütfen tekrar dene.')] });

  await msg.edit(gorunumPayload(doc, '💾 Yedek oluşturuldu'));

  const toplayici = msg.createMessageComponentCollector({ time: 5 * 60 * 1000 });
  toplayici.on('collect', async (i) => {
    try {
      if (i.user.id !== message.author.id) return i.reply({ content: '❌ Bu menü sana ait değil!', flags: 64 });
      if (!['yedek_public', 'yedek_private'].includes(i.customId)) return;
      doc.gorunum = i.customId === 'yedek_public' ? 'public' : 'private';
      await Yedek.updateOne({ kod: doc.kod }, { $set: { gorunum: doc.gorunum } });
      await i.update(gorunumPayload(doc, `Yedek görünürlüğü güncellendi: ${gorunumAdi(doc.gorunum)}`));
    } catch (err) { console.error('[YEDEK] Görünürlük hatası:', err); }
  });
  toplayici.on('end', () => msg.edit({ components: [] }).catch(() => {}));
}

async function liste(client, message, config) {
  const yedekler = await Yedek.find({ ownerId: message.author.id }).select('kod guildAdi gorunum createdAt veri').sort({ createdAt: -1 });
  if (yedekler.length === 0) return message.reply({ embeds: [uyariEmbed(`📭 Hiç yedeğin yok. Oluşturmak için: \`${config.prefix}yedek oluştur\``)] });
  const satirlar = yedekler.map((y) => `\`${y.kod}\` • **${kodTemizle(y.guildAdi, 40)}** • ${y.veri.roller.length} rol, ${y.veri.kanallar.length} kanal • ${gorunumAdi(y.gorunum)}`);
  message.reply({ embeds: [new EmbedBuilder().setColor('#6D5BD0').setTitle(`💾 Yedeklerin (${yedekler.length}/${MAX_YEDEK})`).setDescription(satirlar.join('\n'))] });
}

async function yedekBul(message, kodMetin, config) {
  if (!kodMetin) { await message.reply({ embeds: [uyariEmbed(`⚠️ Yedek kodunu yazmalısın. Örnek: \`${config.prefix}yedek yükle A1B2C3D4\``)] }); return null; }
  const doc = await Yedek.findOne({ kod: kodMetin.toUpperCase() });
  if (!doc) { await message.reply({ embeds: [hataEmbed('❌ Bu koda ait bir yedek bulunamadı.')] }); return null; }
  if (doc.ownerId !== message.author.id && doc.gorunum !== 'public') { await message.reply({ embeds: [hataEmbed('🔒 Bu yedek gizli, sadece sahibi kullanabilir.')] }); return null; }
  return doc;
}

async function bilgi(client, message, args, config) {
  const doc = await yedekBul(message, args[1], config);
  if (!doc) return;
  message.reply({ embeds: [gorunumPayload(doc, '💾 Yedek Bilgisi').embeds[0]] });
}

async function sil(client, message, args, config) {
  const doc = await yedekBul(message, args[1], config);
  if (!doc) return;
  if (doc.ownerId !== message.author.id) return message.reply({ embeds: [hataEmbed('❌ Yedeği sadece sahibi silebilir.')] });
  await Yedek.deleteOne({ kod: doc.kod });
  message.reply({ embeds: [basariEmbed(`🗑️ \`${doc.kod}\` kodlu yedek silindi.`)] });
}

async function yukle(client, message, args, config) {
  const doc = await yedekBul(message, args[1], config);
  if (!doc) return;

  const ben = message.guild.members.me;
  if (!ben.permissions.has([PermissionsBitField.Flags.ManageRoles, PermissionsBitField.Flags.ManageChannels])) {
    return message.reply({ embeds: [hataEmbed('❌ Yedeği yükleyebilmem için **Rolleri Yönet** ve **Kanalları Yönet** yetkilerim olmalı.')] });
  }
  if (yuklenenSunucular.has(message.guild.id)) return message.reply({ embeds: [uyariEmbed('⏳ Bu sunucuda zaten bir yedek yükleniyor.')] });

  const onay = new EmbedBuilder()
    .setColor('#F59E0B')
    .setTitle('⚠️ Yedek Yükleme Onayı')
    .setDescription(
      `**${kodTemizle(doc.guildAdi, 60)}** sunucusunun yedeği bu sunucuya yüklenecek.\n\n` +
      `🛡️ **${doc.veri.roller.length}** rol ve 📂 **${doc.veri.kanallar.length}** kanal/kategori **yeni olarak eklenecek**.\n` +
      '✅ Mevcut rol ve kanallar **silinmez**. Aynı isimde olanlar tekrar oluşturulur.\n' +
      `⏱️ Tahmini süre: ~${Math.ceil(((doc.veri.roller.length + doc.veri.kanallar.length) * AYAR.gecikme) / 1000 / 60) || 1} dakika.`
    );
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('yedek_onay').setLabel('Onayla').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('yedek_iptal').setLabel('İptal').setStyle(ButtonStyle.Danger)
  );
  const msg = await message.reply({ embeds: [onay], components: [butonlar] });

  const toplayici = msg.createMessageComponentCollector({ time: 60000, max: 1, filter: (i) => i.user.id === message.author.id });
  toplayici.on('collect', async (i) => {
    if (i.customId === 'yedek_iptal') return i.update({ embeds: [hataEmbed('❌ Yedek yükleme iptal edildi.')], components: [] });

    yuklenenSunucular.add(message.guild.id);
    await i.update({ embeds: [uyariEmbed('⏳ Yedek yükleniyor, lütfen bekle...')], components: [] });
    try {
      const rapor = await yedekYukle(message.guild, doc.veri, async (n, toplam) => {
        await msg.edit({ embeds: [uyariEmbed(`⏳ Yedek yükleniyor... **${n}/${toplam}**`)] }).catch(() => {});
      });
      const bitis = basariEmbed(`✅ Yedek yüklendi!\n🛡️ Roller: **${rapor.rol}** • 📂 Kanallar: **${rapor.kanal}**${rapor.hata ? `\n⚠️ Oluşturulamayan: **${rapor.hata}** (yetki/limit nedeniyle)` : ''}`);
      await msg.edit({ embeds: [bitis] }).catch(() => message.channel.send({ embeds: [bitis] }).catch(() => {}));
    } catch (err) {
      console.error('[YEDEK] Yükleme hatası:', err);
      msg.edit({ embeds: [hataEmbed('❌ Yedek yüklenirken bir hata oluştu.')] }).catch(() => {});
    } finally {
      yuklenenSunucular.delete(message.guild.id);
    }
  });
  toplayici.on('end', (_, sebep) => { if (sebep === 'time') msg.edit({ embeds: [hataEmbed('⌛ Süre doldu, yükleme iptal edildi.')], components: [] }).catch(() => {}); });
}

module.exports.run = async (client, message, args, config) => {
  const alt = normalize(args[0] || '');
  const p = config.prefix;

  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  if (['olustur', 'create', 'al'].includes(alt)) return olustur(client, message, config);
  if (['liste', 'list'].includes(alt)) return liste(client, message, config);
  if (['bilgi', 'info'].includes(alt)) return bilgi(client, message, args, config);
  if (['yukle', 'load', 'restore'].includes(alt)) return yukle(client, message, args, config);
  if (['sil', 'delete'].includes(alt)) return sil(client, message, args, config);

  message.reply({ embeds: [new EmbedBuilder().setColor('#6D5BD0').setTitle('💾 Sunucu Yedekleme').setDescription(
    `\`${p}yedek oluştur\` — Sunucunun rol ve kanallarını yedekler\n` +
    `\`${p}yedek liste\` — Yedeklerini listeler\n` +
    `\`${p}yedek bilgi <kod>\` — Yedek bilgisini gösterir\n` +
    `\`${p}yedek yükle <kod>\` — Yedeği bu sunucuya yükler (mevcutları silmez)\n` +
    `\`${p}yedek sil <kod>\` — Yedeği siler`
  )] });
};

module.exports.AYAR = AYAR;
module.exports._test = { yedekAl, yedekYukle };
