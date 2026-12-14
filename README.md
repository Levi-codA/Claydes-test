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

## Klasör yapısı
- `commands/` komutlar (kategori klasörleri), `events/` olaylar, `models/` veri şemaları
- `utils/core` (alias, yardımcılar, stil, emojiler), `utils/dil`, `utils/ekonomi`, `utils/oyun` (oyun mantığı), `utils/gorsel` (canvas çizimleri), `utils/eglence`, `utils/genel`, `utils/botlist`, `utils/moderasyon`
- `utils/dil/locales/*.js` tüm Türkçe/English metinler (yeni dosya eklersen otomatik birleşir)

## Ayarlanacak dosyalar
- `utils/core/emojiler.js`: oyun/market emojileri, kart emojileri, market görseli
- `utils/botlist/botlistMesaj.js`: botlist emojileri ve görselleri
- `utils/core/stil.js`: `STIL='kalin'` veya `'baslik'` (başlık stili)

## Notlar
- GIF'ler nekos.best / waifu.pics'ten alınır; hosting dışarıya HTTPS çıkışına izin vermeli. Alamazsa komut sadece yazıyla cevap verir.
- Sohbet XP'si artık sadece hesabı olan kullanıcılara yazılır (veritabanı tasarrufu).
- Veriler `data/db/*.json` dosyalarında tutulur (MongoDB yok). Bu klasörü yedekle, güncellerken silme. Büyük bir bot için ileride gerçek veritabanına geçilebilir.
