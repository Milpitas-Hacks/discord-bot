require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');

// ⚠️ File to track sent messages
const TRACKING_FILE = 'sent_messages.json';

// Load tracking data from file
function loadTrackingData() {
  if (fs.existsSync(TRACKING_FILE)) {
    const data = fs.readFileSync(TRACKING_FILE, 'utf8');
    return JSON.parse(data);
  }
  return {};
}

// Save tracking data to file
function saveTrackingData(data) {
  fs.writeFileSync(TRACKING_FILE, JSON.stringify(data, null, 2));
  console.log(`💾 Tracking data saved to ${TRACKING_FILE}`);
}

// ⚠️ EDIT THIS MESSAGE - This is what gets sent to everyone
const WELCOME_MESSAGE = `
**URGENT: Fill Out Your Waiver!**

Hey! Thanks for signing up for Milpitas Hacks! 

**Your spot isn't guaranteed until you fill out the waiver!**

**Complete your waiver here:** https://docs.google.com/forms/d/e/1FAIpQLSdmXL6ad6RooHjvHnbEc25Dn1Ak4mTjlfk_ggE_23agZZ_AOA/viewform?usp=header

It only takes 2 minutes, and it's required to participate. Don't miss out!

If you have any questions, feel free to ask in the server.

See you soon! 🚀
`;

// Create a new client instance
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// When the bot is ready
client.once('ready', () => {
  console.log(`✅ Bot is ready! Logged in as ${client.user.tag}`);
  console.log(`Bot is in ${client.guilds.cache.size} server(s)`);
  
  // Load and display previous tracking data
  const trackingData = loadTrackingData();
  const totalTracked = Object.keys(trackingData).length;
  if (totalTracked > 0) {
    const successful = Object.values(trackingData).filter(u => u.status === 'success').length;
    const failed = Object.values(trackingData).filter(u => u.status === 'failed').length;
    console.log(`\n📊 Previously sent messages:`);
    console.log(`   ✅ Successful: ${successful}`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log(`   📝 Total tracked: ${totalTracked}\n`);
  }
});

// Function to send messages to all members
async function messageAllMembers(guild, retryFailed = false) {
  const trackingData = loadTrackingData();
  
  console.log(`📨 Starting to send messages to all members in ${guild.name}...`);
  if (retryFailed) {
    console.log(`🔄 Mode: Retrying FAILED users only\n`);
  }
  
  // Fetch all members
  await guild.members.fetch();
  
  let successCount = 0;
  let failCount = 0;
  let skippedCount = 0;
  const newFailedUsers = [];

  // Loop through all members
  for (const [memberId, member] of guild.members.cache) {
    // Skip bots
    if (member.user.bot) continue;

    // If retrying failed users: only send to those with failed status
    if (retryFailed) {
      if (!trackingData[memberId] || trackingData[memberId].status !== 'failed') {
        skippedCount++;
        continue;
      }
    } else {
      // Normal mode: skip if already sent successfully
      if (trackingData[memberId] && trackingData[memberId].status === 'success') {
        console.log(`⏭️  Skipped ${member.user.tag} (already received message)`);
        skippedCount++;
        continue;
      }
    }

    try {
      // Send DM to the member
      await member.send(WELCOME_MESSAGE);
      
      // Record as successful in tracking data
      trackingData[memberId] = {
        userId: memberId,
        username: member.user.tag,
        status: 'success',
        sentAt: new Date().toISOString()
      };
      
      successCount++;
      console.log(`✅ Sent message to ${member.user.tag}`);
      
      // Add a small delay to avoid rate limiting (1 second)
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      failCount++;
      newFailedUsers.push(member.user.tag);
      
      // Record as failed in tracking data
      trackingData[memberId] = {
        userId: memberId,
        username: member.user.tag,
        status: 'failed',
        error: error.message,
        lastAttempt: new Date().toISOString()
      };
      
      console.log(`❌ Failed to send message to ${member.user.tag}: ${error.message}`);
    }
  }

  // Save updated tracking data
  saveTrackingData(trackingData);

  // Log summary
  console.log(`\n📊 SUMMARY for ${guild.name}:`);
  console.log(`✅ Newly sent: ${successCount}`);
  console.log(`❌ Failed: ${failCount}`);
  console.log(`⏭️  Skipped: ${skippedCount}`);
  
  if (newFailedUsers.length > 0 && newFailedUsers.length <= 20) {
    console.log(`\nFailed users: ${newFailedUsers.join(', ')}`);
  }
  
  console.log('\n✅ Finished sending all messages!\n');
}

// When bot is added to a new server
client.on('guildCreate', async (guild) => {
  console.log(`\n🎉 Bot was added to a new server: ${guild.name} (${guild.memberCount} members)`);
  
  // Send messages to all members
  await messageAllMembers(guild);
});

// Commands for manual control
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  // Send to all (skip already successful)
  if (message.content === '!sendall') {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('❌ Admin only!');
    }
    await message.reply('📨 Starting to send messages...');
    await messageAllMembers(message.guild, false);
  }

  // Retry failed users only
  if (message.content === '!retryfailed') {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('❌ Admin only!');
    }
    await message.reply('🔄 Retrying failed users...');
    await messageAllMembers(message.guild, true);
  }

  // Show stats
  if (message.content === '!stats') {
    const trackingData = loadTrackingData();
    const successful = Object.values(trackingData).filter(u => u.status === 'success').length;
    const failed = Object.values(trackingData).filter(u => u.status === 'failed').length;
    const total = Object.keys(trackingData).length;
    
    await message.reply(`
📊 **Message Tracking Stats:**
✅ Successful: ${successful}
❌ Failed: ${failed}
📝 Total tracked: ${total}
    `);
  }

  // Help
  if (message.content === '!help') {
    await message.reply(`
**Bot Commands (Admin only):**
\`!sendall\` - Send to all members (skips those who already got it)
\`!retryfailed\` - Retry sending to users who failed
\`!stats\` - Show message tracking stats
    `);
  }
});

// Login to Discord
client.login(process.env.DISCORD_BOT_TOKEN);