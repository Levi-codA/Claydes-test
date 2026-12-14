// Yerel dosya veritabanı. MongoDB'nin yerine geçer; kurulum, hesap ya da bağlantı adresi gerektirmez.
// Her model data/db/<Model>.json dosyasında tutulur. Veriler bellekte durur, değişince dosyaya yazılır.
// Bot kodundaki model çağrıları (findOne, findOneAndUpdate, save ...) MongoDB'dekiyle aynı biçimdedir.
const fs = require('fs');
const path = require('path');

const KLASOR = path.join(__dirname, '..', '..', 'data', 'db');
const YAZMA_GECIKMESI_MS = 1000;
const depolar = [];
let sayac = 0;

const duzNesne = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date);
const klon = (v) => (v === undefined ? v : structuredClone(v));
const yeniId = () => `${Date.now().toString(16).padStart(12, '0')}${(sayac++ % 0xfffff).toString(16).padStart(6, '0')}${Math.random().toString(16).slice(2, 8)}`;

// ---------- Şema ----------
class Schema {
  constructor(tanim) {
    this.tanim = tanim;
    this.tekil = [];        // her biri alan listesi: [['userId'], ['botId', 'guildId']]
    this.tarihler = [];     // tarih alanlarının yolları
    this.varsayilanlar = () => this._varsayilan(tanim);
    this._tarihleriBul(tanim, []);
    for (const [alan, s] of Object.entries(tanim)) if (s && s.unique) this.tekil.push([alan]);
  }

  index(alanlar, secenek = {}) { if (secenek.unique) this.tekil.push(Object.keys(alanlar)); return this; }

  static yaprakMi(s) { return duzNesne(s) && 'type' in s && typeof s.type !== 'object' ? true : duzNesne(s) && 'type' in s && s.type === Object; }

  _varsayilan(tanim) {
    const o = {};
    for (const [alan, s] of Object.entries(tanim)) {
      if (Array.isArray(s)) o[alan] = [];
      else if (duzNesne(s) && Schema.yaprakMi(s)) {
        if ('default' in s && s.default !== undefined) o[alan] = typeof s.default === 'function' ? s.default() : klon(s.default);
      } else if (duzNesne(s)) o[alan] = this._varsayilan(s);
    }
    return o;
  }

  _tarihleriBul(tanim, onek) {
    for (const [alan, s] of Object.entries(tanim)) {
      if (s === Date || (duzNesne(s) && s.type === Date)) this.tarihler.push([...onek, alan]);
      else if (duzNesne(s) && !Schema.yaprakMi(s)) this._tarihleriBul(s, [...onek, alan]);
    }
  }
}

// ---------- Yol (a.b.c) işlemleri ----------
function degerler(nesne, yol) {
  let adaylar = [nesne];
  for (const parca of yol.split('.')) {
    const sonraki = [];
    for (const a of adaylar) {
      if (Array.isArray(a) && !/^\d+$/.test(parca)) { for (const e of a) if (e != null) sonraki.push(e[parca]); }
      else if (a != null) sonraki.push(a[parca]);
    }
    adaylar = sonraki;
  }
  return adaylar;
}

function yolaYaz(nesne, yol, deger, konum) {
  const parcalar = yol.split('.');
  let simdi = nesne;
  let gecen = '';
  for (let i = 0; i < parcalar.length - 1; i++) {
    let p = parcalar[i];
    gecen = gecen ? `${gecen}.${p}` : p;
    if (p === '$') p = String(konum[parcalar.slice(0, i).join('.')] ?? 0);
    if (simdi[p] == null || typeof simdi[p] !== 'object') simdi[p] = {};
    simdi = simdi[p];
  }
  let son = parcalar[parcalar.length - 1];
  if (son === '$') son = String(konum[parcalar.slice(0, -1).join('.')] ?? 0);
  return { ust: simdi, anahtar: son, deger };
}

function yolaOku(nesne, yol, konum = {}) {
  const parcalar = yol.split('.');
  let simdi = nesne;
  for (let i = 0; i < parcalar.length; i++) {
    if (simdi == null) return undefined;
    const p = parcalar[i] === '$' ? String(konum[parcalar.slice(0, i).join('.')] ?? 0) : parcalar[i];
    simdi = simdi[p];
  }
  return simdi;
}

