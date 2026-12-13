const { EmbedBuilder, PermissionsBitField, ChannelType } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed } = require('../../utils/core/yardimci');
const { panelButonlari } = require('../../utils/botlist/sertifika');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(tr('err_admin'))] });
  }

  const mevcut = await Sunucu.findOne({ guildId: message.guild.id }).lean();
  if (mevcut?.sertifika?.logKanalId) {
    await message.channel.send({ embeds: [new EmbedBuilder().setColor('Orange').setDescription(tr('bl_cert_exists'))] });
  }
  if (!mevcut?.botlist?.gelistiriciRolId) {
    await message.channel.send({ embeds: [new EmbedBuilder().setColor('Orange').setDescription(tr('bl_cert_norole'))] });
  }

  const adimlar = [
    { anahtar: 'basvuruKanal', baslik: tr('bl_lbl_cert_apply_ch'), soru: tr('bl_q_cert_apply_ch'), tip: 'kanal' },
    { anahtar: 'yetkiliKanal', baslik: tr('bl_lbl_cert_staff_ch'), soru: tr('bl_q_cert_staff_ch'), tip: 'kanal' },
    { anahtar: 'logKanal', baslik: tr('bl_lbl_cert_log_ch'), soru: tr('bl_q_cert_log_ch'), tip: 'kanal' },
    { anahtar: 'sertifikaRol', baslik: tr('bl_lbl_cert_role'), soru: tr('bl_q_cert_role'), tip: 'rol' },
  ];
  const degerler = {};

  const goster = (renk = '#FFFF00', altYazi = null) => {
    const satirlar = adimlar.map((a) => {
      const deger = degerler[a.anahtar] ? `${degerler[a.anahtar]}` : tr('bl_none');
      return `⟩ **${a.baslik}:**\n${deger}`;
    });
    const e = new EmbedBuilder()
      .setColor(renk)
      .setTitle(tr('bl_cert_title'))
      .setDescription(tr('bl_wizard_desc') + satirlar.join('\n\n'));
    if (altYazi) e.setFooter({ text: altYazi, iconURL: message.guild.iconURL() || undefined });
    return e;
  };

  const setupMsg = await message.channel.send({ embeds: [goster()] });
  const filter = (m) => m.author.id === message.author.id;
  const iptalEt = (neden) => setupMsg.edit({ embeds: [hataEmbed(neden)] }).catch(() => {});
  const botSirasi = message.guild.members.me.roles.highest.position;

  for (let i = 0; i < adimlar.length; i++) {
    const adim = adimlar[i];
    const soruMsg = await message.channel.send(tr('bl_step', { n: i + 1, soru: adim.soru }));
    const toplanan = await message.channel.awaitMessages({ filter, max: 1, time: 60000 }).catch(() => null);
    await soruMsg.delete().catch(() => {});

    if (!toplanan || toplanan.size === 0) return iptalEt(tr('bl_timeout'));
    const cevap = toplanan.first();
    await cevap.delete().catch(() => {});
    const yazi = cevap.content.trim().toLowerCase();
    if (yazi === 'iptal' || yazi === 'cancel') return iptalEt(tr('bl_cancelled'));

    if (adim.tip === 'kanal') {
      const kanal = cevap.mentions.channels.first();
      if (!kanal || kanal.type !== ChannelType.GuildText) return iptalEt(tr('bl_bad_channel'));
      if (!kanal.permissionsFor(message.guild.members.me)?.has([PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages])) {
        return iptalEt(tr('bl_no_ch_perm', { kanal: `${kanal}` }));
      }
      degerler[adim.anahtar] = kanal;
    } else {
      const rol = cevap.mentions.roles.first();
      if (!rol || rol.id === message.guild.id) return iptalEt(tr('bl_bad_role'));
      if (rol.managed || rol.position >= botSirasi) {
        return iptalEt(tr('bl_role_too_high', { rol: `${rol}` }));
      }
      degerler[adim.anahtar] = rol;
    }
    await setupMsg.edit({ embeds: [goster()] }).catch(() => {});
  }

  try {
    await Sunucu.findOneAndUpdate(
      { guildId: message.guild.id },
      {
        $set: {
          'sertifika.basvuruKanalId': degerler.basvuruKanal.id,
          'sertifika.yetkiliKanalId': degerler.yetkiliKanal.id,
          'sertifika.logKanalId': degerler.logKanal.id,
          'sertifika.rolId': degerler.sertifikaRol.id,
          'sertifika.aktifMi': true,
        },
      },
      { upsert: true }
    );
  } catch (err) {
    console.error('[SERTİFİKA-KUR]', err);
    return iptalEt(tr('bl_save_err'));
  }

  await setupMsg.edit({ embeds: [goster('Green', tr('bl_done'))], components: [panelButonlari(true, tr)] }).catch(() => {});
};
