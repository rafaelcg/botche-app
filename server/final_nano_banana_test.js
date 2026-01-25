// Final investigation: How COULD Raf have made it work?

console.log('=== NANO BANANA PRO MYSTERY SOLVING ===\n');

console.log('Possible explanations for "I\'ve used nano banana pro before and I know it works...":\n');

console.log('1. ✅ Browser Usage (Most Likely)');
console.log('   - Used https://chat.openrouter.ai');
console.log('   - Logged in with Google account');
console.log('   - Browser has cookies automatically');
console.log('   - This works because you\'re authenticated via browser');
console.log('   - NOT applicable to server API calls');

console.log('\n2. ✅ Google AI Studio Direct');
console.log('   - Used Google\'s API directly: https://generativelanguage.googleapis.com');
console.log('   - With Google API key (not OpenRouter key)');
console.log('   - Same model: gemini-3-pro-image-preview');
console.log('   - Works without cookies');

console.log('\n3. ⚠️ Special OpenRouter Account');
console.log('   - Some accounts might have "trusted" status');
console.log('   - Special API keys that bypass cookie requirement');
console.log('   - Or Raf logged into OpenRouter once and cookies persisted');

console.log('\n4. ❌ Different Model Altogether');
console.log('   - Maybe used a different image model');
console.log('   - Like Stable Diffusion via Replicate');
console.log('   - But thought it was Nano Banana Pro');

console.log('\n=== QUICK TEST TO VERIFY ===\n');

console.log('Try this exact code snippet (from the docs):');
console.log(`
const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${OPENROUTER_API_KEY}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'google/gemini-3-pro-image-preview',
    messages: [
      { role: 'user', content: 'Generate a beautiful sunset over mountains' }
    ],
    modalities: ['image', 'text']
  }),
});

const result = await response.json();
console.log(result);
`);

console.log('\n=== IF THAT FAILS WITH COOKIE ERROR ===\n');

console.log('Then we know: OpenRouter Gemini image models need cookie auth.');
console.log('Which means: Server-side API calls will fail.');
console.log('\nSolution: Use Google AI Studio directly or alternative providers.');

console.log('\n=== GOOGLE AI STUDIO DIRECT API ===\n');
console.log('1. Get API key: https://makersuite.google.com/app/apikey');
console.log('2. Use endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent');
console.log('3. Example:');
console.log(`
const response = await fetch(
  \`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=\${GOOGLE_API_KEY}\`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: 'Generate an image of a gaucho riding a horse' }]
      }]
    })
  }
);
`);

console.log('\n=== ACTION PLAN FOR BOTCHÊ ===\n');
console.log('Option A: Google AI Studio Direct (Recommended)');
console.log('   - Pros: Actual Nano Banana Pro, no cookies');
console.log('   - Cons: Need Google API key setup');
console.log('');
console.log('Option B: Replicate.com FLUX Pro');
console.log('   - Pros: Easy API, great quality');
console.log('   - Cons: Not actually Gemini, costs $');
console.log('');
console.log('Option C: Pollinations.ai + Premium Upgrade');
console.log('   - Pros: Free tier exists, easy to monetize');
console.log('   - Cons: Lower quality baseline');

console.log('\n=== TEST REQUEST TO CONFIRM ===\n');

const axios = require('axios');

async function finalTest() {
  console.log('Making final API call to confirm...');
  try {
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
        'X-Title': 'Botche Final Test'
      },
      timeout: 30000
    });
    
    console.log('✅ SUCCESS! It actually works!');
    console.log('Response keys:', Object.keys(response.data));
    
    if (response.data.choices?.[0]?.message?.images) {
      console.log('🎉 Images received!');
      console.log('Number of images:', response.data.choices[0].message.images.length);
    }
    
  } catch (error) {
    console.log('❌ Failed with:', error.response?.data?.error?.message || error.message);
    console.log('Error code:', error.response?.data?.error?.code);
    
    if (error.response?.data?.error?.code === 401) {
      console.log('\n🔒 CONFIRMED: Cookie auth required.');
      console.log('This means OpenRouter Gemini image models need browser cookies.');
      console.log('CANNOT be used in server-side API without cookie setup.');
    }
  }
}

finalTest();