// ---------- Filtre eşleştirme ----------
const sayiya = (v) => (v instanceof Date ? v.getTime() : v);
const esit = (a, b) => (a == null && b == null) || sayiya(a) === sayiya(b);

function kosul(adaylar, v) {
  if (duzNesne(v) && Object.keys(v).some((k) => k.startsWith('$'))) {
    return Object.entries(v).every(([op, hedef]) => {
      const bakilacak = adaylar.flatMap((a) => (Array.isArray(a) && op !== '$elemMatch' ? a : [a]));
      switch (op) {
        case '$gt': return bakilacak.some((a) => a != null && sayiya(a) > sayiya(hedef));
        case '$gte': return bakilacak.some((a) => a != null && sayiya(a) >= sayiya(hedef));
        case '$lt': return bakilacak.some((a) => a != null && sayiya(a) < sayiya(hedef));
        case '$lte': return bakilacak.some((a) => a != null && sayiya(a) <= sayiya(hedef));
        case '$eq': return bakilacak.some((a) => esit(a, hedef));
        case '$ne': return !bakilacak.some((a) => esit(a, hedef));
        case '$in': return bakilacak.some((a) => hedef.some((h) => esit(a, h)));
        case '$nin': return !bakilacak.some((a) => hedef.some((h) => esit(a, h)));
        case '$exists': return adaylar.some((a) => a !== undefined) === Boolean(hedef);
        case '$elemMatch': return adaylar.some((a) => Array.isArray(a) && a.some((e) => eslesir(e, hedef)));
        default: throw new Error(`[DB] Desteklenmeyen filtre: ${op}`);
      }
    });
  }
  return adaylar.some((a) => (Array.isArray(a) ? a.some((e) => esit(e, v)) : false) || esit(a, v));
}

function eslesir(doc, filtre = {}) {
  return Object.entries(filtre).every(([k, v]) => {
    if (k === '$or') return v.some((f) => eslesir(doc, f));
    if (k === '$and') return v.every((f) => eslesir(doc, f));
    return kosul(degerler(doc, k), v);
  });
}

// Filtredeki dizi eşleşmesinin sırasını bulur ("kazmalar.$.kalan" için)
function konumBul(doc, filtre = {}) {
  const konum = {};
  for (const [k, v] of Object.entries(filtre)) {
    if (k.startsWith('$')) continue;
    const [dizi, ...kalan] = k.split('.');
    const arr = doc[dizi];
    if (!Array.isArray(arr)) continue;
    if (kalan.length) konum[dizi] = arr.findIndex((e) => kosul(degerler(e, kalan.join('.')), v));
    else if (duzNesne(v) && v.$elemMatch) konum[dizi] = arr.findIndex((e) => eslesir(e, v.$elemMatch));
  }
  return konum;
}

// ---------- Güncelleme ----------
function guncelle(doc, update, konum, eklemeMi) {
  const op = Object.keys(update).some((k) => k.startsWith('$')) ? update : { $set: update };
  for (const [ad, alanlar] of Object.entries(op)) {
    if (ad === '$setOnInsert' && !eklemeMi) continue;
    for (const [yol, deger] of Object.entries(alanlar)) {
      const { ust, anahtar } = yolaYaz(doc, yol, deger, konum);
      switch (ad) {
        case '$set': case '$setOnInsert': ust[anahtar] = klon(deger); break;
        case '$unset': delete ust[anahtar]; break;
        case '$inc': ust[anahtar] = (Number(ust[anahtar]) || 0) + deger; break;
        case '$push': (ust[anahtar] = ust[anahtar] || []).push(klon(deger)); break;
        case '$addToSet': {
          const dizi = (ust[anahtar] = ust[anahtar] || []);
          if (!dizi.some((e) => esit(e, deger))) dizi.push(klon(deger));
          break;
        }
        case '$pull':
          if (Array.isArray(ust[anahtar])) ust[anahtar] = ust[anahtar].filter((e) => !(duzNesne(deger) ? eslesir(e, deger) : esit(e, deger)));
          break;
        default: throw new Error(`[DB] Desteklenmeyen güncelleme: ${ad}`);
      }
    }
  }
}

