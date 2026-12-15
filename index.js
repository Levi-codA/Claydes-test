// Host başlangıç dosyası: all-in-onee giriş dosyasını (arvis.js) çalıştırır.
// Docker'da çökme sonrası eski PID dosyası yeni süreçle karışıyor ("Bot zaten çalışıyor"), o yüzden önce temizlenir.
const fs = require("fs");
const path = require("path");
for (const f of ["pid.txt", "pid.txt.starting"]) {
  try { fs.unlinkSync(path.join(__dirname, "Settings", f)); } catch { /* yok */ }
}
require("./arvis.js");
