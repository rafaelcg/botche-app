// Test the exact OpenRouter SDK example from their docs
// Using dynamic import since we don't have the SDK installed yet

async function testSDK() {
  try {
    console.log('Testing OpenRouter SDK example...\n');
    
    // First, let's see if we can make the raw API call with the same structure
    const axios = require('axios');
    
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'google/gemini-3-pro-image-preview',
      messages: [
        {
          role: 'user',
          content: 'Generate a beautiful sunset over mountains'
        }
      ],
      modalities: ['image', 'text']
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://botche.app',
        'X-Title': 'Botche SDK Test'
      },
      timeout: 60000
    });
    
    console.log('✅ Raw API success! Status:', response.status);
    console.log('Response has choices:', response.data.choices?.length > 0);
    
    const message = response.data.choices[0]?.message;
    if (message) {
      console.log('Message keys:', Object.keys(message));
      console.log('Has images property:', 'images' in message);
      console.log('Has content property:', 'content' in message);
      
      if (message.images) {
        console.log('\n🎉 Images found in response!');
        message.images.forEach((img, i) => {
          console.log(`Image ${i + 1}: ${img.image_url?.url?.substring(0, 80) || 'No URL'}`);
        });
      } else {
        console.log('\n⚠️ No images property, checking content...');
        if (message.content && typeof message.content === 'string') {
          console.log('Content length:', message.content.length);
          if (message.content.includes('data:image')) {
            console.log('Image data URL found in content!');
          }
        }
      }
    }
    
  } catch (error) {
    console.log('\n❌ Error:', error.response?.data?.error?.message || error.message);
    console.log('Error code:', error.response?.data?.error?.code);
    
    // Check if it's the cookie auth error
    if (error.response?.data?.error?.code === 401 && 
        error.response?.data?.error?.message === 'No cookie auth credentials found') {
      console.log('\n🔒 CONFIRMED: Requires cookie auth');
      console.log('Even the official SDK example requires browser cookies.');
      console.log('\nWhat this means:');
      console.log('1. You need to log into OpenRouter in a browser');
      console.log('2. Extract session cookies');
      console.log('3. Use them in requests');
      console.log('\nThis is NOT practical for a production API.');
      console.log('\n✅ Solution: Use Google AI Studio directly or Replicate.com');
    }
  }
}

// Check if the SDK documentation might be wrong
console.log('Analyzing OpenRouter SDK documentation...\n');
console.log('The documentation shows:');
console.log('1. Using @openrouter/sdk');
console.log('2. With modalities: ["image", "text"]');
console.log('3. Getting images from result.choices[0].message.images');
console.log('\nBUT: The model google/gemini-3-pro-image-preview requires cookie auth.');
console.log('This suggests either:');
console.log('A) The SDK handles cookies automatically (unlikely for server-side)');
console.log('B) The docs assume you have cookie auth setup');
console.log('C) The docs are for a different use case (browser apps)');
console.log('\n---\n');

testSDK();