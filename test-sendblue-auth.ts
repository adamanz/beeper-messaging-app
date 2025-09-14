import * as dotenv from 'dotenv';
dotenv.config();

async function testAuth() {
  const apiKey = process.env.SENDBLUE_API_KEY;
  const apiSecret = process.env.SENDBLUE_API_SECRET;
  
  console.log('Testing SendBlue API Authentication...');
  console.log('API Key:', apiKey);
  console.log('API Secret (first 10 chars):', apiSecret?.substring(0, 10) + '...');
  
  // Test with direct API call
  try {
    const response = await fetch('https://api.sendblue.co/api/send-message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'sb-api-key': apiKey!,
        'sb-api-secret': apiSecret!
      },
      body: JSON.stringify({
        number: '+16173869664',
        content: 'Test message from SendBlue API',
        from_number: '+16562524906',
        send_style: 'invisible'
      })
    });
    
    console.log('Response status:', response.status);
    const text = await response.text();
    console.log('Response text:', text);
    
    if (response.headers.get('content-type')?.includes('application/json')) {
      const data = JSON.parse(text);
      console.log('Response data:', data);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testAuth();