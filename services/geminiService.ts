import { GoogleGenAI, Type } from "@google/genai";
import { Prediction, Category, SignalsResponse } from '../types';

// Initialize Gemini Client
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables");
  }
  return new GoogleGenAI({ apiKey: apiKey || 'dummy-key-for-types' });
};

export const generateMorePredictions = async (
  category: Category, 
  existingCount: number
): Promise<Prediction[]> => {
  try {
    const ai = getClient();
    const prompt = `
      Generate 3 distinct, creative, and plausible AI predictions for the category "${category}" 
      between the years 2026 and 2030. 
      These should be different from generic predictions. Focus on specific technologies or societal shifts.
      Return the data as a JSON array.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              year: { type: Type.INTEGER },
              impactLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Transformative'] },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['title', 'description', 'year', 'impactLevel', 'tags']
          }
        }
      }
    });

    const rawData = response.text ? JSON.parse(response.text) : [];
    
    // Map to Prediction interface
    return rawData.map((item: any, index: number) => ({
      id: `gen-${category.substring(0,3)}-${Date.now()}-${index}`,
      category: category,
      ...item
    }));

  } catch (error) {
    console.error("Error generating predictions:", error);
    return [];
  }
};

export const expandPredictionDetails = async (prediction: Prediction): Promise<string> => {
  try {
    const ai = getClient();
    const prompt = `
      Provide a detailed, immersive scenario for the following AI prediction:
      Title: ${prediction.title}
      Year: ${prediction.year}
      Description: ${prediction.description}
      
      Write 2-3 paragraphs describing how this affects a specific person's daily life or a specific industry workflow. 
      Be futuristic but grounded. Do not use markdown headers, just paragraphs.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate details.";
  } catch (error) {
    console.error("Error expanding details:", error);
    return "Error generating details. Please try again.";
  }
};

export const generatePredictionImage = async (prediction: Prediction): Promise<string | null> => {
  try {
    const ai = getClient();
    const prompt = `
      Futuristic concept art, sci-fi style, neon lighting, cinematic composition.
      Subject: ${prediction.title} - ${prediction.description}.
      High resolution, detailed, 8k, digital art.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
      config: {
        responseMimeType: 'image/jpeg'
      }
    });

    const candidates = response.candidates;
    if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
        for (const part of candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    
    return null;

  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
};

export const getPredictionSignals = async (prediction: Prediction): Promise<SignalsResponse> => {
  try {
    const ai = getClient();
    // Using Search Grounding to find real world signals
    const prompt = `
      Find recent real-world news, research papers, or technological breakthroughs 
      that indicate the following prediction might actually happen:
      "${prediction.title}: ${prediction.description}"
      
      Summarize the findings in 3-4 bullet points.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const sources: { title: string; url: string }[] = [];
    
    // Extract grounding metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title,
            url: chunk.web.uri
          });
        }
      });
    }

    return {
      text: response.text || "No signals found.",
      sources: sources
    };

  } catch (error) {
    console.error("Error fetching signals:", error);
    return { text: "Unable to connect to the knowledge base.", sources: [] };
  }
};

export const createPredictionChat = (prediction: Prediction) => {
  const ai = getClient();
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `
        You are an expert futurist and AI analyst. 
        You are discussing a specific prediction for the year ${prediction.year}: "${prediction.title}".
        Description: "${prediction.description}".
        
        Your goal is to answer the user's questions about this prediction.
        Be speculative but logical. Discuss implications, ethical concerns, and daily life changes.
        Keep answers concise (under 100 words) and engaging.
      `
    }
  });
};