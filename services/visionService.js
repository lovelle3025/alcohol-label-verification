const OpenAI = require('openai');
const fs = require('fs').promises;

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Extract label information using OpenAI Vision API
 */
async function extractLabelInfo(imagePath) {
  try {
    // Read image file and convert to base64
    const imageBuffer = await fs.readFile(imagePath);
    const base64Image = imageBuffer.toString('base64');

    const response = await client.messages.create({
      model: 'gpt-4-vision-preview',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: base64Image
              }
            },
            {
              type: 'text',
              text: `Please extract the following information from this alcohol beverage label. Return the response as a JSON object with these exact keys:

{
  "brandName": "extracted brand name or null",
  "classType": "class/type designation (e.g., 'Kentucky Straight Bourbon Whiskey') or null",
  "alcoholContent": "alcohol percentage and proof (e.g., '45% Alc./Vol. (90 Proof)') or null",
  "netContents": "volume (e.g., '750 mL') or null",
  "bottlerInfo": "bottler/producer name and address or null",
  "countryOfOrigin": "country of origin or null",
  "governmentWarning": "full government warning text or null",
  "hasGovernmentWarning": true/false,
  "otherText": "any other relevant text from the label"
}

Be precise and extract EXACT text as shown on the label. If any field is not clearly visible or readable, set it to null.`
            }
          ]
        }
      ]
    });

    // Parse the response
    const content = response.content[0].text;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response as JSON');
    }

    const extractedData = JSON.parse(jsonMatch[0]);
    return extractedData;

  } catch (error) {
    console.error('Vision service error:', error);
    throw new Error(`Failed to extract label information: ${error.message}`);
  }
}

/**
 * Alternative: Use OpenAI Chat API with vision
 */
async function extractLabelInfoV2(imagePath) {
  try {
    const imageBuffer = await fs.readFile(imagePath);
    const base64Image = imageBuffer.toString('base64');

    const response = await client.chat.completions.create({
      model: 'gpt-4-turbo',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            },
            {
              type: 'text',
              text: `Extract alcohol label information. Return ONLY valid JSON with these keys: brandName, classType, alcoholContent, netContents, bottlerInfo, countryOfOrigin, governmentWarning, hasGovernmentWarning. Set to null if not found.`
            }
          ]
        }
      ]
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response');
    }

    return JSON.parse(jsonMatch[0]);

  } catch (error) {
    console.error('Vision service error:', error);
    throw new Error(`Failed to extract label information: ${error.message}`);
  }
}

module.exports = {
  extractLabelInfo,
  extractLabelInfoV2
};
