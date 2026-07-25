import { GoogleGenAI, Type } from '@google/genai';
import { Prediction, Category, SignalsResponse, ChatMessage } from '../types';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY || (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured.');
  }
  return new GoogleGenAI({ apiKey });
}

export const generateMorePredictions = async (
  category: Category, 
  existingCount: number
): Promise<Prediction[]> => {
  try {
    const ai = getGeminiClient();
    const prompt = `
      Generate 3 distinct, creative, and plausible AI predictions for the category "${category}" 
      between the years 2026 and 2030. 
      These should be different from generic predictions. Focus on specific technologies or societal shifts.
      Return the data as a JSON array.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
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

    const text = response.text || "[]";
    const rawData = JSON.parse(text);

    return rawData.map((item: any, index: number) => ({
      id: `gen-${String(category).substring(0,3)}-${Date.now()}-${index}`,
      category: category,
      ...item
    }));
  } catch (error: any) {
    console.error("Error generating predictions:", error);
    return [];
  }
};

export const expandPredictionDetails = async (prediction: Prediction): Promise<string> => {
  try {
    const ai = getGeminiClient();
    const prompt = `
      Provide a detailed, immersive scenario for the following AI prediction:
      Title: ${prediction.title}
      Year: ${prediction.year}
      Description: ${prediction.description}
      Category: ${prediction.category}
      
      Write 2-3 paragraphs describing how this affects a specific person's daily life or a specific industry workflow. 
      Be futuristic but grounded. Do not use markdown headers, just paragraphs.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    return response.text || "Could not generate details.";
  } catch (error: any) {
    console.error("Error expanding details:", error);
    return `Unable to expand details. ${error.message || ''}`;
  }
};

export const generatePredictionImage = async (prediction: Prediction): Promise<string | null> => {
  try {
    const ai = getGeminiClient();
    const prompt = `Futuristic concept art, sci-fi style, neon lighting, cinematic composition. Subject: ${prediction.title} - ${prediction.description}. High resolution, detailed, 8k digital art.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    const candidates = response.candidates;
    if (candidates && candidates[0]?.content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error: any) {
    console.error("Error generating image:", error);
    return null;
  }
};

export const getPredictionSignals = async (prediction: Prediction): Promise<SignalsResponse> => {
  try {
    const ai = getGeminiClient();
    const prompt = `
      Find recent real-world news, research papers, or technological breakthroughs 
      that indicate the following prediction might actually happen:
      "${prediction.title}: ${prediction.description}"
      
      Summarize the findings in 3-4 clear bullet points.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const sources: { title: string; url: string }[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title || chunk.web.uri,
            url: chunk.web.uri
          });
        }
      });
    }

    return {
      text: response.text || "No signals found.",
      sources
    };
  } catch (error: any) {
    console.error("Error fetching signals:", error);
    return { text: `Unable to fetch signals. ${error.message || ''}`, sources: [] };
  }
};

export const sendPredictionChatMessage = async (
  prediction: Prediction, 
  message: string, 
  history: ChatMessage[]
): Promise<string> => {
  try {
    const ai = getGeminiClient();
    const formattedHistory = history.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const systemInstruction = `
      You are an expert futurist and AI analyst. 
      You are discussing a specific prediction for the year ${prediction.year}: "${prediction.title}".
      Description: "${prediction.description}".
      Category: "${prediction.category}".
      
      Your goal is to answer the user's questions about this prediction.
      Be speculative but logical. Discuss implications, ethical concerns, and daily life changes.
      Keep answers concise (under 120 words) and engaging.
    `;

    const contents = [
      ...formattedHistory,
      { role: 'user', parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction
      }
    });

    return response.text || "No response received.";
  } catch (error: any) {
    console.error("Error sending chat message:", error);
    return `Error: ${error.message || 'Unable to generate response.'}`;
  }
};
