const { AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('canvas');

module.exports = {
    name: 'ship',
    async execute(message, args) {
        const user1 = message.author;
        const user2 = message.mentions.users.first();

        if (!user2) return message.reply('Lütfen aşkını ölçmek istediğin birini etiketle!');
        if (user1.id === user2.id) return message.reply('Kendinle mi ship yapacaksın? Biraz sosyalleş!');

        const canvas = createCanvas(700, 250);
        const ctx = canvas.getContext('2d');

        // Arka plan (Koyu bir tema)
        ctx.fillStyle = '#2c2f33';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Profil fotoğraflarını yükle
        const avatar1 = await loadImage(user1.displayAvatarURL({ extension: 'png', size: 256 }));
        const avatar2 = await loadImage(user2.displayAvatarURL({ extension: 'png', size: 256 }));

        // Fotoğrafları çiz (Yuvarlak değil, şık kare/oval)
        ctx.drawImage(avatar1, 50, 25, 200, 200);
        ctx.drawImage(avatar2, 450, 25, 200, 200);

        // Aşk yüzdesi ve çubuk
        const askYuzdesi = Math.floor(Math.random() * 101);
        let kalpEmoji = askYuzdesi > 50 ? '❤️' : '💔';

        // Çubuk tasarımı
        ctx.fillStyle = '#444';
        ctx.fillRect(260, 110, 180, 30); // Boş çubuk
        ctx.fillStyle = askYuzdesi > 50 ? '#ff0000' : '#555';
        ctx.fillRect(260, 110, (180 * askYuzdesi) / 100, 30); // Dolu çubuk

        // Yazılar (Nickler)
        ctx.font = '24px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(user1.username, 150, 240);
        ctx.fillText(user2.username, 550, 240);
        
        // Yüzde Yazısı
        ctx.font = '30px sans-serif';
        ctx.fillText(`%${askYuzdesi} ${kalpEmoji}`, 350, 100);

        const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'ship.png' });
        message.reply({ content: `💞 **${user1.username}** ve **${user2.username}** arasındaki aşk ölçüldü!`, files: [attachment] });
    },
};