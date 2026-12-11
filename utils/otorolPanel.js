const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

// Oto rol paneli (embed + butonlar). Hem komut hem etkileşimler bunu kullanır.
function otorolPanel(sunucu) {
  const otoRoller = (sunucu && sunucu.otoRoller) || [];
  const logKanal = sunucu && sunucu.otoRolLogKanalId ? `<#${sunucu.otoRolLogKanalId}>` : '`Ayarlanmadı`';

  const embed = new EmbedBuilder()
    .setColor('#2b2d31')
    .setTitle(`✅ Oto Roller (${otoRoller.length})`)
    .setDescription(otoRoller.length > 0
      ? otoRoller.map((id) => `• <@&${id}>`).join('\n')
      : '`Henüz oto rol eklenmemiş.`')
    .addFields({ name: '📝 Log Kanalı', value: logKanal, inline: false });

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('otorol_ekle_btn').setLabel('Oto Rol Ekle').setEmoji('➕').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('otorol_log_btn').setLabel('Log Kanalı Ayarla').setEmoji('📝').setStyle(ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('otorol_sil_btn')
      .setLabel(`Tüm Oto Rolleri Kaldır (${otoRoller.length})`)
      .setEmoji('🗑️')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(otoRoller.length === 0)
  );

  return { embeds: [embed], components: [row1, row2] };
}

module.exports = { otorolPanel };
