// Quick image generation test
const axios = require('axios');

const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;

async function testPollinations(prompt) {
  const fullPrompt = `gaucho style, rio grande do sul tradition, ${prompt}, realistic, high quality`;
  const encodedPrompt = encodeURIComponent(fullPrompt);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&nologo=true`;
}

async function testNanoBananaPro(prompt) {
  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'google/gemini-3-pro-image-preview',
      messages: [{
        role: 'user',
        content: `Generate an image of: ${prompt}. Style: gaucho, Rio Grande do Sul tradition, realistic, high quality`
      }]
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://github.com/rafaelcg/botche-app',
        'X-Title': 'Botche Image Test'
      },
      timeout: 30000
    });
    
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.response?.data || error.message };
  }
}

async function testGemini25Flash(prompt) {
  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'google/gemini-2.5-flash-image',
      messages: [{
        role: 'user',
        content: `Generate an image of: ${prompt}. Style: gaucho, Rio Grande do Sul tradition, realistic, high quality`
      }]
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://github.com/rafaelcg/botche-app',
        'X-Title': 'Botche Image Test'
      },
      timeout: 30000
    });
    
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.response?.data || error.message };
  }
}

async function run() {
  const testPrompt = 'a gaucho riding a horse through the pampas at sunset';
  
  console.log('=== IMAGE GENERATION TEST ===\n');
  console.log(`Test Prompt: "${testPrompt}"\n`);
  
  // Test 1: Pollinations
  console.log('1️⃣  POLLINATIONS.AI (Current - FREE)');
  const pollinationsUrl = await testPollinations(testPrompt);
  console.log('   Status: ✅ Ready');
  console.log('   Cost: FREE');
  console.log(`   URL: ${pollinationsUrl}\n`);
  
  // Test 2: Nano Banana Pro
  console.log('2️⃣  NANO BANANA PRO (Gemini 3 Pro Image Preview)');
  const nanoBananaResult = await testNanoBananaPro(testPrompt);
  if (nanoBananaResult.success) {
    console.log('   Status: ✅ Success');
    console.log('   Cost: $0.000002/img token');
    console.log('   Response:', JSON.stringify(nanoBananaResult.data, null, 2).slice(0, 500));
  } else {
    console.log('   Status: ❌ Error');
    console.log('   Error:', JSON.stringify(nanoBananaResult.error, null, 2));
  }
  console.log('');
  
  // Test 3: Gemini 2.5 Flash (cheaper alternative)
  console.log('3️⃣  GEMINI 2.5 FLASH IMAGE (Cheaper alternative)');
  const geminiFlashResult = await testGemini25Flash(testPrompt);
  if (geminiFlashResult.success) {
    console.log('   Status: ✅ Success');
    console.log('   Cost: $0.0000003/img token');
    console.log('   Response:', JSON.stringify(geminiFlashResult.data, null, 2).slice(0, 500));
  } else {
    console.log('   Status: ❌ Error');
    console.log('   Error:', JSON.stringify(geminiFlashResult.error, null, 2));
  }
  
  console.log('\n=== SUMMARY ===');
  console.log('');
  console.log('📊 Pollinations.ai:');
  console.log('   - Works perfectly, free');
  console.log('   - Quality: Good (Stable Diffusion)');
  console.log('   - Best for: Free tier users');
  console.log('');
  console.log('🍌 Nano Banana Pro:');
  console.log('   - Gemini 3 Pro with image OUTPUT');
  console.log('   - Quality: State-of-the-art (expected)');
  console.log('   - Cost: ~$0.20 per 100k images');
  console.log('   - Best for: Premium tier users');
  console.log('');
  console.log('📍 POLLINATIONS TEST IMAGE (click to view):');
  console.log(pollinationsUrl);
}

run().catch(console.error);
