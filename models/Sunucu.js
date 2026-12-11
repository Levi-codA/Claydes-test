const mongoose = require('mongoose');

const sunucuSchema = new mongoose.Schema({
    guildId: { type: String, required: true, unique: true },

    // null = config.json'daki prefix kullanılır. (Eskiden varsayılan 'C' idi; bu yüzden ilk kayıt
    // oluşunca prefix habersizce değişiyordu. Mevcut kayıtlar etkilenmez.)
    prefix: { type: String, default: null },

    // Sunucu dili: tr / en / es / pt (null = Türkçe)
    dil: { type: String, default: null },

    otoRoller: { type: [String], default: [] },
    otoRolLogKanalId: { type: String, default: null },

    logKanalId: { type: String, default: null },
    hayaletPingKanalId: { type: String, default: null },

    autoResponses: [
        {
            trigger: { type: String, required: true },
            response: { type: String, required: true }
        }
    ],

    botlist: {
        basvuruKanalId: { type: String, default: null },
        yetkiliKanalId: { type: String, default: null },
        gelistiriciRolId: { type: String, default: null },
        botlarRolId: { type: String, default: null },
        aktifMi: { type: Boolean, default: true }
    }
}, { timestamps: true });

module.exports = mongoose.model('Sunucu', sunucuSchema);
