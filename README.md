# Discord Message Counter Bot

A Discord bot that counts the number of messages you've sent on each server.

## Features

- 📊 Automatically counts messages sent by you (or all users) across all Discord servers
- 💾 Persists message counts to a JSON file
- 📈 View statistics with `!stats` or `!count` command
- 🔄 Real-time counting as you send messages

## Prerequisites

- Node.js (v16.9.0 or higher)
- A Discord Bot Token
- Discord Developer Mode enabled (optional, for User ID)

## Setup Instructions

### 1. Create a Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section
4. Click "Add Bot" and confirm
5. Under "Token", click "Reset Token" or "Copy" to get your bot token
6. Enable the following Privileged Gateway Intents:
   - ✅ MESSAGE CONTENT INTENT (required to read message content)
7. Save changes

### 2. Invite Bot to Your Servers

1. Go to the "OAuth2" > "URL Generator" section
2. Select scopes:
   - ✅ `bot`
3. Select bot permissions:
   - ✅ Read Messages/View Channels
   - ✅ Send Messages
   - ✅ Read Message History
4. Copy the generated URL and open it in your browser
5. Select the servers you want to add the bot to

### 3. Get Your User ID (Optional but Recommended)

1. Enable Developer Mode in Discord:
   - User Settings → Advanced → Developer Mode
2. Right-click on your profile
3. Click "Copy User ID"
4. You'll use this in the `.env` file

### 4. Install Dependencies

```bash
npm install
```

### 5. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```
   (On Linux/Mac: `cp .env.example .env`)

2. Edit `.env` and add your values:
   ```
   DISCORD_TOKEN=your_bot_token_here
   USER_ID=your_user_id_here
   ```

   - `DISCORD_TOKEN`: Your bot token from step 1
   - `USER_ID`: Your Discord user ID from step 3 (optional - if not set, counts all non-bot messages)

### 6. Run the Bot

```bash
npm start
```

Or for development:
```bash
node index.js
```

## Usage

### Automatic Counting

The bot automatically counts messages as you send them. No action needed!

### View Statistics

In any Discord server where the bot is present, type:
- `!stats` or `!count`

The bot will reply with a list of all servers and your message counts.

### Reset Counts (Optional)

If you want to reset all counts (only works if USER_ID is set to your ID):
```
!reset
```

## Data Storage

Message counts are stored in `messageCounts.json` in the project directory. The file structure:

```json
{
  "guild_id_1": {
    "name": "Server Name",
    "count": 150,
    "lastUpdated": "2024-01-15T10:30:00.000Z"
  }
}
```

## Troubleshooting

### Bot doesn't respond to commands
- Make sure the bot has "Read Message History" permission
- Check that MESSAGE CONTENT INTENT is enabled in Discord Developer Portal

### Bot doesn't count messages
- Verify the bot is in the server
- Check that MESSAGE CONTENT INTENT is enabled
- If USER_ID is set, make sure it matches your Discord user ID

### Bot goes offline
- Check your internet connection
- Verify the bot token is correct
- Check the console for error messages

## Security Notes

- ⚠️ **Never share your bot token** - keep it in `.env` and never commit it to git
- The `.env` file is already in `.gitignore` for your protection
- Keep `messageCounts.json` private if it contains sensitive information

## License

MIT

