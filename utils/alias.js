// Takma adlar: yazılan -> gerçek komut dosyası adı
const ALIAS = {
  'yardım': 'yardim', 'help': 'yardim', 'komutlar': 'yardim', 'menü': 'yardim', 'menu': 'yardim',
  'botlistkur': 'botlist-kur', 'botlist-ayarla': 'botlist-kur',
  'botlistdegistir': 'botlist-değiştir', 'botlist-degistir': 'botlist-değiştir',
  'prefixdegistir': 'prefix-değiştir', 'prefix-degistir': 'prefix-değiştir',
  'kilit': 'kilitle', 'kilit-aç': 'kilitle', 'kilit-ac': 'kilitle', 'kilitac': 'kilitle',
  'kapat': 'disable', 'aç': 'enable', 'ac': 'enable',
  'hayaletping': 'hayalet-ping', 'logayarla': 'log-ayarla', 'rolkur': 'rol-kur',
  'hesap': 'hesap-bilgi', 'profil': 'hesap-bilgi', 'bakiye': 'param', 'cüzdan': 'param', 'cuzdan': 'param',
  'daily': 'gunluk', 'maden': 'maden-kaz', 'madenkaz': 'maden-kaz', 'kazma': 'kazmalar',
  'market': 'populerlik', 'rütbe': 'rutbeler', 'rutbe': 'rutbeler', 'level': 'rank', 'seviye': 'rank',
  'top': 'liderlik', 'leaderboard': 'liderlik', 'yumruk': 'yumruk-at', 'kiss': 'op', 'hug': 'saril', 'slap': 'tokat', 'pat': 'oksa',
  'sos': 'xox', 'tictactoe': 'xox', 'ttt': 'xox', 'backup': 'yedek', 'lang': 'dil', 'language': 'dil', 'invite': 'davet',
};

// Bazı takma adlar komuta otomatik argüman ekler (örn. kilit-aç => kilitle aç)
const ALIAS_ARGS = {
  'kilit-aç': ['aç'], 'kilit-ac': ['aç'], 'kilitac': ['aç'],
};

module.exports = { ALIAS, ALIAS_ARGS };
