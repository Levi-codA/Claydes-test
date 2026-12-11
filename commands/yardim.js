const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

function getCategories(prefix) {
  return {
    genel: {
      label: "Genel Komutlar",
      emoji: "🌟",
      description: "Botun temel komutları",
      color: 0x5865F2,
      commands: [
        { name: "yardım", usage: "", desc: "Bu yardım menüsünü açar." },
        { name: "ping", usage: "", desc: "Botun gecikme süresini gösterir." },
        { name: "bilgi", usage: "", desc: "Bot istatistiklerini gösterir." },
        { name: "davet", usage: "", desc: "Botu sunucuna ekleme bağlantılarını gösterir." },
        { name: "dil", usage: "", desc: "Sunucu dilini seçer (Türkçe, English, Español, Português)." },
        { name: "rank", usage: "[@kişi]", desc: "Seviye kartını gösterir." },
        { name: "oyunlar", usage: "", desc: "Sayı saymaca ve kelime türetmece kanallarını ayarlar." },
      ],
    },
    ekonomi: {
      label: "Ekonomi",
      emoji: "💰",
      description: "Para, madencilik, seviye ve rütbe",
      color: 0xF1C40F,
      commands: [
        { name: "hesap-bilgi", usage: "[@kişi]", desc: "Hesap bilgilerini gösterir." },
        { name: "param", usage: "[@kişi]", desc: "Bakiyeni gösterir." },
        { name: "günlük", usage: "", desc: "24 saatte bir günlük ödülünü verir." },
        { name: "para-gönder", usage: "<@kişi> <miktar> [not]", desc: "Başka bir kullanıcıya para gönderir." },
        { name: "maden-kaz", usage: "", desc: "Madenden para ve XP kazanırsın." },
        { name: "kazmalar", usage: "", desc: "Kazma marketini ve kazmalarını gösterir." },
        { name: "kazma-al", usage: "<numara>", desc: "Marketten kazma satın alır." },
        { name: "populerlik", usage: "", desc: "Popülerlik marketini gösterir." },
        { name: "gül-gönder", usage: "<@kişi> [not]", desc: "Birine gül gönderip popülerlik kazandırır." },
        { name: "tüy-gönder", usage: "<@kişi> [not]", desc: "Birine tüy gönderip popülerlik kazandırır." },
        { name: "rütbeler", usage: "", desc: "Tüm rütbeleri listeler." },
        { name: "rütbe-bilgi", usage: "<1-6>", desc: "Bir rütbenin detayını gösterir." },
        { name: "ülke", usage: "<ülke>", desc: "Hesabındaki ülke bilgisini ayarlar." },
        { name: "burç", usage: "<burç>", desc: "Hesabındaki burç bilgisini ayarlar." },
        { name: "liderlik", usage: "[coin | seviye | popülerlik]", desc: "En iyi 10 kullanıcıyı listeler." },
        { name: "premium", usage: "", desc: "Premium üyelik bilgilerini ve avantajlarını gösterir." },
        { name: "premium-ver", usage: "<@kişi> <gün>", desc: "Kullanıcıya premium verir (sadece bot sahibi)." },
      ],
    },
    eglence: {
      label: "Eğlence",
      emoji: "🎉",
      description: "Aksiyon komutları ve oyunlar",
      color: 0xFF69B4,
      commands: [
        { name: "ship", usage: "<@kişi>", desc: "İki kişi arasındaki aşkı ölçer." },
        { name: "yumruk-at", usage: "<@kişi>", desc: "Birine kroşe atar (GIF'li)." },
        { name: "öp", usage: "<@kişi>", desc: "Birini öper (GIF'li)." },
        { name: "sarıl", usage: "<@kişi>", desc: "Birine sarılır (GIF'li)." },
        { name: "tokat", usage: "<@kişi>", desc: "Birine tokat atar (GIF'li)." },
        { name: "okşa", usage: "<@kişi>", desc: "Birinin başını okşar (GIF'li)." },
        { name: "crash", usage: "<bahis> [oto-çek]", desc: "Çarpan patlamadan önce parayı çekmeye çalıştığın bahis oyunu." },
        { name: "xox", usage: "<@rakip> [bahis]", desc: "Tic Tac Toe düellosu (en fazla 4 işaret kuralı)." },
      ],
    },
    moderasyon: {
      label: "Moderasyon",
      emoji: "🛡️",
      description: "Sunucu yönetim komutları",
      color: 0xED4245,
      commands: [
        { name: "ban", usage: "<@kişi> [sebep]", desc: "Bir üyeyi sunucudan yasaklar." },
        { name: "kick", usage: "<@kişi> [sebep]", desc: "Bir üyeyi sunucudan atar." },
        { name: "sil", usage: "<miktar>", desc: "Belirtilen miktarda mesajı siler." },
        { name: "kilitle", usage: "[aç]", desc: "Kanalı mesaj gönderimine kapatır veya açar." },
        { name: "otorol", usage: "", desc: "Yeni gelenlere verilecek rolleri ayarlar." },
        { name: "otomesaj", usage: "<kelime> <cevap>", desc: "Belirli bir kelimeye otomatik cevap verir. (liste ve sil <kelime> alt komutları da var)" },
        { name: "hayalet-ping", usage: "#kanal | kapat", desc: "Yeni gelenlere o kanaldan hayalet ping atar." },
        { name: "log-ayarla", usage: "#kanal | kapat", desc: "Mesaj, kanal ve rol olaylarının loglanacağı kanalı ayarlar." },
        { name: "rol-kur", usage: "", desc: "Buton veya emojiyle rol alma menüsü kurar." },
        { name: "yedek", usage: "oluştur | liste | yükle <kod>", desc: "Sunucunun rol ve kanallarını yedekler / yedekten yükler." },
        { name: "prefix-değiştir", usage: "<yeni_prefix>", desc: "Sunucuya özel prefix ayarlar." },
        { name: "disable", usage: "<komut/all>", desc: "Belirtilen komutu kanalda kapatır." },
        { name: "enable", usage: "<komut/all>", desc: "Kapatılan komutu tekrar açar." },
      ],
    },
    botlist: {
      label: "Botlist Sistemi",
      emoji: "🤖",
      description: "Bot ekleme ve onaylama komutları",
      color: 0x2b2d31,
      commands: [
        { name: "botlist-kur", usage: "", desc: "Botlist sistemini adım adım kurar." },
        { name: "botlist-değiştir", usage: "", desc: "Mevcut botlist ayarlarını değiştirir." },
      ],
    }
  };
}

