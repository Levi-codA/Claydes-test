// Kullanıcının gerçekten oy verip vermediğini botlist sitesine sorar.
// config.json -> "oy": { "dogrulamaUrl": "https://site/api/check?user={userId}", "apiAnahtari": "..." }
// Adresin { "voted": true } biçiminde cevap vermesi gerekir. Doğrulanamayan oya para verilmez.
const dogrulamaAcik = (config) => Boolean(config.oy?.dogrulamaUrl);

// true: oy verilmiş, false: verilmemiş, null: kontrol edilemedi
async function oyVerdiMi(config, userId) {
  if (!dogrulamaAcik(config)) return null;
  const kontrol = new AbortController();
  const zamanAsimi = setTimeout(() => kontrol.abort(), 2000);
  try {
    const cevap = await fetch(config.oy.dogrulamaUrl.replace('{userId}', userId), {
      signal: kontrol.signal,
      headers: config.oy.apiAnahtari ? { Authorization: config.oy.apiAnahtari } : {},
    });
    if (!cevap.ok) return null;
    const veri = await cevap.json();
    return veri?.voted === true || veri?.voted === 1;
  } catch (err) {
    console.error('[VOTE] Oy kontrol edilemedi:', err.message);
    return null;
  } finally {
    clearTimeout(zamanAsimi);
  }
}

module.exports = { dogrulamaAcik, oyVerdiMi };
