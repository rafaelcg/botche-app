// Let me investigate cookie auth possibilities
const axios = require('axios');

async function investigateCookieAuth() {
  console.log('Investigating OpenRouter cookie authentication...\n');
  
  // Check if there's a cookies endpoint or documentation
  console.log('1. Checking OpenRouter API for cookie-related endpoints...');
  try {
    // Try to get OpenRouter session info
    const sessionRes = await axios.get('https://openrouter.ai/api/v1/auth/session', {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`
      }
    });
    console.log('Session response:', sessionRes.data);
  } catch (error) {
    console.log('No /auth/session endpoint (expected)');
  }
  
  console.log('\n2. Looking for cookie authentication patterns...');
  
  // Possible cookie auth methods:
  // 1. Browser extension that provides cookies
  // 2. Manual cookie extraction and passing
  // 3. Special API key that includes cookie auth
  
  console.log('\nPossible scenarios where it "works":');
  console.log('A) Using OpenRouter in a browser (chat.openrouter.ai)');
  console.log('   - Browser has cookies automatically');
  console.log('   - Not applicable for server API');
  
  console.log('\nB) Using a browser automation tool (Puppeteer/Playwright)');
  console.log('   - Can log in and extract cookies');
  console.log('   - Pass cookies with requests');
  console.log('   - Complex for production');
  
  console.log('\nC) Special "trusted" API key');
  console.log('   - Some users might have special access');
  console.log('   - OpenRouter might whitelist certain keys');
  
  console.log('\nD) Using Google AI Studio directly (not OpenRouter)');
  console.log('   - Different API: https://generativelanguage.googleapis.com');
  console.log('   - Uses Google API key (not cookies)');
  console.log('   - Same model: gemini-3-pro-image-preview');
  
  console.log('\n--- Testing Google AI Studio direct API ---\n');
  
  // This would require GOOGLE_AI_API_KEY environment variable
  if (process.env.GOOGLE_AI_API_KEY) {
    console.log('Google AI API key found, testing direct access...');
    try {
      const googleRes = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=${process.env.GOOGLE_AI_API_KEY}`,
        {
          contents: [
            {
              parts: [
                {
                  text: 'Generate an image of a sunset'
                }
              ]
            }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );
      console.log('Google AI Studio response:', googleRes.status);
      console.log('Response keys:', Object.keys(googleRes.data));
    } catch (error) {
      console.log('Google AI Studio error:', error.response?.status, error.response?.data?.error?.message || error.message);
    }
  } else {
    console.log('Set GOOGLE_AI_API_KEY to test Google AI Studio directly');
    console.log('Get key from: https://makersuite.google.com/app/apikey');
  }
  
  console.log('\n--- Recommendations ---');
  console.log('1. For production: Use Google AI Studio directly');
  console.log('2. For simplicity: Use Replicate.com');
  console.log('3. If you HAVE made it work with OpenRouter:');
  console.log('   - Share the exact working code');
  console.log('   - Check if you have special cookie auth setup');
}

investigateCookieAuth();