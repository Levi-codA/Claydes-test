# Claydes Bot v4 (micup.gg)

## Kurulum
1. `.env` dosyası oluştur: `BOT_TOKEN=...` (veritabanı gerekmez, MongoDB kaldırıldı)
2. `config.ornek.json` dosyasını `config.json` olarak kopyala; `prefix`, `ownerIds` (kendi ID'n) ve `oy.temel` (vote ödülü) değerlerini düzenle.
3. Host `npm install` yapar, `npm start` ile başlar (Node 18+).

Eski sürümden güncelliyorsan: botu durdur, dosyaları üzerine yaz, `.env`, `config.json` ve `data/` klasörünü silme.

## Özellikler
- **Ekonomi**: `market` (menüden kazma satın alma), `satın-al`, `kazmalar`, `maden-kaz`, `hesap-bilgi` (görselli profil kartı), popülerlik hediyeleri ve unvanları.
- **Vote**: ödül sadece oy doğrulanınca verilir. `config.json` -> `oy.dogrulamaUrl` boşsa ödül kapalıdır.
- **Oyunlar**: `bj`, `rulet`, `tkm`, `crash` (grafikli), `xox` (klasik), `adam-asmaca`, `sayi-tahmin`, `hizli-yaz`.
- **Botlist**, **moderasyon**, **çekiliş**, `oylama`, `afk`, `avatar`, `sunucu-bilgi`.
- **Diller**: Türkçe ve English. İngilizcede komutların İngilizce adları da çalışır (`C!help`, `C!buy` ...).

## all-in-onee komutları (aio/)
`aio/` klasörü all-in-onee botunun komut kodlarını **neredeyse değiştirmeden** içerir; `commands/` içindeki ince dosyalar bunları çalıştırır.
- `utils/aio/uyum.js`: slash komutunu (interaction) prefix komutuna çevirir. Seçenekler komutun kendi tanımından okunur: `C!ban @kişi sebep`.
- `utils/aio/discordShim.js`: Components V2 (ContainerBuilder vb.) çıktısını otomatik **embed**'e çevirir (Micup'ta V2 yok).
- `utils/aio/emojiler.js`: emoji tablosu boş. İstediğin emojiyi buraya yazabilirsin.
- Taşınanlar: ping, bot-bilgi, sunucu-bilgi, say, aktiflik-süresi, owner, emoji-bilgi, roldekiler, avatar, afk, kaç-cm, ters-yazı, wanted, rip, led-yazı, qr, çekiliş, oylama-başlat, ban, kick, timeout, sil (temizle), nuke, rol-ver, rol-al, kilitle, yavaşmod, nickname-değiştir, toplu-rol.
- Dokunulmayanlar: `ship` ve `yumruk-at / öp / sarıl / tokat / okşa`.
- Bu komutların metinleri all-in-onee'den geldiği için Türkçedir (İngilizcede de Türkçe görünür). Ping kartı ve yardım menüsü iki dilli.
- Bu komutların verisi `Database/` ve `aio/Database/` klasörlerine yazılır (git'e girmez).

## Klasör yapısı
- `commands/` komutlar (kategori klasörleri), `events/` olaylar, `models/` veri şemaları
- `utils/core` (alias, yardımcılar, stil, emojiler), `utils/dil`, `utils/ekonomi`, `utils/oyun` (oyun mantığı), `utils/gorsel` (canvas çizimleri), `utils/eglence`, `utils/genel`, `utils/botlist`, `utils/moderasyon`, `utils/aio`, `aio/` (all-in-onee kodları), `assets/` (görseller)
- `utils/dil/locales/*.js` tüm Türkçe/English metinler (yeni dosya eklersen otomatik birleşir)

## Ayarlanacak dosyalar
- `utils/core/emojiler.js`: oyun/market emojileri, kart emojileri, market görseli
- `utils/botlist/botlistMesaj.js`: botlist emojileri ve görselleri
- `utils/core/stil.js`: `STIL='kalin'` veya `'baslik'` (başlık stili)

## Notlar
- GIF'ler nekos.best / waifu.pics'ten alınır; hosting dışarıya HTTPS çıkışına izin vermeli. Alamazsa komut sadece yazıyla cevap verir.
- Sohbet XP'si artık sadece hesabı olan kullanıcılara yazılır (veritabanı tasarrufu).
- Veriler `data/db/*.json` dosyalarında tutulur (MongoDB yok). Bu klasörü yedekle, güncellerken silme. Büyük bir bot için ileride gerçek veritabanına geçilebilir.