function buildMainEmbed(client, prefix) {
  const cats = getCategories(prefix);
  const guilds = client.guilds.cache.size;
  const members = client.guilds.cache.reduce((a, g) => a + (g.memberCount || 0), 0);
  const cmdCount = Object.values(cats).reduce((a, c) => a + c.commands.length, 0);

  const catLine = Object.values(cats)
    .map((c) => `${c.emoji} **${c.label}**`)
    .join("  ·  ");

  const desc = `**${client.user.username}** — Gelişmiş Moderasyon ve Botlist özellikleriyle donatılmış bot.\n\nAşağıdaki menüden bir kategori seçerek komutları görebilirsin.`;

  return new EmbedBuilder()
    .setColor(0x5865F2)
    .setAuthor({
      name: `➜ ${client.user.username} — Yardım Merkezi`,
      iconURL: client.user.displayAvatarURL(),
    })
    .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
    .setDescription(desc)
    .addFields(
      {
        name: "📊 İstatistikler",
        value: [
          '<:megaphone:1577608027761541120> HALA GELİŞME AŞAMASINDADIR <a:danger:1577779463805472768>',
          `> 👑 **Sunucular:** ${guilds}`,
          `> 👥 **Kullanıcılar:** ${members.toLocaleString()}`,
          `> ⌨️ **Komutlar:** ${cmdCount}`,
        ].join("\n"),
        inline: false,
      },
      { name: "✨ Kategoriler", value: catLine, inline: false },
      { name: "🔗 Bağlantılar", value: `[🔗 Botu Davet Et](https://micup.gg/oauth2/authorize?client_id=${client.user.id}&permissions=8&scope=bot%20applications.commands)  ·  [💬 Destek Sunucusu](https://micup.gg)`, inline: false },
    )
    .setFooter({ text: `${client.user.username}  ·  Menü 5 dakika sonra kapanır`, iconURL: client.user.displayAvatarURL() })
    .setTimestamp();
}

