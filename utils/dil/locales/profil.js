// Profil, popülerlik, market, vote ve crash için ek çeviriler. [Türkçe, English]
const P = {
  pf_title: ['Unvan', 'Title'],
  pop_u_0: ['Yeni Yüz', 'Newcomer'],
  pop_u_1: ['Tanınan', 'Known'],
  pop_u_2: ['Sevilen', 'Beloved'],
  pop_u_3: ['Yıldız', 'Star'],
  pop_u_4: ['Efsane', 'Legend'],
  pop_usage: ['{p}satın-al <numara> @kişi [not]', '{p}satın-al <number> @user [note]'],
  pop_sent: ['{gonderen} → {hedef}\n**+{puan}** popülerlik!', '{gonderen} → {hedef}\n**+{puan}** popularity!'],
  pop_your_count: ['Gönderdiğin', 'You have sent'],
  pop_global: ['Toplam {n} {ad} gönderildi', '{n} {ad} sent in total'],
  mk_buy_ph: ['Satın almak istediğin kazmayı seç...', 'Pick a pickaxe to buy...'],
  vote_off: ['⚠️ Oy doğrulaması henüz ayarlanmadığı için oy ödülü kapalı.', '⚠️ Vote rewards are off until vote verification is set up.'],
  vote_how: ['Önce oy ver, sonra **Ödülü Al** butonuna bas.', 'Vote first, then press **Claim Reward**.'],
  vote_claim: ['Ödülü Al', 'Claim Reward'],
  vote_page: ['Oy Ver', 'Vote'],
  vote_not_voted: ['❌ Henüz oy vermemişsin.', "❌ You haven't voted yet."],
  vote_check_fail: ['⚠️ Oyun şu an kontrol edilemiyor, biraz sonra tekrar dene.', "⚠️ Your vote can't be checked right now, try again later."],
  cr_waiting: ['BEKLENİYOR', 'WAITING'],
  cr_flying: ['UÇUYOR', 'FLYING'],
  cr_crashed: ['PATLADI', 'CRASHED'],
};

const tr = {};
const en = {};
for (const [anahtar, [t, e]] of Object.entries(P)) { tr[anahtar] = t; en[anahtar] = e; }
module.exports = { tr, en };
