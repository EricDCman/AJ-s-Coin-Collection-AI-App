import { GoogleGenAI } from "@google/genai";
import { Coin, Source } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface ValuationResult {
  min: number;
  max: number;
  faceValue?: number;
  notes: string;
  sources: Source[];
}

export const estimateCoinValue = async (coin: Coin): Promise<ValuationResult> => {
  const prompt = `
    I need a current market value estimation for a specific coin in my collection.
    
    Coin Details:
    - Year: ${coin.year}
    - Country: ${coin.country}
    - Denomination: ${coin.denomination}
    - Mint Mark: ${coin.mintMark || 'None'}
    - Condition: ${coin.condition}
    - Description: ${coin.description || 'N/A'}
    - Metal: ${coin.metalContent || 'Unknown'}
    - Series/Type: ${coin.series || 'Unknown'}

    Please search for recent sales data or numismatic catalog prices for this specific coin in this condition.
    Provide all monetary values in USD.
    
    IMPORTANT: 
    1. Determine the Numismatic/Collector Value (Min/Max).
    2. Also calculate the current 'Face Value' converted to USD (Exchange Rate Value). 
       - Example: A '50 Fils' coin from Kuwait is worth approx $0.16 USD in face value. 
       - Example: A 'Quarter' from USA is worth $0.25 USD in face value.
       - If the coin is ancient or demonetized and has no legal tender exchange value, set Face Value to 0.
    
    Return the output in this specific format:
    Min Price: [Number] (Collector Value Low)
    Max Price: [Number] (Collector Value High)
    Face Value USD: [Number] (Current exchange rate value of the denomination)
    Summary: [A concise 1-2 sentence market summary explaining the value]
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.3,
      },
    });

    const text = response.text || '';
    
    // Extract Sources from Grounding Metadata
    const sources: Source[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || 'Source',
            uri: chunk.web.uri || '#',
          });
        }
      });
    }

    // Basic parsing logic to extract values from the text response
    const parsePrice = (match: RegExpMatchArray | null) => {
      if (!match) return 0;
      return parseFloat(match[1].replace(/,/g, ''));
    };

    const minMatch = text.match(/Min Price:\s*\$?([\d,]+(\.\d{2})?)/i);
    const maxMatch = text.match(/Max Price:\s*\$?([\d,]+(\.\d{2})?)/i);
    const faceMatch = text.match(/Face Value USD:\s*\$?([\d,]+(\.\d{2})?)/i);
    const summaryMatch = text.match(/Summary:\s*(.*)/is);

    return {
      min: parsePrice(minMatch),
      max: parsePrice(maxMatch),
      faceValue: parsePrice(faceMatch),
      notes: summaryMatch ? summaryMatch[1].trim() : text,
      sources: sources
    };

  } catch (error) {
    console.error("Error estimating value:", error);
    throw new Error("Failed to estimate value using Gemini.");
  }
};

export const getCollectionInsights = async (coins: Coin[], query: string): Promise<string> => {
  // Simplify data to reduce token count and provide clear structure
  const simplifiedData = coins.map(c => ({
    year: c.year,
    country: c.country,
    denomination: c.denomination,
    series: c.series,
    condition: c.condition,
    qty: c.quantity,
    cost: c.purchaseCost || 0,
    estValue: c.estimatedValueMax || 0
  }));

  const prompt = `
    You are a specialized numismatic data analyst. You have access to the user's coin collection data in JSON format below.
    
    Collection Data:
    ${JSON.stringify(simplifiedData)}
    
    User Query: "${query}"
    
    Instructions:
    1. Analyze the JSON data to answer the user's question accurately.
    2. Perform any necessary arithmetic (sums, averages, counts).
    3. If the user asks for value, use the 'estValue' field.
    4. If the user asks for cost or investment, use the 'cost' field.
    5. Provide a concise, friendly answer. Format currency as $X,XXX.XX.
    6. If the answer involves a list of coins, summarize them briefly.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "I couldn't analyze the collection at this time.";
  } catch (error) {
    console.error("Error analyzing collection:", error);
    return "Sorry, I encountered an error analyzing your collection data.";
  }
};

/**
 * Intelligent Import Processing
 * Takes raw JSON from Excel (with unknown headers) and normalizes it to the Coin schema using AI.
 */
