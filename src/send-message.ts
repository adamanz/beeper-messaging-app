import BeeperDesktop from '@beeper/desktop-api';
import * as dotenv from 'dotenv';

dotenv.config();

interface MessageOptions {
  chatName?: string;
  chatID?: string;
  message: string;
  platform?: string;
}

class BeeperMessenger {
  private client: BeeperDesktop;

  constructor() {
    const accessToken = process.env.BEEPER_ACCESS_TOKEN;
    if (!accessToken) {
      throw new Error('BEEPER_ACCESS_TOKEN is not set in .env file');
    }

    this.client = new BeeperDesktop({
      accessToken,
    });
  }

  async searchChats(query: string, type: 'single' | 'group' | 'channel' = 'single') {
    try {
      const response = await this.client.chats.search({
        participantQuery: query,  // Use participantQuery to search by name
        type,
        limit: 10,
      });
      return response?.body?.items || [];
    } catch (error) {
      console.error('Error searching chats:', error);
      throw error;
    }
  }

  async sendMessage(options: MessageOptions) {
    try {
      let chatID = options.chatID;

      if (!chatID && options.chatName) {
        console.log(`Searching for chat: ${options.chatName}`);
        const chats = await this.searchChats(options.chatName);
        
        if (chats.length === 0) {
          throw new Error(`No chat found with name: ${options.chatName}`);
        }

        // Use localChatID which is what the API expects
        chatID = chats[0].localChatID || chats[0].id;
        console.log(`Found chat: ${chats[0].title} (${chatID})`);
      }

      if (!chatID) {
        throw new Error('Either chatID or chatName must be provided');
      }

      console.log(`Sending message to chat ${chatID}...`);
      const result = await this.client.messages.send({
        chatID,
        text: options.message,
      });

      console.log('Message sent successfully!');
      return result;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async listRecentChats(limit: number = 10) {
    try {
      const response = await this.client.chats.search({
        limit,
      });

      // The response is wrapped in body.items
      const chatList = response?.body?.items || [];
      
      console.log(`\nRecent Chats (${chatList.length}):`);
      console.log('=====================================');
      
      chatList.forEach((chat: any, index: number) => {
        console.log(`${index + 1}. ${chat.title || chat.name || 'Unnamed'}`);
        console.log(`   ID: ${chat.localChatID || chat.id}`);
        console.log(`   Network: ${chat.network}`);
        console.log(`   Type: ${chat.type}`);
        console.log(`   Unread: ${chat.unreadCount > 0 ? `Yes (${chat.unreadCount})` : 'No'}`);
        console.log('');
      });

      return chatList;
    } catch (error) {
      console.error('Error listing chats:', error);
      throw error;
    }
  }

  async searchMessageHistory(query: string, chatID?: string) {
    try {
      const options: any = {
        query,
        limit: 20,
      };

      if (chatID) {
        options.chatIDs = [chatID];
      }

      const messages = await this.client.messages.search(options);
      
      console.log(`\nFound ${messages.data.length} messages:`);
      console.log('=====================================');
      
      messages.data.forEach((msg) => {
        console.log(`From: ${msg.sender?.displayName || 'Unknown'}`);
        console.log(`Message: ${msg.text}`);
        console.log(`Time: ${new Date(msg.timestamp).toLocaleString()}`);
        console.log('---');
      });

      return messages.data;
    } catch (error) {
      console.error('Error searching messages:', error);
      throw error;
    }
  }
}

async function main() {
  const messenger = new BeeperMessenger();

  const args = process.argv.slice(2);
  const command = args[0];

  try {
    switch (command) {
      case 'list':
        await messenger.listRecentChats(20);
        break;

      case 'send':
        if (args.length < 3) {
          console.log('Usage: npm run send <chatName|chatID> <message>');
          console.log('Example: npm run send "John Doe" "Hello from Beeper!"');
          console.log('Example: npm run send 24583 "Hello to the group!"');
          process.exit(1);
        }
        
        // Check if first arg is a number (chat ID)
        const isNumericID = /^\d+$/.test(args[1]);
        
        if (isNumericID) {
          await messenger.sendMessage({
            chatID: args[1],
            message: args.slice(2).join(' '),
          });
        } else {
          await messenger.sendMessage({
            chatName: args[1],
            message: args.slice(2).join(' '),
          });
        }
        break;

      case 'search':
        if (args.length < 2) {
          console.log('Usage: npm run search <query>');
          process.exit(1);
        }
        await messenger.searchMessageHistory(args.slice(1).join(' '));
        break;

      default:
        console.log('Beeper Messaging App');
        console.log('====================');
        console.log('Commands:');
        console.log('  npm run list              - List recent chats');
        console.log('  npm run send <name> <msg> - Send message to a chat');
        console.log('  npm run search <query>    - Search message history');
        console.log('');
        console.log('Make sure to set BEEPER_ACCESS_TOKEN in your .env file');
    }
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}