// ---------- Sorgu (await edilebilir, .sort/.limit/.select/.lean zincirlenebilir) ----------
class Sorgu {
  constructor(calistir) { this._calistir = calistir; this._sirala = null; this._sinir = 0; this._atla = 0; this._sec = null; this._lean = false; }
  sort(s) { this._sirala = s; return this; }
  limit(n) { this._sinir = n; return this; }
  skip(n) { this._atla = n; return this; }
  select(s) { this._sec = typeof s === 'string' ? s.split(/\s+/).filter(Boolean) : Object.keys(s); return this; }
  lean() { this._lean = true; return this; }
  exec() { return this.then((x) => x); }
  then(ok, hata) { return Promise.resolve().then(() => this._calistir(this)).then(ok, hata); }
  catch(hata) { return this.then(undefined, hata); }
  finally(f) { return this.then((x) => { f(); return x; }, (e) => { f(); throw e; }); }
}

function secimUygula(doc, alanlar) {
  if (!alanlar) return doc;
  const k = { _id: doc._id };
  for (const a of alanlar) if (!a.startsWith('-') && a in doc) k[a] = doc[a];
  return k;
}

function siralaListe(liste, s) {
  if (!s) return liste;
  const kurallar = Object.entries(s);
  return liste.sort((a, b) => {
    for (const [alan, yon] of kurallar) {
      const x = sayiya(yolaOku(a, alan)), y = sayiya(yolaOku(b, alan));
      if (x === y) continue;
      if (x == null) return 1 * (yon < 0 ? 1 : -1);
      if (y == null) return -1 * (yon < 0 ? 1 : -1);
      return (x < y ? -1 : 1) * (yon < 0 ? -1 : 1);
    }
    return 0;
  });
}