export const processImportedData = async (rawData: any[]): Promise<Coin[]> => {
  // We process in chunks to avoid token limits
  const CHUNK_SIZE = 15;
  const chunks = [];
  
  for (let i = 0; i < rawData.length; i += CHUNK_SIZE) {
    chunks.push(rawData.slice(i, i + CHUNK_SIZE));
  }

  let processedCoins: Coin[] = [];

  for (const chunk of chunks) {
    const prompt = `
      I have a list of raw coin data from a user's spreadsheet. The column headers are unknown and may vary (e.g., "Coin Type", "Yr", "Cost").
      
      Your task is to interpret this raw data and normalize it into a specific JSON schema.
      
      Rules for Interpretation:
      1. **Denomination Standardization**: You MUST strictly adhere to these formats for United States coins to avoid duplicates like "$1" vs "1 Dollar":
         - "1 Cent" (not Penny, Lincoln Cent, $0.01)
         - "5 Cents" (not Nickel, $0.05)
         - "10 Cents" (not Dime, $0.10)
         - "25 Cents" (not Quarter, $0.25)
         - "50 Cents" (not Half Dollar, $0.50)
         - "$1" (not 1 Dollar, Silver Dollar, $1.00)
         - "$2.50", "$5", "$10", "$20" (for gold coins)
         - For foreign coins, keep the number and unit (e.g. "50 Fils", "2 Euro", "10 Pence").
         
      2. **Series/Name**: Map columns labeled "Name", "Coin Name", "Type", "Item" or "Description" to the "series" field. 
         **CRITICAL**: Standardize colloquial names to the official numismatic series name. 
         - Input: "American Eagle Silver Dollars" -> Output Series: "American Silver Eagle"
         - Input: "Wheaties" -> Output Series: "Lincoln Wheat Cent"
         - Input: "Benji" -> Output Series: "Franklin Half Dollar"
         - Input: "Buffalo" -> Output Series: "Indian Head Nickel"
      
      3. **Description**: If the input row has notes, keep them. If not, populate the 'description' field with a brief (1 sentence) factual identification of the coin type (e.g. "The official silver bullion coin of the United States").
      
      4. **Dates**: Handle combined dates like "2014W". Split this into Year: "2014", MintMark: "W".
      
      5. **Country**: If missing or implied (like "Lincoln Cent"), default to "United States".
      
      6. **Face Value**: Do not calculate this, just leave blank.
      
      7. **Purchase Cost**: Clean up currency symbols (e.g. "$16.00" -> 16.00).
      
      Raw Data Chunk:
      ${JSON.stringify(chunk)}
      
      Output Schema (Array of Objects):
      [
        {
          "year": "string",
          "country": "string",
          "denomination": "string",
          "mintMark": "string (optional)",
          "condition": "string (default 'Circulated')",
          "quantity": number,
          "description": "string",
          "metalContent": "string (e.g. Silver, Gold, Copper, Clad)",
          "series": "string (e.g. American Silver Eagle, Morgan Dollar)",
          "datePurchased": "YYYY-MM-DD",
          "purchaseCost": number
        }
      ]
      
      Return ONLY valid JSON. No markdown formatting.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
      });

      const text = response.text || '[]';
      const normalizedChunk = JSON.parse(text);

      const chunkCoins = normalizedChunk.map((c: any, index: number) => ({
        ...c,
        id: `imported-${Date.now()}-${processedCoins.length + index}`,
        dateAdded: new Date().toISOString(),
        currency: 'USD',
        // Safety checks for required fields
        year: c.year ? String(c.year) : 'Unknown',
        country: c.country || 'United States',
        denomination: c.denomination || 'Unknown',
        quantity: Number(c.quantity) || 1,
        purchaseCost: Number(c.purchaseCost) || 0,
        series: c.series || ''
      }));

      processedCoins = [...processedCoins, ...chunkCoins];

    } catch (error) {
      console.error("Error processing import chunk:", error);
      // Fallback: If AI fails, try to map roughly manually
      const fallbackCoins = chunk.map((row: any, index: number) => ({
         id: `fallback-${Date.now()}-${index}`,
         year: String(row.year || row.Year || row.Date || 'Unknown'),
         country: 'United States',
         denomination: String(row.denomination || row.Denomination || row['Coin Type'] || row.Description || 'Unknown'),
         condition: 'Circulated',
         quantity: 1,
         dateAdded: new Date().toISOString(),
         currency: 'USD',
         description: 'AI Processing Failed for this row'
      }));
      processedCoins = [...processedCoins, ...fallbackCoins];
    }
  }

  return processedCoins;
};

export const generateCoinAnalysis = async (coin: Coin): Promise<{ text: string, imageUrl?: string }> => {
  const prompt = `
    You are a numismatic expert. Create a detailed report for this coin:
    ${coin.year} ${coin.country} ${coin.denomination} ${coin.mintMark ? `(Mint: ${coin.mintMark})` : ''} ${coin.series ? `(${coin.series})` : ''}
    
    PART 1: ANALYSIS (Markdown)
    Structure the report exactly as follows:
    1. **Design & Symbolism**: Describe the Obverse and Reverse in detail. Focus on what the figures, animals (e.g., Eagle, Lion, Monarch), or symbols represent. This is the most important section.
    2. **Composition**: Metal content and purity.
    3. **Fun Fact**: One interesting trivia bit.
    4. **Numismatic Context**: Focus specifically on the coin's standing in the collector community (key dates, varieties, mint sets, auction records, mintage figures). Do NOT include unrelated general history, politics, or pop culture unless it is directly tied to the coin's specific commemoration.
    
    PART 2: IMAGE SEARCH
    Search for a high-quality, representative image of this specific coin type.
    Prefer images from Wikipedia, Wikimedia Commons, or major mints/grading services which allow hotlinking.
    The URL MUST be a direct link to an image file (ending in .jpg, .png, .jpeg, or .webp).
    
    Output the image URL on the very last line of your response with this specific prefix:
    IMAGE_URL: https://example.com/image.jpg
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const fullText = response.text || "Analysis unavailable.";
    
    // Parse out the image URL if present
    const lines = fullText.split('\n');
    let imageUrl = '';
    let reportText = fullText;

    // Check the last few lines for the image tag to be safe
    for (let i = lines.length - 1; i >= Math.max(0, lines.length - 5); i--) {
        const line = lines[i].trim();
        if (line.startsWith('IMAGE_URL:')) {
            imageUrl = line.replace('IMAGE_URL:', '').trim();
            // Remove the image line from the report text
            reportText = lines.filter((_, idx) => idx !== i).join('\n').trim();
            break;
        }
    }

    return { 
        text: reportText,
        imageUrl: imageUrl 
    };
  } catch (error) {
    console.error("Analysis failed:", error);
    return { text: "Failed to generate report." };
  }
};
