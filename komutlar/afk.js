const fs = require('fs');

module.exports = {
    name: 'afk',
    execute(message, args) {
        const sebep = args.join(' ') || 'Sebep belirtilmedi';
        // Verileri saklamak için basit bir JSON mantığı (uyarilar.json gibi düşünebilirsin)
        let afkData = {};
        if (fs.existsSync('./afk.json')) {
            afkData = JSON.parse(fs.readFileSync('./afk.json'));
        }

        afkData[message.author.id] = {
            sebep: sebep,
            timestamp: Date.now()
        };

        fs.writeFileSync('./afk.json', JSON.stringify(afkData, null, 2));
        message.reply(`Başarıyla AFK moduna girdin. Sebep: **${sebep}**`);
    },
};