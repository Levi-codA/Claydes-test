# Claydes Bot v3 (micup.gg)

## Kurulum
1. `.env` dosyası oluştur: `BOT_TOKEN=...` ve `MONGO_URI=...`
2. `config.ornek.json` dosyasını `config.json` olarak kopyala; `prefix`, `ownerIds` (kendi ID'n) ve `oy.temel` (vote ödülü) değerlerini düzenle.
3. Host `npm install` yapar, `npm start` ile başlar (Node 18+).

Eski sürümden güncelliyorsan: botu durdur, dosyaları üzerine yaz, `.env`, `config.json` ve `data/` klasörünü silme.

## Yenilikler (v3)
- **Market**: `C!market` kategori menüsü; her ürünün numarası var. `C!satın-al <numara>` (gül/tüy için `C!satın-al 6 @kişi not`). `C!kazmalar` envanterini gösterir.
- **Oyunlar**: `bj`, `rulet`, `tkm` (+ mevcut `crash`, `xox`).
- **Vote** (`C!vote`, 12 saatte bir, seri bonusu) ve **Promo** (`C!promo <kod>`; sahip: `promo-olustur`, `promo-liste`, `promo-sil`).
- **Botlist + Sertifika**: `C!botlist-kur`, `C!sertifika-kur`, `C!bot-test-kanal #kanal`.
- **Eğlence**: `oksa`, `öp`, `sarıl`, `tokat`, `yumruk-at` embedsiz, GIF'li mesaj atar (canvas yok).
- **Diller**: sadece Türkçe ve English (`C!dil`).
- **Yedek sistemi kaldırıldı**, MongoDB kayıtları sadeleştirildi.

## Yeni komutlar
- **Oyunlar**: `adam-asmaca`, `sayi-tahmin`, `hizli-yaz` (kazanana küçük coin ödülü).
- **Çekiliş**: `C!cekilis 1h 2 ödül` (butonlu, bot yeniden başlasa da devam eder; Sunucuyu Yönet yetkisi).
- **Genel**: `oylama`, `avatar`, `sunucu-bilgi`, `afk`.

## Klasör yapısı
- `commands/` komutlar (kategori klasörleri), `events/` olaylar, `models/` MongoDB şemaları
- `utils/core` (alias, yardımcılar, stil, emojiler), `utils/ekonomi`, `utils/oyun`, `utils/botlist`, `utils/moderasyon`
- `utils/dil/locales/*.js` tüm Türkçe/English metinler (yeni dosya eklersen otomatik birleşir)

## Ayarlanacak dosyalar
- `utils/core/emojiler.js`: oyun/market emojileri, kart emojileri, market görseli
- `utils/botlist/sertifika.js`, `utils/botlist/botlistMesaj.js`: sertifika/botlist emojileri ve görselleri (boş bırakıldı)
- `utils/core/stil.js`: `STIL='kalin'` veya `'baslik'` (başlık stili)

## Notlar
- GIF'ler nekos.best / waifu.pics'ten alınır; hosting dışarıya HTTPS çıkışına izin vermeli. Alamazsa komut sadece yazıyla cevap verir.
- `vote` gerçek oy doğrulaması yapmaz; butonla ödül alınır, 12 saat bekleme vardır.
- Sohbet XP'si artık sadece hesabı olan kullanıcılara yazılır (veritabanı tasarrufu).
- Atlas'ta eski `yedeks` ve `seviyes` koleksiyonlarını elle silebilirsin.
