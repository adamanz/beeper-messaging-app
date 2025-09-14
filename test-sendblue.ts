import Sendblue from 'sendblue';
import * as dotenv from 'dotenv';

dotenv.config();

async function test() {
  const client = new Sendblue({
    apiKey: process.env.SENDBLUE_API_KEY!,
    apiSecret: process.env.SENDBLUE_API_SECRET!
  });

  // Check messages methods
  console.log('Messages methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(client.messages)));
  
  // Try sending a test message
  try {
    const response = await client.messages.send({
      to: '+16173869664',
      body: 'Test message from SendBlue API'
    });
    console.log('Message sent:', response);
  } catch (error) {
    console.error('Error:', error);
  }
}

test();