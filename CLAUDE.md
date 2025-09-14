# Beeper Messaging App - Project Overview

## Purpose
This app enables sending messages across multiple platforms (WhatsApp, LinkedIn, Slack, etc.) through Beeper Desktop's unified API.

## Key Files
- `src/send-message.ts` - Main messaging functionality
- `.env` - Contains BEEPER_ACCESS_TOKEN (configured)
- `package.json` - Project dependencies and scripts

## Available Commands
```bash
npm run list                     # List recent chats
npm run send "Name" "Message"   # Send message to contact
npm run search "query"          # Search message history
npm run build                   # Compile TypeScript
npm run dev                     # Run in development mode
```

## API Class Methods
- `searchChats(query, type)` - Find chats by name
- `sendMessage(options)` - Send text to any chat
- `listRecentChats(limit)` - Show recent conversations
- `searchMessageHistory(query, chatID?)` - Search messages

## Requirements
- Beeper Desktop v4.1.169+ must be running
- API enabled in Settings → Developers
- Valid access token in `.env`

## Supported Platforms
WhatsApp, LinkedIn, Slack, Telegram, Signal, Discord, Google Messages, Messenger, X (Twitter), Google Chat

## Limitations
- iMessage not supported
- Local API only (localhost:23373)
- Rate limits apply for excessive messaging

## Testing
```bash
# Test connection
npm run list

# Send test message
npm run send "Test Contact" "Test message"
```