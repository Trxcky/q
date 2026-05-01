const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { joinVoiceChannel } = require('@discordjs/voice');
const fs = require('fs');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildVoiceStates
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction, Partials.User]
});

// Veri depolama alanları
client.commands = new Collection();
client.db = new Map(); // Railway geçici veri saklama
client.afkData = new Map();
const spamMap = new Map();

// 1. Komut Yükleyici (komutlar klasöründeki her şeyi okur)
const commandFiles = fs.readdirSync('./komutlar').filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
    const command = require(`./komutlar/${file}`);
    client.commands.set(command.name, command);
}

// 2. Ana Mesaj Olayları
client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;

    const msg = message.content.toLowerCase();

    // --- SELAMLAŞMA SİSTEMİ ---
    if (msg === 'sa' || msg === 'selamun aleyküm') {
        message.reply('Aleyküm Selam, hoş geldin!');
    }

    // --- LİNK ENGEL SİSTEMİ ---
    if (client.db.get(`linkengel_${message.guild.id}`)) {
        if (msg.includes('discord.gg/') || msg.includes('http')) {
            if (!message.member.permissions.has('ManageMessages')) {
                await message.delete().catch(() => {});
                return message.channel.send(`🚫 <@${message.author.id}>, bu sunucuda reklam yapmak yasaktır!`);
            }
        }
    }

    // --- SPAM KORUMA SİSTEMİ ---
    if (client.db.get(`spamkoruma_${message.guild.id}`)) {
        if (!message.member.permissions.has('ManageMessages')) {
            const now = Date.now();
            const userData = spamMap.get(message.author.id) || { count: 0, lastMessage: now };
            
            if (now - userData.lastMessage < 3000) userData.count++;
            else userData.count = 1;
            
            userData.lastMessage = now;
            spamMap.set(message.author.id, userData);

            if (userData.count >= 5) {
                await message.channel.bulkDelete(5).catch(() => {});
                message.channel.send(`⚠️ <@${message.author.id}>, çok hızlı mesaj atıyorsun! Sakin ol.`);
                userData.count = 0;
            }
        }
    }

    // --- AFK SİSTEMİ ---
    if (client.afkData.has(message.author.id)) {
        client.afkData.delete(message.author.id);
        message.reply("Tekrar hoş geldin! AFK modundan çıkarıldın.").then(m => setTimeout(() => m.delete(), 5000));
    }

    message.mentions.users.forEach(user => {
        const data = client.afkData.get(user.id);
        if (data) {
            const sure = Math.floor((Date.now() - data.timestamp) / 60000);
            message.reply(`Etiketlediğin kişi AFK! \n**Sebep:** ${data.sebep} \n**Süre:** ${sure} dakikadır.`);
        }
    });

    // --- KOMUT ÇALIŞTIRICI ---
    const prefix = "!"; 
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    const command = client.commands.get(commandName);

    if (command) {
        try {
            await command.execute(message, args, client);
        } catch (error) {
            console.error(error);
            message.reply('Komut çalıştırılırken bir hata oluştu!');
        }
    }
});

// 3. ÜYE GİRİŞ OLAYLARI (Otorol & Hoş Geldin)
client.on('guildMemberAdd', async member => {
    // Otorol
    const rolID = client.db.get(`otorol_${member.guild.id}`);
    if (rolID) {
        const rol = member.guild.roles.cache.get(rolID);
        if (rol) await member.roles.add(rol).catch(() => {});
    }

    // Hoş Geldin Mesajı
    const hgKanalID = client.db.get(`hgkanali_${member.guild.id}`);
    if (hgKanalID) {
        const hgKanali = member.guild.channels.cache.get(hgKanalID);
        if (hgKanali) {
            hgKanali.send(`Hoş geldin ${member}! Sunucumuza hoş geldin, durumuna **/zulum** yazarak yetkili olabilirsin. ✨`);
        }
    }
});

// 4. DURUM-ROL SİSTEMİ (Zulum Rol)
client.on('presenceUpdate', async (oldPresence, newPresence) => {
    if (!newPresence || !newPresence.guild) return;
    
    const config = client.db.get(`zulumrol_${newPresence.guild.id}`);
    if (!config) return;

    const member = newPresence.member;
    const hasStatus = newPresence.activities.some(act => 
        act.state && act.state.includes(config.yazi)
    );

    const rol = newPresence.guild.roles.cache.get(config.rolID);
    if (!rol) return;

    if (hasStatus) {
        if (!member.roles.cache.has(rol.id)) await member.roles.add(rol).catch(() => {});
    } else {
        if (member.roles.cache.has(rol.id)) await member.roles.remove(rol).catch(() => {});
    }
});

// BOTU BAŞLAT
client.once('ready', () => {
    console.log(`Bot aktif: ${client.user.tag}`);
});

client.login(process.env.TOKEN);