// ---------- Model ----------
function model(ad, schema) {
  const dosya = path.join(KLASOR, `${ad}.json`);
  const kayitlar = new Map();
  let kirli = false, zamanlayici = null;

  try {
    for (const k of JSON.parse(fs.readFileSync(dosya, 'utf8'))) {
      for (const yol of schema.tarihler) {
        const { ust, anahtar } = yolaYaz(k, yol.join('.'), null, {});
        if (typeof ust[anahtar] === 'string') ust[anahtar] = new Date(ust[anahtar]);
      }
      kayitlar.set(k._id, k);
    }
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(`[DB] ${ad} okunamadı, boş başlatılıyor:`, err.message);
  }

  const diske = () => {
    if (!kirli) return;
    kirli = false;
    try {
      fs.mkdirSync(KLASOR, { recursive: true });
      fs.writeFileSync(`${dosya}.tmp`, JSON.stringify([...kayitlar.values()]));
      fs.renameSync(`${dosya}.tmp`, dosya);
    } catch (err) { kirli = true; console.error(`[DB] ${ad} kaydedilemedi:`, err.message); }
  };
  const degisti = () => {
    kirli = true;
    if (!zamanlayici) zamanlayici = setTimeout(() => { zamanlayici = null; diske(); }, YAZMA_GECIKMESI_MS);
  };
  depolar.push(diske);

  const cakisma = (doc) => {
    for (const alanlar of schema.tekil) {
      for (const k of kayitlar.values()) {
        if (k._id !== doc._id && alanlar.every((a) => esit(k[a], doc[a]) && doc[a] != null)) {
          const e = new Error(`E11000 duplicate key (${ad}: ${alanlar.join(', ')})`);
          e.code = 11000;
          throw e;
        }
      }
    }
  };

  const belgele = (ham) => {
    const d = klon(ham);
    Object.defineProperty(d, 'save', {
      enumerable: false,
      value: async () => {
        if (!d._id) d._id = yeniId();
        cakisma(d);
        kayitlar.set(d._id, klon(d));
        degisti();
        return d;
      },
    });
    return d;
  };
  const cikti = (ham, s) => {
    if (!ham) return null;
    const secili = secimUygula(ham, s._sec);
    return s._lean ? klon(secili) : belgele(secili);
  };
  const bul = (filtre, s) => {
    let liste = [...kayitlar.values()].filter((k) => eslesir(k, filtre));
    liste = siralaListe(liste, s?._sirala || { _id: 1 });
    if (s?._atla) liste = liste.slice(s._atla);
    if (s?._sinir) liste = liste.slice(0, s._sinir);
    return liste;
  };
  const ekle = (veri) => {
    const d = { _id: yeniId(), ...schema.varsayilanlar(), ...klon(veri) };
    cakisma(d);
    kayitlar.set(d._id, d);
    degisti();
    return d;
  };

  function Model(veri = {}) {
    const d = belgele({ ...schema.varsayilanlar(), ...veri, _id: veri._id || yeniId() });
    return d; // new Model() ile döndürülen nesne kullanılır; kaydetmek için save() gerekir
  }

  Object.assign(Model, {
    find: (filtre) => new Sorgu((s) => bul(filtre, s).map((k) => cikti(k, s))),
    findOne: (filtre) => new Sorgu((s) => cikti(bul(filtre, s)[0], s)),
    exists: (filtre) => new Sorgu(() => { const k = bul(filtre)[0]; return k ? { _id: k._id } : null; }),
    countDocuments: (filtre) => new Sorgu(() => bul(filtre).length),
    create: async (veri) => (Array.isArray(veri) ? veri.map((v) => belgele(ekle(v))) : belgele(ekle(veri))),
    insertMany: async (liste) => {
      let cakisanVar = null;
      const eklenen = [];
      for (const v of liste) {
        try { eklenen.push(belgele(ekle(v))); } catch (err) { if (err.code === 11000) cakisanVar = err; else throw err; }
      }
      if (cakisanVar) throw cakisanVar;
      return eklenen;
    },
    deleteOne: (filtre) => new Sorgu(() => {
      const k = bul(filtre)[0];
      if (k) { kayitlar.delete(k._id); degisti(); }
      return { deletedCount: k ? 1 : 0 };
    }),
    deleteMany: (filtre) => new Sorgu(() => {
      const silinecek = bul(filtre);
      for (const k of silinecek) kayitlar.delete(k._id);
      if (silinecek.length) degisti();
      return { deletedCount: silinecek.length };
    }),
    findOneAndDelete: (filtre) => new Sorgu((s) => {
      const k = bul(filtre, s)[0];
      if (k) { kayitlar.delete(k._id); degisti(); }
      return cikti(k, s);
    }),
    updateOne: (filtre, update, secenek = {}) => new Sorgu(() => {
      const k = bul(filtre)[0];
      if (!k) {
        if (!secenek.upsert) return { matchedCount: 0, modifiedCount: 0, upsertedCount: 0 };
        yeniKayit(filtre, update);
        return { matchedCount: 0, modifiedCount: 0, upsertedCount: 1 };
      }
      guncelle(k, update, konumBul(k, filtre), false);
      cakisma(k);
      degisti();
      return { matchedCount: 1, modifiedCount: 1, upsertedCount: 0 };
    }),
    findOneAndUpdate: (filtre, update, secenek = {}) => new Sorgu((s) => {
      const k = bul(filtre, s)[0];
      const sonraMi = secenek.returnDocument === 'after' || secenek.new === true;
      if (!k) {
        if (!secenek.upsert) return null;
        const yeni = yeniKayit(filtre, update);
        return sonraMi ? cikti(yeni, s) : null;
      }
      const once = sonraMi ? null : klon(k);
      guncelle(k, update, konumBul(k, filtre), false);
      cakisma(k);
      degisti();
      return cikti(sonraMi ? k : once, s);
    }),
    syncIndexes: async () => {},
  });

  // upsert: filtredeki düz eşitlikler + varsayılanlar + güncelleme
  function yeniKayit(filtre, update) {
    const d = { _id: yeniId(), ...schema.varsayilanlar() };
    for (const [k, v] of Object.entries(filtre)) if (!k.startsWith('$') && !duzNesne(v)) yolaYaz(d, k, v, {}).ust[k.split('.').pop()] = v;
    guncelle(d, update, {}, true);
    cakisma(d);
    kayitlar.set(d._id, d);
    degisti();
    return d;
  }

  return Model;
}

// Bot kapanırken bekleyen değişiklikleri yaz
const hepsiniYaz = () => depolar.forEach((yaz) => yaz());
process.on('exit', hepsiniYaz);
for (const sinyal of ['SIGINT', 'SIGTERM']) process.on(sinyal, () => { hepsiniYaz(); process.exit(0); });

module.exports = { Schema, model };
