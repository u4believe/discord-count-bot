const { Client, GatewayIntentBits, Events } = require('discord.js');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

// Initialize Discord client with necessary intents
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// File to store message counts
const COUNTS_FILE = path.join(__dirname, 'messageCounts.json');

// Load message counts from file
async function loadCounts() {
    try {
        const data = await fs.readFile(COUNTS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // File doesn't exist yet, return empty object
        return {};
    }
}

// Save message counts to file
async function saveCounts(counts) {
    await fs.writeFile(COUNTS_FILE, JSON.stringify(counts, null, 2), 'utf8');
}

// Increment message count for a server
async function incrementCount(guildId, guildName) {
    const counts = await loadCounts();
    
    if (!counts[guildId]) {
        counts[guildId] = {
            name: guildName,
            count: 0,
            lastUpdated: new Date().toISOString()
        };
    }
    
    counts[guildId].count++;
    counts[guildId].lastUpdated = new Date().toISOString();
    
    await saveCounts(counts);
    return counts[guildId].count;
}

// Get message counts for all servers
async function getCounts() {
    return await loadCounts();
}

// Format counts for display
function formatCounts(counts) {
    if (Object.keys(counts).length === 0) {
        return 'No messages counted yet.';
    }
    
    let output = '**Message Counts by Server:**\n\n';
    const sorted = Object.entries(counts)
        .sort((a, b) => b[1].count - a[1].count);
    
    sorted.forEach(([guildId, data]) => {
        output += `**${data.name}**\n`;
        output += `  Messages: ${data.count}\n`;
        output += `  Last Updated: ${new Date(data.lastUpdated).toLocaleString()}\n\n`;
    });
    
    return output;
}

// Bot ready event
client.once(Events.ClientReady, () => {
    console.log(`✅ Bot is ready! Logged in as ${client.user.tag}`);
    console.log(`📊 Monitoring messages across ${client.guilds.cache.size} servers`);
    
    // List all servers the bot is in
    client.guilds.cache.forEach(guild => {
        console.log(`  - ${guild.name} (ID: ${guild.id})`);
    });
    console.log(`\n💡 Try commands: !ping, !stats, !count, !permissions\n`);
});

// Message event - count messages
client.on(Events.MessageCreate, async (message) => {
    // Ignore bot messages
    if (message.author.bot) return;
    
    // Check if message is from the specified user (if USER_ID is set)
    // Otherwise, count all non-bot messages
    const userId = process.env.USER_ID;
    if (userId && message.author.id !== userId) {
        return;
    }
    
    // Only count messages in guilds (servers), not DMs
    if (!message.guild) return;
    
    const guildId = message.guild.id;
    const guildName = message.guild.name;
    
    const count = await incrementCount(guildId, guildName);
    
    // Log every 10th message for feedback
    if (count % 10 === 0) {
        console.log(`📝 ${guildName}: ${count} messages counted`);
    }
});

// Command handler for viewing stats
client.on(Events.MessageCreate, async (message) => {
    try {
        // Ignore bot messages
        if (message.author.bot) return;
        
        // Debug: Log all messages (optional - remove after debugging)
        console.log(`📨 Message received: "${message.content}" from ${message.author.tag} in ${message.guild?.name || 'DM'}`);
        
        // Simple ping command to test if bot is receiving messages
        if (message.content.toLowerCase() === '!ping') {
            console.log(`✅ Ping command detected!`);
            try {
                await message.reply('🏓 Pong! Bot is working!');
                console.log(`✅ Ping reply sent successfully`);
            } catch (error) {
                console.error('❌ Error sending ping reply:', error.message);
                console.error('Full error:', error);
            }
            return;
        }
        
        // Check if message is a command
        if (message.content.toLowerCase() === '!stats' || message.content.toLowerCase() === '!count') {
        console.log(`✅ Command detected: ${message.content} from ${message.author.tag}`);
        const counts = await getCounts();
        const formatted = formatCounts(counts);
        
        try {
            await message.reply(formatted);
            console.log(`✅ Stats sent successfully`);
        } catch (error) {
            console.error('❌ Error sending stats:', error.message);
            // If message is too long, send as DM
            try {
                await message.author.send(formatted);
                await message.react('✅');
                console.log(`✅ Stats sent via DM`);
            } catch (dmError) {
                console.error('❌ Error sending DM:', dmError.message);
            }
        }
    }
    
    // Reset command (for testing)
    if (message.content.toLowerCase() === '!reset' && message.author.id === process.env.USER_ID) {
        await saveCounts({});
        await message.reply('✅ Message counts have been reset.');
        console.log('🔄 Message counts reset by user');
    }
    
    // Check permissions command
    if (message.content.toLowerCase() === '!permissions' || message.content.toLowerCase() === '!perms') {
        if (!message.guild) {
            await message.reply('❌ This command only works in servers, not DMs.');
            return;
        }
        
        const botMember = message.guild.members.cache.get(client.user.id);
        if (!botMember) {
            await message.reply('❌ Could not find bot member in this server.');
            return;
        }
        
        const channel = message.channel;
        const permissions = channel.permissionsFor(botMember);
        
        const requiredPerms = [
            'ViewChannels',
            'SendMessages',
            'ReadMessageHistory',
            'AddReactions'
        ];
        
        let status = '**Bot Permissions in this Channel:**\n\n';
        requiredPerms.forEach(perm => {
            const hasPerm = permissions.has(perm);
            status += `${hasPerm ? '✅' : '❌'} ${perm}\n`;
        });
        
        // Check if bot can see messages
        const canView = permissions.has('ViewChannels');
        const canSend = permissions.has('SendMessages');
        const canRead = permissions.has('ReadMessageHistory');
        
        status += '\n**Status:** ';
        if (canView && canSend && canRead) {
            status += '✅ Bot has all required permissions!';
        } else {
            status += '❌ Bot is missing some permissions. Please check server/channel settings.';
        }
        
        try {
            await message.reply(status);
        } catch (error) {
            console.error('Error sending permissions check:', error);
        }
    }
    } catch (error) {
        console.error('❌ Error in message handler:', error);
        console.error('Stack:', error.stack);
    }
});

// Error handling
client.on(Events.Error, (error) => {
    console.error('Discord client error:', error);
});

process.on('unhandledRejection', (error) => {
    console.error('Unhandled promise rejection:', error);
});

// Start the bot
const token = process.env.DISCORD_TOKEN;
if (!token) {
    console.error('❌ Error: DISCORD_TOKEN is not set in .env file');
    process.exit(1);
}

client.login(token);

