const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi');

// Fiyatlar ve satın alma bağlantısı config.json içindeki "premium" bölümünden değiştirilebilir.
const VARSAYILAN_PLANLAR = [
  { ad: '1 Haftalık Üyelik', fiyat: '5 TL' },
  { ad: '1 Aylık Üyelik', fiyat: '15 TL', eski: '20 TL' },
  { ad: '3 Aylık Üyelik', fiyat: '40 TL', eski: '60 TL' },
];

module.exports.run = async (client, message, args, config) => {
  const k = await eko.hesapGetir(message.author.id);
  const ayar = config.premium || {};
  const planlar = ayar.planlar || VARSAYILAN_PLANLAR;

  const liste = planlar.map((p) => `💎 • **${client.user.username}+ ${p.ad}**\n🔹 Fiyat: ${p.fiyat}${p.eski ? ` ~~${p.eski}~~` : ''}`).join('\n\n');
  const durum = eko.premiumMu(k)
    ? `✅ Premium aktif! Bitiş: <t:${Math.floor(new Date(k.premiumBitis).getTime() / 1000)}:D> (${eko.sureYaz(new Date(k.premiumBitis) - Date.now())} kaldı)`
    : '❌ Premium aktif değil.';

  const embed = new EmbedBuilder()
    .setColor('#1ABC9C')
    .setAuthor({ name: `${client.user.username} | Fiyatlandırma`, iconURL: client.user.displayAvatarURL() })
    .setDescription(
      `● H-hey! ${client.user.username}+ üyeliği hakkında bilgiler aşağıda!\n\n${liste}\n\n` +
      `**✨ Avantajlar**\n• Günlük ödül **×2**\n• Maden kazma kazancı **×1.5**\n• Hesapta **Premium Üye** rozeti\n\n` +
      `${ayar.link ? `🔹 [${client.user.username}+ almak için tıkla!](${ayar.link})` : '🔹 Satın almak için bot sahibiyle iletişime geç.'}\n\n**Durumun:** ${durum}`
    )
    .setFooter({ text: `${message.author.tag} Kullandı!` });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
