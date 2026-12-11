# Claydes Bot – Düzeltilmiş Sürüm

## Nasıl kurulur
1. Panelden botu **durdur**.
2. Eski `commands`, `events`, `models` klasörlerini ve `index.js`, `package.json` dosyalarını sil (istersen önce yedek al).
3. Bu zip'teki her şeyi aynı yere yükle.
4. `data` klasörüne dokunma (kapattığın komutlar orada). **Token ve Mongo adresi `.env` dosyasında** (`BOT_TOKEN=...` ve `MONGO_URI=...`), `config.json` içinde sadece `{ "prefix": "C!" }` kalır.
5. Botu başlat. (`npm install` otomatik çalışır; `canvas` ve `dotenv` artık gerekmiyor.)

## Düzeltilen hatalar
**Çökme / çift çalışma**
- Botlist butonları iki ayrı dosyada birden işleniyordu (`basvuru-sistemi.js` + `interactionCreate.js`), ikinci işleyici "zaten yanıtlandı" hatası verip botu çökertebilirdi. `basvuru-sistemi.js` kaldırıldı.
- Hata yakalama eklendi: beklenmedik bir hata artık botu kapatmıyor, konsola yazılıyor.
- Boş olan `log-ayarla.js` yüzünden log sistemi hiç açılamıyordu. Komut yazıldı; log olayları artık gerçekten çalışıyor.

**Güvenlik**
- Komut adı dosya yoluna çevriliyordu; `C!../../index` gibi bir mesajla bot dosyaları çalıştırılabiliyordu. Komutlar artık açılışta yüklenen listeden seçiliyor.
- Oto rol panelindeki butonlara **herkes** basabiliyordu (oto rolleri silme / rol ekleme). Artık sadece Yönetici.
- `ban`/`kick`: rolü senden yüksek veya eşit birini banlayamaz/atamazsın; kendini ve botu banlayamazsın.

**Yanlış çalışan komutlar**
- `kilit-aç` takma adı kanalı açmak yerine **kilitliyordu**. Düzeltildi.
- `ban`/`kick` hata verse bile "banlandı" mesajı atıyordu; DM de banlandıktan sonra gönderildiği için ulaşmıyordu. Düzeltildi.
- Oto rol paneli, rol seçtikten sonra yanlış bileşenleri (seçim menüsünü) tekrar gönderiyordu. Düzeltildi.
- Oto rol verilemese bile logda "başarıyla verildi" yazıyordu. Artık verilemeyenler ayrıca belirtiliyor.
- Emoji ile rol menüleri bot yeniden başlayınca çalışmıyordu (partials eksikti). Düzeltildi.
- Sayı oyunu "12abc" yazısını sayı sayıyordu; kelime oyunu çok kelimeli mesajları kabul ediyordu. Düzeltildi. Aynı anda gelen mesajlar çakışmasın diye sıraya alındı.
- Uzun mesaj ya da ``` içeren mesajlar log embed'ini bozuyordu. Düzeltildi.
- `rol-kur` sihirbazındaki bozuk başlıklar ("Kanal. Adım") düzeltildi; 5'ten fazla rol (25'e kadar) destekleniyor; botun veremeyeceği roller baştan uyarılıyor.
- `botlist-kur`'da çalışmayan "geç yazın" ibaresi kaldırıldı; ayarlar kaydedilmeden "tamamlandı" yazmıyor.
- Botlist başvurusunda Bot ID doğrulaması, aynı bot için çift başvuru engeli; aynı bot artık farklı sunucularda ayrı başvurabilir.
- Komutlarda sabit yazılmış `C!` yerine sunucunun gerçek prefixi gösteriliyor.
- DM'den gelen komutlar çökme yerine yok sayılıyor.

**Oyunlar (sayı saymaca / kelime türetmece)**
- Hatalı mesajlar artık siliniyor ve 5 saniye görünen bir uyarı geliyor: "Yanlış sayı! Sıradaki sayı N", "Sıra sende değil!", "Kelime X harfiyle başlamalı!", "Daha önce kullanıldı!".
- Kelime türetmecede kelimeler **TDK sözlüğünden** kontrol ediliyor ("TDK sözlüğünde bulunamadı!"), tek harfli kelime kabul edilmiyor. TDK'ya ulaşılamazsa oyun durmasın diye kelime kabul edilir.
- Yanlış sayı artık oyunu 1'e sıfırlamıyor, sadece silinip uyarılıyor. Sayı olmayan mesajlar da siliniyor (Mesajları Yönet yetkisi olanlar sohbet edebilir).
- Mesaj silinemiyorsa bot kanala "Mesajları Yönet yetkisi ver" uyarısı bırakıyor.

**Eksik özellikler eklendi**
- `log-ayarla #kanal` / `kapat`
- `hayalet-ping kapat`
- `otomesaj liste` ve `otomesaj sil <kelime>`
- `prefix-değiştir sıfırla`
- Yardım menüsüne `oyunlar`, `log-ayarla`, `rol-kur` eklendi; olmayan `rank` komutu kaldırıldı.

