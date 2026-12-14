// İngilizce sunucularda komutlar İngilizce adlarıyla gösterilir (Türkçe adlar da çalışmaya devam eder).
// Sol: Türkçe ad, sağ: [İngilizce ad, komut dosyasının adı]
const KOMUTLAR = {
  'bot-bilgi': ['botinfo', 'bot-bilgi'],
  'say': ['count', 'say'],
  'aktiflik-süresi': ['uptime', 'aktiflik-süresi'],
  'owner': ['owner', 'owner'],
  'emoji-bilgi': ['emojiinfo', 'emoji-bilgi'],
  'roldekiler': ['rolemembers', 'roldekiler'],
  'kaç-cm': ['howmanycm', 'kaç-cm'],
  'ters-yazı': ['reverse', 'ters-yazı'],
  'wanted': ['wanted', 'wanted'],
  'rip': ['rip', 'rip'],
  'led-yazı': ['led', 'led-yazı'],
  'qr': ['qr', 'qr'],
  'oylama-başlat': ['startpoll', 'oylama-başlat'],
  'timeout': ['mute', 'timeout'],
  'nuke': ['nuke', 'nuke'],
  'rol-ver': ['giverole', 'rol-ver'],
  'rol-al': ['takerole', 'rol-al'],
  'yavaşmod': ['slowmode', 'yavaşmod'],
  'nickname-değiştir': ['nick', 'nickname-değiştir'],
  'toplu-rol': ['massrole', 'toplu-rol'],
  'yardım': ['help', 'yardim'], 'dil': ['language', 'dil'], 'bilgi': ['info', 'bilgi'], 'davet': ['invite', 'davet'],
  'oyunlar': ['games', 'oyunlar'], 'sunucu-bilgi': ['serverinfo', 'sunucu-bilgi'], 'oylama': ['poll', 'oylama'],
  'hesap-bilgi': ['profile', 'hesap-bilgi'], 'param': ['balance', 'param'], 'günlük': ['daily', 'gunluk'],
  'para-gönder': ['pay', 'para-gonder'], 'maden-kaz': ['mine', 'maden-kaz'], 'satın-al': ['buy', 'satin-al'],
  'kazmalar': ['inventory', 'kazmalar'], 'gül-gönder': ['send-rose', 'gul-gonder'], 'tüy-gönder': ['send-feather', 'tuy-gonder'],
  'rütbeler': ['ranks', 'rutbeler'], 'rütbe-bilgi': ['rank-info', 'rutbe-bilgi'], 'liderlik': ['leaderboard', 'liderlik'],
  'premium-ver': ['give-premium', 'premium-ver'], 'promo-olustur': ['create-promo', 'promo-olustur'],
  'promo-liste': ['promos', 'promo-liste'], 'promo-sil': ['delete-promo', 'promo-sil'],
  'yumruk-at': ['punch', 'yumruk-at'], 'öp': ['kiss', 'op'], 'sarıl': ['hug', 'saril'], 'tokat': ['slap', 'tokat'], 'okşa': ['pat', 'oksa'],
  'cekilis': ['giveaway', 'cekilis'], 'rulet': ['roulette', 'rulet'], 'tkm': ['rps', 'tkm'],
  'adam-asmaca': ['hangman', 'adam-asmaca'], 'sayi-tahmin': ['guess', 'sayi-tahmin'], 'hizli-yaz': ['fasttype', 'hizli-yaz'],
  'sil': ['clear', 'sil'], 'kilitle': ['lock', 'kilitle'], 'otorol': ['autorole', 'otorol'], 'otomesaj': ['autoreply', 'otomesaj'],
  'hayalet-ping': ['ghostping', 'hayalet-ping'], 'log-ayarla': ['setlog', 'log-ayarla'], 'rol-kur': ['rolemenu', 'rol-kur'],
  'prefix-değiştir': ['setprefix', 'prefix-değiştir'], 'botlist-kur': ['botlist-setup', 'botlist-kur'],
  'botlist-değiştir': ['botlist-edit', 'botlist-değiştir'],
};

const komutAdi = (ad, dil) => (dil === 'en' && KOMUTLAR[ad] ? KOMUTLAR[ad][0] : ad);

// "{p}satın-al" -> "{p}buy"
const komutlariCevir = (metin) => metin.replace(/\{p\}([a-zçğıöşü-]+)/g, (tum, ad) => (KOMUTLAR[ad] ? `{p}${KOMUTLAR[ad][0]}` : tum));

const EN_TAKMA_ADLAR = Object.fromEntries(Object.values(KOMUTLAR).filter(([en, dosya]) => en !== dosya));

module.exports = { komutAdi, komutlariCevir, EN_TAKMA_ADLAR };