// --- SAYFALAMA DESTEKLİ KATEGORİ EMBED'İ ---
function buildCategoryEmbed(client, catKey, prefix, page = 1, itemsPerPage = 5) {
  const cats = getCategories(prefix);
  const cat = cats[catKey];

  const totalPages = Math.ceil(cat.commands.length / itemsPerPage);
  const start = (page - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const currentCommands = cat.commands.slice(start, end);

  const list = currentCommands
    .map((c) => {
      // Eğer usage (kullanım) varsa yanına ekle, yoksa hiçbir şey ekleme
      const kullanim = c.usage ? ` \`${c.usage}\`` : '';
      return `> 🔹 **${prefix}${c.name}**${kullanim}\n> └ 📝 *${c.desc}*`;
    })
    .join("\n\n");

  return new EmbedBuilder()
    .setColor(cat.color)
    .setAuthor({
      name: `➜ ${client.user.username} — ${cat.label}`,
      iconURL: client.user.displayAvatarURL(),
    })
    .setDescription(`Aşağıda **${cat.label}** kategorisine ait komutlar listelenmiştir.\n\n${list || "*Bu kategoride henüz komut bulunmuyor.*"}`)
    .setFooter({ text: `Sayfa ${page}/${totalPages} • Toplam ${cat.commands.length} komut`, iconURL: client.user.displayAvatarURL() })
    .setTimestamp();
}

function buildMenu(placeholder, cats) {
  const options = Object.entries(cats).map(([key, cat]) =>
    new StringSelectMenuOptionBuilder()
      .setLabel(cat.label)
      .setDescription(cat.description)
      .setEmoji(cat.emoji)
      .setValue(key)
  );
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("yardim_menu")
      .setPlaceholder(placeholder)
      .addOptions(options)
  );
}

// --- SAYFALAMA BUTONLARI ---
function buildCategoryButtons(catKey, page, totalPages) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`sayfa_geri_${catKey}_${page}`)
      .setLabel('Geri')
      .setEmoji('◀️')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page === 1), // İlk sayfadaysa geri butonunu kilitle
    
    new ButtonBuilder()
      .setCustomId("yardim_geri")
      .setLabel("Ana Menü")
      .setEmoji("🏠")
      .setStyle(ButtonStyle.Primary),
      
    new ButtonBuilder()
      .setCustomId(`sayfa_ileri_${catKey}_${page}`)
      .setLabel('İleri')
      .setEmoji('▶️')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page === totalPages) // Son sayfadaysa ileri butonunu kilitle
  );
}

function buildDisabledMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("yardim_expired")
      .setPlaceholder("⏰ Süre doldu — tekrar yardım yazın")
      .setDisabled(true)
      .addOptions(new StringSelectMenuOptionBuilder().setLabel("Expired").setValue("expired"))
  );
}

module.exports.run = async (client, message, args, config) => {
  const prefix = config.prefix; 
  const uid = message.author.id;
  const cats = getCategories(prefix);
  const placeholder = "📋 Komut kategorisi seçin...";

  const embed = buildMainEmbed(client, prefix);
  const row = buildMenu(placeholder, cats);
  const reply = await message.reply({ embeds: [embed], components: [row] });

  const collector = reply.createMessageComponentCollector({
    filter: (i) => {
      if (i.user.id !== uid) {
        i.reply({ content: "❌ Bu menü sana ait değil!", flags: 64 }).catch(() => {});
        return false;
      }
      return true;
    },
    time: 5 * 60 * 1000,
  });

  collector.on("collect", async (interaction) => {
    
    // Ana Menüye Dönüş
    if (interaction.isButton() && interaction.customId === 'yardim_geri') {
      const mainEmbed = buildMainEmbed(client, prefix);
      const mainMenu = buildMenu(placeholder, cats);
      await interaction.update({ embeds: [mainEmbed], components: [mainMenu] }).catch(() => {});
      return;
    }

    // Kategori Seçimi
    if (interaction.isStringSelectMenu() && interaction.customId === 'yardim_menu') {
      const sel = interaction.values[0];
      const page = 1;
      const totalPages = Math.ceil(cats[sel].commands.length / 5);
      const catEmbed = buildCategoryEmbed(client, sel, prefix, page);
      const updRow = buildMenu(`${cats[sel].emoji} ${cats[sel].label}`, cats);
      const butonRow = buildCategoryButtons(sel, page, totalPages); 
      
      await interaction.update({ embeds: [catEmbed], components: [updRow, butonRow] }).catch(() => {});
      return;
    }

    // Sayfa İleri / Geri Butonları
    if (interaction.isButton() && interaction.customId.startsWith('sayfa_')) {
        const parts = interaction.customId.split('_');
        const yon = parts[1]; // geri veya ileri
        const catKey = parts[2];
        let page = parseInt(parts[3]);
        
        if (yon === 'ileri') page++;
        if (yon === 'geri') page--;

        const totalPages = Math.ceil(cats[catKey].commands.length / 5);
        const catEmbed = buildCategoryEmbed(client, catKey, prefix, page);
        const updRow = buildMenu(`${cats[catKey].emoji} ${cats[catKey].label}`, cats);
        const butonRow = buildCategoryButtons(catKey, page, totalPages);
        
        await interaction.update({ embeds: [catEmbed], components: [updRow, butonRow] }).catch(() => {});
        return;
    }
  });

  collector.on("end", async () => {
    await reply.edit({ components: [buildDisabledMenu()] }).catch(() => {});
  });
};