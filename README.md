Milpitas Hacks Discord Bot
A Discord bot that automatically sends a welcome message to ALL members when added to a server.
Setup Instructions

1. Install Dependencies
   bashnpm install
2. Configure Bot Token

Copy .env.example to .env:

bash cp .env.example .env

Open .env and replace your_bot_token_here with your actual bot token from Discord Developer Portal

3. Customize Your Message
   IMPORTANT: Before running the bot, edit bot.js and change the WELCOME_MESSAGE at the top of the file to your custom message:
   javascriptconst WELCOME_MESSAGE = `
   🎉 **Your custom message here!**

This is what everyone will receive when you add the bot to the server.
`; 4. Run the Bot
bashnpm start
You should see: ✅ Bot is ready! Logged in as [Your Bot Name] 5. Add Bot to Server
Use your invite link (from Discord Developer Portal) to add the bot to any server.
The moment the bot joins, it will automatically:

Fetch all members
Send your custom message to everyone via DM
Show progress in the console

How It Works
You add bot to server
↓
Bot detects it joined (guildCreate event)
↓
Bot fetches all server members
↓
Bot loops through each member and sends DM
↓
Console shows success/failure for each person
↓
Done!
Important Notes
⚠️ One-Time Only: The bot sends messages ONCE when it joins. If you want to send again, you need to remove and re-add the bot.
⚠️ Rate Limiting: The bot waits 1 second between each message to avoid Discord's rate limits. For large servers (100+ members), this will take a few minutes.
⚠️ Privacy Settings: Some users have DMs disabled. The bot will skip these users and log them in the console.
⚠️ Discord ToS: Mass DMing can be considered spam if abused. Only use this for legitimate hackathon announcements with your community's consent.
⚠️ Keep Bot Running: The bot must be running (terminal open with npm start) when you add it to the server. If it's offline, it won't send messages.
Console Output Example
✅ Bot is ready! Logged in as Milpitas Hacks Bot#1234

🎉 Bot was added to a new server: Milpitas Hacks (150 members)
📨 Starting to send messages to all members in Milpitas Hacks...
✅ Sent message to User1#1234
✅ Sent message to User2#5678
❌ Failed to send message to User3#9012: Cannot send messages to this user
✅ Sent message to User4#3456
...

📊 SUMMARY for Milpitas Hacks:
✅ Successful: 142
❌ Failed: 8

✅ Finished sending all messages!
Troubleshooting
Bot doesn't see members:

Make sure "Server Members Intent" is enabled in Discord Developer Portal under Bot settings

Messages not sending:

Check that the bot has proper permissions
Verify your bot token is correct in .env
Make sure the bot is RUNNING (npm start) before you add it to the server

Want to send messages again:

Remove the bot from the server (right-click bot → Kick)
Re-add it using the invite link
Messages will be sent again to everyone