## Bilmen gerekenler
- **Prefix:** Sunucu kayıtlarında eskiden otomatik `C` yazıldığı için bazı sunucularda `C` (ör. `Cyardim`) geçerli olabilir. Yeni kayıtlar artık `config.json`'daki `C!` prefixini kullanıyor. İstediğin sunucuda `Cprefix-değiştir sıfırla` yazarak `C!`'ye dönebilirsin.
- **`rank` komutu** hiç yazılmamıştı (`Seviye` modeli var ama komut/XP sistemi yok). Yazmamı istersen söyle.
- Bu güncelleme sahte Discord nesneleriyle test edildi (komut çözümleme, güvenlik, oyunlar, embed doğrulama). Gerçek Micup/MongoDB bağlantısıyla çalıştıramadım, o yüzden ilk açılışta konsolu kontrol et.


---

# v2.0 – Yeni özellikler (ekran görüntülerinden eklenenler)

## Ekonomi (Wumpus tarzı)
`hesap-bilgi` (hesap, profil) · `param` (bakiye) · `günlük` · `para-gönder @kişi miktar [not]` · `maden-kaz` · `kazmalar` · `kazma-al <no>` ·
`populerlik` (market) · `gül-gönder` (10K → +100) · `tüy-gönder` (50K → +600) · `rütbeler` · `rütbe-bilgi <1-6>` · `ülke` · `burç` · `rank` · `liderlik` · `premium` · `premium-ver`
- **Seviye ve rütbe:** Sohbet etmek (dakikada bir 5-12 XP) ve madencilik XP kazandırır. Seviye atlayınca "Seviye Atladın!", rütbe atlayınca "Rütbe" bildirimi gelir. Ödüller: seviye × 2.000 coin, rütbe seviyesi × 5.000 coin (5. seviye = 10.000 + 25.000).
- **Rütbeler:** 1 Kullanıcısı · 5 Girişkeni · 10 Çaylağı · 15 Ustası · 20 Profesörü · 25 Fatihi.
- **Madencilik:** 5 kazma (Tahta → Kromatik). Kullanım hakkı bitince "Hay aksi!, kazman kırıldı!" mesajı gelir.
- Miktar yazarken `5k`, `2m`, `10.000`, `hepsi` kullanılabilir.
- Komutlarda Türkçe karakter şart değil: `rutbeler` = `rütbeler`, `gul-gonder` = `gül-gönder`.

## Eğlence
`yumruk-at` · `öp` · `sarıl` · `tokat` · `okşa` (nekos.best anime GIF'leri) · `crash` · `xox` (takma ad: `sos`)
- **Crash:** Çarpan 1.00x'ten yükselir (en fazla 20x), patlamadan önce **Çek** butonuna basan bahis × çarpan kazanır. `crash 500 2.5` = 2.5x'te otomatik çek. Lobi 20 sn, sonuçta grafik görseli.
- **XOX:** Her oyuncunun en fazla 4 işareti olur, 5.yi koyunca en eski silinir. `xox @rakip 1000` (bahis isteğe bağlı), kazanan tüm potu alır.

## Genel / Sunucu
- `davet`: 8 Perm ve 0 Perm bağlantıları.
- `dil`: Sunucu dili (Türkçe, English, Español, Português). Çevrilen kısımlar: ekonomi ana mesajları, hareket komutları, davet, prefix bilgisi, dil menüsü. Diğer mesajlar Türkçe kalır.
- `yedek oluştur / liste / bilgi / yükle / sil`: Rolleri, kategorileri ve kanalları izinleriyle yedekler. **Public / Private** butonlarıyla herkese açık ya da gizli yapılır. Yükleme **ekleme modundadır**, mevcut hiçbir şeyi silmez.
- Bota sadece @etiket atılınca "Prefixim: ... / Komutlarımı görmek için ..." cevabı verir.
- Komutlar arası 1 sn spam koruması.

## Ayarlar (config.json)
```json
{
  "prefix": "C!",
  "ownerIds": ["SENİN_KULLANICI_IDN"],
  "premium": {
    "link": "https://satin-alma-sayfan",
    "planlar": [{ "ad": "1 Aylık Üyelik", "fiyat": "15 TL" }]
  }
}
```
`ownerIds`: `premium-ver` komutu için gerekli. `premium` bölümü isteğe bağlıdır (örnek: `config.ornek.json`).

## Düzeltilen
- Aynı anda birden çok seviye atlanınca sadece son rütbenin ödülü veriliyordu, artık atlanan her rütbenin ödülü verilir.
