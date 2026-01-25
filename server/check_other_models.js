// Check for other image models that might work without cookie auth
const axios = require('axios');

async function checkImageModels() {
  try {
    // Get all models
    const response = await axios.get('https://openrouter.ai/api/v1/models', {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`
      }
    });
    
    const models = response.data.data;
    
    // Find models with image output that DON'T require cookie auth
    const imageModels = models.filter(m => 
      m.architecture?.output_modalities?.includes('image') &&
      m.id !== 'google/gemini-3-pro-image-preview' && // We know this needs cookies
      m.id !== 'google/gemini-2.5-flash-image' // Probably also needs cookies
    );
    
    console.log('=== IMAGE MODELS ON OPENROUTER ===\n');
    console.log(`Total models found: ${models.length}`);
    console.log(`Image output models: ${imageModels.length}\n`);
    
    imageModels.forEach(model => {
      console.log(`Model: ${model.id}`);
      console.log(`  Name: ${model.name}`);
      console.log(`  Modality: ${model.architecture?.modality}`);
      console.log(`  Input: ${model.architecture?.input_modalities?.join(', ')}`);
      console.log(`  Output: ${model.architecture?.output_modalities?.join(', ')}`);
      console.log(`  Pricing: $${model.pricing?.image || 'N/A'}/img token`);
      console.log('');
    });
    
    // Test a few that might work
    const testModels = imageModels.slice(0, 3);
    console.log('=== TESTING MODELS WITHOUT COOKIE AUTH ===\n');
    
    for (const model of testModels) {
      console.log(`Testing: ${model.id}`);
      try {
        const testResponse = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
          model: model.id,
          messages: [
            {
              role: 'user',
              content: 'Generate a simple test image'
            }
          ],
          modalities: ['image', 'text'],
          max_tokens: 50
        }, {
          headers: {
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        });
        
        if (testResponse.data.error?.code === 401 && 
            testResponse.data.error?.message.includes('cookie')) {
          console.log(`  ❌ ${model.id} also requires cookie auth\n`);
        } else {
          console.log(`  ✅ ${model.id} might work without cookies!`);
          console.log(`  Status: ${testResponse.status}`);
          console.log('');
        }
      } catch (error) {
        if (error.response?.data?.error?.message?.includes('cookie')) {
          console.log(`  ❌ ${model.id} requires cookie auth\n`);
        } else {
          console.log(`  ⚠️  ${model.id}: ${error.response?.data?.error?.message || error.message}\n`);
        }
      }
      
      // Wait between tests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkImageModels();