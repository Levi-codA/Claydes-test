// all-in-onee "databaseFs" yerine: normal fs, ama yazarken eksik klasörleri kendisi oluşturur.
const fs = require('node:fs');
const path = require('node:path');
const mk = (f) => { try { if (typeof f === 'string') fs.mkdirSync(path.dirname(f), { recursive: true }); } catch { /* yoksay */ } };
const yaz = ['writeFileSync', 'appendFileSync', 'createWriteStream', 'renameSync', 'copyFileSync'];
const yazAsync = ['writeFile', 'appendFile', 'rename', 'copyFile'];
const sarmal = { ...fs };
for (const n of yaz) sarmal[n] = (f, ...a) => { mk(n === 'renameSync' || n === 'copyFileSync' ? a[0] : f); return fs[n](f, ...a); };
sarmal.writeFile = (f, ...a) => { mk(f); return fs.writeFile(f, ...a); };
sarmal.appendFile = (f, ...a) => { mk(f); return fs.appendFile(f, ...a); };
sarmal.promises = { ...fs.promises,
  writeFile: async (f, ...a) => { mk(f); return fs.promises.writeFile(f, ...a); },
  appendFile: async (f, ...a) => { mk(f); return fs.promises.appendFile(f, ...a); },
  rename: async (f, t) => { mk(t); return fs.promises.rename(f, t); },
  copyFile: async (f, t) => { mk(t); return fs.promises.copyFile(f, t); } };
module.exports = sarmal;
