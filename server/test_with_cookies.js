// Let me test a hypothesis: maybe we need to use fetch with credentials
const https = require('https');
const axios = require('axios');

async function testWithFetchAPI() {
  console.log('Testing with fetch-like approach...\n');
  
  // Maybe the issue is axios vs fetch?
  // Try with node-fetch if available
  try {
    const fetch = require('node-fetch');
    
    console.log('Testing with node-fetch...');
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://botche.app',
        'X-Title': 'Botche Test'
      },
      body: JSON.stringify({
        model: 'google/gemini-3-pro-image-preview',
        messages: [
          {
            role: 'user',
            content: 'Generate a simple test image'
          }
        ],
        modalities: ['image', 'text'],
        max_tokens: 50
      })
    });
    
    const result = await response.json();
    console.log('Response status:', response.status);
    console.log('Response has error:', !!result.error);
    
    if (result.error) {
      console.log('Error:', result.error.message);
      console.log('Code:', result.error.code);
    } else {
      console.log('Success! Result:', JSON.stringify(result, null, 2).slice(0, 500));
    }
    
  } catch (error) {
    console.log('Fetch error:', error.message);
  }
}

async function testAlternativeAuth() {
  console.log('\n--- Testing alternative authentication methods ---\n');
  
  // Test 1: Maybe we need a different endpoint?
  const endpoints = [
    'https://openrouter.ai/api/v1/chat/completions',
    'https://api.openrouter.ai/api/v1/chat/completions'
  ];
  
  for (const endpoint of endpoints) {
    console.log(`Testing endpoint: ${endpoint}`);
    try {
      const response = await axios.post(endpoint, {
        model: 'google/gemini-3-pro-image-preview',
        messages: [
          {
            role: 'user',
            content: 'test'
          }
        ],
        modalities: ['image', 'text'],
        max_tokens: 10
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
      
      console.log(`✅ ${endpoint} worked!`);
      break;
    } catch (error) {
      console.log(`❌ ${endpoint}: ${error.response?.data?.error?.message || error.message}`);
    }
  }
  
  // Test 2: Maybe we need to include cookies from a browser session?
  console.log('\n--- Cookie hypothesis ---');
  console.log('If you\'ve used it before and it worked:');
  console.log('1. Were you logged into https://openrouter.ai in a browser?');
  console.log('2. Were you using the OpenRouter chat interface?');
  console.log('3. Were you using a browser extension or userscript?');
  
  console.log('\nTo make it work server-side, we might need to:');
  console.log('1. Log in to OpenRouter in a browser');
  console.log('2. Extract the session cookies');
  console.log('3. Pass them in the request headers');
  
  console.log('\nExample cookie extraction (Chrome DevTools):');
  console.log('1. Go to https://openrouter.ai');
  console.log('2. Log in');
  console.log('3. Open DevTools → Application → Cookies');
  console.log('4. Copy cookie values');
  console.log('5. Use in requests:');
  console.log('   headers: {');
  console.log('     "Authorization": "Bearer API_KEY",');
  console.log('     "Cookie": "session=YOUR_SESSION_COOKIE"');
  console.log('   }');
}

// Run tests
testWithFetchAPI().then(() => {
  return testAlternativeAuth();
}).catch(console.error);