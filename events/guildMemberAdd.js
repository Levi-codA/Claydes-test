const { EmbedBuilder, ActionRowBuilder, ButtonBuilder } = require('discord.js');
const Sunucu = require('../models/Sunucu');
const Basvuru = require('../models/Basvuru');

module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    try {
      const sunucuAyarlari = await Sunucu.findOne({ guildId: member.guild.id }).lean();
      if (!sunucuAyarlari) return;

      // --- 1. HAYALET PING SİSTEMİ (botlara ping atılmaz) ---
      if (!member.user.bot && sunucuAyarlari.hayaletPingKanalId) {
        const pingKanal = member.guild.channels.cache.get(sunucuAyarlari.hayaletPingKanalId);
        if (pingKanal) {
          const pingMsg = await pingKanal.send({ content: `${member}` }).catch(() => null);
          if (pingMsg) setTimeout(() => pingMsg.delete().catch(() => {}), 2000);
        }
      }

      // --- 2. ÇOKLU OTOROL SİSTEMİ VE LOG ---
      if (!member.user.bot && sunucuAyarlari.otoRoller && sunucuAyarlari.otoRoller.length > 0) {
        const verilenRoller = [];
        const verilemeyenRoller = [];

        for (const rolId of sunucuAyarlari.otoRoller) {
          const rol = member.guild.roles.cache.get(rolId);
          if (!rol) continue;
          try {
            await member.roles.add(rol);
            verilenRoller.push(rol);
          } catch (err) {
            verilemeyenRoller.push(rol);
          }
        }

        if ((verilenRoller.length > 0 || verilemeyenRoller.length > 0) && sunucuAyarlari.otoRolLogKanalId) {
          const logKanali = member.guild.channels.cache.get(sunucuAyarlari.otoRolLogKanalId);
          if (logKanali) {
            let aciklama = `✅ \`${member.user.username}\` adlı kullanıcı sunucuya katıldı!`;
            if (verilenRoller.length > 0) aciklama += `\n\n• ${verilenRoller.map((r) => r.toString()).join('\n• ')}\nadlı roller başarıyla verildi!`;
            if (verilemeyenRoller.length > 0) aciklama += `\n\n⚠️ Şu roller **verilemedi** (botun rolü bu rollerden düşük olabilir):\n• ${verilemeyenRoller.map((r) => r.toString()).join('\n• ')}`;

            const logEmbed = new EmbedBuilder()
              .setColor(verilemeyenRoller.length > 0 ? 'Orange' : 'Green')
              .setDescription(aciklama.slice(0, 4000));
            logKanali.send({ embeds: [logEmbed] }).catch(() => {});
          }
        }
      }

      // --- 3. BOTLİST OTOMATİK ONAY ---
      if (member.user.bot) {
        const basvuru = await Basvuru.findOne({ botId: member.id, guildId: member.guild.id });
        if (basvuru && sunucuAyarlari.botlist) {
          if (sunucuAyarlari.botlist.botlarRolId) {
            const botRolu = member.guild.roles.cache.get(sunucuAyarlari.botlist.botlarRolId);
            if (botRolu) await member.roles.add(botRolu).catch(() => {});
          }

          if (basvuru.durum === 'bekliyor') {
            const yetkiliKanal = member.guild.channels.cache.get(sunucuAyarlari.botlist.yetkiliKanalId);
            if (yetkiliKanal && basvuru.mesajId) {
              try {
                const eskiMesaj = await yetkiliKanal.messages.fetch(basvuru.mesajId);
                const satir = eskiMesaj.components[0];
                const embed = new EmbedBuilder()
                  .setColor('Green')
                  .setAuthor({ name: `${client.user.username} -- Bot Onaylandı` })
                  .setDescription(`• **Bot İsmi**\n<@${member.id}>\n• **Bot Kimliği**\n\`${member.id}\`\n• **Geliştirici**\n<@${basvuru.sahipId}>\n• **Onaylayan**\nOtomatik Onay (Sunucuya Eklendi)`);

                const yeniButonlar = satir
                  ? [new ActionRowBuilder().addComponents(satir.components.map((c) => ButtonBuilder.from(c).setDisabled(true)))]
                  : [];
                await eskiMesaj.edit({ embeds: [embed], components: yeniButonlar }).catch(() => {});
              } catch (e) { /* mesaj silinmiş olabilir */ }
            }
            basvuru.durum = 'onaylandi';
            await basvuru.save();
          }
        }
      }
    } catch (err) {
      console.log('Üye eklendi hatası:', err);
    }
  },
};
