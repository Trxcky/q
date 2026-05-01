module.exports = {
    name: 'hgbb-ayar',
    execute(message, args, client) {
        if (!message.member.permissions.has('ManageGuild')) {
            return message.reply('Bu sistemi ayarlamak için **Sunucuyu Yönet** yetkin olmalı.');
        }

        const kanal = message.mentions.channels.first();

        if (!kanal) {
            return message.reply('Lütfen hoş geldin mesajlarının gideceği kanalı etiketle! Örn: `!hgbb-ayar #gelen-giden`');
        }

        client.db.set(`hgkanali_${message.guild.id}`, kanal.id);
        return message.reply(`✅ Hoş geldin kanalı <#${kanal.id}> olarak ayarlandı.`);
    },
};