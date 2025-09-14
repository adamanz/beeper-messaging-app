import Sendblue from 'sendblue';
import * as dotenv from 'dotenv';

dotenv.config();

interface SendBlueMessageOptions {
  to: string;
  message: string;
  mediaUrl?: string;
  statusCallback?: string;
}

class SendBlueMessenger {
  private client: any;

  constructor() {
    const apiKey = process.env.SENDBLUE_API_KEY;
    const apiSecret = process.env.SENDBLUE_API_SECRET;
    
    if (!apiKey || !apiSecret) {
      throw new Error('SENDBLUE_API_KEY and SENDBLUE_API_SECRET must be set in .env file');
    }

    this.client = new Sendblue({ 
      apiKey: apiKey,
      apiSecret: apiSecret 
    });
  }

  async sendMessage(options: SendBlueMessageOptions) {
    try {
      console.log(`Sending message to ${options.to}...`);
      
      const response = await this.client.messages.send({
        number: options.to,
        content: options.message,
        from_number: process.env.SENDBLUE_FROM_NUMBER || '+16562524906', // Your number
        media_url: options.mediaUrl,
        status_callback: options.statusCallback
      });

      console.log('Message sent successfully!');
      console.log('Response:', response);
      return response;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async sendGroupMessage(options: { numbers: string[], message: string, mediaUrl?: string }) {
    try {
      console.log(`Sending group message to ${options.numbers.length} recipients...`);
      
      const response = await this.client.groups.send({
        to: options.numbers,
        body: options.message,
        media_url: options.mediaUrl
      });

      console.log('Group message sent successfully!');
      console.log('Response:', response);
      return response;
    } catch (error) {
      console.error('Error sending group message:', error);
      throw error;
    }
  }

  async getMessageStatus(messageId: string) {
    try {
      const response = await this.client.messages.getStatus(messageId);
      console.log('Message status:', response);
      return response;
    } catch (error) {
      console.error('Error getting message status:', error);
      throw error;
    }
  }

  async typingIndicator(phoneNumber: string) {
    try {
      await this.client.typingIndicators.send({
        to: phoneNumber
      });
      console.log('Typing indicator sent');
    } catch (error) {
      console.error('Error sending typing indicator:', error);
      throw error;
    }
  }

  async getContactInfo(phoneNumber: string) {
    try {
      const response = await this.client.lookups.send({
        to: phoneNumber
      });
      console.log('Contact info:', response);
      return response;
    } catch (error) {
      console.error('Error getting contact info:', error);
      throw error;
    }
  }
}

async function main() {
  const messenger = new SendBlueMessenger();
  
  const args = process.argv.slice(2);
  const command = args[0];

  try {
    switch (command) {
      case 'send':
        if (args.length < 3) {
          console.log('Usage: npm run sendblue:send <phoneNumber> <message>');
          console.log('Example: npm run sendblue:send "+14155552345" "Hello from SendBlue!"');
          process.exit(1);
        }
        await messenger.sendMessage({
          to: args[1],
          message: args.slice(2).join(' ')
        });
        break;

      case 'group':
        if (args.length < 3) {
          console.log('Usage: npm run sendblue:group <numbers> <message>');
          console.log('Example: npm run sendblue:group "+14155552345,+14155556789" "Group message!"');
          process.exit(1);
        }
        const numbers = args[1].split(',');
        await messenger.sendGroupMessage({
          numbers,
          message: args.slice(2).join(' ')
        });
        break;

      case 'status':
        if (args.length < 2) {
          console.log('Usage: npm run sendblue:status <messageId>');
          process.exit(1);
        }
        await messenger.getMessageStatus(args[1]);
        break;

      case 'contact':
        if (args.length < 2) {
          console.log('Usage: npm run sendblue:contact <phoneNumber>');
          process.exit(1);
        }
        await messenger.getContactInfo(args[1]);
        break;

      case 'typing':
        if (args.length < 2) {
          console.log('Usage: npm run sendblue:typing <phoneNumber>');
          process.exit(1);
        }
        await messenger.typingIndicator(args[1]);
        break;

      default:
        console.log('SendBlue Messaging App');
        console.log('======================');
        console.log('Commands:');
        console.log('  npm run sendblue:send <number> <msg>     - Send message');
        console.log('  npm run sendblue:group <numbers> <msg>   - Send group message');
        console.log('  npm run sendblue:status <messageId>      - Get message status');
        console.log('  npm run sendblue:contact <number>        - Get contact info');
        console.log('  npm run sendblue:typing <number>         - Send typing indicator');
        console.log('');
        console.log('Make sure to set SENDBLUE_API_KEY and SENDBLUE_API_SECRET in your .env file');
    }
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}